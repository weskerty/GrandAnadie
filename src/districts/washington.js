// Washington Square Park, Manhattan. Local (0,0) is Washington Arch.
// Park inventory and modelling assumptions: research/washington.md.
;(()=>{
 const TURNS=Math.PI*2,{cos,sin,PI,hypot}=Math,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 const F=[.70,56.10],rx=4.572,sw=9.9822,pier=4.0894,side=2.7178
 const rect=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
 const walls=[...[-1,1].map(s=>rect(s*6.704,-.39,2.528,3.746)),
   Array.from({length:40},(_,j)=>[F[0]+11.49*cos(j*PI/20),F[1]+11.49*sin(j*PI/20)])]
 const bollards=[-3.724,3.724]
 for(const x of bollards)walls.push(rect(x,-.06,.201,.201))
 // Only the eight granite posts project beyond the low circular coping.
 for(let j=0;j<8;j++){
   const a=j*PI*.25
   walls.push(rect(11.161,0,.656,.511).map(([r,t])=>[F[0]+r*cos(a)-t*sin(a),F[1]+r*sin(a)+t*cos(a)]))
 }
 // Southwest plaza. Leave the diagonal from the corner to the fountain open.
 const tables=[]
 // In the southwestern play area, the Parks turf layer lies at .017.
 // Compact support keeps the rise at each edge continuous and independent
 // of the individual trees and the chess plaza alongside.
 const hills=[[-103.34,95.45,5.68,5.21,1.135],[-113.95,102.32,4.17,3.57,.842],
    [-97.92,87.97,3.98,3.39,.638],[-90.42,92.68,2.12,2.42,.421]]
 function hillHeight(x,z){
   for(const [u,v,w,d,h] of hills){
     const t=1-((x-u)/w)**2-((z-v)/d)**2
     if(t>0)return .017+h*t*t
   }
   return null
 }
 walls.push(rect(-103.67,95.55,2.492,1.144))
 const duo=[8.75,16.42,-1.14],litPosts=[PI*.25,PI*.75,PI*1.25,PI*1.75]
 const easel=[-9.54,17.339,1.137],congas=[-2.273,-.013,.547]
 const around=([x,z,a],u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
 const booth=(anchor,p)=>p.map(([u,v])=>around(anchor,u,v))
 // Only physical feet and cabinets block the walk, never the audience.
 for(let p of [rect(0,.432,.437,.174),rect(0,0,.211,.17)])
   walls.push(booth(duo,booth(congas,p)))
 for(let p of [rect(0,.528,.639,.302),rect(.865,.532,.268,.303),rect(0,0,.168,.144)])
   walls.push(booth(easel,p))
 for(let a of litPosts)walls.push(rect(F[0]+17.73*cos(a),F[1]+17.73*sin(a),.224,.224))
 const pianoPlan=[[-.746,.328],[.746,.328],[.746,1.148],[.348,1.469],[.1,1.938],[-.35,2.049],[-.714,1.945]]
 for(const p of [pianoPlan,rect(0,-.02,.399,.176),rect(-1.037,.786,.169,.161)]){
   const [x,z,a]=duo
   walls.push(p.map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]))
 }
 // Eight curved granite seat walls run inside the outer ring of
 // independent benches. Both wings follow the perimeter, dipping in to
 // encircle a tree well at the middle. The four axial and four diagonal
 // openings stay clear. Local +u points out of the square at each well.
 const rimRuns=[]
 const rimHalf=.363
 for(let i=0;i<8;i++){
   const a=(i+.5)*PI*.25,c=cos(a),s=sin(a),R=29.78
   const rail=[]
   const add=(u,v)=>rail.push([F[0]+c*u-s*v,F[1]+s*u+c*v])
   const wing=(t)=>add(R*cos(t),R*sin(t))
   // Fillets at the shoulders let the two caps meet without mitre spikes.
   for(let j=0;j<=5;j++)wing(-.299+.031*j)
   add(29.37,-3.878)
   add(29.147,-3.643)
   add(28.873,-3.51)
   for(let j=0;j<=14;j++){
     const b=(j/14-.5)*2.522
     add(29.941-3.614*cos(b),3.614*sin(b))
   }
   add(28.873,3.51)
   add(29.147,3.643)
   add(29.37,3.878)
   for(let j=0;j<=5;j++)wing(.144+.031*j)
   const N=rail.length-1
   const outward=rail.map(([x,z],j)=>{
     const u=rail[Math.max(0,j-1)],v=rail[Math.min(N,j+1)]
     const dx=v[0]-u[0],dz=v[1]-u[1],len=hypot(dx,dz)
     return [dz/len,-dx/len]
   })
   const at=(j,d,h)=>[rail[j][0]+d*outward[j][0],h,rail[j][1]+d*outward[j][1]]
   const edge=d=>rail.map((_,j)=>{const [x,,z]=at(j,d,0);return [x,z]})
   walls.push([...edge(-rimHalf),...edge(rimHalf).reverse()])
   rimRuns.push({a,rail,N,outward,at})
 }
 for(let z of [97.7,101.7,105.7,109.7])for(let x of [-143.3,-139.55,-135.8,-132.05,-128.3]){
   if(Math.abs(x+136.7+(z-104)*1.15)<2.83)continue
   tables.push([x,z])
   walls.push(rect(x,z,.495,.464))
 }
 // Decimetre-rounded GIS outlines, and trees [x,z,dbh inches,form].
 const beds=[
   [[-137.6,5.4],[-138.8,7.7],[-138.4,9.4],[-136.7,10.8],[-134.1,10.5],[-133.1,9.6],[-132.6,8.4],[-133.2,5.9],[-135.1,4.8]],
   [[-122.9,1.3],[-126.6,4.3],[-126.2,10.8],[-127.1,11.8],[-86.4,47.7],[-84.2,45.5],[-81.7,44.1],[-78.2,43.1],[-75.4,43],[-71.8,43.7],[-68.5,45.4],[-65.8,47.7],[-62.4,48.6],[-32.6,48.9],[-29.9,41.7],[-24.9,34.1],[-20.6,29.7],[-15.1,26.2],[-14.1,24.5],[-14,5.4],[-15.5,2.7],[-18.2,1.1],[-19.4,0.9],[-25.6,1.9],[-42.1,6.3],[-49.7,7],[-55.4,6.8],[-61,6],[-65.7,4.1],[-71.6,0.7],[-80.4,-2.2],[-92.8,-4.5],[-102.2,-5.6],[-108.5,-4.9],[-113.1,-3.6],[-118.9,-1.2]],
   [[17.9,1.5],[16.2,3.4],[15.5,5.7],[14.9,18.8],[15.4,22.7],[17.5,26],[21.7,29],[25,32],[27.8,35.3],[32.1,42.9],[33.7,48.1],[46.2,48.3],[50.3,44.8],[54.3,43],[57.5,42.3],[62.9,42.4],[67.1,43.7],[101.3,13],[102.4,11.1],[101.7,8.9],[99.6,7],[95.2,4.8],[90.4,3.6],[85.5,3.4],[73.4,5.2],[57.1,5.8],[47.4,5.3],[31.1,1.7],[20.7,0.3]],
   [[108.8,6],[107.9,7.4],[108.4,9.7],[110.6,10.7],[112.1,10.1],[113,8.7],[112.9,7],[112.2,6],[110.7,5.3]],
   [[72.9,44.7],[69.4,47.8],[70.3,49.9],[70.5,52.2],[90.5,52.4],[93,50.6],[95.5,50.2],[98.5,51],[100.8,53.2],[111,53.4],[113.2,52.6],[114.9,50.9],[115.7,48.7],[115.1,38.7],[112.6,26.7],[111,22.6],[108,17.7],[107.1,16.6],[103,16.8]],
   [[100.5,57.6],[98.3,60],[95.9,61],[92.6,60.8],[89.9,59.1],[71.1,59.9],[104.9,93.8],[105.9,94.5],[108.9,94.8],[112.3,88.5],[115.6,80.6],[116.2,69.5],[115.5,61.9],[114.3,59.6],[111.4,58.3],[107.1,57.6]],
   [[101.6,99.2],[101.7,97.8],[67.9,64.7],[64.3,66.9],[60.8,68.3],[56.1,68.6],[51.5,67.4],[48.8,65.5],[46.5,63],[33.8,62.9],[32.8,66.7],[38.8,70.2],[45.6,75.8],[50.1,81.2],[53,85.6],[56,91.9],[57.7,96.9],[59.1,104.3],[59.5,110.9],[60.6,112.9],[62,113.9],[67.2,115],[73.8,114.9],[84.3,111.9],[92.9,107.9],[99.1,103.7],[102,101.3]],
   [[52.8,112.1],[54,110.8],[54.7,108.7],[54,102.5],[52.5,96.5],[49.3,89.6],[45.8,84.3],[41.4,79.3],[36.4,75.1],[30.7,71.8],[26.5,78],[23.5,81],[19,84.4],[12.6,87.5],[3.5,90.1],[2.3,97.5],[0.4,102.6],[-2.4,107.3],[-2.7,108.8],[-2,111.3],[-1,112.4],[0.4,113.1],[13.7,112.3],[24.1,109.9],[33.4,109.1],[37.6,109.3],[43.2,110.4],[49.7,113.1]],
   [[-12.3,109.5],[-8.6,105.5],[-6.2,101.9],[-3.5,95.2],[-2.7,90.1],[-3.6,89.3],[-10.1,87.7],[-14.8,85.7],[-21.6,81.3],[-25.7,77.2],[-29,72.4],[-31.4,67.2],[-32.5,63.1],[-64,63.3],[-71.9,67.8],[-76.9,68.8],[-86.7,66.7],[-121,96.7],[-123.8,98.4],[-125.2,100.1],[-125.6,101.6],[-125.1,106.8],[-123.9,108.6],[-116.9,110.8],[-111.4,111.9],[-105.8,112.4],[-98.4,112.2],[-92.3,110.8],[-87.8,108.6],[-83.9,105.5],[-78.2,99.5],[-71.9,95.3],[-65.4,92.9],[-58.8,92.2],[-54.8,92.5],[-51,93.4],[-43.8,96.8],[-40.7,99.2],[-33.9,106.8],[-32.4,108.1],[-29,109.9],[-26.3,110.7],[-18.7,111.8],[-15.3,111.1]],
   [[-124.3,93.3],[-89.7,63.2],[-90.3,57.8],[-111.7,57.9],[-114.8,59.9],[-118.3,61],[-121.9,60.5],[-125.1,58.7],[-127.1,58.4],[-141.1,58.9],[-143.2,59.6],[-144.4,60.8],[-145.3,63.9],[-144.1,78.5],[-142,88],[-139,95],[-135.8,94.2],[-133.3,94.4],[-131,95.1],[-128.8,96.4]],
   [[-127.9,53],[-126.4,53],[-122,50.6],[-119.1,50],[-116.2,50.5],[-113.4,52.3],[-111.1,53],[-89.8,53.1],[-89.2,52],[-119.4,26],[-130.6,15.5],[-131.8,17],[-138.2,17.1],[-139.1,16.2],[-142.5,21.4],[-144.1,26.1],[-145.5,40],[-145.1,49.1],[-143.6,51.5],[-141.1,52.9]],
   [[107.4,100.2],[107.5,101.6],[108.7,103.7],[111.7,106.1],[113.4,106.5],[113.6,105.5],[111.9,102.9],[109.7,100.9]]
 ]
 // Three long planted islands separate the two directions of the crosswalks.
 // Their dimensions follow the gaps between the planimetric footways.
 beds.push([[-63.72,52.62],[-50.67,52.81],[-50.67,58.72],[-63.79,58.64]],
    [[-46.35,52.87],[-33.32,52.7],[-33.28,58.61],[-46.27,58.8]],
    [[34.38,53.58],[44.85,53.54],[44.89,57.96],[34.38,57.65]])
 const groves=[
   [-151.4,-1.6,71,0],[-137.7,37.7,46,4],[88.2,41.3,45,0],[-70,9.5,45,4],[105.1,115.9,44,4],[115.5,47.8,43,0],[104,61.3,43,4],[-58.2,-11.6,42,4],[-105.4,60.2,42,4],
   [-133.1,114.6,41,4],[87.3,108.6,40,0],[-60.2,45.9,40,0],[-43.5,-11.1,40,0],[65.5,101.1,38,4],[-63.4,64.4,38,4],[79.8,21.9,37,0],[52.1,43.7,37,4],[-111.7,14.1,37,0],
   [-122.9,70.2,37,0],[72.5,113.9,36,0],[-102.7,15.4,36,0],[49.7,119.8,36,4],[-40.6,9.7,35,0],[-47.5,11.1,35,0],[119.7,88.4,34,3],[37.2,44,34,3],[-25,5.7,34,0],
   [70.6,79,33,0],[49.4,8.3,33,0],[36.2,16.5,33,4],[-115.9,0.3,33,4],[-92.3,107.2,33,4],[71.3,48.6,32,0],[92.2,29.6,32,0],[40.8,8.2,32,0],[27.3,28.8,32,4],
   [30,117.5,32,0],[-93.7,96.3,32,4],[58.2,87,31,4],[64.1,9.7,31,0],[41.5,24.6,31,4],[-108.3,3.7,31,0],[-94.4,52.4,31,4],[-93.7,61.5,31,4],[-124.9,62.8,31,0],
   [-93.1,76.5,31,4],[114.3,40.3,30,0],[-65.4,-10.2,30,0],[-130.9,86.7,30,0],[-119.4,97,30,4],[89.1,72.4,29,0],[32.2,36.2,29,0],[92.6,94,28,0],[106.2,83.1,28,0],
   [94.5,81.4,28,0],[67.5,-0.7,28,0],[-87.4,25.1,28,0],[-112,91.3,28,4],[-71.8,121.8,28,4],[-31.1,105.9,28,0],[-37.5,80.7,28,0],[-37.7,66.2,28,0],[-147.4,89.9,28,4],
   [-152.6,72,28,4],[-117.8,117,27,0],[115.1,63.2,27,0],[-108.2,51.3,27,4],[39.2,103,27,4],[-38.8,121.4,27,4],[114.1,49.5,26,0],[113,61.3,26,0],[112,50.5,26,0],
   [117.4,-4.6,26,0],[-113.7,-8.9,26,4],[-25.8,24.5,26,0],[-49,9.9,26,0],[-154,62.8,26,0],[-142,-10.6,25,4],[-52.7,77.3,25,3],[-28.5,101.5,25,4],[89.6,20.8,24,3],
   [60.1,-0.5,24,4],[-123.1,5.5,24,3],[-150.4,29.4,24,0],[-113.7,68.2,24,0],[-115.8,62.7,24,0],[-149.4,81.1,24,0],[-110.2,118.2,23,0],[93.5,64.6,23,0],[95.2,15.7,23,3],
   [-148.3,94.7,23,0],[35.5,-5.2,22,0],[82.8,26.8,22,3],[-126.6,23.3,22,0],[-84.2,-2.1,22,3],[-18.1,12.4,22,0],[-130.1,50.9,22,4],[11.4,109.2,22,1],[-62.3,116.7,22,0],
   [-70.6,78.3,22,1],[92.9,114.5,22,3],[-140.7,71,22,0],[-140.2,77.7,22,0],[112.1,85,21,3],[32.3,-10.3,21,0],[-145.1,15.1,21,4],[-148.5,-10.3,21,0],[-34.9,8,21,0],
   [18,109.4,21,1],[120.5,106.1,21,3],[107.3,92.9,20,3],[30.4,6.4,20,3],[46.1,37,20,3],[48.7,102.3,19,3],[122.3,-9.7,19,0],[111.2,112.3,19,1],[125.7,108.8,19,0],
   [114.7,73.9,18,3],[103.1,24.3,18,0],[73.3,-9.9,18,0],[61.9,41.7,18,2],[127.9,95.7,18,1],[52,109.9,17,0],[-134.1,24,17,0],[-95.5,-2.4,17,1],[-136,62.8,17,0],
   [-97.9,102,17,3],[104.9,109.9,17,1],[57.3,41.5,16,2],[-84,-9.8,16,1],[-69.2,-10.9,16,0],[-92.3,121.8,16,3],[-10.1,84.5,16,0],[34.3,77.4,15,0],[108.9,-3.1,15,1],
   [38.3,-9.9,15,1],[111.2,-7.1,15,1],[-67,69.6,15,2],[-24.8,94.4,15,2],[50.5,96.2,14,2],[113,-4.9,14,1],[65.7,-9.9,14,1],[51.1,36.7,14,2],[-34.6,-5.7,14,2],
   [-21.7,95.7,14,2],[97.8,96.5,13,1],[93.7,105.9,13,1],[114.9,-8,13,1],[77.8,-1.7,13,2],[81.9,-10.6,13,2],[68.4,35.3,13,2],[-151.1,40,13,4],[-123.9,7.9,13,1],
   [-6.3,93.8,13,2],[-18,119.9,13,2],[-13.8,92.3,13,2],[-21,104.4,13,2],[-19.8,110,13,2],[23.9,12.3,12,2],[20.8,8.8,12,2],[-120.5,-8.5,12,1],[-126.6,-11.4,12,1],
   [-31.7,-3.3,12,2],[21.5,84.3,12,2],[12.6,99.8,12,0],[-27.8,67.1,12,0],[101.1,111,12,1],[114.6,120.8,12,2],[122,7.5,11,1],[66.4,113.4,11,1],[124,46.9,11,1],
   [63.8,108.6,11,1],[125.1,28.4,11,0],[20.1,-10.7,11,1],[24.1,-6,11,2],[-75.5,-7.1,11,0],[-53.8,121.3,11,0],[109.3,120.5,11,1],[94.5,101.3,10,1],[49,93.5,10,2],
   [74.6,28.5,10,2],[-116.1,7.6,10,1],[-119.3,5.3,10,1],[-120.3,10.4,10,1],[-148.5,20.5,10,1],[-127,-5.1,10,1],[-54,48,10,2],[-85.4,70.4,10,2],[20.4,92.2,10,2],
   [-58.9,121.1,10,0],[102.5,121,10,1],[-153.9,113.1,10,2],[122.5,11.6,9,1],[122.2,85.8,9,0],[115,71.6,9,0],[-25,-9.4,9,2],[22.9,18.4,9,2],[31.9,23,9,2],
   [-137,19.8,9,1],[-71.8,-5.8,9,0],[-39.6,-0.1,9,2],[6.9,101.2,9,0],[118.8,98.4,9,1],[127.4,21.6,8,0],[114.9,68.1,8,0],[123,70.1,8,0],[68,26.9,8,0],
   [26.8,-4.9,8,2],[74,-4.2,8,2],[54.4,-11.5,8,2],[50.4,-10.5,8,2],[35,27.1,8,2],[37.6,29.7,8,2],[-135,-11.4,8,2],[-134.5,-6.7,8,2],[-117.1,31,8,0],
   [-83.7,76.1,8,1],[-11.1,27.7,8,0],[-91.8,80.6,8,1],[-83.2,101.3,8,0],[115.5,117.7,8,2],[-121.8,103.3,7,1],[79.6,83.7,7,0],[120.5,24.5,7,0],[125.6,85.9,7,0],
   [123.2,64.9,7,0],[61.7,27.3,7,0],[69.9,-9.1,7,1],[94.8,6.5,7,2],[-92.2,-0.3,7,1],[-117.7,18.7,7,0],[-82.2,-9.3,7,2],[-86.3,104.6,7,0],[-75.3,93.6,7,1],
   [-30.9,116.7,7,2],[-138.9,117.8,6,1],[-143.1,116.5,6,1],[117.5,93.3,6,2],[61.1,-9.9,6,1],[85.4,6.1,6,1],[12,28.2,6,0],[-78.1,0.3,6,0],[-63.5,-3.1,6,0],
   [-69.7,40.8,6,2],[-80.4,75,6,1],[-76,38.8,6,2],[-87.1,101.5,6,0],[100.2,114.9,6,2],[-155.4,98.2,6,0],[-155.2,83.1,6,0],[87.3,-3.6,5,1],[86.2,-8.1,5,1],
   [77.1,32,5,2],[-82.3,39.4,5,2],[-56.8,86.5,5,0],[-83.8,116.4,5,0],[-22.2,116.8,5,2],[-88.1,116,5,0],[-82.9,112.9,5,0],[97.8,-9.9,4,1],[29.4,43,4,0],
   [-78.8,-8,4,2],[-38.8,-2.4,4,2],[-155.6,92.8,4,1],[-152.2,88.8,4,1],[52.5,98.4,3,0],[113.4,44.6,3,0],[42.7,70.4,3,0],[78.7,-6.3,3,1],[75.2,8,3,1],
   [-107.2,-10.7,3,2],[-63.6,44,3,2],[-151,86.1,3,1],[77.9,11.2,2,1],[27.6,-10.2,2,1]
 ]
 // Restore the five plaza trees in the forestry survey. The other three
 // scallops have no recorded living trunk and keep their open paving.
 const wells=groves.filter(([x,z])=>hypot(x-F[0],z-F[1])<33.64)
 for(const [x,z,d] of wells){
   const r=.05+d*.015
   walls.push(rect(x,z,r,r))
 }
 const cache=new WeakMap()
 const unitUV=[0,0,1,1]
 // Bake larger runs as indexed surfaces. Shade is in linear light.
 function layer(k,mat){
   const T=k.T,points=[],normals=[],uv=[],colors=[],indices=[]
   function v(a,n,c,u,w,s=1){
     points.push(a[0],a[1],a[2]);normals.push(n[0],n[1],n[2]);uv.push(u,w);colors.push(c.r*s,c.g*s,c.b*s)
     return points.length/3-1
   }
   const axis=(a,b,c)=>{
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2]
     const i=dy*Z-dz*Y,j=dz*X-dx*Z,l=dx*Y-dy*X,r=1/(hypot(i,j,l)||1)
     return [i*r,j*r,l*r]
   }
   function q(a,b,c,d,t,coords=unitUV,n=axis(a,b,d),s=1,w=s){
     let i=points.length/3
     v(a,n,t,coords[0],coords[1],s);v(b,n,t,coords[2],coords[1],s)
     v(c,n,t,coords[2],coords[3],w);v(d,n,t,coords[0],coords[3],w)
     indices.push(i,i+1,i+2,i,i+2,i+3)
   }
   function tube(a,b,r,R,col,count=5,base=.74,top=1){
     let V=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
     let U=new T.Vector3(Math.abs(V.y)>.85?1:0,Math.abs(V.y)>.85?0:1,0).cross(V).normalize(),W=new T.Vector3().crossVectors(V,U)
     const start=points.length/3
     for(let j=0;j<count;j++){
       let t=j*TURNS/count,x=U.x*cos(t)+W.x*sin(t),y=U.y*cos(t)+W.y*sin(t),z=U.z*cos(t)+W.z*sin(t),n=[x,y,z]
       v([a[0]+r*x,a[1]+r*y,a[2]+r*z],n,col,0,0,base)
       v([b[0]+R*x,b[1]+R*y,b[2]+R*z],n,col,0,1,top)
       let i=start+j*2,o=start+((j+1)%count)*2
       indices.push(i,o,o+1,i,o+1,i+1)
     }
   }
   function flush(){
     if(!indices.length)return
     const g=new T.BufferGeometry()
     for(let [key,arr,n] of [['position',points,3],['normal',normals,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
     g.setIndex(indices);k.add(g,mat)
   }
   return {v,q,tube,indices,flush,get vertexCount(){return points.length/3}}
 }

 function register(k){
   const key=k.shared||k
   if(cache.has(key))return cache.get(key)
   const T=k.T,rng=k.rng(11939),time=k.time||{value:0}
   const cells=new Uint8Array(256*256)
   for(let j=0;j<cells.length;j++)cells[j]=rng()*256
   const pores=new T.DataTexture(cells,256,256,T.RedFormat)
   pores.wrapS=pores.wrapT=T.RepeatWrapping;pores.magFilter=T.LinearFilter
   pores.minFilter=T.LinearMipmapLinearFilter;pores.generateMipmaps=true;pores.needsUpdate=true
   function shader(m,id,body){
     m.name='WSQ / '+id
     m.customProgramCacheKey=()=> 'washington '+id
     m.onBeforeCompile=s=>{
       Object.assign(s.uniforms,{wsT:time,wsMap:{value:pores}})
       const vars='varying vec3 ws; varying vec2 coord; uniform float wsT;\n'
       s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         ws=(modelMatrix*vec4(position,1.)).xyz;
         coord=uv;
       `)
       s.fragmentShader=vars+'uniform sampler2D wsMap;\nfloat f(vec2 p){return texture2D(wsMap,p/256.).r-.5;}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body)
       if(id==='flagstones'||id==='wet granite'){
         k.weather?.bind(s,id==='flagstones'?'walk':'stone')
         k.night?.ground(s)
       }
     }
     return m
   }
   const vc=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
   const marble=shader(new T.MeshStandardMaterial({color:0xd4d0c6,roughness:.69}),'marble',`
     // Bed joints, staggered head joints and variable capillary stains.
     // The vertical datum is the measured apron at the Arch.
     vec2 p=vec2(ws.x+ws.z,ws.y-8.5);
     vec2 aa=max(fwidth(p),vec2(.0008));
     float v=f(p*1.22),w=f(p*7.33),grain=f(p*97.);
     float course=floor((p.y+.11)*1.4545);
     vec2 grid=vec2((p.x+1.234*mod(course,2.)+.11*floor(course*.35))/2.803,(p.y+.11)*1.4545);
     vec2 unit=vec2(2.803,.68752);
     vec2 d=(.5-abs(fract(grid)-.5))*unit+.0036*(w+grain);
     vec2 line=1.-smoothstep(.0016-aa*.52,.004+aa*.49,d);
     line*=min(vec2(1.),.009/aa);
     float joint=max(line.x,line.y);
     vec2 block=floor(grid)+vec2(.5);
     float tone=f(block),hue=f(block+73.);
     float lineRun=p.y*2.6+p.x*.741+v*.353+w*.14;
     float vein=pow(max(.0,1.-abs(fract(lineRun*.175)-.5)*19.),3.)*(.64+w);
     float lichen=max(.0,f(p*vec2(2.71,.391))+.237);
     float drip=smoothstep(-.1,.41,f(vec2(p.x*8.,p.y*.33))+.21*f(p*vec2(57.,1.49)));
     float cornice=exp(-1.89*mod(9.35-p.y,13.))+.62*exp(-2.12*mod(2.48-p.y,18.));
     float damp=1.-smoothstep(.07,.64,p.y+.14*w+.04*grain);
     float wash=.148*lichen+.063*drip+.068*cornice+.37*cornice*drip;
     float salt=smoothstep(.093,.478,abs(v)+.27*w)*(.163*damp+.049);
     vec3 patina=mix(vec3(.918,.947,.995),vec3(1.045,1.013,.958),hue+.5);
     diffuseColor.rgb*=patina*max(.32,.927+.094*v+.075*w+.16*grain+.117*tone-.124*vein-.53*joint-wash+salt);
     diffuseColor.rgb*=1.-.34*damp;
   `)
   marble.addEventListener('dispose',()=>pores.dispose())
   // The park's pale bands are cut courses through the slate field, not
   // painted lines. Keep the unit grid continuous at the approach seam.
   const plaza=shader(vc(),'flagstones',`
     vec2 p=coord;
     float grain=f(p*147.),wash=f(p*1.3),stain=f(p*.247);
     float span=length(p),theta=atan(p.y,p.x);
     vec2 aa=max(fwidth(p),vec2(.0008));
     float px=max(aa.x,aa.y);
     float arc=min(min(abs(span-11.922)-.37,abs(span-17.72)-.307),abs(span-23.38)-.271);
     float spoke=abs(sin(theta*4.))*span*.25-.334;
     float band=min(arc,max(spoke,max(11.78-span,span-31.42)));
     band=min(band,abs(span-33.223)-.216);
     float fade=1.-smoothstep(-.57*px,.57*px,band);
     vec2 unit=vec2(.6096,.4064);
     vec2 grid=mat2(.992,.126,-.126,.992)*p/unit;
     grid.x+=.5*mod(floor(grid.y),2.);
     vec2 axis=aa;
     if(band<0.){
        float sector=floor(theta*1.27324+.5)*.78539816;
        float r=dot(p,vec2(cos(sector),sin(sector)));
        float n=span<15.?100.:span<21.?148.:span<28.?200.:258.;
        unit=vec2(.762,.612);
        grid=vec2((arc<spoke||span>30.)?theta*n/6.283185:r/.762,band/.612);
        axis=vec2(px);
     }
     vec2 tile=(.5-abs(fract(grid)-.5))*unit;
     if(band<0.)tile.y=abs(band);
     vec2 seam=1.-smoothstep(.0021-.46*axis,.0037+.48*axis,tile+.0036*grain);
     vec2 nosing=1.-smoothstep(.001-.46*axis,.011+.46*axis,tile);
     seam*=min(vec2(1.),vec2(.006)/axis);nosing*=min(vec2(1.),vec2(.019)/axis);
     float joint=max(seam.x,seam.y),lip=max(nosing.x,nosing.y);
     float block=f(floor(grid)+.5);
     if(band>=0.){
       // Belgian-grey hexagonal pavers. Work on the two staggered
       // lattices and evaluate only the nearest hexagon at a fragment.
       const vec2 cell=vec2(.229,.39664);
       vec2 da=mod(p+cell*.5,cell)-cell*.5;
       vec2 db=mod(p,cell)-cell*.5;
       vec2 delta=dot(da,da)<dot(db,db)?da:db;
       vec2 modP=abs(delta);
       float dist=.1145-max(modP.x,dot(modP,vec2(.5,.8660254)))+.0022*grain;
       joint=(1.-smoothstep(.0011-.42*px,.0034+.48*px,dist))*min(1.,.0075/px);
       lip=(1.-smoothstep(.0012-.41*px,.009+.46*px,dist))*min(1.,.017/px);
       block=f((p-delta)*vec2(17.43,8.93));
     }
     float pit=smoothstep(.326,.507,f(p*29.4)+.41*grain);
     float moss=smoothstep(.15,.41,.46*f(p*5.11)+.64*wash-.09*block);
     float aggregate=1.+.513*grain+.371*f(p*41.)+.147*stain+.14*wash;
     // Pale granite against small grey blocks. Windblown spray follows
     // the eight overflow posts, varying gradually over each paving run.
     float damp=span+.44*wash+.21*grain+1.08*stain+.27*f(p*3.43);
     float az=sin(8.*theta+.317);
     float runoff=1.-smoothstep(11.62,13.31+.43*az,damp);
     float haze=1.-smoothstep(12.5,15.9,damp+.48*sin(3.*theta));
     float worn=smoothstep(.14,.44,.32*f(p*.864)+.924*stain+.168*grain);
     float pock=smoothstep(.262,.456,f(p*4.96)+.24*wash);
     vec3 slate=mix(vec3(.399,.425,.45),vec3(.592,.601,.604),fade);
     slate*=1.+.346*block-.232*moss-.34*pit-.19*worn+.06*pock;
     slate*=1.-.254*haze-.13*runoff;
     float cut=(1.-smoothstep(.001,.006+px*.48,abs(band)))*min(1.,.013/px);
     diffuseColor.rgb*=slate*aggregate*(1.-.546*joint-.212*lip-.276*cut-.39*runoff);
     diffuseColor.rgb*=1.-.541*(1.-smoothstep(11.57,11.93,span));
     // Darken the apron at the feet of the marble piers, where grit
     // catches in the joint and the stone keeps the paving shaded.
     vec2 foot=abs(vec2(abs(p.x+.7)-6.69,p.y+56.49))-vec2(2.406,3.508);
     float footing=length(max(vec2(0.),foot));
     diffuseColor.rgb*=1.-.32*(1.-smoothstep(0.,.7,footing+.102*wash));
     diffuseColor.rgb*=1.-.17*(1.-smoothstep(.06,1.46,footing));
   `)
   const rim=shader(vc(),'wet granite',`
     vec2 p=vec2(ws.x+ws.z*.311,ws.z+ws.y)*1.53;
     float detail=1.-smoothstep(.009,.051,max(fwidth(p.x),fwidth(p.y)));
     float r=coord.y,a=coord.x;
     float joint=abs(fract(a*8.276057+.5)-.5)*1.337;
     float cut=(1.-smoothstep(.002,.006+fwidth(r)*.55,joint))*detail;
     float wash=1.-smoothstep(9.91,10.91,r+.193*f(p*2.6)+.076*f(p*5.8));
     float salt=1.-smoothstep(.025,.179,abs(r-10.18+.074*f(p*22.)));
     float speckle=f(p*59.)*.288+f(p*113.)*.479+f(p*12.)*.204;
     float mark=f(vec2(a*94.,r*2.1));
     float base=ws.y-8.5;
     float runs=smoothstep(.09,.42,f(vec2(a*257.,base*.92))+.48*mark);
     runs*=1.-smoothstep(.024,.378,abs(r-11.574)+max(0.,.38-base));
     float trail=smoothstep(.13,.41,f(p*vec2(.9,1.38))+.34*mark);
     diffuseColor.rgb*=1.+speckle-.068*mark-.176*trail-.54*cut+.137*salt-.373*runs;
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.401,.428,.444),wash);
   `)
   rim.roughness=.603
   const green=shader(vc(),'turf',`
     vec2 p=ws.xz;
     float tufts=f(p*22.)+.37*f(p*43.73),shade=f(p*.161);
     float detail=1.-smoothstep(.006,.068,max(fwidth(p.x),fwidth(p.y)));
     float patches=.28*f(p*1.56)+.33*shade+.73*tufts+.92*f(p*132.);
     float wear=smoothstep(.149,.49,f(p*.231)+.17*tufts+.306*shade);
     diffuseColor.rgb*=1.+patches+.11*detail-.043*cos(.34*p.x+1.86*p.y);
     diffuseColor.rgb+=vec3(.057,.024,.005)*wear;
     diffuseColor.rgb*=1.-.24*smoothstep(.19,.46,f(mat2(.69,.72,-.72,.69)*p*vec2(74.,23.)))*detail;
   `)
   const solid=shader(vc(),'timber and stone',`
     vec2 p=ws.xz+ws.y*vec2(.114,.68);
     diffuseColor.rgb*=1.+f(p*vec2(24.13,5.2))*.26+f(p*.957)*.14+f(p*98.)*.32;
   `)
   function fallbackAtlas(){
     const paper=k.tex(1024,1024,c=>{
       // Four independent branch sprays, drawn once and folded over crowns.
       const twig=document.createElement('canvas')
       twig.width=160;twig.height=160
       const brush=twig.getContext('2d',{willReadFrequently:true})
       for(let i=0;i<4;i++){
         c.save();c.translate((i%2)*512,(i>>1)*512)
         c.beginPath();c.rect(3,3,506,506);c.clip()
         const branch=(x,y,X,Y,w)=>{
           c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
           c.strokeStyle='#64503a';c.lineWidth=w;c.stroke()
         }
         for(let j=0;j<28;j++){
           const a=j*2.4,r=Math.sqrt(rng())*(.91+.197*sin(4.*a+i)),x=256+162*r*cos(a),y=249+161*r*sin(a)
           const X=256+(x-256)*.57,Y=y+(477-y)*.53
           if(j<15){branch(256,481,X,Y,4);branch(X,Y,x,y,2)}
           if(j%6===0){
             brush.clearRect(0,0,160,160)
             for(let l=0;l<96;l++){
             const t=rng()*TURNS,d=Math.sqrt(rng())*(59+7*cos(t*3+i)),L=3.4+6.6*rng()
             const u=80+d*cos(t),v=80+d*sin(t)
             const g=(.52+rng()*.51+(140-v)*.00117)*(1+.06*i)
             brush.fillStyle='rgb('+[108*g,139*g,67*g].join(',')+')'
             brush.beginPath();brush.ellipse(u,v,L*.57,L,t*1.06,0,TURNS);brush.fill()
             }
           }
           c.drawImage(twig,x-80,y-80)
         }
         c.restore()
       }
     })
     const foliage=new T.MeshLambertMaterial({map:paper,side:T.DoubleSide,alphaTest:.38,vertexColors:true})
     foliage.customProgramCacheKey=()=> 'wsqLinden'
     foliage.onBeforeCompile=s=>{
       s.uniforms.wsT=time
       s.vertexShader='uniform float wsT;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         transformed.x+=.069*sin(dot(position,vec3(.57,.41,.66))+wsT*1.46);
       `)
       s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
         vec3 facePlane=cross(dFdx(vViewPosition),dFdy(vViewPosition));
         if(abs(dot(normalize(facePlane),normalize(vViewPosition)))<.17)discard;
         #include <alphatest_fragment>
       `).replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         normal*=faceDirection;
         totalEmissiveRadiance+=diffuseColor.rgb*.087;
       `)
     }
     return foliage
   }
   // Water is shallow and dark. Reflections break along the little waves
   // generated by the eight impact points, the centre plume and the rim.
   const pool=shader(new T.MeshBasicMaterial({color:0xffffff}),'moving pool',`
     vec2 p=coord;
     float r=length(p);
     vec2 hit=p-vec2(.095,0.);
     float theta=floor(atan(hit.y,hit.x)*1.27323954+.5)*.78539816;
     vec2 outward=vec2(cos(theta),sin(theta));
     vec2 local=hit-5.38*outward;
     float d=length(local);
     vec2 near=local/max(d,.001);
     float n=f(5.1*p+vec2(.31,-1.)*wsT)+f(p*8.3+vec2(2.,1.)*wsT)*.85;
     vec2 g=vec2(f(13.6*p-vec2(1.11,2.)*wsT),f(18.2*p+vec2(.6,2.13)*wsT));
     float white=f(p*32.+wsT*vec2(.69,-2.46));
     float ripples=cos(d*29.2-13.83*wsT+n*1.8)+.59*sin(d*48.-19.*wsT+.73+n*.7);
     float strike=1.-smoothstep(.07,1.76,d);
     float swell=sin(r*17.52-7.13*wsT+n*2.6)+.39*sin(r*27.77-9.32*wsT+.87*n);
     vec2 uneven=.094*g+p/max(r,.01)*swell*.035+near*ripples*(.018+.117*strike);
     uneven+=vec2(n,.94*f(p*3.82+vec2(.21,.71)*wsT))*.124;
     vec3 N=normalize(vec3(uneven.x,1.,uneven.y));
     vec3 V=normalize(cameraPosition-ws),R=reflect(-V,N);
     float gleam=pow(max(dot(R,normalize(vec3(-.395,1.18,.84))),.0),126.);
     float glint=pow(max(dot(R,normalize(vec3(.087,.56,-.27))),.0),256.);
     float face=pow(1.-clamp(dot(N,V),0.,1.),3.);
     vec3 base=mix(vec3(.035,.042,.041),vec3(.115,.137,.107),.49+.49*n);
     base*=1.+.473*white+.231*g.y;
     float skyline=.176+.05*sin(R.x*27.)+.048*sin(R.z*51.)+.08*n;
     vec3 trees=mix(vec3(.016,.021,.017),vec3(.118,.142,.091),.61+g.r+.29*white);
     vec3 scene=mix(trees,vec3(.574,.663,.775),smoothstep(skyline-.033,skyline+.053,R.y));
     if(R.z<-.34){
       float t=(-56.1-p.y)/R.z;
       vec2 wall=vec2(abs(p.x+.7+R.x*t),.235+R.y*t);
       float opening=9.98+sqrt(max(0.,20.903-wall.x*wall.x));
       if(wall.x<8.7&&wall.y<22.4&&(wall.x>4.57||wall.y>opening))scene=vec3(.848,.814,.755);
     }
     float proj=clamp(-dot(p,R.xz)/max(.01,dot(R.xz,R.xz)),0.,15.);
     float plume=length(p+R.xz*proj)/(.74+.116*proj);
     scene=mix(scene,vec3(1.02),.77*(1.-smoothstep(.28,1.34,plume))*step(proj*R.y,8.7));
     float foam=smoothstep(-.41,.83,n+.41*ripples+.73*white);
     float churn=pow(strike,2.1)*foam;
     float shallow=1.-smoothstep(.32,2.06,abs(r-4.8)+.42*n);
     vec3 water=mix(base,scene,.082+.507*face)+gleam*2.81+glint*1.97;
     water+=.044*shallow*foam+.095*smoothstep(.29,.46,white)*shallow;
     water*=.56+.44*smoothstep(.0,.85,min(r-1.35,9.716-r)+n*.078);
     diffuseColor.rgb=mix(water,vec3(.927,1.014,1.091),clamp(churn*1.62,.0,1.));
   `)
   pool.userData.noShadow=true
   // Fixed pool of velocity-aligned droplets, mist and secondary splashes.
   // The signed width selects a softly feathered spray cloud. Packed
   // position.y includes the phase height to keep frustum bounds honest.
   const splash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true})
   splash.userData.noShadow=true;splash.customProgramCacheKey=()=> 'wsqJet4'
   splash.onBeforeCompile=s=>{
     s.uniforms.wsT=time
     s.vertexShader='uniform float wsT;varying vec2 disc; varying vec3 fade;\n'+s.vertexShader.replace('#include <project_vertex>',`
       float speed=color.r,phase=color.g,size=abs(color.b);
       float foggy=1.-step(.0,color.b);
       vec3 launch=normal*speed;
       float y0=position.y-phase*launch.y*launch.y/19.62;
       float period=abs(uv.x);
       float u=fract(phase+wsT/period);
       float t=u*period;
       vec3 centre=position+launch*t;
       centre.y=y0+launch.y*t-4.905*t*t;
       centre.x+=.078*t*t*(.835+.28*sin(wsT*1.9));
       centre.xz+=vec2(cos(phase*77.+t),sin(phase*87.+t*.7))*t*t*.035;
       vec4 mvPosition=modelViewMatrix*vec4(centre,1.);
       disc=vec2(sign(uv.x),uv.y);
       vec3 d=mat3(modelViewMatrix)*(launch-vec3(0.,9.81*t,0.));
       vec2 along=normalize(d.xy+vec2(.0001));
       float falloff=1.-smoothstep(44.,74.,-mvPosition.z);
       float sizeAdj=size*(.527+u*.875);
       vec2 extent=sizeAdj*disc+vec2(0.,disc.y)*length(d.xy)*mix(.0036,.005,foggy);
       mvPosition.xy+=mat2(along.y,-along.x,along.x,along.y)*extent;
       gl_Position=projectionMatrix*mvPosition;
       fade=vec3(mix(.81-.258*u,.074,foggy)*falloff,phase,u);
     `)
     s.fragmentShader='varying vec2 disc;varying vec3 fade;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       float r2=dot(disc,disc);
       if(r2>1.)discard;
       float body=(1.-r2)*(1.-r2);
       float shine=.5+.5*sin(fade.y*179.+fade.z*23.);
       diffuseColor=vec4(vec3(.732,.814,.899)+(.21+shine*shine)*body,fade.x*body);
     `)
   }
   // Continuous streams are separate two-sided strips. The ballistic
   // centreline is generated once and the camera-facing width widens as
   // the stream breaks into beads. The eight spouts flow IN from the rim.
   const rill=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide})
   rill.forceSinglePass=true;rill.userData.noShadow=true;rill.name='WSQ / stream ribbons'
   rill.customProgramCacheKey=()=> 'wsqFlow5'
   rill.onBeforeCompile=s=>{
     s.uniforms.wsT=time;s.uniforms.wsMap={value:pores}
     s.vertexShader='uniform float wsT; varying vec4 spur;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float t=uv.x;
       float arc=t*(1.-t)*4.;
       float mist=step(.04,color.b);
       vec3 velocity=vec3(normal.x*color.g,color.r*(1.-2.*t),normal.z*color.g);
       vec3 axis=cross(cameraPosition-position,velocity);
       float travel=t-wsT*(4.905/color.r);
       float surf=normal.x*13.+normal.z*41.;
       float wave=travel*27.+surf;
       float twitch=sin(wave)+.43*sin(2.25*wave)+.25*sin(4.37*wave);
       float breaking=t*t*(2.-t);
       float gust=sin(1.431*wsT+surf);
       transformed.y+=arc*(.081*gust+.018*twitch)*(.52+mist*3.4);
       transformed.xz+=vec2(-normal.z,normal.x)*(.029+.047*mist)*breaking*twitch;
       float size=color.b*(.91+.174*twitch)*(1.+1.77*breaking+.57*arc);
       transformed+=axis/max(.001,length(axis))*size*uv.y;
       spur=vec4(t,uv.y,travel+surf,mist);
     `)
     s.fragmentShader='varying vec4 spur;uniform sampler2D wsMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       float t=spur.x,w=abs(spur.y),v=spur.z;
       float fine=texture2D(wsMap,vec2(w*.037,v*.578)+vec2(v*.049,0.)).r;
       float coarse=texture2D(wsMap,vec2(w*.013,v*.097)).r;
       float glint=smoothstep(.417,.87,.493*coarse+.561*fine);
       float beads=smoothstep(.379,.723,.574*coarse+.523*fine);
       float body=1.-smoothstep(.057,.795,w+.31*t);
       float core=1.-smoothstep(.112,.461,t);
       float a=body*(.172+.591*core)+beads*(1.-w)*(.23+.618*t);
       float dissolve=1.-smoothstep(.19+.137*coarse,.582,t);
       a*=mix(.382+.291*glint,dissolve,spur.w);
       diffuseColor=vec4(vec3(.326,.412,.448)+.805*glint+.187*core,min(.911,a));
     `)
   }
   const grille=k.tex(512,256,c=>{
     c.fillStyle='#fff'
     for(let j=0;j<15;j++){
       const x=j*512/15
       c.fillRect(x-3,21,6,235)
       c.beginPath();c.moveTo(x-7,21);c.lineTo(x,2);c.lineTo(x+7,21);c.closePath();c.fill()
       c.beginPath();c.arc(x,22,5.5,0,TURNS);c.fill()
     }
     for(const y of [49,216])c.fillRect(0,y,512,9)
     c.fillRect(0,0,7,256);c.fillRect(505,0,7,256)
   })
   grille.wrapS=T.RepeatWrapping
   const fence=new T.MeshStandardMaterial({map:grille,side:T.DoubleSide,alphaTest:.33,vertexColors:true})
   const result={solid,marble,green,plaza,fallbackAtlas,pool,splash,rill,fence,rim}
   cache.set(key,result);return result
 }
 function carving(k,m){
   if(m.letter)return m.letter
   // A relief transfer, drawn in projected marble colours. Text is from
   // the original nineteenth-century inscriptions on the public monument.
   const map=k.tex(2048,1024,c=>{
     const centerText=(str,x,y,size,max)=>{
       c.font=size+'px Georgia,serif';c.textBaseline='middle';c.textAlign='center'
       c.fillStyle='#f3eee3';c.fillText(str,x,y+3,max)
       c.fillStyle='#9e9589';c.fillText(str,x,y,max)
     }
     centerText('LET US RAISE A STANDARD TO WHICH THE WISE',1024,67,58,1881)
     centerText('AND HONEST CAN REPAIR       THE EVENT',1024,133,56,1850)
     centerText('IS IN THE HAND OF GOD           WASHINGTON',1024,196,54,1831)
     centerText('TO COMMEMORATE THE ONE HUNDREDTH ANNIVERSARY',1024,327,59,1960)
     centerText('OF THE INAUGURATION OF GEORGE WASHINGTON',1024,393,56,1870)
     centerText('AS FIRST PRESIDENT OF THE UNITED STATES',1024,455,55,1800)
     centerText('MDCCLXXXIX',1536,586,102,793)
     centerText('MDCCCLXXXIX',1536,704,102,814)
     // Seal centres share the existing lettering sheet. The emblems are
     // deliberately simplified at a diameter of ~28 pixels from the pool.
     const badge=(i)=>{
       c.save()
       c.translate(1152+i*256,896)
       c.beginPath();c.arc(0,0,126,0,TURNS);c.fillStyle='#cdc5b6';c.fill()
       c.clip()
       const etch=(path,w=4)=>{
         const p=new Path2D(path)
         c.strokeStyle='#8b8175';c.lineWidth=w;c.stroke(p)
         c.save();c.translate(-1,-3)
         c.strokeStyle='#efe4d3';c.lineWidth=w;c.stroke(p)
         c.restore()
       }
       for(let r of [116,106,89])etch('M'+r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0a'+r+' '+r+' 0 1 0 '+(r*2)+' 0')
       for(let a=0;a<48;a++){
         c.rotate(TURNS/48)
         etch('M0 -100L0 -94',3.5)
       }
       if(i===1){ // Washington arms
         etch('M-61 -51Q-26 -45 0 -59Q30 -45 61 -51L52 25Q49 52 0 72Q-51 50 -54 24Z',6)
         etch('M-52 -3H55M-49 27H50',14)
         for(let j=-1;j<=1;j++){
           c.save();c.translate(j*34,-29);etch('M0 -14L-4 -4L-14 -4L-6 2L-9 12L0 6L9 12L6 2L14 -4L4 -4Z',5);c.restore()
         }
       }else if(i===0){ // Great Seal
         etch('M-19 -13L-11 28L0 35L11 28L19 -13L0 -17Z M-5 -10L-4 27M3 -10L4 27M-5 -18L-11 -32L9 -39L-3 -42L-3 -29',6)
         for(let s of [-1,1]){
           c.save();c.scale(s,1)
           for(let j=0;j<5;j++)etch('M16 '+(6*j-23)+'Q36 '+(-1-j)+' '+(48+j*6)+' '+(17-j*16),7)
           etch('M5 36L31 61M26 64L43 45M1 40L14 73',5);c.restore()
         }
       }else{
         etch('M-20 -27L-23 21L0 38L23 21L20 -27Q0 -42 -20 -27Z M-50 43L-12 45Q0 55 52 43M-37 53Q0 73 33 52',6)
         for(let s of [-1,1]){
           c.save();c.scale(s,1)
           etch('M31 -48Q40 -65 46 -43L37 -34L32 -19L45 8L52 39H31L35 4L29 -11L18 -25M48 -21L71 4M63 34L61 -42M0 -57L24 -69',6)
           c.restore()
         }
         if(i===2)etch('M-14 -2L17 -2M0 -23L0 21M-11 -14L12 15M-13 16L12 -16',6)
         else etch('M-19 -7H18M-19 18Q7 -19 20 14M-16 5L-2 18L19 12',6)
       }
       c.restore()
     }
     for(let i=0;i<4;i++)badge(i)
     function leaf(x,y,a,w,h){
       c.save();c.translate(x,y);c.rotate(a)
       for(let side of [-1,1]){
         c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*side,-h*.49,0,-h)
         c.fillStyle=side===1?'#e9e2d5':'#aa9b87';c.fill()
       }
       c.restore()
     }
     for(let j=0;j<2;j++){
       let cx=256+512*j,cy=768
       for(let side of [-1,1])for(let i=0;i<24;i++){
         const a=.045+i*.126
         const x=cx+side*sin(a)*195,y=cy+cos(a)*195
         leaf(x,y,side*(PI*.5-a+.44),29,71);leaf(x,y,side*(PI*.5-a-.44),29,68)
       }
       if(j)centerText('W',cx,cy+19,207,253)
       else{
         for(let i=0;i<10;i++){
           let a=i*PI/5,b=(i+1)*PI/5,r=i%2?57:141,t=i%2?141:57
           c.beginPath();c.moveTo(cx,cy)
           c.lineTo(cx+sin(a)*r,cy-cos(a)*r);c.lineTo(cx+sin(b)*t,cy-cos(b)*t)
           c.fillStyle=i%2===0?'#908675':'#ede7de';c.fill()
         }
       }
     }
   })
   const art=m.letter=new k.T.MeshStandardMaterial({map,alphaTest:.32,roughness:.83,vertexColors:true})
   art.userData.noShadow=true;return art
 }

 // Marble profiles use a local picture plane. Positive depth points out
 // from the face. The same mesh bin holds all the relief on both sides.
 function stonecut(k,skin,X,Y,Z,sx,sz){
   const pale=new k.T.Color(0xe0dbcf),mid=new k.T.Color(0xcac2b3),shade=new k.T.Color(0xafa79a)
   const point=(x,y,z)=>[X+x*sx,Y+y,Z+z*sz]
   const segment=(a,b,r,R=r,col=pale,n=6)=>skin.tube(point(...a),point(...b),r,R,col,n,.83,.98)
   const plane=(a,b,c,d,col=pale,v=.95,u=v)=>{
     if(sx===sz)skin.q(point(...a),point(...b),point(...c),point(...d),col,unitUV,undefined,v,u)
     else skin.q(point(...b),point(...a),point(...d),point(...c),col,unitUV,undefined,v,u)
   }
   // Cross sections [height, offset, depth, radii, occlusion, pleat].
   // Normals follow both the taper and the creases in a gathered cloak.
   function form(rows,n=10,col=pale,folds=0){
     let base=-1
     const count=rows.length
     for(let j=0;j<count;j++){
       const [y,x,z,w,d,ao=1,f=0]=rows[j],u=rows[Math.max(0,j-1)],v=rows[Math.min(count-1,j+1)]
       for(let i=0;i<n;i++){
         const a=TURNS*i/n,p=sin(a),q=cos(a),r=cos(folds*a+y*.9),l=sin(folds*a+y*.9)
         const dz=f*r,dd=-folds*f*l,dx=(v[1]-u[1])+p*(v[3]-u[3]),dy=v[0]-u[0]
         const depth=(v[2]-u[2])+q*(v[4]-u[4]+r*((v[6]||0)-(u[6]||0)))
         const u0=p*(d+dz)-q*dd,v0=q*w
         const nx=u0*dy,ny=-dx*u0-depth*v0,nz=v0*dy,s=1/(hypot(nx,ny,nz)||1)
         let at=skin.v(point(x+p*w,y,z+q*(d+dz)),[sx*s*nx,s*ny,sz*s*nz],col,0,0,ao*(f?.88+.12*r:1)*(.87+.13*q))
         if(base<0)base=at
         if(j){
           const next=i===n-1?at-n+1:at+1,b=at-n,c=next-n
           if(sx===sz)skin.indices.push(b,c,next,b,next,at)
           else skin.indices.push(c,b,next,next,b,at)
         }
       }
     }
   }
   function bead(x,y,z,w,h=w,d=w,col=pale,n=7){
     form([[y-h,x,z,.003,.003,.69],[y-h*.49,x,z,w*.85,d*.85,.91],[y+h*.42,x,z,w*.9,d*.9],[y+h,x,z,.003,.003,.98]],n,col)
   }
   // Pitched ridge. One leaf, folded plume or turn of ribbon.
   function plume(a,b,r,h=.061,col=pale,bow=0){
     let dx=b[0]-a[0],dy=b[1]-a[1],f=1/(hypot(dx,dy)||1),Ux=-dy*f,Uy=dx*f
     const at=(t,k,w)=>[a[0]+t*dx+Ux*(k*r+bow),a[1]+t*dy+Uy*(k*r+bow),a[2]+t*(b[2]-a[2])+w]
     const L=at(.39,1,0),R=at(.39,-1,0),H=at(.38,0,h)
     plane(a,R,b,H,col,.61,.91);plane(a,H,b,L,col,.8,1)
   }
   return {form,plane,segment,plume,bead,pale,mid,shade}
 }
 function rosettes(k,m){
   const cut=layer(k,m.solid),petal=new k.T.Color(0xddd5c5),shadow=new k.T.Color(0xb2a89a),edge=new k.T.Color(0xe6dfd0)
   const steps=15,arc=PI/steps
   // A square panel turns through 12 degrees. The central boss and its
   // petals project into the passage, with a rebated rim on each square.
   for(let i=0;i<steps;i++){
     const a=(i+.5)*arc
     for(let j=-2;j<=2;j++){
       const point=(u,v,h)=>{
         const t=a+u*arc,r=rx-h
         return [r*cos(t),sw+r*sin(t),j*.988+.988*v]
       }
       const ring=(r,t,h)=>point(r*cos(t),r*sin(t),h)
       const C=(u,n,h)=>point((n===1||n===2?1:-1)*u,(n>1?1:-1)*u,h)
       // The derivative in u crossed with that in v points out of the
       // tunnel. Reverse the winding to light the inward-facing surface.
       for(let q=0;q<4;q++){
         const next=(q+1)%4
         for(const [r,R,h,H,col,ao,b] of [
           [.405,.5,.199,.196,petal,1,.88],[.391,.405,.131,.199,shadow,.8,.97],
           [.346,.391,.132,.131,edge,.8,1],[.312,.346,.052,.132,shadow,.72,1]]){
           cut.q(C(r,q,h),C(r,next,h),C(R,next,H),C(R,q,H),col,unitUV,undefined,ao,b)
         }
       }
       cut.q(point(-.312,-.312,.051),point(-.312,.312,.051),point(.312,.312,.051),point(.312,-.312,.051),shadow)
       for(let n=0;n<8;n++){
         const t=n*PI/4,h=n%2?.306:.255
         const A=ring(.069,t,.157),B=ring(.174,t-.392,.069),C=ring(h,t,.107),D=ring(.174,t+.392,.069),K=ring(.147,t,.181)
         cut.q(A,K,C,B,petal,unitUV,undefined,.76,1)
         cut.q(A,D,C,K,edge,unitUV,undefined,.89,.97)
         const t1=t+PI/4
         cut.q(point(0,0,.213),ring(.064,t1,.192),ring(.094,t1,.129),ring(.078,t,.164),petal)
       }
     }
   }
   cut.flush()
 }
 // The central scroll, eagle and hanging garlands sit proud of the field.
 function frieze(k,cut,f,detailed){
   const {form,plane,bead,segment,plume,pale,mid,shade}=stonecut(k,cut,0,0,side*f,f,f)
   const box=(x,y,z,w,h,d,col)=>k.box(f*x,y,f*(side+z),w,h,d,col)
   for(const a of [-1,1]){
     for(let i=0;i<9;i++){
       let u=i/8,X=.83+u*1.1,Y=16.193+u*1.64
       plume([a*.115,16.69+u*.473,.483],[a*X,Y,.37+.11*u],.164,.118,i%2?pale:mid,a*(.04+u*.19))
       if(detailed)plume([a*.148,16.84+u*.122,.524],[a*(.613+u*.467),16.441+u*.914,.572],.094,.111,pale,-a*.058)
     }
     for(let j=1;j<4;j++)plume([a*.044,16.633,.611],[a*.11*j,16.083,.628],.082,.082)
     for(let y of [14.684,15.563])segment([a*.462,y,.355],[a*.463,y,.504],.142,.116,mid,10)
     // S-curved volutes over the crown of the archivolt.
     for(let c=0;c<2;c++){
       let path=[[.545,15.785,.341],[.545,15.532,.609],[.51,15.353,.545],[.445,15.094,.295],[.431,14.866,.277],[.405,14.685,.449],[.389,14.527,.363]]
       for(let j=1;j<path.length;j++){
         const tip=([x,y,z])=>[a*(x-c*.127),y,z]
         segment(tip(path[j-1]),tip(path[j]),.064,.064,c?mid:pale)
       }
     }
     const swag=a*7.116
     const cord=(i,j=0)=>{
       const t=i/14*2-1
       return [swag+t*1.06,20.432+.763*t*t+j,.053+.077*(1-t*t)]
     }
     for(let i=0;i<14;i++){
       const y=.13-.073*Math.abs(i-7)/7
       segment(cord(i),cord(i+1),y,y,mid,5)
       if(detailed){
         for(let p of [-1,1]){
           let A=cord(i),B=cord(i+1,.14*p)
           A[2]+=.051;B[2]+=.132
           plume(A,B,.097,.109)
         }
         segment(cord(i,.308),cord(i+1,.308),.029,.032,pale,4)
       }
     }
     for(let p of [-1,1]){
       let x=swag+p*1.087
       bead(x,21.253,.156,.122,.138,.128)
       plume([x,21.232,.132],[x+p*.047,20.234,.136],.129,.108,mid,p*.125)
     }
   }
   for(let [y,w,h,z] of [[14.653,.754,.255,.351],[15.138,.87,.789,.271],[15.589,.936,.297,.442],[15.855,1.289,.243,.46],[16.046,1.393,.158,.538]])
     box(0,y,z/2,w,h,z,0xd3ccbf)
   box(0,15.961,.58,1.384,.083,.116,0xe6dfce)
   for(let j=-2;j<=2;j++)plume([.121*j,14.858,.295],[.149*j,15.601,.513],.09,.086,mid)
   // The two eagles are much taller and broader than the scroll beneath.
   form([[16.326,0,.573,.079,.085,.79],[16.805,0,.562,.286,.243],[17.18,0,.561,.285,.248],[17.413,.044,.602,.154,.141,.88],[17.551,.124,.629,.103,.072]],11)
   bead(.132,17.464,.676,.169,.132,.131,pale)
   segment([.239,17.448,.695],[.418,17.411,.706],.084,.038,mid,5)
   segment([.418,17.411,.706],[.391,17.33,.715],.04,.021,pale,5)
   for(let a of [-1,1]){
     segment([a*.133,16.66,.69],[a*.261,16.114,.61],.087,.044,mid)
     for(let j=0;j<3;j++)segment([a*(.237+.037*j),16.153,.642],[a*(.205+.081*j),16.041,.688],.035,.019)
   }
 }
 // Stone trophies occupy the recessed bay above the impost. The winged
 // figures belong in the narrow triangular spaces next to the arch.
 function trophies(k,cut,art,s,f,detailed){
   const x=s*(rx+pier/2),y=12.914,z=side*f
   const {plane,bead,segment,plume,pale,mid}=stonecut(k,cut,x,y,z,s,f)
   const p=(a,r,h)=>[cos(a)*r,sin(a)*r,h]
   const n=detailed?32:16
   for(let i=0;i<n;i++){
     let a=i*TURNS/n,b=(i+1)*TURNS/n
     for(let [r,R,h,H,col] of [[.728,.806,.291,.393,pale],[.806,.905,.393,.282,mid],[.905,1.002,.282,.33,pale],[1.003,1.115,.33,.155,mid]]){
       plane(p(a,r,h),p(a,R,H),p(b,R,H),p(b,r,h),col)
     }
     if(detailed)plume(p(a-.134,.973,.319),p(a+.109,1.09,.32),.097,.084,pale)
   }
   // A small relief transfer at each centre, with a raised outer ring.
   const tile=(f>0?2:0)+(s>0?1:0),u=.5+tile*.125,L=x-f*.779,R=x+f*.779,D=z+f*.27
   art.q([L,y-.779,D],[R,y-.779,D],[R,y+.779,D],[L,y+.779,D],new k.T.Color(0xffffff),[u,0,u+.125,.25])
   for(let b of [-1,1]){
     const notch=[b*.137,1.515,.264]
     // Staff, crossed flags and looped binding.
     segment([b*1.294,-2.017,.147],[-b*1.242,-1.171,.152],.064,.035,mid)
     segment([b*1.124,2.151,.15],[b*.463,.902,.154],.041,.055,mid)
     bead(b*1.248,-2.012,.179,.091,.083,.099)
     segment([b*.515,1.193,.164],[b*1.165,2.364,.151],.11,.016,pale)
     plume([b*1.149,2.258,.142],notch,.319,.162,pale,b*.086)
     plume([b*1.097,2.106,.213],[b*.66,1.028,.225],.217,.116,mid,b*.21)
     for(let j=0;j<5;j++){
       let u=j/4
       plume([b*(.34+.797*u),-1.582+.564*u,.165],[b*(.64+.699*u),-1.122+.663*u,.189],.159,.13,pale,.09*b)
       plume([b*(.3+.776*u),-1.661+.596*u,.132],[b*(.77+.553*u),-1.782+.656*u,.173],.111,.124,mid)
       if(detailed)plume([b*.15,1.439,.299],[b*(.278+.658*u),1.626+.511*u,.312],.091,.104)
     }
     plume([0,-1.68,.241],[b*.565,-2.241,.183],.132,.143,mid,b*.162)
     segment([b*1.793,-2.512,.108],[b*1.793,2.457,.108],.089,.084,pale,4)
     for(let i of [-1,1])segment([0,2.463*i,.086],[b*1.845,2.463*i,.086],.08,.082,pale,4)
   }
   bead(0,-1.66,.242,.164,.154,.141)
   bead(0,1.486,.31,.151,.278,.124)
   segment([-.124,1.755,.378],[.113,1.735,.367],.096,.127,pale)
   // Reclining Victory, a torqued body, high wings and running folds.
   const W=stonecut(k,cut,0,0,z,s,f)
   for(let j=0;j<8;j++){
     const t=j/7
     W.plume([3.045,14.736+.27*t,.203],[4.69,14.128+1.31*t,.14],.163,.104,j%2?mid:pale,.088-.328*t)
     W.plume([2.735,14.784+.316*t,.181],[1.102+.414*t,15.411-.153*t,.109],.141,.061,j%2?pale:mid,-.119)
     W.plume([3.163+.561*t,14.036+.149*t,.264],[4.689,11.981+1.956*t,.124],.151,.103,j%2?pale:mid,.079+.215*t)
   }
   W.form([[13.803,3.531,.236,.174,.106,.77],[14.12,3.323,.212,.328,.153],[14.486,3.141,.205,.246,.156],
     [14.748,2.958,.247,.351,.175],[14.941,2.891,.255,.112,.118,.76]],8)
   W.bead(2.818,15.113,.265,.192,.251,.138)
   W.plume([2.926,15.277,.316],[3.231,15.216,.191],.123,.127,mid)
   W.segment([2.653,15.089,.302],[2.565,15.046,.314],.071,.028)
   for(let b of [-1,1]){
     let wrist=b===1?[4.265,15.207,.296]:[1.547,15.214,.259]
     let elbow=[2.984+b*.717,14.862,.291]
     W.segment([2.982+b*.231,14.801,.312],elbow,.137,.086)
     W.segment(elbow,wrist,.099,.058)
     W.segment(wrist,[wrist[0]+b*.225,wrist[1]+.037,.324],.071,.039)
   }
 }
 // North pier groups after the MacNeil and Calder compositions. Low
 // relief companions flatten into the stone behind the standing figures.
 function portrait(tool,x,y,z,main,turn=0){
   const {form,plume,bead,segment,pale,mid,shade}=tool
   const p=(u,v,w)=>[x+u+turn*w,y+v,z+w*(main?1:.72)-turn*u]
   const face=(rows,col=pale)=>{
     const ring=rows.map(([v,u,w,a,b,s=1])=>{
       const [X,Y,Z]=p(u,v,w)
       return [Y,X,Z,a,b*(main?1:.72),s]
     })
     form(ring,main?13:8,col)
   }
   face([[-.32,0,.127,.066,.064,.7],[-.265,0,.085,.132,.139],[-.137,0,.031,.188,.205],[-.012,0,.02,.222,.213],
     [.036,0,.006,.219,.205,.84],[.091,0,.019,.234,.214],[.227,0,-.006,.221,.212],[.318,0,-.061,.176,.139],[.352,0,-.08,.057,.061]])
   face([[-.137,0,.216,.052,.039,.72],[-.103,0,.229,.047,.08],[.064,0,.19,.03,.05],[.123,0,.172,.019,.027]])
   const edge=.224
   for(let a of [-1,1]){
     const eye=p(a*.083,.011,edge-.015)
     segment(p(a*.029,.029,edge+.006),p(a*.148,.024,edge-.035),.023,.009,shade,5)
     segment(p(a*.024,.056,edge+.009),p(a*.165,.072,edge-.023),.031,.016,pale,5)
     segment(p(a*.015,-.16,edge+.025),p(a*.084,-.178,edge+.001),.017,.011,mid,5)
     segment(p(a*.019,-.184,edge+.023),p(a*.077,-.18,edge+.003),.013,.008,pale,5)
     if(main){
       bead(...eye,.034,.016,.014,mid,5)
       bead(...p(a*.215,-.034,.015),.052,.092,.037,pale,5)
       plume(p(a*.191,-.031,.121),p(a*.055,-.224,.174),.055,.034,pale,a*.023)
     }
     // Rolled hair, pulled away from the forehead.
     for(let j=0;j<(main?4:2);j++){
       let t=main?j/3:j
       const A=p(a*(.021+.198*t),.301-.147*t,.082),B=p(a*(.228+.032*t),.072-.251*t,-.112)
       segment(A,B,.071,.069,mid,6)
       plume(p(a*(.012+.147*t),.281-.079*t,.138),p(a*(.216+.056*t),.118-.22*t,.067),.063,.071,pale,a*.033)
     }
   }
   bead(...p(0,.168,-.126),.256,.241,.221,mid,10)
   if(main){
     segment(p(0,-.021,-.152),p(-.018,-.372,-.278),.171,.062,mid,7)
     segment(p(.016,-.218,-.214),p(.032,-.239,-.237),.128,.127,pale)
   }
 }
 function statues(k,m,sign){
   const cut=layer(k,m.solid),X=sign*(rx+pier/2),base=3.266,war=sign>0
   const t=stonecut(k,cut,X,base,-side,-1,-1)
   const {form,bead,segment,plane,plume,pale,mid,shade}=t
   const box=(x,y,z,w,h,d,c,ry=0,tilt=0)=>k.box(X-x,base+y,-side-z,w,h,d,c,ry,0,-tilt)
   // Broad slabs, a coursed backing and the shallow ground carving.
   box(0,2.526,.109,2.817,4.984,.218,0xbeb7aa)
   for(let i=0;i<6;i++)box(0,.422+i*.827,.233,2.81,.82,.061,m.marble)
   for(const b of [-1,1]){
     // Draped figures of Fame and Valor or Wisdom and Justice.
     const x=b*1.048,H=(war?4.269:4.303)+b*(war?-.149:.11)
     form([[.029,x,.273,.42,.074,.64,.042],[.188,x-b*.024,.273,.384,.119,.9,.069],
       [1.631,x+b*.046,.297,.349,.107,.88,.058],[2.136,x,.312,.347,.109,.92,.037],
       [2.781,x-b*.091,.335,.286,.119,.81,.026],[3.317,x-b*.031,.319,.378,.114,.96,.024],
       [3.755,x-b*.012,.317,.308,.139,.94],[H-.32,x,.318,.136,.093,.68],[H-.125,x,.317,.126,.093]],16,mid,6)
     for(let j=0;j<4;j++){
       const u=j/3,relief=j%2?.014:0
       const hems=[x+b*(u-.5)*.69,.061+.077*sin(j*5),.358+relief]
       plume([x+b*(u-.5)*.456-b*.052,2.523,.384+relief],hems,.097,.092,pale,-b*.052)
       plume([x+b*(.231-u*.364),3.766-u*.093,.379],[x+b*(-.27+.162*u),2.57+u*.578,.459],.095,.07,pale,b*.121)
     }
     const hand=war?[x-b*.17,3.968,.433]:b<0?[x-b*.17,3.847,.451]:[x+.067,3.612,.486]
     const elbow=[x+b*.249,3.006,.375]
     segment([x+b*.172,3.697,.347],elbow,.124,.118,mid)
     segment(elbow,hand,.138,.078,pale,7)
     bead(...hand,.094,.137,.079)
     portrait(t,x,H,.385,false,-b*.39)
     if(war){
       // An upright standard and low, swept wings.
       segment([x+b*.257,.34,.424],[x+b*.257,H+.316,.422],.027,.031,mid,5)
       plume([x+b*.257,H+.255,.368],[x+b*.257,H+.637,.344],.107,.081)
       for(let j=0;j<5;j++)plume([x-b*.2,H+.16,.324],[x+b*.306,3.681-j*.23,.298],.132,.072,mid,-b*.21)
     }else{
       const a=b*.087
       bead(x+a,H+.222,.347,.237,.168,.099,mid,8)
       plume([x+b*.205,H+.361,.434],[x+b*.251,H-.566,.41],.146,.091,mid,-b*.096)
       if(b<0)segment([x-b*.133,3.635,.378],[x-b*.231,4.59,.384],.039,.033,pale)
     }
   }
   if(!war){
     // Open book above the presidential group.
     for(let a of [-1,1]){
       box(a*.382,4.999,.322,.752,.541,.158,0xb8b1a3,-a*.16)
       box(a*.382,5.029,.397,.72,.483,.103,0xd7d1c4,-a*.16)
       for(let j=0;j<4;j++)box(a*.381,4.881+j*.082,.46,.496-(j%2)*.092,.018,.028,0xb3aa99,-a*.16)
     }
     segment([0,4.743,.421],[0,5.271,.435],.029,.021,mid)
   }else{
     for(let a of [-1,1])plume([0,4.823,.283],[a*.89,4.927,.315],.211,.139)
   }
   // The general has a long flared riding cloak. The president's left
   // knee breaks forward, exposing fitted breeches and a buckled shoe.
   const hip=war?0:-.107
   for(let a of [-1,1]){
     let step=war?-a*.074:a*.136
     const u=war?.24*a:a>0?.433:-.272,v=war?.221*a:a>0?.389:-.261
     const ankle=.754+step,knee=.829+step
     form([[.033,u+.051*a,ankle+.125,.142,.267,.54],[.117,u+.071*a,ankle+.125,.149,.279,.76],
       [.183,u,ankle+.077,.138,.218,.98],[.257,u,ankle,.104,.139,.91],
       [.468,u,ankle,.099,.115],[.808,v,ankle,.156,.162],[.976,v,knee-.037,.144,.163],
       [1.126,v,knee,.131,.152,.76],[1.252,v,knee+.043,.161,.154],[1.352,v,knee,.176,.183,.86],
       [1.611,v*.79,knee-.023,.204,.219],[2.139,hip+a*.199,.742,.257,.237],[2.575,hip+a*.204,.68,.273,.247]],11)
     box(u+a*.047,.051,ankle+.146,.24,.05,.414,0xa89e92,-a*.195)
     if(!war){
       box(u+a*.037,.182,ankle+.258,.129,.052,.049,0xb2aa9a,-a*.26)
       for(let j=0;j<3;j++)plume([v+.141*a,1.254+j*.104,knee+.044],[v-.123*a,1.36+j*.115,knee+.116],.052,.061,mid)
     }
   }
   // Darkened marble in the shadow of the open coat.
   form([[.167,0,.382,.59,.099,.59,.059],[.408,0,.395,.723,.143,.75,.071],
     [1.506,-.04,.409,.603,.163,.83,.069],[2.646,hip,.455,.594,.214,.91,.04],
     [3.662,0,.456,.576,.204,.95,.022],[3.935,0,.534,.513,.148,.76],[4.034,0,.588,.195,.123]],19,mid,8)
   form([[2.201,hip,.696,.309,.221,.67],[2.365,hip,.718,.449,.265],[2.611,-.051,.733,.417,.297],
     [2.903,-.039,.711,.391,.273,.94],[3.257,-.019,.692,.457,.312],[3.569,0,.657,.503,.338],
     [3.804,0,.669,.564,.307],[3.932,0,.676,.373,.257,.98],[4.021,0,.686,.181,.184,.78],
     [4.337,0,.692,.157,.165,.88]],13)
   for(let a of [-1,1]){
     const u=a>0?.054:-.085
     let near=war?.768:.519
     const h=war?(a>0?.312:.109):1.223+u
     form([[h,hip+a*near,.677,.071,.142,.71,.045],[h+.141,hip+a*near,.658,.206,.196,.94,.073],
       [h+.619,hip+a*(near-.04),.671,.172,.217,1,.058],[2.482,hip+a*(war?.536:.517),.679,.217,.189,1,.036],
       [3.014,a*.52,.677,.162,.218,.98,.037],[3.452,a*.493,.699,.195,.189,1,.031],
       [3.764,a*.527,.631,.184,.237,1,.037],[3.902,a*.427,.659,.136,.201,1,.014],
       [3.996,a*.252,.727,.119,.144]],14,pale,5)
     // Lapels, piping, cuff and carved buttons down each edge.
     const A=[a*.245,3.947,.888],B=[a*.367,3.652,.995],D=[a*.357,3.154,.992],E=[hip+a*.409,2.747,.945],G=[hip+a*near,1.693,.837]
     segment(A,B,.089,.136)
     segment(B,D,.117,.081)
     segment(D,E,.069,.047)
     segment(E,G,.055,.042,mid)
     plume(A,E,.111,.093,pale,-a*.155)
     for(let j=0;j<5;j++){
       const u=j/4
       bead(a*(.381-.054*u),2.88+.734*u,1.033,.032,.034,.034,mid,5)
     }
     const shoulder=[a*.544,3.762,.674]
     const elbow=war?[a*.687,3.014,.853]:a>0?[.721,3.02,.716]:[-.757,2.849,.706]
     const cuff=war?[a*.348,3.077+.051*a,1.126]:a>0?[.77,2.478,.833]:[-.827,2.271,.858]
     const hand=war?[a*.119,3.082+.046*a,1.179]:a>0?[.773,2.261,.92]:[-.842,2.044,.891]
     segment(shoulder,elbow,.202,.153)
     bead(...elbow,.165,.158,.159)
     segment(elbow,cuff,.159,.137)
     let end=cuff.map((c,i)=>c*.838+elbow[i]*.162)
     segment(end,cuff,.179,.181,mid,9)
     segment(cuff,hand,.119,.092)
     bead(...hand,war?.161:.099,war?.102:.155,.097)
     for(let j=0;j<4;j++){
       const x=hand[0]+(j-1.5)*.04,y=hand[1]+.05-a*.012,z=hand[2]+.064
       segment([x,y,z],[x+.024,y-(war?.101:.183),z+.008],.026,.017,mid,5)
     }
     if(war){
       plume([a*.271,3.908,.855],[a*.914,3.269,.683],.22,.178,pale,-a*.142)
       for(let j=0;j<5;j++)segment([a*(.561+.041*j),3.704-j*.062,.838],[a*(.731+.032*j),3.527-j*.059,.889],.029,.031,mid,4)
     }else{
       for(let j=0;j<6;j++)plume([a*.022,2.517+j*.182,1.014],[a*.311,2.591+j*.162,.981],.068,.045,j%2?mid:pale,-a*.032)
       if(a>0){
         segment([.689,2.473,.918],[.941,1.96,.986],.082,.088,mid,9)
         segment([.69,2.489,.918],[.643,2.56,.914],.087,.061)
       }
     }
   }
   // High stock and pleated shirt front.
   for(let j=0;j<6;j++){
     const x=sin(j*3)*.061,y=3.95-.088*j
     plume([x-.044,y,.968],[x+.074,y-.152,1.044],.093,.073,j%2?pale:mid,.039)
   }
   segment([0,3.945,.747],[0,4.062,.738],.223,.217,pale,10)
   portrait(t,0,4.337,.773,true,war?.066:-.086)
   if(war){
     segment([.055,.103,1.139],[0,3.185,1.145],.027,.044,mid,7)
     segment([-.177,2.843,1.152],[.187,2.843,1.145],.043,.045)
     bead(.004,3.227,1.166,.059,.061,.054)
     // Fore-and-aft bicorne, turned up on both sides.
     form([[4.427,0,.697,.456,.36,.59],[4.484,0,.688,.465,.37,.89],[4.642,0,.683,.285,.271],[4.792,0,.672,.131,.119]],12,mid)
     for(let a of [-1,1]){
       const tip=[a*.568,4.437,.731],corner=[a*.169,4.779,.829],lip=[.018,4.587,1.045]
       if(a>0)plane(lip,tip,corner,[.012,4.84,.918],pale)
       else plane(tip,lip,[.012,4.84,.918],corner,pale)
       segment(tip,corner,.038,.039,pale)
       segment(tip,lip,.029,.056,pale)
     }
     bead(.054,4.746,.955,.097,.105,.052)
   }
   cut.flush()
 }

 function monument(k,m,lod){
   const {T}=k,detail=lod===0,mid=lod<2,C=m.marble,O=rx+pier
   const box=k.box,d=side,tint=0xc1b6a5,light=0xe0d9cc,dark=0x9b9284
   const art=mid?layer(k,carving(k,m)):null,white=new T.Color(0xffffff)
   if(mid&&k.night){
     // Paired raking lights pick out the faces of the piers. The upper
     // cornice and reliefs share this local frame with the ashlar.
     const wash=`
       vec3 p=abs(nxStone);
       if(p.x<10.37&&p.z<5.47&&nxStone.y>.081&&p.y<24.){
         float beam=(p.x-6.617)/(.869+p.y*.237);
         float pier=exp(-beam*beam)*smoothstep(.16,2.8,p.y)*(.91-.028*p.y);
         float vault=smoothstep(8.3,14.45,p.y)*(.52+.196*cos(nxStone.x*.94));
         float front=.34+.66*abs(nxNormal.z);
         float rake=.33+.67*smoothstep(-.54,.11,-nxNormal.y);
         nxLamp=diffuseColor.rgb*vec3(1.,.654,.321)*front*rake*(pier+.74*vault);
       }
     `
     for(const mat of [C,m.solid,m.letter])k.night.wash(mat,'Washington Arch',wash)
     for(const s of [-1,1])for(const t of [-1,1])
       k.night.light(s*(rx+pier*.5),2.84,t*(d+1.09),0xffc981,.49,'store')
   }
   const relief=layer(k,m.solid),ivory=new T.Color(light),shade=new T.Color(tint)
   const aPoint=(r,a,z)=>[r*cos(a),sw+r*sin(a),z]
   // The barrel is genuinely open. The monument collision consists of just
   // the two pier bases. All mouldings are outside the walking corridor.
   const span=new T.Shape()
   span.moveTo(-rx,sw);span.lineTo(-rx,15.72);span.lineTo(rx,15.72);span.lineTo(rx,sw)
   span.absarc(0,sw,rx,0,PI,false);span.closePath()
   const vault=new T.ExtrudeGeometry(span,{depth:2*d,bevelEnabled:false,curveSegments:detail?36:mid?18:8})
   vault.translate(0,0,-d)
   k.add(vault,C)
   for(const s of [-1,1]){
     const x=s*(rx+pier/2)
     box(x,7.86,0,pier,15.72,d*2,C)
     // The shaft facing the park is plain marble up to the Greek-key
     // band. Its narrow returns and scotia frame the passage in profile.
     box(x,1.287,0,pier+.37,2.57,2*d+.4,C)
     for(let [y,h,w,c] of [[.028,.163,.568,dark],[.191,.254,.513,tint],[.445,.083,.501,light],
       [2.35,.117,.465,tint],[2.467,.103,.433,light],[2.57,.121,.291,C],[9.5,.297,.363,tint],[9.796,.187,.617,light]])
       box(x,y+h/2,0,pier+w,h,d*2+w,c)
     if(mid){
       for(const y of [.539,2.282,2.685,9.112,9.536,9.747,9.962])box(x,y,0,pier+.301,.059,2*d+.336,C)
       for(let a of [-1,1]){
         box(x+a*(pier*.5+.041),5.899,0,.083,6.43,4.506,C)
         box(x,5.912,a*(d+.051),3.401,6.42,.105,C)
         for(const b of [-1,1]){
           box(x+a*(pier*.5+.091),5.896,b*2.248,.085,6.442,.093,C)
           box(x+b*1.708,5.902,a*(d+.092),.077,6.43,.085,C)
         }
       }
       if(s===-1){
         box(-O-.232,1.083,0,.139,2.113,1.08,0x56483d)
         for(let j=0;j<5;j++)box(-O-.314,1.091,j*.199-.398,.034,2.004,.182,0x655649)
         box(-O-.369,1.138,.352,.073,.123,.131,0xa99269)
       }
       box(x,9.328,0,pier+.241,.385,2*d+.254,tint)
       box(x,2.835,-d-.508,2.951,.583,1.117,C)
       box(x,3.116,-d-.561,3.143,.131,1.169,tint)
       box(x,3.206,-d-.615,3.226,.121,1.237,light)
       if(!detail){
         box(x,5.854,-d-.268,2.829,5.178,.518,tint)
         k.rod(x,3.259,-d-.631,x,7.264,-d-.716,.57,C,8)
         k.sphere(x,7.627,-d-.716,.285,.472,.281,C)
       }else{
         // The shadowed meander immediately under each projecting cap.
         for(let a of [-1,1]){
           for(let j=-6;j<=6;j++){
             box(x+j*.309,9.335,a*(d+.151),.196,.164,.071,C)
             box(x+j*.309+.029,9.326,a*(d+.197),.122,.068,.039,tint)
           }
           for(let j=-8;j<=8;j++)box(x+a*(pier/2+.156),9.335,j*.316,.089,.151,.206,C)
         }
       }
     }
   }
   box(0,17.538,0,2*O,3.648,2*d,C)
   box(0,20.849,0,2*O-.167,2.987,2*d-.2,C)
   // Chief string course, cyma, dentils, projecting cornice and attic cap.
   for(let [lo,hi,lip,col] of [
     [15.576,15.75,.177,tint],[15.75,15.91,.259,light],[17.992,18.17,.294,light],
     [18.17,18.51,.318,dark],[18.51,18.865,.711,tint],[18.865,19.077,.934,light],
     [19.077,19.299,.617,tint],[19.299,19.483,.368,light],[22.12,22.403,.241,C]
   ])box(0,(lo+hi)/2,0,2*(O+lip),hi-lo,2*(d+lip),col)
   if(!mid)return
   function sideRelief(s){
     const z=s*d
     const panel=(x,y,z,w,h,uv)=>{
       const L=x-s*w*.5,R=x+s*w*.5,B=y-h*.5,H=y+h*.5
       art.q([L,B,z],[R,B,z],[R,H,z],[L,H,z],white,uv)
     }
     panel(0,20.76,s*(d-.072),11.04,1.64,s>0?[0,.75,1,1]:[0,.50,1,.75])
     const X=s*(O-.069)
     art.q([X,20.21,s*2],[X,20.21,-s*2],[X,21.25,-s*2],[X,21.25,s*2],white,s>0?[.5,.37,.998,.498]:[.5,.252,.998,.371])
     for(let i=-6;i<=6;i++)if(i)panel(i*1.325,16.95,z+s*.014,1.29,1.34,Math.abs(i)%2?[.25,0,.5,.5]:[0,0,.25,.5])
     for(let u of [-1,1]){
       box(u*5.72,20.765,z,.104,2.22,.14,light)
       for(let h of [19.694,21.839])box(u*7.1,h,z,2.89,.107,.154,light)
       trophies(k,relief,art,u,s,detail)
     }
     if(detail){
       for(let j=-27;j<=27;j++)box(j*.319,18.327,z+s*.437,.172,.309,.242,C)
       for(let j=-8;j<=8;j++)box(s*(O+.437),18.327,j*.319,.242,.309,.172,C)
       for(let p of [-1,1]){
         box(0,16.94+p*.847,z+s*.128,O*2,.088,.281,light)
         box(s*(O+.074),16.94+p*.849,0,.17,.078,2*d,light)
       }
     }
     // Raised archivolt rings, with tapered voussoir joints.
     const n=detail?48:24
     for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       for(const [r,R,off,c] of (detail?[[rx-.054,rx+.098,.226,ivory],[rx+.098,rx+.42,.144,shade],[rx+.42,rx+.54,.193,ivory]]:[[rx-.05,rx+.515,.183,ivory]])){
         const z0=s*(d+off),a1=s>0?a:b,b1=s>0?b:a
         relief.q(aPoint(r,a1,z0),aPoint(R,a1,z0),aPoint(R,b1,z0),aPoint(r,b1,z0),c)
         relief.q(aPoint(r,a1,z),aPoint(r,a1,z0),aPoint(r,b1,z0),aPoint(r,b1,z),shade)
         relief.q(aPoint(R,b1,z),aPoint(R,b1,z0),aPoint(R,a1,z0),aPoint(R,a1,z),c)
       }
     }
     frieze(k,relief,s,detail)
   }
   const jobs=[
     function northCarving(){sideRelief(-1)},
     function parkCarving(){sideRelief(1)},
     function carvedSurfaces(){art.flush();relief.flush()}
   ]
   if(k.phases)k.phases(...jobs)
   else for(const job of jobs)job()
 }
 function parkVisitor(k,x,z,yaw,y,seat,table=false,role=null){
   const e=k.frame?.().elements
   if(!e||k.parent===k.scene)return
   const people=k.parent.userData.diners??=[]
   people.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,Math.atan2(e[8],e[10])+yaw,e[13]+y,seat,table,0,role!=='keys',role||(table?'diner':null)])
 }
 // A small grand and vocal stand on the east shoulder of the arch walk.
 // Frame origin is the pianist's hip projection, facing instrument +Z.
 function music(k,m){
   const T=k.T,B=k.box,R=k.rod,black=0x121316,brass=0xb9954f,copper=0xc77f45,alloy=0x8f8882
   const finish=m.lacquer??=new T.MeshStandardMaterial({color:0x17181c,roughness:.27,metalness:.24})
   const [x,z,a]=duo
   k.group(x,.012,z,a,()=>{
     parkVisitor(k,0,0,0,0,.457,false,'keys')
     parkVisitor(k,1.464,.105,-.233,0,0,false,'vocal')
     B(0,.403,0,.811,.108,.351,black)
     for(let s of [-1,1])for(let t of [-1,1])B(s*.332,.181,t*.122,.054,.369,.052,finish)
     // Bent rim, plate, treble cutaway and long bass strings.
     const casePath=[[-.731,.334],[.731,.334],[.731,1.078],[.693,1.175],[.576,1.262],[.425,1.331],[.323,1.428],[.234,1.645],[.12,1.846],[-.05,1.963],[-.231,2.019],[-.418,2.018],[-.571,1.981],[-.702,1.889],[-.731,1.741]]
     function shell(path,y,t,mat,slope=0){
       const shape=new T.Shape(path.map(([u,v])=>new T.Vector2(u,-v)))
       const g=new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false})
       g.rotateX(-PI/2).translate(.731,0,0).rotateZ(slope).translate(-.731,y,0)
       k.add(g,mat);g.dispose()
     }
     shell(casePath,.596,.098,finish)
     const lid=casePath.map(([u,v])=>[u,Math.max(.66,v)])
     shell(lid.map(([x,z])=>[x*.978,1.19+(z-1.19)*.971]),.694,.024,brass)
     shell(lid,.962,.041,finish,.571)
     const strip=(A,B1,y,w,h,c)=>{
       const [x,z]=A,[u,v]=B1
       B((x+u)*.5,y,(z+v)*.5,hypot(x-u,z-v)+.012,h,w,c,Math.atan2(z-v,u-x))
     }
     for(let i=0;i<lid.length;i++){
       const p=lid[i],q=lid[(i+1)%lid.length]
       strip(p,q,.824,.041,.253,finish)
       strip(p,q,.956,.049,.012,brass)
     }
     for(let j=0;j<28;j++){
       const u=j/27
       R(-.635+u*1.22,.737,.761,-.615+.796*u,.738,1.759-.605*u*u,.0029,copper,3)
     }
     for(let v of [.91,1.18,1.528])R(-.6,.755,v,v>1.32?.156:.487,.755,v-.145,.021,brass,5)
     R(.592,.9,1.047,.311,1.658,1.153,.019,black,7)
     for(const [u,v] of [[-.612,.462],[.612,.462],[-.37,1.79]]){
       B(u,.421,v,.099,.451,.105,finish)
       B(u,.224,v,.082,.251,.089,finish)
       B(u,.124,v,.097,.049,.087,brass)
       for(let s of [-1,1]){
         B(u+s*.047,.081,v,.017,.071,.089,brass)
         R(u+s*.037,.052,v,u+s*.067,.052,v,.052,black,10)
       }
     }
     for(let s of [-1,1]){
       B(s*.678,.774,.504,.091,.195,.334,finish)
       B(s*.074,.321,.694,.028,.628,.048,black)
     }
     B(0,.076,.688,.186,.049,.115,black)
     for(let j=-1;j<=1;j++)B(.052*j,.072,.601,.031,.027,.172,brass,0,.251)
     B(0,.718,.497,1.256,.045,.309,black)
     B(0,.797,.606,1.29,.141,.074,finish)
     B(0,.813,.566,1.236,.01,.009,brass)
     for(let i=0;i<52;i++){
       let u=.02388*(i-25.5)
       B(u,.751,.452,.0225,.032,.208,0xeee7da)
       if(i<51&&i%7!==1&&i%7!==4)B(u+.012,.777,.497,.0137,.028,.111,black)
     }
     B(0,1.003,.689,.646,.327,.028,black,0,.218)
     B(0,.862,.638,.658,.024,.13,finish)
     const score=m.score??=new T.MeshStandardMaterial({map:k.tex(432,243,c=>{
       c.fillStyle='#efe8d7';c.fillRect(0,0,432,243)
       c.fillStyle='#514841'
       const rnd=k.rng(1968)
       for(let page=0;page<2;page++){
         const u=page*216+13
         c.fillRect(u+62,9,65,3)
         for(let i=0;i<10;i++){
           const y=23+21*i
           for(let j=0;j<5;j++)c.fillRect(u,y+2*j,190,.64)
           for(let j=0;j<21;j++){
             const x=u+5+j*8.88,h=y+Math.floor(9*rnd())
             c.fillRect(x,h,3,1.89);c.fillRect(x+2,h-5,1,7)
           }
         }
       }
       c.fillStyle='#877f70';c.fillRect(214,0,2,243)
     })})
     k.plane(0,1.018,.667,.566,.293,score,PI,-.218)
     // Boom stand, a small amplified monitor and tip case.
     for(let i=0;i<3;i++){
       const a=i*TURNS/3
       R(1.364,.186,.511,1.364+.29*cos(a),.018,.511+.29*sin(a),.013,black,5)
     }
     R(1.364,.078,.511,1.364,1.383,.511,.016,black,7)
     R(1.364,1.388,.511,1.413,1.519,.353,.014,alloy,7)
     R(1.383,1.473,.41,1.421,1.542,.309,.033,black,7)
     k.sphere(1.421,1.542,.309,.041,.039,.042,alloy)
     B(-1.037,.231,.786,.338,.461,.322,black)
     for(let v of [.172,.363])R(-1.037,v,.939,-1.037,v,.955,v>.2?.06:.104,0x353839,13)
     for(let s of [-1,1]){
       let x=s===1?1.364:-1.037,z=s===1?.511:.786
       for(let j=1;j<=8;j++){
         const u=j/8,a=(s===1?1.364:-1.037)*(1-u)-.4*u,v=.562+.271*sin(u*8.+s)
         R(x,.009,z,a,.009,v,.005,black,3);x=a;z=v
       }
     }
     B(.743,.073,1.388,.521,.12,.349,0x1d1e21)
     B(.743,.134,1.388,.491,.006,.325,0x4a3030)
     B(.743,.256,1.226,.52,.328,.052,black,0,-.279)
     for(let i=0;i<6;i++)B(.567+.069*i,.141+i*.0017,1.397+.06*sin(i*4.2),.143,.001,.066,0x9caa87,i*1.84)
   })
 }
 // Two independent heads fit beneath the wrist trajectories of the
 // seated rig. Its changing elbow and wrist angles also fit hand drums.
 function percussion(k,m){
   const [x,z,a]=duo,T=k.T,R=k.rod,B=k.box
   const hardware=m.chrome??=new T.MeshStandardMaterial({color:0xa49b90,metalness:.51,roughness:.267})
   const skin=0xceb790,black=0x252321,ebony=0x19191b
   k.group(x,.012,z,a,()=>{
     k.group(congas[0],0,congas[1],congas[2],()=>{
       parkVisitor(k,0,0,0,0,.458,false,'keys')
       R(0,.375,0,0,.456,0,.182,ebony,14)
       R(0,.12,0,0,.376,0,.026,hardware,8)
       for(let j=0;j<3;j++){
         const t=j*TURNS/3+.427,dx=cos(t)*.179,dz=sin(t)*.179
         R(0,.229,0,dx,.024,dz,.014,hardware,6)
         R(dx,.048,dz,dx,.013,dz,.018,black,5)
       }
       for(let s of [-1,1]){
         const cx=.182*s,cz=.456+.026*s,h=.743+.015*s
         const shell=layer(k,m.solid),rnd=k.rng(s+278)
         const rows=[[.025,.098,.48],[.104,.113,.76],[.321,.149,.85],[.508,.171,.99],[.588,.171,1],[.666,.161,1],[h-.017,.149,.75]]
         const point=(i,y,r)=>[cx+cos(i*PI/9)*r,y,cz+sin(i*PI/9)*r]
         for(let j=0;j<18;j++){
           let col=new T.Color(s>0?0xab4b24:0xb75e29).multiplyScalar(.78+.36*rnd())
           for(let i=1;i<rows.length;i++){
             const [y,r,u]=rows[i-1],[Y,R,v]=rows[i]
             shell.q(point(j+1,y,r),point(j,y,r),point(j,Y,R),point(j+1,Y,R),col,unitUV,undefined,u,v)
           }
         }
         shell.flush()
         R(cx,.011,cz,cx,.064,cz,.113,black,14)
         R(cx,.082,cz,cx,.093,cz,.117,hardware,14)
         R(cx,h-.044,cz,cx,h-.014,cz,.159,hardware,18)
         R(cx,h-.021,cz,cx,h,cz,.149,skin,18)
         R(cx,h,cz,cx,h+.002,cz,.124,0xd5c2a0,18)
         for(let i=0;i<6;i++){
           const t=i*TURNS/6+s*.45,U=cx+.171*cos(t),V=cz+.171*sin(t)
           R(U,.48,V,U,.561,V,.011,black,5)
           R(U,.531,V,U,h-.041,V,.007,hardware,5)
           R(U,h-.076,V,U,h-.016,V,.015,hardware,5)
           R(U,h-.028,V,cx+.142*cos(t),h-.021,cz+.142*sin(t),.008,hardware,5)
         }
       }
       // Sequins and a wooden tambourine on the spare hard case.
       B(-.543,.153,.203,.318,.291,.334,black)
       B(-.543,.263,.203,.332,.013,.346,hardware)
       R(-.543,.304,.198,-.543,.352,.198,.136,0x804021,18)
       R(-.543,.352,.198,-.543,.359,.198,.131,skin,18)
       for(let j=0;j<8;j++){
         const u=-.543+.138*cos(PI*j/4),v=.198+.138*sin(PI*j/4)
         R(u,.328,v,u,.334,v,.024,hardware,6)
       }
     })
     for(const [u,v,role] of [[-.51,3.052,'view'],[.263,3.486,'photo'],[-2.521,2.746,'view'],[1.603,2.871,'view']])
       parkVisitor(k,u,v,Math.atan2(-.424-u,.551-v),0,0,false,role)
   })
 }
 // Three original prints and the artist's sign share a small paper atlas.
 // The ragged strokes are layered washes, with an offset graphite contour.
 function sketchbook(k,m){
   if(m.paper)return m.paper
   const atlas=k.paintSteps(768,512,function* studioWash(c){
     const r=k.rng(961)
     const line=(path,ink,width=1.5)=>{
       c.strokeStyle=ink;c.lineWidth=width;c.stroke(new Path2D(path))
     }
     const ink='#51463e',cold='#424f54',rust='#9d5640'
     function wash(path,col,n=7){
       const p=new Path2D(path)
       c.fillStyle=col
       for(let i=0;i<n;i++){
         c.save();c.globalAlpha=.189
         c.translate(7*(r()-.5),7*(r()-.5));c.fill(p);c.restore()
       }
     }
     const sky='M18 36Q61 22 114 34T218 22L236 158L31 207Z'
     c.fillStyle='#f6edd5';c.fillRect(0,0,768,512);c.lineCap='round'
     for(let i=0;i<3;i++){
       if(i)yield
       c.save();c.translate(i*256,0);c.beginPath();c.rect(14,14,228,310);c.clip()
       if(i!==1){
         wash(sky,i?'#afb4ac':'#94bcc5')
         for(let j=0;j<13;j++){
           let x=j*19,y=73+(i?60:0)+112*r(),w=13+r()*18
           wash('M'+x+' '+y+'h'+w+'v170h-'+w+'Z',j%3===0?rust:j%3===1?'#dca671':'#ae8670',6)
           c.fillStyle='#52505683'
           for(let a=0;a<3;a++)for(let b=1;b<10;b++)c.fillRect(x+3+a*w*.31,y+b*13,3,7)
         }
         wash('M-1 221L139 206L278 213L259 318H10Z',i?'#7a9aa5':'#b9ac98',9)
       }
       if(!i){
         const arch='M52 256L59 78L190 72L201 239L158 242L157 168C153 126 100 122 96 170L95 252Z'
         wash(arch,'#f3e7c9',16);line(arch,cold,1.86)
         wash('M46 109L196 101L199 108L51 117Z M57 170L94 167L97 174L53 173Z M157 163L193 161L195 167L157 170Z M99 150Q119 98 157 146L137 131L110 132Z','#78665d')
         line('M54 81L193 74 M49 105L203 99 M53 110L199 104 M54 117L192 112 M54 168L87 167Q125 76 165 165L196 161 M59 248L99 249 M162 234L206 238',cold,1)
         for(let j=0;j<8;j++)line('M'+(65+j*16)+' '+(114-j*.84)+'l5 4l4 -4',ink,2)
         for(let j=0;j<83;j++){
           const x=j%2?21+r()*34:195+r()*48,y=144+r()*74
           c.fillStyle=r()>.5?'#68794067':'#344e386e'
           c.beginPath();c.arc(x,y,5+r()*22,0,TURNS);c.fill()
         }
         for(let j=0;j<19;j++){
           const x=r()*238,y=241+52*r(),h=13+22*r()
           line('M'+x+' '+y+'l-2 -'+h,j%3===0?rust:cold,2+h*.086)
           line('M'+x+' '+y+'l3 5 M'+(x-1)+' '+(y-h-3)+'l0 -2',ink,2)
         }
       }else if(i===1){
         wash('M27 307Q39 234 99 207Q83 158 59 129L73 58L205 61Q196 167 166 206Q181 223 237 280L211 316Z','#d9b193')
         wash('M23 312Q53 231 87 226L169 285L199 244L236 288L227 323Z M65 187Q42 133 48 68Q78 10 139 29Q206 35 212 101L164 84L104 91L79 198Z',cold)
         line('M90 83Q164 100 193 64L180 128L202 159Q197 167 177 164L178 192Q162 226 108 194L79 158 M77 184Q63 122 102 149M147 126L164 119L178 125M85 199L163 274L186 232',ink,3)
         line('M142 112Q160 96 178 112 M151 124L163 127 M143 178L175 176L154 184',cold,5)
         for(let j=0;j<49;j++){
           let x=53+r()*77,y=41+r()*84
           line('M'+x+' '+y+'q39 -34 55 -14',j%2?ink:cold,1.4)
         }
       }else{
         const bridge='M149 253L149 78L157 61L182 57L188 68L199 55L215 61L219 243L205 242L201 107Q193 80 187 109L184 249L176 246L174 110Q165 76 159 111L160 247Z'
         wash(bridge,ink,10);line(bridge,ink)
         line('M18 216L248 117 M18 222L248 123',cold,5)
         line('M15 212Q124 158 152 67 M25 217Q131 177 213 59 M207 65Q218 84 253 104',ink,2)
         for(let j=0;j<20;j++)line('M'+(27+j*6)+' '+(210-j*2.6)+'l1 -'+(10+j*j*.211),ink,1)
         for(let j=0;j<67;j++)line('M'+(r()*217)+' '+(248+r()*61)+'l'+(12+27*r())+' -1',r()>.5?cold:'#e3c898',r()*2)
       }
       c.restore()
     }
     yield
     c.fillStyle=cold;c.textAlign='center'
     c.font='italic 15px Georgia'
     for(let i=0;i<3;i++)c.fillText(['Washington Square','Study in charcoal','East River'][i],i*256+128,342)
     c.fillStyle='#503c2d';c.font='bold 66px Georgia';c.fillText('SKETCHES',384,429)
     c.font='italic 37px Georgia';c.fillText('portraits   /   watercolors',384,481)
     for(let i=0;i<7301;i++){
       if(!(i%926))yield
       c.fillStyle=r()<.5?'#ffffdf59':'#604a3821'
       c.fillRect(r()*768,r()*512,.4+1.6*r(),.5+r())
     }
   },true)
   const paper=new k.T.MeshStandardMaterial({map:atlas,roughness:.956,vertexColors:true})
   k.phases(function publishSketchbook(){m.paper=paper})
   return paper
 }
 function portraitist(k,m){
   const T=k.T,B=k.box,R=k.rod,charcoal=0x413934,brass=0xa88a55,wood=0x96633f,pine=0xc49864,iron=0x333237
   const paints=[0x963325,0xb34d31,0xda9c32,0x667849,0x385542,0x476583,0x463e55,0x2f2a2c]
   const [x,z,a]=easel
   k.group(x,.012,z,a,()=>{
     const sheets=layer(k,sketchbook(k,m)),white=new T.Color(0xfffffb)
     // The artist is at the working side of the table. The display faces
     // visitors on the opposite side of the broad approach to the arch.
     parkVisitor(k,0,0,0,0,.463,true,'desk')
     parkVisitor(k,-.617,1.852,PI-.386,0,0,false,'view')
     parkVisitor(k,-1.296,1.202,PI-.883,0,0,false,'view')
     B(0,.446,0,.389,.034,.357,0x4b564c)
     for(let s of [-1,1]){
       R(s*.167,.011,-.172,s*.167,.443,.164,.017,iron,5)
       R(s*.167,.011,.172,s*.167,.443,-.164,.017,iron,5)
       R(s*.59,.021,.318,s*.506,.713,.743,.014,iron,5)
       R(s*.49,.736,.317,s*.608,.021,.763,.017,iron,5)
     }
     B(0,.741,.534,1.252,.044,.589,0x46584e)
     B(0,.529,.81,1.253,.429,.025,0x3c534b)
     B(0,.331,.823,1.247,.031,.017,0x9b704b)
     B(.438,.784,.44,.216,.043,.259,pine)
     for(let j=0;j<8;j++)B(.363+(j%4)*.047,.816,.375+.081*(j>>2),.039,.024,.066,paints[j])
     R(-.465,.757,.557,-.465,.89,.557,.052,0x657b71,10)
     for(let j=0;j<9;j++){
       const r=sin(j*5),u=cos(j*5),h=1.025+.047*sin(j)
       const X=-.465+.093*u,V=.557+.092*r
       R(-.465+.024*u,.852,.557+.024*r,X,h,V,.006,wood,5)
       R(X,h,V,X+.011*u,h+.024,V+.011*r,.007,paints[j%8],5)
     }
     B(.012,.769,.461,.344,.016,.381,wood)
     sheets.q([-.119,.78,.611],[.143,.78,.611],[.143,.78,.302],[-.119,.78,.302],white,[.334,.31,.666,.999])
     B(-.115,.792,.374,.018,.017,.237,charcoal,-.042)
     const panel=(x,y,z,w,h,pic,tilt=0)=>{
       const Q=(u,v)=>[x+w*u,y+cos(tilt)*h*v,z+sin(tilt)*h*v]
       const tex=pic<0?[.003,.004,.997,.302]:[pic/3+.001,.311,(pic+1)/3-.001,.999]
       sheets.q(Q(-.5,-.5),Q(.5,-.5),Q(.5,.5),Q(-.5,.5),white,tex)
     }
     panel(0,.56,.828,.795,.18,-1)
     // Stained poplar A-frame, retainer clamps and three removable prints.
     B(.922,1.21,.598,.507,.643,.052,wood,0,-.204)
     B(.922,1.206,.633,.452,.613,.015,0xeae0c5,0,-.204)
     R(.934,.009,.129,.934,1.306,.569,.014,wood,5)
     for(let s of [-1,1]){
       R(.932+s*.277,.01,.823,.934+s*.039,1.804,.467,.018,wood,5)
       B(.922+s*.135,1.518,.576,.037,.043,.021,charcoal,0,-.204)
       B(.922+s*.135,1.541,.585,.012,.037,.009,brass,0,-.204)
       B(.922+s*.133,.704,.712,.248,.337,.034,pine,0,-.204)
       panel(.922+s*.133,.704,.738,.232,.321,s>0?2:1,-.204)
     }
     panel(.922,1.206,.644,.439,.591,0,-.204)
     B(.927,.866,.699,.561,.046,.078,wood,0,-.204)
     B(.927,.518,.759,.615,.042,.076,wood,0,-.204)
     B(-.782,.16,.529,.296,.319,.502,0x693e2c)
     for(let s of [-1,1])B(-.782,.16,.529+s*.138,.304,.327,.019,0x43291b)
     R(-.841,.379,.529,-.719,.379,.529,.018,iron,6)
     sheets.flush()
   })
 }
 function games(k,m){
   const T=k.T,oak=0x365344,iron=0x26352e,B=k.box,stone=0xa39d91
   if(!m.checks)m.checks=new T.MeshStandardMaterial({roughness:.69,map:k.tex(256,256,c=>{
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       c.fillStyle=(i+j)%2?'#3d453f':'#d8cdc0';c.fillRect(i*32,j*32,32,32)
     }
     const r=k.rng(541);c.fillStyle='#21150824'
     for(let i=0;i<9000;i++)c.fillRect(r()*256,r()*256,1.75,1.42)
   })})
   const pieces=layer(k,m.solid)
   // The chess furniture is lower and narrower than the circular benches.
   // Recess the game into a dark pressed edge above the concrete pedestal,
   // black iron scroll supports and olive slats.
   const scroll=m.scroll??=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.47,roughness:.578,
     map:k.tex(224,192,c=>{
       c.strokeStyle='#26352e';c.lineCap='round';c.lineWidth=13
       c.beginPath();c.moveTo(12,185);c.bezierCurveTo(23,91,90,79,111,79)
       c.bezierCurveTo(160,79,194,118,210,185);c.stroke()
       for(let x of [63,161]){
         c.beginPath();c.arc(x,50,38,0,TURNS);c.stroke()
       }
       c.beginPath();c.moveTo(21,8);c.lineTo(203,8);c.stroke()
       c.beginPath();c.moveTo(8,171);c.lineTo(12,185);c.lineTo(28,185)
       c.moveTo(216,171);c.lineTo(210,185);c.lineTo(195,185);c.stroke()
     })})
   const brass=0xc4a474
   const random=k.rng(11409)
   let n=0
   for(let [x,z] of tables){
     B(x,.761,z,1.015,.086,.932,0x3a4944)
     B(x,.697,z,.96,.061,.873,0x415349)
     B(x,.806,z,.591,.004,.591,0xd6cec1)
     for(let s of [-1,1])for(let t of [-1,1]){
       B(x+.466*s,.805,z+.408*t,.019,.006,.019,0x8b8c7f)
     }
     B(x,.367,z,.327,.677,.345,stone)
     B(x,.028,z,.524,.058,.52,0x65625d)
     k.plane(x,.811,z,.574,.574,m.checks,0,-PI/2)
     for(let s of [-1,1]){
       const Z=z+s*.876
       for(let j=-1;j<=1;j++)B(x,.47,Z+.121*j,1.01,.046,.112,j===0?0x425b43:oak)
       for(let j=0;j<2;j++)B(x,.685+j*.133,Z+s*(.192+.024*j),1.02,.11,.051,j===1?0x344f42:oak,0,s*.19)
       for(let t of [-.351,.351]){
         k.plane(x+t,.209,Z,.478,.408,scroll,PI*.5)
         B(x+t,.418,Z,.063,.068,.44,iron)
         B(x+t,.602,Z+s*.195,.058,.46,.066,iron,0,s*.19)
         for(let j=0;j<2;j++)B(x+t,.684+j*.134,Z+s*(.163+.024*j),.021,.021,.01,0x8b8c7f)
       }
       if(n===3||n===7||n===10){
         parkVisitor(k,x+s*.077,Z,s>0?PI+.069:.069,0,.493,true)
         if(s===1){
           B(x+.379,.86,z,.135,.111,.201,0x722e20)
           for(const a of [-1,1]){
             B(x+.309,.859,z+a*.05,.012,.068,.079,0xded8b3)
             B(x+.379,.927+.009*a,z+a*.05,.046,.029,.042,0x2c2523)
           }
         }
         const bottle=(dy)=>[x-.384,.804+dy,z+s*.325],paper=new T.Color(s>0?0xbddae4:0xf0e6d5)
         pieces.tube(bottle(0),bottle(.13),.037,.039,paper,8)
         pieces.tube(bottle(.13),bottle(.173),.039,.016,paper,8)
         pieces.tube(bottle(.173),bottle(.196),.016,.016,new T.Color(0x23669e),8)
         for(let j=0;j<8;j++)for(let pawn of [0,1]){
           // Three different opening positions, white on the south side.
           const file=n===3?4:n===7?(s===1?4:2):3
           const develop=n!==7&&!pawn&&j===(s===1?6:1)
           const advance=pawn&&j===file?2:develop?2:0
           const u=x+(j-3.5+(develop?-s:0))*.07175+.003*(random()-.5)
           const a=z+s*(3.5-pawn-advance)*.07175+.003*(random()-.5)
           const color=new T.Color(s>0?0xf1d6ac:0x211917),h=pawn?.053:[.071,.079,.087,.094,.101,.087,.079,.071][j]
           const pt=(t,lean=0)=>[u,.812+h*t,a-s*lean]
           const rook=j===0||j===7,knight=j===1||j===6
           pieces.tube(pt(0),pt(.165),.024,.021,color,6)
           pieces.tube(pt(.165),pt(.621),.021,.008,color,5)
           if(!pawn&&knight){
             pieces.tube(pt(.54),pt(.94,.003),.014,.012,color,5)
             pieces.tube(pt(.91),pt(.756,.023),.012,.009,color,5)
           }else{
             pieces.tube(pt(.621),pt(.827),.008,pawn?.013:.017,color,5)
             pieces.tube(pt(.827),pt(1),pawn?.013:.017,!pawn&&rook?.018:.002,color,5)
             if(!pawn&&rook)B(u,.814+h,a,.03,.006,.03,s>0?0xd9b785:0x31241c)
             if(!pawn&&j===4)B(u,.812+h,a,.018,.005,.006,brass)
           }
         }
       }
     }
     n++
   }
   pieces.flush()
 }
 function playHills(k,sod,solid,detail){
   const color=hex=>new k.T.Color(hex),grass=color(0x275337),rim=color(0x244634),pole=color(0x1f3631),rope=color(0x292e29)
   const n=detail?32:18,count=detail?7:4
   for(const [X,Z,w,d,h] of hills){
     const top=sod.v([X,h+.017,Z],[0,1,0],grass,0,0,1.144)
     for(let i=1;i<=count;i++){
       const r=i/count,y=.017+h*(1-r*r)**2
       for(let j=0;j<n;j++){
         const t=j*TURNS/n,u=cos(t)*r,v=sin(t)*r
         const a=4*h*u*(1-r*r)/w,b=4*h*v*(1-r*r)/d,D=hypot(a,1,b)
         const o=sod.v([X+w*u,y,Z+d*v],[a/D,1/D,b/D],i===count?rim:grass,0,0,1.134-.291*r)
         const p=o+(j+1<n?1:1-n)
         if(i===1)sod.indices.push(top,p,o)
         else sod.indices.push(o-n,p-n,p,o-n,p,o)
       }
     }
   }
   // Low suspended web over the central turf mound, based on the AIA
   // New York opening photographs. The circuit of the hills stays clear.
   const at=(u,v)=>[-103.67+u*2.47,1.762-.358*(1-u*u)-.078*(1-v*v),95.55+v*1.12]
   for(let s of [-1,1])for(let j of [-1,0,1]){
     const [x,y,z]=at(s,j)
     solid.tube([x,.016,z],[x,y+.342,z],.067,.065,pole,9)
     solid.tube([x,y-.045,z],[x,y+.078,z],.093,.093,color(0x55544a),8)
     solid.tube([x,y+.316,z],[x,y+.376,z],.081,.011,pole,9)
   }
   if(!detail)return
   for(let a=-4;a<=4;a++)for(let b=-2;b<=2;b++){
     const p=at(a/4,b/2)
     if(a<4)solid.tube(p,at((a+1)/4,b/2),.018,.018,rope,4)
     if(b<2)solid.tube(p,at(a/4,(b+1)/2),.017,.017,rope,4)
     if(a!==4&&a!==-4)solid.tube([p[0],p[1]-.031,p[2]],[p[0],p[1]+.031,p[2]],.039,.032,color(b===0?0xb1a658:0x485854),5)
   }
 }
 // A ribbed inset and rounded ogee cap frame each inward bronze nozzle.
 // Profile in section looking down the jet, with an inset rear drain.
 function pilaster(k,m){
   const stone=layer(k,m.solid),body=new k.T.Color(0x746f67),warm=new k.T.Color(0x8a8279)
   const edge=new k.T.Color(0x8b877e),shade=new k.T.Color(0x463f36)
   const sections=[
     [.003,.517,.674,shade],[.183,.506,.667,body],[.203,.494,.652,warm],
     [.368,.486,.647,body],[.403,.514,.667,shade],[.427,.532,.684,body],
     [.471,.529,.681,edge],[.519,.494,.657,warm],[.553,.438,.607,body],
     [.592,.413,.588,shade],[.803,.386,.549,body],[.857,.414,.587,warm],
     [.895,.466,.616,shade],[.951,.476,.629,body],[1.003,.465,.604,edge],
     [1.026,.417,.552,warm],[1.037,.345,.492,shade],[1.083,.315,.473,body],
     [1.126,.331,.494,warm],[1.149,.293,.457,edge]]
   const at=([y,w,d],i)=>{
     const a=PI*.5*Math.floor(i/2),t=a+PI*.5*(i%2)
     return [(w-.031)*Math.sign(cos(a+.7))+.031*cos(t),y,(d-.031)*Math.sign(sin(a+.7))+.031*sin(t)+.027]
   }
   for(let j=1;j<sections.length;j++)for(let i=0;i<8;i++){
     const A=sections[j-1],B=sections[j],b=(i+1)%8
     stone.q(at(A,i),at(B,i),at(B,b),at(A,b),B[3])
   }
   const roof=sections[sections.length-1]
   for(let j=1;j<7;j++)stone.q(at(roof,0),at(roof,j+1),at(roof,j),at(roof,0),edge,unitUV,[0,1,0])
   const B=k.box,R=k.rod
   const recess=0x332f2a,lip=0x79736a,base=0x625e56
   B(0,.709,-.565,.593,.253,.063,recess,0,.172)
   for(let i=-5;i<6;i++){
     B(i*.049,.713,-.593,.022,.221,.042,i%2?base:lip,0,.171)
   }
   for(let s of [-1,1]){
     B(.327*s,.707,-.558,.09,.287,.069,lip,0,.177,-.068*s)
     B(.388*s,.711,.013,.044,.22,.941,base,0,0,s*.123)
     B(.41*s,.711,.013,.033,.133,.846,0x585449,0,0,s*.123)
     B(0,.708+.127*s,-.591+.028*s,.627,.038,.047,lip)
   }
   R(0,.772,.568,0,.772,.672,.148,0x524c3e,14)
   R(0,.772,.672,0,.774,.699,.112,0x6b6554,12)
   R(0,.782,.694,0,.836,.74,.077,0x42554b,10)
   R(0,.825,.738,0,.868,.786,.053,0x22332b,8)
   for(let i=0;i<6;i++){
     let t=i*PI/3,x=.128*cos(t),y=.772+.128*sin(t)
     R(x,y,.668,x,y,.691,.013,0x908571,5)
   }
   stone.flush()
 }
 function sumpDrains(k,m){
   const grill=layer(k,m.solid),iron=new k.T.Color(0x484847),slit=new k.T.Color(0x22221f),brass=new k.T.Color(0x645e4e)
   for(let j=0;j<8;j++){
     const a=(j+.216)*PI/4,x=F[0]+cos(a)*12.396,z=F[1]+sin(a)*12.396
     const P=(t,r,y)=>[x+r*cos(t),y,z+r*sin(t)]
     for(let i=0;i<18;i++){
       const t=i*PI/9,b=t+PI/9
       grill.q(P(t,.005,.023),P(b,.005,.023),P(b,.149,.023),P(t,.149,.023),slit)
       grill.q(P(t,.147,.024),P(b,.147,.024),P(b,.171,.024),P(t,.171,.024),iron)
       grill.q(P(t,.171,.024),P(b,.171,.024),P(b,.179,.021),P(t,.179,.021),brass)
       grill.q(P(t,.039,.024),P(t+.164,.039,.024),P(t+.164,.146,.024),P(t,.146,.024),iron)
       grill.q(P(t,.005,.025),P(b,.005,.025),P(b,.039,.025),P(t,.039,.025),brass)
     }
   }
   grill.flush()
 }
 function grounds(k,m,lod,managed){
   const {T}=k,rng=k.rng(2533),solid=layer(k,m.solid),plaza=layer(k,m.plaza),sod=layer(k,m.green),pool=layer(k,m.pool)
   const rill=layer(k,m.rill),fence=layer(k,m.fence),splash=layer(k,m.splash),leaf=layer(k,managed?m.solid:(m.foliage??=m.fallbackAtlas())),detail=lod===0,mid=lod<2
   const rim=layer(k,m.rim)
   const q=solid.q,C=hex=>new T.Color(hex),gray=C(0x747171),iron=C(0x212628),ballast=C(0x534d48),flag=C(0x938e8a)
   let white=C(0xffffff)
   const garden=detail&&!managed&&window.CityBotanical(k,{name:'Washington Square',seed:85251})
   const planted=[]
   const polar=(t,r,y)=>[F[0]+r*cos(t),y,F[1]+r*sin(t)]
   function disc(sheet,h,r,c,n){
     const up=[0,1,0]
     sheet.v(polar(0,0,h),up,c,0,0)
     for(let j=0;j<=n;j++){
       const a=j*TURNS/n
       sheet.v(polar(a,r,h),up,c,r*cos(a),r*sin(a))
       if(j)sheet.indices.push(0,j+1,j)
     }
   }
   function pathEdges(){
     if(mid){
       disc(plaza,.019,33.64,flag,102)
       // A rebated plinth, a single course of split-face stone and a
       // bullnose with a narrow polished return. Keep the silhouette at
       // middle distance even when the blocks and tree grates disappear.
       const profile=detail?[
         [-.301,0,.34],[-.301,.091,.7],[-.338,.106,.68],[-.338,.35,.92],
         [-.317,.361,.58],[-.316,.384,.5],[-rimHalf,.398,.79],
         [-rimHalf,.474,.99],[-.351,.488,1.16],[-.331,.494,1],
         [.331,.494,1],[.351,.488,1.16],[rimHalf,.474,.99],
         [rimHalf,.398,.79],[.316,.384,.5],[.317,.361,.58],[.338,.35,.92],
         [.338,.106,.68],[.301,.091,.7],[.301,0,.34]]:
         [[-.34,0,.6],[-.34,.494,.9],[.34,.494,.9],[.34,0,.6]]
       const seated=[[2,3,25],[11,12,27],[1,2,20],[10,28,29],[2,23],[3,4,26],[1,2,22],[10,11,27]]
       const fn=k.rng(77301),stone=C(0x635e59),face=C(0x716c68),seal=C(0x373431)
       for(const [index,{N,at,outward}] of rimRuns.entries()){
         for(let j=0;j<N;j++){
           const jnt=detail&&(j<=5||j>=N-6||j>8&&j<23&&j%2===0)
           const tint=.915+.153*fn()
           for(let i=1;i<profile.length;i++){
             const [r,h,l]=profile[i-1],[R,H,L]=profile[i]
             const a=at(j,r,h),b=at(j+1,r,h),c=at(j+1,R,H),d=at(j,R,H)
             const slab=i>5&&i<15?face:stone
             if(!jnt){q(a,b,c,d,slab,unitUV,undefined,l*tint,L*tint);continue}
             const v=.011
             const A=a.map((n,j)=>n+(b[j]-n)*v),D=d.map((n,j)=>n+(c[j]-n)*v)
             q(a,A,D,d,seal,unitUV,undefined,l,L)
             q(A,b,c,D,slab,unitUV,undefined,l*tint,L*tint)
           }
         }
         for(const j of [0,N]){
           const mid=profile.length/2
           for(let i=1;i<mid;i++){
             const point=t=>at(j,...profile[t])
             const A=point(i-1),B=point(profile.length-i),C=point(profile.length-i-1),D=point(i)
             if(j===0)q(B,A,D,C,stone)
             else q(A,B,C,D,stone)
           }
         }
         if(detail)for(const j of seated[index]){
           // On the front edge, feet towards the pool. The cove itself
           // stays empty on its narrowest axis beside the outer walk.
           const [x,,z]=at(j,-.175,0),n=outward[j]
           parkVisitor(k,x,z,Math.atan2(-n[0],-n[1])+(fn()-.5)*.22,.019,.475)
         }
       }
       if(detail)for(const [x,z,d] of wells){
         const pt=(a,r,h)=>[x+cos(a)*r,h,z+sin(a)*r]
         const c=C(0x484440),oxide=C(0x574b40),grate=C(0x262424),mulch=C(0x564335)
         const size=d===4?.69:.906
         const hub=Math.max(.191,.096+d*.016)
         for(let j=0;j<40;j++){
           const a=j*TURNS/40,b=(j+1)*TURNS/40
           const slab=(r,R,y,Y,col,g=1,h=1,aa=a,bb=b)=>q(pt(aa,r,y),pt(bb,r,y),pt(bb,R,Y),pt(aa,R,Y),col,unitUV,undefined,g,h)
           slab(.026,hub,.029,.027,mulch,.34,.66+fn()*.38)
           slab(hub,size,.032,.033,grate,.55,.6)
           slab(size,size+.092,.043,.021,j%5===0?stone:face,.73,.82)
           slab(hub,hub+.031,.042,.043,oxide)
           slab(size-.052,size,.043,.043,c)
           slab(hub+.031,size-.052,.043,.043,c,.58+fn()*.3,1,a+.035,b-.035)
           slab((hub+size)/2-.014,(hub+size)/2+.014,.049,.049,oxide)
         }
       }
       // On-axis approach and landing continue across the city path cutout.
       plaza.q([-13.75,.012,29],[14.72,.012,29],[14.72,.012,-11.1],[-13.75,.012,-11.1],flag,[-14.45,-27.1,14.02,-67.2])
       for(const [bedIndex,outline] of beds.entries()){
         const shape=outline.map(([x,z])=>new T.Vector2(x,z))
         const ids=T.ShapeUtils.triangulateShape(shape,[]),sign=Math.sign(T.ShapeUtils.area(shape)),jitter=k.rng(5500+outline.length)
         const c=C(0x6c8744).multiplyScalar(.87+rng()*.21)
         // Reverse winding to put the lawn's illuminated side upward.
         for(let [a,b,d] of ids){
           const j=sod.vertexCount
           for(const n of [a,d,b])sod.v([shape[n].x,.008,shape[n].y],[0,1,0],c,0,0)
           sod.indices.push(j,j+1,j+2)
         }
         if(detail){
           // Share both mitre endpoints. Overlapping square ends on the
           // same flat datum can flicker along the angled planting beds.
           const joins=outline.map(([x,z],j)=>{
             const [u,v]=outline[(j+outline.length-1)%outline.length]
             const [X,Z]=outline[(j+1)%outline.length]
             const d=Math.max(.001,hypot(x-u,z-v)),D=Math.max(.001,hypot(X-x,Z-z))
             const nx=(z-v)/d,Nx=(Z-z)/D,nz=(u-x)/d,Nz=(x-X)/D
             const f=Math.min(.074/(Math.max(.124,1+nx*Nx+nz*Nz)),.195,.44*Math.min(d,D))
             const du=f*(nx+Nx),dv=f*(nz+Nz)
             return [[x-du,.051,z-dv],[x+du,.051,z+dv]]
           })
           for(let j=0;j<outline.length;j++){
             let [x,z]=outline[j],[X,Z]=outline[(j+1)%outline.length]
             const dx=X-x,dz=Z-z,r=hypot(dx,dz)
             if(r<.03)continue
             const [startL,startR]=joins[j],[endL,endR]=joins[(j+1)%joins.length]
             q(startL,endL,endR,startR,gray)
             const a=[x,-.175,z],b=[X,-.175,Z],c=[X,.051,Z],d=[x,.051,z]
             q(a,b,c,d,ballast);q(d,c,b,a,ballast)
             const toPool=hypot(x-F[0],z-F[1]),toPath=hypot(X-F[0],Z-F[1])
             if((Math.abs(toPool-33.75)<.72&&Math.abs(toPath-33.75)<.72||Math.abs(x)<16.7&&Math.abs(X)<16.7&&Z<26||hypot(x+131,z-101)<19||bedIndex>=12)&&r>.26){
               fence.q([x,.048,z],[X,.048,Z],[X,.874,Z],[x,.874,z],iron,[0,0,Math.max(1,Math.round(r/1.713)),1])
               // Pale oakleaf panicles, grass-like border plants and
               // occasional red/gold perennials. Retain the fence breaks.
               // https://www.washingtonsqpark.org/interests/horticulture
               if(!managed)for(let row=0;row<2;row++){
                 const count=Math.ceil(r/(row?.96:.5))
                 for(let slot=0;slot<count;slot++){
                   const h=(slot+.38+.24*jitter())*r/count
                   const f=sign*((row?1.26:.49)+jitter()*(row?.21:.1))
                   const u=x+(dx*h-dz*f)/r,v=z+(dz*h+dx*f)/r
                   const width=row?1.214+.338*jitter():.524+.063*jitter()
                   const gap=.742*width
                   if(!CityGeo.contains(outline,u,v)||hypot(u-F[0],v-F[1])<33.68+gap)continue
                   if(groves.some(([tx,tz,d])=>(tx-u)**2+(tz-v)**2<(.405+.011*d+.23*width)**2))continue
                   if(planted.some(([tx,tz,w])=>(tx-u)**2+(tz-v)**2<(.258*(w+width))**2))continue
                   if(outline.some(([tx,tz],n)=>{
                     const [ax,az]=outline[(n+1)%outline.length],a=ax-tx,b=az-tz
                     const t=clamp(((u-tx)*a+(v-tz)*b)/(a*a+b*b||1),0,1)
                     return (tx+a*t-u)**2+(tz+b*t-v)**2<gap*gap
                   }))continue
                   planted.push([u,v,width])
                   const drift=sin(u*.59+.31*v)+.34*sin(v*.76-u*.22)
                   if(row){
                     const species=drift>-.11?'oakleaf':'laurel'
                     garden.add(species,u,.009,v,width,.87+.45*jitter(),drift>.76?0xffefd6:0xe6e4ae)
                   }else garden.add(drift>0?'grass':'perennial',u,.009,v,width,.421+.364*jitter(),
                     drift>0?0xc3aedd:drift<-.85?0xd54b46:0xecbb52)
                 }
               }
             }
           }
         }
       }
     }
     // WSPC's aerial view shows eight inward spouts on pilasters, three
     // shallow treads and a separate circular platform around the nozzles.
   }
   function graniteBasin(){
     const N=detail?104:48
     const profile=detail?[
       [9.71,.213],[9.71,.257],[9.736,.271],[10.148,.271],[10.176,.298],[10.176,.379],
       [10.214,.394],[10.592,.394],[10.633,.415],[10.677,.474],[10.688,.531],[10.718,.561],
       [10.897,.561],[10.963,.548],[11.493,.548],[11.57,.531],[11.625,.497],[11.659,.439],
       [11.656,.394],[11.612,.369],[11.541,.349],[11.515,.322],[11.524,.238],[11.556,.184],
       [11.59,.152],[11.59,.122],[11.569,.097],[11.569,.0]]:
       [[9.71,.213],[9.71,.278],[10.62,.28],[10.62,.55],[11.62,.55],[11.62,0]]
     for(let i=0;i<N;i++){
       const a=i*TURNS/N,b=(i+1)*TURNS/N
       const c=C(0x676661).multiplyScalar(.863+.206*rng())
       for(let j=1;j<profile.length;j++){
         const [r,y]=profile[j-1],[R,Y]=profile[j]
         const light=R===r?.782:Y===y?1:1.216
         rim.q(polar(a,r,y),polar(b,r,y),polar(b,R,Y),polar(a,R,Y),c,[a,r,b,R],undefined,light)
       }
     }
     disc(pool,.235,9.729,white,N)
     // The wet granite hub is large enough to read between the jets.
     const disk=C(0x494039)
     solid.tube(polar(0,0,.221),polar(0,0,.364),1.364,1.364,disk,40)
     solid.tube(polar(0,0,.364),polar(0,0,.391),1.364,1.333,C(0x776f64),40)
     for(let i=0;i<40;i++){
       const a=i*PI/20,b=a+PI/20
       q(polar(a,.111,.391),polar(b,.111,.391),polar(b,1.334,.391),polar(a,1.334,.391),disk)
     }
     if(detail)for(const t of [.38,.45,1.214,1.273,2.038,2.11,2.845,3.821,4.043,4.361,5.134,5.197,5.86]){
       const [x,,z]=polar(t,11.435,0)
       parkVisitor(k,x,z,PI*.5-t,.019,.532)
     }
   }
   function granitePosts(){
     if(!detail)return
     for(let j=0;j<8;j++){
       const a=TURNS*j/8,[x,,z]=polar(a,11.161,0)
       k.group(x,0,z,-PI*.5-a,()=>pilaster(k,m))
     }
     sumpDrains(k,m)
   }
   function fountainJets(){
     const copper=C(0x675842)
     if(mid){
       const eco=k.eco,scale=detail?(eco?.628:1):.217
       function droplets(x,y,z,dir,vertical,breadth,count,width,wind,scatter=.074){
         for(let i=0;i<Math.ceil(count*scale);i++){
           const a=dir+(rng()-.5)*wind,s=breadth*(.74+rng()*.48)
           const v=vertical*(.858+.223*rng()),speed=hypot(v,s)
           const vel=[cos(a)*s/speed,v/speed,sin(a)*s/speed]
           const phase=rng(),pos=[x+(rng()-.5)*scatter,y+phase*v*v/19.62,z+(rng()-.5)*scatter]
           // Store flight time in signed U. World altitude must not affect when
           // a particle returns to the same shallow pool.
           const period=(v+Math.sqrt(v*v+19.62*(y-.235)))/9.81
           splash.q(pos,pos,pos,pos,{r:speed,g:phase,b:width*(.46+.99*rng())},[-period,-1,period,1],vel)
         }
       }
       function jet(x,y,z,a,vertical,breadth,width){
         const life=(vertical+Math.sqrt(vertical*vertical+19.62*(y-.235)))/9.81
         const n=detail?eco?23:35:14,vel=[cos(a),0,sin(a)],attrib={r:vertical,g:breadth,b:width}
         for(let j=0;j<=n;j++){
           const f=j/n,t=f*life
           const p=[x+cos(a)*breadth*t+.078*t*t,y+vertical*t-4.905*t*t,z+sin(a)*breadth*t]
           const i=rill.v(p,vel,attrib,f,-1)
           rill.v(p,vel,attrib,f,1)
           if(j)rill.indices.push(i-2,i-1,i,i,i-1,i+1)
         }
       }
       for(let j=0;j<8;j++){
         const a=TURNS*j/8
         const [x,,z]=polar(a,.452,0),[X,,Z]=polar(a,10.386,0)
         solid.tube([x,.386,z],[x,.452,z],.098,.072,copper,9)
         jet(X,.872,Z,a+PI,4.84,4.517,.021)
         droplets(X,.869,Z,a+PI,4.87,4.55,72,.014,.018)
         jet(x,.449,z,a,10.74,2.172,.047)
         droplets(x,.449,z,a,10.69,2.231,204,.026,.214)
         droplets(x,.449,z,a,10.62,2.204,39,-.193,.189)
         if(j%2===0)jet(F[0],.454,F[1],a,12.92,.168,.079)
         droplets(F[0],.446,F[1],a,12.97,.421,194,.029,.811)
         droplets(F[0],.446,F[1],a,12.68,.532,63,-.234,.651)
         const [u,,v]=polar(a,5.38,0)
         droplets(u+.092,.248,v,a,1.67,.73,80,.024,TURNS,.583)
         droplets(u+.092,.251,v,a,1.916,.793,18,-.132,TURNS,.473)
       }
       solid.tube(polar(0,0,.372),polar(0,0,.464),.321,.226,iron,24)
     }
   }
   function parkSurfaces(){
     // Inventory crowns. Azure sky peeks through the irregular clusters,
     // with lower surfaces shaded even outside the sun's shadow coverage.
     const treeBatch=detail&&k.world?.motion?.t?.planted,grove=[]
     if(!managed)for(let [x,z,d,kind] of groves){
       if(!mid&&d<29)continue
       const scale=Math.sqrt(Math.min(1.44,d*.0254))
       const conifer=kind===1,small=kind===2
       const h=(3.52+13.61*scale)*(small?.62:1)*(.89+.29*rng())
       const radius=h*(conifer?.219:small?.49:.399)*(.84+.26*rng())
       const bark=C(kind===4?0x827763:0x493d31),hue=C([0xdaf2ca,0xa7c5b1,0xe6e6cb,0xfff297,0xc6d6c9][kind]).multiplyScalar(.84+rng()*.27)
       const r=Math.max(.061,d*.0127),a=rng()*TURNS
       const main=[x+.051*h*cos(a),h*.41,z+.051*h*sin(a)]
       const head=[main[0],h*.94,main[2]]
       const local=hypot(x,z-37)<77
       if(treeBatch&&!conifer){
         const species=[4,0,2,3,6][kind]
         // Match the existing crown envelope and collar. Retain all
         // recorded conifers and every site's original distant geometry.
         grove.push([x,.008,z,h*1.103,radius*1.21,r*2.59,species,a])
         for(let n=0;n<(local?80:36);n++)rng() // deterministic tree stream
         continue
       }
       if(detail){
         const fork=[x+.033*cos(a),.417,z+.033*sin(a)]
         solid.tube([x,-.179,z],fork,r*1.55,r*1.11,bark,local?7:5,.46,.79)
         solid.tube(fork,main,r*1.11,r*.695,bark,local?8:5)
         solid.tube(main,head,r*.697,.044,bark,4)
       }else if(mid)solid.tube([x,-.16,z],[x,h*.64,z],r*1.15,r*.35,bark,4)
       const arms=detail?(local?10:6):mid?4:2
       for(let j=0;j<arms;j++){
         const u=(j+.5)/arms,angle=a+j*2.405
         const reach=(conifer?1-u:.55+.31*sin(PI*u))*radius
         const dx=cos(angle),dz=sin(angle)
         const X=main[0]+dx*reach,Y=h*((conifer?.285:.453)+u*(conifer?.63:.41)),Z=main[2]+dz*reach
         if(detail){
           const limb=[X-.21*reach*dx,Y-.079*h,Z-.21*reach*dz]
           const base=[main[0],main[1]+u*.29*h,main[2]]
           solid.tube(base,limb,r*(.463-.27*u),.035,bark,4)
           if(local)solid.tube(limb,[X,Y,Z],.048,.019,bark,3)
         }
         const count=detail?(local?4:3):mid?2:1
         for(let l=0;l<count;l++){
           const t=angle+l*1.42,L=radius*(detail?(local?1.08:1.24):1.82)*(.81+rng()*.27),U=(l%2?.33:1)
           const R=Math.floor(rng()*4),u0=R%2*.5,v0=(R>>1)*.5
           const coords=[u0+.006,v0+.006,u0+.494,v0+.494]
           const point=(s,q)=>[X+L*(s*.51*cos(t)-U*.47*dx+sin(t)*q*(l===2?.85:.18)),Y+L*(q*(l===2?.42:conifer?1.4:.86)+s*.149+.097),Z+L*(s*.51*sin(t)-U*.47*dz-cos(t)*q*(l===2?.85:.18))]
           const n=[dx*.32,.946,dz*.32]
           leaf.q(point(-1,-.51),point(1,-.51),point(1,.57),point(-1,.57),hue,coords,n,.49+.22*u,.704+.37*u)
         }
       }
     }
     if(!managed&&treeBatch)treeBatch(grove,{name:'Washington Square'})
     if(mid)playHills(k,sod,solid,detail)
     for(const surface of [sod,plaza,solid,leaf,pool,rim,rill,splash,fence])surface.flush()
   }
   const jobs=[pathEdges,graniteBasin,granitePosts,fountainJets,parkSurfaces]
   if(detail)jobs.push(
     function chessTables(){if(!managed)garden.flush();games(k,m)},
     function grandPiano(){music(k,m)},
     function rhythmSection(){percussion(k,m)},
     function studioPaint(){sketchbook(k,m)},
     function artistCorner(){portraitist(k,m)})
   if(k.phases)k.phases(...jobs)
   else for(let job of jobs)job()
 }
 function furniture(k,m,lod){
   if(lod>0)return
   const B=k.box,rod=k.rod,post=0x272c2a,board=0x465444,cap=0x4b584d
   const globe=k.mat(0xe8e0c8,.37),T=k.T
   k.night?.tint(globe,'lantern',1.37)
   const shape=new T.LatheGeometry([[0,0],[.25,0],[.25,.149],[.19,.181],[.173,.56],[.114,.709],[.079,.81],[.061,3.86],[.117,3.95],[.117,4.05],[.227,4.18],[.235,4.214]].map(q=>new T.Vector2(...q)),9)
   function lantern(x,z){
     k.group(x,.014,z,0,()=>{
       k.add(shape,post)
       k.sphere(0,4.438,0,.241,.257,.241,globe)
       k.night?.light(0,4.19,0,0xffdfa9,1.34,'globe')
       for(let i=0;i<4;i++){
         const a=PI*(.25+.5*i),x=cos(a)*.589,v=sin(a)*.589
         rod(0,3.741,0,x,3.741,v,.041,post,6)
         rod(x*.084,3.289,v*.084,x*.84,3.743,v*.84,.029,post,6)
         rod(x*.13,3.995,v*.13,x*.61,3.741,v*.61,.018,cap,5)
         rod(x,3.609,v,x,3.854,v,.062,post,7)
         rod(x,3.839,v,x,3.904,v,.116,cap,8)
         k.sphere(x,4.078,v,.188,.199,.188,globe)
       }
     })
   }
   function seat(x,z,yaw){
     k.group(x,0,z,yaw,()=>{
       for(let i=0;i<5;i++)B(0,.466,.231-i*.104,2.37,.053,.095,i%2?board:cap)
       for(let i=0;i<4;i++)B(0,.559+i*.106,-.243-i*.019,2.37,.097,.051,i===2?board:cap,0,-.169)
       for(let a of [-.887,.887]){
         B(a,.424,.01,.061,.074,.58,post)
         B(a,.643,-.269,.059,.548,.058,post,0,-.17)
         B(a,.217,0,.069,.415,.09,post)
         B(a,.052,0,.082,.078,.422,post)
         B(a,.662,-.045,.054,.056,.414,post)
         B(a,.576,.148,.04,.184,.046,post)
       }
     })
   }
   for(let i of [5,9,13,17,21,26,30,34,38,42,46,50,56,60,64,68,72,87,91,95]){
     const a=i*TURNS/108,x=F[0]+32.18*cos(a),z=F[1]+32.18*sin(a)
     if(!groves.some(([u,v])=>hypot(x-u,z-v)<1.5))seat(x,z,Math.atan2(-cos(a),-sin(a)))
   }
   for(let a of litPosts)lantern(F[0]+17.73*cos(a),F[1]+17.73*sin(a))
   // Fit each base behind the stone without covering the tree grating.
   for(const [index,a] of [.167,1.14,2.098,2.963,3.405,4.219,5.186,5.98].entries()){
     lantern(F[0]+30.92*cos(a),F[1]+30.92*sin(a))
     if(index===0||index===3||index===5||index===7){
       const x=F[0]+31.47*cos(a+.038),z=F[1]+31.47*sin(a+.038)
       rod(x,.019,z,x,.851,z,.266,post,13)
       rod(x,.849,z,x,.861,z,.302,0x171819,14)
       for(let i=0;i<13;i++){
         const angle=TURNS*i/13
         rod(x+.241*cos(angle),.091,z+.241*sin(angle),x+.296*cos(angle),.86,z+.296*sin(angle),.019,cap,4)
       }
     }
   }
   for(let s of [-1,1]){
     for(let z of [7.4,13.6,19.8])seat(.5+s*13.46,z,-s*PI*.5)
     for(let z of [4.35,23.6])lantern(.5+s*12.86,z)
   }
   // Freestanding interlocking steel barriers return around the four pier
   // ends. The jambs, centre line and circular platform are wide open.
   const steel=layer(k,m.solid),C=h=>new T.Color(h)
   const zinc=C(0xb1b2ac),dipped=C(0x828789),capstone=C(0xa69e8d)
   const tube=(a,b,d,col=zinc)=>steel.tube(a,b,d,d,col,6,.86,1.04)
   function guard(x,z,L,yaw,seed){
     const c=cos(yaw),s=sin(yaw),pt=(u,h,v=0)=>[x+c*u+s*v,.012+h,z-s*u+c*v]
     const w=L*.5-.032
     const mat=seed%3===0?C(0x989d99):zinc
     const H=1.026+.022*sin(seed*33),r=.099
     tube(pt(-w+r,H),pt(w-r,H),.0202,mat)
     tube(pt(-w,.202),pt(w,.202),.019,dipped)
     const count=Math.round(2*w/.14)
     for(let i=1;i<count;i++){
       const u=(i*2/count-1)*w
       tube(pt(u,.202),pt(u,H-.005),.0118,i%3?zinc:dipped)
     }
     for(const side of [-1,1]){
       const edge=side*w
       tube(pt(edge,.075),pt(edge,H-r),.019,mat)
       let last=pt(edge,H-r)
       for(let i=1;i<=4;i++){
         const a=i*PI*.125,P=pt(side*(w-r+cos(a)*r),H-r+r*sin(a))
         tube(last,P,.0202,mat);last=P
       }
       for(const e of [-1,1]){
         const toe=pt(edge*.886,.032,.197*e)
         tube(pt(edge,.106),toe,.019,dipped)
         tube(toe,pt(edge*.886,.032,.273*e),.022,dipped)
       }
       for(let h of [.352,.825])tube(pt(edge,h),pt(edge+.066*side,h-.028),.013,dipped)
     }
     if(seed%3!==1){
       const u=.107,w=.195,q=.003
       const sign=C(seed%4===1?0x485867:0x485459)
       for(let e of [-1,1]){
         const a=e*(.026+q)
         steel.q(pt(u-e*w,.615,a),pt(u+e*w,.615,a),pt(u+e*w,.758,a),pt(u-e*w,.758,a),sign)
         for(let j=-2;j<=2;j++){
           const x0=u+j*.052,d=.014
           steel.q(pt(x0-e*d,.657,a+.002*e),pt(x0+e*d,.657,a+.002*e),pt(x0+e*d,.712,a+.002*e),pt(x0-e*d,.712,a+.002*e),zinc)
         }
       }
     }
   }
   let seed=0
   for(const s of [-1,1])for(const t of [-1,1]){
     const z=t*(t>0?3.371:4.189)
     for(const j of [-1,1])guard(s*(6.647+j*1.244),z+.022*j,2.458,.017*s*j,++seed)
     guard(9.145*s,z-1.036*t,2.023,PI*.5+.043*s,++seed)
   }
   // Short granite posts on the line of Fifth. Leave the central
   // pedestrian flow clear and taper the cap into the cylindrical body.
   const profile=[[.219,0],[.214,.524],[.195,.589],[.152,.638],[.096,.673],[.043,.689],[0,.693]]
   for(let x of bollards){
     const pt=(r,y,a)=>[x+r*cos(a),y+.012,-.06+r*sin(a)]
     for(let i=0;i<14;i++){
       let a=i*TURNS/14,b=(i+1)*TURNS/14
       for(let j=1;j<profile.length;j++){
         const [r,h]=profile[j-1],[R,H]=profile[j]
         steel.q(pt(r,h,b),pt(r,h,a),pt(R,H,a),pt(R,H,b),capstone,unitUV,undefined,j===1?.48:.95,1.06)
       }
     }
   }
   steel.flush()
 }
 // BIN, historic street number, roof survey in metres, frontage type.
 const mewsGrade=-.107
 const northRows=[
   ["1008847",1,85.344,"tower"],
   ["1008854",26,18.09,"row"],
   ["1077886",25,18.19,"row"],
   ["1008853",24,18.19,"row"],
   ["1008852",23,20.52,"row"],
   ["1080111",22,20.51,"row"],
   ["1077885",21,20.89,"row"],
   ["1008851",20,17.65,"row"],
   ["1077881",19,18.59,"row"],
   ["1078075",1,7.76,"south"],
   ["1078085",8,18.75,"row"],
   ["1078076",2,7.15,"south"],
   ["1078077",3,6.92,"south"],
   ["1078078",4,7.2,"south"],
   ["1078079",5,7.17,"south"],
   ["1077874",64,6.54,"north"],
   ["1078080",6,7.19,"south"],
   ["1008846",62,6.92,"north"],
   ["1078081",7,7.01,"south"],
   ["1008845",60,6.74,"north"],
   ["1008844",58,7.22,"north"],
   ["1078083",9,6.92,"south"],
   ["1077901",56,7.1,"north"],
   ["1078084",10,6.95,"south"],
   ["1077837",54,6.47,"north"],
   ["1080108",11,7.21,"south"],
   ["1080109",6,18.92,"row"],
   ["1077849",52,7.19,"north"],
   ["1008843",5,17.85,"row"],
   ["1083132",12,7.05,"south"],
   ["1077905",50,8.54,"north"],
   ["1083131",14,9.75,"south"],
   ["1008842",4,17.36,"row"],
   ["1077904",48,8.54,"north"],
   ["1080107",14,19.61,"row"],
   ["1084421",46,8.41,"north"],
   ["1080106",15,9.62,"south"],
   ["1085663",2,17.22,"row"],
   ["1077879",44,9.45,"north"],
   ["1066883",1,17.04,"row"],
   ["1082547",16,7.69,"south"],
   ["1088875",42,8.23,"north"],
 ]
 // Use the actual wall segments, including the gentle turn between
 // Washington Square North and the former stable yards behind it.
 // Both sides of the park share the same shallow, clear lobby glazing.
 const clearLobbies=new WeakMap()
 window.WashingtonStreetGlass=function(k){
   const cache=k.shared||k,T=k.T
   if(clearLobbies.has(cache))return clearLobbies.get(cache)
   const vestibule=new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.196,metalness:.184})
   vestibule.name='Washington North / vestibule glass'
   vestibule.userData.noShadow=true
   vestibule.customProgramCacheKey=()=> 'washingtonLobbyGlass2'
   vestibule.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 wsPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nwsPos=(modelMatrix*vec4(position,1.)).xyz;')
     s.fragmentShader='varying vec3 wsPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       vec3 V=normalize(cameraPosition-wsPos),R=reflect(-V,N);
       float facing=clamp(dot(N,V),.01,1.);
       vec3 sky=vec3(.437,.565,.764);
       vec3 road=mix(vec3(.109,.131,.148),sky,smoothstep(-.08,.59,R.y));
       #ifdef CITY_LOCAL_GLASS
          road=mirrorVista(wsPos,N,vec2(dot(R,vec3(N.z,0.,-N.x)),R.y)/facing,road,sky,.77);
       #endif
       #ifdef CITY_INTERIOR
          road=nxOutside(road);
       #endif
       outgoingLight=outgoingLight*.19+road*.887;
       // The green-tinted float glass across the park has a stronger
       // front reflection than the uncoated One Fifth door panels.
       float coating=smoothstep(.01,.089,diffuseColor.g-diffuseColor.r);
       diffuseColor.a=mix(.195,.368,coating)+(.677-.184*coating)*pow(1.-facing,2.69);
       #include <opaque_fragment>
     `)
     window.CityLocalGlass?.(k,s,true)
     k.night?.emission?.(s)
   }
   clearLobbies.set(cache,vestibule)
   return vestibule
 }
 function rowMaterials(k){
   const m=register(k)
   if(m.rows)return m.rows
   const T=k.T,rng=k.rng(10801)
   function paint(w,h,fn,repeat=false){
     const map=k.paintSteps(w,h,fn)
     if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
     return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.84})
   }
   const brick=paint(512,512,function* mewsBrick(c){
     c.fillStyle='#f1dcc3';c.fillRect(0,0,512,512)
     for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
       const n=175+64*rng(),x=(i+(j%2)*.5)*64,y=j*512/24
       c.fillStyle='rgb('+[n,n*(.76+.22*rng()),n*(.72+.20*rng())].join(',')+')'
       c.fillRect(x+.8,y+.9,62.5,19.6)
       c.fillStyle='#513d3544';c.fillRect(x+1,y+1,62,1.4)
     }
     for(let i=0;i<18000;i++){
       if(i%1500===0)yield
       c.fillStyle=rng()<.62?'#352f2b29':'#fff9e838';c.fillRect(512*rng(),512*rng(),3,1.3)
     }
   },true)
   const glass=paint(1024,1024,function* mewsWindows(c){
     for(let i=0;i<8;i++){
       const x=i%4*256,y=(i>>2)*512
       c.save();c.translate(x,y)
       const grd=c.createLinearGradient(33,0,136,488)
       grd.addColorStop(0,'#65777e');grd.addColorStop(.49,'#384749');grd.addColorStop(1,'#26302e')
       c.fillStyle=grd;c.fillRect(0,0,256,512)
       for(let j=0;j<20;j++){
         const h=146+rng()*188
         c.fillStyle='#10171639';c.fillRect(j*14,h,14,512-h)
       }
       const drop=[.07,.47,.21,.89,.36,.09,.31,.58][i]*500
       c.fillStyle=i===3?'#afa68d':'#877f6dba';c.fillRect(6,4,244,drop)
       for(let l=8;l<drop;l+=8){c.fillStyle='#f6ece42e';c.fillRect(6,l,244,3)}
       if(i%3===0)for(let u of [6,209])for(let l=0;l<7;l++){
         c.fillStyle=l%2?'#f0e9d540':'#ece5dd22';c.fillRect(u+l*6,6,7,492)
       }
       for(let [size,col] of [[11,'#18140fab'],[5,i===6?'#3b3b33':'#d7d6ca']]){
         c.fillStyle=col
         const ny=i>3?4:6,nx=i>3?2:3
         for(let l=1;l<nx;l++)c.fillRect(l*256/nx-size/2,0,size,512)
         for(let l=1;l<ny;l++)c.fillRect(0,l*512/ny-size/2,256,size*(l===ny/2?1.75:1))
       }
       c.strokeStyle='#24201f';c.lineWidth=32;c.strokeRect(0,0,256,512)
       c.strokeStyle='#dcd8cb';c.lineWidth=10;c.strokeRect(9,9,238,494)
       c.restore()
       yield
     }
   })
   glass.roughness=.34
   // The upper atlas row is divided into six-over-six sashes and the
   // lower into four-over-four. Reflect the actual street in the lights,
   // preserving the painted lintels, mullions and meeting rail.
   window.CityCasement?.(k,glass,'Washington North',`
     vec2 sheetWS=vec2(uvSash.x,1.-uvSash.y)*vec2(4.,2.);
     vec2 panesWS=sheetWS.y<1.?vec2(3.,6.):vec2(2.,4.);
     vec2 uvWS=fract(sheetWS),szWS=vec2(256.,512.);
     cellSash=uvWS*panesWS;
     batchSash=dot(floor(sheetWS),vec2(1.,4.));
     vec2 fwWS=max(fwidth(sheetWS)*szWS*.61,vec2(.68));
     vec2 railsWS=min((.5-abs(fract(cellSash)-.5))*szWS/panesWS-vec2(4.,3.7),
                      (.5-abs(uvWS-.5))*szWS-vec2(15.));
     railsWS.y=min(railsWS.y,abs(uvWS.y-.5)*512.-6.);
     vec2 paneWS=smoothstep(-fwWS,fwWS,railsWS);
     clearSash=mix(paneWS.x*paneWS.y,.79,smoothstep(22.,63.,max(fwWS.x,fwWS.y)));
     roomSash=.83;
   `,'sash',.184)
   const signs=paint(1024,512,function* mewsSigns(c){
     c.fillStyle='#f0e8d3';c.fillRect(0,0,512,512)
     c.fillStyle='#122821';c.fillRect(5,5,502,118)
     c.textBaseline='middle';c.textAlign='center';c.fillStyle='#faf6eb';c.font='bold 68px Arial'
     c.fillText('Washington Mews',256,63,472)
     c.fillStyle='#49247b';c.fillRect(0,128,512,128)
     c.fillStyle='#fff';c.font='bold 114px Arial';c.fillText('NYU',256,194,340)
     for(let i=0;i<32;i++){
       if(i%8===0)yield
       c.fillStyle='#292828';c.fillRect(i%8*64,(i>>3)*64+256,64,64)
       c.fillStyle='#e7d5ae';c.font='42px Georgia';c.fillText(i<28?i+1:64-(i-28)*2,i%8*64+32,(i>>3)*64+289,59)
     }
     // Gate plates, narrow address panels and working metalwork. Offset
     // this half of the atlas away from the original flag and numbers.
     c.translate(512,0)
     const letter=(x,y,w,size,label,color='#fcfcf6',family='Arial')=>{
       c.font='bold '+size+'px '+family;c.fillStyle=color;c.fillText(label,x,y,w)
     }
     const r=k.rng(510014)
     for(let j=0;j<2;j++){
       const x=j*256
       c.fillStyle='#171e24';c.fillRect(x,0,256,128)
       c.lineWidth=2;c.strokeStyle='#c5c8bc';c.strokeRect(x+8,9,240,110)
       if(!j){
         letter(128,33,211,24,'PRIVATE STREET')
         letter(128,66,213,19,'NO THRU TRAFFIC')
         letter(128,94,204,20,'USE SIDEWALKS')
       }else{
         letter(384,39,210,31,'FIRE LANE')
         letter(384,87,220,33,'NO PARKING')
       }
       for(let i of [13,236]){c.fillStyle='#979888';c.fillRect(x+i,62,6,6)}
     }
     yield
     const bronze=c.createLinearGradient(3,132,197,242)
     bronze.addColorStop(0,'#a28356');bronze.addColorStop(.47,'#e9d6a5');bronze.addColorStop(1,'#85623f')
     c.fillStyle=bronze;c.fillRect(0,128,256,128)
     c.strokeStyle='#534333';c.strokeRect(9,137,238,109)
     letter(128,164,202,32,'N Y U','#37251d','Georgia')
     letter(128,202,215,20,'New York University','#40352a','Georgia')
     letter(128,227,187,13,'WASHINGTON SQUARE','#473b2d')
     for(let i=0;i<2;i++){
       const x=256+i*128;c.fillStyle=i?'#635749':'#201e1c';c.fillRect(x,128,128,128)
       if(!i){
         c.fillStyle='#837961';c.fillRect(x+5,130,118,124)
         for(let j=0;j<5;j++){
           c.fillStyle='#222729';c.fillRect(x+13,135+j*24,78,15)
           c.fillStyle='#c8bdaa';c.fillRect(x+21,138+j*24,59,9)
           c.fillStyle='#dbd5c9';c.beginPath();c.arc(x+104,142+j*24,6,0,TURNS);c.fill()
         }
       }else{
         for(let j=7;j<122;j+=6){
           c.fillStyle='#afab9b';c.fillRect(x+8,j+128,112,4)
           c.fillStyle='#292522';c.fillRect(x+8,j+129,112,2)
         }
       }
     }
     yield
     for(let i=0;i<2;i++){
       const x=i*256
       c.fillStyle='#423b37';c.fillRect(x,256,256,256)
       c.fillStyle=i?'#585250':'#918679';c.fillRect(x+6,262,244,244)
       c.fillStyle='#352f29'
       if(i){
         for(let j=0;j<9;j++)for(let n=0;n<3;n++){
           c.fillStyle='#3d3735';c.fillRect(x+14+n*78,273+25*j,69,14)
           c.fillStyle='#131b1d';c.fillRect(x+14+n*78,274+25*j,69,9)
           c.fillStyle='#9b9281';c.fillRect(x+14+n*78,286+25*j,69,2)
         }
       }else{
         for(let j=0;j<20;j++)for(let p=0;p<22;p++){
           c.fillStyle='#49413a';c.fillRect(x+10+p*11,270+j*12,7,9)
           c.fillStyle='#b9ac9c';c.fillRect(x+10+p*11,278+j*12,7,1)
         }
         for(let radius of [64,45,34]){
           c.lineWidth=7;c.strokeStyle='#695e54'
           c.beginPath();c.arc(128,384,radius,0,TURNS);c.stroke()
         }
         c.fillStyle='#918577';c.fillRect(48,369,160,30)
         letter(128,385,157,21,'ELECTRIC','#4d443e')
       }
     }
     for(let n=0;n<4210;n++){
       if(!(n%1100))yield
       c.fillStyle=n%2?'#e2d4a427':'#110e0e42';c.fillRect(r()*512,256+r()*256,r()*4,1.1+r())
     }
   })
   signs.side=T.DoubleSide
   // On the Mews the setters turned the granite across the carriageway.
   // Use a full road width of staggered courses, with worn facets rounding
   // into sandy joints. The longitudinal channels stay separate.
   const cobble=paint(768,768,function* mewsPaving(c){
     const r=k.rng(3125)
     c.fillStyle='#857b6a';c.fillRect(0,0,768,768)
     const W=768/38,D=768/25
     const shape=(x,y,w,h,e)=>{
       c.beginPath();c.moveTo(x+e,y)
       c.lineTo(x+w-e,y+.8*r());c.quadraticCurveTo(x+w,y,x+w,y+e)
       c.lineTo(x+w-.8*r(),y+h-e);c.quadraticCurveTo(x+w,y+h,x+w-e,y+h)
       c.lineTo(x+e,y+h-1.2*r());c.quadraticCurveTo(x,y+h,x,y+h-e)
       c.lineTo(x+r(),y+e);c.quadraticCurveTo(x,y,x+e,y);c.closePath()
     }
     for(let i=0;i<38;i++){
       const bias=.194*r()+.41*(i%2)
       for(let j=-1;j<25;j++){
         const x=W*i+.6+r()*.51,y=D*(j+bias)+1.85*r()
         const w=W-1.5,h=D-1.841,e=3.41+r()*4.81
         const t=85+44*r()+25*r(),hue=23*r()-8
         for(let a of [0,1,2]){
           const k=a===0?.46:a===1?1.29:1
           shape(x+a*.6,y+a*1.08,w-a*1.14,h-a*1.59,e)
           c.fillStyle='rgb('+[(t+hue*.73)*k,(t+hue*.16)*k,(t-hue*.64)*k]+')';c.fill()
         }
         if(r()<.18){
           c.beginPath();c.moveTo(x+4,y+1);c.lineTo(x+w*.52,y+h*.39)
           c.lineTo(x+w*.48,y+h*.57);c.lineTo(x+w-1,y+h*.712)
           c.strokeStyle='#19181965';c.lineWidth=.92;c.stroke()
         }
       }
       if(i%2===0)yield
     }
     for(let i=0;i<27000;i++){
       if(i%900===0)yield
       c.fillStyle=r()<.46?'#32291d4a':'#f0e4d34f'
       c.fillRect(r()*768,r()*768,1.26+r(),.76+r()*2.62)
     }
     for(const x of [34,258,517,742]){
       for(let j=0;j<35;j++){
         const cx=x+38*r()-19,y=r()*768
         c.fillStyle=x===34||x===742?'#241f1125':'#d6d7c817'
         c.beginPath();c.ellipse(cx,y,23*r(),6+r()*41,.04*r(),0,TURNS);c.fill()
       }
     }
   },true)
   cobble.name='Washington Mews / granite setts'
   cobble.roughness=.72
   cobble.map.anisotropy=8
   cobble.customProgramCacheKey=()=> 'mewsSetts'
   cobble.onBeforeCompile=s=>k.weather?.bind(s,'walk')
   const plaster=paint(512,512,function* mewsLime(c){
     const r=k.rng(2791)
     c.fillStyle='#f5f1e7';c.fillRect(0,0,512,512)
     for(let i=0;i<426;i++){
       const x=r()*512,y=r()*512
       c.fillStyle=i%2?'#3627180b':'#fdf8fa67'
       c.beginPath();c.ellipse(x,y,1+17*r(),14+112*r(),.07*r(),0,TURNS);c.fill()
     }
     for(let l=0;l<5;l++){
       let x=r()*510,y=r()*328
       c.lineWidth=1;c.strokeStyle='#41393561';c.beginPath();c.moveTo(x,y)
       for(let l=0;l<9;l++){
         x+=9*r()-4.5;y+=15*r();c.lineTo(x,y)
         if(l===3){c.lineTo(x+6,y-1);c.lineTo(x+11,y+7);c.moveTo(x,y)}
       }
       c.stroke()
     }
     for(let i=0;i<15200;i++){
       if(!(i%1300))yield
       c.fillStyle=r()<.37?'#4a362234':'#fffefd9c';c.fillRect(r()*512,r()*512,1.9,1.173+r()*1.41)
     }
   },true)
   plaster.name='Washington Mews / limewash'
   // UV cells contain a column of Virginia creeper, climbing ivy, and
   // two variations of a planted window box. Each leaflet has its own
   // axis, lit lobe and body, so edges survive a cutout mip transition.
   const ivy=new T.MeshLambertMaterial({
     vertexColors:true,side:T.DoubleSide,alphaTest:.346,
     map:k.paintSteps(640,640,function* townhousePlants(c){
       const r=k.rng(30813)
       const stem=(x,y,X,Y,w,col)=>{
         c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
         c.lineWidth=w;c.strokeStyle=col;c.stroke()
       }
       const sprays=['#d397aa','#a73841','#e4be71','#f2d7ce','#ffe5a1','#ffe7e7']
       for(let i=0;i<4;i++){
         c.save();c.translate(i%2*320,(i>>1)*320)
         c.beginPath();c.rect(6,5,308,311);c.clip()
         const tall=i<2,bloom=i===3,leaves=[],buds=[]
         for(let j=0;j<(tall?18:25);j++){
           let u=(j+.5)/(tall?18:25)
           let dx=tall?sin(1.9*j)*23:116*(2*u-1)
           let x=160+dx+(r()-.5)*41,y=318
           const tx=tall?46+218*r():x+(u-.5)*41
           const ty=tall?43+187*Math.pow(r(),2.2):75+149*r()+74*Math.abs(u-.5)
           const n=Math.ceil((320-ty)*.054)
           let X=x,Y=y
           for(let l=1;l<=n;l++){
             let f=l/n
             X=x*(1-f)+tx*f+12*sin(7*f+j)
             Y=318*(1-f)+ty*f
             const prev=(l-1)/n
             stem((1-prev)*x+prev*tx+12*sin(7*prev+j),(1-prev)*318+prev*ty,X,Y,2.3-1.12*f,'#534a2c')
             const size=(tall?13:17)*(1.24-.42*f)
             for(let side of [-1,1]){
               const reach=(.2+r())*21,W=X+side*reach,L=Y-12*r()
               stem(X,Y,W,L,1.5,'#485031')
               const s=size*(.68+.54*r())
               leaves.push([W,L,s,side*(.59+r()*1.4),r()*.88+.21+.37*f])
               if(r()>.46)leaves.push([X,Y,s*.86,.9*r()-.41,r()*.57+.18+.33*f])
             }
           }
           if(bloom&&r()<.7)buds.push([X,Y-9,r()])
           if(j%6===0)yield
         }
         leaves.sort((a,b)=>a[4]-b[4])
         for(let j=0;j<leaves.length;j++){
           let [x,y,d,a,t]=leaves[j],g=(i===0?112:i===1?98:125)*t
           c.save();c.translate(x,y);c.rotate(a)
           c.fillStyle='rgb('+[g*(.33+r()*.247),g,g*(.195+r()*.246)]+')'
           c.beginPath();c.moveTo(0,0)
           c.bezierCurveTo(-d*.751,0,-d*.71,-d*.727,0,-1.285*d)
           c.bezierCurveTo(d*.44,-d*.85,d*.84,-d*.07,0,0)
           c.fill()
           c.fillStyle='rgba(205,241,138,'+(.042+.127*r())+')'
           c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.285*d)
           c.bezierCurveTo(d*.44,-d*.85,d*.84,-d*.07,0,0)
           c.fill();c.restore()
           if(!(j%96))yield
         }
         for(const [x,y,h] of buds){
           for(let j=0;j<10;j++){
             let a=TURNS*r(),d=14*Math.sqrt(r())
             const X=x+d*cos(a),Y=y+d*sin(a)
             c.fillStyle=sprays[h<.37?j%2:2+j%4]
             c.beginPath();c.arc(X,Y,3+r()*4,0,TURNS);c.fill()
             if(j%3===1){
               c.fillStyle='#ffcf4a';c.beginPath();c.arc(X,Y,2.4,0,TURNS);c.fill()
             }
           }
         }
         c.restore()
         yield
       }
     })
   })
   ivy.name='Washington Mews / ivy and window boxes'
   // Normals point skyward on both sides of crossing leaf clusters.
   ivy.customProgramCacheKey=()=> 'mewsPlant'
   ivy.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
       '#include <normal_fragment_begin>\nnormal*=faceDirection;totalEmissiveRadiance+=diffuseColor.rgb*.063;')
   }
   // One Fifth. The 8th Street supper club and the residential awning
   // have a common set of original printed details and vestibule glass.
   const shadePrint=k.paintSteps(768,512,function* fifthEntry(c){
     const r=k.rng(804305)
     c.fillStyle='#631b1d';c.fillRect(0,0,768,512)
     c.textAlign='center';c.textBaseline='middle'
     const gold='#edc281',faded='#deb376'
     const label=(x,y,w,size,text,col=gold,font='Georgia',weight='bold ')=>{
       c.fillStyle=col;c.font=weight+size+'px '+font;c.fillText(text,x,y,w)
     }
     // Original line engraving, with open longhorns and a stippled muzzle.
     c.save();c.translate(256,122)
     const title='GOLDEN STEER'
     for(let j=0;j<title.length;j++){
       c.save();c.rotate((j-(title.length-1)*.5)*.19)
       label(0,-87,17,24,title[j]);c.restore()
     }
     for(let s of [1,-1]){
       c.save();c.scale(s,1)
       c.fillStyle=gold;c.beginPath();c.moveTo(-1,-48);c.bezierCurveTo(28,-55,41,-18,28,0)
       c.lineTo(22,37);c.quadraticCurveTo(26,53,-1,49);c.closePath();c.fill()
       c.beginPath();c.moveTo(27,-34);c.quadraticCurveTo(59,-23,77,-47);c.quadraticCurveTo(69,-16,36,-16)
       c.lineTo(62,-9);c.quadraticCurveTo(56,4,31,-6);c.closePath();c.fill()
       c.fillStyle='#762021';c.beginPath();c.moveTo(27,-18);c.lineTo(7,26);c.lineTo(10,1);c.lineTo(4,-12);c.closePath();c.fill()
       c.beginPath();c.ellipse(12,32,7,5,.31,0,TURNS);c.fill()
       c.restore()
     }
     c.restore()
     label(255,216,304,21,'GOLDEN STEER at ONE FIFTH',gold,'Georgia','')
     label(55,216,76,12,'LAS VEGAS',faded,'Arial')
     label(457,216,73,12,'NEW YORK',faded,'Arial')
     for(let i=1;i<512;i+=2){c.fillStyle=i%4===1?'#18061112':'#fcdabb0d';c.fillRect(i,0,.9,241)}
     yield
     c.fillStyle='#1a2d27';c.fillRect(0,248,512,72)
     c.fillStyle='#c1a166';c.fillRect(2,307,508,1.84);c.fillRect(2,258,508,1.32)
     label(256,282,336,29,'1  F I F T H  A V E N U E','#f2d59b','Georgia','')
     // Illuminated glazed light at pavement level.
     const G=c.createRadialGradient(124,425,7,123,420,167)
     G.addColorStop(0,'#e9af5b');G.addColorStop(.473,'#95613a');G.addColorStop(1,'#291a1b')
     c.fillStyle=G;c.fillRect(0,320,256,192)
     c.save();c.shadowColor='#ffd497';c.shadowBlur=9
     for(let i=0;i<2;i++){
       label(128,399,94,22,'A I R','#ffefd8','Arial')
       label(128,425,197,19,'C O N D I T I O N E D','#ffefd8','Arial')
     }
     c.restore()
     yield
     c.fillStyle='#4d261d';c.fillRect(256,320,256,192)
     for(let j=0;j<12;j++)for(let i=0;i<16;i++){
       const x=i*16+264,y=j*16+327
       c.strokeStyle='#bd88465d';c.lineWidth=1;c.beginPath();c.ellipse(x,y,5,7,(i+j)%2?.42:-.42,0,TURNS);c.stroke()
     }
     c.fillStyle='#2b1513';c.fillRect(512,0,256,320)
     c.fillStyle='#d7b581';c.fillRect(521,13,238,49)
     label(640,40,209,26,'GOLDEN STEER','#52352b')
     c.fillStyle='#eed4a5';c.fillRect(596,91,141,201)
     c.fillStyle='#80352e';c.fillRect(536,98,53,187)
     label(667,118,119,17,'STEAKHOUSE','#6d261e')
     for(let i=0;i<20;i++){
       c.fillStyle=i%6===1?'#95352a':'#593324'
       c.fillRect(607,142+i*7,62+26*r(),2);c.fillRect(704,142+i*7,16,2)
     }
     c.fillStyle='#1f2e2a';c.fillRect(512,320,256,192)
     c.strokeStyle='#b28951';c.lineWidth=3;c.strokeRect(521,328,238,176)
     label(640,406,134,97,'1',gold,'Georgia','')
     label(640,474,191,20,'FIFTH AVENUE',gold,'Georgia','')
     // An opal fixture, sampled by the lights in the two vestibules.
     const opal=c.createLinearGradient(0,194,0,223)
     opal.addColorStop(0,'#eba95b');opal.addColorStop(.38,'#ffeac2')
     opal.addColorStop(.71,'#fff4d5');opal.addColorStop(1,'#dfa263')
     c.fillStyle=opal;c.fillRect(543,179,40,66)
   })
   // Painted translucent canopy is backlit, with a softer value at its
   // hem. Do not let the fabric shadow map sample its own sloping face.
   const lettering=new T.MeshBasicMaterial({map:shadePrint,vertexColors:true})
   lettering.userData.noShadow=true
   lettering.name='Washington North / canopy silk & brass'
   k.night?.tint?.(lettering,'sign',.468)
   const vestibule=window.WashingtonStreetGlass(k)
   const rows={brick,glass,signs,cobble,ivy,plaster,lettering,vestibule}
   k.phases(function publishMews(){m.rows=rows})
   return rows
 }

 function northFrontages(k,b,lod){
   const T=k.T,near=lod===0,mid=lod<2,box=k.box,rod=k.rod,rng=k.rng(63267),C=h=>new T.Color(h),white=C(0xffffff)
   const iron=0x232624,pale=0xd6cebc,black=C(iron),ink=0x29272a
   const local=(x,z)=>[(x-b.x)*cos(b.ry)-(z-b.z)*sin(b.ry),(z-b.z)*cos(b.ry)+(x-b.x)*sin(b.ry)]
   const alt=(x,z)=>k.height?k.height(b.x+cos(b.ry)*x+sin(b.ry)*z,b.z-sin(b.ry)*x+cos(b.ry)*z)-k.height(b.x,b.z):0
   const m=mid?register(k):{},mats=mid?rowMaterials(k):{}
   const plain=layer(k,mid?m.solid:0x745448),brick=mid?layer(k,mats.brick):plain
   const stuccoWalls=mid?layer(k,mats.plaster):plain
   const windows=mid&&layer(k,mats.glass),signs=near&&layer(k,mats.signs),rails=near&&layer(k,m.fence),leaves=near&&layer(k,mats.ivy)
   const script=near&&layer(k,mats.lettering),sheen=near&&layer(k,mats.vestibule)
   const edge=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]
   // Keep the southern rear studio at 14A two-storey, apart from the taller
   // townhouse. Both volumes share a BIN and the original collision polygon.
   function cut(p,z,north){
     const out=[]
     for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length],i=(a[1]<z)===north
       if(i)out.push(a)
       if(i!==((d[1]<z)===north))out.push(edge(a,d,(z-a[1])/(d[1]-a[1])))
     }
     return out
   }
   // One Fifth Avenue, stone at the two occupied edges. The painted
   // brick begins above the openings, so even at the doors there is
   // parallax into the lobbies. Both use the same reflective panes.
   function fifthEdge(w,side,pt,P){
     const dining=side===2,corner=side===4
     const wall=C(0xd2bea4),stone=C(0xb69f85),foot=C(0x96816c),metal=0x302825,gold=0xb88b4a
     const walnut=0x522c21,green=0x1e322e,jamb=0xa18873,pinch=C(0x342d27)
     const base=pt(0,0,0)[1]
     const grade=x=>{const [a,,d]=pt(x,0,0);return alt(a,d)-base}
     const entry=dining?w-7.05:w*.5
     const uv=(x,y,W,H)=>[(x+1.62)/768,1-(y+H-1.62)/512,(x+W-1.62)/768,1-(y+1.62)/512]
     const screen=(x,y,z,width,height,coords,tint=.643)=>P(script,x,y,z,width,height,white.clone().multiplyScalar(tint),coords)
     const bulb=(x,y,z,w,h)=>screen(x,y,z,w,h,uv(547,189,32,45),2.214)
     const beam=(a,b,c,d,e,f,r,hue)=>plain.tube(pt(a,b,c),pt(d,e,f),r,r,C(hue),6)
     function ashlar(left,right,low,high){
       const W=right-left,H=high-low
       if(W<.007||H<.006)return
       // Each staggered course ends at the returns of a real opening.
       const sx=.0016,z=.063
       const quad=(x0,y0,x1,y1,C,a=.92)=>stuccoWalls.q(pt(x0,y0,z),pt(x1,y0,z),pt(x1,y1,z),pt(x0,y1,z),C,[x0/4,y0/4,x1/4,y1/4],undefined,a,1)
       P(plain,left+W*.5,low+H*.5,.041,W,H,C(0x7f6959))
       let bottom=low
       for(let j=-2;j<=8;j++){
         const y1=Math.min(high,j*.521+.019)
         if(bottom>=y1-.004)continue
         const dark=j<=2,step=dark?1.684:1.46
         let x0=left
         for(let n=Math.floor(left/step)-1;n*step<=right+step;n++){
           const x1=Math.min(right,(n+(j%2===0?.51:0))*step)
           if(x1-x0<.004)continue
           const material=(j<=0?foot:dark?stone:wall).clone().multiplyScalar(.978+.052*sin(n*76+j*9))
           quad(x0+sx,bottom+.003,x1-sx,y1-.002,material)
           x0=x1
         }
         bottom=y1
         if(bottom>=high-.004)break
       }
       if(bottom<high-.005)quad(left,bottom+.002,right,high,wall)
     }
     const X=entry
     function vestibule(){
       const Y=grade(X),wide=dining?1.007:1.346,H=dining?2.697:3.038,W=2*wide,D=dining?3.36:4.477
       // A floor, deep jambs and a dark ceiling take the individual
       // lights from the lobby to the edge of the public sidewalk.
       box(X,Y-.057,-D*.475,W+.109,.124,D+.439,0x715f4e)
       box(X,Y+.015,-D*.267,W-.164,.011,D*.469,dining?0x392120:0x233129)
       box(X,Y+H+.044,-D*.477,W+.089,.095,D+.286,0x493326)
       box(X,Y+H*.5,-D,W+.159,H+.175,.157,0x41261b)
       screen(X,Y+H*.52,-D+.103,W-.107,H-.212,uv(256,320,256,192))
       for(let s of [-1,1]){
         const jambX=X+s*wide
         box(jambX+s*.049,Y+H*.5,-D*.493,.127,H+.213,D+.222,dining?0x7a422c:0xb09a7b)
         box(jambX+s*.126,Y+H*.5,.089,.247,H+.107,.202,jamb)
         box(jambX+s*.218,Y+H*.5,.123,.051,H+.026,.14,0xc4aa91)
         box(jambX,Y+H*.5,.125,.074,H+.059,.18,metal)
         box(jambX+s*.121,Y+.165,.127,.243,.384,.163,0x8d745e)
         for(let j=0;j<3;j++){
           const d=-(j+.59)*D/3
           box(jambX-s*.076,Y+H*.5,d,.046,H-.06,.084,dining?walnut:gold)
           box(jambX-s*.109,Y+1.943,d,.141,.419,.136,0xcd995e)
           bulb(jambX-s*.109,Y+1.943,d+.074,.113,.377)
           const X=jambX-s*.185
           script.q(pt(X,1.751+Y,d-s*.059),pt(X,1.751+Y,d+s*.059),pt(X,2.137+Y,d+s*.059),pt(X,2.137+Y,d-s*.059),C(0xffe5c7).multiplyScalar(1.83),uv(547,189,32,45))
           for(let t of [-1,1])box(jambX-s*.136,Y+1.946+t*.223,d,.175,.039,.183,gold)
         }
         // Opening the restaurant double doors into the vestibule.
         const yaw=(dining?1.06:.093)*-s,c=cos(yaw),swing=sin(yaw)
         const A=jambX-s*.032,Z=-.096,edge=wide-.048,latch=-s*edge
         k.group(A,Y,Z,yaw,()=>{
           for(let xx of [0,latch])box(xx,H/2,0,.083,H-.041,.093,dining?walnut:metal)
           for(let [y,h] of [[.309,.561],[H-.212,.341],[.629,.081]])box(latch/2,y,0,edge-.074,h,.097,dining?walnut:metal)
           for(let xx of [0,latch])box(xx,H/2,.054,.031,H-.095,.013,gold)
           for(let y of [.68,H-.389])box(latch/2,y,.059,edge-.065,.032,.022,gold)
           for(let y of [1.096,1.196])rod(latch*.169,y,.116,latch*.933,y,.116,.026,gold,6)
           for(let t of [.178,.919])rod(latch*t,1.129,.018,latch*t,1.129,.132,.022,metal,5)
           box(latch*.864,1.207,.129,.056,.409,.073,gold)
         })
         const glassPoint=(j,y)=>pt(A+j*c,Y+y,Z-j*swing)
         const l=Math.min(latch,0)+.033,r=Math.max(latch,0)-.033
         sheen.q(glassPoint(l,.627),glassPoint(r,.627),glassPoint(r,H-.318),glassPoint(l,H-.318),C(0xd5cac1))
         box(X+s*.738,Y+H*.411,-D+.215,.156,H*.812,.191,0x58341f)
         box(X+s*.598,Y+1.59,-D+.313,.161,.41,.15,0xd8ac74)
         bulb(X+s*.598,Y+1.59,-D+.397,.153,.389)
         for(let j=0;j<2;j++){
           const a=X+s*.389,t=Y+H-.066,b=-D*(j+.5)*.45
           box(a,t,b,.187,.031,.195,gold)
           script.q(pt(a-.078,t-.019,b-.082),pt(a+.078,t-.019,b-.082),pt(a+.078,t-.019,b+.082),pt(a-.078,t-.019,b+.082),white.clone().multiplyScalar(1.932),uv(547,189,32,45))
         }
       }
       box(X,Y+H+.022,.063,W+.202,.074,.21,metal)
       box(X,Y+.027,.103,W+.023,.036,.21,gold)
       box(X+wide+.126,Y+1.273,.214,.126,.231,.066,gold)
       P(signs,X+wide+.126,Y+1.273,.253,.105,.196,white,[.753,.503,.872,.743])
       for(let z of [-1.21,-2.51])k.night?.light?.(X,Y+H-.158,z,0xffcf8c,.226,'store')
       if(dining){
         // Fabric over the metal frame, deep oxblood valance, host case.
         const aw=3.327,front=1.109,lo=Y+2.981,hi=Y+3.893
         box(X,lo-.138,front-.014,aw,.292,.101,0x561619)
         screen(X,lo-.125,front+.043,aw-.026,.284,uv(0,192,512,48))
         const a=X-aw/2,b=X+aw/2
         script.q(pt(a,lo,front+.014),pt(b,lo,front+.014),pt(b,hi,.117),pt(a,hi,.117),white.clone().multiplyScalar(.788),uv(0,0,512,192),undefined,.696,1.053)
         plain.q(pt(b,lo-.04,front-.033),pt(a,lo-.04,front-.033),pt(a,hi-.04,.081),pt(b,hi-.04,.081),C(0x3f1518))
         for(let s of [-1,1]){
           const x=X+aw*s*.499
           // Triangular cheek panels close the side of the valance.
           const q=pt(x,lo-.035,.116),z=pt(x,hi,.116),t=pt(x,lo-.035,front)
           const dir=s<0?[q,t,z]:[q,z,t],first=plain.vertexCount
           const n=[s*(t[2]-q[2]),0,s*(q[0]-t[0])]
           for(let p of dir)plain.v(p,n,C(0x711d22),0,0)
           plain.indices.push(first,first+1,first+2)
           beam(x,lo-.15,.098,x,lo-.15,front,.029,0x43211f)
           beam(x,lo-.132,front,x,hi,.122,.026,0x6b201f)
           box(x,lo-.141,front*.538,.043,.279,front-.076,0x591c19)
         }
         box(X-2.321,Y+1.805,.18,.711,.863,.237,walnut)
         screen(X-2.321,Y+1.805,.305,.631,.782,uv(512,0,256,320))
         box(X-2.321,Y+2.249,.203,.764,.053,.321,0x402b26)
       }else{
         const W=3.65
         box(X,Y+3.351,1.707,W,.49,3.57,green)
         screen(X,Y+3.35,3.501,W-.052,.457,uv(0,248,512,72))
         box(X,Y+3.067,1.77,W-.164,.097,3.457,0x242321)
         for(let s of [-1,1]){
           const a=X+1.626*s
           rod(a,Y-.124,3.145,a,Y+3.226,3.145,.052,gold,9)
           rod(a,Y-.071,3.145,a,Y+.222,3.145,.084,0x5a4532,8)
           box(a,Y+3.102,1.699,.068,.071,3.391,gold)
           box(a,Y+3.141,3.381,.146,.143,.178,gold)
           box(a,Y+1.649,.177,.419,.352,.184,0x3f3427)
           screen(a,Y+1.651,.279,.375,.309,uv(512,320,256,192))
           for(let j=0;j<3;j++)box(a-s*.652,Y+3.008,.731+j*.917,.18,.041,.171,0xf6dc9f)
         }
       }
     }
     function diningLight(x,y,width,h,neon=false){
       const size=width/2,z=.123,Y=y+h/2
       // Separate wrought guard with scrolls on the diner windows.
       const frame=0x29211d
       box(x,y-.063,z,width+.219,.141,.269,0xb99c81)
       box(x,y+h+.072,.071,width+.147,.156,.203,0xbb9f86)
       for(let s of [-1,1])box(x+s*size,Y,.09,.096,h+.016,.14,frame)
       for(let Y of [y,y+h*.497,y+h])box(x,Y,.103,width,.053,.117,frame)
       for(let n=0;n<7;n++){
         const a=x+(n/6-.5)*width
         box(a,Y,.166,.029,h+.123,.031,frame)
         for(let i of [-1,1])box(a,Y+i*h*.227,.166,.046,.057,.059,frame)
       }
       for(let i of [-1,1])box(x,Y+i*h*.232,.164,width+.163,.041,.056,frame)
       box(x,Y,.122,.058,h,.089,frame)
       for(let s of [-1,1]){
         const t=y+h
         beam(x,t+.187,.177,x+s*size*.623,t+.142,.177,.018,frame)
         beam(x+s*size*.623,t+.142,.177,x+s*size,t+.026,.177,.018,frame)
       }
       if(neon){
         screen(x,Y,.021,width+.019,h+.091,uv(0,320,256,192),1.388)
         P(sheen,x,Y,.043,width,h,white)
       }else if(!window.CityShopDepth?.bay?.(k,x,Y,.031,width+.016,h+.026,{x,w:5.719,h:h+y,j:21,seed:80499,entrySide:0},y)){
         P(windows,x,Y,.029,width+.013,h+.027,C(0xc8ac84),[.501,.001,.749,.499])
       }
     }
     const B=-.826,H=4.336
     const cuts=[]
     if(!corner)cuts.push([X,(dining?1.007:1.346)*2,B,grade(X)+(dining?2.731:3.061),'door'])
     const opening=(x,width,low,height,what)=>{
       const y=grade(x)+low
       cuts.push([x,width,y,y+height,what])
     }
     if(dining){
       for(let i=0;i<6;i++)opening(X-3.487-3.487*i,1.393,1.079,1.956,i===0?'neon':'bar')
       opening(X+3.73,1.491,1.086,1.958,'bar')
     }else if(!corner){
       for(let s of [-1,1])for(let i=1;i<=5;i++){
         const x=X+s*(i*2.93+.692)
         opening(x,i===5?1.493:1.821,s<0?1.073:.69,s<0?1.989:2.471,s<0?'bar':'room')
       }
     }else opening(w*.5,w-.714,.693,2.438,'room')
     let prev=0
     for(let [x,d,y,top,type]of cuts.sort((a,b)=>a[0]-b[0])){
       const L=x-d/2,R=x+d/2,t=top-y,Y=(y+top)/2
       if(L<prev||R>w)continue
       ashlar(prev,L,B,H);ashlar(L,R,top,H);ashlar(L,R,B,y)
       prev=R
       if(type==='door')vestibule()
       else if(type==='room'){
         if(!window.CityShopDepth?.bay?.(k,x,Y,.022,d+.028,t+.05,{x,w:4.38,h:top,office:true,seed:720+Math.round(x*197)},y))
           P(windows,x,Y,.024,d+.047,t+.069,white,[.251,.001,.499,.499])
         box(x,y-.097,.083,d+.22,.201,.279,0xb19f8b)
         box(x,top+.113,.118,d+.287,.262,.347,0xab9a84)
         for(let a of [x-d*.499,x,x+d*.499])box(a,Y,.071,.061,t+.133,.124,metal)
         for(let b of [top,y,y+t*.79])box(x,b,.102,d+.071,.067,.134,0x493a2f)
         box(x,top-.239,.183,d+.077,.481,.272,0x2c3028)
         box(x,top-.469,.291,d+.139,.032,.102,0x7a6353)
         // Cast guards around the base of the large bays at the chamfer.
         for(let n=0;n<9;n++)box(x-d/2+d*n/8,y+.132,.239,.023,.402,.03,metal)
         box(x,y+.31,.237,d+.053,.048,.047,metal)
         if(!corner){
           box(x,y-.127,.279,d+.097,.322,.394,0x373a2f)
           for(let n=0;n<9;n++){
             const a=x+(n-4)*d*.109,x1=a+.26,t=y+.254+.118*sin(n*2.9+x)
             leaves.q(pt(a-.246,y-.027,.271),pt(x1,y-.027,.36),pt(x1+.061,t,.458),pt(a-.271,t,.42),C(0xf5ffca),n%4?[.006,.005,.492,.492]:[.504,.005,.994,.492],[.029,1,.031],.511,.986)
           }
         }
       }else diningLight(x,y,d,t,type==='neon')
     }
     ashlar(prev,w,B,H)
     box(w/2,4.256,.092,w-.022,.091,.228,0xa08871)
     box(w/2,4.129,.073,w-.024,.045,.189,0x816854)
   }
   function oneFifth(H){
     // The chamfered Mews corner, brown brick spandrels, pale balcony
     // balusters and staggered roof terraces of the 1927 apartment hotel.
     const vy=alt(23.7,-104.5),yaw=.06751,ledge=0xc9b89e,bronze=0x45382f,loam=C(0x8e5740)
     const stories=[0,13,16,19,22,25,27],skyline=[[30.16,38.11],[26.98,34.42],[24.19,29.23],[20.19,23.4],[15.27,18.2],[10.65,14.72]]
     const base=j=>j?4.42+(H-4.42)*(j-1)/26:-.69
     for(let tier=0;tier<skyline.length;tier++){
       const [W,D]=skyline[tier],l=stories[tier],end=stories[tier+1],Y=base(l),h=base(end)
       const poly=[[-W/2+(tier?0:2.16),D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]
       if(!tier)poly.push([-W/2,D/2-2.16])
       const pivot=(x,z)=>[23.695+x*cos(yaw)+z*sin(yaw),-104.47-x*sin(yaw)+z*cos(yaw)]
       for(let side=0;side<poly.length;side++){
         const [x,z]=pivot(...poly[side]),[X,Z]=pivot(...poly[(side+1)%poly.length]),w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
         const pt=(a,c,d)=>[x+a*u-v*d,c+vy,z+a*v+u*d]
         const P=(mesh,a,c,d,r,t,col,uv=unitUV)=>mesh.q(pt(a-r/2,c-t/2,d),pt(a+r/2,c-t/2,d),pt(a+r/2,c+t/2,d),pt(a-r/2,c+t/2,d),col,uv,undefined,.74,1)
         const open=near&&!l&&side>=2,bottom=open?4.294:Y
         P(brick,w/2,(bottom+h)*.5,0,w,h-bottom,loam,[0,bottom/1.89,w/1.89,h/1.89])
         if(side>0&&side<poly.length-1){
           const n=plain.vertexCount,origin=pivot(...poly[0])
           for(let p of [[...origin],[x,z],[X,Z]])plain.v([p[0],h+vy,p[1]],[0,1,0],C(0x574e47),0,0)
           plain.indices.push(n,n+1,n+2)
         }
         if(!mid)continue
         const bays=Math.max(1,Math.round(w/2.41)),bay=w/bays,street=side===2||side===3
         k.group(x,vy,z,-Math.atan2(v,u),()=>{
           if(open)fifthEdge(w,side,pt,P)
           box(w/2,h-.185,.071,w-.03,.25,.166,0x604232)
           if(near&&tier<5){
             box(w/2,h+.209,.063,w-.012,.446,.179,0x804e3a)
             box(w/2,h+.486,.085,w+.011,.118,.257,ledge)
           }
           for(let j=0;j<bays;j++){
             const x=bay*(j+.5),rise=h-base(Math.max(1,l)),low=h-rise
             const wide=j%4===1||j%4===2,opening=wide?1.578:1.136
             P(plain,x,low+rise*.5,.015,opening+.09,rise-.553,C(wide?0x5d4035:0x684736))
             if(near&&j%3===0&&j)box(x-bay/2,low+rise*.5,.115,.281,rise-.472,.29,0x754430)
             for(let a=Math.max(l,1);a<end;a++){
               const k=base(a),t=Math.floor(rng()*4)+4
               P(windows,x,k+1.68,.047,opening,1.893,C(0xbbb5ab),[(t%4)*.25+.001,.001,(t%4+1)*.25-.001,.499])
               if(near&&a<8)box(x,k+.661,.129,opening+.112,.122,.289,ledge)
               if(near&&a===3&&j%3!==0){
                 box(x,k+.519,.346,opening+.382,.176,.803,ledge)
                 box(x,k+1.279,.671,opening+.391,.125,.188,ledge)
                 for(let i=-3;i<=3;i++)box(x+i*opening/6,k+.915,.661,.123,.69,.122,ledge)
               }
             }
             if(l||open)continue
             const door=side===3&&j===Math.floor(bays/2)
             if(street||side===4){
               box(x,2.038,.033,bay-.017,4.513,.12,0xb7a087)
               P(windows,x,2.033,.119,bay-.234,3.363,C(0x918a7c),[.501,.001,.749,.499])
               if(near){
                 box(x,door?.145:.361,.143,bay-.031,door?.242:.609,.158,bronze)
                 box(x-bay*.5,2.137,.153,.245,4.431,.218,ledge)
                 box(x,3.703,.21,bay-.124,.234,.223,bronze)
                 box(x,3.467,.33,bay-.042,.187,.736,0x292527)
                 if(door){
                   box(x,3.47,1.715,bay+.961,.48,3.57,0x2c3a31)
                   for(let d of [-1.35,1.35])rod(x+d,.001,3.09,x+d,3.39,3.09,.043,0xaf8b50,6)
                   P(signs,x,3.461,3.517,.202,.239,white,[.001,.376,.0615,.499])
                 }
               }
             }else{
               P(windows,x,2.448,.09,1.389,2.111,C(0x928e88),[.501,.001,.749,.499])
               if(near){
                 box(x,1.349,.107,1.657,.174,.228,ledge)
                 P(rails,x,2.44,.156,1.52,2.121,black)
                 if(j%3===1)for(let n=0;n<12;n++){
                   const a=x+.37*sin(n*2),y=.06+n*.295
                   leaves.q(pt(a-.602,y,.19),pt(a+.623,y,.19),pt(a+.544,y+1.16,.247),pt(a-.529,y+1.16,.247),C(0xb7cf89),[.01,.51,.49,.99],[0,1,0],.41,1)
                 }
               }
             }
           }
           if(!l)box(w/2,4.396,.123,w-.009,.201,.322,ledge)
         })
       }
     }
   }
   function house(p,num,H,kind,id){
     const row=kind==='row',south=kind==='south',mews=!row
     const xm=p.reduce((s,a)=>s+a[0],0)/p.length,zm=p.reduce((s,a)=>s+a[1],0)/p.length
     const shape=p.map(a=>new T.Vector2(...a)),reverse=T.ShapeUtils.area(shape)>0
     if(reverse)p=p.slice().reverse()
     const y=alt(xm,zm),top=y+H
     const stucco=south&&![1,2,11,12].includes(num)||kind==='north'&&![42,48,54,56,64].includes(num)
     const wall=stucco?stuccoWalls:brick
     const custom=south?({1:0xa55039,2:0xa94930,3:0xe0cfb4,4:0xd4c4a6,5:0xd7c8a8,6:0xddccab,
       7:0xd3c3a3,8:0xdcc7a6,9:0xdbc7a8,10:0xe1cfb0,11:0x955949,12:0x804735,14:id==='1080107'?0xaaa197:0x9c9b98,
       15:0xece0bd,16:0xe6dbc4})[num]:!row&&({42:0xad503b,44:0xdbcdbe,46:0xe2dcc1,48:0x98523b,60:0xddc3a7,62:0xe8e1c5})[num]
     const tint=C(custom||(stucco?[0xd0b79a,0xe3d4bd,0xe0caa9,0xdaced0,0xc4c4a9,0xb9c0bc][num%6]:[0xb75f41,0x9d5d4d,0x9d5140,0xa25541,0xb86652][num%5]))
     const roof=C(0x645e59),scale=stucco?5.51:1.81
     for(let [a,d,c] of T.ShapeUtils.triangulateShape(shape,[])){
       const j=plain.vertexCount
       for(let n of [a,c,d])plain.v([shape[n].x,top,shape[n].y],[0,1,0],roof,0,0)
       plain.indices.push(j,j+1,j+2)
     }
     for(let i=0;i<p.length;i++){
       let [x,z]=p[i],[X,Z]=p[(i+1)%p.length],dx=X-x,dz=Z-z,r=hypot(dx,dz)
       if(r<.02)continue
       const cx=(x+X)*.5,cz=(z+Z)*.5
       const out=alt(cx,cz),floor=out-.7
       wall.q([x,floor,z],[X,floor,Z],[X,top,Z],[x,top,z],tint,[0,(floor-y)/scale,r/scale,H/scale],undefined,.65,1.07)
       if(!mid||r<3.4)continue
       const primary=Math.abs(dz)<.21*r&&(south?dx<0:dx>0)&&(row?cz> -36:south?cz+.069*cx< -73:cz+.069*cx> -85)
       const corner=(id==='1078085'||id==='1078075'||id==='1008854')&&dz/r>.98||['1066883','1082547','1088875'].includes(id)&&dz/r<-.98
       if(!primary&&!corner)continue
       // Subdivide the university's combined frontage into its original houses.
       const houseCount=primary?id==='1078085'?7:id==='1078081'?2:1:Math.max(1,Math.round(r/10)),width=r/houseCount
       for(let j=0;j<houseCount;j++){
         let a=edge([x,z],[X,Z],j/houseCount)
         const nb=id==='1078085'?13-j:id==='1078081'?8-j:id==='1080107'&&row?3:num
         facade(a,dx/r,dz/r,width,out,top-out,nb,row,primary,south,id)
       }
     }
   }
   function facade([A,D],u,v,w,y,h,num,row,front,south,id){
     const pt=(x,Y,z)=>[A+x*u-v*z,Y+y,D+x*v+z*u]
     const P=(mesh,x,Y,z,d,e,col=white,uv=unitUV,shade=1)=>mesh.q(pt(x-d/2,Y-e/2,z),pt(x+d/2,Y-e/2,z),pt(x+d/2,Y+e/2,z),pt(x-d/2,Y+e/2,z),col,uv,undefined,shade,1)
     const panes=(x,Y,z,d,e,t)=>P(windows,x,Y,z,d,e,white,[(t%4)*.25+.001,t>3?.001:.501,(t%4+1)*.25-.001,t>3?.499:.999],.76)
     const lavender=id==='1083131',steel=south&&(num===12||num===14),brickMews=south&&num<=2
     const trim=row?(num>18?0xb9957b:0xe1d8c5):lavender?0xb7a4a9:steel?0x312f2a:
       brickMews?0xe3dbc7:south?[0x553129,0x7a4339,0x54372f,0x66504c][num%4]:
       [0x526559,0x39383a,0x734135,0x364651,0x8c8c80][num%5]
     const body=row?0x48312a:trim,entry=row?[0x1b2724,0x1d2429,0x332822,0x19302b][num%4]:
       lavender?0xf1ecdc:south?[0x372824,0x394755,0x403633,0x743427][num%4]:body,roof=row?0x514840:0x5e5143
     const stories=row?h>20?5:4:h>9?3:2,floor=row?1.69:.13,R=(h-floor-.51)/(row&&num<=13?3.827:stories)
     const bays=Math.max(2,Math.round(w/(row?2.83:2.52))),bay=w/bays,d=(row?.459:.51)*bay
     const left=row&&num<=13?true:steel||num%4!==1,door=left?bay*.5:w-bay*.5
     const plant=k.rng(Math.round(A*12757+D*229681+num*17))
     const ivyCard=(x,Y,z,size,t,q,a,shade)=>{
       const W=cos(a)*size*.5,dZ=sin(a)*size*.5,dx=(plant()-.5)*size*.137
       const uv=q%2*.5+.005,v0=q>1?.005:.505
       const uv1=plant()<.5?[uv,v0,uv+.49,v0+.49]:[uv+.49,v0,uv,v0+.49]
       const color=C(q===1?0xd1e1dc:q===3?0xfff0db:0xf5ffd1).multiplyScalar(.72+plant()*.35)
       leaves.q(pt(x-W,Y,z-dZ),pt(x+W,Y,z+dZ),pt(x+W+dx,Y+t,z+dZ+.059),pt(x-W+dx,Y+t,z-dZ+.059),color,uv1,[-.31*v,.95,.31*u],shade,.99)
     }
     const vine=(x,Y,z,L,t)=>{
       // Keep the window pattern deterministic. These three calls are the
       // original allocation, independent of the new branch distribution.
       const shade=rng()*.22+.47,thick=rng(),hue=rng()
       const petal=t<.56&&hue>.38
       for(let i=0;i<4;i++)ivyCard(x,Y,z,L*(.73+.36*plant()),t*(.83+.34*plant()),i===1&&petal?3:2,(i-1.5)*(.48+.33*thick),shade)
     }
     // Stem with irregular side shoots rooted at the downpipe. Carry
     // leaves across the lintel, without a broad rectangle of foliage.
     const creeper=(x,rise,reach)=>{
       const dir=x>w*.5?-1:1
       let X=x,Y=.029
       for(let i=0;i<9;i++){
         const u=(i+1)/9,X2=x+dir*(.22+.24*plant())*sin(u*7)+dir*u*u*u*reach
         const Y2=rise*u
         rod(X,Y,.198,X2,Y2,.198,.036-.023*u,0x403525,5)
         const spread=.54+.71*plant()
         ivyCard(X,Y-.074,.183,spread,Y2-Y+.576,i%2,plant()*.185-.091,.54)
         ivyCard(X+dir*.028,Y,.236,spread*.724,Y2-Y+.467,i%2,plant()*.444-.222,.68)
         if(i>2&&plant()<.62){
           for(let j=0;j<3;j++)ivyCard(X2+j*dir*.302,Y2-.46-.18*j,.195,.751,.88,(j+i)%2,plant()*.199-.1,.56)
         }
         X=X2;Y=Y2
       }
     }
     const attic=row&&num<=13
     const ledges=()=>{
       const bottom=floor+R*3-.263
       if(attic){
         P(plain,w/2,(bottom+h-.073)/2,.017,w-.008,h-.073-bottom,C(0xf4ebd8),unitUV,.92)
         box(w/2,bottom,.109,w-.022,.108,.263,0x875744)
         box(w/2,bottom+.083,.086,w-.019,.058,.197,0xf3e4ce)
         if(near)for(let i=0;i<bays;i++)box(i*bay+bay*.5,bottom+1.017,.048,bay-.418,.091,.064,0xb7aa9b)
       }
       if(!near)return
       const down=attic?.137:w-.216
       rod(down,.033,.142,down,h-.082,.142,.053,0x51403a,6)
       for(let j=0;j<stories;j++)box(down,floor+R*j,.142,.15,.071,.119,0x423632)
       // Lateral branch of the copper leader and its return in the garden.
       rod(down,.452,.147,down,.318,.423,.054,0x4c4540,6)
       rod(down,.318,.423,down,.209,.423,.054,0x4c4540,6)
       if(!front)return
       for(let j=1;j<bays;j++){
         const x=j*bay
         P(plain,x,1,.021,.017,1.266,C(0x89796a))
       }
     }
     const rowLight=(x,Y,d,H,j,level)=>{
       const top=Y+H*.5,bot=Y-H*.5,cap=level===3&&attic
       const a=(num*33+j*77+level*19+3)%17,ac=a<5&&!(!level&&a>0)
       const frame=cap?0xbfb9ab:level?0xa99f8d:0xe6dfce,paint=level===0?0xeae4d6:trim
       for(let sign of [-1,1])box(x+sign*d*.5,Y,.067,.061,H+.033,.113,frame)
       box(x,Y,.076,d-.031,.051,.096,frame)
       box(x,top+.178,.132,d+.306,.057,.163,paint)
       if(ac){
         // Slightly offset compact window air conditioners, with front
         // condenser fins, side vents, gasket and a triangulated bracket.
         const side=(num+j)%2?1:-1,u=x+side*d*.12,t=bot+.268,width=.56+.036*(a%3)
         const tint=[0xbfbcb2,0xd5cebc,0x8b8680,0xaba995,0xbab2a3][a]
         box(u,t,.225,width+.061,.447,.423,tint)
         P(signs,u,t,.442,width-.034,.337,white,[.878,.503,.998,.743])
         box(u,t-.239,.211,width+.07,.041,.527,0x534e4a)
         for(let i of [-1,1]){
           const p=u+i*(width*.5+.037)
           signs.q(pt(p,t-.119,.169),pt(p,t-.119,.371),pt(p,t+.139,.371),pt(p,t+.139,.169),white,[.879,.505,.997,.741])
           rod(p-i*.08,t-.271,.382,p-i*.08,t-.547,.045,.017,0x776b61,4)
         }
       }
       return ac
     }
     const garden=(x,j)=>{
       panes(x,.783,.059,d,.965,6)
       P(rails,x,.791,.126,d,.974,black)
       box(x,.089,1.994,bay-.027,.291,3.357,0x504338)
       box(x,.099,3.713,bay-.009,.322,.237,attic?0xbab09a:0x918073)
       box(x,.293,3.738,bay-.006,.078,.252,attic?0xd6cdbb:0xa29183)
       P(rails,x,.858,3.719,bay,1.064,black,[0,0,2,1])
       box(x,1.194,3.721,bay,.047,.067,iron)
       box(x,.472,3.721,bay,.048,.069,iron)
       // Two growing depths break up the succession of uniform hedges.
       const high=(num+j)%4
       for(let i=0;i<5;i++){
         const a=x+bay*(i-2)/5
         const leafH=.46+plant()*.57+(i===2&&high!==0?.568:0)
         vine(a,.236,high%2?2.511:2.091,.942,leafH)
         for(let n=0;n<2;n++)ivyCard(a+.115*n,.271,3.11-n*.19,.876,.427+.327*plant(),(i+num)%3===2?3:2,plant()*.92-.47,.56)
       }
       const leftEnd=x-bay*.5
       for(let end of [leftEnd,x]){
         box(end,.806,3.706,.059,1.162,.067,iron)
         box(end,1.344,3.706,.09,.06,.096,iron)
         plain.tube(pt(end,1.376,3.706),pt(end,1.513,3.706),.05,.001,black,5)
       }
       // Recessed hand-wrought arch beside the flight and near jamb.
       if(Math.abs(j-(left?1:bays-2))<.1||j===bays-1){
         const start=left?leftEnd+.041:leftEnd+bay-.041
         P(rails,start+(left?.161:-.161),.812,3.671,.332,.967,black)
         for(let i=0;i<2;i++){
           const h=.643+i*.31,rad=.153
           let at
           for(let n=0;n<=10;n++){
             const t=TURNS*n/10,p=pt(start+(left?.179:-.179)+rad*cos(t),h+rad*sin(t),3.794)
             if(at)plain.tube(at,p,.011,.011,black,4)
             at=p
           }
         }
         const s=left?1:-1
         plain.tube(pt(start,.292,3.702),pt(start,1.657,3.702),.06,.048,black,7)
         for(let y of [.45,1.213,1.386,1.596])box(start,y,3.703,.155,.051,.137,iron)
         plain.tube(pt(start,1.623,3.7),pt(start,1.739,3.7),.071,.002,black,6)
         if(num%4===2&&Math.abs(j-(left?1:bays-2))<.1){
           // Dark freestanding gaslight within the garden.
           const a=start+s*.424
           rod(a,.232,3.427,a,2.302,3.427,.054,iron,7)
           rod(a,.241,3.427,a,.724,3.427,.098,iron,7)
           plain.tube(pt(a,2.25,3.427),pt(a,2.413,3.427),.066,.201,black,6)
           plain.tube(pt(a,2.413,3.427),pt(a,2.815,3.427),.17,.224,C(0xbbb39e),6)
           for(let n=0;n<6;n++){
             const b=TURNS*n/6
             rod(a+.17*sin(b),2.414,3.427+.17*cos(b),a+.221*sin(b),2.825,3.427+.221*cos(b),.014,iron,4)
           }
           plain.tube(pt(a,2.807,3.427),pt(a,3.111,3.427),.282,.034,black,6)
           rod(a,3.101,3.427,a,3.216,3.427,.038,iron,5)
         }
       }
     }
     const stoop=(ew,lintel)=>{
       for(let j=0;j<9;j++){
         const H=floor*(9-j)/9,z=.954+j*.277
         box(door,H*.5,z,ew+.543,H,.277,trim)
         box(door,H-.018,z+.133,ew+.556,.045,.043,attic?0xdcd5c7:0xb09379)
       }
       box(door,floor/2,.385,ew+.57,floor,.862,trim)
       for(let s of [-1,1]){
         const x=door+s*(ew*.5+.119),X=x+s*.073
         plain.tube(pt(x,floor,.55),pt(x,lintel+.145,.55),.172,.139,C(trim),12)
         for(let [y,H,size]of [[floor+.095,.189,.435],[floor+.211,.073,.385],[lintel-.069,.074,.348],[lintel+.084,.192,.444]]){
           box(x,y,.55,size,H,size,trim)
         }
         for(let a of [-1,1])rod(x+a*.142,lintel+.061,.431,x+a*.142,lintel+.061,.772,.099,trim,8)
         const color=attic?0xd7cdbc:iron
         rod(X,floor+.873,.923,X,.91,3.197,attic?.067:.039,color,7)
         for(let j=0;j<9;j++){
           const y=floor*(9-j)/9,z=1+j*.277
           box(X,y+.419,z,.036,.885,.037,iron)
           box(X,y+.245,z,.069,.054,.071,iron)
           if(j%2===0)box(X,y+.637,z,.079,.06,.071,iron)
         }
         box(X,.566,3.234,.112,1.136,.115,color)
         box(X,.943,3.234,.191,.089,.188,color)
         plain.tube(pt(X,.994,3.234),pt(X,1.091,3.234),.094,.062,C(color),8)
         if(attic){
           const xx=door+s*(ew*.5-.105)
           P(windows,xx,floor+1.323,.204,.205,2.352,C(0xbaa588),[.501,.001,.748,.499])
           box(xx-s*.147,floor+1.336,.219,.067,2.499,.062,trim)
         }
       }
       box(door,lintel+.274,.375,ew+.77,.297,1.003,trim)
       box(door,lintel+.451,.395,ew+.885,.096,1.12,pale)
       box(door,lintel+.158,.416,ew+.855,.054,1.065,pale)
       for(let j=0;j<bays;j++){
         const x=(j+.5)*bay
         if(Math.abs(x-door)>.5)garden(x,j)
       }
     }
     // Black iron night lantern with a splayed cap and glazed body.
     // All parts use the same opaque batch as the painted doors.
     const lantern=(x,Y,size,twin=false)=>{
       const u=size*.5,z=.197+size*.49
       box(x,Y+.04,.054,size*.62,size*1.41,.113,iron)
       rod(x,Y+u,.08,x,Y+u,z,.025,iron,5)
       box(x,Y,z,size*.82,size*1.129,size*.77,0xc7b996)
       for(let a of [-1,1])for(let s of [-1,1]){
         rod(x+a*u*.767,Y-u*1.077,z+s*u*.72,x+a*u,Y+u*1.08,z+s*u*.939,.014,iron,4)
       }
       box(x,Y-u*1.101,z,size*.926,.052,size*.887,iron)
       box(x,Y+u*1.106,z,size*1.307,.046,size*1.283,iron)
       plain.tube(pt(x,Y+u*1.1,z),pt(x,Y+u*1.91,z),u*1.514,.039,black,8)
       rod(x,Y+u*1.847,z,x,Y+u*2.3,z,.032,iron,6)
       if(twin)for(let s of [-1,1]){
         const a=x+s*size*1.83
         box(a,Y,.061,.069,.245,.116,iron)
         rod(a,Y+.049,.104,x+s*.911*size,Y+size*.677,.177,.017,iron,5)
         rod(x+s*.911*size,Y+size*.677,.177,x,Y+.781*size,z,.017,iron,5)
       }
     }
     const nameplate=(x,Y,side)=>{
       const X=x+.28*side
       box(X,Y,.059,.449,.259,.099,0x3b3024)
       P(signs,X,Y,.114,.409,.218,white,[.502,.505,.747,.746])
     }
     const hardware=(ew,lintel)=>{
       const knob=row?0xe0b974:0xb38848,letterY=floor+.684
       const handle=door+(row?.127:.31)
       // Each post slot casts a shadow under its hood.
       box(door,letterY,.212,.298,.089,.035,knob)
       P(plain,door,letterY,.233,.248,.037,C(0x28231c))
       box(door,letterY+.048,.243,.302,.028,.069,knob)
       box(handle,floor+.999,.227,.082,.239,.029,knob)
       rod(handle,floor+.942,.23,handle,floor+.942,.299,.024,knob,6)
       rod(handle,floor+.926,.291,handle,floor+1.069,.291,.023,knob,6)
       const at=door+(left?1:-1)*(ew*.5+.206)
       if(row||num%4!==2){
         box(at,floor+1.378,.068,.167,.218,.108,iron)
         P(signs,at,floor+1.378,.131,.148,.177,white,[.752,.507,.872,.743])
       }
       if(row){
         for(let s of [-1,1]){
           const x=door+s*(ew*.5+.438)
           lantern(x,floor+1.991,.261)
         }
         if(num<=13)nameplate(at,floor+1.764,left?1:-1)
       }else{
         box(door-ew*.5-.047,lintel*.5,.082,.09,lintel,.156,trim)
         box(door+ew*.5+.047,lintel*.5,.082,.09,lintel,.156,trim)
         if(lavender)louvres(door,lintel*.5,ew+.092,lintel,.396)
         if(num===15||num===16)porch(lintel)
         else if(num%3!==1||lavender)lantern(door,lintel+(lavender?.491:.342),lavender?.365:.204,lavender)
         else lantern(at+(left?.071:-.071),2.057,.219)
         if(num===2||num===3||num===44||num===62)nameplate(at,1.75,left?1:-1)
       }
     }
     const porch=Y=>{
       // A shallow sloping, weathered canopy on the two east houses.
       const shade=C(num===15?0x784743:0x6a4637),a=.144,c=w-.156,b=Y+.749,l=Y+.294
       plain.q(pt(a,l,.979),pt(c,l,.979),pt(c,b,.039),pt(a,b,.039),shade)
       plain.q(pt(c,l-.073,.979),pt(a,l-.073,.979),pt(a,b-.073,.039),pt(c,b-.073,.039),C(0x51372a))
       box(w/2,l-.023,.982,w-.294,.122,.089,0x5d3731)
       for(let i=0;i<5;i++){
         const x=a+.133+i*(c-a-.266)*.25
         rod(x,l-.073,.984,x,b-.057,.019,.046,0x674135,4)
         rod(x,l-.046,.732,x,l-.503,.076,.048,0x603835,4)
       }
       for(let i=0;i<36;i++){
         const x=a+plant()*(c-a-.22),t=plant()*.86,H=l+t*(b-l)+.009,d=.026+.171*plant(),e=.975-t*.94
         plain.q(pt(x,H,e),pt(x+d,H,e),pt(x+d*.97,H+.028,e-.058),pt(x+.011,H+.02,e-.041),C(i%3?0x86514b:0x986f58))
       }
     }
     // Tall light to the artists' studios, lower domestic sashes and
     // carriage folds are separate cuts in the former stable elevations.
     const atelier=!row&&front&&(south||[44,46,48,52,58,60].includes(num))
     const louvres=(x,Y,d,H,span)=>{
       const color=C(trim),low=Y-H*.5
       for(let s of [-1,1]){
         const a=x+s*(d/2+span*.5+.066)
         box(a,Y,.051,span,H,.099,trim)
         P(plain,a,Y,.108,span-.079,H-.081,C(0x4c413e),unitUV,.39)
         // Tapered blades pick up the sky. No coincident shutter overlays.
         const n=Math.max(8,Math.round((H-.17)/.081)),rise=(H-.171)/n,L=(span-.086)*.5
         for(let j=0;j<n;j++){
           const b=low+.081+j*rise
           plain.q(pt(a-L,b,.144),pt(a+L,b,.144),pt(a+L,b+rise*.828,.115),pt(a-L,b+rise*.828,.115),color,unitUV,undefined,.86,.57)
         }
         box(a,Y,.139,span,.083,.036,trim)
       }
     }
     const flowerSill=(x,Y,d)=>{
       box(x,Y-.095,.252,d,.23,.344,lavender?0xb39797:0x484134)
       box(x,Y-.011,.276,d+.041,.047,.369,lavender?0xcfb5b6:0x625549)
       const n=Math.floor(d/.363)
       for(let j=0;j<n;j++){
         const a=x+d*((j+.5)/n-.5)
         vine(a,Y-.033,.307,.52,.21+.23*plant())
         if(j%3===0||lavender)ivyCard(a,Y-.098,.396,.497,.369,3,-.011,.79)
       }
     }
     const sash=(x,bottom,d,H,n,flags='')=>{
       const bar=flags.includes('b'),shutter=flags.includes('s'),tall=flags.includes('t')
       const hue=flags.includes('w')?0xd9d1bd:trim,sill=flags.includes('r')?0x804633:hue
       const y=bottom+H*.5,sky=bottom+H
       P(plain,x,y,.024,d+.155,H+.144,C(0x342b29),unitUV,.41)
       const split=tall?2:1
       for(let i=0;i<n;i++)for(let j=0;j<split;j++){
         const X=x+((i+.5)/n-.5)*d,Y=bottom+(j+.5)*H/split
         panes(X,Y,.049,d/n-.027,H/split-.041,tall||bar?6:(num+i+3)%8)
       }
       if(!near)return
       box(x,bottom-.07,.088,d+.186,.132,.226,sill)
       if(brickMews||tall)box(x,sky+.066,.061,d+.199,.13,.167,hue)
       for(let i=0;i<=n;i++)box(x+d*(i/n-.5),y,.072,.064,H+.052,.073,hue)
       for(let j=0;j<=split;j++)box(x,bottom+H*j/split,.087,d+.089,.061,.081,hue)
       if(bar){
         const N=Math.max(5,Math.ceil(d/.161)),thick=lavender?.022:.015,metal=C(lavender?0xb5b0a9:0x252120)
         for(let i=0;i<=N;i++){
           const a=x+d*(i/N-.5)
           P(plain,a,y,.149,thick,H,metal)
         }
         for(let j of [-.29,.29])box(x,y+H*j,.163,d+.08,.039,.037,lavender?0xb5b0a9:0x222022)
       }
       if(shutter)louvres(x,y,d,H,lavender?.421:.312)
       if(flags.includes('f'))flowerSill(x,bottom,d+.021)
     }
     const studioLights=()=>{
       const wid=w-bay,ctr=left?bay+wid*.5:wid*.5
       if(steel){
         const H=Math.min(5.41,h-.964),d=wid*(lavender?.551:.627)
         sash(ctr,.966,d,H,3,lavender?'btsfw':num===12?'tfr':'tbf')
         if(lavender)sash(door,4.372,bay*.61,2.014,2,'swf')
         if(h>8.69)for(let x of [door,ctr])sash(x,h-1.967,x===door?bay*.551:d,.996,2,lavender?'sw':'')
         return
       }
       const L=R+.26,hi=Math.min(R*.624,2.32),sill=.836+(num%3)*.094
       if(brickMews){
         sash(ctr,sill,wid*.677,1.868,3,num===2?'wf':'w')
         sash(ctr,L+.33,wid*.652,hi,3,'w')
         sash(door,L+.33,bay*.455,hi,1,'w')
       }else if([3,4,5,6,7,8,9,10,11,52,58,60].includes(num)){
         // Paired steel lights on some fronts, iron guards over others.
         const ribbon=[3,4,6,8,9,58].includes(num)
         if(ribbon)sash(ctr,sill,wid*.73,1.79,3,num%2?'brf':'br')
         else for(let i of [-1,1])sash(ctr+i*wid*.229,sill,wid*.261,1.833,1,i===1&&num!==11?'bsfr':'br')
         if(num%3===0||num===7)sash(ctr,L+.31,wid*.663,hi,3,'r')
         else for(let i of [-1,1])sash(ctr+i*wid*.229,L+.31,wid*.265,hi,1,i===1&&num%2?'sr':'r')
         sash(door,L+.31,bay*.477,hi,1,'r')
         if(near){
           const a=ctr+(ribbon?0:wid*.229)
           P(plain,a,.271,.05,.88,.393,C(0x252429))
           P(rails,a,.279,.099,.902,.411,black)
         }
       }else{
         for(let i of [-1,1]){
           const a=ctr+i*wid*.213
           sash(a,sill,wid*.28,1.788,1,i===1?'rb':'b')
           sash(a,L+.309,wid*.279,hi,1,'r')
         }
         sash(door,L+.309,bay*.449,hi,1,'r')
       }
       if(stories===3)for(let i=0;i<3;i++)sash((i+.5)*w/3,2*R+.56,w*.159,hi,1,'')
     }
     k.group(A,y,D,-Math.atan2(v,u),()=>{
       box(w/2,h-.21,.124,w-.025,.28,.35,roof)
       if(row){
         ledges()
         P(plain,w/2,.75,.018,w-.008,2,C(num>18?0x9d7862:0xded7c6),unitUV,.51)
         box(w/2,floor,.109,w-.012,.15,.248,trim)
       }
       if(near){
         box(w*.5,h-.47,.055,w-.023,.12,.145,0x382f29)
         box(w*.5,h-.015,.168,w-.014,.109,.47,trim)
         if(front){
           box(.14,h+.47,-1.81,.58,1.29,.91,0x884c3c)
           box(.14,h+1.08,-1.81,.708,.17,1.07,pale)
           for(let t=.31;t<w-.14;t+=row?.47:.86)box(t,h-.351,.19,.137,.231,.17,trim)
         }
       }
       if(atelier)studioLights()
       else for(let level=0;level<stories;level++){
         const base=floor+R*level,wh=(attic&&level===3?.455:row&&level===0?.761:.643)*R
         for(let j=0;j<bays;j++){
           const x=(j+.5)*bay,Y=base+.45+wh/2
           if(!level&&front&&(!row||Math.abs(x-door)<.5))continue
           panes(x,Y,.051,d,wh,Math.floor(rng()*8))
           if(!near)continue
           box(x,Y+wh/2+.087,.078,d+.243,.18,.19,trim)
           box(x,Y-wh/2-.061,.123,d+.21,.14,.288,trim)
           const ac=row&&rowLight(x,Y,d,wh,j,level)
           if(!row&&num%3!==1&&bay-d>.74){
             for(let s of [-1,1]){
               const u=x+s*(d/2+.211)
               box(u,Y,.049,.363,wh,.081,trim)
               P(plain,u,Y,.096,.266,wh-.133,C(0x4f4941),unitUV,.45)
               for(let i=-2;i<=2;i++)P(plain,u,Y+wh*i*.17,.108,.274,wh*.144,C(trim))
             }
           }
           if(front&&!ac&&level===(row?0:1)&&rng()<.41){
             box(x,Y-wh/2-.08,.297,d*.91,.255,.31,0x3a423b)
             for(let u of [-.29,0,.29])vine(x+u*d,Y-wh/2-.04,.32,.57,.47)
           }
         }
       }
       if(!front)return
       const lintel=floor+(atelier?Math.min(2.716,Math.max(2.246,R*.755)):R*.795)
       if(!row&&!atelier){
         const X=left?(bay+w)*.5:(w-bay)*.5,d=(w-bay)*.89
         box(X,lintel/2,.032,d,lintel,.113,trim)
         const n=Math.max(3,Math.round(d/.91))
         for(let j=0;j<n;j++){
           const u=X+(j+.5-n/2)*d/n
           panes(u,lintel*.66,.121,d/n-.064,lintel*.574,6)
           if(near)box(u,lintel*.197,.113,d/n-.14,lintel*.299,.081,body)
         }
         box(X,lintel+.116,.081,d+.178,.196,.21,trim)
       }
       const ew=Math.min(bay-.32,row?1.83:1.19),doorH=lintel-floor
       box(door,floor+doorH/2,.078,ew,doorH,.13,entry)
       if(!near)return
       panes(door,lintel-.261,.178,ew-.068,.437,2)
       for(let s of [-1,1])for(let Y of [.19,.527]){
         const x=door+s*ew*.22
         box(x,floor+doorH*Y,.155,ew*.393,doorH*.298,.037,trim)
         box(x,floor+doorH*Y,.185,ew*.344,doorH*.267,.032,entry)
       }
       hardware(ew,lintel)
       const ix=num<29?num-1:28+Math.min(3,(64-num)/2)
       if(num<=28||num>=58)P(signs,door,lintel-.648,.222,.217,.193,white,[ix%8*.0625+.001,.375-(ix>>3)*.125+.002,(ix%8+1)*.0625-.001,.50-(ix>>3)*.125-.002])
       if(row){
         stoop(ew,lintel)
         if(num===7||num===12||num===2){
           rod(door,5.81,.14,door,7.84,2.42,.031,iron,6)
           signs.q(pt(door,5.89,1.205),pt(door,6.78,2.34),pt(door,7.741,2.34),pt(door,6.84,1.205),white,[0,.5,.5,.75])
         }
       }else{
         box(door,.079,.233,ew+.34,.233,.47,pale)
         box(door,lintel+.092,.177,ew+.357,.148,.41,trim)
         const x=left?w-.531:.531
         rod(x,-.253,.198,x,h-.117,.198,.052,iron,6)
         if(num%4!==0&&!lavender&&num!==2&&num!==1&&num!==12){
           rod(x,-.183,.436,x,.41,.436,.205,0x794339,9)
           rod(x,.264,.436,x,.456,.436,.238,0xa45d46,9)
           rod(x,.427,.436,x,.498,.436,.269,0xc67b59,11)
           vine(x,.42,.438,.943,.91)
         }
         if(!lavender&&(num%3===0||num===7||num===5||num===58))creeper(x,h*(.61+.21*plant()),w*(.17+.16*plant()))
       }
     })
   }
   k.group(b.x,0,b.z,b.ry,()=>{
     if(near){
       // A quiet private lane. Visitors stand on the actual stones outside
       // the walking strip, away from either carriage gate.
       const transform=(x,z)=>[b.x+x*cos(b.ry)+z*sin(b.ry),b.z+z*cos(b.ry)-x*sin(b.ry)]
       const visitors=k.parent.userData.outlooks??=[]
       for(const [x,z,t,w,a]of [[24.78,-80.97,22.1,-73.67,.188],[58.28,-76.54,65,-84.32,null],[100.8,-80.7,99,-73.74,.309]]){
         const p=transform(x,z-x*.069)
         visitors.push([...p,...transform(t,w-t*.069),a,(k.height?.(...p)||0)+mewsGrade])
       }
     }
     k.phases(...northRows.map(([id,num,H,kind])=>function mewsFront(){
       if(kind==='tower')return oneFifth(H)
       let p=b.members[id]?.map(q=>local(...q))
       if(!p)return
       if(id==='1078085')p=p.filter(([x,z])=>!(x>60&&x<62&&z> -36))
       // Survey rings retain former party markers. Split 7 and 8 once,
       // keeping the separate return at the end of number 15 intact.
       if(id==='1078081')p=p.filter(([x,z])=>!(x>58&&x<59&&z< -77))
       if(id==='1080106')p=p.filter(([x,z])=>!(x>118&&x<119&&z< -81))
       if(id==='1077905')p=p.filter(([x,z])=>!(x>95&&x<96&&z> -92))
       if(id==='1080107'){
         house(cut(p,-69.58,false),num,H,kind,id)
         house(cut(p,-69.58,true),num,8.81,'south',id)
       }else house(p,num,H,kind,id)
     }))
     if(near)k.phases(function mewsLane(){
       const cobble=layer(k,mats.cobble),lane=(x,t)=>[x,alt(x,t-.069*x)+mewsGrade,t-.069*x],gutter=C(0x766f6b)
       for(let x=11;x<130;x++)for(let j=0;j<3;j++){
         const z=-75.69-j*1.94
         cobble.q(lane(x,z),lane(x+1,z),lane(x+1,z-1.94),lane(x,z-1.94),white,[x/5.82,j/3,(x+1)/5.82,(j+1)/3])
         if(j===0)for(let t of [-75.46,-81.51])plain.q(lane(x,t),lane(x+1,t),lane(x+1,t-.23),lane(x,t-.23),gutter)
       }
       cobble.flush()
       // Flush covers over the staggered channels. All four corners
       // sample the camber, including the steeper University Place end.
       for(const [x,t,kind]of [[16,-80.93,1],[21.16,-76.98,0],[30.28,-77.2,1],
           [45.6,-80.62,0],[54.31,-76.22,1],[73.3,-80.83,1],[80.15,-77.19,0],
           [94.77,-76.39,1],[100.78,-76.55,0],[102,-76.59,0],[118.58,-80.94,1],[128,-76.43,1]]){
         const l=kind?.44:.5,d=kind?.279:.5
         const v=(a,b)=>{const p=lane(a,b);p[1]+=.008;return p}
         signs.q(v(x-l,t+d),v(x+l,t+d),v(x+l,t-d),v(x-l,t-d),C(kind?0xbdb8b2:0xe5dfdb),kind?[.752,.002,.998,.498]:[.502,.002,.748,.498])
       }
       // The two leaves are swung in so the access along the lane and
       // the two narrow sidewalks remain open on both ends.
       for(let [x,side] of [[10.69,1],[130.62,-1]]){
         for(let s of [-1,1]){
           const z=-78.58-x*.069+s*3.139,y=alt(x,z)-.075
           const pt=(a,b,d=0)=>[x+a*side,y+b,z-a*side*.069+s*(d+.119*a)]
           const r=(p,q,r,c=black)=>plain.tube(p,q,r,r,c,6)
           for(let [bottom,top,a,d]of [[-.28,.16,.148,.148],[.16,.28,.137,.111],[.28,2.262,.084,.084],[2.262,2.383,.106,.109],[2.38,2.46,.091,.058]]){
             plain.tube(pt(0,bottom),pt(0,top),a,d,black,8)
           }
           k.sphere(x,y+2.498,z,.106,.096,.106,iron)
           for(let t of [.146,1.749,1.91])r(pt(0,t),pt(3.002,t),.028)
           for(let [a,d]of [[.219,1.955],[1.955,.219]])r(pt(.08,a),pt(2.998,d),.023)
           for(let j=1;j<=19;j++){
             const a=j*3/19,radius=j===19?.036:.014,h=1.979+(j%4===0?.09:0)
             r(pt(a,.084),pt(a,h),radius)
             plain.tube(pt(a,h),pt(a,h+.118),.048,.005,black,5)
             if(j%4===0)plain.tube(pt(a,h-.041),pt(a,h+.005),.051,.042,black,6)
           }
           for(let j of [0,3]){
             r(pt(j,.107),pt(j,1.96),.043)
             for(let t of [.303,1.887])r(pt(j-.064,t),pt(j+.143,t),.059)
           }
           // Readable from the carriageway, tipped toward the entrance.
           const bl=pt(1.088,1.218,-.123),br=pt(1.897,1.218,-.067)
           signs.q(bl,br,pt(1.897,1.628,-.067),pt(1.088,1.628,-.123),white,
             s*side>0?[.997,.756,.752,.995]:[.503,.756,.749,.995])
           if(s*side>0){
             const a=.606,df=-side*.114
             const p=(q,H)=>[x+df,y+H,z+q*side]
             box(x,y+2.18,z,1e-1,.338,1.254,iron)
             signs.q(p(-a,2.04),p(a,2.04),p(a,2.32),p(-a,2.32),white,[.001,.752,.498,.997])
           }
         }
       }
     })
     for(let l of new Set([plain,brick,windows,rails,leaves,signs,stuccoWalls,script,sheen]))if(l)k.phases(function mewsSurfaces(){l.flush()})
   })
 }
 // Attended handcarts in the two wide bays by the arch and SW walk.
 // World XZ, counter yaw, vendor style, paving height in mm and art seed.
 window.WashingtonStalls=[
   [-221.81,-992.314,0.526,1,12,21],
   [-232.374,-924.715,2.161,0,19,13]
 ]
 window.Landmarks ||= {}
 window.Landmarks.washingtonMews={
   phased:true,phaseMid:true,
   label:'Washington Mews',laneTop:mewsGrade,bins:northRows.map(row=>row[0]),north:32.84,
   lon:-73.99709841,lat:40.731238488,w:303,depth:216,h:21,
   build:northFrontages
 }
 // Test only candidate lawn bounds. The city survey beneath much of this
 // turf is a road cut, around 18 cm below the authored grass surface.
 const lawns=beds.map(path=>{
   const x=path.map(p=>p[0]),z=path.map(p=>p[1])
   return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),path]
 })
 window.Landmarks.washington={
   phased:true,phaseMid:true,phaseFar:true,
   label:'Washington Square Park',bins:['1088400'],ignoreBins:['1088400'],north:32.84,walls,
   // The BIN spans only the Arch. The near group also owns the fountain
   // and chess players. Keep their owners inside CitySeating's distance
   // limit and offset the wider bounds with a shorter streaming margin.
   init(k,b){b.w=236;b.depth=172},nearRange:116,midRange:592,
   walk(x,z){
     if(hypot(x-F[0],z-F[1])<33.64)return .019
     if(x> -13.75&&x<14.72&&z> -11.1&&z<29)return .012
     if(x< -87&&x> -120&&z>82&&z<108){
       const h=hillHeight(x,z)
       if(h!==null)return h
     }
     for(let n=0;n<lawns.length;n++){
       const b=lawns[n]
       if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue
       const p=b[4]
       let inside=false
       for(let j=0,i=p.length-1;j<p.length;i=j++){
         const a=p[i],c=p[j]
         if((a[1]>z)!==(c[1]>z)&&x<a[0]+(z-a[1])*(c[0]-a[0])/(c[1]-a[1]))inside=!inside
       }
       if(inside)return .008
     }
     return null
   },
   build(k,b,lod=0){
     // A skyline tile needs only stone silhouette and broad foliage mass.
     const m=lod>1?{marble:0xd6cfc3}:register(k)
     k.group(b.x,0,b.z,b.ry,()=>{
       if(lod>1){
         const cloud=new k.T.IcosahedronGeometry(1,0),matrix=new k.T.Matrix4()
         if(!window.WashingtonGardens?.(k,{groves,beds,tables,lod,F}))for(const [x,z,d] of groves)if(d>=29){
           const r=Math.min(7,.153*d)
           k.add(cloud,0x4c7131,matrix.makeScale(r,r*1.28,r).setPosition(x,r*1.69,z))
         }
       }else{
         let managed
         const steps=[
           function gardenPlan(){managed=window.WashingtonGardens?.(k,{groves,beds,tables,lod,F})},
           function squareGround(){grounds(k,m,lod,managed)},
           function reliefLettering(){carving(k,m)},
           function archMasonry(){monument(k,m,lod)},
           function parkFixtures(){furniture(k,m,lod)}
         ]
         if(lod===0)steps.push(
           function barrelVault(){rosettes(k,m)},
           function washingtonAtWar(){statues(k,m,1)},
           function washingtonAtPeace(){statues(k,m,-1)}
         )
         if(k.phases)k.phases(...steps)
         else for(let step of steps)step()
         return
       }
       monument(k,m,lod)
     })
   }
 }
})()
