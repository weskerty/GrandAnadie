// Central Park · the Reservoir and Shuman running track.
// Survey stations are in metres at 29 degrees east of true north.
// See research/reservoir.md for sources, attribution and assumptions.
// Track colour, mesh edging and shaded verge reference
// https://www.centralparknyc.org/locations/stephanie-and-fred-shuman-running-track
;(()=>{
 const {abs,min,max,PI,cos,sin,sqrt,floor,ceil,atan2,hypot}=Math,TAU=PI*2
 const lon=-73.9624,lat=40.7864,north=29,lake=35.003,grade=35.203
 const stations=[[243.28,-418.74],[248.61,-413.08],[254.46,-405.54],[258.87,-396.9],[261.58,-388.31],[263.58,-377.56],[265.46,-366.47],[267.72,-355.25],[270.57,-343.43],[273.3,-333.38],[275.82,-324.18],[278.74,-315.12],[282.35,-306.02],[286.64,-296.14],[290.89,-286.6],[295.54,-276.84],[299.96,-267.42],[305.02,-257.78],[310.51,-248.39],[316.24,-239.53],[322.09,-231],[327.84,-222.41],[332.3,-212.88],[335.09,-204.67],[337.19,-194.48],[337.76,-185.27],[337.8,-174.19],[337.91,-161.89],[337.97,-148.89],[337.9,-135.32],[337.96,-122.34],[338.02,-109.89],[338.15,-97.94],[338.2,-86.44],[338.21,-74.94],[338.25,-62.85],[338.08,-50],[337.9,-37.15],[337.99,-24.3],[338.45,-11.58],[338.18,1.14],[338.08,13.86],[337.93,26.58],[337.93,39.3],[338.22,52.02],[338.13,64.74],[338.14,75.19],[338.2,83.67],[338.3,93.71],[338.34,105.29],[338.67,116.86],[338.99,128.43],[338.9,140.4],[338.4,152.16],[338.08,163.94],[337.98,175.72],[338.08,187.52],[338.17,199.82],[338.25,212.12],[338.34,224.42],[338.4,237.52],[338.41,251.41],[338.52,265.3],[338.79,279.19],[339.16,293.08],[339.28,306.4],[338.42,319.1],[336.6,330.99],[334.53,340.15],[332.27,348.26],[330.1,355.02],[324.98,364.91],[317.55,374.88],[309.78,384.09],[300.89,392.7],[292.81,398.79],[285,403.66],[275.46,408.54],[267.47,411.55],[260.1,413.77],[251.03,415.71],[242.38,416.77],[234.78,417.29],[232.24,416.82],[219.2,416.88],[205.08,416.86],[192.01,416.16],[181.93,413.86],[173.96,410.25],[167.26,406.36],[161.9,402.72],[157.93,399.6],[153.8,395.96],[149.84,391.73],[144.55,385.76],[138.87,379.2],[133.67,373.27],[126.37,366.6],[118.16,359.69],[110.65,353.49],[101.05,347.3],[89.35,340.68],[78.43,335.48],[70.21,332.08],[61.56,328.8],[50.14,324.96],[41.66,322.68],[33.62,321.16],[22.46,319.79],[12.64,319.15],[4.06,318.98],[-5.5,319.38],[-12.03,319.83],[-18.29,320.48],[-25.42,321.43],[-32.58,322.65],[-39.83,323.84],[-46.4,325],[-55.08,326.59],[-64.57,328.34],[-71.75,329.65],[-80.69,331.1],[-89.67,332.24],[-97.62,332.99],[-106.95,333.35],[-118.39,333.15],[-128.6,333.29],[-135.6,332.99],[-143.86,332.34],[-152.71,331.14],[-163.61,329.18],[-173.84,327.93],[-183.99,325.98],[-196.45,323.09],[-208.27,319.98],[-219.38,316.56],[-228.58,312.93],[-236.04,309.27],[-242.64,305.27],[-248.07,300.65],[-253.06,295.2],[-257.33,288.35],[-261.26,280.97],[-264.34,272.26],[-267.9,261.83],[-271.41,251.59],[-274.15,243.43],[-276.54,236.33],[-279.1,228.81],[-281.72,221.06],[-284.37,213.14],[-287.67,203.31],[-290.93,193.84],[-293.47,186.65],[-296.11,179.25],[-298.84,171.61],[-301.59,163.62],[-304.51,155.32],[-307.39,147.08],[-310.13,139.19],[-313.56,129.2],[-317.6,117.56],[-321.39,106.68],[-324.95,96.46],[-328.27,86.89],[-331.33,78.17],[-333.96,70.64],[-337.19,60.57],[-339.79,48.79],[-341.53,37.7],[-342.21,27.95],[-342.3,16.91],[-341.31,5.18],[-339.62,-5.2],[-336.95,-15.92],[-333.12,-27.94],[-327.57,-39.12],[-322.22,-48.6],[-317.09,-56.18],[-312.17,-62.87],[-306.35,-69.64],[-300.68,-75.53],[-292.63,-82.67],[-284.17,-89.12],[-274.29,-94.97],[-262.39,-100.2],[-251.54,-103.55],[-241.26,-106.38],[-232.27,-109.46],[-222.44,-113.74],[-213.04,-118.67],[-203.88,-124.2],[-194.67,-130.75],[-187.54,-136.72],[-181.8,-141.7],[-173.08,-148.33],[-161.98,-155.13],[-151.99,-160.59],[-143.29,-164.31],[-135.3,-166.98],[-128.25,-170.06],[-122.07,-173.78],[-116.74,-177.67],[-111.5,-182.36],[-106.78,-187.23],[-103,-191.9],[-100.03,-196.21],[-96.91,-201.63],[-93.82,-208.13],[-91.4,-215],[-89.47,-222.41],[-88.36,-232.68],[-86.76,-243.75],[-84.33,-251.97],[-80.42,-260.69],[-75.44,-269.83],[-72.89,-276.8],[-69.42,-281.61],[-63.82,-287.3],[-54.33,-297.05],[-50.1,-298.4],[-42.2,-301.65],[-35.64,-305.2],[-28.36,-308.73],[-24,-312.08],[-20.15,-314.52],[-17.08,-315.36],[-7.45,-316.7],[-4.24,-316.52],[0.94,-315.59],[4.34,-314.85],[14.47,-315.7],[24.75,-316.68],[35.15,-318.04],[46.79,-320.32],[57.86,-323.73],[68.3,-327.42],[78.35,-331.84],[89.35,-337.83],[99.6,-344.61],[110.53,-353.28],[120.25,-362.02],[129.32,-371.42],[136.54,-380.49],[143.69,-390.3],[149.3,-399.42],[154.34,-408.05],[162.1,-417.21],[170.96,-424.1],[177.39,-427.93],[184.25,-430.78],[196.81,-433.65],[204.59,-433.93],[213.63,-433.09],[220.84,-431.43],[229.29,-428.21],[235.94,-424.34]]
 const shore=[[236.54,-417.27],[247.82,-406.6],[251.97,-399.3],[257.78,-382.26],[261.64,-360.1],[267.04,-336.39],[275.71,-309.15],[283.73,-289.17],[293.02,-269.66],[309.5,-241.5],[325.5,-214.97],[331.54,-198.72],[332.78,-180.32],[332.89,-155.72],[332.64,-128.58],[332.54,-103.69],[332.56,-69.19],[333.09,-30.66],[333.07,71.1],[333.58,88.05],[334.87,134.33],[332.88,181.4],[333.22,230.6],[333.53,300.05],[333.51,325.44],[329.22,343.73],[326.81,348.51],[322.99,356.62],[316.74,367.13],[309.96,376.63],[302.34,384.68],[292.75,392.24],[286.62,396.65],[278.17,401.43],[268.23,406.17],[263.33,408.04],[254.77,409.92],[246.12,410.86],[237.91,411.4],[232.06,411.19],[232.22,401.87],[205.66,401.86],[205.4,411.45],[198.7,411.45],[187.03,409.67],[180.04,407.53],[172.34,403.79],[166.72,400.7],[162.08,397.49],[159.36,395.17],[154.97,390.47],[151.8,386.82],[145.11,378.45],[133.87,367.44],[125.26,359.14],[117.82,352.58],[109.42,346.37],[97.92,339.48],[85.81,332.78],[75.71,328.11],[69.23,325.36],[57.29,321.56],[45.79,318.34],[39.64,317.05],[29.16,315.39],[16.86,314.05],[9.52,313.31],[-1.35,313.25],[-9.72,313.3],[-15.85,314.06],[-29.98,316.75],[-44.4,319.53],[-50.25,320.63],[-61.65,322.61],[-76.1,324.53],[-87.04,326.21],[-93.26,326.72],[-111.91,327.64],[-124.81,327.57],[-138.81,326.88],[-156.58,325.06],[-169.16,323.21],[-176.63,321.9],[-189.19,319.36],[-200.92,316.27],[-212.83,313.12],[-222.74,309.97],[-230.23,306.59],[-236.54,302.88],[-241.7,298.79],[-246.07,294.32],[-250.84,288.51],[-254.88,282.34],[-257.78,275.46],[-261.18,265.67],[-264.85,254.72],[-268.12,245.12],[-270.45,238.39],[-275.77,223.41],[-281.26,207.64],[-285.3,195.95],[-290.2,181.51],[-295.48,166.16],[-301.22,149.52],[-306.23,133.59],[-310.62,121.18],[-318.39,99.49],[-325.23,80.42],[-330,65.22],[-333.64,52.76],[-335.89,42.59],[-336.92,31.83],[-337.41,23.48],[-336.41,11.21],[-335.26,0.31],[-333.33,-8.33],[-329.75,-20.27],[-325.41,-31.2],[-319.87,-41.96],[-315.24,-49.59],[-305.24,-62.84],[-293.81,-74.55],[-284.43,-82.19],[-277.64,-86.77],[-265.62,-93.21],[-255.41,-96.96],[-244.62,-100.31],[-235,-103.39],[-226.21,-106.74],[-214.77,-111.63],[-206.3,-116.02],[-195.39,-123.32],[-187.22,-130.25],[-175.37,-139.74],[-164.2,-147.75],[-154.4,-153.72],[-145.28,-157.77],[-137.38,-160.88],[-129.47,-164.23],[-122.76,-167.74],[-116.28,-171.93],[-111.23,-176.02],[-105.21,-181.56],[-100.92,-186.66],[-97.41,-191.22],[-94.44,-195.48],[-90.33,-202.45],[-87.3,-209.48],[-85.02,-217.58],[-83.6,-225.37],[-81.91,-238.56],[-80.18,-246.43],[-77.83,-254.35],[-73.96,-263],[-68.55,-270.99],[-66.36,-273.5],[-66.17,-273.72],[-51.27,-289.21],[-49.25,-291.31],[-42.77,-295.49],[-36.46,-299.36],[-30.64,-302.08],[-22.15,-305.43],[-17.37,-306.09],[-17.12,-306.13],[-5.75,-307.67],[-5.73,-307.68],[0.05,-308.39],[20.2,-310.99],[41,-313.71],[54.67,-316.45],[75.41,-324.21],[97.33,-336.36],[118.94,-354.02],[137.62,-372.26],[151.73,-392.01],[162.33,-408.94],[170.28,-415.97],[178.77,-421.73],[180.41,-422.34],[193.02,-427.74],[208.58,-427.99],[222.95,-424.48]]
 const rng=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const len=([x,z],[a,b])=>hypot(x-a,z-b)
 const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
 // A closed interpolating spline follows the sampled centre of the gravel.
 const path=[],arc=[],cells=new Map(),key=(x,z)=>(floor(x/16)+32)*128+floor(z/16)
 let length=0
 for(let i=0;i<stations.length;i++){
   const p=stations.at(i-1),q=stations[i],r=stations[(i+1)%stations.length],s=stations[(i+2)%stations.length]
   const n=ceil(len(q,r)/3)
   for(let j=0;j<n;j++){
     const t=j/n
     path.push(q.map((v,d)=>v+.5*t*((r[d]-p[d])+t*(2*p[d]-5*v+4*r[d]-s[d]+t*(3*v-p[d]-3*r[d]+s[d])))))
   }
 }
 for(let i=0;i<path.length;i++){
   const p=path[i],q=path[(i+1)%path.length],d=len(p,q)
   const rec=[p[0],p[1],(q[0]-p[0])/d,(q[1]-p[1])/d,d,length]
   arc.push(rec);length+=d
   for(let x=-16;x<=16;x+=16)for(let z=-16;z<=16;z+=16){
     const k=key(p[0]+x,p[1]+z)
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(rec)
   }
 }
 function distance(x,z){
   if(abs(x)>358||abs(z)>448)return Infinity
   let best=Infinity,sgn=1
   const list=cells.get(key(x,z))
   if(list)for(let i=0;i<list.length;i++){
     const a=list[i],u=x-a[0],v=z-a[1],d=min(a[4],max(0,u*a[2]+v*a[3]))
     const e=(u-d*a[2])**2+(v-d*a[3])**2
     if(e<best){sgn=u*a[3]<v*a[2]?-1:1;best=e}
   }
   return sqrt(best)*sgn
 }
 function frame(d){
   const t=(d%length+length)%length
   let a=0,b=arc.length
   while(b-a>1){const m=a+b>>1;if(arc[m][5]<=t)a=m;else b=m}
   const [x,z,u,v,l,s]=arc[a],p=arc.at(a-1),q=arc[(a+1)%arc.length],f=(t-s)/l
   const dx=u+p[2]*(1-f)+q[2]*f,dz=v+p[3]*(1-f)+q[3]*f,n=hypot(dx,dz)
   return [x+u*(t-s),z+v*(t-s),dx/n,dz/n]
 }
 const offset=([x,z,u,v],w,y,t=0)=>[x+w*v+u*t,y,z-w*u+v*t]
 const South={x:218.06,z:419.91,start:418.55,top:.311,end:422.15,width:11.65}
 function apronHeight(u,z){
   const r=abs(u),c=r<=3.42
   if(r>South.width+.814||z<South.start||z>(c?425.09:423.77))return null
   const out=max(0,r-South.width)
   if(out>.01&&z<South.z)return null
   if(z<South.z)return min(South.top,(1+floor((z-South.start)/.34))*.07775)
   if(z<South.end)return South.top-.179*ceil(out/.272)
   if(out>.01)return null
   const drop=c?.0776:.092
   return South.top-(1+min(5,floor((z-South.end)/(c?.49:.27))))*drop
 }
 function walk(x,z){
   if(abs(x)>358||abs(z)>448)return null
   if(z>418.5&&z<425.14&&x>205&&x<231){
     const y=apronHeight(x-South.x,z)
     if(y!==null)return grade+y
   }
   for(let [a,b,yaw,w,d] of plazas){
     if(abs(x-a)+abs(z-b)>w+d+3)continue
     const u=(x-a)*cos(yaw)-(z-b)*sin(yaw),v=(x-a)*sin(yaw)+(z-b)*cos(yaw)
     if(abs(u)<=w*.5+.48&&v>1.52&&v<d+3.34){
       const drop=max(0,abs(u)-w*.5)*.31+max(0,v-d-2.45)*.34
       return grade+.034-drop
     }
   }
   return abs(distance(x,z))<=1.73?grade:null
 }
 function block(x,z){
   if(z>421&&z<425.81&&x>205&&x<231){
     const u=abs(x-South.x)
     if(z>=421.28&&z<422.28&&u>4.03&&u<8.582)return true
     if(z>421.99&&z<425.31&&(abs(u-3.146)<.412||u<.167))return true
     if(hypot(u-3.97,z-425.18)<.28)return true
   }
   const d=distance(x,z)
   return d< -1.57&&d> -3.11
 }
 let origin
 window.ReservoirMask=(x,z)=>{
   if(!origin){
     const a=CityGeo.theta-north*CityGeo.radians
     origin=[...CityGeo.project(lon,lat),cos(a),sin(a)]
   }
   const u=x-origin[0],v=z-origin[1],c=origin[2],s=origin[3]
   if(abs(u)>418||abs(v)>485)return false
   const d=distance(u*c-v*s,u*s+v*c)
   return d> -10&&d<3.53
 }
 const aisles=[[path[0],...path.slice(1).reverse(),path[0]]]
 function sheetGeometry(T,fn){
   const p=[],c=[],u=[],ix=[]
   function pt(a,s,t,v=1){p.push(a[0],a[1],a[2]);u.push(s,t);c.push(v,v,v);return p.length/3-1}
   function quad(a,b,c,d,s=0,t=0,x=1,y=1,h=1,l=h){
     const i=pt(a,s,t,h);pt(b,x,t,h);pt(c,x,y,l);pt(d,s,y,l)
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   fn(quad,pt,ix)
   if(!ix.length)return
   const g=new T.BufferGeometry()
   for(let [name,arr,n] of [['position',p,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
   g.setIndex(ix);g.computeVertexNormals()
   return g
 }
 function sheet(k,m,fn){
   const g=sheetGeometry(k.T,fn)
   if(g)k.add(g,m)
 }
 function materials(k){
   const {T}=k,r=rng(61083)
   // Split the surface painter from the track geometry. Only publish
   // completed images, and make a single small grain plate for the course.
   function paint(w,h,draw){
     const c=document.createElement('canvas')
     c.width=w;c.height=h
     const map=new T.CanvasTexture(c)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     k.phases(function trackSurface(){
       draw(c.getContext('2d',{willReadFrequently:true}),w,h)
       map.needsUpdate=true
     })
     return map
   }
   const grit=document.createElement('canvas');grit.width=grit.height=192
   k.phases(function gritSample(){
     const c=grit.getContext('2d',{willReadFrequently:true}),p=c.createImageData(192,192)
     let s=76291
     for(let i=0;i<p.data.length;i+=4){
       s=(Math.imul(s,1664525)+1013904223)>>>0
       p.data[i]=p.data[i+1]=p.data[i+2]=s>>>24;p.data[i+3]=255
     }
     c.putImageData(p,0,0)
   })
   function tile(index,size,bg,scale,contrast,bump){
     const map=paint(size,size,(c,w,h)=>{
       c.fillStyle=bg;c.fillRect(0,0,w,h)
       if(index===1){
         // Uneven radiating joints, patched pitching and damp, mottled stone.
         const n=13,grid=[]
         c.fillStyle='#49443c';c.fillRect(0,0,w,h)
         for(let j=0;j<=n+1;j++){
           let row=[]
           for(let i=0;i<=n+1;i++)row.push([(i-.5+(j%2)*.36+(r()-.5)*.48)*w/n,(j-.48+(r()-.5)*.34)*h/n])
           grid.push(row)
         }
         for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
           let points=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]]
           c.fillStyle=['#7a756e','#54524f','#7a736e','#706e68','#717474','#595652','#85796b','#5f615d','#6b685f'][r()*9|0]
           c.beginPath()
           for(let k=0;k<4;k++){
             let a=points[k],b=points[(k+1)%4]
             c.lineTo(...mix(a,b,.05+r()*.12));c.lineTo(...mix(a,b,.94-r()*.1))
           }
           c.closePath();c.fill()
           c.lineWidth=1.13;c.strokeStyle='#37332da6';c.stroke()
           c.beginPath();c.moveTo(...points[3]);c.lineTo(...points[0]);c.lineTo(...points[1])
           c.strokeStyle='#e3e0cb75';c.stroke()
         }
         for(let i=0;i<1700;i++){
           c.fillStyle=r()<.6?'#3c3a3126':'#bab19a2b'
           c.beginPath();c.ellipse(r()*w,h*r(),1+r()*17,1+r()*5,r()-.48,0,TAU);c.fill()
         }
       }else if(index===0){
         // Graded stone dust. A few light, broken drag marks follow the
         // track, running through the same loose fines as the compacted bed.
         // Keep the stream length so the adjoining masonry never changes.
         for(let i=0;i<730;i++){
           const cold=r()<.49,x=w*r(),y=h*r(),rx=4+r()*102,d=r(),tilt=(r()-.5)*.16
           const rake=i%5===3,ry=rake?.84+d*2.1:2+d*34
           c.fillStyle=rake?(cold?'#30271e24':'#dbceb323'):(cold?'#382e241b':'#ede3cb15')
           const X=x<rx?w:x>w-rx?-w:0,Y=y<ry+9?h:y>h-ry-9?-h:0
           const sweep=(x,y)=>{c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,TAU);c.fill()}
           sweep(x,y)
           if(X)sweep(x+X,y)
           if(Y)sweep(x,y+Y)
           if(X&&Y)sweep(x+X,y+Y)
           if(rake&&d>.41)sweep(x+.22*rx,y+6+5*d)
         }
         const chips=['#554a3ca8','#ccbdaaa9','#786d5fb5','#352e2698','#eee5caa3']
         for(let i=0;i<5500;i++){
           const j=r()*5|0,x=r()*w,v=r(),a=r(),b=r(),flint=r(),pitch=r()-.5
           // The 3.13 m repeat puts the same coarse material under both
           // shoulders, offset from each other by the width of the crown.
           const y=(i%4?v:((v*.19+.855)%1))*h,loose=y>h*.858||y<h*.06
           const u=(.86+a*a*3.5)*(loose?1.61:1.17),d=(.62+b*2.42)*(loose?1.62:1.18)
           c.fillStyle=chips[loose&&flint<.11?3:j]
           if(loose&&a>.82){
             c.beginPath();c.moveTo(x,y);c.lineTo(x+(.52+.41*flint)*u,y+pitch*d)
             c.lineTo(x+u,y+(.72+.49*pitch)*d);c.lineTo(x+.18*u,y+d);c.fill()
             c.fillStyle=j%2?'#4639308d':'#eedfbe79';c.fillRect(x,y+(j%2?d:0),u*.77,1.16)
           }else c.fillRect(x,y,u,d)
         }
       }else if(index===3){
         for(let i=0;i<1750;i++){
           c.fillStyle=r()<.51?'#3132311c':'#d8d6cb2e'
           c.beginPath();c.ellipse(w*r(),h*r(),r()*12+.3,r()*4+.31,.53*r()-.34,0,TAU);c.fill()
         }
       }else{
         // Rock-faced granite and irregularly pitched riprap.
         const n=8,L=w/n
         for(let j=0;j<n;j++){
           let a=-r()*L
           for(;a<w;){
             const x=a,b=j*L,s=L*(.96+r()*1.56)
             c.fillStyle=['#95928e','#888684','#9e9d99','#a29f99','#938e88'][r()*5|0]
             c.strokeStyle='#3a3735';c.lineWidth=1.6
             c.beginPath();c.moveTo(x,b);c.lineTo(x+s,b);c.lineTo(x+s,b+L);c.lineTo(x,b+L);c.closePath();c.fill();c.stroke()
             c.strokeStyle='#e7e3d3a0';c.lineWidth=1.6
             c.beginPath();c.moveTo(x+2,b+L-2);c.lineTo(x+2,b+2);c.lineTo(x+s-2,b+2);c.stroke()
             for(let t=0;t<82;t++){
               c.fillStyle=r()<.5?'#1b1e2131':'#dedfd824'
               c.fillRect(x+r()*s,b+r()*L,r()*8,r()*2.9)
             }
             a+=s
           }
         }
       }
       c.globalAlpha=contrast/(index===0?173:249)
       c.fillStyle=c.createPattern(grit,'repeat');c.fillRect(0,0,w,h)
     })
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(1/scale);map.anisotropy=4
     const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,bumpMap:k.eco?null:map,bumpScale:bump,roughness:.93})
     return m
   }
   const gravel=tile(0,768,'#766656',3.13,64,.067)
   gravel.customProgramCacheKey=()=>'shuman-grit-3'
   gravel.onBeforeCompile=s=>{
     const blooms=window.CityCrownLayout?.season
     if(blooms){
       s.uniforms.fallenBuds=blooms.drifts(k)
       s.uniforms.runSpring=k.spring||{value:0}
       s.vertexShader='varying vec2 shumanPoint;\n'+s.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         shumanPoint=(modelMatrix*vec4(transformed,1.)).xz;
       `)
       s.fragmentShader=blooms.carpet+'varying vec2 shumanPoint;uniform float runSpring;\n'+s.fragmentShader
     }
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 p=vMapUv*3.13;
       float mottling=texture2D(map,vec2(p.y,-p.x)*.047).x-.24;
       float edge=min(p.y,3.41-p.y);
       float worn=cos(p.y*4.1+sin(.21*p.x)*.48+mottling);
       float grain=texture2D(map,vec2(p.x,-p.y)*.89).x-.228;
       float seam=smoothstep(.219,.34,grain+.35*mottling);
       float lane=smoothstep(.041,.68,edge);
       diffuseColor.rgb*=vec3(.911,.916,.926)*(.98+.61*mottling-.068*worn+.32*grain);
       diffuseColor.rgb*=1.-seam*(.34-.211*lane);
       diffuseColor.rgb*=mix(vec3(.66,.57,.50),vec3(1.),smoothstep(.066,.46,edge+mottling*.54));
       ${blooms?'diffuseColor.rgb=forestFloor(diffuseColor.rgb,shumanPoint,.69*length(fwidth(shumanPoint)),runSpring);':''}
     `)
   }
   const bank=tile(1,512,'#666866',4.38,54,.19)
   const granite=tile(2,512,'#898886',3.72,44,.09)
   const pitched=tile(3,256,'#9d9d98',1.52,74,.088)
   bank.customProgramCacheKey=()=>'shuman-pitched-apron-2'
   bank.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 p=vMapUv*4.38;
       float vein=texture2D(map,vMapUv*.273+vMapUv.yx*.031).g-.15;
       float moss=texture2D(map,vMapUv*vec2(.197,.859)).r-.13;
       float cut=(.5-abs(fract(p.x*.84904)-.5))*1.1778;
       float aa=.0007+.531*fwidth(p.x);
       float joint=(1.-smoothstep(.005-aa,.009+aa,cut))*min(1.,.016/aa);
       float above=step(.0,p.x);
       float wet=(1.-smoothstep(.171,.965,p.y+vein*1.435))*above;
       float coping=smoothstep(4.183,4.219,p.y);
       float edge=smoothstep(4.548,4.57,p.y);
       float lichen=smoothstep(.035,.086,vein+.642*moss);
       vec3 algae=vec3(.331,.423,.29)+.11*lichen;
       vec3 wash=mix(vec3(.677,.68,.668),algae,wet);
       vec3 cap=vec3(.819,.882,.893)*(.971-.47*joint-.356*edge);
       vec3 tone=mix(wash,cap,coping);
       // Distinct laid courses on the sloping apron and irregular smaller
       // rubble in the mortar gaps. Preserve the long raised granite coping.
       vec2 grit=vec2(vein,moss);
       vec2 bed=p+vec2(.127*grit.x+.053*grit.y,.042*grit.y-.026*grit.x);
       float course=floor(bed.y/.531);
       float span=.484+.091*cos(course*27.451);
       vec2 stepUV=vec2(bed.x/span+.431*course,bed.y/.531);
       vec2 seed=fract(floor(stepUV)*vec2(.1172,.3875));
       float random=fract((seed.x+.143)*(seed.y+.941)*54.317);
       vec2 chip=(.5-abs(fract(stepUV)-.5))*vec2(span,.531);
       vec2 filterWidth=.587*fwidth(p)+.001;
       float pix=chip.x<chip.y?filterWidth.x:filterWidth.y;
       float rim=min(chip.x,chip.y);
       float key=(1.-smoothstep(.007-pix,.017+pix,rim))*min(1.,.032/pix);
       float turn=(1.-smoothstep(.009-pix,.052+pix,rim))*min(1.,.067/pix);
       float herb=smoothstep(.019,.094,moss+.28*vein+.036*random);
       vec3 seam=mix(vec3(.311,.231,.172),vec3(.237,.307,.153),herb);
       vec3 slab=vec3(.774,.779,.791)*(.782+.368*random+.097*vein);
       slab=mix(slab,seam,key*.829+turn*.146);
       slab=mix(slab,vec3(.832,.801,.776),.38*turn*(1.-key));
       slab*=mix(vec3(1.),vec3(.673,.761,.594),herb*.536*turn);
       tone*=mix(vec3(1.),slab,above*(1.-coping));
       tone*=1.+1.32*vein+.753*moss;
       tone*=mix(.93,1.,above);
       diffuseColor.rgb*=tone;
     `)
   }
   const bars=paint(768,512,(c,w,h)=>{
     function iron(x,y,w,h){
       const g=c.createLinearGradient(x,0,x+w,0)
       g.addColorStop(0,'#0a1113');g.addColorStop(.24,'#798281');g.addColorStop(.39,'#4b5250')
       g.addColorStop(.58,'#242c2c');g.addColorStop(1,'#101718')
       c.fillStyle=g;c.fillRect(x,y,w,h)
     }
     // Rounded cast caps with short necks, turned collars and a narrow
     // sky highlight. Repeat the end cap across the panel seam.
     function boss(x,y,w,h){
       const v=c.createRadialGradient(x-w*.35,y-h*.43,.65,x-w*.22,y-h*.26,w*1.39)
       v.addColorStop(0,'#abb3b3');v.addColorStop(.19,'#606967')
       v.addColorStop(.55,'#323938');v.addColorStop(1,'#11191a')
       c.fillStyle=v;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
     }
     for(let i=0;i<=21;i++){
       const x=i*w/21,post=i%7===0
       iron(x-3.8,29,7.6,455)
       iron(x-5.7,17,11.4,13)
       boss(x,17,post?8.8:6.8,post?13:11)
       for(let y of [29,41,56,439,459])iron(x-6.7,y,13.4,y===29?5:6.5)
       if(post)iron(x-9.5,36,19,5.5)
       for(let y of [66,452])boss(x,y,post?12:9,post?13:10)
     }
     for(let y of [66,452]){
       c.fillStyle='#191e20';c.fillRect(0,y-5,w,11);c.fillStyle='#868e89';c.fillRect(0,y-5,w,1.65)
       c.fillStyle='#343e3d';c.fillRect(0,y-3,w,1.2)
     }
   })
   bars.wrapS=T.RepeatWrapping;bars.anisotropy=8;bars.wrapT=T.ClampToEdgeWrapping
   const iron=new T.MeshStandardMaterial({map:bars,side:T.DoubleSide,alphaTest:.43,roughness:.55,metalness:.18})
   iron.alphaToCoverage=true
   // Looking along the path nearly collapses the plane behind the bars.
   // The diameter of a round picket does not collapse with it. Intersect
   // the eye ray with the nearest turned shaft and horizontal stay in
   // panel space. The original sheet still supplies cheaper shadow masks.
   iron.customProgramCacheKey=()=>'shuman-round-pickets-2'
   iron.onBeforeCompile=s=>{
     s.uniforms.ironSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
     s.fragmentShader='uniform vec3 ironSky;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float shFade=1.-smoothstep(44.,129.,length(vViewPosition));
        vec3 shFace=normalize(vNormal),shUp=viewMatrix[1].xyz;
        vec3 shAxis=normalize(cross(shUp,shFace));
        shFace*=gl_FrontFacing?1.:-1.;
        vec3 shNormal=shFace;
        float shBloom=.0;
        vec2 shSt=vMapUv*vec2(2.35561,1.24);
        vec2 shFw=max(.00013+abs(fwidth(shSt))*.534,vec2(.0002));
        if(shFade>.0){
          vec3 shEye=normalize(vViewPosition);
          float n=max(.009,abs(dot(shFace,shEye)));
          vec2 along=vec2(dot(shEye,shAxis),dot(shEye,shUp));
          vec2 rinv=inversesqrt(along*along+vec2(n*n));
          vec2 cs=n*rinv,ss=along*rinv;
          vec2 aa=clamp(cs*shFw,.00021,.035);
          float xx=(fract(vMapUv.x*21.+.5)-.5)*.11217;
          float y=shSt.y,yy=y-(y>.611?1.0802:.1453);
          float fy=min(.026,shFw.y);
          float bulb=1.197;
          float eyelet=1.-smoothstep(.011-fy,.015+fy,abs(y-1.163));
          float band1=min(abs(y-1.119),abs(y-1.139));
          float band2=min(abs(y-.126),abs(y-.175));
          float pair=1.-smoothstep(.006-fy,.008+fy,min(band1,band2));
          float waist=sqrt(max(.0,.000775-yy*yy));
          float bead=sqrt(max(.0,.000412-(y-bulb)*(y-bulb)));
          float r=max(max(.0107+.0036*eyelet+.0064*pair,waist),bead);
          vec2 d=vec2(xx,yy)*cs;
          vec2 radius=vec2(r,.0148);
          vec2 cover=1.-smoothstep(radius-aa,radius+aa,abs(d));
          // A cap is exposed to the sky. Its base sits in the raised
          // coping, continuous with the lower iron band.
          cover.x*=smoothstep(.029-fy,.041+fy,y)*(1.-smoothstep(1.208-fy,1.217+fy,y));
          vec2 side=clamp(d/radius,vec2(-.997),vec2(.997));
          vec2 centre=sqrt(max(vec2(.0),1.-side*side));
          vec2 t=side*cs+centre*ss;
          vec2 z=centre*cs-side*ss;
          vec3 stem=shAxis*t.x+shFace*z.x;
          stem+=shUp*clamp(yy/.029,-.75,.75)*step(.0131,waist);
          stem+=shUp*clamp((y-bulb)*50.,-.85,.85)*step(1.177,y);
          vec3 stay=shUp*t.y+shFace*z.y;
          bool shaft=cover.x>cover.y*.912;
          shNormal=normalize(shaft?stem:stay);
          float facing=shaft?centre.x:centre.y;
          float sky=max(.0,dot(shUp,shNormal));
          float gleam=pow(max(.0,1.-abs(facing-.673)*3.51),3.);
          float body=.753+.414*facing+.456*pair+.412*sky;
          shBloom=.009*gleam+.021*sky*sky+.004*pair+.003*facing;
          vec3 enamel=vec3(.022,.027,.0285)*body+vec3(.024,.031,.037)*gleam*clamp(n*4.,.31,1.);
          enamel*=.69+.31*smoothstep(.046,.259,y);
          diffuseColor=mix(diffuseColor,vec4(enamel,max(cover.x,cover.y)),shFade);
        }
     `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,shNormal,shFade*.93));
        totalEmissiveRadiance+=ironSky*shBloom*shFade;
     `)
   }
   const leaf=paint(384,160,(c,w,h)=>{
     c.save();c.beginPath();c.rect(2,1,188,158);c.clip()
     for(let i=0;i<27;i++){
       const x=87+r()*20,y=160,u=8+r()*176,v=12+r()*80
       c.strokeStyle='#66523c';c.lineWidth=1.15;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
       for(let j=1;j<17;j++){
         const t=j/16
         c.fillStyle=['#536632','#849043','#454a24','#606d2b','#6e7e37','#8c9145','#a0a254'][r()*7|0]
         c.beginPath();c.ellipse(x+(u-x)*t+r()*16-8,y+(v-y)*t+r()*10-5,3+r()*4,2+r()*1.6,r()*PI,0,TAU);c.fill()
       }
     }
     c.restore()
     // Tufts of narrow blades grow through the pitched bank beside the
     // broad-leaved shoots. Use an independent seed to keep other beds.
     c.save();c.translate(192,0);c.beginPath();c.rect(2,1,188,158);c.clip()
     const seed=rng(581233)
     for(let j=0;j<147;j++){
       const x=71+49*seed(),v=(seed()-.5)*161,y=155-seed()*76-52
       const X=95+v,bend=abs(v)*(.51+.32*seed()),width=.57+1.74*seed()
       c.fillStyle=['#9a964a','#858b43','#91894e','#435124','#51682e','#60652e','#bdab65'][floor(seed()*7)]
       c.beginPath();c.moveTo(x-width,160)
       c.quadraticCurveTo(x+v*.15-width,y,X,y+bend)
       c.quadraticCurveTo(x+v*.15+width,y+1.21,X*.04+x*.96+width,160);c.fill()
     }
     c.restore()
   })
   leaf.wrapS=leaf.wrapT=T.ClampToEdgeWrapping;leaf.anisotropy=4
   const shrubs=new T.MeshLambertMaterial({map:leaf,vertexColors:true,alphaTest:k.eco?.38:.303,
     alphaToCoverage:!k.eco,side:T.DoubleSide,emissive:0x131606})
   shrubs.customProgramCacheKey=()=>'shuman-ivy-1'
   shrubs.onBeforeCompile=s=>{
     s.uniforms.ivyTime=k.time||{value:0}
     s.uniforms.ivyWind=k.wind||{value:1}
     s.uniforms.ivyFall=k.autumn||{value:0}
     s.vertexShader='uniform float ivyTime,ivyWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float bend=sin(1.546*ivyTime-dot(position.xz,vec2(.28,.383)));
        transformed.xz+=vec2(.92,.41)*.016*uv.y*uv.y*clamp(ivyWind,.0,2.)*bend;
     `)
     s.fragmentShader='uniform float ivyFall;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal=normalize(normal+viewMatrix[1].xyz*.776);
     `).replace('#include <map_fragment>',`
        #include <map_fragment>
        float turn=.341+.651*vMapUv.y;
        vec3 pigment=mix(vec3(.79,.98,.84),vec3(1.36,.89,.43),ivyFall*turn);
        diffuseColor.rgb*=pigment*(.75+.56*turn);
        totalEmissiveRadiance+=diffuseColor.rgb*.098;
     `)
   }
   // Wire and leaf sprays share a plate in the close verge batches.
   const vergeMap=paint(768,512,(c,w,h)=>{
      c.lineWidth=2.19;c.strokeStyle='#2c3029'
      for(let i=-216;i<=w+216;i+=31){
        c.beginPath();c.moveTo(i,239);c.lineTo(i+121,9);c.moveTo(i,239);c.lineTo(i-121,9);c.stroke()
      }
      c.fillStyle='#494639'
      c.fillRect(0,5,w,9);c.fillRect(0,221,w,7);c.fillRect(0,3,10,243);c.fillRect(757,3,10,243)
      c.fillStyle='#859077'
      c.fillRect(0,5,w,2);c.fillRect(0,221,w,2);c.fillRect(5,3,4,243)
      c.clearRect(0,251,768,261)
      const blade=new Path2D('M0 0Q-4 -6 0 -14Q7 -4 0 0')
      const rib=new Path2D('M0 0Q1 -6 0 -12Q2.1 -4 0 0')
      for(let cell=0;cell<3;cell++){
        c.save();c.translate(256*cell,256)
        c.beginPath();c.rect(2,3,252,251);c.clip()
        c.strokeStyle='#554430';c.lineWidth=3.62
        for(let s of [-1,1]){
          c.beginPath();c.moveTo(127+s*4,254);c.quadraticCurveTo(127,203,127+s*51,184);c.stroke()
        }
        for(let j=0;j<31;j++){
          const a=j*2.4,d=sqrt(r())*(73+18*cos(a*4+cell)),x=128+cos(a)*d,y=119+sin(a)*d
          c.strokeStyle='#63563d';c.lineWidth=1.24;c.beginPath();c.moveTo(127,205);c.lineTo(x,y);c.stroke()
          for(let i=0;i<21;i++){
            const b=r()*TAU,D=sqrt(r())*28
            c.save();c.translate(x+D*cos(b),y+D*sin(b));c.rotate(b)
            c.scale(.49+r()*.86,.53+r()*.74)
            c.fillStyle=['#3e5228','#617436','#415b2c','#758645','#334720','#5a7845','#84994f'][floor(r()*7)]
            c.fill(blade)
            if(i%3===1){c.fillStyle='rgba(166,206,129,.42)';c.fill(rib)}
            c.restore()
          }
        }
        if(cell===2){
          // Golden sprays thread through the low planting beside the
          // track. Keep the blooms small enough to read as clusters.
          const flower=rng(103523)
          for(let i=0;i<7;i++){
            const x=69+121*flower(),u=x-43+85*flower(),v=17+flower()*72
            c.strokeStyle='#6b7735';c.lineWidth=1.8
            c.beginPath();c.moveTo(x,245);c.quadraticCurveTo(x,127,u,v);c.stroke()
            for(let j=0;j<10;j++){
              const s=j%2?1:-1,y=v+3.1*j,rise=3+2.1*j
              const a=u+(x-u)*.011*j
              c.strokeStyle='#aa993c';c.lineWidth=1.2
              c.beginPath();c.moveTo(a,y);c.lineTo(a+s*rise,y+4);c.stroke()
              for(let m=0;m<7;m++){
                const d=flower(),X=a+s*d*rise,Y=y+d*d*7-4+5*flower()
                c.fillStyle=['#f6d64e','#dab222','#d5a036','#fae390'][floor(flower()*4)]
                c.beginPath();c.ellipse(X,Y,1.43,1.84,s*d,0,TAU);c.fill()
              }
            }
          }
        }
        c.restore()
      }
   })
   const verge=new T.MeshLambertMaterial({map:vergeMap,vertexColors:true,side:T.DoubleSide,alphaTest:k.eco?.321:.269,alphaToCoverage:!k.eco})
   verge.onBeforeCompile=s=>{
     s.uniforms.bankClock=k.time||{value:0}
     s.uniforms.bankWind=k.wind||{value:1}
     s.uniforms.bankAutumn=k.autumn||{value:0}
     s.uniforms.bankSpring=k.spring||{value:0}
     s.uniforms.bankSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
     s.vertexShader='uniform float bankClock,bankWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       // The upper half is the rigid wire fence. Only bend leaves.
       if(uv.y<.5){
         float up=(uv.y-.008)/.484;
         float wave=sin(bankClock*.914-dot(position.xz,vec2(.241,.107)));
         wave+=.28*sin(2.24*bankClock+dot(position.xz,vec2(1.46,-.77)));
         transformed.xz+=vec2(.914,.406)*clamp(bankWind,0.,2.35)*.0111*wave*up*up;
       }
     `)
     s.fragmentShader='uniform float bankAutumn,bankSpring; uniform vec3 bankSky;\n'+s.fragmentShader
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
       (window.CityBotanical?.shootMap||'#include <map_fragment>')+
       '\nif(vMapUv.y>.5)diffuseColor.a=min(1.,diffuseColor.a*1.37);')
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       if(vMapUv.y<.5){
         normal=normalize(normal*.573+viewMatrix[1].xyz);
         float tip=smoothstep(.12,.46,vMapUv.y);
         float gold=smoothstep(.018,.122,diffuseColor.r-diffuseColor.g);
         vec3 leaf=diffuseColor.rgb*mix(vec3(1.),vec3(1.09,1.157,.933),bankSpring*tip);
         // New growth replaces late-season golden panicles in spring.
         leaf=mix(leaf,leaf.g*vec3(.719,1.048,.269),gold*bankSpring*.835);
         leaf=mix(leaf,leaf*vec3(1.816,.802,.597),bankAutumn*tip*(1.-gold));
         diffuseColor.rgb=leaf;
         totalEmissiveRadiance+=leaf*.072*bankSky;
       }
     `)
   }
   verge.customProgramCacheKey=()=>'shuman-verge-4'
   gravel.userData.noShadow=shrubs.userData.noShadow=verge.userData.noShadow=true
   const bankSet={bank,gravel,granite,pitched,iron,shrubs,verge}
   k.phases(function trackImageReady(){k.shared.reservoirStone=bankSet})
   return bankSet
 }
 const landing=([x,z])=>z>412&&x>204&&x<232||z< -270&&x> -72&&x< -1&&z> -322
 // Gaps from NYC interior path polygons sampled at three offsets outside
 // the running track. Widen the cutouts at the gatehouses and plazas.
 const gaps=[[73,82],[179,189],[204,226],[240,252],[387,405],[531,540],[570,582],[603,618],[754,764],[897,914],[926,939],[1020,1031]]
 const openAt=(i,a)=>gaps.some(([u,v])=>i>=u&&i<=v)||landing(a)
 const lushAt=i=>sin(i*.142)+sin(i*.503)+.53*cos(i*1.941)
 // Sample the true verge even when the running surface uses fewer
 // sections. A separate seed keeps the foliage and the track's planting
 // stations identical across material levels and the economy renderer.
 function trackRows(k,lod){
   const t=k.world?.motion?.t
   if(!t?.planted)return
   const M=k.frame().elements,rows=new Map(),leanTo=new Map()
   for(let i=3;i<1080;i+=8){
     const a=frame(i*length/1080)
     if(openAt(i,a)||i%15===2||lushAt(i)<-.82)continue
     const r=rng(Math.imul(i+121,3010183)^1173517)
     const [X,,Z]=offset(a,3.14+.176*r(),0,.12)
     const y=(k.height?.(M[12]+M[0]*X+M[8]*Z,M[14]+M[2]*X+M[10]*Z)??grade-.12)-.177
     const cherry=i%5<2||a[0]<-208&&a[1]>78
     // The pale row follows the east bank. Fuller pink doubles sit
     // opposite it near West 90th. Their crowns spread as they mature.
     const flower=!cherry?0:a[0]>240?2:a[0]<-155&&a[1]>-160?3:0
     const H=cherry?5.24+3.17*r():8.89+6.52*r()
     const W=(flower?.579:cherry?.536:.438)*H*(.926+.171*r())
     rows.set(i,[X,y,Z,H,W,cherry?.231+.129*r():.29+.263*r(),cherry?6:i%3===0?1:9,r()*TAU,
       flower===2?2:flower===3?5:undefined,flower])
   }
   // Lower crowns occupy breaks between pairs of tall trees. Stay away
   // from the lanterns, the open crossings and both gatehouses. The six
   // metre crowns use the existing cherry batch and its clearance rule.
   for(let n=0;n<1080;n+=45){
     let site=-1,score=-1
     for(let i=n;i<n+45;i++){
       if(i%8!==7||!rows.has(i-4)||!rows.has(i+4))continue
       const a=frame(i*length/1080),lamp=abs(i%15-2)
       if(openAt(i,a)||min(lamp,15-lamp)<3||lushAt(i)<-.73)continue
       const q=.42*(lushAt(i+4)+lushAt(i-4))+.22*lushAt(i)+.183*cos(3.45*i)
       if(q>score){score=q;site=i}
     }
     if(site<0)continue
     const i=site,a=frame(i*length/1080),r=rng(879131+i*188461)
     const [X,,Z]=offset(a,3.137+r()*.174,0,.192)
     const y=(k.height?.(M[12]+M[0]*X+M[8]*Z,M[14]+M[2]*X+M[10]*Z)??grade-.12)-.171
     const flower=a[0]>240?2:a[0]<-155&&a[1]>-160?3:0
     const h=6.798+1.355*r(),w=5.751+r()*.916
     const row=[X,y,Z,h,w,.354+.153*r(),6,r()*TAU,flower===2?2:flower===3?5:undefined,flower]
     rows.set(i,row)
     const span=h*(.302+.046*r()),skew=.61*(r()-.5)
     leanTo.set(row,[-a[3]*span+a[2]*skew,a[2]*span+a[3]*skew])
   }
   const air=t.elevated?.([...rows.values()],{name:'Shuman track',shadow:!!lod||!!k.eco,bank:true})
   return {rows,leanTo,air:!!air,templates:lod?null:new Map()}
 }
 function vergeSpray(k,pt,index,land,a,x,z,dx,dz,H,angle,value,leaf){
  // Twice-bent sprays grow from a shared stem. Give each
  // lateral a different elevation and let the centre lead.
  const root=land(offset(a,x,0,z))-.189
  const wave=sin((a[0]+x)*.351+(a[1]+z)*.216+angle*7.17)
  const roll=.299+.217*wave,turn=.172*wave-.037
  function node(s,t){
    const span=s*(.672+.328*t),bend=s*s*t*roll
    const arc=t*(1.-t)*(1.-s*s)
    const across=x+dx*span-dz*bend+turn*t-arc*(.58+.21*wave)
    const along=z+dz*span+dx*bend+(.128+.117*wave)*t+arc*.358*wave
    // Soften the fringe just behind the outer wire. Avoid
    // clipping the path even at maximum wind deflection.
    const d=across-2.26,fold=(s||t)?.5*(sqrt(d*d+.034)-d):0
    const reach=across+fold
    const rise=H*(t*(1.-.211*s*s+.128*s*wave)+arc*.17)
    const pos=offset(a,reach,root+rise,along+fold*s*.52)
    if(!t&&s)pos[1]=land(pos)-.189
    return pt(pos,(leaf+.5+.491*s)/3,.008+.484*t,
      value*(.553+.574*t)*(1.-.135*s*s+.081*s*wave))
  }
  const i=node(-1,0);node(1,0);node(1,1);node(0,1);node(-1,1)
  // A common middle joint holds both wings when seen edge on.
  if(k.eco){
    index.push(i,i+1,i+3,i+1,i+2,i+3,i,i+3,i+4)
  }else{
    node(0,0)
    // A forward shoulder rounds the two halves, changing their tangent
    // as the eye moves past a patch. Keep the six original boundary points.
    const m=node(0,.521)
    index.push(i,i+5,m,i+5,i+1,m,i+1,i+2,m,i+2,i+3,m,i+3,i+4,m,i+4,i,m)
  }
  // Irregular lateral canes reach toward the wire. Their final pairs of
  // leaves stand clear of the folded shrub, even looking down the path.
  const phase=37.11*(x+a[0])+28.29*(z+a[1])+13.17*angle
  if(H>.46&&sin(phase)>.846&&window.CityBotanical?.shoot){
    const reach=min(x-2.471,.326+.261*H+.129*cos(phase*2.75))
    const tip=H*(1.086+.131*sin(phase*5.72))+.078
    const side=.242*sin(phase*7.33)+.133*cos(phase*1.67)
    function emit(X,Y,Z,s,t,c){
      const p=offset(a,X,Y,Z)
      if(!t)p[1]=land(p)-.189
      return pt(p,s,.008+.484*t,c)
    }
    window.CityBotanical.shoot(index,emit,x,root,z,-reach,tip,side,phase,value*1.105,k.eco)
  }
 }
 // Keep the permanent animation outside rim(). Its other work items
 // close over the bank meshes, planting templates and all track frames.
 function trackTicker(k){
   const u={host:null,groups:[],attached:false}
   k.animate(()=>{
     if(!u.host)return
     // An unfinished level is attached only after the last bank.
     if(!u.host.parent){
       if(u.attached){u.groups.length=0;u.host=null}
       return
     }
     u.attached=true
     if(u.host.visible===false)return
     for(const [g,p,cut=k.eco?112:155] of u.groups)g.visible=p.distanceToSquared(k.eye)<cut**2
   })
   return u
 }
 function bindTrack(k,sets){
   if(!k.eye)return
   const u=k.shared.reservoirBatches||=trackTicker(k)
   u.host=k.parent;u.groups=sets;u.attached=!!k.parent.parent
   // The final section owns its geometry until this whole level leaves.
   // It can be discarded before the animation ever observes attachment.
   const anchor=sets[sets.length-1]?.[0].children.find(o=>o.geometry)?.geometry
   function release(){
     anchor?.removeEventListener('dispose',release)
     if(u.groups===sets)u.host=null
     sets.length=0
   }
   anchor?.addEventListener('dispose',release)
   k.onStageCancel?.(release)
   for(const [g,p,cut=k.eco?112:155] of sets)g.visible=p.distanceToSquared(k.eye)<cut**2
 }
 // A single coloured profile for the park's fluted standard. The dark
 // retaining straps stand proud of the opal panes between seat and hood.
 function pathLamp(T){
   const iron=0x212929,edge=0x46514d,under=0x131b1b
   const globe=[[3.83,.151,0xb6bab3],[3.953,.196,0xe5e4d7],[4.16,.218,0xf4ede1],[4.294,.182,0xc1c5bd]]
   const rings=[
     [-1.2,.143,under],[-.046,.143,iron],[.034,.133,edge],[.073,.114,iron],
     [.48,.096,iron,1],[.525,.113,edge],[.561,.096,under],[.606,.11,edge],
     [.677,.069,iron],[.737,.084,edge],[.814,.064,iron,1],[3.37,.05,iron,1],
     [3.399,.069,under],[3.438,.065,edge],[3.483,.062,iron],[3.686,.125,iron,1],
     [3.742,.181,edge],[3.81,.165,under],...globe,[4.307,.209,under],
     [4.354,.196,edge],[4.427,.115,iron],[4.453,.047,under],[4.52,.067,edge],[4.621,.018,iron]
   ]
   const pos=[],col=[],tri=[],paint=new T.Color()
   function vertex(x,y,z,c){
     pos.push(x,y,z);paint.setHex(c);col.push(paint.r,paint.g,paint.b)
     return pos.length/3-1
   }
   for(let i=0;i<rings.length;i++)for(let j=0;j<8;j++){
     const [y,r,c,flute]=rings[i],a=TAU*j/8,groove=flute&&j%2,R=groove?.873*r:r
     const p=vertex(R*sin(a),y,R*cos(a),groove?under:c),q=j===7?p-7:p+1
     if(i)tri.push(p-8,q-8,p,p,q-8,q)
   }
   const top=vertex(0,4.645,0,iron)
   for(let i=0;i<8;i++)tri.push(top,top-8+i,top-8+(i+1)%8)
   for(let j=0;j<4;j++){
     const x=sin(j*PI/2),z=cos(j*PI/2)
     for(let i=0;i<globe.length;i++){
       const [y,r]=globe[i],R=r+.005,h=i===0?3.802:i===3?4.321:y
       const a=vertex(x*R-z*.013,h,z*R+x*.013,iron)
       vertex(x*R+z*.013,h,z*R-x*.013,edge)
       if(i)tri.push(a-2,a-1,a,a,a-1,a+1)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(tri);g.computeVertexNormals()
   return g
 }
 // The main profile stays intact through the first two levels. The gravel
 // has a compacted lighter crown, discoloured margins and a low outer kerb.
 function rim(k,m,lod,extra,trees){
   const count=lod?360:1080
   let f=[]
   for(let i=0;i<=count;i++)f.push(frame(i*length/count))
   // The relief grid holds this entire edge at 35.11 m. In several
   // bends that used to hide 2 m of the pitched apron and cut the shrubs
   // off at mid-height. Follow the actual water polygon, casting a short
   // perpendicular from each surveyed track station. Keep coping width
   // fixed where the shore recedes around the gatehouses.
   const reaches=new Float32Array(count+1)
   function reach(i){
     if(reaches[i])return reaches[i]
     const [x,z,u,v]=f[i]
     let a=shore[shore.length-1],near=7.89,A=(a[0]-x)*u+(a[1]-z)*v
     for(let n=0;n<shore.length;n++){
       const b=shore[n],B=(b[0]-x)*u+(b[1]-z)*v
       if(A*B<=0&&A!==B){
          const t=A/(A-B)
          const d=(a[1]+t*(b[1]-a[1])-z)*u-(a[0]+t*(b[0]-a[0])-x)*v
          if(d>1.99)near=min(near,d)
       }
       a=b;A=B
     }
     return reaches[i]=max(4.04,near)
   }
   const toe=(i,x)=>x< -3.4?x+4.91-reach(i):x
   const apronSlope=i=>.132/(reach(i)-2.071)
   const apronY=(i,x)=>grade+.07+(x+2.04)*apronSlope(i)
   // The course has no hard boundaries between strides. Share vertices
   // through the worn crown, let the two shoulders wander independently
   // and close the last texture repeat exactly at the first station.
   function crown(pt,ix,sections,j,width){
     const n=sections.length,d=Math.round(length/3.13)*3.13/count
     for(let i=j;i<=j+width;i++){
       const t=(i%count)*(lod?3:1)
       const wash=.076*cos(t*.22)+.038*sin(t*1.43)
       const drift=.091*sin(t*.18)+.046*cos(t*.917)
       for(let s=0;s<n;s++){
         const [x,y,v,h]=sections[s],edge=s===0||s===n-1
         const margin=s===1||s===n-2
         const scatter=sin(t*2.008+s*4.388)
         const dx=edge?0:margin?.063*scatter:drift
         const wear=wash+(margin||edge?.12:.072)*scatter
         const a=pt(offset(f[i],x+dx,grade+y),i*d,v+dx*.55,h*(1+wear))
         if(i>j&&s)ix.push(a-n-1,a-1,a,a-n-1,a,a-n)
       }
     }
   }
   function bands(mat,sections){
     const width=lod?count:270
     for(let j=0;j<count;j+=width)k.phases(function trackStrip(){
       sheet(k,mat,(q,pt,ix)=>{
         if(mat===m.gravel)return crown(pt,ix,sections,j,width)
         const d=length/count,rim=mat===m.bank
         for(let i=j;i<j+width;i++){
           const w=1+.06*cos(i*.35)+.033*sin(i*2.12)
           const uv=rim?0:.465*(i*5%8)
           const tint=rim?w:w*(.941+.114*sin(i*11.381))
           for(let s=1;s<sections.length;s++){
             const [a,y,u,t]=sections[s-1],[b,h,v,g]=sections[s]
             q(offset(f[i],rim?toe(i,a):a,grade+y),offset(f[i+1],rim?toe(i+1,a):a,grade+y),
               offset(f[i+1],rim?toe(i+1,b):b,grade+h),offset(f[i],rim?toe(i,b):b,grade+h),i*d,u+uv,(i+1)*d,v+uv,t*tint,g*tint)
           }
         }
       })
     })
   }
   function strips(){
   bands(m.gravel,lod?[[-1.68,0,0,.8],[1.75,-.02,3.43,.91]]:[[-1.68,-.016,0,.48],[-1.44,-.006,.24,.84],[-.56,0,1.12,1.02],[.85,0,2.53,.95],[1.54,-.012,3.22,.85],[1.73,-.04,3.41,.56]])
   bands(m.bank,lod?[[-5.183,-.273,0,.217],[-4.879,-.062,.284,.422],[-1.64,.08,4.56,.855]]:[[-5.183,-.273,0,.179],[-4.879,-.062,.284,.497],[-2.04,.07,4.2,.887],[-1.658,.08,4.562,1.061],[-1.571,-.032,4.704,.514]])
   // A narrow rubbed bevel catches the light above the dirt-darkened toe.
   if(!lod)bands(m.granite,[[1.68,-.066,0,.291],[1.68,.009,.075,.694],[1.694,.024,.095,1.161],[1.84,.024,.248,.928],[1.86,-1.23,1.53,.56]])
   k.phases(function fence(){
    sheet(k,m.iron,q=>{
     for(let i=0;i<count;i++){
       q(offset(f[i],-1.82,grade+.07),offset(f[i+1],-1.82,grade+.07),offset(f[i+1],-1.82,grade+1.31),offset(f[i],-1.82,grade+1.31),0,0,lod?3:1,1)
     }
    })
   })
   }
   // Finish each independently culled mesh before scheduling the long
   // strips. Entering k.inGroup flushes every material in the outer batch.
   if(lod)return strips()
   // Short, separately culled batches of braces, post collars, rough blocks
   // and direction markers. Only those nearest the camera enter the scene.
   const {T}=k,step=45,r=rng(35812),sets=extra,rail=0x232a2a
   const open=i=>openAt(i,f[i])
   const M=k.frame().elements
   function land([x,y,z]){
     return k.height?.(M[12]+M[0]*x+M[8]*z,M[14]+M[2]*x+M[10]*z)??grade-.12
   }
   // Each brace enters the apron, and each rail dies inside a collar.
   // Share the open-ended profiles and leave out their hidden end caps.
   const brace=new T.CylinderGeometry(1,1,1,4,1,true),bar=new T.CylinderGeometry(1,1,1,5,1,true),lamp=pathLamp(T)
   const up=new T.Vector3(0,1,0),axis=new T.Vector3(),at=new T.Vector3(),size=new T.Vector3(),rot=new T.Quaternion(),pose=new T.Matrix4()
   function member(g,a,b,r){
     at.fromArray(a);axis.fromArray(b).sub(at)
     at.addScaledVector(axis,.5);size.set(r,axis.length(),r)
     k.add(g,rail,pose.compose(at,rot.setFromUnitVectors(up,axis.normalize()),size))
   }
   // Prepare the wet rock faces in a separate slice. The next slice
   // still submits all three materials to one culled section, preserving
   // the original draw order, section boundaries and attachment points.
   let stones,vergeGeometry
   for(let j=0;j<count;j+=step)k.phases(function bankStones(){
     stones=sheetGeometry(T,(q,pt,index)=>{
       for(let i=j;i<j+step;i++)for(let a=0;a<3;a++){
         if(landing(f[i]))continue
         const t=frame(length/count*(i+r())),x=-2.531-r()*(reach(i)-2.786),y=apronY(i,x)
         const w=.126+r()*.251,d=.157+r()*.336,h=.011+r()*.032
         const p=(u,v,b)=>offset(t,x+u*w,y+b*h+u*w*apronSlope(i),v*d)
         const yaw=r()*TAU,n=5,tone=.661+r()*.469
         const head=[],base=[]
         for(let i=0;i<n;i++){
           const angle=yaw+TAU*(i+r()*.44)/n
           const a=sin(angle),b=cos(angle)
           head.push(p(a*(.49+r()*.32),b*(.51+r()*.283),.091+r()*.86+a*.373))
           base.push(p(a*1.05,b*1.09,-3.1))
         }
         q(head[0],head[1],head[2],head[3],-1,0,-1+w,d,tone)
         index.push(pt(head[0],-1,0,tone),pt(head[3],-1+w*.9,0,tone),pt(head[4],-1+w*.9,d*.86,tone))
         for(let i=0;i<n;i++){
           const l=(i+1)%n
           q(base[i],base[l],head[l],head[i],-1,0,-1+w,h*1.58,.56,tone)
         }
       }
     })
   },function vergeShoots(){
       const rg=rng(11321+j*14)
       vergeGeometry=sheetGeometry(T,(q,pt,index)=>{
         function branch(a,x,y,z,w,h,angle,value,lean=.15){
           const dx=w*cos(angle)*.5,dz=w*sin(angle)*.5
           const seed=rg()*3|0,leaf=seed===2&&h>1.3?0:seed
           const H=leaf===2?h*1.144:h
           if(h>1.3){
             const point=(s,t)=>offset(a,x+dx*s-lean*t,y+t*H,z+dz*s+.1*t)
             q(point(-1,0),point(1,0),point(1,1),point(-1,1),(leaf+.009)/3,.008,(leaf+.991)/3,.492,value*.62,value*1.19)
             return
           }
           vergeSpray(k,pt,index,land,a,x,z,dx,dz,H,angle,value,leaf)
         }
         // Creeping growth rooted in the shallow joints on the water side.
         // The folded leaves and actual stems share the verge mesh. Keep
         // seeds separate from the trees and the clipped outer planting.
         const rootRng=rng(394763+j*217)
         for(let i=j;i<j+step;i++){
           const a=f[i],cover=sin(i*.34)+.741*cos(i*1.652)+.611*sin(i*.154)
           if(landing(a)||cover<-.232)continue
           const wet=reach(i),edge=wet-2.698
           const u=-2.576-edge*rootRng(),d=1.89*rootRng()+.18
           const phase=rootRng()*TAU,h=.294+.233*rootRng()+.132*cover
           const n=k.eco?2:cover>.734?5:3
           function point(X,Y,Z,tu,tv,light){
             return pt(offset(a,X,Y,Z),tu,.008+.484*tv,.556*light)
           }
           // The two fans lean independently around the open mouth of a
           // stone joint. Match the root height to the sloping apron.
           for(let j=0;j<2;j++){
             const t=phase+j*1.872,w=(.68+.345*rootRng())*h
             const leaf=cover>.271?0:1
             const nX=.34*cos(t),nZ=.421*sin(t)
             const q=(s,v)=>{
                const X=u+w*(cos(t)*s+v*nZ),Z=d+w*(sin(t)*s-v*nX)
                const y=apronY(i,X)-.052+v*h*(s===0?1.114:.789+.081*cos(t+s))
                return point(X,y,Z,(leaf+.5+.481*s)/3,v,.49+.631*v)
             }
             const a0=q(-1,0),a1=q(0,0),a2=q(1,0),b0=q(-1,1),b1=q(0,1),b2=q(1,1)
             index.push(a0,a1,b1,a0,b1,b0,a1,a2,b2,a1,b2,b1)
           }
           if(!window.CityBotanical?.shoot)continue
           for(let k1=0;k1<n;k1++){
             const t=phase+2.399*k1,l=h*(.39+.493*rootRng()),dx=l*cos(t),dz=l*sin(t)
             const X=u+dx*.517,Z=d+dz*.593
             const H=h*(.853+.49*rootRng())
             window.CityBotanical.shoot(index,point,X,apronY(i,X)-.061,Z,dx,H,dz,t,1.136,k.eco)
           }
         }
         for(let i=j;i<j+step;i++){
           const a=f[i],b=f[i+1]
           if(open(i))continue
           const y=land(offset(a,2.12,0)),Y=land(offset(b,2.12,0))
           q(offset(a,2.12,y-.045),offset(b,2.12,Y-.045),offset(b,2.12,Y+.59),offset(a,2.12,y+.59),0,.517,1,.998,.33,.96)
           if(k.eco&&i%3===2)continue
           const lush=lushAt(i)
           if(lush>-.84)for(let l=0;l<(lush>.85?6:3);l++){
             const d=.22+rg()*1.92,H=.4+rg()*.39+.173*lush,W=H*(1.37+rg()*.68)
             const x=2.64+rg()*.38
             branch(a,x,y+(Y-y)*d/2.36-.144,d,W,H,1.07+rg()*1.01,.96+rg()*.41)
             if(!k.eco)branch(a,x-.12,y+(Y-y)*d/2.36-.12,d,W*.82,H,.05+rg()*.64,1.07+rg()*.48)
           }
           // Keep trunk centres within the 3.53 m street-tree exclusion.
           if(i%8!==3||i%15===2||lush<-.82)continue
           const x=3.14+.176*rg(),bottom=land(offset(a,x,0))-.061
           const p=(x,h,z)=>offset(a,x,bottom+h,z)
           if(trees){
             // Retain the original random stream of the lower verge.
             rg();rg();rg();rg()
             continue
           }
           const h=5.42+2.51*rg()
           const base=p(x-.18,2.596,.21)
           k.rod(...p(x,-.11,.12),...base,.224,0x4b4133,7)
           for(let t=0;t<5;t++){
             const angle=t*2.4,dx=x+cos(angle)*3.5-1.66,dz=sin(angle)*3.31
             const crown=h+.91*rg()+.62*sin(angle*2)
             const joint=p(.68*x+.32*dx,3.924,dz*.41)
             k.rod(...base,...joint,.096,0x554737,5)
             k.rod(...joint,...p(dx,crown,dz),.058,0x4b3f30,4)
             for(let n=0;n<(k.eco?3:6);n++){
               const b=n*1.41+angle
               branch(a,dx+.62*cos(b),bottom+crown-1.49+rg()*.72,dz+.78*sin(b),4.21+rg()*1.25,3+1.11*rg(),b,.67+rg()*.33,.69*cos(b))
             }
           }
         }
       })
   },function bankSection(){
     const g=k.inGroup('Reservoir · bank '+j,()=>{
       if(vergeGeometry)k.add(vergeGeometry,m.verge)
       if(stones)k.add(stones,m.bank)
       stones=vergeGeometry=null
       for(let i=j;i<j+step;i++){
         const a=f[i],p=(x,y)=>offset(a,x,grade+y),b=f[i+1]
         const yaw=atan2(-a[3],a[2])
         k.box(...p(-1.82,.642),.049,1.154,.058,rail,yaw)
         k.box(...p(-1.82,1.153),.084,.068,.078,rail,yaw)
         const A=p(-1.82,1.148)
         if(!landing(a))member(brace,A,p(-2.62,-.021),.014)
         member(bar,A,offset(b,-1.82,grade+1.148),.017)
         if(i%15===2&&!landing(a))k.add(lamp,k.pigments,pose.makeRotationY(yaw).setPosition(...p(2.28,0)))
       }
     })
     const c=f[j+step/2|0],p=new T.Vector3(c[0],grade,c[1]).applyMatrix4(k.frame())
     sets.push([g,p]);g.visible=true
     if(trees&&j%(step*2)===0){
       // Two successive verge sections share one planting group. The
       // extra distance covers each half-section, the verge offset and
       // the complete branch-to-profile transition on the nearest side.
       const roots=[]
       for(let i=j;i<j+step*2;i++)if(trees.rows.has(i))roots.push(trees.rows.get(i))
       if(roots.length){
         const grove=k.inGroup('Shuman track · section '+j,()=>{
           k.world.motion.t.planted(roots,{name:'Shuman track',air:trees.air,
             pathClearY:grade+2.39,templates:trees.templates,leanTo:trees.leanTo})
         })
         const centre=f[j+step],pt=new T.Vector3(centre[0],grade,centre[1]).applyMatrix4(k.frame())
         sets.push([grove,pt,k.eco?206:232])
       }
     }
   })
   k.phases(function trackVisibility(){bindTrack(k,sets)})
   strips()
   for(let start=0;start<547;start+=140)k.phases(function waterside(){
    sheet(k,m.shrubs,q=>{
     for(let i=start;i<min(start+140,547);i++){
       let t=r()*length
       for(let j=0;j<1+r()*5;j++){
         const station=t+r()*4.2,c=frame(station),i=Math.round(station*count/length)%count
         const x=-2.547-r()*min(2.06,reach(i)-2.819),h=.162+r()**2*.669,y=apronY(i,x)-.048
         const w=h*(.62+r()*.64)
         if(landing(c))continue
         for(let sign of [-1,1]){
           const tufts=h<.436||sin(t*.536+h*3.64+sign)>.46
           const u=tufts?.5:0,W=w*(tufts?.72:.89),lean=.317*sin(c[0]*2.811+sign),tilt=.152*sin(c[1]*2.161-sign)
           const p=(a,b)=>{
             const dx=sign*a*W*(.389+.207*b)-lean*b*W
             return offset(c,x+dx,y+dx*apronSlope(i)+h*b*(1+tilt*a),(a*(.731+.271*b)+tilt*b)*W)
           }
           q(p(-1,0),p(1,0),p(1,1),p(-1,1),u+.009,.007,u+.491,.993,.413,.88+r()*.37)
         }
       }
     }
    })
   })
 }
 // Cylindrical strips projected from city building bounds by distance.
 // The reflected view shifts with the runner without an extra camera pass.
 const skyline=[[-497,26,62,104],[615,105,63,126],[-303,2703,76,462],[36,2703,48,418],[436,125,25,67],[488,-878,33,148],[597,-220,49,93],[627,175,38,95],[618,2786,28,405],[656,2795,76,406],[-506,-69,56,72],[-483,205,28,73],[492,-705,60,117],[804,262,53,113],[-550,-449,26,93],[539,174,25,74],[998,257,36,133],[440,-69,33,56],[532,508,41,90],[-490,253,43,67],[-695,-134,30,83],[-481,90,30,56],[1061,172,31,123],[436,242,22,57],[-772,-133,63,87],[-97,2703,60,298],[446,329,40,61],[-691,-381,33,86],[754,282,21,87],[-687,20,43,74],[534,-34,29,57],[-768,-53,54,82],[468,421,32,67],[-300,2624,63,280],[-514,363,28,66],[439,-236,25,52],[-475,-351,17,61],[-482,345,47,61],[1084,-133,48,112],[529,202,36,57],[436,451,32,63],[-485,-114,30,50],[671,121,43,68],[161,3034,52,303],[-493,-228,44,54],[535,41,32,53],[444,-148,39,46],[681,-70,32,67],[437,257,24,49],[443,359,38,55],[-485,-153,31,49],[-583,2068,62,206],[1003,39,29,95],[-485,-38,34,46],[-674,-307,49,70],[435,-283,23,49],[-1032,1768,34,191],[-488,173,44,48],[1148,-138,30,107],[-497,760,62,84],[-760,-213,43,73],[621,-624,62,81],[585,361,24,63],[676,43,37,62],[800,431,32,83],[437,-206,38,44],[509,365,27,57],[989,530,40,102],[-1101,-711,25,118],[590,170,31,55],[686,97,20,62],[-484,-292,49,50],[1064,360,35,99],[828,344,67,79],[-750,5,14,66],[455,280,50,47],[-760,936,35,106],[678,-624,52,81],[987,430,53,94],[672,-357,42,66],[1189,-156,41,104],[-688,-466,48,72],[581,9,20,50],[-698,-53,44,60],[603,1190,46,114],[538,265,46,51],[642,2485,20,217],[-757,-629,85,83],[512,10,36,43],[1278,-146,27,108],[442,185,52,40],[599,250,40,54],[1222,-128,34,102],[595,201,36,52],[590,281,32,54],[1061,-297,45,91],[-481,283,28,46],[-941,243,34,80],[1440,247,28,120],[436,-352,25,46],[681,-151,31,57],[1139,-466,70,100],[499,247,28,45],[950,2623,85,225],[584,421,27,58],[952,3033,85,254],[-966,269,37,80],[1077,1828,65,169],[-753,36,34,60],[519,437,66,54],[-654,-225,29,55],[-490,1336,56,113],[1064,265,52,87],[1102,-56,85,87],[639,249,24,54],[-585,45,31,46],[-543,2584,85,207],[469,166,26,39],[-487,528,42,56],[-109,2795,41,218],[-490,-354,21,47],[676,90,38,53],[617,421,24,58],[471,364,18,46],[1155,-387,31,94],[777,-213,71,62],[-90,2875,67,220],[-483,-388,31,47],[1215,1105,37,124],[-492,-201,46,40],[-684,106,50,52],[437,-309,32,40],[-1182,-702,44,102],[1279,506,25,102],[-792,1909,83,152],[1115,-374,34,86],[-974,2057,32,166],[1097,24,82,80],[433,748,23,63],[-696,-213,41,53],[-79,2786,38,202],[-490,-448,40,48],[590,858,28,75],[193,3352,85,241],[762,170,40,56],[979,333,57,74],[501,2623,84,191],[1203,-56,59,86],[-514,-390,29,46],[527,90,40,38],[-313,2969,35,212],[535,345,48,45],[-561,363,32,47],[-485,614,34,55],[590,-449,32,52],[-647,419,25,54],[676,-118,39,48],[1065,-377,42,79],[445,-38,40,31],[-527,-449,30,48],[544,-150,22,39],[680,10,34,47],[-761,-292,45,56],[1196,-380,40,86],[528,121,39,37],[-576,-115,32,40],[290,2705,67,185],[1215,663,33,94],[1429,997,48,118],[644,2705,53,188],[-490,687,48,57],[1078,-214,65,74],[506,285,28,39],[-372,3113,68,210],[835,418,21,62],[-971,2372,30,170],[438,844,28,63],[-102,3193,85,211],[495,-70,22,33],[503,-392,15,42],[-597,363,31,46],[450,933,31,68],[-929,41,22,61],[-968,-292,41,66],[-530,419,22,44],[-489,422,38,42],[767,-279,41,53],[444,-449,39,41],[449,2808,46,184],[675,-229,39,46],[757,-357,34,54],[-577,419,28,46],[675,177,48,45],[444,-388,38,38],[524,-69,19,34],[938,3336,32,222],[438,-118,32,29],[1276,851,36,98],[446,505,44,43],[500,-38,25,32],[-484,2463,39,160],[761,-118,39,49],[-627,360,29,46],[-342,2875,59,184],[598,437,56,47],[767,90,44,49],[-483,2718,31,175],[663,208,18,44],[761,-149,39,49],[-489,453,38,42],[480,-391,25,39],[-579,-445,33,46],[-963,-372,56,65],[-14,3352,85,211],[1062,1329,42,107],[1215,2794,50,191],[-561,760,54,59],[1448,170,28,91],[1445,-39,31,90],[996,763,28,78],[-820,25,54,51],[1080,2147,68,149],[-1100,266,48,70],[761,-67,40,47],[-518,-540,61,46],[30,2954,59,181],[376,2848,21,176],[-552,1574,31,102],[676,249,38,44],[362,2859,48,176],[444,-482,36,40],[680,928,28,70],[433,427,18,37],[1064,98,38,65],[687,452,28,50],[764,453,41,54],[846,3098,34,195],[-226,2794,54,170],[-500,1590,67,101],[610,363,29,43],[-490,583,40,46],[440,539,28,42],[-1039,1983,55,135],[510,-69,26,31],[-972,1909,38,129],[-1482,1670,65,134],[681,282,31,44],[986,-464,54,65],[1218,245,24,74],[-631,-446,25,46],[1060,333,35,66],[-800,364,25,52],[436,917,21,60],[-567,1495,60,94],[678,360,35,45],[-545,2385,61,143],[753,4,22,44],[782,-388,31,51],[678,329,35,44],[-854,2545,50,156],[585,-36,24,34],[1215,347,42,73],[761,34,45,44],[998,-298,41,60],[541,767,18,54],[635,285,42,40],[-971,2479,27,153],[-601,420,18,42],[915,437,62,58],[522,2874,62,167],[-1191,-464,63,73],[492,-449,27,38],[-340,3272,85,187],[-898,28,40,51],[-499,2795,62,161],[996,1074,31,83],[527,-446,26,39],[-635,-390,28,42],[489,-611,44,44],[-397,2954,69,167],[608,3590,65,204],[687,418,24,45],[684,-388,30,44],[759,121,35,43],[520,2795,62,159],[621,-391,29,41],[1273,-65,25,71],[-1471,1753,63,127],[436,620,24,42],[595,905,34,60],[748,361,23,46],[464,2449,59,138],[907,359,38,54],[594,582,36,46],[651,-391,29,42],[855,-149,25,48],[635,3509,85,197],[754,201,32,43],[-594,88,23,33],[-502,90,20,28],[-758,106,48,42],[-1236,-117,41,68],[-625,-562,61,46],[-540,2239,30,126],[441,2559,35,142],[470,247,28,29],[452,3192,62,176],[-13,3431,85,187],[274,3097,43,169],[19,3113,85,169],[922,3112,60,176],[1272,602,33,76],[248,3046,30,165],[455,91,50,25],[806,3510,85,194],[585,-118,26,32],[-673,363,23,41],[-970,26,37,52],[-1037,1671,38,105],[437,110,22,24],[1297,934,49,85],[749,2527,24,140],[989,1239,30,84],[-608,2225,85,122],[-102,2952,65,156],[848,87,28,45],[449,659,39,42],[-692,-623,62,49],[685,663,29,50],[546,-449,22,37],[805,3192,85,172],[785,2703,49,147],[-595,420,17,38],[-482,129,23,26],[780,418,20,46],[652,-446,29,41],[1218,-213,45,64],[-281,3511,74,182],[1063,746,30,67],[-772,363,29,44],[512,3032,68,157],[749,506,22,46],[-1216,-391,29,65],[-937,417,21,52],[632,3113,69,161],[752,1654,20,92],[474,-38,28,24],[506,661,39,42],[-767,-372,53,43],[-512,3352,78,171],[51,3669,60,185],[442,-561,34,36],[-1180,-273,32,61],[1104,2874,84,155],[-787,2627,76,138],[654,419,23,39],[758,249,36,40],[762,1000,42,63],[749,420,24,43],[748,535,23,46],[635,419,23,38],[492,3429,44,173],[804,171,30,41],[18,3272,85,163],[763,-446,36,44],[-536,778,21,47],[446,694,39,41],[-1047,-205,44,53],[1058,771,21,65],[504,205,13,27],[-965,106,53,48],[-534,-115,29,27],[180,3192,85,158],[-1393,-1009,38,85],[-699,-552,43,44],[851,-469,40,48],[-771,5,27,38],[-768,419,25,43],[-906,-134,76,45],[-518,-708,60,43]]
 function ripple(k,b){
   const {T}=k,r=rng(613)
   const spectrum=k.world?.water?.rippleTexture,lighting=k.world?.water?.parkLight
   // About 24,000 window and wall marks, concentrated in the first
   // entries. Paint the same deterministic panorama in small slices.
   const atlas=k.tex(2048,384,(c,w,h)=>{
     for(let i=0;i<skyline.length;){
       const start=i,end=min(skyline.length,i+(i<64?16:i<176?28:53))
       i=end
       k.phases(function reflectedBlocks(){
         for(let j=start;j<end;j++){
           const [x,z,d,y]=skyline[j]
           const dist=hypot(x,z),X=(.5+atan2(x,z)/TAU)*w,W=max(1,d/dist*w/TAU),base=dist<755?384:dist<1490?256:128
           const H=min(125,y/(base===384?555:base===256?1070:2710)*350)
           for(let px of [X,X-w,X+w]){
             if(px+W<0||px-W>w)continue
             c.fillStyle=['#766d67','#918579','#626465','#a3a1a1','#8796a1'][r()*5|0]
             c.fillRect(px-W/2,base-H,W,H);c.fillStyle='#3b383b59';c.fillRect(px-W/2,base-H,W*.29,H)
             for(let y=base-H+2;y<base;y+=3)for(let x=px-W/2+1;x<px+W/2;x+=2){c.fillStyle=r()<.3?'#dcdace54':'#3232377a';c.fillRect(x,y,1,2)}
           }
         }
       })
     }
     for(let start=0;start<1700;start+=425)k.phases(function reflectedTrees(){
       for(let j=start;j<start+425;j++){
         c.fillStyle=['#333d24','#4e5d3f','#364021','#415031','#657040'][r()*5|0]
         c.beginPath();c.ellipse(r()*w,384-r()*7,r()*21+4,r()*9+4,0,0,TAU);c.fill()
       }
     })
   },true)
   atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;atlas.wrapS=T.RepeatWrapping;atlas.wrapT=T.ClampToEdgeWrapping
   const m=new T.ShaderMaterial({side:T.DoubleSide,fog:true,
     defines:spectrum?{PARK_WIND:1}:{},
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),library:{value:atlas},
       windMap:{value:spectrum},...lighting?.uniforms,
       axis:{value:new T.Vector2(cos(b.ry),sin(b.ry))},clock:k.time||{value:0},
       lens:{value:new T.Vector4()},level:{value:lake}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       #include <fog_pars_vertex>
       varying vec2 p;
       varying vec3 eye;
       uniform vec2 axis;
       void main(){
         p=uv;
         vec3 D=position-cameraPosition;
         eye=vec3(D.x*axis.x-D.z*axis.y,D.y,D.x*axis.y+D.z*axis.x);
         vec4 mvPosition=modelViewMatrix*vec4(position,1.);
         mvPosition.xyz*=1.-clamp(.28/max(abs(D.y),2.),.004,.042);
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       #include <fog_pars_fragment>
       varying vec2 p;
       varying vec3 eye;
       uniform float clock,level;
       ${lighting?.glsl||`
         #define parkWave clock
         const vec3 parkSky=vec3(1.),parkSolar=vec3(-.263,.785,.559),parkSun=vec3(1.,.86,.67);
         const float parkPower=4.78,parkWind=1.,parkFall=0.;
         vec3 parkDrop(vec3 v,vec2 r){return vec3(0.);}
       `}
       uniform vec4 lens;
       uniform sampler2D library,windMap;
       uniform vec2 axis;
       float hash(vec2 P){
         vec3 q=fract(P.xyx*vec3(.123,.221,.346));
         q+=dot(q,q.yzx+16.21);return fract((q.x+q.y)*q.z);
       }
       float noise(vec2 P){
         vec2 i=floor(P),s=fract(P);s=s*s*(3.-2.*s);
         return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),s.x),s.y);
       }
       vec3 layer(vec3 rgb,vec3 dir,float radius,float row){
         float horizontal=max(.0001,length(dir.xz));
         vec2 v=dir.xz/horizontal;
         float h=dot(p,v),t=-h+sqrt(max(0.,h*h+radius*radius-dot(p,p)));
         float y=max(0.,dir.y)*t/horizontal;
         vec2 f=p+t*v;
         vec4 block=texture2D(library,vec2(.5+atan(f.x,f.y)*.159154943,(row+clamp(y*2.734/radius,.016,.98))/3.));
         if(t>0.){
           float green=smoothstep(.006,.038,block.g-max(block.r,block.b));
           vec3 season=mix(vec3(1.),vec3(1.88,.827,.479),parkFall*green);
           rgb=mix(rgb,(block.rgb+.036)*parkSky*season,block.a*(1.-smoothstep(2100.,5700.,t)));
         }
         return rgb;
       }
       void main(){
         #include <logdepthbuf_fragment>
         #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
           if(vIsPerspective>0.5 && lens.x>0.){
             vec3 ray=vec3((gl_FragCoord.xy*lens.xy-1.)*lens.zw,-1.);
             float dy=level-cameraPosition.y;
             float viewZ=dy/dot(ray,viewMatrix[1].xyz);
             viewZ*=1.-clamp(.28/max(abs(dy),2.),.004,.042);
             if(viewZ>0.)gl_FragDepthEXT=log2(1.+viewZ)*logDepthBufFC*.5;
           }
         #endif
         float t=parkWave;
         vec2 q=vec2(p.x+.19*p.y,p.y-.19*p.x);
         // The long north-to-south fetch gives this water broader,
         // windier reaches than the tree-sheltered coves. The shared
         // spectrum is mip-filtered in the distance between the ducks.
         #ifdef PARK_WIND
           vec4 fetch=texture2D(windMap,q*vec2(.0049,.0087)+t*vec2(.0007,.003))-.5;
           vec4 roll=texture2D(windMap,q.yx*vec2(.068,.031)+fetch.ba*.031+t*vec2(.056,.009),-.44)-.5;
           vec4 sweep=texture2D(windMap,q*vec2(.294,.453)-roll.ba*.042+t*vec2(-.066,.133),-.57)-.5;
           vec4 crest=texture2D(windMap,q.yx*vec2(1.021,.391)+roll.bg*.073+t*vec2(.209,-.031),-.21)-.5;
           float a=roll.g,b=sweep.r,c=crest.a,m=clamp(.48+1.05*fetch.b+.53*roll.b,0.,1.);
           float intensity=(.52+.795*m)*(1.-.59*smoothstep(14.,116.,length(eye)));
           vec2 slope=(roll.gr*.051+sweep.rg*.072+crest.gr*.057+.023*fetch.rg)*intensity;
           float rim=clamp(.67*roll.a+.818*sweep.a+.82*crest.a,-.71,.71);
         #else
           float a=noise(q*vec2(1.2,4.)+vec2(t*.86,t*.25))-.5;
           float b=noise(q.yx*vec2(2.4,1.73)+vec2(-.53*t,.24*t))-.5;
           float c=noise(q*vec2(5.2,11.7)-vec2(-.71*t,.68*t))-.5;
           float m=noise(p*.039+t*.013);
           float intensity=(.22+m*.44)*(1.-.74*smoothstep(8.,84.,length(eye)));
           float rim=.52*a+.67*b+.67*c;
           vec2 slope=vec2((a+c*.49)*.073,(b+c*.44)*.095)*intensity;
         #endif
         vec3 impact=parkDrop(eye,axis);
         slope=slope*parkWind-impact.xy*.131;
         vec3 N=normalize(vec3(slope.x,1.,slope.y));
         vec3 I=normalize(eye),D=reflect(I,N);
         vec3 sky=mix(vec3(.284,.334,.402),vec3(.091,.174,.321),smoothstep(.015,.47,D.y));
         vec3 worldRay=vec3(D.x*axis.x+D.z*axis.y,D.y,D.z*axis.x-D.x*axis.y);
         #ifdef NY_SKY_AVAILABLE
           sky=nySky(worldRay,sky,3.19+1.78*intensity);
         #else
           sky*=parkSky;
         #endif
         sky=layer(layer(layer(sky,D,2710.,2.),D,1070.,1.),D,555.,0.);
         float F=.048+.563*pow(clamp(1.+dot(I,N),0.,1.),5.21);
         // The exposed fetch carries diffuse sky light between the
         // reflected wooded banks. Keep the wind and sun highlights.
         vec3 waterLight=vec3(.022,.079,.113)*(.8+.39*m);
         vec3 col=mix(parkSky*waterLight,sky,F);
         col+=parkSky*vec3(.008,.027,.051)*smoothstep(.043,.651,F);
         float feather=min(.21,.47*fwidth(rim));
         col*=1.+clamp((.39*rim+.17*b-.18*a)*intensity,-.33,.35);
         col+=parkSky*vec3(.112,.126,.149)*(smoothstep(.298-feather,.54+feather,rim)*intensity+impact.z);
         col+=parkSun*parkPower*pow(max(dot(worldRay,parkSolar),0.),490.)*.149;
         float radius=length(p-vec2(131.,43.));
         col=mix(col,parkSky*vec3(.74,.85,.82),(.45+a*.37+.11*cos(radius*3.8-t*4.3))*(1.-smoothstep(3.,12.,radius)));
         gl_FragColor=vec4(col,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
         // Encode the change in the vertical component of the reflected
         // ray in HDR alpha only. Ordinary and low-resource renders keep
         // the analytical skyline, including the fountain footprint.
         ${k.lens?.target&&!new URLSearchParams(location.search).has('dryMirror')?
          'if(radius>11.)gl_FragColor.a=4.+clamp((D.y+I.y)*36.,-1.9,1.9);':''}
       }`
   })
   m.onBeforeRender=(renderer,scene,camera)=>{
     const {width,height}=renderer.domElement,p=camera.projectionMatrixInverse.elements
     m.uniforms.lens.value.set(2/width,2/height,p[0],p[5])
   }
   k.skyProbe?.(m)
   m.userData.noShadow=true
   return m
 }
 function water(k,b,lod){
   const {T}=k
   const mat=k.shared.reservoirWater||ripple(k,b)
   // A cancelled district must never leave a half-painted shared map.
   if(!k.shared.reservoirWater)k.phases(function panoramaReady(){
     mat.uniforms.library.value.needsUpdate=true
     k.shared.reservoirWater=mat
   })
   k.phases(function pool(){
   const faces=T.ShapeUtils.triangulateShape(shore.map(([x,z])=>new T.Vector2(x,z)),[])
   sheet(k,mat,(q,pt,I)=>{
     for(let [x,z] of shore)pt([x,lake,z],x,z)
     for(let f of faces)I.push(...f)
   })
   },function waterJets(){
   // Five partly transparent sprays. The central plume reaches sixty feet.
   const jet=k.shared.reservoirMist||=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.68,
     map:k.tex(160,320,(c,w,h)=>{
       const r=rng(39117)
       for(let i=0;i<3500;i++){
         const H=h*(.2+.79*sqrt(r())),W=(r()-.5)*(.75+r()*.25)*w
         const t=r()
         const x=w*.5+W*t,y=h-4*H*(t-t*t)
         c.fillStyle=t<.44?'#e3f4ffa3':'#eaf3ff51';c.fillRect(x,y,1+r()*3,3+r()*10)
       }
     })})
   // A slight crosswind carries the atomized top of each jet. Break up
   // the spray in time without CPU particles or a second water pass.
   jet.userData.noShadow=true
   jet.onBeforeCompile=shader=>{
     shader.uniforms.rcTime=k.time||{value:0}
     shader.uniforms.rcSky=k.daylight?.uniforms.nySkyLight||{value:new T.Color(1,1,1)}
     shader.vertexShader='uniform float rcTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float apex=smoothstep(35.01,53.25,position.y);
       transformed.x+=apex*(.51+.38*sin(rcTime*.97));
       transformed.z+=apex*(.24+.33*cos(rcTime*1.38));
     `)
     shader.fragmentShader='uniform float rcTime; uniform vec3 rcSky;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       diffuseColor.rgb*=rcSky;
       float phase=vMapUv.y*21.+vMapUv.x*5.-rcTime*6.;
       diffuseColor.a*=.79+.16*sin(phase)+.12*sin(phase*2.6);
     `)
   }
   sheet(k,jet,q=>{
     for(let i=0;i<5;i++){
       const a=i*PI/2,x=131+(i?cos(a)*3:0),z=43+(i?sin(a)*3:0),h=i?10.1:18.28
       for(let j=0;j<3;j++){
         const x0=cos(j*PI/3)*.28*h,z0=sin(j*PI/3)*.28*h
         q([x-x0,lake,z-z0],[x+x0,lake,z+z0],[x+x0,lake+h,z+z0],[x-x0,lake+h,z-z0])
       }
     }
   })
   })
 }
 function fittings(k){
   const {T}=k,pieces={}
   const film=k.tex(1024,1024,c=>{
     function part(name,x,y,w,h,draw){
       k.phases(function gateLettering(){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         draw(c,w,h);c.restore()
       })
       pieces[name]=[(x+.5)/1024,1-(y+h-.5)/1024,(x+w-.5)/1024,1-(y+.5)/1024]
     }
     part('clock',6,6,384,384,c=>{
       c.translate(192,192)
       for(let [r,color] of [[192,'#373635'],[187,'#b5ac99'],[181,'#3b3a38'],[175,'#243142']]){
         c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
       }
       c.fillStyle='#f1e6d4';c.font='27px Georgia';c.textAlign='center'
       for(let i=0;i<60;i++){
         c.fillRect(-1,-168,i%5?2:5,i%5?5:11)
         if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-123)
         c.rotate(TAU/60)
       }
       c.rotate(-.82);c.fillRect(-4,-97,8,118);c.rotate(1.8);c.fillRect(-3,-140,6,166)
       c.beginPath();c.arc(0,0,10,0,TAU);c.fill()
     })
     part('sign',405,8,480,256,(c,w,h)=>{
       c.fillStyle='#1e3e2b';c.fillRect(0,0,w,h);c.fillStyle='#f9f8ed';c.font='bold 41px Arial'
       c.fillText('Reservoir',21,64);c.font='26px Arial';c.fillText('Running Track',21,103)
       c.fillRect(20,121,440,2);c.font='21px Arial';c.fillText('Please run counterclockwise',20,157)
       c.font='bold 26px Arial';c.fillText('1.58 MILES',21,222)
       c.translate(770,0);c.scale(-1,1);c.beginPath();c.moveTo(451,204);c.lineTo(410,174);c.lineTo(410,194);c.lineTo(321,194);c.lineTo(321,214);c.lineTo(410,214);c.lineTo(410,234);c.fill()
     })
     for(const [id,x,y,w,h,label] of [
       ['title',406,274,590,54,'CENTRAL PARK RESERVOIR'],
       ['date',793,340,192,65,'1864'],['label',406,340,355,44,'SOUTH GATE HOUSE']]){
       part(id,x,y,w,h,(c,w,h)=>{
         c.font='bold '+Math.round(h*.8)+'px Georgia';c.textAlign='center'
         c.fillStyle='#fffbea';c.fillText(label,w/2+1,h*.8+2,w*.96)
         c.fillStyle='#343635';c.fillText(label,w/2,h*.8,w*.96)
       })
     }
     part('onassis',640,420,370,402,(c,w,h)=>{
       c.fillStyle='#1e3232';c.fillRect(0,0,w,h)
       c.lineWidth=6;c.strokeStyle='#b5a586';c.strokeRect(12,12,w-24,h-24)
       c.textAlign='center';c.font='51px Georgia'
       ;['JACQUELINE','KENNEDY','ONASSIS','RESERVOIR'].forEach((s,i)=>{
         c.fillStyle='#0d1f1e';c.fillText(s,188,111+64*i,w-69)
         c.fillStyle='#ecdec1';c.fillText(s,184,109+64*i,w-69)
       })
     })
     for(let n=0;n<3;n++)part('display'+n,10+n*206,424,192,532,(c,w,h)=>{
       const r=rng(n*749+137)
       c.fillStyle=['#186099','#9d5430','#305e69'][n];c.fillRect(0,0,w,h)
       c.fillStyle='#eba749';c.fillRect(0,24,w,9)
       c.fillStyle='#f4eddb';c.textAlign='center';c.font='bold 22px Arial'
       c.fillText(['NYC WATER','1864','THE RESERVOIR'][n],w/2,72,w-26)
       c.fillStyle='#ddedf3';c.fillRect(12,90,168,129)
       c.fillStyle='#64899b';c.fillRect(12,175,168,44)
       if(n===0){
         for(let i=0;i<24;i++){
           c.fillStyle=i%2?'#718286':'#72986b'
           const a=r()*42
           c.fillRect(12+i*7,175-a,7,a)
         }
       }else if(n===1){
         c.fillStyle='#797a71';c.fillRect(29,135,132,52);c.fillRect(77,109,32,37)
         c.fillStyle='#344134';c.fillRect(83,148,21,39)
         for(let i of [45,61,125,141])c.fillRect(i,151,8,23)
       }else{
         c.fillStyle='#4d7755';c.fillRect(12,91,168,128);c.fillStyle='#89b1c1'
         c.beginPath();c.ellipse(90,155,65,42,-.42,0,TAU);c.fill()
       }
       c.fillStyle='#ebe5d3';c.fillRect(13,232,166,269)
       for(let i=0;i<20;i++){
         if(i%7===0){c.fillStyle='#a16b42';c.fillRect(24,241+i*12,57,6)}
         else{c.fillStyle='#737f7d';c.fillRect(24,241+i*12,93+r()*49,4)}
       }
       const g=c.createLinearGradient(0,0,20,h)
       g.addColorStop(0,'#29282066');g.addColorStop(.2,'#b9ccce33')
       g.addColorStop(.4,'#e9ede852');g.addColorStop(.44,'#fff4db19');g.addColorStop(1,'#aaa99655')
       c.fillStyle=g;c.fillRect(0,0,w,h)
     })
   },true)
   film.wrapS=film.wrapT=T.ClampToEdgeWrapping
   const mat=new T.MeshStandardMaterial({map:film,alphaTest:.38})
   for(const id in pieces)pieces[id]=[mat,...pieces[id]]
   k.phases(function gateSignsReady(){
     film.needsUpdate=true
     k.shared.reservoirSigns=pieces
   })
   return pieces
 }
 function houses(k,m,lod){
   const {T,box,rod,group}=k
   const dec=!lod&&(k.shared.reservoirSigns||fittings(k))
   const bronze=0x393a38,trim=0xb6afa4,dark=0x4d4741,stone=m?.granite||0x8f8b86
   function plaque(x,y,z,w,h,[mat,u,v,s,t]){
     sheet(k,mat,q=>q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],u,v,s,t))
   }
   // Shallow segmental arches with recessed transoms, stone voussoirs and
   // a slightly darker inner return. Keep the sills clear of the plinth.
   function opening(x,z,w,H,door,entry,display){
     const r=w*.5,y=door?.18:1.28,rise=door?.304:.129,top=H-rise
     const d=entry?.392:door?.287:.172
     const point=(i,b,zoff)=>{
       const t=1-i/5
       return [x+t*(r+b),top+(1-t*t)*(rise+b),z+zoff]
     }
     const panel=door?0x494641:0x423d38
     box(x,(top+y)*.5,z+.07,w,top-y,.077,panel)
     for(let s of [-1,1]){
       box(x+s*(r+d*.5),(top+y)*.5,z+.14,d,top-y,.17,door?trim:0x9c9a94)
       box(x+s*(r-.021),(top+y)*.5,z+.129,.045,top-y,.054,bronze)
     }
     box(x,y-.079,z+.15,w+d*2+.17,.156,.268,trim)
     if(lod)return
     sheet(k,k.mat(panel),(q,p,I)=>{
       const c=p([x,top,z+.107],.5,0)
       for(let j=0;j<10;j++)I.push(c,p(point(j,0,.107),j/10,1),p(point(j+1,0,.107),(j+1)/10,1))
     })
     sheet(k,k.mat(door?trim:0xa7a099),q=>{
       for(let j=0;j<10;j++){
         q(point(j,0,.256),point(j,d,.256),point(j+1,d,.256),point(j+1,0,.256))
         q(point(j,0,.256),point(j+1,0,.256),point(j+1,0,.069),point(j,0,.069))
         q(point(j,d,.256),point(j,d,.019),point(j+1,d,.019),point(j+1,d,.256))
         if(j%2===0)rod(...point(j,0,.261),...point(j,d,.261),.008,dark,4)
       }
     })
     if(door){
       const high=y+(top-y)*.637
       box(x,(top+y)*.5,z+.126,.058,top-y,.045,bronze)
       for(let y0 of [y+.11,high-.79,high,high+.18,top-.065])box(x,y0,z+.129,w,.076,.042,0x302e2b)
       for(let side of [-1,1]){
         box(x+side*r*.86,(y+top)/2,z+.136,.068,top-y,.049,bronze)
         box(x+side*.087,y+1.02,z+.166,.043,.231,.036,0x97785b)
         for(let d=0;d<3;d++){
           const Y=[y+.76,high-.391,(top+high+.18)*.5][d]
           box(x+side*r*.433,Y,z+.114,r*.614,d===1?.413:.9,.047,d===1?0x333331:0x4c4c49)
           for(let j=0;j<6;j++)box(x+side*(.128+j*r*.135),Y+(d===1?.251:.533),z+.149,.033,.033,.023,0x7c786f)
         }
         for(let i=0;i<15;i++)box(x+side*r*.857,y+.12+(top-y-.21)*i/14,z+.165,.03,.03,.024,0x75766a)
         for(let f of [.23,.46,.69])box(x+side*r*f,top-.56,z+.149,.026,.933,.024,0x383b38)
       }
       for(let i=0;i<5;i++)box(x,top+.087+i*.036,z+.124,.36,.023,.037,0x171917)
       if(display!==undefined){
         box(x+.4,high-.42,z+.154,.288,.317,.024,0xd6d0bb)
         box(x+.4,high-.355,z+.169,.21,.034,.014,0x914d37)
       }
     }else if(display!==undefined){
       plaque(x,(y+top)*.5,z+.119,w-.078,top-y-.082,dec['display'+display])
       for(let y0 of [y+.076,top-.075])box(x,y0,z+.142,w,.055,.059,0x493a2b)
     }else{
       box(x,(y+top)*.5,z+.124,w-.082,top-y-.113,.023,0x7e827e)
       for(let j=1;j<6;j++)box(x-r+j*w/6,(top+y)*.5,z+.153,.024,top-y,.027,bronze)
       for(let j=1;j<4;j++)box(x,y+(top-y)*j/4,z+.148,w,.032,.034,bronze)
     }
   }
   // The broad hip is visible from across the water and from flight.
   function hip(w,d,h,H){
     const x=w/2+.08,z=d/2+.08,y=h+.163,s=max(.17,(w-d)*.47)
     const a=[-x,y,z],b=[x,y,z],c=[x,y,-z],e=[-x,y,-z],u=[-s,y+H,0],v=[s,y+H,0]
     sheet(k,k.mat(0x626863,.81),q=>{
       q(a,b,v,u);q(b,c,v,v);q(c,e,u,v);q(e,a,u,u)
     })
     if(lod)return
     for(let [P,Q] of [[a,u],[b,v],[c,v],[e,u],[u,v]])rod(...P,...Q,.044,0x555951,5)
     for(let t of [-1,1]){
       const n=ceil(w/.66)
       for(let i=1;i<n;i++){
         const r=(i*2/n-1)*x,f=min(1,(x-abs(r))/(x-s))
         rod(r,y+.016,t*z,r,y+H*f+.016,t*z*(1-f),.018,0x575d5b,4)
       }
       const m=ceil(d/.63)
       for(let i=1;i<m;i++){
         const r=(i*2/m-1)*z,f=1-abs(r)/z
         rod(t*x,y+.016,r,t*(x-f*(x-s)),y+H*f+.016,r,.018,0x575d5b,4)
       }
     }
   }
   // Project only the exposed wall. Individually pitched faces and narrow
   // ledges catch grazing light, keeping the deep reveal clear of insets.
   function pitch(x,z,w,h,n,seed){
     const rand=rng(seed),H=(h-1.156)/n
     sheet(k,m.pitched,q=>{
       for(let j=0;j<n;j++){
         let cursor=x-w*.5,top=x+w*.5,y=.81+H*j,Y=y+H-.02
         const u=rand()*3,v=rand()*4
         for(let t=0;cursor<top-.05;t++){
           let right=min(top,cursor+(t===0?.34:1.02)+rand()*.941)
           if(top-right<.26)right=top
           const a=cursor+.009,b=right-.009,s=b-a,f=z+.027+rand()*.028,tone=.88+rand()*.29
           q([a,y,f],[b,y,f+.004],[b,Y,f],[a,Y,f-.009],u,v,u+s,v+H,tone*.95,tone)
           q([a,Y,f-.009],[b,Y,f],[b,Y,z-.005],[a,Y,z-.005],u,v,u+s,v+.06,tone,tone*.53)
           q([b,y,f+.004],[b,y,z-.005],[b,Y,z-.005],[b,Y,f],u,v,u+.07,v+H,tone*.72,tone*.77)
           cursor=right
         }
       }
     })
   }
   function drum(x,z,h){
     for(let [y,r,d,col] of [[h+.02,.78,.39,0x8b8782],[h+.32,.69,.24,trim],[h+.81,.469,.85,0x272625],[h+1.34,.64,.17,0x898780],[h+1.46,.7,.09,trim],[h+1.54,.48,.076,dark]])
       rod(x,y-d*.5,z,x,y+d*.5,z,r,col,8)
     for(let i=0;i<8;i++)box(x+cos(i*PI/4)*.47,h+.846,z+sin(i*PI/4)*.47,.18,.89,.18,0xaaa698)
   }
   function gate(x,z,yaw,w,d,h,kind){
     group(x,grade,z,yaw,()=>{
       const front=d*.5,r=w*.5
       function base(x,z,w,d,h){
         box(x,(h-.68)*.5,z,w,h+.68,d,stone)
         box(x,h+.04,z,w+.4,.21,d+.4,0xb2b1a9)
         box(x,h+.164,z,w-.19,.063,d-.22,0x50575a)
         box(x,.32,z,w+.32,.67,d+.33,stone)
         if(lod===2)return
         box(x,h-.152,z,w+.31,.125,d+.32,dark)
         box(x,h-.27,z,w+.23,.142,d+.24,trim)
         box(x,.72,z,w+.39,.116,d+.37,trim)
       }
       base(0,0,w,d,h)
       if(kind===1)base(0,-front-4.15,7.46,8.32,h-.54)
       if(kind!==2)hip(w,d,h,kind===0?1.16:1.41)
       if(kind===0){
         // The planimetric cut in the water layer extends beyond the
         // eastern footprint. Carry a low granite plinth back to the lake.
         box(.72,-.194,-.72,27.44,.461,10.888,m?.bank||0x737269)
         box(0,h*.5,front+.122,6.28,h,.362,stone)
         box(0,h-.174,front+.119,6.43,.131,.494,dark)
         box(0,h+.026,front+.129,6.58,.232,.663,trim)
         box(0,h+.195,front+.129,6.26,.131,.609,0xa59f95)
         for(let [y,W,H,D] of [[.566,5.47,.772,.906],[1.277,3.071,.715,.741],[1.857,2.12,.493,.712]])
           box(0,h+y,front-.113,W,H,D,trim)
         rod(0,h+2.246,front-.659,0,h+2.246,front+.452,.835,trim,28)
         if(!lod){
           plaque(0,h+2.246,front+.476,1.585,1.585,dec.clock)
           box(0,h-.686,front+.331,6.22,.691,.086,0xacab9e)
           plaque(0,h-.592,front+.383,3.87,.259,dec.title)
           plaque(0,h-.845,front+.383,2.23,.187,dec.label)
           box(0,4.764,front+.419,1.64,.68,.241,trim)
           plaque(0,4.733,front+.55,.54,.184,dec.date)
           for(let x of [-.884,.884])box(x,4.757,front+.424,.161,.642,.167,0xb4b0a6)
           for(let i=0;i<10;i++){
             const y=.997+i*.453
             for(let s of [-1,1]){
               const w=i===9?1.943:1.399+((i+1)%2)*.214
               box(s*(3.133-w*.5),y,front+.318,w,.427,.202,stone)
             }
           }
           // Incised scallop below the clock, with separate coping shadows.
           for(let i=0;i<16;i++){
             const p=j=>[1.403*(j/8-1),h+.728+.334*(j/8-1)**2,front+.356]
             rod(...p(i),...p(i+1),.025,0x8a867a,5)
           }
           for(let [y,w] of [[.967,5.624],[1.617,3.245]])box(0,h+y,front-.125,w,.092,.997,0xbbb8aa)
           for(let s of [-1,1]){
             for(let i of [.357,1.109])rod(s*i,h+1.64,front-.123,s*i,h+1.817,front-.124,.043,0x736850,7)
             for(let i=0;i<5;i++)box(s*(3.18+.571+i*1.54),h-.478,front+.09,.153,.204,.246,0x757369)
           }
         }
       }
       if(lod===2)return
       if(kind!==2){
         if(!lod)for(let s of [-1,1])pitch(s*(r+3.13)*.5,front,r-3.131,h,11,328+(s+1)*41)
         for(let s of [-1,1])for(let t of [-1,1]){
           box(s*(r-.68),h*.5,t*(front-.68),1.72,h,1.7,stone)
           if(!lod){
             drum(s*(r-.68),t*(front-.68),h)
             for(let j=0;j<11;j++){
               const D=(h-1.146)/11
               box(s*(r-.68),.814+D*(j+.5),t*(front-.68),1.81,D-.023,1.82,stone)
             }
             box(s*(r-.68),h-.082,t*(front-.68),1.92,.201,1.93,trim)
           }
         }
       }
       opening(0,front+(kind===0?.3:0),2.02,4.199,true,true,kind===0?0:undefined)
       for(let s of [-1,1]){
         if(kind!==2)for(const [i,a] of [4.652,7.37].entries())opening(a*s,front,1.08,4.074,false,false,kind===0?(s===-1?i:2-i):undefined)
         group(s*r,0,0,s*PI/2,()=>{
           const count=kind===2?1:2
           for(let j=0;j<count;j++)opening((j-(count-1)/2)*4.36,0,1.04,3.88,false)
         })
       }
       if(kind!==1)group(0,0,0,PI,()=>{
         for(let i=-1;i<=1;i++)opening(i*w*.246,front,i?1:1.63,4.34,!i)
         box(0,.28,front+.88,4.86,.26,2.06,stone)
         box(0,1.58,front+1.82,4.69,.055,.053,bronze)
         for(let i=0;i<13;i++)box(4.66*(i/12-.5),.998,front+1.82,.04,1.17,.04,bronze)
       })
     })
   }
   k.phases(function southHouse(){gate(218.06,407.18,.003,24.48,11.91,6.41,0)},
     function northHouse(){gate(-56.67,-280.17,-2.335,21.76,11.91,5.76,1)},
     function serviceHouse(){gate(-12.33,-309.4,-3.023,11.7,7.22,5.1,2)})
   if(!lod)k.phases(function signs(){
     // Slim enamel plate facing the path. It hangs on the water side of the railing.
     for(let pos of [[235,416],[307,-267],[-280,-243]]){
       const a=arc.reduce((p,q)=>len(pos,p)<len(pos,q)?p:q),[x,z,u,v]=a
       const [X,Y,Z]=offset(a,-1.755,grade)
       group(X,Y,Z,atan2(-v,u)+PI,()=>{
         box(0,.748,0,.489,.528,.031,0x1b2424)
         plaque(0,.748,.019,.475,.517,dec.onassis)
       })
     }
     // Signs read from the path. The arrow points counterclockwise.
     for(let pos of [[338,45],[205,417],[-24,-312],[-340,8],[-244,305],[340,260],[145,-395]]){
       let best=arc.reduce((p,q)=>len(pos,p)<len(pos,q)?p:q)
       const [x,z,u,v]=best,rot=atan2(-v,u)
       const [a,y,c]=offset(best,2.24,grade)
       group(a,y,c,rot,()=>{
         box(0,.872,0,.088,2.341,.087,0x29423a)
         box(0,1.72,0,1.097,.583,.053,0x183325)
         plaque(0,1.72,.029,1.078,.567,dec.sign)
       })
     }
   })
 }
 // Small paving extensions by the entrances and overlooks. Preserve the
 // city approaches, including the narrow strips of asphalt across the turf.
 const plazas=[[338.11,57,PI*.5,16.6,2.49],[-12.44,-315.87,-3.024,11,2.84]]
 // City relief compresses the real approach grade. Four shallow treads
 // bring the landing over the track kerb and six descend to the city path.
 function approach(k,m,extra){
   const {rod,box,group,T}=k,iron=0x273332,jasper=0xaaa69d,green=0x294632
   const {x,z,width:w,start,top,end}=South
   const host=k.parent,M=k.frame().elements
   const global=(u,v)=>[M[12]+M[0]*u+M[8]*v,M[14]+M[2]*u+M[10]*v]
   const [X,Z]=global(x,z)
   const g=k.inGroup('South Gate House · approach',()=>{
     group(x,grade,0,0,()=>{
       function tread(x,z,w,d,y){
         const h=y+.447
         box(x,y-h*.5,z,w,h,d,m.granite)
         box(x,y-.019,z+d*.5-.012,w+.004,.036,.054,0x99958d)
       }
       for(let j=0;j<4;j++)tread(0,start+(j+.5)*.34,2*w,.34,(j+1)*.07775)
       box(0,top-.372,(z+end)*.5,2*w,.744,end-z,m.granite)
       for(let i=0;i<6;i++){
         tread(0,end+(i+.5)*.49,6.84,.49,top-(i+1)*.0776)
         for(let s of [-1,1])tread(s*(w+3.42)*.5,end+(i+.5)*.27,w-3.42,.27,top-(i+1)*.092)
       }
       for(let s of [-1,1])for(let i=0;i<3;i++)tread(s*(w+.272*(i+.5)),(z+end)*.5,.272,end-z,top-(i+1)*.179)
       // Continuous handrail between the two flights and sloped granite walls.
       for(let i=0;i<=3;i++){
         const z=end+.91*i,y=top-.145*i
         rod(0,y-.16,z,0,y+.942,z,.027,iron,8)
         rod(0,y-.106,z,0,y+.092,z,.051,iron,8)
       }
       rod(0,top+.942,end-.12,0,top+.507,end+2.86,.032,iron,8)
       for(let s of [-1,1]){
         box(3.146*s,top-.169,end+1.38,.424,.715,2.851,m.granite,0,.162)
         box(3.146*s,top+.213,end+1.38,.497,.104,2.846,jasper,0,.162)
         for(let i=0;i<2;i++){
           const y=top-.432*i
           box(3.146*s,y-.085,end+2.74*i,.572,.902,.535,m.granite)
           box(3.146*s,y+.401,end+2.74*i,.637,.122,.613,jasper)
         }
         // Twin continuous slat benches face the gatehouse.
         const u=s*6.324,v=end-.414
         for(let j=0;j<6;j++)box(u,top+.443,v+j*.09-.222,4.27,.048,.077,green)
         for(let j=0;j<4;j++)box(u,top+.567+j*.109,v+.231+j*.021,4.27,.091,.051,j%2?0x2e4735:green,0,.192)
         for(let j=-2;j<=2;j++){
           const p=u+j*1.012
           for(let d of [-.189,.19])rod(p,top,v+d,p,top+.447,v+d*.892,.039,iron,6)
           rod(p,top+.4,v-.248,p,top+.406,v+.24,.032,iron,6)
           rod(p,top+.331,v+.19,p,top+.942,v+.305,.029,iron,6)
           if(j%2===0){
             rod(p,top+.44,v-.161,p,top+.673,v-.175,.024,iron,6)
             rod(p,top+.669,v-.175,p,top+.669,v+.224,.024,iron,6)
           }
         }
         for(const a of (s<0?[-.69,.618]:[-1.36])){
           const [X,Z]=global(x+u+a,v)
           ;(host.userData.diners??=[]).push([X,Z,atan2(M[8],M[10])+PI+.112*a,grade+top,.467,false,0,s<0,null,undefined,true])
         }
         // Cast-iron lamps with hexagonal panes and slim capitals.
         const x0=3.97*s,v0=425.18
         for(const [y,r,h,mat] of [[.03,.159,.94,iron],[.43,.181,.061,iron],[1.684,.058,2.589,iron],[2.64,.116,.143,iron],[2.795,.169,.083,iron],[3.084,.206,.553,0xded8bc],[3.343,.273,.092,iron],[3.418,.182,.092,iron],[3.486,.093,.081,iron],[3.584,.043,.153,iron]]){
           rod(x0,y-h*.5,v0,x0,y+h*.5,v0,r,mat,8)
         }
         for(let i=0;i<6;i++){
           const a=i*TAU/6
           rod(x0+.177*cos(a),2.816,v0+.177*sin(a),x0+.242*cos(a),3.344,v0+.242*sin(a),.019,iron,5)
         }
       }
     })
   })
   extra.push([g,new T.Vector3(X,grade,Z)])
   k.phases(function porchGarden(){
    const beds=k.inGroup('South Gate House · garden',()=>{
     // Keep the cross-path clear. Each of these planting pockets is on
     // park soil between the two approaches or below the lower junction.
     const crowns=[],rand=rng(5154)
     const foot=(x,z)=>k.height?.(...global(x,z))??grade-.098
     for(let [u,v,h,d,t] of [[211.81,425.82,6.57,3.36,6],[226.78,425.18,10.22,3.11,9],[231.32,426.1,7.53,2.54,4],[224.78,434.78,9.74,3.61,9],[212.02,434.62,8.11,2.95,6]]){
       crowns.push([u,foot(u,v)-.274,v,h,d,.219+rand()*.113,t,rand()*TAU])
     }
     k.world?.motion?.t?.planted?.(crowns,{name:'Gatehouse garden'})
     sheet(k,m.verge,(q,pt,index)=>{
       const frame=[0,0,0,1],land=([x,,z])=>foot(x,z)
       for(let s of [-1,1])for(let i=0;i<(k.eco?95:165);i++){
         const near=i%3===0,d=near?4.81+rand()*7.4:3.28+rand()*4.66
         const u=x+s*d,v=near?424.011+rand()*2.418:432.16+rand()*5.43
         const H=.68+rand()*.62+(near?.76:.61)*(.5+.5*sin(d*1.74))
         const w=H*(.52+rand()*.219),a=rand()*PI,l=floor(rand()*3)
         const t=.7+.451*rand()
         vergeSpray(k,pt,index,land,frame,u,v,w*cos(a),w*sin(a),H,a,t,l)
       }
     })
    })
    extra.push([beds,new T.Vector3(X,grade,Z)])
   })
 }
 function apron(k,m){
   const {box,group}=k
   for(let [x,z,a,w,d] of plazas)group(x,grade,z,a,()=>{
     box(0,-.029,2.02+d*.5,w,.126,d+.93,m.granite)
     box(0,-.226,2.02+d*.5,w,.36,d+.92,m.granite)
     for(let s of [-1,1])for(let i=0;i<3;i++)box(s*(w*.5+i*.188+.087),-.042-i*.056,2.02+d*.5,.188,.126,d+.92,m.granite)
     for(let i=0;i<4;i++)box(0,-.087-i*.077,2.58+d+.212*i,w,.17,.224,m.granite)
   })
   // Light scattered twigs and bronze leaf litter along the lane margins.
   const r=rng(911)
   const leaves=k.shared.reservoirLitter||=new k.T.MeshLambertMaterial({color:0x8e663c,vertexColors:true,side:k.T.DoubleSide})
   sheet(k,leaves,q=>{
     for(let i=0;i<470;i++){
       const t=frame(r()*length),s=r()<.45?1:-1
       for(let l=0;l<4;l++){
         const [x,y,z]=offset(t,(1.55-.41*r()**3)*s,grade-.002+r()*.007,r()*1.8)
         const a=TAU*r(),u=cos(a),v=sin(a),d=.016+.044*r(),w=.008+r()*.021
         q([x-u*d,y,z-v*d],[x-v*w,y+.008,z+u*w],[x+u*d,y,z+v*d],[x+v*w,y+.002,z-u*w],0,0,1,1,.48+r()*.75,.72+r()*.77)
       }
     }
   })
 }
 function build(k,b,lod=0){
   k.group(b.x,0,b.z,b.ry,()=>{
     const m=lod===2?null:(k.shared.reservoirStone||materials(k))
     const extra=[]
     let trees
     k.phases(function cherryRows(){trees=trackRows(k,lod)})
     if(!lod)k.phases(function gateApproach(){approach(k,m,extra)})
     k.phases(function gatehouses(){houses(k,m,lod)})
     if(lod<2){
       k.phases(function lakeSurface(){water(k,b,lod)},function runningTrack(){rim(k,m,lod,extra,trees)})
       if(!lod)k.phases(function plazas(){apron(k,m)})
     }
   })
 }
 window.Landmarks||={}
 window.Landmarks.reservoir={bins:['1089872','1083818','1083822'],lon,lat,north,w:722,depth:890,h:50,absoluteY:true,phased:true,phaseMid:true,walk,block,aisles,length,frame,distance,build}
})()
