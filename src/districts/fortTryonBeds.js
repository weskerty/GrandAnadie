'use strict'
// Heather Garden. Plan edges from NYC planimetrics. The lower walk runs
// on the west side of the heather bed, the promenade east of the border.
// Planting and late-summer colours informed by the Conservancy plant guide.
;(()=>{
const {min,max,abs,floor,ceil,sin,cos,atan2,PI,hypot}=Math,tau=2*PI
const land=window.CityFortTryon
if(!land)return
const {faces,surface,sample,yAt,ramp,curve,lerp}=land
const rings=[
 [[93.46,-75.95],[92.81,-75.76],[92.18,-75.52],[91.57,-75.22],[89.13,-73.1],[88.92,-72.64],[88.77,-72.15],[88.69,-71.66],[88.68,-71.16],[88.74,-70.66],[94.52,-62.63],[98.36,-56.95],[100.8,-52.81],[104.71,-43.43],[112.19,-22.49],[114.73,-10.3],[117.31,5.78],[117.7,17.44],[119.38,35.09],[121.12,49.85],[121.76,68.2],[121.42,78.68],[121.13,86.27],[121.12,86.71],[121.17,87.15],[121.29,87.57],[121.48,87.97],[121.72,88.33],[122.01,88.65],[122.35,88.93],[122.72,89.15],[123.13,89.3],[123.55,89.4],[123.99,89.43],[124.41,89.53],[124.85,89.57],[125.28,89.53],[125.71,89.42],[126.1,89.24],[126.47,89],[126.78,88.7],[127.05,88.35],[127.25,87.97],[127.14,77.48],[126.93,55.12],[125.75,31.03],[124.71,13.94],[124.05,8.96],[122.49,1.8],[117.29,-18.98],[109.5,-47.09],[101.62,-72.51],[101.25,-73.07],[100.82,-73.6],[100.36,-74.09],[99.85,-74.53],[99.3,-74.93],[98.72,-75.27],[98.11,-75.57],[97.47,-75.8],[96.82,-75.98],[96.15,-76.09],[95.48,-76.15],[94.8,-76.14],[94.13,-76.08]],
 [[118.97,77.14],[118.68,77.04],[118.11,77.49],[117.54,77.94],[116.96,78.37],[116.38,78.79],[115.81,79.2],[115.21,79.39],[114.59,79.56],[113.93,79.73],[113.26,79.89],[112.58,80.03],[111.89,80.15],[111.2,80.26],[111,80.37],[110.84,80.52],[110.72,80.71],[110.66,80.93],[110.65,81.15],[110.71,81.35],[110.82,81.53],[110.98,81.66],[111.79,82.52],[112.64,83.34],[113.55,84.11],[114.5,84.84],[115.49,85.51],[116.52,86.12],[117.58,86.69],[118.67,87.19],[118.92,86.74],[119.1,86.26],[119.2,85.75],[119.23,85.22],[119.19,84.7],[119.25,83.19],[119.36,81.68],[119.5,80.17],[119.69,78.66],[119.72,78.36],[119.69,78.07],[119.59,77.78],[119.43,77.53],[119.22,77.31]],
 [[87.04,-68.87],[86.77,-68.84],[86.52,-68.75],[86.3,-68.59],[86.14,-68.38],[86.03,-68.13],[85.53,-66.84],[85.08,-65.53],[84.7,-64.2],[84.37,-62.86],[84.1,-61.5],[83.9,-60.13],[83.75,-58.75],[83.67,-57.37],[83.65,-55.99],[83.73,-54.32],[83.87,-52.65],[84.08,-50.99],[84.35,-49.34],[84.68,-47.7],[85.08,-46.07],[85.53,-44.46],[86.05,-42.87],[86.62,-41.3],[87.26,-39.74],[88.47,-37.57],[89.74,-35.43],[91.06,-33.32],[91.99,-32.12],[92.87,-30.89],[93.69,-29.62],[94.46,-28.32],[95.18,-26.98],[95.84,-25.62],[96.44,-24.23],[96.98,-22.81],[97.46,-21.37],[97.88,-19.92],[98.24,-18.45],[98.77,-15.78],[99.24,-13.11],[99.64,-10.42],[99.98,-7.73],[100.24,-5.03],[100.44,-2.32],[100.57,0.39],[100.63,3.1],[100.62,5.82],[100.54,8.53],[100.21,9.76],[99.84,10.99],[99.45,12.22],[99.02,13.45],[98.55,14.67],[98.06,15.88],[97.54,17.07],[97.13,17.74],[96.73,18.45],[96.35,19.19],[95.98,19.95],[95.62,20.74],[95.31,21.96],[95.07,23.2],[94.9,24.44],[94.79,25.7],[94.75,26.96],[94.78,28.21],[94.88,29.47],[95.05,30.72],[95.28,31.95],[95.58,33.17],[96.54,40],[97.46,46.84],[98.35,53.67],[98.76,56.02],[99.25,58.35],[99.82,60.67],[100.45,62.97],[101.15,65.24],[101.92,67.5],[102.76,69.72],[102.87,69.98],[103.41,71.3],[104.02,72.6],[104.69,73.86],[105.41,75.1],[106.2,76.3],[106.59,76.7],[107.03,77.06],[107.5,77.37],[108,77.63],[108.52,77.84],[109.05,78],[109.6,78.09],[110.14,78.13],[110.68,78.1],[111.31,78.13],[111.94,78.1],[112.57,78],[113.18,77.83],[113.78,77.61],[114.36,77.33],[114.9,76.99],[115.41,76.59],[115.89,76.15],[116.84,75.3],[117.79,74.48],[118.71,73.71],[119.06,73.22],[119.34,72.69],[119.56,72.13],[119.7,71.54],[119.78,70.93],[119.78,70.32],[119.47,54.4],[117.92,37.62],[116.63,26.29],[115.48,14.84],[114.25,2.27],[113.01,-7.35],[110.6,-18.33],[107.69,-30.25],[103.72,-40.56],[100.18,-48.96],[97.94,-54.32],[95.41,-58.74],[92.54,-62.62],[89.19,-66.84],[87.74,-68.51],[87.54,-68.7],[87.3,-68.82]]
]
const banks=[
 [102.36,34.28,4.378,6.735,.91,-.272],[100.41,41.17,3.83,4.391,1.128,-.315],
 [102.13,46.84,3.116,6.714,1.348,.271],[102.63,53.13,3.187,4.316,1.291,.163],
 [103.49,57.717,2.558,4.72,.872,.021],[104.21,61.339,1.392,2.69,.759,.216],
 [108.646,61.497,2.409,3.753,.837,.439],[111.27,64.813,1.428,2.418,.659,.227],
 [99.963,27.888,2.79,4.714,.723,-.046],[103.748,31.583,2.222,2.169,.576,-.398],
 [110.46,29.853,1.48,2.281,.339,-.159],[105.727,16.366,1.558,4.616,.583,.081],
 [106.921,12.124,2.561,4.409,.799,-.222],[105.48,8.883,1.403,2.417,.641,.025],
 [105.77,-8.634,2.163,4.662,.758,.043],[107.428,-14.347,2.214,3.468,.564,.528],
 [101.386,-20.541,2.238,3.271,.725,.275],[97.118,-29.296,1.811,2.37,.457,-.213],
 [96.981,-35.396,3.515,5.458,.721,.604],[92.711,-40.872,2.482,4.552,.537,.26],
 [91.448,-50.138,2.458,3.899,.393,.166],[86.072,-54.508,1.202,2.712,.347,.311],
 [114.422,67.632,1.514,2.289,.761,.117]
]
const yews=[[114.19,57.23,3.93,2.95],[109.09,25.91,4.22,3.22],[108.275,5.574,3.178,3.101],[103.2,-15.99,3.711,2.937],[94.93,-37.771,3.947,2.93],[94.47,-48.801,3.666,2.55],[88.049,-57.81,2.88,2.117]]
const tint=(r,g,b)=>'rgb('+floor(r)+','+floor(g)+','+floor(b)+')'
const wash=[
  [155,88,155],[215,167,192],[211,210,183],[148,153,104],
  [206,222,174],[194,134,141],[170,154,205],[234,190,74],
  [196,99,113],[241,230,192],[131,140,205],[159,150,92],
  [58,91,53],[70,93,61],[91,112,66],[120,139,79]]
// Each swatch has its own branching pattern. The leaves follow local
// shoot tangents. Heather flowers are borne on their terminal shoots.
function drawBed(c,id,r,start,end){
 const cell=256,ix=id%4,iy=floor(id/4),[R,G,B]=wash[id]
 const sample=(q,a=.21)=>tint(q[0]*(1+a),q[1]*(1+a),q[2]*(1+a))
 c.save();c.translate(ix*cell,iy*cell)
 c.beginPath();c.rect(3,3,250,250);c.clip()
 function blade(x,y,u,v,l,shade){
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x+u*.45-v*l,y+v*.45+u*l,x+u,y+v)
   c.quadraticCurveTo(x+u*.52+v*l,y+v*.52-u*l,x,y)
   c.fillStyle=shade;c.fill()
 }
 function petal(x,y,w,h,a,shade){
   c.fillStyle=shade;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
 }
 function stem(x,y,X,Y,k,t){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=k;c.strokeStyle=t;c.stroke()
 }
 function bloom(x,y,a,s){
    const q=wash[id],tone=(r()-.4)*.61
    if(id===6||id===10){
       const n=14+floor(12*r())
       for(let j=n;j>0;j--){
         const w=2.81+j*.34
         for(let k=0;k<3;k++)petal(x+sin(a)*j*1.919+(r()-.5)*w*1.88,y+cos(a)*j*1.919,1.56+r()*2.34,2+2*r(),a+r(),sample(q,tone-.146+r()*.321))
       }
    }else if(id===7||id===8){
       for(let k=0;k<11;k++){
         const f=tau*k/11+sin(a)
         petal(x+s*cos(f)*5.4,y+s*sin(f)*4,6.27*s,1.934*s,f,sample(q,tone-.13+.33*r()))
       }
       petal(x,y,3.75*s,3.58*s,a,id===8?'#73432d':'#9e6924')
       petal(x-1.04,y-1.76,1.73*s,1.31*s,a,'#de9628')
    }else if(id===11){
       for(let k=0;k<11;k++)petal(x+sin(a)*k*2.08,y+cos(a)*k*2.08,1.35,5.683,a+.36,sample(q,tone+r()*.281))
    }else{
       const q0=id===9?22:37
       for(let k=0;k<q0;k++){
          const t=tau*r(),rad=Math.sqrt(r())*s*(id===4?18.52:id===9?10.26:12.124)
          const u=x+cos(t)*rad,v=y+sin(t)*rad*(id===9?.489:.843)
          petal(u,v,2.7+2.4*r(),1.71+2.7*r(),t,sample(q,min(.321,tone-.295+r()*.431+(y-v)*.021)))
       }
    }
 }
 function heather(){
   const hue=id===0?[63,89,47]:id===1?[109,114,48]:id===2?[47,86,60]:[123,143,67]
   for(let i=start;i<end;i++){
     const a=(r()-.5)*1.14,h=(102+r()*105)*(1-.41*abs(a)),x=127+(r()-.5)*87,y=241+r()*15,u=h*sin(a),v=-h*cos(a)
     stem(x,y,x+u,y+v,2.5,'#4e512d')
     for(let j=0;j<27;j++){
       const f=j/27,m=x+u*f,n=y+v*f,len=5.6+8.49*r()
       for(let k of [-1,1]){
         const b=a+k*(.184+r()*.689),t=(r()-.61)*.543+.244*f
         if(id<3&&j>18&&r()<.771)petal(m+sin(b)*len*.36,n-cos(b)*len*.37,1.529+1.318*r(),2.314+r(),b,sample(wash[id],t-.13))
         else blade(m,n,sin(b)*len,-cos(b)*len,.356,sample(hue,t))
       }
     }
   }
 }
 function border(){
   const hue=id===6?[93,117,79]:id===8?[105,124,49]:id===10?[74,102,68]:id===11?[131,143,85]:[90,111,53]
   const count=id===9?46:id===11?55:id===7||id===8?31:27
   const flowers=[]
   for(let i=0;i<count;i++){
      const a=(r()-.5)*.849,x=130+(r()-.5)*106,y=242+r()*13
      const h=(98+r()*115)*(1-.48*abs(a)),u=sin(a)*h,v=-cos(a)*h,tone=-.12+.25*r()
      stem(x,y,x+u,y+v,1.52,sample(hue,tone))
      for(let j=0;j<12;j++){
         const f=.062+j*(id===4?.078:.065),t=(r()-.58)*.747+f*.244
         for(let k of [-1,1]){
           const b=a+k*(.529+.971*r()),d=9+r()*21
           blade(x+u*f,y+v*f,d*sin(b),-d*cos(b),id===11?.094:.367,sample(hue,t))
         }
      }
      if(r()>(id===7?.04:.294))flowers.push([x+u,y+v,-a,.61+.75*r()])
   }
   flowers.sort((a,b)=>b[1]-a[1]);for(let f of flowers)bloom(...f)
 }
 function shrub(){
   const hue=wash[id]
   if(id===15){
      for(let i=0;i<178;i++){
        let x=128+(r()-.5)*66,y=249,u=(r()-.5)*191,h=r()*112+66
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+u*.6,y-h*1.746,x+u,y-h*.631)
        c.lineWidth=r()*2.16+.767;c.strokeStyle=sample(hue,(r()-.719)*.817);c.stroke()
      }
   }else{
      for(let i=start;i<end;i++){
        const a=(r()-.5)*2.684,q=Math.sqrt(r()),x=129+sin(a)*112*q,y=207-cos(a)*181*q,tone=q*.292-.322+r()*.279
        stem(128,236,x,y,2.45,'#485129')
        for(let j=0;j<23;j++){
          const d=r()*27,b=r()*tau
          petal(x+d*sin(b),y+d*cos(b),1.73+5.429*r(),1.473+r()*2.426,a+b*.699,sample(hue,tone+.681*r()-.282))
        }
      }
   }
 }
 // A top-down view of one mophead. Each four-sepal floret casts a
 // narrow shadow into the florets below. The disk wraps over a mesh.
 function hydrangea(){
    const hue=id===4?[209,218,175]:[216,142,159]
    petal(128,128,104,104,0,sample(hue,-.52))
    for(let i=0;i<231;i++){
      const radius=112*Math.sqrt(1-i/246),a=i*2.3998+r()*.183
      const x=128+sin(a)*radius,y=128+cos(a)*radius,n=4+(r()>.81),d=7.6+6.8*r()
      const t=.066+r()*.338-.366*radius/112
      petal(x+.4,y+1.8,d*.98,d*.92,a,sample(hue,t-.411))
      for(let j=0;j<n;j++){
        const q=a+tau*j/n+bend(),u=x+cos(q)*d*.59,v=y+sin(q)*d*.59
        petal(u,v,d*.648,d*.416,q,sample(hue,t+r()*.286-.214))
        petal(u+cos(q)*2,v+sin(q)*2,d*.396,d*.116,q,sample(hue,t+.046))
      }
      petal(x,y,1.39,1.34,0,id===4?'#8d8f52':'#c66a81')
    }
    function bend(){return .142*r()-.071}
 }
 if(id<4)heather();else if(id<6)hydrangea();else if(id<12)border();else shrub()
 c.restore()
}


// Each shoot bends outward before curling back at its tip. A small
// irregular crown fills the centre of the plant in high views.
function tuft(q,r,x,y,z,id,w,h,lod,t=1){
 const u=(id%4)*.25+.001,v=(3-floor(id/4))*.25+.001
 const f=r()*tau,n=lod?3:id===15?3:4
 const shrub=id>=12&&id<15,grass=id===15
 const breadth=w*(grass?.726:shrub?.821:.883)
 for(let i=0;i<n;i++){
   const a=f+tau*i/n+.149*r(),U=sin(a),V=cos(a),d=i===0?.026:.134+.106*r()
   const g=h*(i===0?1.112:.687+.446*r())
   const b=breadth*(.246+r()*.159),x0=x+U*breadth*d,z0=z+V*breadth*d
   const lift=h*(i===0?.016:r()*.12-.044),Y=y+lift
   const a0=breadth*(.063+r()*.166),x1=x0+U*a0,z1=z0+V*a0
   const r0=t*(.73+r()*.347),r1=t*(.272+r()*.204)
   let L=[x0+V*b*.741,Y,z0-U*b*.741,u,v,r1],R=[x0-V*b*.741,Y,z0+U*b*.741,u+.248,v,r1]
   const left=[x1+V*b,Y+g,z1-U*b,u,v+.248,r0],right=[x1-V*b,Y+g,z1+U*b,u+.248,v+.248,r0]
   if(!lod&&shrub){
     const X=(x0+x1)*.5+U*b*.375,Z=(z0+z1)*.5+V*b*.375
     const A=[X+V*b,Y+g*.607,Z-U*b,u,v+.148,t*.688],B=[X-V*b,Y+g*.541,Z+U*b,u+.248,v+.148,t*.619]
     q(L,R,B,A);L=A;R=B
     left[1]-=g*.126*cos(3.47*a);right[1]+=g*.136*sin(2.82*a)
   }
   q(L,R,right,left)
 }
 if(grass)return
 const root=[x,y+h*.714,z,u+.131,v+.132,t*.907]
 function edge(i){
   const a=f+tau*i/n,b=breadth*(.35+.06*sin(9.348*a)),j=sin(a),k=cos(a)
   return [x+j*b,y+h*(.313+.139*cos(4.871*a)),z+k*b,u+.124+.096*j,v+.125+.096*k,t*.573]
 }
 let e=edge(0),first=e
 for(let i=1;i<=n;i++){
   const p=i===n?first:edge(i)
   q(e,p,root);e=p
 }
}
function groundAt(x,z){
 return yAt(x,z)-.112
}
function bedEdge(k,m,lod,T,p){
 const a=sample([...p,p[0]],1.247)
 surface(k,m.soil,p,groundAt,.94,true)
 if(lod)return
 T.band(m.stone,a,(x,z)=>groundAt(x,z)-.14,(x,z)=>yAt(x,z)+.037)
 T.lip(a,(x,z)=>yAt(x,z)+.07,.134,.147,m.cap,.009)
}
function chain(k,p){
 // Uprights have cast knobs. Iron hangs freely between them, following
 // the mean grade of each pair of posts.
 const post=0x2a2e29
 let q=[p[0]],distance=0
 for(let i=1;i<=p.length;i++){
   const [x,z]=p[i-1],[X,Z]=p[i%p.length],l=hypot(X-x,Z-z)
   let j=2.464-distance
   while(j<=l){
      q.push([lerp(x,X,j/l),lerp(z,Z,j/l)])
      j+=2.464
   }
   distance=l+2.464-j
 }
 if(hypot(q.at(-1)[0]-q[0][0],q.at(-1)[1]-q[0][1])<1.277)q.pop()
 for(const [x,z] of q){
   const y=yAt(x,z)
   k.rod(x,y+.021,z,x,y+.582,z,.024,post,5)
   k.rod(x,y+.473,z,x,y+.542,z,.042,post,6)
 }
 const mat=k.shared.TryonBedMap.rail
 faces(k,mat,f=>{
   for(let j=0;j<q.length;j++){
     const [x,z]=q[j],[u,v]=q[(j+1)%q.length],a=yAt(x,z)+.507,b=yAt(u,v)+.507
     const d=hypot(u-x,v-z),drop=.099*d
     const r=.011*(z-v)/d,s=.011*(u-x)/d
     const pt=(t,i)=>[lerp(x,u,t)+i*r,lerp(a,b,t)-4*drop*t*(1-t)+.013*i,lerp(z,v,t)+i*s]
     let l=pt(0,-1),h=pt(0,1)
     for(let i=1;i<=8;i++){
        const p=pt(i*.125,-1),s=pt(i*.125,1)
        f(l,h,s,p);l=p;h=s
     }
   }
 })
}
// Narrow horizontal intervals avoid rescanning 131 curb vertices for
// every shoot and every edge test. Use the exact polygon on irregular
// cross-sections and in the two-centimetre strips along either edge.
const sections=rings.map(p=>{
 const n=5632,L=new Float32Array(n).fill(200),R=new Float32Array(n),count=new Uint8Array(n)
 for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[j],[x,z]=p[i]
   for(let u=ceil(32*(min(b,z)+80));u<32*(max(b,z)+80);u++){
     const s=lerp(a,x,(u/32-80-b)/(z-b))
     L[u]=min(L[u],s);R[u]=max(R[u],s);count[u]++
   }
 }
 return {L,R,count}
})
function inside(x,z,i){
 const {L,R,count}=sections[i],j=floor((z+80)*32+.5)
 if(!count[j])return false
 if(count[j]!==2||abs(x-L[j])<.047||abs(x-R[j])<.047)return CityGeo.contains(rings[i],x,z)
 return x>=L[j]&&x<=R[j]
}
function bank(x,z,p){
 const [X,Z,w,d,h,a]=p
 const u=(x-X)*cos(a)-(z-Z)*sin(a),v=(x-X)*sin(a)+(z-Z)*cos(a)
 return (u/w)**2+(v/d)**2
}
function obstacle(x,z){
 if(x<82||x>120||z< -67||z>72)return false
 for(const p of banks)if(abs(x-p[0])<5&&abs(z-p[1])<7&&p[4]>.617&&bank(x,z,p)<.84)return true
 for(const [u,v,w] of yews)if(abs(z-v)<3.2&&(x-u)**2+(z-v)**2<.418*w*w)return true
 return false
}
function boulder(k,m,lod,p,index){
 const r=k.rng(1111+719*index)
 const [X,Z,w,d,h,a]=p,ca=cos(a),sa=sin(a)
 const schist=k.world?.parkland?.schist
 const n=lod?7:17
 const rows=lod?[[1.021,-.431],[.921,.133],[.692,.627],[.29,.916]]:
   [[1.021,-.431],[.953,.114],[.832,.357],[.856,.436],[.674,.702],[.313,.957]]
 let offsets=Array.from({length:n},()=>.823+.299*r())
 function at(theta,rad,lift,shade){
   const u=w*rad*cos(theta),v=d*rad*sin(theta)
   let x=X+u*ca+v*sa,z=Z+v*ca-u*sa
   let y=groundAt(x,z)+h*lift-.051+sin(.72*x+.119*z)*lift*.169
   const tint=shade*lerp(.147,.185,ramp(lift,.031,.765))
   return [x,y,z,x-.411*y,z+.382*y,schist?[tint*1.11,tint,tint*.954]:shade]
 }
 let rock=rows.map(([rad,h],j)=>offsets.map((t,i)=>at(tau*i/n+.049*j,t*rad,h+r()*(lod?.22:.102),.322+.466*j/(rows.length-1)+r()*.114)))
 const top=at(0,0,1.054,.962)
 faces(k,schist||m.cap,f=>{
   for(let i=0;i<n;i++){
      let j=(i+1)%n
      for(let a=0;a<rows.length-1;a++){
         const A=rock[a],B=rock[a+1]
         f(A[i],A[j],B[j]);f(A[i],B[j],B[i])
      }
      f(rock.at(-1)[i],rock.at(-1)[j],top)
   }
 })
 if(lod)return
 faces(k,m.leaf,q=>{
   for(let j=0;j<n*3;j++){
     const theta=r()*tau,id=j%4===1?0:j%4===2?3:j%3?15:13
     let [x,y,z]=at(theta,.824+r()*.237,.078,.832)
     if(!inside(x,z,2))continue
     tuft(q,r,x,y-.117,z,id,.376+r()*.86,.192+r()*.432,0,.85)
   }
 })
}
const allowed=[
 [8,9,15,10,4,2,4,15,7,7,5,14,6,6,11,1,9,14,8,15,2,14,10,6,9,8,4,5],
 [3,7,6,15,7,9,6,14],
 [2,3,3,15,6,7,9,1,14,11,0,0,10,3,9,15,2,14,1,0,2,7,11,3,0,12,15,6,1]]
const sizes=[.454,.472,.378,.374,1.132,1.038,.946,.734,.762,.712,.951,.787,1.019,.738,.738,.664]
// The four-sepal disk wraps to a folded, asymmetrical bloom. A separate
// set of branches and curved leaves remains visible from underneath.
function mopheads(k,m,plants,lod,seed){
 if(!plants.length)return
 const heads=[],r=k.rng(337421+seed),scale=(c,w)=>[c[0]*w,c[1]*w,c[2]*w]
 const leaf=[.096,.162,.037],shaft=[.087,.116,.023]
 for(let [x,y,z,w,h,id,i] of plants){
   const n=lod?2:k.eco?3:3+floor(2*r())
   const rot=tau*r()
   for(let j=0;j<n;j++){
     const t=rot+2.4*j+r()*.39,d=j?w*(.093+.132*r()):.035*w
     const X=x+d*cos(t),Z=z+d*sin(t),Y=y+h*(j?.644+.376*r():.96+.122*r())
     if(!inside(X,Z,i))continue
     const size=(.095+r()*.063)*(lod?1.146:1)
     heads.push([X,Y,Z,size,id,r()*tau,x,y,z])
   }
 }
 faces(k,m.flower,q=>{
   const n=lod||k.eco?6:8
   for(const [x,y,z,size,id,t] of heads){
     const u=(id%4+.5)*.25,v=(3-floor(id/4)+.5)*.25
     const tilt=sin(t)*.316,bright=.865+.517*r()
     const point=(a,d,lift,tone)=>{
       const U=d*cos(a),V=d*sin(a),f=.914+.147*r()
       const X=cos(t)*U-sin(t)*V,Z=sin(t)*U+cos(t)*V
       return [x+size*X*f,y+size*(lift+tilt*U+.072*sin(7*a+t)),z+size*Z*f,
               u+.122*U,v+.122*V,tone*bright]
     }
     const top=point(0,0,.602,1.109),outer=[],inner=[]
     for(let i=0;i<n;i++){
       const a=tau*i/n
       outer.push(point(a,1.004,-.319+.137*r(),.359+.148*r()))
       inner.push(point(a,.682,.381+.074*r(),.797+.117*r()))
     }
     for(let i=0;i<n;i++){
        const j=(i+1)%n
        q(inner[i],outer[i],outer[j],inner[j])
        q(inner[i],inner[j],top)
     }
   }
 })
 if(lod)return
 faces(k,m.bloom,q=>{
    for(const [x,y,z,size,id,t,bx,by,bz] of heads){
      const p=(u,v,w,c)=>[u,v,w,0,0,c]
      const stalk=(f,u,v,c)=>p(lerp(bx,x,f)+u,lerp(by,y,f),lerp(bz,z,f)+v,c)
      const d=.0047*cos(t),e=.0047*sin(t)
      q(stalk(.19,d,e,shaft),stalk(.19,-d,-e,shaft),stalk(1,-d,-e,leaf),stalk(1,d,e,leaf))
      const n=k.eco?2:4
      for(let i=0;i<n;i++){
        const a=2.39*i+t,h=.723+.052*i,l=.098+.136*r(),u=l*cos(a),v=l*sin(a)
        const o=scale(leaf,.527+.659*r()),mid=stalk(h+.051,u*.481,v*.481,scale(o,1.147))
        const base=stalk(h,0,0,scale(o,.416)),tip=stalk(h-.056,u,v,scale(o,.661))
        for(let s of [-1,1]){
           const edge=stalk(h+.016,.546*u-s*.278*v,.546*v+s*.278*u,o)
           q(base,edge,tip,mid)
        }
      }
    }
 })
}

function drift(k,m,lod,index,start,end,seed){
 const heads=[]
 const r=k.rng(3137*seed+217),types=allowed[index],n=types.length
 const step=lod?1.488:k.eco?.938:.746
 const foot=lod?2.16:k.eco?1.44:1.188
 faces(k,m.leaf,q=>{
   for(let z=start;z<end;z+=step)for(let x=81;x<129;x+=step){
      let u=x+step*(r()-.494)*.82,v=z+step*(r()-.494)*.83
      if(!inside(u,v,index))continue
      if(index===2){
         if(banks.some(p=>abs(v-p[1])<7.6&&bank(u,v,p)<.804))continue
         if(yews.some(([x,z,w])=>(x-u)**2+(z-v)**2<w*w*.64))continue
      }
      let a=v*1.262+sin(u*.751+v*.358)*2.331+.835*sin(u*2.138+v)+u*.249
      let i=floor(174+a*.235+sin(u*.28)*3.111+cos(v*.51)*1.47+sin(3.13*floor(u*.291))*.677)%n
      let id=r()<.237?types[floor(r()*n)]:types[i]
      if(index!==2&&r()<.136)id=r()<.574?13:14
      let w=(.973+.917*r())*foot
      let h=sizes[id]*(.686+.676*r())*(1+.145*cos(a*.77))
      if(id===4||id===5)w*=1.16
      if(!lod&&(!inside(u+.42,v,index)||!inside(u-.42,v,index)||!inside(u,v-.42,index)||!inside(u,v+.42,index))){
        w*=.646;h*=.747
        if(index!==2&&id===4)id=15
      }
      let y=groundAt(u,v)-.056
      if(id===4||id===5){
        heads.push([u,y,v,w,h,id,index])
        tuft(q,r,u,y,v,id===4?14:13,w*.827,h*.906,lod,.681+.277*r())
      }else tuft(q,r,u,y,v,id,w,h,lod,.759+.382*r())
   }
 })
 mopheads(k,m,heads,lod,seed)
}
// Echinacea, rudbeckia and daisies at the iron chain. A short foreground
// row keeps individual tilted rays and cones visible when looking down.
function rays(k,mat,id){
 const r=k.rng(44357+id*129),types=[[.683,.177,.358],[.932,.494,.138],[.943,.872,.757],[.874,.383,.431]]
 const leaf=[.12,.183,.032],stem=[.164,.201,.056]
 const scale=(c,w)=>[c[0]*w,c[1]*w,c[2]*w]
 const v=(x,y,z,c)=>[x,y,z,0,0,c]
 faces(k,mat,q=>{
   function flower(x,z,type){
     if(!inside(x,z,id)||id===2&&obstacle(x,z))return
     const y=groundAt(x,z)-.03,a=tau*r(),U=.16*sin(a),V=.16*cos(a)
     const X=x+U,Y=y+.694+r()*.429,Z=z+V
     const stalk=(t,u,w,col)=>v(x+U*t+u,lerp(y,Y,t),z+V*t+w,col)
     const low=scale(stem,.374)
     for(let i=0;i<2;i++){
       const d=i?.003:0,e=i?0:.003
       q(stalk(0,d,e,low),stalk(0,-d,-e,low),stalk(1,-d,-e,stem),stalk(1,d,e,stem))
     }
     for(let j=0;j<5;j++){
       const b=a+j*2.39,t=.362+.114*j,len=.095+.161*r(),d=.117*len
       const u=len*sin(b),w=len*cos(b),c=scale(leaf,.67+.37*r())
       q(stalk(t,0,0,low),stalk(t+.08,.45*u-d*cos(b),.45*w+d*sin(b),c),
          stalk(t+.03,u,w,scale(c,1.24)),stalk(t+.051,.57*u+d*cos(b),.57*w-d*sin(b),c))
     }
     const tone=scale(types[type],.769+.36*r()),pollen=type===2?[.893,.49,.075]:type===1?[.149,.079,.028]:[.427,.164,.041]
     const len=(.042+.039*r())*(type===2?.79:1),bend=(r()-.5)*.711
     const tip=(b,s,h,c)=>v(X+len*cos(b)*s,Y+len*(h+bend*sin(b-a)*s),Z+len*sin(b)*s,c)
     const cone=tip(0,0,type===1?.423:.318,scale(pollen,1.64))
     const n=type===2?13:11
     for(let i=0;i<n;i++){
       const b=a+tau*i/n,g=1-.218*r(),drop=type===0?-.391-.211*r():-.122+.219*r()
       const c=scale(tone,.875+r()*.179),rim=scale(c,1.167)
       const inner=tip(b,.138,0,scale(c,.628))
       const left=tip(b-.282,.654,drop*.448,c),right=tip(b+.278,.68,drop*.588,c)
       q(inner,left,right)
       q(left,tip(b-.142,g,drop+.071,rim),tip(b+.117,g,drop,rim),right)
       q(tip(b,.29,0,pollen),cone,tip(b+tau/n,.29,0,pollen))
     }
   }
   const p=rings[id],gap=k.eco?16.12:9.865
   let next=r()*gap
   for(let i=0;i<p.length;i++){
     const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=hypot(X-x,Z-z)
     while(next<l){
       const u=lerp(x,X,next/l),w=lerp(z,Z,next/l),t=floor(4*r())
       const a=(Z-z)/l,b=(x-X)/l,s=inside(u+a*.34,w+b*.34,id)?1:-1
       const count=3+floor(1.97*r())
       for(let j=0;j<count;j++){
         const d=s*(.201+.366*r()),jitter=(r()-.5)*.72
         flower(u+a*d-b*jitter,w+b*d+a*jitter,t)
       }
       next+=gap*(.565+.879*r())
     }
     next-=l
   }
 })
}
function specimen(k,m,lod,s,i){
 const r=k.rng(1577+17*i),[x,z,w,h]=s,y=groundAt(x,z)-.116
 const n=lod?4:14
 k.rod(x,y,z,x,y+h*.675,z,w*.058,0x564535,6)
 faces(k,m.leaf,q=>{
   for(let j=0;j<=n;j++){
     const t=tau*j/n,s=j?(.346+r()*.321):0
     let X=x+w*s*cos(t),Z=z+w*s*sin(t)
     let level=groundAt(X,Z)
     const Y=j?level+h*(.16+r()*.205):y+.16
     if(!lod&&j)k.rod(x,y+.18,z,X,Y+h*.22,Z,.059,0x544534,5)
     tuft(q,r,X,Y,Z,j%3?12:13,w*(j?.93:1.39),h*(j?.728+r()*.16:1.16),lod,.861+r()*.14)
     if(!lod)tuft(q,r,X,level-.052,Z,13,w*.479,h*.421,lod,.693)
   }
 })
}


// Top terrace and the two faces of the lower arch.
function groveUnderstorey(k,m,lod){
 const {lindenRows,garden,ridge}=land
 const r=k.rng(70331)
 faces(k,m.leaf,q=>{
   for(let z=-141;z< -97;z+=lod?1.75:.658)for(let x=89;x<104;x+=lod?1.69:.697){
      const a=x+r()*.427,b=z+r()*.454
      if(CityGeo.contains(garden,a,b)){
        tuft(q,r,a,ridge(a,b)+.394,b,r()<.336?13:15,lod?2.84:1.151,.429+r()*.283,lod,.685)
      }
   }
 })
 for(let [x,z,,,d] of lindenRows){
   if(CityGeo.contains(garden,x,z))continue
   const w=.528+d*.533
   let p=[]
   for(let j=0;j<13;j++){
     const a=tau*j/13,t=w*(.863+.222*r())
     p.push([x+t*cos(a),z+t*sin(a)])
   }
   surface(k,m.soil,p,(x,z)=>ridge(x,z)+.018,.82,[97,110.81])
   if(lod)continue
   faces(k,m.leaf,q=>{
     for(let i=0;i<4;i++){
       const t=r()*tau,u=x+w*.531*cos(t),v=z+w*.531*sin(t)
       tuft(q,r,u,ridge(u,v)+.017,v,15,.421,.163+r()*.196,0,.688)
     }
   })
 }
}
function archFoliage(k,m,lod){
 const {portal,landing}=land,r=k.rng(413)
 faces(k,m.leaf,q=>{
  function plant(f,a,b,w,h,id=13){
    let [x,z]=f.to(a,b)
    const y=yAt(x,z)-.188
    tuft(q,r,x,y,z,id,w,h,lod,.72+.279*r())
  }
  for(let s of [-1,1]){
    for(let w of [-1,1]){
      for(let i=0;i<(lod?8:42);i++){
        const b=w*(2.01+10.823*r()),u=.086*b+s*(2.527+r()*2.747)
        plant(portal,u,b,lod?3.33:.549+1.327*r(),.471+r()*.923,r()>.347?12:r()>.5?15:11)
      }
    }
    for(let i=0;i<(lod?12:61);i++){
      const v=r()*7.743+.133
      plant(landing,s*(4.038+r()*3.1),v,lod?2.51:.818+r()*.92,.442+r()*.711,i%3===0?9:i%3===1?14:15)
    }
    for(let i=0;i<31;i++){
      const u=r()*10.514-5.257,v=s*(1.56+r()*.118)
      if(abs(u)<1.9&&r()>.28)continue
      const len=r()*(abs(u)>4?15:abs(u)>3?9:4)+.33
      for(let j=0;j<len;j++){
         const [x,z]=portal.to(u+r()*.18,v+s*.033*sin(j))
         tuft(q,r,x,77.667-.243*j,z,12,.54+r()*.388,.283+r()*.289,lod,.76)
      }
    }
  }
 })
}
function mat(k,jobs){
 if(k.shared.TryonBedMap)return k.shared.TryonBedMap
 const {T}=k,map=k.tex(1024,1024,()=>{},true)
 map.anisotropy=4;map.wrapS=map.wrapT=T.ClampToEdgeWrapping
 const c=map.image.getContext('2d')
 const leaf=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.325})
 leaf.userData.localOrigin=true
 leaf.name='Heather, heath and perennial border'
 leaf.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal=normalize(normal*.463+viewMatrix[1].xyz);totalEmissiveRadiance+=diffuseColor.rgb*.105;')
 }
 leaf.customProgramCacheKey=()=>'heather-garden-1'
 const rail=new T.MeshLambertMaterial({color:0x28322e,side:T.DoubleSide})
 rail.userData.localOrigin=true
 const bloom=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 bloom.userData.localOrigin=true
 bloom.name='Rudbeckia and echinacea'
 const flower=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.38})
 flower.userData.localOrigin=true
 flower.name='Hydrangea florets'
 const archive={leaf,rail,bloom,flower}
 for(let id=0;id<16;id++){
   const r=k.rng(441731+id*1146),n=id<4?77:id>=12&&id<15?131:1
   // Defer parts of dense brush swatches. Preserve the seed and the draw
   // order, so staged replay has the same leaves as a single cold build.
   for(let i=0;i<n;i+=26)jobs.push(function heaths(){drawBed(c,id,r,i,min(i+26,n))})
 }
 jobs.push(function borderSheet(){map.needsUpdate=true;k.shared.TryonBedMap=archive})
 return archive
}
function prepare(k,m,lod,T,jobs){
 const palette=mat(k,jobs)
 m.leaf=palette.leaf;m.bloom=palette.bloom;m.flower=palette.flower
 for(let b=0;b<banks.length;b+=6)jobs.push(function schist(){
    for(let i=b;i<min(b+6,banks.length);i++)boulder(k,m,lod,banks[i],i)
 })
 for(let j=0;j<3;j++){
   const p=rings[j]
   if(!lod)jobs.push(function flowerRays(){rays(k,palette.bloom,j)})
   jobs.push(function plantedBorder(){bedEdge(k,m,lod,T,p)})
   if(!lod&&j!==1)jobs.push(function ironChain(){chain(k,p)})
   const a=min(...p.map(t=>t[1])),b=max(...p.map(t=>t[1])),span=lod?43:12
   for(let z=a;z<b;z+=span)jobs.push(function driftPlanting(){drift(k,m,lod,j,z,min(z+span,b),floor(z)*1081+47*j)})
 }
 for(let j=0;j<yews.length;j++)jobs.push(function yewTrees(){specimen(k,m,lod,yews[j],j)})
 jobs.push(function terraceBeds(){groveUnderstorey(k,m,lod)})
 jobs.push(function crawlingIvy(){archFoliage(k,m,lod)})
}
window.CityFortTryonBeds={rings,prepare,obstacle,tuft,mat}
})()
