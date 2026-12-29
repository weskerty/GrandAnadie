// Fifth Avenue at 105th Street. Three formal gardens on a stepped site.
// References, access notes and relief checks in research/reservoirGarden.md.
;(()=>{
'use strict'
const {cos,sin,PI,abs,max,min,hypot,floor,ceil,sqrt,atan2}=Math,TAU=PI*2
const lon=-73.9523528406024,lat=40.7937223060024
const [X,Z]=CityGeo.project(lon,lat),A=CityGeo.theta-29*CityGeo.radians,C=cos(A),S=sin(A)
const world=(x,z)=>[X+x*C+z*S,Z+z*C-x*S],local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
const rng=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
const pair=[-1,1],clamp=v=>max(0,min(1,v)),lerp=(u,v,a)=>u+(v-u)*a
const F=-43.49,N=.85,NZ=-68.23,E=.83,EZ=69.16
// The Conservancy chose 44 redbud crabapples in 2023. Keep the original
// six stations per row and interpolate the other five beside the cut-throughs.
const crabXs=[-33,-27.1,-20.897,-14.84,-8.79,-2.72,3.325,7.918,15.433,19.84,24.21]
// The last bay ends before the turn from the upper stair landing.
const arches=13,Alim=.779,rails=[22.931,25.01],crabSeats=[-24.008,-11.816,.298,11.683,17.656]
const porch=11.87,foot=-46.35,head=-58.55,steps=24
const edge=[
 [-101.3,-7,8],[-99.8,-14,16],[-95,-22,25.8],[-89,-26.9,30],[-84,-30,35.4],
 [-70,-32.86,35.4],[-60,-32.5,35.4],[-53,-35,35.4],[-47,-42,35.4],[-41,-46.42,35.4],
 [-22.14,-46.42,35.4],[-21.86,-64.41,35.4],[-15,-67.57,35.4],[-8,-70.15,35.4],
 [0,-71.38,35.4],[8,-70.15,35.4],[15,-67.57,35.4],[21.86,-64.41,35.4],[22.14,-46.42,35.4],
 [43,-46.42,35.4],[48,-38,35.4],[55,-33.74,35.4],[70,-33.74,35.4],[85,-29,31.32],
 [94,-22.43,24.94],[100,-14.22,16.02],[103,-6.77,8.6]
]
const stairs=[18.128,21.694],front=44.31
let raw=()=>7.47
const ground=(x,z)=>raw(...world(x,z))+.046
// The gridded ridge originally passed through the lawn. Correct just the
// garden nodes before the city clips its paths, furniture and tree positions.
// Retain the survey grid on Fifth Avenue and at the edge of Harlem Meer.
function init(k){
 if(!k.height)return
 raw=k.height
 const f=raw.field
 if(!f||f.D!==16)return
 const nodes=[
 // X rises from -832 to -752. Zero entries preserve existing elevations.
  [-8960,0,0,0,585,585,585],
  [-8944,0,0,632,585,585,585],
  [-8928,0,0,704,659,654,659],
  [-8912,1192,899,765,742,741,742],
  [-8896,978,749,747,747,747,747],
  [-8880,947,747,747,747,747,747],
  [-8864,956,747,747,747,747,747],
  [-8848,1161,883,762,749,749,751],
  [-8832,0,0,883,808,811,813],
  [-8816,0,0,0,841,841,841],
  [-8800,0,0,0,841,841,841]
 ]
 for(let [z,...row] of nodes)for(let [j,value] of row.entries()){
   const x=-832+16*j,i=(x-f.X)/16,n=(z-f.Z)/16
   if(value&&Number.isInteger(i)&&Number.isInteger(n)&&i>0&&n>0&&i<f.W&&n<f.H)f.values[n*f.W+i]=value
 }
}
function garden(x,z){
 if(abs(z)<4.87&&x>35.39&&x<48.29)return true
 if(x< -71.38||x>35.4||z<edge[0][0]||z>edge.at(-1)[0])return false
 let a=0,b=edge.length-1
 while(a+1<b){const i=(a+b)>>1;if(edge[i][0]>z)b=i;else a=i}
 const t=(z-edge[a][0])/(edge[b][0]-edge[a][0])
 return x>=lerp(edge[a][1],edge[b][1],t)&&x<=lerp(edge[a][2],edge[b][2],t)
}
function maskTree(X,Z){
 if(X< -860||X> -707||Z< -9000||Z> -8760)return false
 const [x,z]=local(X,Z)
 // Retain the outer canopies and selected mature trees in the English beds.
 if(z< -32.74&&z> -37.88&&abs(x)>3.2&&x> -30&&x<28.52)return false
 if(z>37.43&&z<53.794&&abs(x-E)>3.32&&abs(x-E)<16.5){
   if([39.161,45.65,52.139].some(t=>abs(t-z)<1.517))return false
 }
 if(z>49&&z<69&&(abs(x-E)>21.412&&abs(x-E)<25.834||x< -10&&x> -16&&abs(z-58)>2.65))return false
 if(z>72&&z<94&&abs(x-E)>18&&hypot(x-E,z-EZ)<26.333)return false
 if(z>81&&abs(x-1)<19&&hypot(x-E,z-EZ)>22.5)return false
 return garden(x,z)
}
function treadY(z,index){return lerp(ground(foot,z),porch,index/steps)}
function rise(x,z){
 if(x<=head)return porch
 return treadY(z,ceil(clamp((foot-x)/(foot-head))*steps-.000001))
}
function terrace(x,z){
 const v=abs(z)
 if(v>=stairs[0]&&v<=stairs[1]&&x>=-64.33&&x<foot)return rise(x,z)
 if(x<F&&v<=stairs[0]){
   const r=hypot(x-F,z)
   if(r>=22.29&&r<=27.173)return porch
 }
 return null
}
function gateStep(x){
 if(x<39.3||x>47.62)return null
 return .123*min(3,ceil((x-39.3)/.393),ceil((47.62-x)/.393))
}
function walk(x,z){
 if(!garden(x,z))return null
 const v=abs(z)
 if(x<F&&v<22){
   const y=terrace(x,z)
   if(y!==null)return y
 }
 const base=ground(x,z)
 if(x>39.3&&v<4.46)return base+(gateStep(x)||0)
 if(x>-36.72&&x<25.5&&v<13.98)return base+.067
 return base
}
const archFront=x=>abs(x-front)
function block(x,z){
 const v=abs(z)
 if(x< -75||x>48.6||v>105)return false
 if(x>34.8&&archFront(x)<.376&&(z>-.022&&z<24||z< -1.974&&z> -24))return true
 if(x<front&&x>front-2.482&&abs(z+1.936)<.173)return true
 if(x<44.019&&x>37.68&&v>4.859&&v<23.809)return true
 if(v>22.26&&v<24.866&&x>=-40.52&&x<=28.34)return true
 if(v>21.504&&v<22.086)for(const u of crabSeats)if(abs(x-u)<1.085)return true
 if(abs(v-17.578)<.157||abs(v-21.67)<.157){
   const dz=v<19?17.578-v:21.67-v
   for(const u of crabXs)if((u-x)**2+dz*dz<.157**2)return true
 }
 if(v<22){
   const r=hypot(x-F,z)
   if(r<4.742)return true
   // Check the plinths and the visible sections of the curved seat.
   // The gaps between the posts stay open on both sides of the walk.
   if(x<F&&v<18.618&&r>22.63&&r<26.72){
     const a=atan2(v,F-x)
     if(r>25.99){
       const d=a-.158*min(4,Math.round(a/.158))
       if(abs(r*sin(d))<1.9455&&abs(r*cos(d)-26.316)<.316)return true
     }else if(abs(r-rails[0])<.202||abs(r-rails[1])<.202){
       const i=min(arches,Math.round((a+Alim)*arches/(2*Alim)))
       const d=a-lerp(-Alim,Alim,i/arches)
       if(abs(r*sin(d))<.199&&abs(r*cos(d)-rails[r>24?1:0])<.18)return true
     }
   }
   if(x<F&&v<18.153){
     if(r>26.812&&r<27.42||r>22.008&&r<22.617)return true
     if(r<22.534&&r>9.113){
       const a=atan2(v,F-x)
       if(a<(r<17.381?1.289:.947))return true
     }
   }
   if(x<=foot&&x>=-64.46&&v>17.78&&v<18.39&&x>head+.029)return true
   if(x<=foot&&x>=-64.46&&v>21.453&&v<22.056)return true
   if(x< -63.97&&x> -64.57&&v>18.031&&v<21.664)return true
   if(x>=-38.04&&x<=26.36&&v>=14.169&&v<16.77){
     if(![-18,-4.22,9.57,21.97].some(a=>abs(x-a)<1.161))return true
   }
   if(x>24.811&&x<26.44&&v<15&&v>2.106)return true
   if(x>=-38.12&&x<=-36.32&&v>10.27&&v<15.72)return true
 }
 if(abs(z-NZ)<27.2&&abs(x-N)<24.77){
   if(hypot(x-N,max(0,abs(z-NZ)-3.448))<3.141)return true
   const u=abs(x-N)/23.465,d=abs(z-NZ)/26.019,t=hypot(u,d),a=atan2(d,u)
   if(t>.996&&t<1.036&&a>.077&&a<1.494&&abs(a-PI*.25)>.106)return true
 }
 if(abs(x-E)<3.928&&abs(z-EZ)<6.46&&hypot(x-E,max(0,abs(z-EZ)-2.481))<3.81)return true
 return false
}
const paver=(x,z)=>[x,ground(x,z),z]
const rectangle=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
function surface(k,m,draw){
 const {T}=k,p=[],u=[],c=[],I=[]
 function add(a,tone){
   p.push(a[0],a[1],a[2]);u.push(a[3]??0,a[4]??0)
   const t=a[5]??tone;c.push(t,t,t)
 }
 function face(a,b,d,e,tone=1){
   const n=p.length/3
   add(a,tone);add(b,tone);add(d,tone)
   I.push(n,n+1,n+2)
   if(e){add(e,tone);I.push(n,n+2,n+3)}
 }
 draw(face)
 if(!I.length)return
 const g=new T.BufferGeometry()
 for(const [name,arr,d] of [['position',p,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,d))
 g.setIndex(I);g.computeVertexNormals()
 k.add(g,m)
}
function patch(k,m,poly,offset=0,tone=1,target){
 function draw(q){
   const emit=P=>{
     const points=P.map(([a,b])=>{
       const [x,z]=local(a,b),v=typeof tone==='function'?tone(x,z):tone
       return [x,ground(x,z)+offset,z,x,z,v]
     })
     for(let i=2;i<points.length;i++)q(points[0],points[i],points[i-1],null,tone)
   }
   const P=poly.map(p=>world(...p))
   if(raw.polygon)raw.polygon(P,emit);else emit(P)
 }
 if(target)draw(target)
 else surface(k,m,draw)
}
// The botanical atlas is filled a cell per build step. Petal clusters
// overlap on living stems, with free edges above the cut yew and boxwood.
function paintPlant(c,id){
 const r=rng(7629+id*473),h=256
 c.save();c.translate((id%4)*h,floor(id/4)*h)
 c.beginPath();c.rect(2,2,252,252);c.clip()
 function leaf(x,y,w,d,a,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,d,a,0,TAU);c.fill()
 }
 function line(x,y,X,Y,w,col){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const petals=[[],[],['#ffffef','#eee9cc','#fafae8'],['#fff5e9','#ffeae3','#ffccdb'],
  ['#d22235','#f94444','#b51828'],['#fee578','#ffb826','#ffc036'],['#d64479','#f190bc','#eba5ab'],
  ['#fffef7','#f7f4e0','#e7dcc5'],['#9c86e5','#7763b8','#aa98e5'],['#fae681','#ffe462','#f5b63a'],
  ['#e16435','#fd8b45','#e43f22'],[],['#c3b6ee','#9b80cd','#775d9e'],[],[],[]][id]
 const foliage=id===11?['#556435','#b7bc81','#a1b770','#d9c788']:id===1||id===13?
   ['#273d21','#566a32','#66793d','#9eb364']:['#19331c','#364e28','#536833','#86924a']
 const ink=(v=1)=>foliage[min(3,max(0,floor(2.55*r()+v)))]
 if(id===14){
   // Lily pad with radial veins and a single notched margin.
   c.fillStyle='#568049';c.beginPath();c.moveTo(128,128);c.arc(128,128,117,.149,TAU-.174);c.fill()
   for(let j=0;j<20;j++){
     const a=j*.301+.18
     line(128,128,128+cos(a)*114,128+sin(a)*114,1.65,'#91aa5c7a')
   }
   leaf(125,128,12,13,0,'#77914a')
   for(let j=0;j<164;j++)leaf(128+177*(r()-.5),128+149*(r()-.5),1+r()*2,1.43,0,'#acc1686e')
 }else if(id===15){
   for(let j=0;j<540;j++){
     const a=r()*TAU,d=sqrt(r())*112
     leaf(128+cos(a)*d,128+sin(a)*d,1.4+r()*6,1+r()*4,a,'#f9f2da')
   }
 }else if(id===0||id===2||id===3||id===12||id===13){
   // A single branching spray, rooted at the fold of the leaf mesh.
   // Wisteria trails down from above. Crabapple buds occupy short spurs.
   const down=id===12,apple=id===2||id===3
   const palette=apple?['#203719','#304a1c','#465e23','#668734','#91a83e']:
     id===13?['#172d1a','#29461d','#476128','#618231','#849e41']:
     ['#192e1f','#23452a','#375b2a','#59772b','#7f9331']
   const fy=y=>down?256-y:y
   function blade(x,y,a,l,g){
     const dx=cos(a)*l,dy=sin(a)*l,d=l*(.281+.215*r())
     leaf(x+dx,y+dy,l,d,a,palette[g])
     if(g>1)leaf(x+dx+.193*dy,y+dy-.193*dx,l*.827,d*.473,a+.089,palette[g+1])
   }
   function bloom(x,y,phase){
     for(let u=0;u<(id===3?4:3);u++){
       const f=phase+2.4*u,t=3+r()*9,X=x+cos(f)*t,Y=y+sin(f)*t
       line(x,y,X,Y,.92,'#883e3d')
       const size=1.5+2.05*r()
       if(u===0||r()<.143){
         leaf(X,Y,size*.79,size*1.36,f,id===3?'#da546d':'#ed8593')
         leaf(X-.6,Y-1,size*.68,size*.58,f,'#ffbcc0')
       }else{
         for(let p=0;p<5;p++){
           const a=f+p*TAU/5
           leaf(X+cos(a)*size,Y+sin(a)*size,size*1.17,size*.798,a,petals[floor(3*r())])
         }
         leaf(X,Y,size*.568,size*.49,0,'#f9c673')
       }
     }
   }
   const limbs=down?6:7
   for(let j=0;j<limbs;j++){
     const f=j/(limbs-1)-.5,X=129+178*f+(r()-.5)*23
     const Y=(down?82:24)+376*f*f+32*r(),x0=128+(r()-.5)*9,y0=249
     const a0=atan2(Y-y0,X-x0)
     line(x0,fy(y0),X,fy(Y),2.91,down?'#3f4520':'#584835')
     for(let n=0;n<7;n++){
       const t=.234+.121*n,s=n%2?-1:1
       const x=lerp(x0,X,t),y=lerp(y0,Y,t),a=a0+s*(.527+.74*r())*(n===6?.467:1)
       const len=(1.19-.57*t)*(37+49*r())
       const U=max(13,min(243,x+cos(a)*len)),V=max(16,min(224,y+sin(a)*len))
       line(x,fy(y),U,fy(V),1.48,'#5b5a2e')
       for(let q=0;q<11;q++){
         const k=(q+.51)/11,d=a+(q%2?-1:1)*(.528+r()*.916)
         const g=min(3,floor(r()*2.57+(1.-y/256)*.84+.613*k))
         blade(lerp(x,U,k),fy(lerp(y,V,k)),down?-d:d,(4.02+r()*6.81)*(1.053-.233*k),g)
       }
       if(apple&&r()<(id===2?.58:.779))bloom(U,V,a)
       if(down&&n>2&&r()<.441){
         const drop=26+r()*52,skew=r()*16-8
         line(U,fy(V),U+skew,fy(V)+drop,.737,'#545229')
         for(let p=0;p<21;p++){
           const q=(p+r()*.791)/21,w=1.59+4.6*(1.-q),s=(p%2?1:-1)
           const x=U+skew*q+s*w*(.218+r()),y=fy(V)+q*drop
           leaf(x,y,w*.933,2.18,.433*s,petals[floor(r()*3)])
           leaf(x+.371*w*s,y-.796,w*.472,1.29,-.37*s,'#e9d7e8')
         }
       }
     }
   }
 }else{
   const N=id===1||id===11?76:26
   for(let j=0;j<N;j++){
     const x=8+r()*240,h=98+r()*134,y=250-h,X=x*.63+127*.37
     const color=ink(0),w=id===11?2.18:3.66
     line(X,260,x,y,w,color)
     for(let n=0;n<7;n++){
       const t=.42+r()*.58,s=n%2?1:-1,a=t*.889-.34
       leaf(x+(X-x)*t+s*11,y+h*t,17+r()*13,1.9+r()*5,-s*(a+.447),ink(.76-.87*t))
     }
     if(id===11){leaf(x,y,1+r()*1.56,7+r()*12,.27,'#a1a868');continue}
     if(!petals.length)continue
     if(id===8){
       for(let k=0;k<17;k++)leaf(x+(r()-.5)*(5+.47*k),y+1.83*k,2.82,2.09,r()*PI,petals[floor(r()*3)])
     }else if(id===4||id===5||id===6){
       for(let s of [-1,1,0])leaf(x+s*4,y,5,9,s*.29,petals[s+1])
     }else{
       for(let k=0;k<9;k++){
         const f=k*TAU/9
         leaf(x+cos(f)*6,y+sin(f)*5,6.4,2.88,f,petals[floor(r()*3)])
       }
       leaf(x,y,4.3,3.6,0,id===7?'#dfa84c':'#ae642f')
     }
   }
 }
 c.restore()
}
function paint(k,lod){
 const {T}=k,r=rng(9296),m={}
 const grain=document.createElement('canvas');grain.width=grain.height=128
 const jobs=[function gritPlate(){
   const c=grain.getContext('2d',{willReadFrequently:true}),d=c.createImageData(128,128)
   for(let i=0;i<d.data.length;i+=4){
     d.data[i]=d.data[i+1]=d.data[i+2]=r()*255;d.data[i+3]=255
   }
   c.putImageData(d,0,0)
 }]
 function tile(name,size,step,color,noise,rough,paint){
   jobs.push(function gardenSurface(){
     const map=k.tex(size,size,(c,w,h)=>{
       c.fillStyle=color;c.fillRect(0,0,w,h);paint(c,w,h)
       c.globalAlpha=noise;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h)
     },true)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(1/step)
     m[name]=new T.MeshStandardMaterial({map,bumpMap:k.eco?null:map,bumpScale:rough,roughness:.91,vertexColors:true,side:T.DoubleSide})
   })
 }
 tile('walk',512,4.2,'#52544c',.217,.059,(c,w,h)=>{
   const palette=['#a9a696','#b6b4a8','#aaa9a4','#b3b1a3','#b6b3a9','#a2a097','#aaaaa5']
   for(let j=0;j<8;j++){
     const n=5+(j%2),L=w/n,Y=j*64
     for(let i=-1;i<n;i++){
       const x=(i+(j%2)*.45)*L
       c.fillStyle=palette[floor(r()*7)];c.fillRect(x+.847,Y+.748,L-1.694,62.504)
       c.fillStyle='#e1dbcca2';c.fillRect(x+1,Y+1,L-2,1.39);c.fillRect(x+1,Y+1,1.23,61)
       for(let j=0;j<22;j++){
         c.fillStyle=j%2?'#685f5317':'#efe9cd30'
         c.beginPath();c.ellipse(x+L*r(),Y+64*r(),1+17*r(),1.7+5*r(),r()*.423-.17,0,TAU);c.fill()
       }
     }
   }
 })
 tile('grass',512,7.68,'#426923',.155,.059,(c,w,h)=>{
   // Alternate passes of the mower. Soften the overlap between passes
   // and the wheel tracks alongside, with longer streaks of bent grass.
   const stripe=c.createLinearGradient(0,0,128,0)
   for(const [u,v] of [[0,.02],[.06,.093],[.37,.127],[.45,.134],[.51,.02],[.61,0],[1,.02]])
     stripe.addColorStop(u,'rgba(185,195,114,'+v+')')
   for(let i=0;i<4;i++){
     c.save();c.translate(i*128,0);c.fillStyle=stripe;c.fillRect(0,0,128,h);c.restore()
   }
   for(let i=0;i<156;i++){
     const x=r()*w,y=r()*h,d=11+32*r(),wash=c.createRadialGradient(x,y,0,x,y,d)
     wash.addColorStop(0,i%3?'#1d382535':'#c4aa4d2f');wash.addColorStop(1,'#62894300')
     c.fillStyle=wash;c.fillRect(x-d,y-d,d*2,d*2)
   }
   for(let i=0;i<3900;i++){
     c.fillStyle=i%3?'#192e2345':'#c1a94c68'
     c.fillRect(w*r(),h*r(),.59+r()*2.91,.63+r()*5.8)
   }
 })
 tile('wood',256,.711,'#5b4940',.166,.069,(c,w,h)=>{
   for(let i=0;i<480;i++){
     const x=r()*w,y=r()*h,d=.83+r()*3.23,l=2+r()*41
     c.fillStyle=i%3?'#2418166f':'#c3aba054'
     c.fillRect(x,y,d,l);if(y+l>h)c.fillRect(x,y-h,d,l)
   }
   // The lighter lenticels run across the younger wood.
   for(let i=0;i<327;i++){
     const x=r()*w,y=r()*h,d=2+r()*8
     c.fillStyle='#251e1dd9';c.fillRect(x,y+.8,d,1.31)
     c.fillStyle='#c99e848f';c.fillRect(x,y,d*.8,.93)
   }
 })
 tile('yew',384,1.94,'#1d301b',.099,.087,(c,w,h)=>{
   const colors=['#1d361a','#2b451e','#385222','#52762c','#74923b']
   // Put the scales on short cut stems. Pair the dark underside with
   // a narrow catch of skylight on the upper half of selected leaves.
   for(let j=0;j<254;j++){
     const x=r()*w,y=r()*h,a=r()*5.3-1.07,shift=r(),d=15+r()*31
     for(let i=0;i<9;i++){
       const u=x+cos(a)*d*i/8,v=y+sin(a)*d*i/8
       const f=a+(.371+r()*.973)*(i%2?-1:1),l=4+r()*5.36
       const X=(u+cos(f)*l+w)%w,Y=(v+sin(f)*l+h)%h
       const shade=min(4,floor(.277+1.663*r()+.161*i+1.415*shift))
       c.fillStyle=colors[shade];c.beginPath();c.ellipse(X,Y,l,l*.416,f,0,TAU);c.fill()
       if(i>6){
         c.fillStyle='#aec35c57';c.beginPath();c.ellipse(X,Y-.884,l*.865,l*.211,f,0,TAU);c.fill()
       }
     }
   }
 })
 tile('soil',256,2.1,'#594231',.292,.096,(c,w,h)=>{
   for(let i=0;i<1520;i++){
     c.fillStyle=i%3?'#3e2a1f93':'#c9995f66'
     c.fillRect(r()*w,r()*h,2+r()*8,.56+r()*3)
   }
 })
 jobs.push(function atlas(){
   const map=k.tex(1024,1024,()=>{},true)
   map.anisotropy=4;map.wrapS=map.wrapT=T.ClampToEdgeWrapping
   m.leaf=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.302,alphaToCoverage:!k.eco})
   m.leaf.onBeforeCompile=s=>{
     // The 44 redbud crabapples share two cells with existing blooms.
     // Keep the wisteria, separate garden beds and evergreen panels intact.
     window.CityCrownLayout?.season?.springDress(k,s,'vMapUv*4.','5.','vMapUv.y>.75&&vMapUv.x>.5')
     s.uniforms.gardenSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
     const light=T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
       float opposite=saturate(-dot(geometryViewDir,directLight.direction));
       float back=saturate(-dot(geometryNormal,directLight.direction));
       vec3 irradiance=directLight.color*(vec3(.119+.728*dotNL+.179*back)+
         vec3(.366,.305,.115)*opposite*opposite*(.636+.42*back));
     `)
     s.fragmentShader='uniform vec3 gardenSky;\n'+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',light)
       .replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         // Keep either side of a folded spray softly lit from the sky.
         // Fresh leaves let the sun through at their thinner margins.
         float tip=fract(vMapUv.y*4.);
         normal=normalize(normal*faceDirection*.571+viewMatrix[1].xyz*(.674+.312*tip));
         diffuseColor.rgb*=1.+.643*(1.-diffuseColor.a);
         totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.124,.142,.155),vec3(.254,.226,.145),tip)*gardenSky;
       `)
   }
   m.leaf.customProgramCacheKey=()=>'conservatory-bloom-3'
 })
 for(let i=0;i<16;i++)jobs.push(function plantSwatch(){paintPlant(m.leaf.map.image.getContext('2d'),i)})
 jobs.push(function waterPalette(){
   m.leaf.map.needsUpdate=true
   m.pond=new T.MeshStandardMaterial({color:0x314837,roughness:.326,metalness:.157,side:T.DoubleSide})
   m.pond.onBeforeCompile=s=>{
     s.uniforms.gardenClock=k.time||{value:0}
     s.vertexShader='varying vec2 poolXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poolXZ=position.xz;')
     s.fragmentShader='uniform float gardenClock;varying vec2 poolXZ;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       vec2 p=poolXZ;
       // Short capillary waves run across the broader breeze. The rising
       // central jets generate another radial set of wave fronts.
       vec2 localPt=mat2(.998033,.062692,-.062692,.998033)*(p-vec2(-767.38398,-8879.88165));
       vec2 center=localPt.y< -32.?vec2(.85,-68.23):(localPt.y>32.?vec2(.83,69.16):vec2(-43.49,0.));
       vec2 delta=localPt-center;
       float reach=center.y< -32.?3.448:(center.y>32.?2.481:0.);
       float radius=center.y< -32.?2.556:(center.y>32.?3.228:4.164);
       float margin=radius-length(vec2(delta.x,max(0.,abs(delta.y)-reach)));
       float t=gardenClock*.64,r=length(delta);
       float radial=.023*sin(26.*r-4.1*t+sin(14.*r-t))*exp(-r*.19);
       vec2 w=vec2(sin(p.x*8.4+p.y*4.1+t+sin(p.y*1.3)),cos(p.x*1.9+p.y*7.1-t))*.023;
       w+=.016*vec2(cos(p.x*16.+p.y*22.+t*2.),sin(p.y*16.+p.x*12.-t*1.9));
       w+=.009*vec2(sin(p.y*42.+sin(p.x*33.)-t*3.),sin(p.x*51.+sin(p.y*23.+t*4.)));
       w+=(delta/(.03+r))*radial;
       vec3 wave=normalize(vec3(w.x,1.,w.y));
       normal=normalize(mat3(viewMatrix)*wave);
       vec3 incident=normalize((vec4(-normalize(vViewPosition),0.)*viewMatrix).xyz);
       vec3 skyDir=reflect(incident,wave);
       float azimuth=atan(skyDir.z,skyDir.x);
       float ridge=.244+.13*sin(4.*azimuth)+.061*cos(13.*azimuth)+.036*sin(31.*azimuth);
       float tree=smoothstep(ridge-.034,ridge+.039,skyDir.y);
       float fresnel=pow(1.0-max(.0,dot(-incident,wave)),2.);
       float rim=smoothstep(.0,.36,margin);
       vec3 skyline=mix(vec3(.015,.038,.021),vec3(.147,.254,.323),tree);
       vec3 shimmer=vec3(.034,.045,.039)*pow(abs(sin(26.*r-t)*cos(p.y*44.+t)),13.);
       diffuseColor.rgb*=mix(.281,.927,rim);
       totalEmissiveRadiance+=rim*(skyline*(.16+.71*fresnel)+shimmer);
     `)
   }
   m.pond.customProgramCacheKey=()=>'garden-lilies'
   // Local contact with the water avoids an extra scene capture.
   const mist=k.tex(192,384,(c,w,h)=>{
     for(let j=0;j<137;j++){
       const H=h*(.49+.488*sqrt(r())),W=w*(r()-.5)*(.16+.834*r()),start=w*(.5+.058*(r()-.5))
       c.strokeStyle=j%3===0?'#cce6fa31':'#fffce938'
       c.lineWidth=.314+r()*.73;c.beginPath();c.moveTo(start,h)
       c.quadraticCurveTo(start+W*.19,h-2*H,start+W,h+7);c.stroke()
     }
     for(let j=0;j<1781;j++){
       const H=h*(.336+.651*sqrt(r())),W=w*(r()-.5)*(.36+.61*r()),t=r()
       c.fillStyle=j%3===0?'#c0def255':'#fffff5a0';c.fillRect(w*.5+t*W,h-4*t*(1-t)*H,.53+r()*1.86,.79+r()*2.34)
     }
   },true)
   m.spray=new T.MeshBasicMaterial({map:mist,transparent:true,opacity:.752,depthWrite:false,side:T.DoubleSide})
   m.spray.onBeforeCompile=s=>{
     s.uniforms.gardenClock=k.time||{value:0}
     s.fragmentShader='uniform float gardenClock;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       diffuseColor.a*=.73+.195*sin(31.*vMapUv.y+26.*vMapUv.x+gardenClock*5.)+.12*sin(13.*vMapUv.x+17.*vMapUv.y-gardenClock*6.);
     `)
   }
   m.spray.customProgramCacheKey=()=>'garden-jets'
   m.spray.userData.noShadow=m.pond.userData.noShadow=m.walk.userData.noShadow=m.grass.userData.noShadow=true
   k.shared.formalMaterials=m
 })
 k.phases(...jobs)
 return m
}
function layout(k,m,lod){
 const {T,box,group,rod}=k,near=lod===0,far=lod===2,thin=lod||k.eco
 const green=0x264638,iron=0x222b29,lime=0xbcb8a8,slate=0x858682
 const stepsAt=(n,a,b,map)=>Array.from({length:n+1},(_,i)=>map(lerp(a,b,i/n),i))
 const arc=(x,z,w,d,a=0,b=TAU,n=thin?28:52)=>stepsAt(n,a,b,t=>[x+cos(t)*w,z+sin(t)*d])
 function card(q,i,x,y,z,w,h,a,t=1,lean=0){
   const u=.5*w*cos(a),v=.5*w*sin(a),l=(i%4)*.25+.002,b=.75-.25*floor(i/4)+.002
   const X=x+lean*sin(a),Z=z-lean*cos(a)
   q([x-u,y,z-v,l,b,t*.52],[x+u,y,z+v,l+.246,b,t*.52],[X+u,y+h,Z+v,l+.246,b+.246,t*1.15],[X-u,y+h,Z-v,l,b+.246,t*1.15])
 }
 // Contour bands use a common upper and lower profile across all joints.
 function band(mat,low,high,d0,d1,tl=1,th=1){
   surface(k,mat,q=>{
     let s=0
     const p=(a,d,t,v)=>{
       const [x,z]=a,h=typeof d==='number'?ground(x,z)+d:d(x,z)
       return [x,h,z,t,v,t===0&&tl===th?tl:v===0?tl:th]
     }
     for(let i=1;i<low.length;i++){
       const a=low[i-1],b=low[i],c=high[i],d=high[i-1]
       const l=s+hypot(a[0]-b[0],a[1]-b[1])
       const lower=p(a,d0,s,0),upper=p(d,d1,s,1)
       const dy=mat===m.yew?upper[1]-lower[1]:typeof d1==='number'&&typeof d0==='number'?d1-d0:.85
       const h=max(.03,hypot(a[0]-d[0],a[1]-d[1])||abs(dy))
       upper[4]=h
       q(lower,p(b,d0,l,0),p(c,d1,l,h),upper)
       s=l
     }
   })
 }
 const shearedEdges=[]
 function hedge(a,b,h=1.025,base=.06){
   const clipped=near&&typeof h==='number'&&abs(a[0][1])<26
   if(!near){
     band(m.yew,a,a,base,h,.32,.96)
     band(m.yew,b,b,h,base,.96,.36)
     band(m.yew,a,b,h,h,1.13,1.09)
   }else{
     const n=(x,z)=>.019*sin(3.81*x-1.73*z)+.014*cos(x*5.377+z*3.918)
     const top=(x,z)=>(typeof h==='number'?ground(x,z)+h:h(x,z))+n(x,z)
     const under=(x,z)=>top(x,z)-.109
     const inside=t=>a.map(([x,z],i)=>[lerp(x,b[i][0],t),lerp(z,b[i][1],t)])
     const left=inside(.122),right=inside(.878)
     band(m.yew,a,a,base,under,.289,.939)
     band(m.yew,b,b,under,base,.939,.318)
     band(m.yew,a,left,under,top,.87,1.032)
     band(m.yew,right,b,top,under,1.032,.93)
     band(m.yew,left,right,top,top,1.09,1.164)
     // Trimmed privet and yew still show individual outer shoots. Spend
     // the extra silhouettes along the lawn and the central allées.
     if(clipped){
       // Finish the exposed cut with the same beveled profile as the
       // top and sides. A rectangular cap here would pierce both corners.
       for(const j of [0,a.length-1]){
         const lip=[a[j],left[j],right[j],b[j]]
         surface(k,m.yew,q=>{
           const vertex=(i,v,t)=>{
             const [x,z]=lip[i],u=hypot(x-lip[0][0],z-lip[0][1])
             return [x,v,z,u,v-ground(x,z),t]
           }
           const baseAt=i=>vertex(i,ground(...lip[i])+base,.382)
           const topAt=i=>vertex(i,(i===0||i===3?under:top)(...lip[i]),.903)
           for(let i=1;i<4;i++)q(baseAt(i-1),baseAt(i),topAt(i),topAt(i-1))
         })
       }
       shearedEdges.push(function shears(){
         const r=rng(13391+Math.round(a[0][0]*7357+a[0][1]*12937))
         surface(k,m.leaf,q=>{
           for(const side of pair){
             const P=side<0?a:b
             for(let i=1;i<P.length;i++){
               const [x,z]=P[i-1],dx=P[i][0]-x,dz=P[i][1]-z,L=hypot(dx,dz)
               const n=ceil(L/(thin?.968:.451)),angle=atan2(dz,dx)
               for(let j=0;j<n;j++){
                 const f=(j+.11+.78*r())/n,X=x+dx*f,Z=z+dz*f
                 const H=.227+r()*.162,tip=top(X,Z)+.037+r()*.069
                 card(q,0,X,tip-H,Z,.374+.317*r(),H,angle+.54*r()-.27,.717+.397*r(),side*(.037+.074*r()))
                 if(!thin&&r()<.58){
                   const y=ground(X,Z)+.142+r()*(h-.47)
                   card(q,0,X,y,Z,.369+.274*r(),.286,angle+.44*r()-.22,.541+.302*r(),side*.089)
                 }
               }
             }
           }
           for(const j of [0,a.length-1]){
             const [x,z]=a[j],dx=b[j][0]-x,dz=b[j][1]-z,L=hypot(dx,dz)
             const n=ceil(L*(thin?2:5)),angle=atan2(dz,dx)
             for(let i=0;i<n;i++){
               const f=(i+.5)/n,X=x+dx*f,Z=z+dz*f
               const y=top(X,Z)-.367
               card(q,0,X,y,Z,.29+.18*r(),.402,angle+.414*r()-.21,.83+.263*r(),(j===0?1:-1)*.092)
             }
           }
         })
       })
     }
   }
   if(!clipped)for(let i of [0,a.length-1])band(m.yew,[a[i],b[i]],[a[i],b[i]],base,h,.38,.9)
 }
 function straight(u,v,X,Z,w,h=1.06){
   const dx=X-u,dz=Z-v,l=hypot(dx,dz),s=dx/l,c=dz/l,n=max(1,ceil(l/(thin?4:1.174)))
   const line=d=>stepsAt(n,0,l,t=>[u+t*s+d*c,v+t*c-d*s])
   hedge(line(-w*.5),line(w*.5),h)
 }
 function bushes(path,i,h,width,n,seed){
   const r=rng(seed)
   surface(k,m.leaf,q=>{
     for(let j=0;j<n;j++){
       const [x,z]=path(r(),r(),j),y=ground(x,z),a=r()*PI,H=h*(.77+.39*r())
       const sample=Array.isArray(i)?i[floor(r()*i.length)]:i
       card(q,sample,x,y+.03,z,width,H,a,.84+r()*.38,(r()-.5)*.31)
       if(!thin)card(q,sample,x,y+.044,z,width*.86,H*.927,a+1.49,.91+r()*.3,(r()-.5)*.17)
     }
   })
 }
 function bed(x,z,w,d,idx,h=.61,seed=1){
   patch(k,m.soil,rectangle(x,z,w,d),.068)
   const n=min(230,ceil(w*d*(thin?1.04:2.62)))
   bushes((u,v)=>[x+(u-.5)*w,z+(v-.5)*d],idx,h,min(1.16,max(.61,h*1.38)),n,seed)
 }
 function rail(P,top=1.12){
   let prev
   for(let [x,z] of P){
     const y=ground(x,z)
     const now=[x,y+top,z]
     if(prev)rod(...prev,...now,.024,iron,5)
     rod(x,y,z,...now,.034,iron,6);prev=now
   }
 }
 function bench(x,z,yaw,n=1,w=2.17,fixed){
   const y=fixed??ground(x,z)
   group(x,y,z,yaw,()=>{
     if(!near){box(0,.371,0,w,.267,.524,green);return}
     for(let j=0;j<5;j++)box(0,.461,.211-j*.104,w,.049,.093,green)
     for(let j=0;j<4;j++)box(0,.561+j*.098,-.23-j*.023,w,.089,.043,j%2===0?green:0x2e4b39,0,-.202)
     for(let u of [-.394*w,.394*w]){
       for(let d of [-.201,.2])rod(u,0,d,u,.437,d*.85,.034,iron,5)
       rod(u,.43,.234,u,.43,-.226,.032,iron,5)
       rod(u,.319,-.152,u,.933,-.289,.031,iron,5)
       rod(u,.444,.166,u,.664,.165,.025,iron,5)
       rod(u,.66,-.228,u,.665,.169,.024,iron,5)
     }
     for(let i=0;i<n;i++){
       const a=(i-.5*(n-1))*.747
       const [X,Z]=world(x+cos(yaw)*a,z-sin(yaw)*a)
       ;(k.parent.userData.diners??=[]).push([X,Z,yaw+A-a*.146,y,.486,false,0,n===2,null,undefined,true])
     }
   })
 }
 // Broad mottling and contact under the trimmed edges use vertex colour.
 // Clip each strip on the same triangular field as the main walk.
 function lawn(x,z){
   const rim=min(14.36-abs(z),24.73-x,x+36.11+max(0,6.71-abs(z)))
   const moisture=.083*sin(.296*x+.139*z)+.047*cos(.787*x-.537*z)+.039*sin(.211*x-.87*z)
   return (.969+moisture)*(.564+.436*clamp(rim*1.522))
 }
 function pavement(x,z){
   if(x< -40.7||x>28.5)return 1
   const d=abs(z)
   let shade=1.,dist=20
   for(const u of crabXs)dist=min(dist,abs(x-u))
   if(![-18,-4.22,9.57,21.97].some(a=>abs(x-a)<1.123))
     shade=.536+.464*clamp((d-16.453)*1.641)
   const outer=1.-.229*clamp((d-20.039)*1.386)
   return shade*outer*(1.-.473*clamp(1.-hypot(dist,d-17.578)*.841))
 }
 function aisle(side){
   const a=[15.,16.46,16.83,17.18,17.578,18.04,18.62,20.52,21.86]
   const span=[-41.13,...crabXs.flatMap(x=>[x-.804,x,x+.804]),28.826,35.4]
   // Clip the strips separately, then upload one continuous attribute set.
   surface(k,m.walk,q=>{
     for(let j=1;j<a.length;j++){
       const v=a[j-1],w=a[j],left=z=>lerp(-67.57,-64.41,(z-15.)/6.86)
       for(let i=0;i<span.length;i++){
         const A=span[i-1]??left(v),B=span[i-1]??left(w)
         const P=[[A,v*side],[span[i],v*side],[span[i],w*side],[B,w*side]]
         patch(k,m.walk,side>0?P:P.reverse(),0,pavement,q)
       }
     }
   })
 }
 function paving(){
   for(let i=1;i<edge.length;i++){
     const [z,l,a]=edge[i-1],[Z,r,b]=edge[i]
     if(!thin&&(z===-21.86||z===15))continue
     patch(k,m.walk,[[l,z],[a,z],[b,Z],[r,Z]])
   }
   patch(k,m.walk,rectangle(41.845,0,12.89,9.74))
   // A narrow dark reveal under the exposed terrace edge.
   for(let i of [1,2]){
     const outline=edge.map(e=>[e[i],e[0]])
     band(m.walk,outline,outline,-.268,0,.45,.72)
   }
   if(thin)patch(k,m.grass,rectangle(-5.69,0,60.84,28.72),.067)
   else{
     const xs=[-36.11,-35.43,-30.84,-24.2,-18.67,-12.2,-7.34,-2.05,4.26,9.31,15.695,21.1,24.13,24.73]
     const zs=[-14.36,-13.682,-10.442,-6.54,-2.17,1.94,5.57,10.217,13.72,14.36]
     surface(k,m.grass,q=>{
       for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
         const x=xs[i-1],X=xs[i],z=zs[j-1],Z=zs[j]
         patch(k,m.grass,[[x,z],[X,z],[X,Z],[x,Z]],.067,lawn,q)
       }
     })
   }
   patch(k,m.grass,rectangle(-37.608,0,2.996,13.399),.067)
 }
 function parterre(s){
   k.phases(function lawnBorder(){
     const z=s*15.432
     let x=-38.42
     for(let j of [-18,-4.22,9.57,21.97,27.28]){
       straight(x,z,j-1.12,z,2.155,.863)
       x=j+1.12
     }
     straight(25.565,2.19*s,25.565,15.35*s,1.36,.883)
     straight(-37.208,15.454*s,-37.208,10.39*s,1.56,.871)
     straight(-37.94,10.77*s,-34.266,12.634*s,.981,.754)
     patch(k,m.grass,rectangle(-6.009,23.92*s,68.399,6.621),.059)
     patch(k,m.grass,rectangle(-5.187,35.16*s,69.84,5.25),.062)
   },function shadedSeats(){
     straight(-40.52,23.57*s,28.36,23.57*s,2.314,1.938)
     if(near){
       bushes((u,v)=>[-39+u*66,(22.83+1.66*v)*s],0,2.147,1.816,104,s*368)
       // Keep seating between the trunks and facing the unobstructed walk.
       for(let [i,x] of crabSeats.entries())bench(x,21.765*s,s>0?PI:0,i%3===1?2:i%2)
       for(let x of [-33.82,-22.8,-11.81,.67,12.67,23.48])bench(x,26.48*s,s>0?0:PI,x===.67?2:0)
     }
   },function treePits(){
     for(let x of crabXs){
       patch(k,m.soil,rectangle(x,s*17.578,.958,1.215),.059)
       // Clear the raised strip of grass under the outer tree pits.
       patch(k,m.soil,rectangle(x,s*21.67,.92,1.024),.074)
     }
     for(let [i,[u,v]] of [[-37,11.81],[26.45,16.43],[-35.3,34.611],[27.43,33.67]].entries()){
       bushes((a,b)=>[u+(a-.5)*1.75,s*v+(b-.5)*1.54],i%2===0?0:2,1.316,1.61,thin?6:14,1243+i+31*s)
     }
   })
 }
 // Parallel rings give the crabapple limbs and mature vines the
 // same taper, grain and bark texture. Flush once per small group.
 function woodBatch(){
   const p=[],norm=[],uv=[],colors=[],index=[]
   const V=T.Vector3,point=(x,y,z)=>new V(x,y,z)
   function wood(path,width,facets,tint,shift){
     let left,along=shift
     for(let i=0;i<path.length;i++){
       const A=path[i],B=path[max(0,i-1)],C=path[min(i+1,path.length-1)]
       const axis=C.clone().sub(B).normalize()
       left??=abs(axis.x)<.74?point(1,0,0):point(0,0,1)
       left.addScaledVector(axis,-axis.dot(left)).normalize()
       const across=point(0,0,0).crossVectors(axis,left),start=p.length/3
       along+=A.distanceTo(B)
       const light=tint*(i===0?.641:i===1?.931:1.)
       for(let j=0;j<=facets;j++){
         const angle=j*TAU/facets,r=width[i]*(1+.052*sin(3*angle+shift))
         const d=left.clone().multiplyScalar(cos(angle)).addScaledVector(across,sin(angle))
         p.push(A.x+r*d.x,A.y+r*d.y,A.z+r*d.z);norm.push(d.x,d.y,d.z)
         uv.push(shift+j*.711/facets,along)
         colors.push(light,light,light)
         if(i&&j){
           const a=start+j-facets-2,b=start+j-1
           index.push(a,a+1,b+1,a,b+1,b)
         }
       }
     }
   }
   function finish(){
     const g=new T.BufferGeometry()
     for(const [name,a,size] of [['position',p,3],['uv',uv,2],['color',colors,3],['normal',norm,3]])
       g.setAttribute(name,new T.Float32BufferAttribute(a,size))
     g.setIndex(index)
     k.add(g,m.wood)
   }
   return {point,wood,finish}
 }
 // Young redbud crabapples branch close to grade. Each ascending stem
 // forks into two arching laterals, each attached to folded blossom sprays.
 function crabs(side,row,first,last){
   const z=side*(row?21.67:17.578),{point,wood,finish}=woodBatch()
   function spray(q,i,stem,a,t,reach,w,h,tone){
     const c=cos(a),s=sin(a),l=.25*(i%4)+.002,b=.752-.25*floor(i/4)
     function vertex(u,v){
       const d=.5*w*(2*u-1),curl=abs(2*u-1)*v
       const span=reach*v+curl*.162+.143*t*d
       return [stem.x+c*span-s*d,stem.y+h*v+t*d*.188-.138*curl,stem.z+s*span+c*d,
         l+u*.246,b+v*.246,tone*(.559+.704*v+.119*t*(u-.5))]
     }
     if(thin)q(vertex(0,0),vertex(1,0),vertex(1,1),vertex(0,1))
     else{
       const root=vertex(.5,0),lead=vertex(.5,1)
       q(vertex(0,0),root,lead,vertex(0,1))
       q(root,vertex(1,0),vertex(1,1),lead)
     }
   }
   surface(k,m.leaf,q=>{
     for(let i=first;i<last;i++){
       const r=rng((9855+side*47+row*802+i*1783)*757)
       const x=crabXs[i],y=ground(x,z),base=point(x,y,z)
       // Train the lowest laterals high enough to leave the walk clear.
       const H=3.46+.42*r(),R=1.504+.348*r(),phase=TAU*r()
       const flare=point(x+.032*r(),y+.137,z-.025*r())
       const knot=point(x+.079*cos(phase),y+.358,z+.072*sin(phase))
       const light=.769+r()*.318
       wood([base,flare,knot],[.145,.103,.096],thin?5:8,light,phase)
       const polar=(a,d,h)=>point(x+d*cos(a),y+h,z+d*sin(a))
       for(let j=0;j<3;j++){
         const a=phase+j*TAU/3+.334*r(),D=R*(.248+.123*r())
         const start=j===0?flare:knot
         const elbow=polar(a-.167,.227*D,H*(.279+.046*r()))
         const shoulder=polar(a+.211,.599*D,H*(.484+.049*r()))
         const leader=polar(a,D,H*(.652+.151*r()))
         if(near)wood([start,elbow,shoulder,leader],[.067,.052,.039,.026],thin?4:5,light,phase+j)
         else wood([start,shoulder,leader],[.079,.061,.025],3,light,phase+j)
         const blossom=(i+j+row)%3===0?2:3
         const leaves=rng(5312+i*313915+side*80393+row*18283+j*7423)
         function tuft(root,theta,n,leader=false){
           for(let v=0;v<n;v++){
             const d=theta+v*2.398+(leaves()-.5)*.81
             const R=(leader?.33:.45)+leaves()*.473,L=(leader?.941:.539)+leaves()*.542
             const w=(near?1.35:1.84)+leaves()*.512
             const bloom=leaves()<.32?0:v===1?2:blossom
             spray(q,bloom,root,d,leaves()*2-1,R,w,L,.739+leaves()*.572)
           }
         }
         tuft(leader,a,near?3:2,true)
         for(const turn of pair){
           const d=a+turn*(.612+r()*.636)
           const P=turn===1?leader:shoulder
           const b=polar(d*.31+a*.69,.523*R,H*(turn===1?.747:.632))
           const tip=polar(d,.684*R+.337*r(),H*(turn===1?.739:.663)+.219*r())
           if(near)wood([P,b,tip],[.036,.024,.009],thin?3:4,light,phase+d)
           else wood([P,tip],[.046,.012],3,light,phase+d)
           if(near)tuft(b,d-.53,thin?1:2)
           tuft(tip,d,near?3:2)
           if(!thin){
             const twig=rng(2117+i*9149+turn*7121+j*57587)
             for(const s of pair){
               const angle=d+s*(.692+twig()*.68),offset=.282+.221*twig()
               const bud=tip.clone().add(point(cos(angle)*offset,.169+twig()*.412,sin(angle)*offset))
               wood([tip,bud],[.014,.0038],3,light,phase+d+s)
               tuft(bud,angle,1)
             }
           }
         }
       }
     }
   })
   finish()
 }
 function ironScroll(){
   if(k.shared.gardenScroll)return k.shared.gardenScroll
   const map=k.tex(768,512,(g,w,h)=>{
     g.strokeStyle='#222c29';g.fillStyle='#212523';g.lineCap='round'
     const spike=(x,y,d,L)=>{
       g.beginPath();g.moveTo(x,y-L);g.lineTo(x-d,y-7);g.lineTo(x,y);g.lineTo(x+d,y-7);g.closePath();g.fill()
     }
     function spiral(x,y,r,rot,s=1,turn=1.83){
       g.beginPath()
       for(let i=0;i<=48;i++){
         const f=i/48,a=rot+s*f*PI*turn,R=r*(1-.86*f)
         g.lineTo(x+R*cos(a),y+R*sin(a))
       }
       g.stroke()
     }
     g.lineWidth=4
     for(let i=0;i<=8;i++){
       const x=i*48
       g.fillRect(x-2,66,4,h-67);spike(x,72,8,47)
       if(i===8)continue
       for(let y of [131,387]){
         spiral(x+15,y,16,-.1);spiral(x+33,y+28,16,3.04)
         g.beginPath();g.moveTo(x,y+39);g.quadraticCurveTo(x+24,y-43,x+48,y+39);g.stroke()
       }
       for(let y of [88,185,356,446])g.fillRect(x,y,48,5)
     }
     for(let i=0;i<3;i++){
       const x=64+128*i
       g.beginPath();g.ellipse(x,271,32,78,0,0,TAU);g.stroke()
       for(let s of pair){spiral(x+s*30,270,24,s*1.57,s,2.4);spike(x,270+s*51,12,19)}
     }
     g.save();g.beginPath();g.rect(391,0,377,512);g.clip()
     g.translate(579,254)
     for(let d of [-1,1]){
       g.save();g.scale(d,1);g.lineWidth=7
       g.beginPath();g.moveTo(4,181);g.bezierCurveTo(66,231,180,128,164,17)
       g.bezierCurveTo(144,-101,54,-126,42,-198);g.stroke()
       spiral(86,19,82,3.137,-1,2.23);spiral(80,-113,49,1.66,1)
       spiral(49,142,32,-1,-1);spike(87,93,17,33)
       g.restore()
     }
     g.fillRect(-4,-194,8,422)
     for(let y of [-188,-94,0,94,188])spike(0,y+29,21,72)
     g.restore()
   },true)
   return k.shared.gardenScroll=new T.MeshStandardMaterial({map,alphaTest:.217,side:T.DoubleSide,roughness:.59,metalness:.2})
 }
 function gate(){
   const y=ground(front,0)+.369,brass=0xb2863d,pale=0xbfbab1
   // Three broad treads on each face of the threshold.
   const cuts=[39.3,39.693,40.086,40.491,46.441,46.834,47.227,47.62]
   for(let i=1;i<cuts.length;i++){
     const u=cuts[i-1],v=cuts[i],d=gateStep((u+v)*.5)
     patch(k,m.walk,rectangle((u+v)/2,0,v-u,8.92),d)
     if(i<=3)band(m.walk,[[u,-4.46],[u,4.46]],[[u,-4.46],[u,4.46]],.001,d,.53,1)
     if(i>4)band(m.walk,[[v,-4.46],[v,4.46]],[[v,-4.46],[v,4.46]],.001,d,.53,1)
     for(let s of pair)band(m.walk,[[u,4.46*s],[v,4.46*s]],[[u,4.46*s],[v,4.46*s]],.001,d,.62,1)
   }
   const scroll=ironScroll()
   function panel(x,y,z,w,h,type){
     const a=type?.512:.004,b=type?.994:.491
     surface(k,scroll,q=>q([x-w/2,y,z,a,.005],[x+w/2,y,z,b,.005],[x+w/2,y+h,z,b,.996],[x-w/2,y+h,z,a,.996]))
   }
   group(front,y,0,PI*.5,()=>k.phases(function gateLeaves(){
     for(let s of pair){
       const x=2.318*s
       box(x,.129,0,.722,.719,.721,iron)
       for(let u of [-.236,.236])for(let v of [-.236,.236])box(x+u,2.726,v,.073,5.39,.073,iron)
       for(let a of [.51,1.894,3.22,4.78,5.34,5.529])box(x,a,0,.623,.089,.621,iron)
       for(let i=0;i<4;i++)panel(x,.53+i*1.147,.247,.465,1.133,1)
       for(let [h,w] of [[.542,.82],[.642,.708],[4.9,.772],[5.509,.836],[5.697,.81]])box(x,h,0,w,.084,w,iron)
       rod(x,5.541,0,x,5.927,0,.046,iron,8)
       panel(3.065*s,3.052,.012,1.178,1.72,1)
       // One leaf is fastened back so the full lane stays open.
       group(2.008*s,.045,0,s===1?-PI/2:0,()=>{
         const u=-s*.996
         for(let j=0;j<=8;j++)box(-s*j*.247,2.313,.014,j%8?.031:.077,4.612,.045,iron)
         for(let h of [.083,.918,1.356,4.184,4.602])box(u,h,.014,2.018,.072,.077,iron)
         for(let j=0;j<4;j++)panel(-s*(.249+j*.494),.949,.061,.493,.369,1)
         if(near)for(let j=0;j<8;j++){
           const X=-s*(j+.5)*.247
           rod(X-.115,4.21,.033,X,4.54,.033,.014,iron,5)
           rod(X+.115,4.21,.033,X,4.54,.033,.014,iron,5)
         }
       })
     }
   },function gateCrest(){
     box(0,4.839,0,4.684,.129,.461,iron)
     for(let j=-4;j<=4;j++){
       panel(j*.474,4.91,.132,.468,.532,1)
       if(near)for(let s of pair)rod(j*.474+.219*s,4.885,.158,j*.474-.219*s,5.441,.158,.02,iron,5)
     }
     for(let [y,w,d] of [[5.451,5.337,.47],[5.513,5.531,.577],[5.627,5.703,.629]])box(0,y,0,w,.08,d,iron)
     panel(0,5.643,.019,1.984,1.28,1)
     for(let s of pair){
       const p=i=>[s*(.039+.108*i),5.721+1.235*clamp(1-i/20)**1.41,.023]
       for(let i=0;i<19;i++)rod(...p(i),...p(i+1),.039,iron,5)
       if(near)for(let j=0;j<2;j++){
         const q=i=>[s*(1.106-j*.445+cos(i*.412)*.441*(1-i/27)),6.12+j*.249+sin(i*.412)*.392*(1-i/27),.088]
         for(let i=0;i<23;i++)rod(...q(i),...q(i+1),.027,iron,4)
       }
       rod(s*.22,6.343,.171,0,5.808,.171,.033,brass,6)
     }
     rod(0,6.728,0,0,7.362,0,.056,brass,7)
     for(let [h,r,d] of [[6.887,.173,.101],[7.017,.107,.145],[7.182,.081,.093]])rod(0,h-d/2,0,0,h+d/2,0,r,brass,9)
   }))
   for(let s of pair)k.phases(function entranceRailings(){
     for(let i=0;i<8;i++){
       const v=(2.62+2.667*(i+.5))*s,Y=ground(front,v)
       group(front,Y,v,PI*.5,()=>{
         box(0,-.132,0,2.67,.691,.488,pale)
         panel(0,.137,0,2.68,3.686,0)
         box(1.337*s,1.737,0,.078,3.517,.094,iron)
         if(i===0&&near){
           box(.054,1.769,.058,.448,.562,.045,0x223535)
           box(.054,1.769,.085,.419,.512,.016,0xd4ceba)
           for(let j=0;j<6;j++)box(.054,1.932-.06*j,.101,.33,j?.014:.043,.014,0x354f38)
         }
       })
     }
     for(let x of [39.268,42.383])straight(x,s*4.99,x,s*23.684,2.982,x>40?2.68:2.187)
     if(near)bushes((u,v)=>[39+v*4,(5.8+u*17.42)*s],0,2.77,2.225,87,213*s)
   })
 }
 function turn(r,v){return [F-sqrt(max(0,r*r-v*v)),v]}
 function deck(){
   const N=thin?23:48,curve=r=>stepsAt(N,-stairs[0],stairs[0],v=>turn(r,v))
   const flat=()=>porch
   band(m.walk,curve(22.226),curve(27.192),flat,flat)
   for(let [r,c] of [[22.299,true],[27.11,false]]){
     const P=curve(r)
     band(m.walk,P,P,-.192,flat,.419,.94)
     band(m.walk,P,P,flat,()=>porch+.161,.81,.98)
     band(m.walk,curve(r-.142),curve(r+.142),()=>porch+.161,()=>porch+.161,1.15)
     for(let i=0;i<N;i++){
       const [x,z]=P[i],[X,Z]=P[i+1]
       for(let h of [.27,1.122])rod(x,porch+h,z,X,porch+h,Z,.034,iron,5)
       if(i%2===0)rod(x,porch+.1,z,x,porch+1.18,z,.047,iron,5)
       if(near&&c){
         const p=(u,h)=>[lerp(x,X,u),porch+h,lerp(z,Z,u)]
         for(let s of pair)rod(...p(.5-.441*s,.266),...p(.5+.441*s,1.118),.017,iron,4)
         for(let t of [.185,.817])rod(...p(t,.163),...p(t,1.115),.012,iron,4)
       }
     }
   }
   for(let s of pair)k.phases(function terraceSteps(){
     const W=stairs[1]-stairs[0],z=s*(stairs[0]+W*.5)
     const D=(foot-head)/steps
     box((head-64.33)*.5,porch-2.46,z,64.33+head,4.921,W,m.walk)
     for(let i=0;i<steps;i++){
       const x=foot-i*D,y=(a,z)=>treadY(z,i+1),r=(a,z)=>treadY(z,i)
       const P=u=>stepsAt(2,stairs[0],stairs[1],t=>[u,t*s])
       band(m.walk,P(x),P(x-D),y,y)
       band(m.walk,P(x),P(x),r,y,.58,1)
       if(near)rod(x,treadY(z-W*.5,i+1)-.017,z-W*.5,x,treadY(z+W*.5,i+1)-.017,z+W*.5,.019,lime,5)
     }
     box(-64.14,porch-.803,z,.377,2.67,W,m.walk)
     for(let v of [stairs[0],stairs[1]]){
       const t=v*s,B=ground(foot,t)
       const P=[[foot,t],[head,t]]
       const Y=x=>lerp(B,porch,(x-foot)/(head-foot))
       band(m.walk,P,P,-.174,(x)=>Y(x)+.521,.48,.89)
       for(let q of [-.18,.18])band(m.walk,[[foot,t+q],[head,t+q]],[[foot,t+q],[head,t+q]],x=>Y(x)-1.63,x=>Y(x)+.449,.47,.91)
       const angle=atan2(porch-B,foot-head)
       box((foot+head)/2,(porch+B)*.5+.489,t,hypot(foot-head,porch-B)+.276,.114,.486,lime,0,0,-angle)
       const H=.919
       rod(foot,B+H,t,head,porch+H,t,.037,iron,6)
       for(let j=0;j<=6;j++){
         const x=lerp(foot,head,j/6)
         rod(x,Y(x)+.49,t,x,Y(x)+H,t,.025,iron,5)
       }
       for(let x of [head,foot]){
         box(x,Y(x)+.316,t,.523,.647,.552,m.walk)
         box(x,Y(x)+.694,t,.616,.113,.624,lime)
       }
     }
     box((head-64.33)*.5,porch-.834,s*stairs[1],64.33+head,2.57,.383,m.walk)
   })
   // Three concentric retaining ledges carry clipped yew and mixed shrubs.
   for(let [i,[a,b,to]] of [[9.27,12.667,8.527],[12.667,17.291,9.672],[17.291,22.32,10.911]].entries())k.phases(function fountainLedge(){
     const v=Math.min(1.275,Math.asin(min(1,17.918/b)))
     const P=arc(F,0,a,a,PI-v,PI+v),Q=arc(F,0,b,b,PI-v,PI+v)
     band(m.walk,P,P,-.17,()=>to,.48,1)
     band(m.grass,P,Q,()=>to,()=>to)
     hedge(P,arc(F,0,a+.923,a+.923,PI-v,PI+v),()=>to+.666,()=>to)
     for(let j of [0,P.length-1])band(m.walk,[P[j],Q[j]],[P[j],Q[j]],-.09,()=>to,.42,1)
     if(near)surface(k,m.leaf,q=>{
       const r=rng(667+i)
       for(let j=0;j<114;j++){
         const angle=lerp(PI-v,PI+v,r()),d=a+1.4+(b-a-1.5)*r(),x=F+d*cos(angle),z=d*sin(angle)
         card(q,j%6?0:2,x,to,z,1.1+r()*.771,.7+r()*.773,r()*PI,.877+.132*r(),.21)
       }
     })
   })
 }
 function pergola(){
   const iron=0x38433c
   const P=(r,a,h)=>[F-r*cos(a),porch+h,r*sin(a)]
   for(let i=0;i<=arches;i++)k.phases(function trellis(){
     const a=lerp(-Alim,Alim,i/arches)
     for(let r of rails){
       for(let s of pair)rod(...P(r,a+s*.0064,.015),...P(r,a+s*.0064,3.803),.039,iron,6)
       const br=(u,v)=>P(r,a+u*.0064,v)
       if(near)for(let j=0;j<4;j++){
         const z=.167+j*.74
         for(let s of pair)rod(...br(s,z),...br(-s,z+.74),.016,iron,4)
       }
       const p=P(r,a,.108)
       box(...p,.359,.22,.398,slate,a)
     }
     rod(...P(22.511,a,3.706),...P(26.048,a,3.71),.062,iron,6)
     if(i===arches)return
     const b=a+2*Alim/arches
     for(let d of [22.472,23.329,24.19,25.037,25.941])rod(...P(d,a,3.799),...P(d,b,3.799),.042,iron,6)
     for(let d of rails){
       const arch=t=>P(d,lerp(a,b,.5-.5*cos(t)),2.127+1.563*sin(t))
       const n=thin?5:11
       for(let j=0;j<n;j++)rod(...arch(PI*j/n),...arch(PI*(j+1)/n),.044,iron,5)
       if(near)for(let s of pair)for(let j=0;j<3;j++){
         const q=.14+.15*j,A1=q*PI*.5,T=s<0?A1:PI-A1
         rod(...arch(T),...P(d,s<0?a:b,3.451),.017,iron,4)
       }
     }
   })
   if(near)k.phases(function curvedSeat(){
     for(let j=-4;j<=4;j++){
       const a=.158*j,[x,y,z]=P(26.316,a,0)
       group(x,y,z,PI*.5+a,()=>{
         box(0,.488,0,3.891,.123,.632,m.walk)
         for(let u of [-1.653,1.653])box(u,.226,0,.358,.452,.611,m.walk)
       })
     }
     for(let r of [22.941,25.746]){
       const line=d=>stepsAt(48,-stairs[0],stairs[0],v=>turn(d,v)),h=()=>porch+.016
       band(m.walk,line(r),line(r+.124),h,h,.413,.512)
     }
   })
 }
 // Established wisteria has woody ropes at the foot of the columns.
 // Keep the winding stems on the outer faces of the two steel rows.
 function trailingVines(first){
   const {point,wood,finish}=woodBatch()
   for(let i=first;i<min(first+3,arches+1);i++){
     if(i%4===0)continue
     const a=lerp(-Alim,Alim,i/arches),d=i%3===1?rails[0]-.015:rails[1]
     const c=cos(a),s=sin(a),face=d<24?-1:1
     const r=rng(8283+i*7347),P=TAU*r(),lean=.11*(r()-.5)
     const root=(h,t,n)=>point(F-(d+n)*c+t*s,porch+h,(d+n)*s+t*c)
     function vine(t,roll=0){
       const turn=P+8.72*t,w=roll*(.067-.043*t)
       const u=.112*sin(P+5.17*t)+lean+.029*sin(turn*1.34)+w*sin(11.33*t+P)
       const v=face*(.204-.147*t+.045*sin(turn)+w*cos(11.33*t+P))
       return root(.018+3.704*t,u,v)
     }
     const stem=[],skin=[],wrap=[],width=[],tone=.877+.153*r()
     for(let j=0;j<=8;j++){
       const t=j/8
       stem.push(vine(t));skin.push(.076-.053*t+.012*cos(P+10.*t))
     }
     for(let j=0;j<=12;j++){
       const t=j/12
       wrap.push(vine(t,1));width.push(.032-.021*t)
     }
     wood(stem,skin,5,tone,P)
     wood(wrap,width,3,tone*.819,P+2.12)
     for(const side of pair){
       const Q=root(3.659,.274*side,face*.097),R=root(3.682,(.629+.41*r())*side,.019)
       wood([stem[7],Q,R],[.031,.021,.008],3,tone*.943,P+side)
     }
   }
   finish()
 }
 function wisteria(){
   const r=rng(6339)
   surface(k,m.leaf,q=>{
     for(let i=0;i<(thin?118:356);i++){
       const a=(r()-.5)*1.68,d=21.994+4.233*r(),x=F-d*cos(a),z=d*sin(a),H=1.17+1.218*r()
       card(q,i%4?0:12,x,porch+3.58-H*.322,z,H*1.15,H*.747,a+r()*3.14,.771+r()*.328,H*.539)
     }
     for(let i=0;i<=arches;i++){
       if(i%4===0)continue
       const a=lerp(-Alim,Alim,i/arches),d=i%3===1?rails[0]-.015:rails[1]
       const x=F-d*cos(a),z=d*sin(a)
       if(thin)rod(x,porch,z,x+.116,porch+3.71,z-.087,.075,0x685640,6)
       for(let j=0;j<(thin?9:23);j++){
         const f=r()*TAU,h=r()*3.03
         const width=.449+.337*r()+.138*h,H=.611+r()*.554,light=.967+.184*r()
         // Dress the outside of the post. Keep the low leaves tucked
         // against the vine, with a wider fan above the walking lane.
         if(h<2.19){
           const side=d<24?-1:1,D=d+side*(.086+.045*cos(f)),t=.175*sin(f)
           const X=F-D*cos(a)+t*sin(a),Z=D*sin(a)+t*cos(a)
           card(q,j%5===1&&h>1.55?12:13,X,porch+h,Z,width*(.466+.121*h),H*.838,PI*.5-a+.712*sin(f*2),light,-.094*side)
         }else card(q,j%5===1?12:13,x+cos(f)*.155,porch+h,z+sin(f)*.171,width,H,f,light,.183)
       }
       if(!thin)for(let j=0;j<14;j++){
         // Individual pendant clusters hang from the side rails. Keep
         // the eye-level view from the terrace clear of magnified petals.
         const b=a+(r()-.5)*.103,R=d+.42*(r()-.5),h=.546+r()*.493
         card(q,12,F-R*cos(b),porch+3.262-h+r()*.215,R*sin(b),.523+r()*.291,h,b+1.256+r()*.57,1.026,.079)
       }
     }
   })
   if(!thin){
     for(let i=0;i<=arches;i+=3)k.phases(function vineColumn(){trailingVines(i)})
     k.phases(function pendantFlowers(){
       // Flower stems hang from the two arch rails. The central part
       // of each bay has room for longer racemes above the footway.
       const r=rng(33859)
       surface(k,m.leaf,q=>{
         for(let i=0;i<arches;i++)for(let d of rails)for(let j=0;j<4;j++){
           const t=PI*(.344+.319*(j+r())/4)
           const a=lerp(-Alim,Alim,(i+.5-.5*cos(t))/arches)
           const h=.532+r()*.453,w=.357+r()*.192
           const angle=a+(r()-.5)*2.73,lean=(r()-.5)*.135
           const x=F-d*cos(a)-lean*sin(angle),z=d*sin(a)+lean*cos(angle)
           card(q,12,x,porch+2.129+1.563*sin(t)-h,z,w,h,angle,1.075+r()*.213,lean)
         }
       })
     })
   }
 }
 function pool(x,z,y,r,ext,classic){
   const n=thin?21:48
   function ring(R){
     // Long pools have semicircular ends and straight flanks.
     const a=arc(x,z+ext,R,R,0,PI,n),b=arc(x,z-ext,R,R,PI,TAU,n)
     return [...a,...b,a[0]]
   }
   const rim=ring(r+.377),inner=ring(r),lip=ring(r+.418)
   band(m.walk,rim,rim,-.136,()=>y+.023,.49,.93)
   band(m.walk,lip,lip,()=>y+.011,()=>y+.123,.884,1.112)
   band(m.walk,inner,lip,()=>y+.123,()=>y+.123,1.12,1.16)
   band(m.walk,inner,inner,()=>y-.239,()=>y+.123,.48,.88)
   surface(k,m.pond,q=>{
     for(let i=1;i<inner.length;i++){
       const point=([x,z])=>[x,y-.109,z]
       q([x,y-.109,z],point(inner[i]),point(inner[i-1]))
     }
   })
   if(near)for(let i=0;i<inner.length;i+=3){
     const [a,b]=inner[i],[u,v]=lip[i]
     rod(a,y+.128,b,u,y+.128,v,.006,slate,4)
   }
   if(classic){
     rod(x,y-.177,z,x,y+.177,z,.523,0x61746b,18)
     rod(x,y+.177,z,x,y+.341,z,.287,0x474a42,12)
     surface(k,m.spray,q=>{
       for(let i=0;i<6;i++){
         const a=TAU*i/6,d=i?1.279:1.982,h=i?5.343:7.39
         const u=x+cos(a)*.21,v=z+sin(a)*.21
         const H=y+h,l=y-.133
         const X=cos(a)*d,Z=sin(a)*d
         q([u-X,l,v-Z,0,0],[u+X,l,v+Z,1,0],[u+X,H,v+Z,1,1],[u-X,H,v-Z,0,1])
       }
       for(let i=0;i<9;i++){
         const a=i*2.4,d=.542+i*.169,H=y-.104+i*.003
         const u=x+cos(a)*d,v=z+sin(a)*d
         q([u-1,H,v-1,0,0],[u+1,H,v-1,1,0],[u+1,H,v+1,1,1],[u-1,H,v+1,0,1])
       }
     })
   }
 }
 function italian(){
   const y=ground(F,0)+.263
   pool(F,0,y,4.164,0,true)
   const P=arc(F,0,8.32,8.32),Q=arc(F,0,8.527,8.527)
   band(m.walk,P,Q,.026,.026,.741,.76)
   if(near)for(let s of pair)for(let t of [-1,1]){
     const x=F+5.319*s,z=t*5.78
     const a=atan2(F-x,-z)
     bench(x,z,a,t===1&&s===1?1:0,1.923)
   }
 }
 // Northern and southern parterres
 // Small cast groups. Build the swept contours with tangents transported
 // along the figure, joined rings, modeled drapery folds and oxide tint.
 function casting(tone){
   const ox=k.shared.commemorativeBronze??=new T.MeshStandardMaterial({roughness:.481,metalness:.32,emissive:0x111710,side:T.DoubleSide,vertexColors:true})
   const color=new T.Color(tone),V=T.Vector3,p=[],c=[],tri=[]
   const rand=rng(3381)
   function tube(A,n=6,f=1,fold=0){
     const start=p.length/3
     const path=A.map(([x,y,z])=>new V(x,y,z))
     let u=new V(1,0,0)
     for(let j=0;j<path.length;j++){
       const t=path[min(j+1,path.length-1)].clone().sub(path[max(j-1,0)]).normalize()
       if(abs(t.dot(u))>.961)u=abs(t.z)<.891?new V(0,0,1):new V(0,1,0)
       const v=t.clone().cross(u).normalize()
       u=v.clone().cross(t).normalize()
       const [x,y,z,w,d=w]=A[j]
       for(let i=0;i<n;i++){
         const a=i*TAU/n,b=1+fold*sin(5*a+j*.32),dx=w*cos(a)*b,dz=d*sin(a)*b
         p.push(x+dx*u.x+dz*v.x,y+dx*u.y+dz*v.y,z+dx*u.z+dz*v.z)
         const l=f*(.826+rand()*.318)*(1+fold*.65*sin(a*5+j*.31))
         c.push(color.r*l,color.g*l,color.b*l)
         if(j){
           const m=start+(j-1)*n,r=m+i,s=m+(i+1)%n
           tri.push(r,s,s+n,s+n,r+n,r)
         }
       }
     }
   }
   function bead(x,y,z,w,h,d,f=1,n=7){
     tube([-.99,-.67,.1,.71,.99].map(t=>[x,y+t*h,z,w*sqrt(1-t*t),d*sqrt(1-t*t)]),n,f)
   }
   function head(x,y,z,s,side,bun=true){
     bead(x,y,z,.103*s,.132*s,.104*s,1.136,10)
     const ang=side*.613
     const a=sin(ang),b=cos(ang)
     bead(x+.01*s*a,y+.071*s,z+.01*s*b,.116*s,.092*s,.107*s,.82)
     bead(x-.1*s*a,y-.021*s,z-.104*s*b,.021*s,.031*s,.023*s,1.31)
     bead(x-.041*s*a,y-.094*s,z-.047*s*b,.066*s,.039*s,.057*s,1.19)
     for(let t of pair){
       bead(x-.092*s*a+.04*s*t*b,y+.011*s,z-.095*s*b-.035*s*t*a,.024*s,.012*s,.013*s,.52,5)
       bead(x+t*.101*s,y+.009*s,z,.02*s,.034*s,.028*s,1.1,5)
     }
     for(let j=0;j<8;j++){
       const t=j*TAU/8
       bead(x+s*.092*cos(t),y+.081*s+.044*s*sin(t),z+s*.085*sin(t),.043*s,.056*s,.043*s,.79+rand()*.29,5)
     }
     if(bun)bead(x+.063*s*a,y+.118*s,z+.074*s*b,.073*s,.069*s,.074*s,.81)
   }
   function finish(){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.Float32BufferAttribute(c,3))
     g.setIndex(tri);g.computeVertexNormals();k.add(g,ox)
   }
   return {bead,tube,head,finish}
 }
 function dance(i){
   const y=7.104
   group(N,y,NZ,TAU*i/3+.111,()=>{
     const {tube,bead,head,finish}=casting(0x615343),lift=[.065,-.055,.023][i]
     // One foot carries the figure. The other sweeps up behind the skirt.
     tube([[-.223,.021,.944,.074],[-.13,.054,.97,.074],[-.111,.109,.984,.051],[-.073,.236,.967,.07],[-.051,.427,.813,.074],[-.092,.626,.929,.116]],7)
     tube([[.116,.62,1.011,.111],[.226,.429,.847,.082],[.26,.32,1.046,.066],[.333,.26,1.182,.041],[.373,.171,1.234,.056],[.427,.136,1.234,.014]],7)
     tube([[-.033,.302,1.003,.28,.252],[-.063,.366,1.006,.304,.264],[-.032,.55,.946,.246,.218],
       [.004,.729,.997,.213,.162],[.021,.884+lift,1.016,.148,.129],[.037,1.022+lift,.921,.193,.13],
       [.051,1.153+lift,.819,.219,.121],[.059,1.183+lift,.778,.136,.113],[.044,1.198+lift,.772,.082]],13,.969,.113)
     tube([[.052,1.137+lift,.843,.079],[.065,1.223+lift,.732,.069],[.064,1.279+lift,.692,.062]])
     head(.068,1.329+lift,.651,1.037,i===1?-.813:.592)
     for(let s of pair){
       const y0=1.085+.134*sin((i+(s>0?1:0))*TAU/3)
       tube([[.055+s*.166,1.136+lift,.83,.087],[s*.269,1.119+lift,.795,.059],
         [s*.438,1.029+lift,.612,.052],[s*.537,lerp(1.029+lift,y0,.51),.494,.044],[s*.608,y0,.399,.032],[s*.641,y0,.37,.049],[s*.66,y0,.349,.02]])
       tube([[s*.621,y0,.354,.02],[s*.65,y0-.082,.412,.043],[s*.63,y0-.174,.468,.072],[s*.577,y0-.204,.41,.017]],5,.759,.173)
     }
     // Wind lifts the lower edge, fluted separately from the tunic.
     for(let j=0;j<4;j++){
       const t=j*TAU/4
       tube([[.095*cos(t),.72,1+.145*sin(t),.054],[.224*cos(t),.529,.933+.198*sin(t),.054],
         [.301*cos(t+.243),.412,1.03+.291*sin(t+.243),.079],[.28*cos(t+.298),.332,1.043+.241*sin(t+.298),.016]],5,1.06)
     }
     finish()
   })
 }
 function burnett(){
   group(E,9.174,EZ+4.593,0,()=>{
     const {tube,bead,head,finish}=casting(0x6e9482)
     // The upright reader balances a shallow bird bath. Long dress folds
     // continue into the irregular rock plinth.
     tube([[.086,.021,-.046,.234,.202],[.136,.107,.02,.211,.19],[.188,.46,-.061,.17,.155],
       [.091,.727,-.034,.206,.147],[.071,.988,-.069,.131,.11],[.043,1.224,-.119,.19,.139],
       [.028,1.315,-.137,.217,.122],[.013,1.337,-.121,.106]],14,.987,.093)
     tube([[.029,1.261,-.107,.079],[.001,1.383,-.125,.068],[-.003,1.48,-.165,.068]])
     head(-.023,1.502,-.186,1.042,.947)
     tube([[-.143,1.294,-.121,.083],[-.136,1.148,-.254,.059],[-.057,1.05,-.293,.05],[.188,1.242,-.321,.04],[.277,1.327,-.341,.053],[.311,1.363,-.335,.019]])
     tube([[.206,1.282,-.093,.082],[.248,1.132,-.103,.063],[.377,1.04,-.126,.05],[.478,1.27,-.228,.038],[.548,1.339,-.261,.053],[.577,1.371,-.273,.013]])
     tube([[.42,1.265,-.308,.071],[.42,1.31,-.308,.094],[.42,1.356,-.308,.228],[.42,1.399,-.308,.251],[.42,1.406,-.308,.233],[.42,1.378,-.308,.136]],14,.827)
     for(let [u,v,y] of [[.22,-.31,1.446],[.578,-.197,1.448],[-.168,-.262,1.309]]){
       bead(u,y,v,.076,.059,.04,1.12)
       bead(u+.041,y+.044,v,.042,.041,.036,1.131)
       tube([[u+.062,y+.048,v,.017],[u+.117,y+.053,v,.002]],5)
       tube([[u-.053,y,v,.027],[u-.154,y+.023,v,.009]],5)
     }
     // Companion seated on the ledge with a flute.
     tube([[-.28,.036,.155,.231],[-.313,.226,.122,.172],[-.305,.565,.049,.188],[-.299,.647,.048,.097]],9,.896,.059)
     head(-.331,.773,.041,.931,.358,false)
     for(let s of pair){
       tube([[-.321+.117*s,.087,.111,.104],[-.377+.173*s,.266,-.088,.089],
         [-.514+.163*s,.168,-.109,.074],[-.738+.157*s,.053,-.077,.046],[-.801+.164*s,.022,-.125,.026]])
       tube([[-.297+s*.143,.563,.039,.066],[-.434+s*.183,.401,-.056,.057],
         [-.528+s*.121,.597+s*.036,-.167,.036],[-.531+s*.117,.608+s*.036,-.178,.04]])
     }
     tube([[-.341,.693,-.067,.016],[-.798,.471,-.319,.016]],5,1.283)
     finish()
   })
 }
 // Oval beds have planted sections divided by framed pedestrian openings.
 function ribbon(x,z,a,b,u,v,lo,hi,flowers,h,seed,n,clipped=0){
   const steps=thin?10:21
   const P=arc(x,z,a,b,lo,hi,steps),Q=arc(x,z,u,v,lo,hi,steps)
   band(m.soil,P,Q,.073,.073)
   if(clipped)hedge(P,arc(x,z,a+.671,b+.673,lo,hi,steps),clipped)
   const path=(f,g)=>{
     const t=lerp(lo+.035,hi-.035,f),s=clipped?.373+.626*g:g
     return [x+cos(t)*lerp(a,u,s),z+sin(t)*lerp(b,v,s)]
   }
   bushes(path,flowers,h,h*1.3+.296,thin?ceil(n*.322):n,seed)
 }
 function arch(x,z,yaw,n){
   const y=ground(x,z),r=rng(3276+n*87)
   group(x,y,z,yaw,()=>{
     for(let i of pair){
       for(let d of [-.44,.44])rod(i*1.751,-.38,d,i*1.751,2.127,d,.037,iron,6)
       if(near)for(let j=0;j<4;j++)for(let a of pair)rod(i*1.751,.042+j*.51,.429*a,i*1.751,.55+j*.51,-.429*a,.017,green,4)
     }
     const N=thin?8:16
     for(let i=0;i<N;i++){
       const angle=i*PI/N,b=(i+1)*PI/N
       for(let d of pair)rod(cos(angle)*1.751,2.127+sin(angle)*1.537,d*.439,cos(b)*1.751,2.127+sin(b)*1.537,d*.439,.031,iron,5)
       if(i%2===0)rod(cos(angle)*1.751,2.127+sin(angle)*1.537,-.44,cos(angle)*1.751,2.127+sin(angle)*1.537,.44,.026,iron,4)
     }
     surface(k,m.leaf,q=>{
       for(let i=0;i<(thin?24:64);i++){
         const a=PI*r(),x=i%3?cos(a)*1.751:(a>PI/2?-1.762:1.762),Y=i%3?1.733+sin(a)*1.556:r()*1.872
         card(q,i%4===1?3:13,x,Y,(r()-.5)*1.18,.757+r()*.61,.836+r()*.439,r()*PI,1.07,r()*.281)
       }
     })
   })
 }
 function roses(){
   for(let i=0;i<4;i++)k.phases(function roseArch(){
     const a=i*PI*.5+.785
     arch(N+26.629*cos(a),NZ+29.189*sin(a),PI*.5-a,i)
   })
 }
 function french(){
   pool(N,NZ,6.29,2.556,3.448,false)
   // Limestone plinth and garlands beneath the bronze figures.
   const y=6.166
   for(let [h,r,H,mat] of [[.015,1.309,.162,0x8f8c72],[.45,1.246,.785,0xaaa08e],[.861,1.265,.134,0xc1b3a1],[.921,1.248,.055,0x726854]])
     rod(N,y+h-H*.5,NZ,N,y+h+H*.5,NZ,r,mat,thin?16:36)
   if(near){
     for(let first=0;first<8;first+=2)k.phases(function plinthGarlands(){
       for(let i=first;i<first+2;i++){
         const p=f=>[N+1.243*cos((i+f)*PI*.25),y+.724-sin(PI*f)*.267,NZ+1.243*sin((i+f)*PI*.25)]
         for(let j=0;j<9;j++){
           const [u,h,v]=p((j+.5)/9),a=(i+(j+.5)/9)*PI*.25
           rod(...p(j/9),...p((j+1)/9),.056,0x9c8c7b,5)
           const w=j%2===0?.079:.106
           rod(u,h-.058,v,u+.079*cos(a),h+w,v+.079*sin(a),.057,j%3===0?0xaa9c85:0x95856d,5)
         }
         const [u,h,v]=p(0)
         for(let t=0;t<6;t++){
           const a=t*TAU/6,d=i*PI/4,q=.134*cos(a)
           rod(u,h,v,u+cos(d)*.079+sin(d)*q,h+.116*sin(a),v+sin(d)*.079-cos(d)*q,.048,0xb4a389,5)
         }
       }
     })
     k.phases(function frenchSpray(){
       surface(k,m.spray,q=>{
         for(let [x,z,w,h] of [[N,NZ,.852,2.935],[N,NZ-4.02,.552,1.079],[N,NZ+4.02,.552,1.077]]){
           const H=6.173+h,Y=6.174
           for(let d=0;d<3;d++){
             const u=w*cos(d*PI/3),v=w*sin(d*PI/3)
             q([x-u,Y,z-v,0,0],[x+u,Y,z+v,1,0],[x+u,H,z+v,1,1],[x-u,H,z-v,0,1])
           }
         }
       })
     })
   }
   for(let i=0;i<4;i++)k.phases(function knotGarden(){
     const t=i*PI*.5
     const a=t+.119,b=t+PI*.5-.119
     ribbon(N,NZ,10.382,12.43,13.44,16.241,a,b,[0,1,13],.474,3876+i,76,.384)
     ribbon(N,NZ,13.46,16.25,17.86,20.471,a,b,[4,5,6,7],.643,327+i,188)
     const u=t-.664,v=t+.664
     for(let end of pair)k.phases(function outerKnot(){
       const U=end===1?t+.083:u,V=end===1?v:t-.083
       ribbon(N,NZ,20.295,22.885,23.087,25.799,U,V,[5,5,4,10],.58,2246+i*17+end,94)
       ribbon(N,NZ,23.465,26.019,25.156,27.92,U,V,[0,1],1.39,1147+i*13+end,41,1.142)
       const a=(U+V)*.5,x=N+cos(a)*27.31,z=NZ+sin(a)*29.78
       bench(x,z,-PI*.5-a,(i+end+2)%3)
     })
   })
   if(near)k.phases(function cornerRoses(){
     for(let i=0;i<4;i++){
       const a=i*PI*.5+.785
       for(let j of pair){
         const u=a+j*.081,x=N+cos(u)*18.91,z=NZ+sin(u)*21.57
         bushes((u,v)=>[x+u-.5,z+v-.5],j>0?3:2,1.947,1.94,9,234+i+13*j)
       }
     }
     k.phases(function firstFigure(){dance(0)},function secondFigure(){dance(1)},function thirdFigure(){dance(2)})
   })
 }
 function lilies(){
   const R=rng(27212)
   surface(k,m.leaf,q=>{
     for(let i=0;i<(near?148:42);i++){
       const x=(R()-.5)*5.7,z=(R()-.5)*10.65
       if(hypot(x,max(abs(z)-2.48,0))>2.72)continue
       const w=.082+R()*.172,h=8.734+i*.00021
       const l=E+x-w,t=EZ+z-w
       q([l,h,t,.504,.004],[l,h,t+2*w,.504,.247],[l+2*w,h,t+2*w,.745,.247],[l+2*w,h,t,.745,.004],.567+R()*.714)
       if(i%8===0)card(q,15,E+x,h,EZ+z,w*.583,w*.47,R()*PI,1.127,.071)
     }
   })
 }
 function english(){
   // Southern half-circle and axial gate lead to the Burnett lily pool.
   pool(E,EZ,8.836,3.228,2.481,false)
   const r=rng(8265)
   for(let [h,R,b] of [[8.558,.993,.587],[8.89,.867,.283],[9.047,.734,.127]])rod(E,h,EZ+4.593,E,h+b,EZ+4.593,R,0x736d5f,12)
   if(near){
     for(let i=0;i<21;i++){
       const a=i*2.4,d=.69+.193*r(),x=E+d*cos(a),z=EZ+4.593+d*sin(a)
       const h=8.83+.276*r(),y=h-.441
       rod(x,y,z,x-.096*cos(a),h,z-.093*sin(a),.167+.078*r(),i%3?0x756759:0x8b7d69,6)
     }
     surface(k,m.leaf,q=>{
       for(let j=0;j<33;j++){
         const t=TAU*r()
         card(q,j%4?13:4,E+.792*cos(t),8.795,EZ+4.593+.891*sin(t),.403,.292+r()*.193,t+1.4,.871,.127)
       }
     })
   }
   for(let side of pair)k.phases(function burnettBorder(){
     const a=side>0?0:PI*.5
     for(let j of pair)k.phases(function borderCurve(){
       const u=j<0?a+.126:a+.873,v=j<0?a+.691:a+1.442
       ribbon(E,EZ,8.683,8.676,12.882,12.326,u,v,[11,8,1,7],.952,23+side*31+j,81)
       ribbon(E,EZ,15.601,14.519,18.33,17.97,u,v,[8,9,1,11],1.18,71+side*31+j,93)
       ribbon(E,EZ,20.793,20.196,27.13,26.836,u,v,[0,13,2],1.59,891+side*31+j,118,.881)
     })
   },function borderBeds(){
     const x=E+side*10.512
     bed(x,63.569,4.413,9.328,[11,8,7,1],.946,38+side)
     bed(E+side*17.143,63.333,3.187,9.287,[1,8,11,7],1.083,11+side)
     bed(E+side*23.827,58.746,4.983,18.352,[0,13,2],1.681,591+side)
   },function axisBeds(){
     for(let i=0;i<3;i++){
       const z=39.161+i*6.489
       bed(E+side*10.113,z,15.417,3.884,[11,9,6,13],.978,776+i*11+side)
       straight(E+side*2.23,z-1.981,E+side*18.36,z-1.981,.547,.757)
     }
     for(let j of [0,1,2]){
       const t=.551+(j-1)*.428
       const p=side>0?t:PI-t
       const x=E+6.351*cos(p),z=EZ+6.351*sin(p)
       const y=ground(x,z)
       group(x,y,z,-PI*.5-p,()=>{
         box(0,.473,0,2.666,.101,.641,m.walk)
         for(let t of pair)box(t*.963,.19,0,.192,.48,.476,0x939384)
       })
     }
     if(near)for(let j=0;j<4;j++)bench(E+side*19.156,39.43+5.946*j,-side*PI*.5,j===2?1:0)
   })
   k.phases(function entranceBeds(){
   for(let y of [44.686,51.056]){
     bed(23.45,y,4.526,4.214,[0,6,2],1.633,216+y)
     bed(-25.34,y,7.726,4.19,[0,7,3],1.756,513+y)
   }
   },lilies)
   if(near)k.phases(burnett)
 }

 // Small, spatially coherent drifts at the bed edges soften the shears.
 // Keep all of the cross paths and the axial sight lines clear.
 function tuft(x,z,h,w,i,n,seed){
   const r=rng(seed)
   surface(k,m.leaf,q=>{
     for(let j=0;j<n;j++){
       const a=TAU*j/n+.31*r(),d=w*(.084+.485*r()),t=.776+r()*.526
       const u=x+cos(a)*d,v=z+sin(a)*d
       card(q,i,u,ground(u,v)+.042,v,w*.971,h*(1.1-.26*d/w),a+.998+t*.366,t,.116)
     }
   })
 }
 function italianaVerde(s){
   if(!near)return
   for(let [j,x] of [-39.244,27.073].entries()){
     tuft(x,s*15.769,j===0?2.013:2.239,1.988,0,24,567+47*s+j)
     tuft(x-.81,s*13.744,1.018,1.776,2,19,577+47*s+j)
   }
   for(let [j,x] of [-41.127,-17.14,5.121,24.161].entries()){
     const h=j%2===0?2.11:2.69
     tuft(x,s*34.93,h,2.361,0,24,3291+s*j)
     tuft(x+1.621,s*34.18,h*.693,2.126,2,17,4977+s*j)
   }
   const r=rng(1719*s)
   surface(k,m.leaf,q=>{
     for(let j=0;j<(k.eco?108:189);j++){
       const x=-38+r()*63.72
       if([-18,-4.22,9.57,21.97].some(a=>abs(a-x)<1.32))continue
       const z=s*(14.421+r()*1.981)
       card(q,0,x,ground(x,z)+.432,z,.966,.561+r()*.131,r()*2.617,.793+r()*.32,.117)
     }
     // Low herb stems, tiny yellow leaves and weeds run along the clipped edge.
     for(let j=0;j<163;j++){
       const x=-35.922+r()*60.45,z=s*(13.99+r()*.318)
       card(q,j%19?1:9,x,ground(x,z)+.059,z,.197,.129*r()+.086,r()*2.812,1.091,.032)
     }
   })
 }
 function innerGarden(){
   // Keep the bird-bath silhouette against a backdrop of grass and yew.
   for(let s of pair){
     const x=E+s*6.481
     bed(x,79.469,6.17,1.631,[8,7,11,6],1.112,563+s)
     for(let [j,y] of [60.137,64.708,68.997].entries()){
       tuft(E+s*9.697,y,1.586,2.107,j===1?11:0,thin?8:21,4575+s*j)
       if(near)tuft(E+s*8.071,y+.283,.887,1.87,j%2?9:7,14,137+s*j)
     }
     tuft(E+s*2.991,78.394,1.74,1.921,11,thin?11:26,235+s)
     tuft(E+s*4.111,80.047,1.521,2.076,0,thin?9:22,4485+s)
     tuft(E+s*2.548,79.136,1.032,1.932,8,thin?7:16,385+s)
     for(let [i,x] of [E+s*10.92,E+s*22.111].entries()){
       for(let z of [39.414,51.706])tuft(x,z,2.264,2.619,i?2:0,thin?8:19,3035+z+s)
     }
     if(near&&s>0)for(let [i,z] of [42.524,49.186,57.922].entries()){
       bed(33.484,z,1.426,5.711,[0,13,10],1.225,136+s*i)
     }
   }
   bed(E,78.569,4.167,2.393,[1,11,8],1.437,15567)
   if(near){
     tuft(E,79.583,1.861,2.168,0,38,1464)
     tuft(E,77.971,.874,1.35,9,16,3012)
   }
 }
 function outerGarden(){
   for(let s of pair){
     const a=s>0?0:PI
     ribbon(N,NZ,28.876,31.007,31.714,32.818,a-.604,a-.146,[0,13,2],1.702,556+s,76)
     ribbon(N,NZ,28.876,31.007,31.714,32.818,a+.146,a+.604,[0,13,3],1.652,438+s,73)
     for(let t of pair){
       const z=NZ+t*30.92
       tuft(N+s*7.173,z,2.51,3.223,t<0?0:2,thin?7:24,134+s*t)
       tuft(N+s*6.286,z+t*.77,1.54,2.43,0,thin?6:19,1461+s*t)
       tuft(N+s*9.907,z+t*.11,1.86,2.658,3,thin?6:16,12131+s*t)
     }
     tuft(s*28.246,-43.87,1.978,2.417,2,thin?8:21,544+s)
   }
   if(!near)return
   // Bands of pink and amber fleck the sheared scrolls near the water.
   const r=rng(7331)
   surface(k,m.leaf,q=>{
     for(let i=0;i<4;i++)for(let j=0;j<86;j++){
       const t=i*PI/2+.183+1.213*r(),f=.083+.891*r()
       const x=N+cos(t)*(13.612+3.677*f),z=NZ+sin(t)*(16.532+3.768*f)
       card(q,f<.38?6:f<.81?5:4,x,ground(x,z)+.067,z,.963,.713+.178*r(),PI*r(),1.011,.081)
     }
   })
 }
 // The pair of comfort buildings are retaining structures at the ends
 // of the pergola. isleMeer continues to own their surveyed solid walls.
 function office(s){
   const x=s<0?-53.748:-54.084,z=s<0?-30.147:31.061
   const w=s<0?13.604:13.804,d=s<0?14.938:15.27,y=s<0?12.753:12.918
   const roof=0x676d66,trim=0xb8b3a7,foot=7.221
   box(x,(foot+y)*.5,z,w,y-foot,d,far?0x9f9586:m.walk)
   box(x,y+.016,z,w+.33,.203,d+.34,trim)
   box(x,y+.176,z,w-.316,.191,d-.326,roof)
   if(far)return
   for(let t of pair){
     box(x+t*(w*.5-.111),y+.254,z,.205,.294,d-.01,0x938979)
     box(x,y+.255,z+t*(d*.5-.11),w-.433,.294,.201,0x938979)
   }
   for(let i=0;i<12;i++)box(x,y+.268,z-6.57+i*1.139,w-.642,.028,.066,0x5e625b)
   const F=x+w*.5
   for(let i of [-1,1]){
     const v=z+i*4.685,Y=ground(F,v)
     group(F,Y,v,PI*.5,()=>{
       box(0,1.236,.087,1.455,2.474,.253,0xaeaa9c)
       box(0,1.142,.23,1.127,2.282,.068,0x364037)
       box(0,1.153,.274,.961,2.159,.042,0x44594a)
       box(0,2.557,.181,1.79,.163,.572,0xc8c3b4)
       if(near){
         for(let u of [-.394,.394])box(u,1.132,.308,.062,2.145,.039,0x3a4b43)
         for(let j of [.292,1.031,2.14])box(0,j,.308,.797,.087,.039,0x37463b)
         for(let t of pair)box(.194*t,1.613,.313,.327,.811,.034,0x2a3632)
         box(-.351,1.078,.367,.165,.038,.094,0xa29166)
         box(.947,1.607,.084,.422,.427,.073,green)
         const badge=k.shared.gardenBadge??=new T.MeshStandardMaterial({map:k.tex(256,256,c=>{
           c.fillStyle='#233e35';c.fillRect(0,0,256,256)
           c.strokeStyle='#e7e5ce';c.lineWidth=4;c.strokeRect(8,8,240,240)
           c.fillStyle='#edeede';c.font='bold 32px Arial';c.textAlign='center'
           c.fillText('RESTROOM',128,204,202)
           c.beginPath();c.arc(128,53,17,0,TAU);c.fill()
           c.fillRect(108,77,40,47);c.fillRect(109,122,14,39);c.fillRect(133,122,14,39)
           c.fillRect(91,81,12,49);c.fillRect(153,81,12,49)
         },true)})
         surface(k,badge,q=>q([.75,1.41,.127,0,0],[1.144,1.41,.127,1,0],[1.144,1.804,.127,1,1],[.75,1.804,.127,0,1]))
       }
     })
   }
   for(let i of [-1,1]){
     const Y=y-1.307
     group(F,Y,z+i*1.914,PI*.5,()=>{
       box(0,0,.068,2.961,.861,.192,0xbdb4a1)
       box(0,0,.183,2.636,.659,.058,0x35423c)
       for(let j=-3;j<=3;j++)box(j*.321,0,.24,.041,.702,.064,green)
       box(0,-.465,.195,3.161,.152,.499,trim)
     })
   }
   if(near){
     for(let v of [-6.73,6.73]){
       const H=ground(F,z+v)
       rod(F+.126,H,z+v,F+.126,y,z+v,.063,green,7)
     }
     // Creepers spill over the outer faces and obscure exposed slope.
     const r=rng(5981+s)
     surface(k,m.leaf,q=>{
       for(let i=0;i<79;i++){
         const u=x+(r()-.5)*(w-.56),v=z-s*(d*.5+.111+r()*.114)
         const h=1.61+r()*2.141
         card(q,i%9===0?2:13,u,y-h+r()*.768,v,1.24+r()*.784,h,.031+r()*.131,.773+r()*.219,-s*.277)
       }
     })
     for(let i of [-1,1]){
       const v=z+i*6.337
       tuft(F+.323,v,1.519,1.02,0,12,644+i*s)
     }
   }
 }
 function farView(){
   box(-5.47,7.542,0,60.78,.16,27.96,0x739145)
   for(let s of pair)box(-5.52,8.269,s*22.71,66.34,1.63,3.14,0x47642b)
   for(let i=0;i<9;i++){
     const a=(i-4)*.183,x=F-cos(a)*24.12,z=sin(a)*24.12
     box(x,porch+3.74,z,4.69,1.064,4.72,0x496134,a)
     box(x,porch+1.65,z,.187,3.35,.197,0x343f34)
   }
   for(let [x,z,r,d] of [[F,0,4.679,1],[N,NZ,3,2.16],[E,EZ,3.66,1.885]]){
     const y=ground(x,z)
     box(x,y+.211,z,2*r,.338,r*2*d,0xa49e8a)
     box(x,y+.388,z,2*r-.791,.054,r*2*d-.773,0x3a5c55)
   }
 }
 if(far){farView();office(-1);office(1);return}
 k.phases(function northOffice(){office(-1)},function southOffice(){office(1)})
 // Finish the contour and bed batch before appending any of its tips.
 // Keep the same mesh order in the instantaneous and sliced builds.
 k.phases(paving)
 if(!thin)k.phases(function northWalk(){aisle(-1)},function southWalk(){aisle(1)})
 k.phases(function northParterre(){parterre(-1)},function southParterre(){parterre(1)})
 for(let side of pair)for(let row of [0,1])for(let i=0;i<crabXs.length;i+=near?3:6){
   k.phases(function crabapple(){crabs(side,row,i,min(i+(near?3:6),crabXs.length))})
 }
 k.phases(italian,gate,deck,pergola,wisteria,french,roses,english,outerGarden,innerGarden,
   function northTopiary(){italianaVerde(-1)},function southTopiary(){italianaVerde(1)},
   function clippedEdges(){k.phases(...shearedEdges)})
}
const promenade=Array.from({length:25},(_,i)=>{
 const d=(1-i/12)*Math.asin(stairs[0]/24.31);return [F-24.31*cos(d),24.31*sin(d)]
})
const aisles=[
 [[47.89,-1.028],[38.91,-1.028],[31.89,-.416],[31.89,18.562],[30.58,19.485],[-42.911,19.485],[-44.16,19.896],[-59.689,19.896],...promenade,[-59.689,-19.896],[-44.16,-19.896],[-42.911,-19.485],[31.55,-19.485]],
 [[-43.78,32.81],[-43.78,12.67],[-43.89,6.518],[-41.31,5.96],[-39.27,4.197],[-37.42,1.21],[-37.42,-1.21],[-39.27,-4.197],[-41.31,-5.96],[-43.89,-6.518],[-43.78,-12.67],[-43.78,-37.29]],
 [[-37.37,-29.62],[29.8,-29.62],[31.553,-31.471],[31.553,-66.17],[30.13,-68.225],[8.186,-68.225],[7.756,-62.415],[5.917,-60.82],[2.27,-59.441],[.85,-58.66],[.85,-33.86]],
 [[-40.33,29.974],[28.551,29.974],[31.58,27.881],[31.58,24.596]],
 [[.84,32.38],[.84,60.016],[-3.363,61.096],[-4.517,62.44],[-4.851,68.42]],
 [[-34.59,-50.39],[-29.114,-61.41],[-28.011,-67.07],[-26.612,-68.23],[-5.17,-68.23]],
 [[32.1,34.626],[32.1,67.4]]
]
function build(k,b,lod=0){
 k.group(b.x,0,b.z,b.ry,()=>{
   const m=lod===2?null:k.shared.formalMaterials||paint(k,lod)
   k.phases(function composing(){layout(k,m,lod)})
 })
}
window.Landmarks||={}
window.Landmarks.conservatoryGarden={lon,lat,north:29,w:145,depth:214,h:20,
 nearRange:132,midRange:478,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,
 init,maskTree,world,local,walk,block,build,aisles}
})()
