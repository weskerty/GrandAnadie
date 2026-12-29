// Gapstow Bridge and Pond promenades. Measurements and derivations in
// research/gapstow.md. Source paths are in the Grand Army Plaza frame.
;(()=>{
 const {PI,sin,cos,sqrt,min,max,floor,abs,pow,hypot,atan2}=Math,TAU=PI*2
 const sides=[-1,1],rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const A=-.609,C=cos(A),S=sin(A),X=-177.78,Z=-279.36
 const bx=-160,bz=-337
 const local=(x,z)=>[x-bx,z-bz],station=(u,v)=>[X+C*u+S*v,Z-S*u+C*v]
 const project=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)]
 // The Greensward Foundation gives 44 feet across the water, 12 feet
 // of clear rise and 76 feet for the side walls of the 1896 replacement.
 const H=3.6576,D=6.7056,L=11.5824,R=(D*D+H*H)/(2*H),half=2.263,end=25
 // Parapets turn into ankle-high curbs at the landings. Resolve the
 // grade before opening the sides, leaving the last metre at path level.
 const landingStart=23.9
 const vault=v=>H-R+sqrt(max(0,R*R-v*v))
 let pond=0,base=()=>0
 const [east,west,south]=[[[-48,-105],[-48,-113],[-52,-115.2],[-58,-113.2],[-65,-107],[-71,-103],[-78,-101],[-86,-101],[-91,-104],[-92.5,-111],[-95,-120],[-98.8,-132],[-99.2,-136],[-97.5,-140],[-94.5,-150],[-94,-156],[-96,-165],[-100.1,-170],[-103.3,-175],[-104,-180],[-103,-185],[-101.5,-191],[-101.1,-196],[-105.6,-201.3],[-112.1,-202.4],[-119,-205],[-122.75,-210],[-122.6,-221],[-122.4,-229],[-124.4,-235],[-126,-240],[-132.8,-245.5],[-138,-249],[-137.6,-254.5],[-137.4,-260],[-138.35,-266],[-141.75,-274],[-146.1,-280],[-149.2,-285],[-151.6,-290],[-151.9,-297],[-151,-302],[-151.8,-305],[-155.23,-307.4],[-159.8,-304],[-163.48,-299.84]],[[-192.08,-258.88],[-197,-258.21],[-200.91,-255.7],[-206.6,-254.7],[-214,-254.9],[-220,-255.5],[-226.7,-262.7],[-230.8,-267],[-235,-271],[-241,-274.6],[-249,-276.1],[-257,-275],[-270,-271.1],[-279.3,-266],[-287.9,-262],[-299,-258.1],[-307,-257.25],[-315,-256.1],[-324,-258.4],[-327,-262.8],[-324,-265.6],[-318.5,-270],[-314.2,-277],[-314.3,-290],[-313.4,-307],[-313.6,-314],[-315.7,-322],[-322.8,-330],[-330.75,-342],[-332.1,-350],[-332.6,-358],[-335.4,-362],[-340.1,-367],[-343.1,-370],[-339.8,-378],[-331.1,-386],[-322.8,-394],[-314.9,-403],[-308.5,-407],[-298,-410],[-287,-413.6],[-275.9,-415],[-264,-411.25],[-254.5,-407.2],[-246.6,-403],[-239.17,-402.25],[-228.94,-407],[-217.1,-415],[-205.6,-419],[-208,-427],[-212.95,-439],[-217.9,-455],[-222.44,-471],[-224.1,-483],[-224.44,-499],[-228.63,-515],[-231.5,-522],[-232.5,-527],[-234.5,-535],[-237.94,-543],[-243.3,-551],[-251.75,-559],[-264.06,-567],[-273.75,-571],[-277.9,-575],[-278.4,-584],[-275.05,-591],[-262.63,-599],[-256.25,-603],[-255.89,-610],[-256.32,-616],[-257.7,-621],[-255.48,-624],[-250.5,-628],[-245.91,-632]],[[-86,-101],[-89,-96],[-96,-90],[-106,-85.4],[-113,-85.2],[-121,-87.1],[-141,-96.9],[-149,-100.4],[-157,-102.3],[-165,-102.7],[-173,-101],[-189,-96.2],[-201,-93.8],[-217,-92.7],[-229,-93],[-241,-94.5],[-253,-97.6],[-261,-100.9],[-269,-106.7],[-277,-116.1],[-282.9,-122],[-285.9,-134],[-291,-146],[-297.1,-158],[-302.6,-170],[-305.3,-182],[-307.1,-210],[-308.3,-222],[-310.4,-234],[-315.3,-246],[-318.1,-250],[-324,-258.4]]]
 const shore=[[-213.74,-305.48],[-212.6,-305.8],[-210.84,-307.41],[-209.29,-308.22],[-205.22,-309.41],[-203.14,-310.44],[-201.81,-313.18],[-199.36,-314.95],[-194.87,-317.17],[-192.62,-317.5],[-190.37,-316.87],[-187.46,-313.56],[-183.5,-299.02],[-183.58,-292.65],[-182.5,-289.97],[-179.97,-287.52],[-168.49,-281.58],[-165.7,-281],[-153.22,-279.82],[-150.7,-278.12],[-146.59,-272.93],[-143.56,-267.88],[-141.99,-264.15],[-141.51,-261.91],[-141.3,-255.35],[-142.08,-249.96],[-142.82,-247.56],[-145.03,-244.74],[-145.36,-243.02],[-144.5,-240.09],[-144.07,-239.6],[-143.55,-239.51],[-139.88,-241.92],[-138.31,-241.84],[-133.78,-240.41],[-131.29,-238.37],[-127.87,-234.13],[-126.49,-231.24],[-126.3,-227.74],[-126.76,-224.12],[-129.81,-214.08],[-129.53,-211.1],[-126.7,-200.7],[-123.47,-195.53],[-122.81,-191.81],[-121.23,-188.73],[-117.2,-182.51],[-113.43,-179.86],[-110.95,-176.2],[-109.69,-173.03],[-106.67,-168.17],[-102.97,-164.73],[-101.26,-160.89],[-100.43,-154.63],[-100.82,-148.36],[-101.96,-145.22],[-108.6,-138.88],[-111.23,-135.57],[-111.51,-131.32],[-109.85,-123.57],[-107.46,-116.72],[-105.36,-111.7],[-104.81,-108.17],[-104.69,-104.85],[-104.9,-103.57],[-106.22,-100.4],[-107.18,-99.06],[-108.73,-98.09],[-111.67,-97.17],[-116.01,-97.42],[-121.32,-98.34],[-127.84,-102.16],[-132.61,-106.11],[-137.15,-111.32],[-140.83,-116.26],[-145.16,-118.61],[-149.28,-118.9],[-160.49,-114.58],[-180.46,-105.27],[-191.65,-101.54],[-208.54,-97.52],[-225.12,-97.3],[-241.08,-99.28],[-248.75,-100.87],[-258.23,-104.23],[-264.29,-108.02],[-273.09,-118.97],[-275.85,-123.98],[-279.83,-133.19],[-281.99,-139.67],[-285.97,-146.22],[-289.59,-153.12],[-297.96,-173.29],[-298.16,-175.08],[-297.38,-176.91],[-297.63,-177.84],[-299.46,-180.51],[-300.07,-182.24],[-300.48,-187.29],[-299.8,-190.71],[-298.85,-192.43],[-297.49,-193.89],[-296.24,-194.52],[-295.1,-194.75],[-293.8,-194.62],[-292.4,-193.94],[-291.22,-192.48],[-290.2,-190.38],[-289.15,-187.46],[-287.61,-177.25],[-285.03,-165.83],[-282.2,-156.98],[-277.67,-147.51],[-277.21,-143.36],[-276.62,-142.43],[-271.94,-138.87],[-266.23,-135.86],[-264.46,-134.59],[-262.36,-130.39],[-261.42,-129.89],[-259.1,-129.9],[-255.35,-130.7],[-252.57,-132.6],[-250.79,-135.69],[-248.63,-140.5],[-246.46,-142.74],[-244.84,-143.18],[-240.05,-141.19],[-236.74,-140.22],[-228.47,-140.01],[-225.89,-140.35],[-223.14,-141.31],[-220.13,-143.6],[-216.7,-145.2],[-213.44,-145.59],[-210.33,-145.62],[-207.49,-144.9],[-204.08,-142.7],[-199.66,-138.73],[-197.07,-135.74],[-193.73,-134.09],[-190.93,-133.86],[-189.1,-135.12],[-187.14,-137.03],[-182.89,-141.8],[-178.56,-143.26],[-171.24,-147.57],[-169.23,-149.83],[-165.95,-154.97],[-164.3,-156.85],[-161.24,-159.48],[-159.18,-162.38],[-158.78,-165.66],[-159.25,-167.57],[-159.95,-169.73],[-162.02,-173.38],[-164.93,-181.71],[-166.57,-184.22],[-169.71,-187.28],[-175.84,-191.1],[-177.87,-193.34],[-180.38,-196.9],[-181.68,-199.18],[-182.38,-201.28],[-183.21,-209.45],[-184.51,-213.58],[-186.44,-217.27],[-188.73,-220.56],[-194.55,-226.06],[-197.66,-229.85],[-198.24,-232.58],[-198.23,-235.6],[-197.32,-237.64],[-194.23,-241.43],[-192.96,-244.13],[-192.61,-246.75],[-192.93,-251.1],[-192.61,-253.07],[-191.91,-253.86],[-189.98,-254.73],[-188.13,-255.39],[-183.36,-256.42],[-180.35,-258.07],[-178.48,-260.09],[-177.13,-260.32],[-175.55,-260.04],[-173.95,-260.55],[-172.15,-261.72],[-171.92,-263.04],[-172.19,-264.97],[-173.18,-267.05],[-184.05,-277],[-187.6,-282.08],[-190.93,-282.71],[-195.42,-282.32],[-201.9,-282.61],[-205.28,-283.45],[-207.64,-285.47],[-215.72,-297.59],[-226.63,-307.88],[-228.78,-309.31],[-230.23,-309.68],[-233.19,-313.31],[-236.88,-319.2],[-236.67,-320.59],[-235.23,-321.61],[-234.43,-321.78],[-230.73,-320.45],[-228.14,-315.43],[-226.32,-314.53],[-224.78,-311.52],[-223,-309.01],[-221.17,-307.42],[-218.38,-306.2],[-214.36,-305.31]]
 const walls=[],paths=[]
 function span(u,v){
   const t=max(0,min(1,(abs(v)-18.5)/(landingStart-18.5)))
   const a=min(1,(abs(v)+(end-landingStart)*t*t*(3-2*t))/end)
   const [x,z]=station(u,v)
   const landing=base(x,z)+.03
   const blend=max(0,min(1,(a-.59)/.41))
   const fall=4.63*pow(1-pow(a,1.68),1.31)
   return pond+.165+fall+(landing-pond-.165)*blend*blend*(3-2*blend)
 }
 let deckRows,terrain
 function deckFoot(u,v){
   // Rows reference the north and south abutments as well as the
   // barrel. Keep a continuous fallback during the first build.
   if(deckRows){
     const n=deckRows.length,row=deckRows[min(n-1,max(0,floor((v/end+1)*n*.5)))]
     for(let j=0;j<row.length;j+=9){
       const x=u-row[j],z=v-row[j+1],s=x*row[j+3]+z*row[j+4]
       if(s< -1e-6||s>1.000001)continue
       const t=x*row[j+6]+z*row[j+7]
       if(t>=-1e-6&&s+t<=1.000001)return row[j+2]+s*row[j+5]+t*row[j+8]
     }
   }
   return span(u,v)
 }
 function init(k,b){
   if(k.height!==terrain){deckRows=null;terrain=k.height}
   const c=cos(b.ry),s=sin(b.ry)
   base=(x,z)=>k.height?.(b.x+c*(x-bx)+s*(z-bz),b.z-s*(x-bx)+c*(z-bz))||0
   pond=base(X,Z)-.135
   fitPromenade(b)
 }
 // A spatial index keeps foot placement a short local lookup even with
 // the south path, rink walk and northern connector in the same landmark.
 const cells=new Map(),cell=(x,z)=>floor(x/16)*1000+floor(z/16)
 function nearest(x,z){
   let dist=Infinity
   for(const p of cells.get(cell(x,z))||[]){
     const [a,b,dx,dz,l]=p,u=x-a,v=z-b,t=min(1,max(0,(u*dx+v*dz)/l))
     dist=min(dist,(u-dx*t)**2+(v-dz*t)**2)
   }
   return dist
 }
 // Most of the route already has measured asphalt polygons and layered
 // edge setts in the city tiles. Add short connectors only at real breaks
 // in those polygons, including the mitres at the ends of the bridge.
 // Resolve the four real corners of every inserted pavement panel.
 // A radius around its centreline continues past both ends by over a
 // metre and used to lift walkers off the original asphalt there.
 const joints=[]
 function approachQuad(line,i){
   function pos(j,d){
     const p=line[j],a=line[max(0,j-1)],b=line[min(j+1,line.length-1)]
     const dir=atan2(b[0]-a[0],b[1]-a[1])
     if(j===0&&line===west)return station(half*d,end)
     if(j===line.length-1&&line===east)return station(half*d,-end)
     return [p[0]+cos(dir)*1.32*d,p[1]-sin(dir)*1.32*d]
   }
   const pts=[pos(i-1,-1),pos(i,-1),pos(i,1),pos(i-1,1)]
   joints.push(pts)
   return pts
 }
 function apron(x,z){
   for(const row of cells.get(cell(x,z))||[]){
     const q=row[5]
     if(!q)continue
     let inside=false
     for(let j=0,l=3;j<4;l=j++){
       const a=q[j],b=q[l]
       if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside
     }
     if(inside)return true
   }
   return false
 }
 const connector=(p,i)=>p===east?i===23||i>=42:
   p===west?i===1||(i>=15&&i<=17)||(i>=46&&i<=48):i===21
 for(let p of [east,west,south])for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i],dx=u-x,dz=v-z
   const row=[x,z,dx,dz,dx*dx+dz*dz,connector(p,i)&&approachQuad(p,i)]
   for(let a=floor((min(x,u)-9)/16);a<=floor((max(x,u)+9)/16);a++)
   for(let b=floor((min(z,v)-9)/16);b<=floor((max(z,v)+9)/16);b++){
     let id=a*1000+b
     if(!cells.has(id))cells.set(id,[])
     cells.get(id).push(row)
   }
 }
 for(let s of sides){
   for(let [a,b,w] of [[-L,L,.66],[-landingStart,-L,.359],[L,landingStart,.359]]){
     walls.push([[half,a],[half,b],[half+w,b],[half+w,a]].map(([x,z])=>local(...station(x*s,z))))
   }
 }
 function walk(a,b){
   const x=a+bx,z=b+bz
   if(x< -356||x> -40||z> -78||z< -632)return null
   if(abs(x-X)<22&&abs(z-Z)<25){
     const [u,v]=project(x,z)
     if(abs(u)<half+.07&&abs(v)<=end+.00001)return deckFoot(u,v)
   }
   // Leave the roadway and the approach to the Mall at the surveyed height.
   if(z< -589||x< -273&&x> -285&&z< -574.89&&z> -585.08)return null
   if(apron(x,z))return base(x,z)+.03
   if(nearest(x,z)<1.47**2)return base(x,z)
   return null
 }
 const routes=[
   [...east,...west].map(q=>local(...q)),
   south.map(q=>local(...q))
 ]
 // Raw paths are retained for the diagnostics. Walkers avoid the crossing
 // and the last approach where the existing city and Mall elevations meet.
 const aisles=[routes[0].filter(([x,z])=>z+bz>=-574),routes[1]]
 const phases=(k,...steps)=>{if(k.phases)k.phases(...steps);else for(const fn of steps)fn()}
 // Every yield is a completed run of draw commands. Keep both the random
 // stream and coordinate frame intact until the next scheduled slice.
 function schedule(k,name,it,finish){
   const next=()=>{
     const t=it.next()
     if(!t.done)phases(k,next)
     else if(finish)finish(t.value)
   }
   Object.defineProperty(next,'name',{value:name})
   phases(k,next)
 }
 function surface(k,m,draw){
   // One scratch page per active surface. k.add copies its attributes
   // into the kit synchronously, so the next batch of leaves or rocks can
   // reuse the space as soon as it has handed off the previous one.
   const {T}=k
   let capacity=draw.name?2048:512,n=0,count=0
   let P=new Float32Array(capacity*3),U=new Float32Array(capacity*2)
   let C=new Float32Array(capacity*3),N=new Float32Array(capacity*3)
   let indices=new Uint32Array(capacity*6)
   function grow(array){
     const target=new array.constructor(array.length*2)
     target.set(array)
     return target
   }
   function vertex(x,y,z,u,v,r,g,b){
     if(n===capacity){
       capacity*=2
       P=grow(P);U=grow(U);C=grow(C);N=new Float32Array(capacity*3)
     }
     const i=n*3,j=n*2
     P[i]=x;P[i+1]=y;P[i+2]=z
     U[j]=u;U[j+1]=v
     C[i]=r;C[i+1]=g;C[i+2]=b
     return n++
   }
   function pt(p,u,v,tone=1){
     if(typeof tone==='number')return vertex(p[0],p[1],p[2],u,v,tone,tone,tone)
     return vertex(p[0],p[1],p[2],u,v,tone[0],tone[1],tone[2])
   }
   // Surfaces append one to three triangles per face. Keep the index
   // order stable so shared normals and the two-sided winding match.
   const I={push(a,b,c,d,e,f,g,h,i){
     if(count+9>indices.length)indices=grow(indices)
     indices[count++]=a;indices[count++]=b;indices[count++]=c
     if(d===undefined)return
     indices[count++]=d;indices[count++]=e;indices[count++]=f
     if(g===undefined)return
     indices[count++]=g;indices[count++]=h;indices[count++]=i
   }}
   function quad(a,b,c,d,w,h,tone=1){
     const i=pt(a,0,0,tone);pt(b,w,0,tone);pt(c,w,h,tone);pt(d,0,h,tone)
     I.push(i,i+1,i+2,i,i+2,i+3)
   }
   const part=draw(pt,quad,I,vertex)
   if(part?.next){
     function* slices(){
       for(const _ of part){
         if(n>=1350){emit();n=count=0}
         yield
       }
       emit()
     }
     schedule(k,draw.name||'surface',slices())
   }else emit()
   function emit(){
     if(!count)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(P.subarray(0,n*3),3))
     g.setAttribute('normal',new T.BufferAttribute(N.subarray(0,n*3),3))
     g.setAttribute('color',new T.BufferAttribute(C.subarray(0,n*3),3))
     g.setAttribute('uv',new T.BufferAttribute(U.subarray(0,n*2),2))
     g.setIndex(new T.BufferAttribute(indices.subarray(0,count),1))
     g.computeVertexNormals()
     k.add(g,m)
   }
 }
 // Integer state in the inner loop keeps the mineral grain identical
 // across phase boundaries without a floating point RNG call per channel.
 function scatter(data,seed,contrast){
   for(let i=0;i<data.length;i+=4){
     const a=seed=Math.imul(seed,1664525)+1013904223|0
     const b=seed=Math.imul(seed,1664525)+1013904223|0
     const c=seed=Math.imul(seed,1664525)+1013904223|0
     const f=(((a>>>0)+(b>>>0)+(c>>>0))/4294967296-1.49)*contrast
     data[i]+=f;data[i+1]+=f;data[i+2]+=f
   }
   return seed
 }
 function* stone(k){
   const {T}=k
   function* make(id,n,d,contrast,scale){
     const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(n,n):document.createElement('canvas')
     let seed=2363+id
     const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
     canvas.width=canvas.height=n
     const c=canvas.getContext('2d',{willReadFrequently:true})
     c.fillStyle=id===3?'#555653':'#787871';c.fillRect(0,0,n,n)
     // Chrome defers canvas drawing until the first read. Drain just
     // this CPU-backed batch before yielding, so the first grain stripe
     // never inherits thousands of strokes and gradient fills.
     const drain=()=>{c.getImageData(0,0,1,1)}
     // Fractured Manhattan schist. Broad mineral clouds, scattered
     // intrusions and quartz seams have different scales. Keep the
     // bedding faint enough to allow the blocks to turn at the ends.
     if(id===0){
       const cloud=(x,y,w,h,a,paint)=>{
         c.save();c.translate(x,y);c.rotate(a);c.scale(w,h)
         const g=c.createRadialGradient(0,0,0,0,0,1)
         g.addColorStop(0,paint);g.addColorStop(1,'#796b5400')
         c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
       }
       for(let i=0;i<317;i++){
         if(i%45===0){drain();yield}
         const x=n*r(),y=n*r(),w=n*(.016+.17*r()**2),h=w*(.228+.823*r())
         const a=-.331+.57*r()
         const tint=['#322e2867','#bfac936b','#544c3937','#c4c6b754','#342c2563','#dedbd66b'][floor(r()*6)]
         for(const u of [x,x+(x>n*.5?-n:n)])for(const v of [y,y+(y>n*.5?-n:n)]){
           if(u< -w||v< -w||u>n+w||v>n+w)continue
           cloud(u,v,w,h,a,tint)
         }
       }
       for(let j=0;j<610;j++){
         if(j%189===0){drain();yield}
         let x=r()*n,y=r()*n,l=r()*n*.236,a=r()*.41-.247
         if(r()<.19)a+=1.36
         c.beginPath();c.moveTo(x,y)
         for(let t=0;t<7;t++){
           a+=(r()-.5)*.511
           x+=cos(a)*l/7;y+=sin(a)*l/7
           c.lineTo(x,y)
         }
         c.strokeStyle=r()<.51?'#251f2050':'#f9f6ef46'
         c.lineWidth=.23+r()**3*2.36;c.stroke()
       }
       for(let j=0;j<4087;j++){
         if(j%1310===0){drain();yield}
         const a=r(),u=n*r(),v=n*r()
         c.fillStyle=a>.81?'#eee9e061':a>.33?'#2d272643':'#c39b5b44'
         c.fillRect(u,v,.58+r()*1.94,.46+r()*.992)
       }
     }
     if(id===2){
       // Share the high-frequency mineral layer on the barrel and rubble.
       c.drawImage(rockMap.image,0,0,n,n)
       const count=9
       for(let j=0;j<count;j++){
         const y=j*n/count
         for(let i=-1;i<6;i++){
           const x=(i+.5*(j%2))*n/5
           c.fillStyle=r()>.5?'#46331f22':'#c8c0b414';c.fillRect(x,y,n/5,n/count)
           c.strokeStyle='#3c332e';c.lineWidth=2.41;c.strokeRect(x,y,n/5,n/count)
         }
       }
     }
     if(id===3){
       // Rolled asphalt under the crest, with fine mineral flecks.
       // https://michaelminn.net/newyork/parks/central-park/bridges/gapstow-arch/
       for(let i=0;i<320;i++){
         if(i%109===0){drain();yield}
         const x=r()*n,y=r()*n,d=6+39*r()
         const wash=c.createRadialGradient(x,y,0,x,y,d)
         wash.addColorStop(0,i%2?'#e4e1da11':'#221e191c');wash.addColorStop(1,'#ffffff00')
         c.fillStyle=wash;c.fillRect(x-d,y-d,2*d,2*d)
       }
       for(let i=0;i<4200;i++){
         if(i%1280===0){drain();yield}
         c.fillStyle=i%3?'#faf3dd44':'#19161670'
         c.fillRect(n*r(),n*r(),1+r()*1.4,1+r())
       }
     }
     drain()
     yield
     // Restrict readback to a stripe, so adding grain does not stall on the entire map.
     if(id!==2)for(let y=0;y<n;){
       const rows=min(n-y,y<64?32:96)
       const pixels=c.getImageData(0,y,n,rows),data=pixels.data
       seed=scatter(data,seed,contrast)
       c.putImageData(pixels,0,y)
       y+=rows
       yield
     }
     const map=new T.CanvasTexture(canvas)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
     if(id===0)rockMap=map
     return finish(id,map,d,scale)
   }
   function finish(id,map,d,scale){
     map.repeat.set(1/d,1/d);map.anisotropy=4
     const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.78})
     if(!k.eco&&scale){m.bumpMap=map;m.bumpScale=scale}
     if(id===3){
       m.customProgramCacheKey=()=>'GapstowAsphalt2'
       m.onBeforeCompile=s=>{
         s.vertexShader='varying vec2 deckUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ndeckUV=uv;')
         s.fragmentShader='varying vec2 deckUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
           #include <map_fragment>
           vec2 p=deckUV;
           float seam=texture2D(map,vec2(p.y,-p.x)*.096).g;
           float pore=texture2D(map,(p.xy+p.yx*.239)*1.508).g;
           float grit=texture2D(map,p.yx*.019).r;
           float px=length(fwidth(p));
           float chip=smoothstep(.19,.296,pore);
           float spot=1.-smoothstep(.038,.078,pore);
           float dust=1.-smoothstep(.014,.105,grit*.62+seam*.38);
           diffuseColor.rgb*=.694+.79*grit+.51*seam+.42*chip-.27*spot;
           diffuseColor.rgb+=dust*vec3(.013,.008,.004);
           // The bridge uses local coordinates while the approach paths
           // keep the surveyed grid. They can share a single draw and map.
           if(abs(p.x)<3.){
             float transition=smoothstep(20.,25.,abs(p.y));
             diffuseColor.rgb*=.897+.075*cos(p.x*2.59)-.369*transition;
             float x=abs(p.x)+.112*(pore-.11)+.254*(seam-.165);
             float earth=smoothstep(1.801,2.326,x+dust*.099);
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.134,.093,.049)*(.51+pore*3.),earth*.66);
             float wear=abs(fract((p.y+.101*p.x+.21*seam+.17*pore)/7.62+.09)-.5)*7.62;
             float seamDark=(1.-smoothstep(.001,.007+min(.031,px),wear))*smoothstep(.04,.15,grit)*(1.-smoothstep(.029,.116,px));
             diffuseColor.rgb*=1.-.55*seamDark;
           }
         `)
       }
     }
     m.name=['Pond · outcrop','Gapstow · split fieldstone','Gapstow · arch','Gapstow · path asphalt'][id]
     return m
   }
   const out={}
   let rockMap
   out.rock=yield*make(0,512,2.76,34,.067)
   // A Texture clone shares Three's GPU source while retaining independent
   // UV scale. Blocks still have their own angles and per-face colouring.
   out.stone=finish(1,rockMap.clone(),1.91,.047)
   out.ashlar=yield*make(2,384,2.67,31,.026)
   out.walk=out.flags=yield*make(3,384,2.98,25,.016)
   return out
 }
 function bridge(k,lod,m,b){
   const {T,group}=k,n=lod?34:92,W=half+.55,r=rand(88941)
   const h=(v,u=0)=>span(u,v)-pond
   group(X,pond,Z,A,()=>{
     // The deck is a curving, full-depth load-bearing vault. The abutment
     // returns descend each embankment to meet the surveyed path.
     surface(k,m.flags,function* pavement(pt,q,I){
       // A crease in the surveyed north landing previously cut through
       // the top course between two rows of the arch. Split these end
       // panels on the same planes as the walk and reuse the cut points
       // across neighbouring panels to preserve smooth normals.
       const c=cos(b.ry),s=sin(b.ry),a=cos(A+b.ry),d=sin(A+b.ry)
       const x0=b.x+c*(X-bx)+s*(Z-bz),z0=b.z-s*(X-bx)+c*(Z-bz)
       const world=(u,v)=>[x0+a*u+d*v,z0-d*u+a*v]
       const row=lod?[-half,half]:[-half,-.94*half,-.78*half,0,.78*half,.94*half,half]
       const points=new Map(),feet=lod?null:Array.from({length:n},()=>[])
       function vertex(x,v){
         const key=Math.round(x*1e6)*1e8+Math.round(v*1e6)
         let p=points.get(key)
         if(p)return p
         const t=x/half,wash=1+.063*sin(2.1*v+t)+.045*sin(v*.456+t*6)
         const mark=.48+.24*sin(v*1.613+2*t)+.241*cos(v*2.138+t)
         const shade=lod?1-.52*abs(t)**14:1-abs(t)**6*(.237+.448*mark)
         const y=span(x,v),id=pt([x,y-pond,v],x,v,wash*shade)
         p={x,v,y,id};points.set(key,p)
         return p
       }
       for(let i=0;i<n;i++){
         const v=(2*i/n-1)*end,z=(2*(i+1)/n-1)*end
         const add=(p,r,t)=>{
           const dx=r.x-p.x,dv=r.v-p.v,ex=t.x-p.x,ev=t.v-p.v
           const det=dx*ev-dv*ex
           if(abs(det)<1e-9)return
           I.push(p.id,r.id,t.id)
           if(feet)feet[i].push(p.x,p.v,p.y,ev/det,-ex/det,r.y-p.y,-dv/det,dx/det,t.y-p.y)
         }
         const patch=pts=>{
           let p,r
           for(let [x,z]of pts){
             const u=x-x0,w=z-z0,t=vertex(a*u-d*w,d*u+a*w)
             if(r)add(p,r,t)
             else if(!p){p=t;continue}
             r=t
           }
         }
         for(let j=1;j<row.length;j++){
           const x=row[j-1],u=row[j]
           if(k.height?.polygon&&max(abs(v),abs(z))>=end*.59)
             k.height.polygon([world(x,v),world(x,z),world(u,z),world(u,v)],patch)
           else{
             const p=vertex(x,v),r=vertex(u,z)
             add(p,vertex(x,z),r);add(p,r,vertex(u,v))
           }
         }
         if(!lod&&i%16===15)yield
       }
       if(feet)deckRows=feet
     })
     surface(k,m.ashlar,function* abutments(pt,q,I){
       for(let i=0;i<=n;i++){
         const v=(2*i/n-1)*end
         const low=abs(v)<D?vault(v):-.86
         const w=abs(v)<=L?W-.096:half+.24
         for(let s of sides){
           const x=w*s,y=h(v,x)
           const top=abs(v)<L?y+.88:y+.013
           pt([x,low,v],v,low,.67)
           const id=pt([x,top,v],v,top,.87)
           if(i){
             if(s>0)I.push(id-5,id-4,id,id-5,id,id-1)
             else I.push(id-5,id,id-4,id-5,id-1,id)
           }
         }
       }
       if(!lod)yield
       for(let i=0;i<=n;i++){
         const a=(2*i/n-1)*Math.asin(D/R)
         const v=R*sin(a),y=H-R+R*cos(a)
         for(let s of sides){
           const id=pt([s*(W-.084),y,v],s*W,R*a,.57)
           if(i&&s===1)I.push(id-3,id-2,id,id-3,id,id-1)
         }
       }
     })
     surface(k,m.stone,function* schist(pt,q,I,vertex){
       // Reuse the texture with a separate translation, scale, angle
       // and mineral tint for each stone, including all short returns.
       const noise=rand(387163)
       function grain(v,plain=false){
         const gray=noise(),iron=noise()-.5
         const light=v*(.837+.452*gray)
         const angle=(noise()-.5)*.92+(noise()<.21?1.42:0)
         const scale=.86+noise()*.78
         const tint=plain?[1,.998,1.041]:[1.012+.247*iron,.987+.091*iron,.946-.335*iron]
         const x=noise()*4,z=noise()*4,ca=cos(angle)*scale,sa=sin(angle)*scale
         const red=tint[0]*light,green=tint[1]*light,blue=tint[2]*light
         return (p,u,w,k=1,moss=0)=>vertex(p[0],p[1],p[2],x+u*ca-w*sa,z+u*sa+w*ca,
            red*k*(1-.173*moss),green*k*(1+.069*moss),blue*k*(1-.384*moss))
       }
       // Shadow normal bias happens in the vertex stage, before the
       // renderer can flip the normal on a double-sided surface. Wind
       // both halves of the bridge outwards, especially the top course.
       function patch(flip,a,b,c,d){
         if(flip)I.push(a,c,b,a,d,c)
         else I.push(a,b,c,a,c,d)
       }
       function dress(flip,o,d,e){
         if(flip)I.push(o,e,d,d,e+1,d+1,d,e,e+1)
         else I.push(o,d,e,d,d+1,e+1,d,e+1,e)
       }
       function panel(tex,a,b,c,d,l,h,tone=1,flip=false){
         const i=tex(a,0,0,tone)
         tex(b,l,0,tone);tex(c,l,h,tone);tex(d,0,h,tone)
         patch(flip,i,i+1,i+2,i+3)
       }
       function voussoir(a,b,c,d,x,w,color,arch=false){
         const along=(pt,u)=>[x+u*w,pt[0],pt[1]]
         const span=[a,b,c,d],ext=span.map(p=>along(p,1)),back=span.map(p=>along(p,0))
         const l=hypot(b[0]-a[0],b[1]-a[1]),h=hypot(c[0]-b[0],c[1]-b[1])
         const flip=w*(b[1]-a[1])>0
         if(!lod&&arch){
           // The reveal is cut radially. Chip the four edges toward a
           // slightly proud split face, with a darker wet springing.
           const g=grain(color),side=Math.sign(w)
           const cut=(u,v,k,t)=>{
             const z0=a[1]+(b[1]-a[1])*u,z1=d[1]+(c[1]-d[1])*u
             const y0=a[0]+(b[0]-a[0])*u,y1=d[0]+(c[0]-d[0])*u
             const y=y0+(y1-y0)*v,z=z0+(z1-z0)*v
             const water=1-max(0,min(1,(y+.056)/.923))
             return g([x+w+side*k,y,z],u*l,v*h,t*(1-.516*water),.723*water)
           }
           const p=cut(.399+cleave()*.247,.387+cleave()*.271,.019,1.094)
           for(let i=0;i<8;i++){
             const v=!(i%2)?0:.26+.48*cleave(),j=i>>1
             const X=j===0?v:j===1?1:j===2?1-v:0
             const Y=j===0?0:j===1?v:j===2?1:1-v
             const d=.028+.073*cleave()
             const f=cut(X+d*(.5-X),Y+d*(.5-Y),.006*cleave(),.935+.092*cleave())
             cut(X,Y,-.021,.648+.171*cleave())
             const e=i<7?f+2:p+1
             dress(flip,p,f,e)
           }
           for(const a of ext)a[0]-=side*.021
         }else panel(grain(color),...ext,l,h,1,flip)
         for(let j=0;j<4;j++){
           const i=(j+1)%4
           panel(grain(color),back[j],back[i],ext[i],ext[j],j%2===0?l:h,abs(w),j===0?.72:1,flip)
         }
       }
       // Split returns and asymmetric facets make each piece read as
       // roughly dressed schist. Back edges sink into the mortar bed.
       function rubble(s,x0,u,v,lo,hi,color){
         const mat=grain(color),l=v-u
         const cut=()=>.056+.077*noise()
         const rim=[[cut(),0],[1-cut(),0],[1,cut()],[1,1-cut()],[1-cut(),1],[cut(),1],[0,1-cut()],[0,cut()]]
         const edge=s*(.025+.037*noise())
         const at=(a,b,depth,light)=>{
           const t=u+a*l,y=lo(t)+(hi(t)-lo(t))*b
           const wet=1-max(0,min(1,(y+.017)/.671))
           const root=max(0,1-4.3*abs(h(t,s*half)-y))
           const stain=max(0,.481*sin(t*2.691+y*.72)+.42*cos(y*4.56-t*3.17)-.183)
           return mat([x0-depth,y,t],a*l,y,light*(1-.46*wet-.188*root-.111*stain),
             .737*wet+.17*root+stain)
         }
         const o=at(.37+.28*noise(),.28+.377*noise(),edge+s*.026,1.059)
         for(let [a,b] of rim){
           const d=at(.5+(a-.5)*(.904+.064*noise()),.5+(b-.5)*(.846+.083*noise()),edge+s*.014*noise(),.89+.137*noise())
           at(a,b,-s*.013,.766+.17*noise())
           const e=1+(d+1-o)%16+o
           dress(s<0,o,d,e)
         }
       }
       // A dressed top with hand-worn arrises. Carry bedding and lichen
       // along the crown and into its drip edge in the same stone mesh.
       const cleave=rand(735886)
       function cap(s,u,v,y,light){
         const g=grain(light,true),x0=half-.058-noise()*.015,x1=W+.056
         const base=.869,top=1.049+.018*noise()
         const profile=[[x0+.022,base,.706],[x0,base+.022,.836],[x0,top-.032,.928],
           [x0+.039,top,1.011],[(x0+x1)*.5,top+.007,1.049],[x1-.032,top,.964],
           [x1,top-.025,.817],[x1,base,.711]]
         const ends=[[],[]],n=profile.length
         const scuff=1+floor(cleave()*3),rough=cleave(),seed=TAU*cleave()
         const T0=grain(.796,true),T1=grain(.762,true)
         for(let i=0;i<=4;i++){
           const t=u+(v-u)*i/4
           const chip=i===scuff?.007+.021*rough:0
           const line=.959+.041*sin(seed+t*7.63)+.019*cos(t*28.09)
           for(let j=0;j<n;j++){
             let [x,h,b]=profile[j]
             const fracture=.002+.008*cleave()
             if(j===2){x+=fracture;h-=chip+fracture}
             if(j===3){x+=fracture+chip;h-=.36*chip}
             if(j===5)x-=.009*cleave()
             if(j===6)h-=chip*.55
             x+=.004*(cleave()-.5)
             // Ease the edges along the cross joints, too. No thin
             // coplanar patches on top of the slab, even at camera height.
             if(i===0||i===4){h-=.008*cleave();b*=.878+.077*cleave()}
             h+=.006*(cleave()-.5)
             const p=[s*x,y(t)+h,t]
             const lichen=max(0,.69*cos(t*5.455+seed+1.38*x)+.52*sin(t*8.99-.917*x)-.382)
             const k=g(p,t-u,x-x0+h,line*b*(1-.207*lichen),lichen)
             if(i===0||i===4)ends[i===0?0:1].push(p)
             if(i&&j)patch(s>0,k-n-1,k-n,k,k-1)
           }
         }
         for(let i=0;i<2;i++){
           const end=i?T1:T0
           const ids=ends[i].map(p=>end(p,p[0],p[1]))
           for(let j=1;j<n-1;j++){
             if((s>0)===!!i)I.push(ids[0],ids[j+1],ids[j])
             else I.push(ids[0],ids[j],ids[j+1])
           }
         }
       }
       for(let s of sides){
         const angle=Math.asin(D/R)
         for(let i=0;i<(lod?19:35);i++){
           const count=lod?19:35,a=(i*2/count-1)*angle+.001,b=((i+1)*2/count-1)*angle-.001
           const v=(t,w)=>[H-R+cos(t)*(R+w),sin(t)*(R+w)]
           const size=.524+r()*.222+(i===(count-1)/2?.228:0)
           voussoir(v(a,-.035),v(b,-.035),v(b,size),v(a,size),s*(W-.13),s*(.178+.064*r()),1.219+r()*.467,true)
         }
         // Curved retaining blocks in staggered courses. Side planes are
         // inset from the coping to give visible relief in raking sunlight.
         if(!lod){
           // Random rubble at the springings. Vary the bed joints
           // continuously so neighbouring courses meet beneath the
           // projecting outer ring of radial stone voussoirs.
           const bed=(t,c)=>-.37+c*.422+.087*sin(t*1.924+c*2.771)+.036*cos(t*4.7-c*2.86)
           for(let course=0;course<14;course++){
             if(course%3===0)yield
             for(let a=-L;a<L-.01;){
               let b=min(L,a+.493+r()*.712)
               if(L-b<.286)b=L
               const u=a+.009,v=b-.011
               const lo=t=>max(bed(t,course),abs(t)<D+.54?H-R+sqrt(max(0,(R+.56)**2-t*t)):-.5)
               const hi=t=>min(bed(t,course+1)-.021,h(t)-.011)
               if(hi(u)>lo(u)+.042&&hi(v)>lo(v)+.042)rubble(-s,s*(W-.056),u,v,lo,hi,.853+r()*.378)
               a=b
             }
           }
         }
         const course=(t,i)=>h(t,s*half)+[0,.279,.619,.881][i]+(i===0||i===3?0:.073*sin(t*2.63+i*3)+.041*sin(t*5.24+i*.96)+.033*cos(t*7.71+i))
         if(!lod){
           // Continuous inset backing avoids light through the joints.
           for(let j=0;j<44;j++){
             const a=L*(j/22-1),b=a+L/22,x=s*(half+.026)
             const u=s>0?a:b,v=s>0?b:a
             q([x,course(u,0)-.079,u],[x,course(v,0)-.079,v],[x,course(v,3)+.037,v],[x,course(u,3)+.037,u],b-a,.97,.841)
           }
         }
         for(let row=0;row<(lod?1:3);row++){
           if(!lod)yield
           for(let a=-L;a<L-.01;){
             let b=min(L,a+(lod?1.36:.38+r()*.681))
             if(L-b<.32)b=L
             const u=a+.004,v=b-.005
             const lo=t=>course(t,row)
             const hi=t=>course(t,lod?3:row+1)-.008
             const color=.972+r()*.312
             // Each course recedes behind a drip edge. Staggered blocks
             // sample different profile endpoints and must never be coplanar.
             const x0=s*(half+.015),x1=s*(W+.024-.021*row+.013*r())
             voussoir([lo(u),u],[lo(v),v],[hi(v),v],[hi(u),u],x0,x1-x0,color)
             if(!lod)rubble(s,x0,u,v,lo,hi,color)
             else panel(grain(color),[x0,lo(u),u],[x0,lo(v),v],[x0,hi(v),v],[x0,hi(u),u],v-u,.872,1,s<0)
             a=b
           }
         }
         let caps=0
         for(let a=-L;a<L-.01;){
           if(!lod&&caps++%7===0)yield
           let b=min(L,a+(lod?1.47:.71+r()*.54))
           if(L-b<.361)b=L
           // Project the terminal cut beyond the end joint of the wall.
           const u=!lod&&a===-L?a-.005:a+.004,v=!lod&&b===L?b+.005:b-.004
           const y=t=>h(t,s*half)
           if(!lod)cap(s,u,v,y,1.504)
           else {
             const x0=s*(half-.047),x1=s*(W+.096)
             voussoir([y(u)+.88,u],[y(v)+.88,v],[y(v)+1.06,v],[y(u)+1.06,u],x0,x1-x0,1.21)
             panel(grain(1.07),[x0,y(u)+.88,u],[x0,y(v)+.88,v],[x0,y(v)+1.06,v],[x0,y(u)+1.06,u],v-u,.211,1,s<0)
           }
           a=b
         }
         for(let d of sides){
           const count=lod?9:17
           for(let j=0;j<count;j++){
             const u=d*(L+.018+(end-L-.018)*j/count),v=d*(L+(end-L)*(j+1)/count-.003)
             const head=t=>h(t,s*half)+.055+.113*(1-(abs(t)-L)/(end-L))**1.8
             const base=t=>h(t,s*half)-.15
             const w=s*(half+.36)
             voussoir([base(u),u],[base(v),v],[head(v),v],[head(u),u],s*half,s*.36,.79+.27*r())
             panel(grain(.89),[s*half,base(u),u],[s*half,base(v),v],[s*half,head(v),v],[s*half,head(u),u],abs(v-u),head(v)-base(v),1,s*d<0)
           }
         }
       }
       // Handrail terminals meet a short square return rather than a
       // separate rounded boulder. Each course steps with the ramp grade.
       if(!lod)for(const s of sides)for(const d of sides){
         yield
         for(let c=0;c<3;c++){
           const p=grain(c===2?1.573:.961+.24*cleave(),c===2)
           const w=c===2?.352:.322,b=c===2?.359:.343
           const top=[.516,.871,1.065][c],lo=[.127,.519,.874][c]
           const bevel=c===2?.038:.068
           const corners=[[1,-.84],[.776,-1],[-.81,-1],[-1,-.736],
             [-1,.76],[-.778,1],[.838,1],[1,.774]]
           const profile=[[lo,.848,.715],[lo+bevel,.973,.895],
              [top-bevel,1,.978],[top,.885,c===2?1.054:.919]]
           const chips=corners.map(()=>.037*cleave())
           let start=0
           for(let j=0;j<4;j++){
             const [dy,span,light]=profile[j]
             for(let i=0;i<8;i++){
               const [x,z]=corners[i],f=span-chips[i]
               const X=half+.285+x*w*f,t=d*(L+.383+z*b*f)
               const y=h(t,s*half)+dy+.003*(cleave()-.5)
               const idx=p([s*X,y,t],x*w+z*b,y-z*.22,light*(.883+.159*cleave()),.28*max(0,x))
               if(!i)start=idx
               if(j){
                 const last=i===7?start:idx+1
                 patch(s*d<0,idx-8,last-8,last,idx)
               }
             }
           }
           for(let j=1;j<7;j++){
             if(s*d>0)I.push(start,start+j,start+j+1)
             else I.push(start,start+j+1,start+j)
           }
         }
       }
     })
   })
 }
 function shoulders(k){
   // Each approach sits on a sloping return. The low iron double rail
   // follows deck grade on the narrow stone curb. End posts stop shy of
   // the open metre at the foot of the ramp.
   const {group,rod}=k
   group(X,pond,Z,A,()=>{
     for(let s of sides)for(let d of sides)phases(k,function approachRail(){
       const x=s*(half+.204),iron=0x263028,cap=0x424535
       let previous
       for(let j=0;j<=6;j++){
         const t=d*(L+.51+j*(landingStart-L-.62)/6),y=span(x,t)-pond
         rod(x,y+.014,t,x,y+.891,t,.026,iron,8)
         const base=span(s*half,t)-pond+.055+.113*(1-(abs(t)-L)/(end-L))**1.8
         rod(x,base-.029,t,x,base+.023,t,.073,0x434236,8)
         rod(x,y+.075,t,x,y+.245,t,.041,0x31332a,6)
         rod(x,y+.835,t,x,y+.904,t,.041,cap,8)
         if(previous){
           for(let u of [.411,.859]){
             // Stop the two rail sections inside the socket. Coincident
             // end discs otherwise meet through the centre of the shaft.
             const dz=.006*d,dy=dz*(y-previous[0])/(t-previous[1])
             rod(x,y+u-dy,t-dz,x,previous[0]+u+dy,previous[1]+dz,u<.6?.019:.024,iron,6)
             rod(x,y+u-.021,t,x,y+u+.022,t,.035,0x383e34,6)
           }
         }
         previous=[y,t]
       }
     })
     // The outer foliage casts a silhouette across the lake. Here, only
     // a few climbing stems reach the crown and hang over the inner face.
     // Build them with the rail, so the front and back views join up.
     if(!k.pigments)return
     const r=rand(2740804),dx=half+.637
     surface(k,k.pigments,function* copingIvy(pt,q,I){
       const shape=[[0,0],[-.442,.081],[-.312,.288],[-.588,.452],
         [-.248,.546],[.043,1],[.222,.573],[.511,.477],[.286,.279],[.417,.105]]
       const crowns=[
         [-10.873,-6.029,-5.673,-1.536,-1.257,3.476,5.973,9.922,10.19],
         [-10.783,-8.77,-6.98,-2.51,-.596,1.783,6.267,9.928]
       ]
       for(const s of sides){
         for(const center of crowns[s>0?0:1]){
           yield
           const sign=r()>.5?1:-1,trail=abs(center)>9.5||r()>.45
           const tip=sign*(.176+.248*r()),stems=[]
           function node(u,t,h){
             const z=center+tip*t+.051*(r()-.5)
             stems.push([s*u,span(s*half,z)-pond+h,z])
           }
           node(dx-.146,-.249,.585)
           node(dx+.028,.064,.882)
           node(dx,.238,1.092)
           node(dx-.196,.376,1.101)
           node(dx-.362,.521,1.084)
           if(trail){
             node(half-.084,.693,1.086)
             node(half-.153,.8,.936)
             node(half-.169,1.23,.512+r()*.252)
           }
           // Carry each woody shoot over the lip as one tapering tube.
           // Shared bends avoid little intersecting cap discs at each node.
           let prev
           for(let i=0;i<stems.length;i++){
             const a=stems[max(0,i-1)],b=stems[min(i+1,stems.length-1)]
             const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],p=stems[i]
             const d=hypot(x,y),l=hypot(d,z),u=x/d,v=y/d
             const radius=.0083-.0052*i/(stems.length-1)
             let first
             for(let j=0;j<3;j++){
               const t=TAU*j/3,c=radius*cos(t),w=radius*sin(t)/l
               const n=pt([p[0]+c*v+z*u*w,p[1]-c*u+z*v*w,p[2]-w*d],0,0,
                 [i?.138:.086,i?.096:.048,.027])
               if(!j)first=n
               if(i){
                 const next=(j+1)%3
                 I.push(prev+j,prev+next,n,prev+next,first+next,n)
               }
             }
             prev=first
           }
           const vigor=.73+.39*r()
           for(let j=1;j<stems.length;j++){
             const a=stems[j-1],b=stems[j],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
             const l=max(.01,hypot(x,y)),u=x/l,v=y/l
             const leaves=j===1?1:j===7?5:3
             for(let f=0;f<leaves;f++){
               const t=(f+.34+.54*r())/leaves
               const X=a[0]+x*t,Y=a[1]+t*y,Z=a[2]+t*z
               const slope=(span(s*half,Z+.1)-span(s*half,Z-.1))*5
               const angle=((f+j)%2?1:-1)*(.463+.842*r())
               const c=cos(angle),d=sin(angle),h=.088+.078*r(),w=h*(.693+.425*r())
               const light=vigor*(.73+.375*r())*(j===1?.685:1)
               const hue=.68+.55*r(),curl=.057+.119*r()
               function leaf(A,B,H,value){
                 const L=h*B*c-w*A*d,W=h*B*d+w*A*c
                 const rise=H*h,lum=value*light
                 return pt([X+u*L+s*v*rise,Y+v*L-s*u*rise+slope*W,Z+W],0,0,
                   [lum*.142*hue,lum*.292,lum*(.052-.021*hue)])
               }
               const mid=leaf(0,.409,.154,1.104)
               for(let n=0;n<shape.length;n++){
                 const [A,B]=shape[n]
                 const e=leaf(A,B,n?.019+curl*(.58-B):0,n?.737+.263*r():.59)
                 const last=n===shape.length-1?mid+1:e+1
                 if(s>0)I.push(mid,e,last)
                 else I.push(mid,last,e)
               }
             }
           }
         }
       }
     })
     // A handful of willow blades, dry curled leaves and flecks lodge
     // against the kerb. Resolve every support on the actual deck mesh.
     if(k.eco)return
     surface(k,k.pigments,function* verge(pt,q,I){
       const seed=rand(24577)
       const colors=[[.139,.102,.027],[.229,.183,.064],[.152,.177,.049],
         [.294,.219,.085],[.297,.158,.056],[.122,.071,.023]]
       for(const s of sides){
         for(let row=0;row<22;row++){
           if(row%7===0)yield
           const center=(row+seed())*2.169-23.94,h=3+floor(seed()*9)
           const swept=seed()>.614
           for(let i=0;i<h;i++){
             const z=center+.53*(seed()-.5)+.73*i/h
             const x=s*(half-.15-(swept?.582:.33)*seed()**2)
             const angle=seed()*TAU,u=sin(angle),v=cos(angle)
             const l=.033+.103*seed(),w=l*(seed()>.54?.119:.286)
             const c=colors[floor(seed()*colors.length)]
             const point=(a,b,y,t)=>{
               const X=x+(a-.5)*l*u+b*w*v,Z=z+(a-.5)*l*v-b*w*u
               return pt([X,deckFoot(X,Z)-pond+y,Z],0,0,[c[0]*t,c[1]*t,c[2]*t])
             }
             const o=point(0,0,.004,.573)
             point(.436,.051,.011,.976);point(1,.093,.005+.014*seed(),.894)
             point(.417,1,.004,.804);point(.516,-.842,.005,.591)
             I.push(o,o+1,o+3,o+1,o+2,o+3)
             I.push(o,o+4,o+1,o+1,o+4,o+2)
             for(let j=0;j<2;j++){
               const a=.062+seed()*.636,b=(j?1:-1)*(.57+seed()*.51)
               const n=point(a,b,.003,.371)
               point(a+.122,b-.096,.006,.554)
               point(a+.059,b+.319,.003,.438)
               I.push(n,n+1,n+2)
             }
           }
         }
       }
     })
   })
 }
 function routesMesh(k,b,m){
   const c=cos(b.ry),s=sin(b.ry)
   const world=([x,z])=>[b.x+c*(x-bx)+s*(z-bz),b.z-s*(x-bx)+c*(z-bz)]
   surface(k,m.walk,(pt,q,I)=>{
     const patch=pts=>{
       let first
       for(let j=0;j<pts.length;j++){
         const [X,Z]=pts[j]
         const x=bx+(X-b.x)*c-(Z-b.z)*s,z=bz+(X-b.x)*s+(Z-b.z)*c
         const id=pt([x,base(x,z)+.03,z],x,z)
         if(!j)first=id
         if(j>1)I.push(first,id-1,id)
       }
     }
     for(const corners of joints){
       if(k.height?.polygon)k.height.polygon(corners.map(world),patch)
       else patch(corners.map(world))
     }
   })
 }
 // Glaciated outcrops lean in the same direction across the Pond. Each
 // split is a stack of irregular bedding planes with individual lips,
 // recessed seams and pale quartz threads crossing the dark mica bands.
 // Keep the shelves clear of the mapped stems, including the outcrop
 // north of the bridge. The stone and its collision boundary use one plan.
 const ledges=[
   [-144.5,-242.85,3.72,1.66,2.13,0.07],[-139.32,-243.35,2.72,1.06,1.83,-.42],
   [-147.16,-243.43,2.23,.63,1.48,.2],[-131.7,-237.17,2.72,1.26,2.01,-.21],
   [-142.1,-262.77,2.14,.82,2.92,-.33],[-116.62,-181.4,2.63,1.48,3.52,.62],
   [-106.02,-165.3,2.44,.88,1.95,-.19],[-102.06,-155.22,2.88,1.53,3.53,.61],
   [-197.36,-266.46,4.1,1.6,2.73,.54],[-174.9,-292,3.28,1.29,2.4,-.69],
   [-202.02,-275.6,4.339,1.554,3.051,-0.39],[-192.9,-244.7,2.861,1.842,4.388,0.04],
   [-191.71,-222.2,6.21,2.37,3.86,.02],[-185.9,-212.57,4.25,1.52,2.81,.42],
   [-170.14,-189.1,3.76,1.45,3.81,.39],[-159.95,-167.53,3.22,.86,1.81,-.18],
   [-265.3,-130.95,5.12,1.82,4.96,.43],[-292.67,-165.45,3.13,1.26,3.05,.74],
   [-234.6,-124.23,4.7,.76,1.8,-.07],[-208.08,-145.15,4.692,1.42,2.3,-0.44],
   [-210.2,-409.31,5.233,1.957,3.862,-0.52],[-185.25,-317.06,4.473,2.14,4.088,-0.54]
 ]
 for(let [x,z,w,h,d,a] of ledges){
   if(nearest(x,z)<(max(w,d)+1.45)**2)continue
   walls.push(Array.from({length:10},(_,i)=>{
     const u=w*.85*sin(i*TAU/10),v=d*.85*cos(i*TAU/10)
     return local(x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u)
   }))
 }
 function rocks(k,lod,m){
   const r=rand(8404),X0=X,Z0=Z
   surface(k,m.rock,function* outcrops(pt,q,I,vertex){
     // All small rocks have the same angular samples. Keep their
     // superellipse and edge terms outside the per-rock loop.
     const angles=[],vtx=[0,0,0]
     const small=[[1.07,-.51,.49],[.96,.36,.73],[.62,.88,.95],[.034,1,1.1]]
     // The seam along the water is a succession of low broken plates.
     // Keep their toes buried and their wet lower facets in deep shade.
     const slabs=[[1.019,-1.25,.501],[.968,.446,.813],[.715,.91,1.032]]
     const strata=[[1.04,-.59,.54],[1.01,.14,.71],[.97,.24,.88],[.925,.257,.57],[.956,.32,.82],[.901,.51,1.06],[.815,.59,.63],[.836,.633,.84],[.759,.76,.93],[.621,.84,1.08],[.346,.97,.97],[.039,1,1.14]]
     const curve=u=>Math.sign(u)*pow(abs(u),.73)
     function ring(n,depth){
       const table=[]
       for(let i=0;i<depth;i++)for(let j=0;j<=n;j++){
         const t=j*TAU/n+.019*i
         table.push({t,u:curve(sin(t)),v:curve(cos(t)),rim:.037*sin(9*t-i*.17),light:.94+.149*cos(t*7+i*.19)})
       }
       return table
     }
     function shelf(x,z,w,h,d,a,large,y=base(x,z)-.14){
       const phase=r()*TAU,lean=r()*.38-.19
       // Three surveyed trunks start on the waterline. Stop the loose
       // stones at the buttress of each root. Consume the same phase
       // for the omitted pieces, leaving all other banks undisturbed.
       if(!large&&h<.64&&(
           abs(x+111.99)<1.32&&abs(z+97.05)<1.32||
           abs(x+177.65)<1.32&&abs(z+260.35)<1.32||
           abs(x+134.77)<1.32&&abs(z+240.72)<1.32))return
       const plate=!large&&!lod&&h<.64, n=large?(lod?9:17):lod?5:plate?6:7
       const layers=large&&!lod?strata:plate?slabs:small,table=angles[n]??=ring(n,layers.length)
       const seam=sin(.577*x+.166*z)+.43*cos(.945*z-x*.31)
       const fracture=.53*sin(phase*1.661)+.36*seam
       if(plate){
         a+=.417*fracture
         w*=.817+.122*fracture
         h*=.653+.287*fracture
         y-=.007+.023*cos(phase)
       }
       const ca=cos(a),sa=sin(a),water=pond+.016
       const rust=.105*sin(phase)+.048*seam,vein=.726+.237*cos(phase*2.12)+.06*seam
       let id=0,at=0
       for(let i=0;i<layers.length;i++){
         const [radius,rise,light]=layers[i]
         for(let j=0;j<=n;j++){
           const row=table[at++],t=row.t,p=.71*sin(t*5+phase)+.31*cos(t*7+phase*.6)
           if(plate&&j===n)continue
           const chip=sin(3*t+2.23*phase)+.788*cos(7*t+phase)
           const flow=plate?.066:(i===3||i===6)?.073:.023
           const q=radius*(1+p*.124+row.rim+flow*chip)
           const u=w*(q*row.u+.09*rise)
           const v=d*(q*row.v-.095*rise+.044*sin(u*1.3))
           const X=x+ca*u+sa*v,Z=z+ca*v-sa*u
           const pitch=plate?.076+.077*fracture:.177
           const Y=y+h*(rise+.132*sin(u*.86+phase)*q+.073*p*q+lean*v/d+.064*q*chip)+pitch*u
           const shade=light*(row.light+.101*chip)
           vtx[0]=X;vtx[1]=Y;vtx[2]=Z
           if(lod||!plate&&!large)id=pt(vtx,(w+d)*PI*j/n+u*.03,Y-.075*X+q*.8+Z*.069,shade)
           else{
             // The water level is constant across the Pond. A damp dark
             // band belongs to the real stone, including the undercut.
             const dry=min(1,max(0,(Y-water+.013+.023*p)/(.198+.042*chip)))
             const moss=(1-dry)*(.33+.17*p)+max(0,.19*chip-.024)
             const lightness=shade*(.368+.632*dry)*(plate?vein:.965+.045*seam)
             const U=plate?.68*u+.453*v+x:(w+d)*PI*j/n+u*.03
             const V=plate?Y+.497*v-.242*u+z:Y-.075*X+q*.8+Z*.069
             id=vertex(X,Y,Z,U,V,lightness*(1+rust-.19*moss),lightness*(1+.069*moss),
               lightness*(.977-rust-.489*moss))
           }
           if(i&&j){
             // Weld the closure of a waterline plate. Its UVs are planar,
             // so this also keeps the wetting band continuous in sunlight.
             const prev=id-n-(plate?0:1)
             I.push(prev-1,prev,id,prev-1,id,id-1)
             if(plate&&j===n-1)I.push(prev,prev-n+1,prev+1,prev,prev+1,id)
           }
         }
       }
       // The first and last angular samples are the same corner.
       const first=id-n+(plate?1:0)
       for(let j=1;j<n-1;j++)I.push(first,first+j,first+j+1)
     }
     for(const s of sides)for(const t of sides){
       const [x,z]=station(s*(half+.297),t*(L+.31))
       if(lod)shelf(x,z,.483,1.18,.731,A,false,span(0,t*(L+.31))+.018)
       else{r();r()} // retain the seed order of the outcrops
     }
     for(let [x,z,w,h,d,a] of ledges){
       if(!lod)yield
       shelf(x,z,w,h,d,a,true)
       if(lod)continue
       for(let j=0;j<6;j++){
         const t=j*2.4,u=sin(t)*w,v=cos(t)*d
         let X=x+cos(a)*u+sin(a)*v,Z=z+cos(a)*v-sin(a)*u
         const size=.13+.22*r()
         if(nearest(X,Z)<(max(w,d)*size+1.37)**2)continue
         shelf(X,Z,w*size,h*(size+r()*.21),d*size,a-.32+.61*r())
       }
     }
     if(lod)return
     // Thin fallen splinters overlap some of the larger fractures.
     // Choose their positions separately so the existing rim, roots
     // and registered stone collision envelopes remain in place.
     const split=rand(59686)
     function flake(x,z,a,d,w,h){
       const c=cos(a),s=sin(a),y=pond+.016
       const skew=.047+.218*split(),tone=.482+.588*split()
       const shape=[[-1,-.49],[-.51,-.95],[1,-.67],[.83,.737],[-.447,.941]]
       let o=0
       for(let i=0;i<5;i++){
          const [u,v]=shape[i],X=x+u*w*c+v*d*s,Z=z-u*w*s+v*d*c
          const top=y+h*(1+.167*u+.123*v)
          const j=vertex(X,y-.106,Z,x+.22*u,z+.37*v,.157,.176,.129)
          const k=1-skew,light=tone*(.968+.071*v)
          vertex(x+k*(X-x),top,z+k*(Z-z),x+.22*u+.014,z+.325*v+.123,
            light,light*(.985+.068*v),light*(.913-.092*u))
          if(!i)o=j
          else I.push(j-2,j+1,j,j-2,j-1,j+1)
       }
       I.push(o+8,o+1,o,o+8,o+9,o+1)
       I.push(o+1,o+5,o+3,o+1,o+7,o+5,o+1,o+9,o+7)
     }
     let pieces=0
     yield
     for(let i=0;i<shore.length;i++){
       const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length],l=hypot(u-x,v-z)
       for(let j=0;j<l;j+=.64+r()*2.16){
         const X=x+(u-x)*j/l,Z=z+(v-z)*j/l
         if(nearest(X,Z)<3.08||hypot(X-X0,Z-Z0)<6.89)continue
         const w=.21+r()*.58,h=.16+r()*.43,d=.25+r()*.64,a=atan2(x-u,z-v)
         shelf(X,Z,w,h,d,a)
         const offset=.58+.327*sin(.776*X-.227*Z)
         if(split()<.393*offset&&nearest(X,Z)>8.23&&hypot(X-X0,Z-Z0)>10.22){
           const c=cos(a),s=sin(a),d0=d*(.373+split()*.48)*(split()>.5?1:-1)
           const w0=w*(.66+split()*.361)
           flake(X+c*w0+s*d0,Z-s*w0+c*d0,a-.34+.496*split(),
             .209+.22*split(),.118+.178*split(),.061+.124*split())
         }
         if(++pieces===18){pieces=0;yield}
       }
     }
   })
 }
 // The ivy grows up the springing stones and spills *over* the coping on
 // the north end. Distinguish established mats, runners and leafy fingers.
 // Rasterize the tiny silhouettes in order on CPU. Never submit a deferred
 // pile of canvas draws during the frame which first shows the bridge.
 function* vines(k){
   const {T}=k,r=rand(33301)
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const c=canvas.getContext('2d',{willReadFrequently:true})
   const leaf=new Path2D('M0 0Q-7 2-10 5L-9 8L-13 13L-5 11L0 19L5 10L12 12L9 7L11 4Q5 2 0 0')
   const fold=new Path2D('M0 0L.3 16.9L-4.6 10L-11.5 12L-8.6 7L-10 5Z')
   const gold=['#93b044','#91a743','#89a444','#749740','#b4c450','#809f47']
   const cool=['#658833','#628034','#546831','#4b7735','#7a9035','#738d36']
   const dark=['#375e28','#44582d','#445f2c','#4c6a36','#436928','#507137']
   const brush=(x,y,a,q,p)=>{
     const h=.77+r()*.47
     c.save();c.translate(x,y);c.rotate(a);c.scale(q,q*h)
     c.fillStyle='#1627138a';c.translate(.48,2.4);c.fill(leaf);c.translate(-.48,-2.4)
     c.fillStyle=p[r()*6|0];c.fill(leaf)
     c.fillStyle='#c7ea841e';c.fill(fold)
     c.strokeStyle='#e7ed9d71';c.lineWidth=.77;c.beginPath();c.moveTo(0,0);c.lineTo(.4,14);c.stroke()
     c.restore()
   }
   for(let i=0;i<4;i++){
      c.save();c.translate(i%2*256,(i>>1)*256)
      c.beginPath();c.rect(4,4,248,248);c.clip()
      if(i===3){
         for(let j=0;j<118;j++){
           let x=97+r()*61,y=r()*152+21,d=(r()-.5)*1.24
           c.strokeStyle=['#6f8e39','#48632d','#a7ac5e','#5a743c'][j%4]
           c.lineWidth=1.1+r()*3;c.beginPath();c.moveTo(x,252)
           c.quadraticCurveTo(x+d*43,y-37,x+d*137,y);c.stroke()
           if(j%11===0){
             c.strokeStyle='#c5be75';c.lineWidth=3.43;c.beginPath()
             c.moveTo(x+d*137,y);c.lineTo(x+d*145,y-17);c.stroke()
           }
         }
      }else{
         const runs=[15,12,6][i]
         for(let j=0;j<runs;j++){
           if(!(j%3))yield
           const u=(j+r())/runs-.5,t=u*2
           let x=128+u*(i===2?109:188),y=14+t*t*(i?44:69)+r()*26+12*sin(t*6.1)
           const start=y,d=max(y+36,(i===0?146:104)+(1-t*t)*(i===0?57:93)+r()*33+16*cos(7.5*t))
           const lean=r()-.5,phi=TAU*r()
           const n=1+floor((d-y)/13.6)
           const pts=[]
           c.lineWidth=2.38;c.strokeStyle='#564727'
           c.beginPath();c.moveTo(x,y)
           for(let m=0;m<n;m++){
             x+=3.62*sin(m*.61+phi)+lean*4.47-2.89*t
             y=start+(d-start)*m/n
             c.lineTo(x,y);pts.push([x,y])
           }
           c.stroke()
           for(let m=n-1;m>=0;m--){
             const [x,y]=pts[m],f=m/n
             for(let s of sides){
               const q=(1-.32*f)*(.741+.47*r())
               const a=s*(.37+r()*.96)
               const p=f>.708&&r()<.477?dark:f>.289&&r()<.826||r()<.32?cool:gold
               brush(x-s*4+r()*6.4,y,a,q,p)
             }
           }
         }
      }
      c.restore()
      yield
   }
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
   const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.36})
   m.name='Gapstow · Virginia creeper'
   window.CityBotanical?.skyTilt?.(m,.367,.784,.955,.72)
   return m
 }
 // The Gapstow wing walls and the southern approach banks share this
 // printed sheet. A rapid jump can cancel either build partway through.
 // Keep its continuation separate from the owner of the first draw.
 const printingIvy=new WeakMap()
 function* ivyMaterial(k){
   if(k.shared.gapstowIvy)return k.shared.gapstowIvy
   let press=printingIvy.get(k.shared)
   if(!press)printingIvy.set(k.shared,press=vines(k))
   while(!k.shared.gapstowIvy){
      const p=press.next()
      if(p.done){
         k.shared.gapstowIvy=p.value
         printingIvy.delete(k.shared)
      }else yield
   }
   return k.shared.gapstowIvy
 }
 // Inner growth follows the joints. On top, individual vines run
 // laterally across ledges and send down tiny alternating heart-shaped
 // leaves. These cast their own shadows on the weathered stone.
 function tracery(k,lod){
   if(lod||k.eco)return
   surface(k,k.pigments,function* tendrils(pt,q,I){
      const r=rand(3808),p=(s,v,y,d)=>[X+C*d*s+S*v,y,Z-S*d*s+C*v]
      const tint=(t,g,f=1)=>[.157*t*f,.286*t*g,.033*t]
      const root=(s,v,y,d,t=1)=>pt(p(s,v,y,d),0,0,[.104*t,.075*t,.027*t])
      function leaflet(s,v,y,d,a,h,l,g){
        const ca=cos(a),sa=sin(a),w=h*(.386+.221*r())
        const lean=h*(.178+.426*r()),bias=.006*(r()-.5)
        const node=(x,z,b,t)=>pt(p(s,v+x*w*ca+z*h*sa,y+x*w*sa-z*h*ca,d+lean*b+x*bias),0,0,tint(t*l,g))
        const j=node(0,0,0,.754)
        node(1,.284,.22,.803)
        node(.513,.613,.644,.959)
        node(.1,1,1,1.013)
        node(-.671,.648,.62,.821)
        node(-1,.214,.077,.727)
        if(s>0){
          I.push(j,j+1,j+2,j,j+2,j+3)
          I.push(j,j+3,j+4,j,j+4,j+5)
        }else{
          I.push(j+2,j+1,j,j+3,j+2,j)
          I.push(j+4,j+3,j,j+5,j+4,j)
        }
      }
      // Some runs follow the springing blocks. Others fan down from the
      // coping. The eastern return has a broad open patch right of centre.
      const roots=[[-9.143,1.344,.681],[-6.571,.974,.512],[-4.764,.838,.614],
          [-2.122,.787,.472],[-.276,1.786,.693],[2.264,1.53,.77],
          [4.676,1.413,.889],[6.34,1.247,.743],[8.169,1.701,.858]]
      for(const s of sides)for(const [anchor,wide,crown]of roots){
         yield
         const n=max(2,Math.round(wide*(s===1?6.813:3.816)))
         for(let t=0;t<n;t++){
           const q=(t+r())/n-.5,d=t%2===0?1:-1
           let v=(anchor+q*wide*1.69)*s
           let y=span(0,v)+crown-.216*q-.417*r()
           const l=5+floor(9*r()),lean=d*(.04+.073*r()),phase=r()*TAU
           let z=half+.639+.081*r()
           const light=.566+.54*r()+.119*sin(v*.641)
           for(let j=0;j<l;j++){
             const u=v+lean+.022*cos(phase+j)
             const h=y+.658*(span(0,u)-span(0,v))-.019-.046*r()+.033*sin(phase+j*.981)
             const minY=abs(u)<D+.526?pond+H-R+sqrt(max(0,(R+.427)**2-u*u)):pond+.121
             if(h<minY||abs(u)>10.645)break
             const D1=half+.669+.043*sin(phase+.874*j)+.019*r()
             const p0=root(s,v,y-.008,z,.649)
             root(s,v,y+.005,z);root(s,u,h+.005,D1);root(s,u,h-.008,D1,.796)
             if(s*d>0)I.push(p0,p0+1,p0+2,p0,p0+2,p0+3)
             else I.push(p0+2,p0+1,p0,p0+3,p0+2,p0)
             const angle=sin(.631*j+phase)*.72+.387*d
             for(let a of sides)leaflet(s,u,h,D1+.004,angle+a*(.61+.913*r()),
                .073+.087*r(),light*(.761+.444*r()),.789+.411*r())
             v=u;y=h;z=D1
           }
         }
      }
   })
 }
 // Blade fans at the waterline, especially below the arch and below
 // the east overlook. Each tuft occupies a short reach of the shoreline
 // survey. Keep the open water and the registered southern walk clear.
 function marsh(k){
   if(k.eco||!k.pigments)return
   const r=rand(290783),cx=X,cz=Z
   surface(k,k.pigments,function* sedges(pt,q,I,vertex){
     const root=pond-.089,head=pond+.016
     for(const [j,a,b,n,growth] of [
       [14,.18,.94,4,.92],[15,.036,.218,4,.88],[16,.07,.91,6,1.18],
       [17,.353,.604,6,.794],[19,.07,.62,5,.94],
       [20,.26,.78,4,.67],[22,.13,.61,3,.76],[23,.52,.918,4,.97],
       [24,.033,.338,4,.62],[25,.013,.68,4,.819],[27,.27,.87,3,.72],
       [179,.23,.87,4,.97],[181,.17,.86,4,.976],[184,.219,.824,3,.97],
       [188,.05,.75,4,.84],[189,.515,.967,4,1.02],[190,.036,.251,7,.99],
       [192,.03,.585,4,.691]
     ]){
       yield
       const [x,z]=shore[j],[u,v]=shore[j+1],length=hypot(x-u,z-v)
       const nx=(v-z)/length,nz=(x-u)/length
       for(let i=0;i<n;i++){
         const t=a+(b-a)*(i+r())/n,reach=.064+.348*r()
         const X=x+(u-x)*t-nx*reach,Z=z+(v-z)*t-nz*reach
         if(hypot(X-cx,Z-cz)<7||nearest(X,Z)<5.57)continue
         const h=growth*(.53+.618*r()),phase=r()*TAU
         for(let f=0;f<7;f++){
           const phi=phase+f*2.39,dx=sin(phi),dz=cos(phi)
           const y=h*(.654+.334*r()),bend=.151+.551*r(),w=.012+.018*r()
           const hue=.73+.778*r()
           function edge(s,width){
             const k=s*s,bow=bend*k*y,span=width*w
             const xx=X+dx*bow+span*dz,zz=Z+dz*bow-span*dx
             const yy=root+y*(s-bend*.443*k*s)
             const light=.233+.772*min(1,max(0,(yy-head)*3.74))
             return vertex(xx,yy,zz,0,0,(.131+.045*s)*hue*light,
               (.303+.051*s)*light,.057*light)
           }
           const p=edge(0,-.47)
           edge(0,.47);edge(.494,-1);edge(.494,1)
           edge(.825,-.556);edge(.825,.556);edge(1,0)
           I.push(p,p+2,p+1,p+1,p+2,p+3)
           I.push(p+2,p+4,p+3,p+3,p+4,p+5,p+4,p+6,p+5)
         }
         if((i+j)%3===0){
           // Dry flower spikes on a few of the taller stems.
           const d=.146*sin(phase),e=.127*cos(phase),y=h*1.128+.194
           const tip=.116+.073*r()
           k.rod(X,root,Z,X+d,root+y,Z+e,.0069,0x796638,4)
           k.rod(X+d,root+y,Z+e,X+d*1.12,root+y+tip,Z+e*1.12,.016,0x794724,5)
         }
       }
     }
   })
 }
 function planting(k,lod){
   const r=rand(5933),mat=k.shared.gapstowIvy
   surface(k,mat,function* ivy(pt,q,I){
     function spray(a,b,c,d,id,light){
       const U=(id%2+.012)*.5,V=1-((id>>1)+.012)*.5
       const p=pt(a,U,V,1.11*light)
       pt(b,U+.488,V,1.04*light);pt(c,U+.488,V-.488,.841*light);pt(d,U,V-.488,.899*light)
       I.push(p,p+1,p+2,p,p+2,p+3)
     }
     const where=(u,v,h)=>[X+C*u+S*v,h,Z-S*u+C*v]
     const ivy=rand(52483)
     for(let s of sides){
       // Map a vine onto the radially cut facing stones, leaving the
       // arch open. East is the Pond view. The outside of that arch
       // shows a bank of creeper at the southern springing and smaller
       // fingers over the keystone, broken by a broad exposed return.
       const crown=v=>span(0,v)
       const spring=v=>abs(v)<D+.554?
          pond+H-R+sqrt(max(0,(R+.467)**2-v*v)):max(pond+.084,crown(v)-3.653)
       function runner(v,hi,lo,w,depth,lean,id,light){
          const u=half+.637+depth
          const h=hi-lo,p=ivy()*TAU,phase=.143*sin(v*1.711)+.111*cos(v*2.785)
          const U=(id%2+.022)*.5,V=1-((id>>1)+.022)*.5
          const taper=.041+ivy()*.231
          const F=(a,t)=>{
             const e=(a-.5)*w
             const pinch=1.-t*taper
             const drift=t*lean+.046*sin(3.26*t+p)+.121*sin(t*5.73+v)
             const mound=u+.051*sin(4.59*t+p)+.061*(1.-4.*(a-.5)**2)+.114*e*cos(p)
             const z=v+e*pinch+drift
             const y=hi-t*h+phase+e*.46*sin(p)+(crown(z)-crown(v))*.472
             const tint=light*(.732+.273*(1-t)+.147*(1.-4.*(a-.5)**2)+.124*ivy())
             return pt(where(s*mound,z,y),U+.478*a,V-.478*t,[tint*1.023,tint,tint*(.893+.185*t)])
          }
          if(lod){
             const i=F(0,0);F(1,0);F(1,1);F(0,1)
             I.push(i,i+1,i+2,i,i+2,i+3)
          }else{
             for(let j=0;j<3;j++)for(let i=0;i<3;i++){
                const d=F(i*.5,j*.5)
                if(i&&j)I.push(d-4,d-3,d,d-4,d,d-1)
             }
          }
       }
       const patches=s>0?[
        [-10.65,2.12,1.04,.954],[-8.61,1.295,.491,.941],
        [-7.04,.618,.768,.761],[-5.921,1.011,.693,.478],
        [-4.86,.467,.56,.213],[-3.467,.728,.83,.412],
        [-1.951,.451,.733,.773],[-.316,1.79,.724,.921],
        [1.742,.726,.994,1.021],[2.951,.729,.839,.875],
        [4.67,1.287,.756,.937],[6.514,.576,.784,.811],
        [7.874,1.181,.614,.977],[10.364,1.86,1.13,.981]
       ]:[
        [-10.481,1.172,.811,.926],[-8.28,2.3,1.023,.877],[-6.24,1.42,.769,.997],
        [-1.864,1.132,.824,.675],[-.517,.673,.921,.644],
        [1.07,1.271,.761,.811],[4.344,2.138,.972,.883],
        [6.627,.626,.813,.93],[9.113,2.452,1.022,1.062]
       ]
       // Thin lateral runners trace joints in the stone. Keep most
       // of the voussoirs visible and break up the vertical tendrils.
       if(!lod)for(let j=0;j<39;j++){
         const v=9.14*sin(j*2.497)+cos(1.347*j)*.287
         const t=span(0,v)+.31+.414*cos(v*2.46)+.147*sin(3.476*j)
         const y=max(t-.613,spring(v)+.118)
         if(y>t-.094)continue
         const a=.663+.593*sin(1.073*j)
         runner(v,t,y,.271+.197*ivy(),.044,(j%2?1:-1)*a,j%3===1?2:1,.928+.267*ivy())
       }
       for(let [v0,w,height,depth] of patches){
         yield
         const count=lod?3:Math.ceil(w*5.034)
         for(let j=0;j<count;j++){
           const a=(j+ivy())*2/count-1,v=v0+a*w
           if(abs(v)>11.793)continue
           const hi=crown(v)+height-.254*a*a+.181*sin(v*4.242)+.154*ivy()
           const lo=spring(v)
           const fall=max(.423,hi-lo)*depth*(.663+.438*ivy())*(1.-.368*a*a)
           const target=max(lo-.024,hi-fall)
           const tiers=lod?1:max(1,Math.ceil((hi-target)/.778))
           const reach=.038*ivy(),lean=.119+.258*ivy()
           let end=v
           for(let t=0;t<tiers;t++){
             const q=t/tiers,top=hi-(hi-target)*q+.075*ivy(),y=hi-(hi-target)*(t+1)/tiers-.239*ivy()
             const slope=lean*cos(v*3.41+t*.788)
             const tone=.777+.322*ivy()-.121*q+.138*cos(v*1.41)
             const width=lod?.951+.867*ivy():.441+.391*ivy()
             runner(end,top,y,width,reach,slope,t===0?0:1,tone)
             end+=slope
           }
           if(!lod&&ivy()<.26){
             const trail=.223+.417*ivy()
             runner(end,target+.425,max(pond-.064,target-trail),.269+.382*ivy(),reach+.103,
               -.416+.632*ivy(),2,1.016+ivy()*.257)
           }
         }
       }
     }
     if(lod)return
     // Ferns and creepers wrap each wing wall. Give the stems a
     // continuous series of shelves, rather than flat green ribbons.
     const margin=rand(23811)
     for(let s of sides)for(let d of sides){
       yield
       for(let j=0;j<86;j++){
          if(j&&j%24===0)yield
          const z=d*(11.49+margin()*12.45),x=s*(2.631+margin()*.356)
          const [u,v]=station(x,z)
          const hi=span(s*half,z),lo=base(u,v)-.17
          const crown=.039+(.27+.845*margin())*(.62+.31*sin(.72*z+3*s))
          const top=hi+crown,width=.386+.721*margin()
          const n=max(1,Math.ceil((top-lo)*.87))
          for(let h=0;h<n;h++){
             const tw=.057+.16*margin(),depth=min(1.7,1.31*(top-lo)/n)
             const a=top-h*(top-lo)/n
             const q=x+s*h*.089,angle=(margin()-.5)*1.162
             const dx=sin(angle)*.5*width,dz=cos(angle)*.5*width
             spray(where(q-dx,z-dz,a),where(q+dx,z+dz,a+.082),
                   where(q+dx+s*tw,z+dz*.937,a-depth),where(q-dx+s*tw,z-dz*.899,a-depth),
                   margin()*3|0,.799+margin()*.551)
          }
          if(j%2===0){
            const from=max(hi-.302,lo),height=.41+margin()*.38
            spray(where(x-.16,z-.354,from+height),where(x+.16,z+.381,from+height),
                  where(x+.17,z+.348,from-.226),where(x-.14,z-.338,from-.226),3,.818+margin()*.312)
          }
       }
       // Only the protected entry ledges are topped with climbing ivy.
       for(let j=0;j<24;j++){
         const t=d*(9.278+margin()*3.747),x=s*(half+.28+margin()*.304)
         const high=span(0,t)+1.11+margin()*.173
         const h=.38+.786*margin()
         const w=.112+.291*margin()
         spray(where(x,t-w,high),where(x,t+w,high),where(x+s*.15,t+w*.8,high-h),where(x+s*.094,t-w*.84,high-h),j%3,1.18)
       }
     }
     // The narrow inlet behind the arch is fringed with upright reed
     // beds. Leave the middle open for the ducks and their wakes.
     for(const [u,v,du,dv,count]of [[-9.16,3.082,-3.45,1.33,31],[-9.19,-5.09,-2.87,-1.12,18],
        [4.82,-5.942,2.61,-1.32,17],[6.43,6.482,2.85,1.251,15],[-42.81,-4.25,1.87,-2.621,19]]){
       yield
       for(let j=0;j<count;j++){
         const t=j/count,a=margin()*1.571
         const U=u+du*t+margin()*.473,V=v+dv*t+(margin()-.5)*.647
         const width=.658+margin()*.474,height=.51+.61*sin(PI*t)+margin()*.51
         const y=pond-.12,crown=y+height,light=.84+margin()*.65
         for(const q of [a,a+1.571]){
           const dx=.5*width*sin(q),dz=.5*width*cos(q)
           spray(where(U-dx,V-dz,crown),where(U+dx,V+dz,crown+.069),
              where(U+dx,V+dz,y),where(U-dx,V-dz,y),3,light)
         }
       }
     }
     for(let j=0;j<shore.length;j++){
       if(!(j%12))yield
       const [x,z]=shore[j],[u,v]=shore[(j+1)%shore.length],l=hypot(u-x,v-z)
       if(r()<.24)continue
       for(let i=0;i<l;i+=.21+r()*.67){
         const a=atan2(u-x,v-z),q=r()*.9-.17,X0=x+i*sin(a)+q*cos(a),Z0=z+i*cos(a)-q*sin(a)
         if(nearest(X0,Z0)<2.29||hypot(X0-X,Z0-Z)<8.34)continue
         const patch=sin(X0*.761+.351*Z0)+.77*cos(.137*X0-.766*Z0)
         const h=(.33+r()*.951)*(.884+.157*patch),w=.277+r()*.521,y=pond-.089
         const lean=h*.115*patch
         for(let t=0;t<2;t++){
           const b=a+t*1.54,dx=w*sin(b),dz=w*cos(b)
           const tip=X0+lean,bank=Z0-lean*.496
           spray([tip-dx,y+h,bank-dz],[tip+dx,y+h+.046*patch,bank+dz],
              [X0+dx*.862,y,Z0+dz*.862],[X0-dx*.862,y,Z0-dz*.862],3,.674+r()*.481)
         }
       }
     }
   })
 }
 // Bounding boxes and roof elevations around Central Park South and Fifth.
 // They define a low-cost reflected skyline seen from the bridge.
 const fronts=[[80,-317,13,28,31],[55,-310,30,16,52],[52,-330,23,23,63],[75,-159,68,29,33],[138,-175,59,61,84],[154,-155,29,22,90],[82,-190,82,30,157],[91,-243,51,38,108],[150,-254,37,61,47],[58,-243,35,38,92],[-404,-34,23,24,50],[-381,-32,23,26,60],[-435,-27,32,38,136],[-313,-30,22,31,51],[-321,-15,38,61,124],[-351,-32,23,27,92],[-215,-26,39,41,71],[-166,-34,16,23,52],[-175,-18,40,56,141],[-147,-30,24,31,58],[-252,-15,37,61,117],[-131,-32,8,28,33],[-93,-16,91,67,85],[119,-112,34,26,50],[118,-16,100,61,210],[86,-77,16,24,36],[90,-110,23,30,38],[131,-95,74,60,110],[59,-80,37,29,162],[63,-110,45,31,58],[-480,64,54,61,310],[-529,81,31,27,52],[-483,-15,64,61,134],[-528,49,35,31,53],[-530,-15,30,61,98],[-411,49,16,31,50],[-316,84,30,23,59],[-446,80,14,30,86],[-347,64,31,61,435],[-430,46,22,25,31],[-405,2,15,26,37],[-414,138,24,24,46],[-343,141,23,29,99],[-380,-15,36,61,62],[-316,49,30,30,54],[-432,5,38,20,42],[-439,138,25,24,46],[-393,140,18,19,91],[-366,141,22,29,37],[-384,64,16,61,54],[-447,46,11,25,50],[-370,49,16,31,32],[-351,4,23,22,43],[-461,47,18,26,31],[-414,80,49,30,128],[-255,1,30,29,39],[-256,45,29,21,63],[-181,153,76,55,135],[-182,79,17,31,55],[-256,75,29,39,73],[-230,66,37,43,104],[-147,2,18,27,45],[-214,8,39,16,41],[-211,144,15,37,72],[-174,50,31,32,56],[-10,40,41,12,42],[-25,156,69,61,116],[-9,164,38,15,60],[-93,66,78,51,205],[-42,49,23,31,58],[-36,83,15,24,55],[-120,141,15,30,41],[-10,70,41,49,48],[71,52,61,36,134],[88,81,9,26,76],[77,80,13,33,40],[138,156,57,61,178],[55,85,30,19,70],[141,49,54,30,95],[101,172,16,30,34],[161,80,17,32,67],[55,73,30,7,33],[101,141,16,32,34],[128,82,13,24,70],[67,169,53,35,203],[59,138,37,26,53],[144,80,18,29,99]]
 // Signed-distance queries are unnecessary here. Every shaded point
 // already belongs to the lake. A 16 KiB decimetre field carries the
 // distance from each 2 m sample to the nearest point on the survey rim.
 function* shelfMask(T){
   const n=128,a=new Uint8Array(n*n)
   a.fill(255)
   for(let j=0;j<shore.length;j++){
     if(j&&!(j%41))yield
     const [x,z]=shore[j],[u,v]=shore[(j+1)%shore.length]
     const dx=u-x,dz=v-z,scale=1/(dx*dx+dz*dz)
     const i0=max(0,floor((min(x,u)+320-21)*.5)),i1=min(n-1,floor((max(x,u)+320+21)*.5))
     const l0=max(0,floor((min(z,v)+340-21)*.5)),l1=min(n-1,floor((max(z,v)+340+21)*.5))
     for(let i=i0;i<=i1;i++)for(let l=l0;l<=l1;l++){
       const px=2*i-319-x,pz=2*l-339-z
       const q=max(0,min(1,(px*dx+pz*dz)*scale))
       const d=(px-q*dx)**2+(pz-q*dz)**2
       const index=i+l*n
       if(d<a[index]**2*.0064)a[index]=min(255,.5+12.5*sqrt(d))
     }
   }
   const field=new T.DataTexture(a,n,n,T.RedFormat)
   field.name='The Pond · shelf depth'
   field.minFilter=field.magFilter=T.LinearFilter
   field.needsUpdate=true
   return field
 }
 // Paint the high-rise windows and treeline outside the GPU queue.
 // Preserve their painter's order across frames. The material becomes
 // visible only when the complete reflection is available.
 function* pondSurface(k,b){
   const {T}=k,r=rand(9028)
   const spectrum=k.world?.water?.rippleTexture,lighting=k.world?.water?.parkLight
   const canvas=document.createElement('canvas')
   const w=canvas.width=1024,h=canvas.height=320
   const c=canvas.getContext('2d',{willReadFrequently:true})
   {
     const gradient=c.createLinearGradient(0,0,0,h)
     gradient.addColorStop(0,'#86b7e1');gradient.addColorStop(.85,'#e2eef9');gradient.addColorStop(1,'#f0eee1')
     c.fillStyle=gradient;c.fillRect(0,0,w,h)
     const depth=t=>hypot(t[0]-X,t[1]-Z)
     let marks=0
     for(let row of fronts.slice().sort((a,b)=>depth(b)-depth(a))){
       const [x,z,W,D,H]=row,l=depth(row),a=atan2(x-X,z-Z)
       const u=(.5+a/TAU)*w,q=(abs(cos(a))*W+abs(sin(a))*D)*w/(l*TAU)
       const y=h-atan2(H+6,l)*h/1.21
       c.fillStyle=['#85909a','#978e7c','#b3afa7','#a09788'][r()*4|0];c.fillRect(u-q/2,y,q,h-y)
       c.fillStyle='#4547585f';c.fillRect(u-q*.5,y,q*.27,h-y)
       c.fillStyle='#4c536177'
       for(let i=y+2;i<h;i+=3){
          for(let j=1;j<q-1;j+=2)c.fillRect(u-q*.5+j,i,1,1.8)
          marks+=q*.5
          if(marks>903){yield;marks=0}
       }
     }
     yield
     for(let i=0;i<1170;i++){
       if(i&&i%143===0)yield
       const x=r()*w,y=h-25-11*cos(x*.056)-13*cos(x*.023)+27*r()
       c.fillStyle=['#333e22','#567143','#425631','#263b24','#363e24'][r()*5|0]
       c.beginPath();c.ellipse(x,y,4+r()*13,5+r()*18,0,0,TAU);c.fill()
     }
     c.fillStyle='#31442c';c.fillRect(0,h-9,w,9)
   }
   yield
   const pano=new T.CanvasTexture(canvas)
   pano.colorSpace=T.SRGBColorSpace;pano.anisotropy=4
   k.pageStore?.track(pano)
   pano.wrapS=T.RepeatWrapping
   pano.minFilter=T.LinearFilter;pano.generateMipmaps=false
   const mat=new T.ShaderMaterial({
     side:T.DoubleSide,fog:true,
     defines:spectrum?{PARK_WIND:1}:{},
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),pano:{value:pano},shelf:{value:k.shared.gapstowShelf},lens:{value:new T.Vector4(0,0,0,0)},level:{value:pond+.016},clock:k.time||{value:0},
       windMap:{value:spectrum},...lighting?.uniforms,
       frame:{value:new T.Vector4(cos(b.ry),sin(b.ry),b.x,b.z)}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       varying vec3 eye;
       varying vec2 pos;
       uniform vec4 frame;
       void main(){
         vec4 mvPosition=modelViewMatrix*vec4(position,1.);
         vec3 d=position-cameraPosition;
         eye=vec3(d.x*frame.x-d.z*frame.y,d.y,d.x*frame.y+d.z*frame.x);
         pos=uv;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }
     `,fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform sampler2D pano,shelf,windMap;
       uniform vec4 lens,frame;
       uniform float level;
       uniform float clock;
       ${lighting?.glsl||`
         #define parkWave clock
         const vec3 parkSky=vec3(1.),parkSolar=vec3(-.263,.785,.559),parkSun=vec3(1.,.86,.67);
         const float parkPower=4.78,parkWind=1.,parkFall=0.;
         vec3 parkDrop(vec3 v,vec2 r){return vec3(0.);}
       `}
       varying vec3 eye;
       varying vec2 pos;
       float wave(vec2 p){
         vec3 q=fract(p.xyx*vec3(.123,.212,.344));
         q+=dot(q,q.yzx+16.21);
         return fract((q.x+q.y)*q.z);
       }
       float noise(vec2 p){
         vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
         return mix(mix(wave(i),wave(i+vec2(1.,0.)),a.x),
                    mix(wave(i+vec2(0.,1.)),wave(i+1.),a.x),a.y);
       }
       void main(){
         #include <logdepthbuf_fragment>
         // Stable log depth at the pixel center for skinny water triangles
         // under MSAA. Occlusion otherwise sees false edges along the lake.
         #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
           if(vIsPerspective>0.5 && lens.x>0.){
             vec3 ray=vec3((gl_FragCoord.xy*lens.xy-1.)*lens.zw,-1.);
             float dy=level-cameraPosition.y;
             float ty=dot(ray,viewMatrix[1].xyz);
             float viewZ=dy/ty;
             if(viewZ>0.&&viewZ<19000.){
               // The detailed district replaces the municipal lake while
               // visible. Compensate only for the small sampling position
               // difference in the remaining coarser aerial underlay.
               float pixel=lens.y*lens.w*viewZ;
               float bias=min(.013*viewZ,max(0.,pixel*.91-.028)/max(.058,abs(ty)));
               gl_FragDepthEXT=log2(1.+viewZ-bias)*logDepthBufFC*.5;
             }
           }
         #endif
         float t=parkWave;
         vec2 st=(pos+vec2(142.22,60.64))*(1./256.);
         float bank=texture2D(shelf,st).r*20.4;
         float chop=.43+.57*smoothstep(.3,5.2,bank);
         // Long crosswind stripes broken by the curl of finer ripples.
         vec2 p=mat2(.902,-.431,.431,.902)*pos;
         #ifdef PARK_WIND
           vec4 swell=texture2D(windMap,p*.013+t*vec2(.0022,.0016))-.5;
           vec4 row=texture2D(windMap,p.yx*vec2(.184,.046)+swell.ba*.049+t*vec2(.063,-.008),-.51)-.5;
           vec4 scatter=texture2D(windMap,p*vec2(.469,.72)-swell.ab*.092+t*vec2(-.037,.147),-.22)-.5;
           float pulse=swell.b,a=row.r,b=scatter.g,c=scatter.r,d=row.a;
           vec2 slope=(.045*row.gr+.028*scatter.rg+.019*swell.rg)*(.69+.56*pulse+.19*row.b);
         #else
           float pulse=noise(p*vec2(.138,.27)+t*vec2(.014,.054))-.5;
           vec2 draw=vec2(.251,.713)*pulse;
           float a=noise(p*vec2(.73,3.07)+draw+t*vec2(.071,.58))-.5;
           float b=noise(p.yx*vec2(4.17,3.01)-draw+t*vec2(-.687,.156))-.5;
           float c=noise(p*vec2(11.58,21.84)+t*vec2(.53,-.846))-.5;
           float d=noise(p*vec2(.36,1.31)+draw+vec2(.251*t,.082*t))-.5;
           vec2 slope=vec2(.031*(b+c*.613+.532*d),.043*(a+.45*b+.42*c));
         #endif
         vec3 impact=parkDrop(eye,frame.xy);
         slope=slope*parkWind-impact.xy*.127;
         vec3 N=normalize(vec3(slope.x*chop,1.,slope.y*chop));
         vec3 I=normalize(eye),D=reflect(I,N);
         float azimuth=atan(D.x,D.z)*.159154943+.5;
         float elevation=asin(clamp(D.y,0.,1.));
         vec3 painted=texture2D(pano,vec2(azimuth,elevation/1.21)).rgb;
         vec3 worldRay=vec3(frame.x*D.x+frame.y*D.z,D.y,frame.x*D.z-frame.y*D.x);
         // High luminance marks the blank sky between buildings in the
         // panorama. Let the live sky through those gaps as well as above.
         float opening=max(smoothstep(.455,.716,painted.g),smoothstep(.44,.71,elevation));
         vec3 sky=painted*parkSky;
         #ifdef NY_SKY_AVAILABLE
           sky=mix(sky,nySky(worldRay,painted,3.6),opening);
         #else
           sky=mix(sky,parkSky*vec3(.266,.323,.389),opening);
         #endif
         sky*=.92+.181*pulse+.151*d;
         // Continue the bank into reflections outside the screen and
         // in Eco. Follow the ray to its first encounter with the shore.
         vec2 crossDir=normalize(D.xz+vec2(.00002,.00001));
         float reach=max(.5,bank*.844);
         for(int i=0;i<4;i++){
           float dist=texture2D(shelf,st+crossDir*(reach/256.)).r*20.4;
           reach+=max(0.,dist-.967)*.93;
         }
         vec2 contact=pos+reach*crossDir;
         float stand=noise(contact*.15+vec2(31.847,-69.255));
         float leaves=noise(contact*1.026+11.38*D.y);
         float top=4.45+10.91*stand+3.149*leaves;
         float projected=D.y*(reach+3.41)/max(.001,length(D.xz));
         float head=1.-smoothstep(top-3.51,top+3.51,projected);
         vec3 trees=mix(vec3(.016,.028,.01),vec3(.109,.146,.041),.51*stand+.49*leaves);
         trees*=parkSky*mix(vec3(1.),vec3(1.76,.802,.533),parkFall)*(.899+.407*pulse+.412*d+.222*c);
         sky=mix(sky,trees,.947*head);
         vec2 U=vec2(.8202,.5721),V=vec2(-U.y,U.x);
         float x=dot(pos,U),z=dot(pos,V),dx=dot(D.xz,U);
         float s=(sign(x)*2.81-x)/(dx+.00001);
         float v=z+dot(D.xz,V)*s,y=D.y*s;
         // A reflected edge spans many subpixel wavelets at shallow
         // sight lines. Soften the canopy, coursing and stone separately,
         // leaving the dark return around the actual vault.
         float span=0.;
         float blur=clamp(abs(s)*.0082+.07*length(fwidth(pos)),.06,.68);
         if(s>0.&&abs(v)<12.59){
           float low=abs(v)<6.706?-4.317+sqrt(max(0.,63.61-v*v)):0.;
           float high=1.26+4.63*pow(1.-pow(abs(v)*.04,1.68),1.31);
           float shoulder=smoothstep(.1,.81,y-low);
           float arch=smoothstep(-blur,blur,y-low)*(1.-smoothstep(-blur,blur,y-high));
           float seam=smoothstep(.019,.11,abs(fract(2.47*y+.138*v)-.5));
           float leaf=noise(vec2(v,y)*vec2(1.448,2.967));
           vec3 stone=mix(vec3(.087,.075,.058),vec3(.033,.071,.014),smoothstep(.117,.84,leaf-.22*shoulder+.034*abs(v)));
           float fade=1.-smoothstep(7.136,11.791,abs(v)+.734*d+.492*c);
           span=arch*fade;
           stone*=(.79+.21*seam)*(.305+.695*shoulder)*(.632+.685*leaf);
           float gaps=(1.-arch)*smoothstep(.5,1.79,low-y)*fade;
           sky=mix(sky,mix(vec3(.058,.097,.024),vec3(.162,.243,.092),leaf)*parkSky,.659*gaps);
           sky=mix(sky,stone*parkSky,span);
         }
         // Masonry blocks incident sunlight. The opening under the
         // vault still reflects light arriving from the opposite bank.
         // Suppressing that reflection left a black bar under the arch.
         float under=1.-.47*(1.-smoothstep(1.38,5.91,abs(x+.35*d)))*(1.-smoothstep(5.1,13.,abs(z)));
         float F=.058+.703*pow(clamp(1.+dot(I,N),0.,1.),4.57);
         F=min(.89,F+.228*span);
         // Dissolved organic matter gives the Pond a warm olive cast.
         // Slow streaks in sheltered shallows catch small rafts of pollen.
         float margin=1.-smoothstep(.12,5.19,bank+.632*pulse);
         vec3 water=mix(vec3(.049,.072,.022),vec3(.078,.085,.026),margin);
         water*=.954+.293*pulse+.14*b+.28*d+.076*c;
         vec2 incoming=mat2(frame.x,frame.y,-frame.y,frame.x)*parkSolar.xz;
         float shadow=texture2D(shelf,st+incoming*.046).r;
         float cover=smoothstep(.01,.51,shadow+.115*a);
         float light=.466+.534*cover;
         vec3 col=mix(water*parkSky*light*under,sky,F)*(1.-.33*margin);
         col*=1.+chop*clamp(.351*d+.222*a+.313*c,-.266,.281);
         // The heads of short waves pick up cool skylight below the
         // green reflections. Keep the bank dark and sheltered.
         float crest=smoothstep(.279,.617,.611*a-.462*b+.922*c-.713*d);
         float exposed=chop*(1.-margin)*(.979-.656*span);
         col+=vec3(.159,.186,.211)*parkSky*light*exposed*crest;
         col*=.513+.487*smoothstep(.061,1.577,bank+.184*d);
         float specks=smoothstep(.374,.561,.487*pulse+.46*d+.699*c);
         col+=parkSky*(vec3(.243,.234,.089)*specks*margin*light+vec3(.111,.137,.161)*impact.z);
         col+=parkSun*parkPower*pow(max(dot(worldRay,parkSolar),0.),510.)*.128;
         gl_FragColor=vec4(col,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
         // In HDR the city lens can reflect the actual bank and skyline.
         // Include the arch as well. The analytic return underneath
         // covers offscreen samples without a hard line on the water.
         ${k.lens?.target&&!new URLSearchParams(location.search).has('dryMirror')?
           'if(bank>1.2)gl_FragColor.a=8.+clamp((D.y+I.y)*36.,-1.9,1.9);':''}
       }
     `
   })
   mat.onBeforeRender=(renderer,scene,camera)=>{
     const {width,height}=renderer.domElement,p=camera.projectionMatrixInverse.elements
     mat.uniforms.lens.value.set(2/width,2/height,p[0],p[5])
   }
   k.skyProbe?.(mat)
   mat.userData.noShadow=true;return mat
 }
 const pondPaint=new WeakMap()
 function* lake(k,b){
   // A cancelled level change may occur between any two rows. Resume
   // work on the same page even if another level now owns the shore.
   const {T,shared}=k
   if(!shared.gapstowPond){
     let press=pondPaint.get(shared)
     if(!press)pondPaint.set(shared,press=pondSurface(k,b))
     while(!shared.gapstowPond){
       const p=press.next()
       if(!p.done)yield
       else{
         shared.gapstowPond=p.value
         pondPaint.delete(shared)
       }
     }
     yield
   }
   if(!shared.gapstowRim){
     const points=shore.map(([x,z])=>new T.Vector2(x,z))
     shared.gapstowRim=T.ShapeUtils.triangulateShape(points,[])
     yield
   }
   const indices=shared.gapstowRim
   surface(k,shared.gapstowPond,(pt,q,I)=>{
     for(let [x,z] of shore)pt([x,pond+.016,z],x-X,z-Z)
     for(let face of indices)I.push(...face)
   })
 }
 // Supplemental stems on verified grass, beyond the mapped paths.
 // 1 indicates a trailing willow form, 2 a bald cypress.
 const banks=[
   [-151,-281,12],[-159,-283,16],[-163,-288,13,1],[-174,-296.6,12],[-181,-291.9,15,1],
   [-186,-275.6,14],[-195.6,-274,13],[-182.04,-264,17,2],[-201,-271,13,1],[-207,-265.53,15],
   [-102,-127,10],[-135,-105,10],[-155,-107,12],[-193,-218,12,1],[-180,-191,15],
   [-185,-208,16,1],[-170,-156,18],[-200,-154,18],[-196,-277,16],[-201,-280,16],
   [-202,-265,16],[-207.5,-278,15],[-202,-245,18],[-200,-233,14],[-211,-236,17],
   [-203.5,-314,12,1],[-208,-312,18,2],[-179,-312,14],[-220,-297,13],[-180,-300,9],
   [-169,-284.5,10],[-156,-294,12],[-141.5,-245.5,9,1],[-127.5,-258,16],[-129.5,-268,18,2],
   [-119,-236,10],[-111,-183,11],[-199.5,-261,9]
 ]
 for(let [x,z,H] of banks){
   const r=H*.02
   walls.push([[-r,-r],[-r,r],[r,r],[r,-r]].map(([u,v])=>local(u+x,v+z)))
 }
 function* willow(k){
   const {T}=k,r=rand(7991)
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=768
   const c=canvas.getContext('2d',{willReadFrequently:true})
   c.fillStyle='#625447';c.fillRect(0,0,384,384)
   for(let j=0;j<3200;j++){
     if(j%800===0)yield
     const x=r()*384,y=r()*384
     c.lineWidth=.62+r()*4;c.strokeStyle=r()<.5?'#37291976':'#b2a18a5d'
     c.beginPath();c.moveTo(x,y);c.lineTo(x+.5+r()*3,min(383,y+r()*28));c.stroke()
   }
   // Each live twig begins at a branch joint. The willow trails continue
   // down from the top of their panel, the deciduous sprays radiate from
   // its centre. Keep the outermost leaves inside the gutters of the atlas.
   const leaf=new Path2D('M0 0Q5.4 4.7 1.6 16Q-3.7 9.3 0 0')
   const broad=new Path2D('M0 0Q8 1.8 7.4 8L6.6 7.8Q6 10 6.1 11L5 10.6Q4.8 13.4 .4 18Q-4.2 15-5 11.6L-6 12Q-8 8-7 6.6L-8 7Q-7.7 1.7 0 0')
   const willowTone=['#46612f','#597643','#758d3d','#4e692f','#96aa52','#a2b068','#879c4a']
   const sunTone=['#64823b','#87a352','#769743','#759047','#536d2a','#708b41']
   const shadeTone=['#435d2b','#59783b','#34502a','#628035','#607539','#516f32']
   function drawLeaf(x,y,rot,scale,pal,lance=false){
     if(x<18||x>366||y<16||y>368)return
     c.save();c.translate(x,y);c.rotate(rot);c.scale(scale*(.646+r()*.528),scale)
     c.fillStyle=pal[r()*pal.length|0];c.fill(lance?leaf:broad)
     c.strokeStyle=r()<.48?'#e1ed974d':'#26321677';c.lineWidth=.87
     c.beginPath();c.moveTo(0,0);c.lineTo(lance?1:0,14);c.stroke();c.restore()
   }
   function twig(x0,y0,x1,y1,width){
     c.beginPath();c.strokeStyle=width>1.94?'#594832':'#625a33';c.lineWidth=width
     c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
   }
   for(let i=1;i<4;i++){
     c.save();c.translate((i%2)*384,(i>>1)*384)
     c.beginPath();c.rect(4,4,376,376);c.clip()
     if(i===1){
       for(let j=0;j<42;j++){
         if(!(j%6))yield
         const q=(j+.6)/42-.5,phi=r()*TAU
         const x0=190+q*296+r()*13,y0=34+91*abs(q)+37*r()
         const n=8+floor((1-.58*abs(q))*21*r())
         let x=x0,y=y0
         twig(191,8,x,y,.76+1.546*r())
         for(let l=0;l<n;l++){
           const a=.121*sin(l*.57+phi)+q*.299
           const u=x+sin(a)*9.83,v=y+cos(a)*9.83
           twig(x,y,u,v,1.18-.21*l/n)
           for(let side of sides){
              drawLeaf(u,v,-a+side*(.222+r()*.839),.522+r()*.497,willowTone,true)
           }
           x=u;y=v
         }
       }
     }else{
       const spokes=i===2?24:21
       for(let j=0;j<spokes;j++){
         if(!(j%4))yield
         const a=j*2.3999+r()*.32,u=sin(a),v=cos(a)
         const length=(i===2?94:83)+84*r()
         let x=192,y=192
         for(let p=0;p<7;p++){
           const xx=x+u*length/7+(r()-.5)*8,yy=y+v*length/7+(r()-.5)*8
           twig(x,y,xx,yy,2.7-p*.29)
           x=xx;y=yy
           for(let sign of sides){
             const phi=a+sign*(.58+.736*r()),l=(7-p)*4.23+11*r()
             const X=x+sin(phi)*l,Y=y+cos(phi)*l
             twig(x,y,X,Y,1.169)
             const n=3+floor(r()*3)
             for(let q=0;q<n;q++){
               const t=(q+.3)/n
               const pal=(y+r()*148<213||j%5===2)?sunTone:shadeTone
               for(let side of sides){
                  drawLeaf(x+t*(X-x),y+t*(Y-y),-phi+side*(.24+.913*r()),
                    .317+r()*.446,pal,i===3&&p<4)
               }
             }
           }
         }
       }
     }
     c.restore()
   }
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
   const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.32})
   m.onBeforeCompile=shader=>shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
     // A branch seen edge-on should dissolve into the shaded canopy
     // instead of becoming a bright, solid sliver of its own.
     float gFace=abs(dot(normalize(vNormal),normalize(vViewPosition)));
     float gFacing=smoothstep(.185,.612,gFace);
     if(vMapUv.x>.5||vMapUv.y<.5)diffuseColor.a*=.277+.723*gFacing;
     #include <alphatest_fragment>
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     if(vMapUv.x>.5||vMapUv.y<.5){
       vec3 up=viewMatrix[1].xyz;
       float leaf=vMapUv.y>.5?.47:.648;
       normal=normalize(normal*leaf+up);
       float light=clamp(dot(normal,up),0.,1.);
       diffuseColor.rgb*=.483+.534*gFacing;
       totalEmissiveRadiance+=diffuseColor.rgb*(.054+.072*light);
     }
   `)
   m.customProgramCacheKey=()=>'pond-willow-v4'
   return m
 }
 // Sample the surveyed waterline on both sides of the narrow inlet.
 // The four short stands round the edges of the springing stones. Set
 // root collars into the bank, beyond pedestrian clearance.
 function* inlet(){
   const r=rand(104729)
   for(const [a,b]of [[15,18],[189,191],[14,15],[191,194]]){
      for(let j=a;j<b;j++){
         const [x0,z0]=shore[j],[x1,z1]=shore[j+1]
         const steps=max(1,Math.round(hypot(x1-x0,z1-z0)*.824))
         for(let i=0;i<steps;i++){
            const t=(i+.612*r())/steps
            const [u,v]=project(x0+t*(x1-x0),z0+t*(z1-z0))
            if(abs(u)<3.812||u>18.474||u< -14.828)continue
            const side=v>0?1:-1
            const [x,z]=station(u,v+side*(.477+.303*r()))
            const w=min(1.602*(abs(u)-2.743),2.161+1.624*r())
            if(w<1.031||nearest(x,z)<(2.318+w*.697)**2)continue
            const shoulder=.737+.624*sin(3.2+u*.354+side)**2
            const h=min(3.197,w*(.768+.431*r())*shoulder)
            const y=max(pond,base(x,z))-.183
            yield {x,z,y,w,h,u,v,side}
         }
      }
   }
 }
 function grove(k,lod){
   const {T}=k,r=rand(2065)
   const mat=k.shared.gapstowWillow
   surface(k,mat,function* canopy(pt,q,I,vertex){
     const dir=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
     function stem(p,t,r0,r1,n){
       dir.set(t[0]-p[0],t[1]-p[1],t[2]-p[2]).normalize()
       a.set(0,0,1).cross(dir).normalize();b.copy(a).cross(dir)
       for(let j=0;j<=n;j++){
         const u=sin(j*TAU/n),v=cos(j*TAU/n)
         const x=u*a.x+v*b.x,y=u*a.y+v*b.y,z=u*a.z+v*b.z
         const U=.014+.47*j/n
         const h=vertex(p[0]+r0*x,p[1]+r0*y,p[2]+r0*z,U,.513,.91,.91,.91)
         vertex(t[0]+r1*x,t[1]+r1*y,t[2]+r1*z,U,.987,1.06,1.06,1.06)
         if(j)I.push(h-2,h-1,h,h-1,h+1,h)
       }
     }
     // A single shared ring at each bend keeps the broadleaf leader
     // continuous, including in the side light along the north walk.
     // Parallel transport the section so bark ridges follow the wood.
     function wood(path,gauge,n,phase){
       const last=path.length-1
       for(let i=0;i<=last;i++){
         const p=path[i],l=path[max(0,i-1)],r=path[min(last,i+1)]
         if(i===last&&n===3){
           // Terminal buds lie inside a larger twig union. A single
           // apex there keeps the fine wood within the old budget.
           const id=vertex(p[0],p[1],p[2],.249,.987,.98,.98,.98)
           for(let j=0;j<n;j++)I.push(id-n-1+j,id,id-n+j)
           break
         }
         dir.set(r[0]-l[0],r[1]-l[1],r[2]-l[2]).normalize()
         if(!i)a.set(0,0,1).cross(dir).normalize()
         else a.addScaledVector(dir,-a.dot(dir)).normalize()
         b.copy(a).cross(dir)
         for(let j=0;j<=n;j++){
           const t=TAU*(j%n)/n+phase,u=sin(t),v=cos(t)
           const d=gauge[i]*(1+.091*sin(3*t+.66*i)+.047*cos(5*t-i))
           const L=(.817+.203*i/last+.139*sin(2*t+2.2*i))*(i?.99:.762)
           const id=vertex(p[0]+d*(u*a.x+v*b.x),p[1]+d*(u*a.y+v*b.y),
             p[2]+d*(u*a.z+v*b.z),.014+.47*j/n,.513+.474*i/last,L,L,L)
           if(i&&j)I.push(id-n-2,id-1,id-n-1,id-1,id,id-n-1)
         }
       }
     }
     // Keep the branch tips, not only the last leaf panels, out of the
     // walking envelope. Otherwise a shoot past a parapet can end in air.
     let rootSide=1
     function clearTip(p){
       const [x,y,z]=p
       if(abs(x-X)>28||abs(z-Z)>29)return p
       const [u,v]=project(x,z),h=y-pond
       const outward=abs(v)<21.63&&h<9.94?max(1.34,min(5.96,5.08-(h-6.21)*.821)):0
       const shoulder=abs(v)<6.84&&h<10.08?max(0,min(9.69,9.3-(h-6.1)*1.486)):0
       const edge=max(outward,shoulder)
       if(edge===0||u*rootSide>=edge)return p
       const [a,b]=station(rootSide*edge,v)
       return [a,max(y,pond+4.611),b]
     }
     // Give a bunch of leaves a saddle, bending into the prevailing
     // wind. Willow sprays hang from the first vertex row. Stouter
     // branches pass through the middle row of a broadleaf cluster.
     function spray([x,y,z],a,w,h,id,tilt,tone,low=false){
       const trailing=id===1
       if(!low&&abs(x-X)<24&&abs(z-Z)<24){
         const [u,v]=project(x,z)
         if(abs(u)<3.2+w*.59&&abs(v)<20.5||abs(v)<6.72+w*.388&&abs(u)<14){
           const trim=abs(v)<7.12?7.571:max(5.426,span(0,v)-pond+2.68)
           h=min(h,(y-pond-trim)*(trailing?1:1.9))
           if(h<.366)return
         }
       }
       const U=(id%2)*.5,V=id>1?0:.5
       const dx=w*sin(a)*.5,dz=w*cos(a)*.5
       const tx=tilt*cos(a),tz=-tilt*sin(a)
       const count=lod?1:2
       const orange=.89+.161*cos(x*.187+z*.091+a)
       const wax=.96+.084*sin(z*.324+x*.239)
       const m=trailing?.076:.093
       const fold=!lod&&abs(x-X)<26&&abs(z-Z)<29
       const roll=sin(3.271*a-.43*x+.13*z)*.16
       for(let k=0;k<=count;k++){
          const t=k/count,along=t-(trailing?0:.5)
          const curve=trailing?along*(1.38-.38*along):along*(.73-1.36*along*cos(a+.33))
          const size=trailing?.967+.068*sin(t*PI)-.078*t:lod?.96:.79+.348*sin(t*PI)
          const X=x+curve*tx,Y=y-along*h,Z=z+curve*tz
          const l=tone*(1.016-.385*t)
          const u=l*orange,v=l*wax,dy=h*m*sin(a)
          if(fold){
            // Crease the blade around the attachment line. At the
            // branch joint the centre of the fan stays pinned exactly.
            const F=cos(a)*w*roll,G=-sin(a)*w*roll
            const rise=h*(trailing?.012:.076)
            const x0=X-F,z0=Z-G
            const i=vertex(x0-dx*size,Y-dy-rise,z0-dz*size,U+.006,V+.494-.488*t,u*.858,l*.88,v*.89)
            vertex(X,Y,Z,U+.25,V+.494-.488*t,u*1.038,l*1.047,v*1.059)
            vertex(x0+dx*size,Y+dy-rise,z0+dz*size,U+.494,V+.494-.488*t,u,l,v)
            if(k){
              I.push(i-3,i-2,i,i,i-2,i+1)
              I.push(i-2,i-1,i+1,i+1,i-1,i+2)
            }
            continue
          }
          const i=vertex(X-dx*size,Y-dy,Z-dz*size,U+.006,V+.494-.488*t,u,l,v)
          vertex(X+dx*size,Y+dy,Z+dz*size,U+.494,V+.494-.488*t,u,l,v)
          if(k)I.push(i-2,i-1,i,i,i-1,i+1)
       }
     }
     function cypress(x,y,z,h,a){
       // One rising leader carries radiating limbs all the way up to
       // the last growth. The lowest taper is fluted at the waterline.
       const first=[x,y,z],foot=[x+.07,y+.89,z-.095]
       const crown=[x+.68*sin(a),y+h,z+.83*cos(a)]
       stem(first,foot,h*.048,h*.021,lod?5:9)
       stem(foot,crown,h*.022,h*.003,lod?5:7)
       if(!lod)for(let j=0;j<6;j++){
         const u=a+j*1.047
         stem([x+.86*sin(u),y-.074,z+.83*cos(u)],[x,y+1.91,z],.231,.094,4)
       }
       const count=lod?17:34
       for(let i=0;i<count;i++){
         const t=.219+i*.78/count,u=i*2.41+a
         const dist=h*((1-t)**.61*.28+.023)*(.84+.361*r())
         const start=foot.map((v,j)=>v+t*(crown[j]-v))
         const end=clearTip([start[0]+dist*sin(u),start[1]+h*.059,start[2]+dist*cos(u)])
         stem(start,end,.108*(1-t),.012,3)
         const n=lod?1:3
         for(let j=0;j<n;j++){
            const q=lod?.75:.39+j*.281
            const p=start.map((v,l)=>v+q*(end[l]-v))
            spray(p,u+1.41+j*.96,dist*.62+1.65,h*.104+.28,3,dist*.37,1.185-.262*t)
            if(!lod)spray(p,u-.87+j*1.17,dist*.71+.41,h*.116,2,-1.18,1.09)
         }
       }
     }
     if(!lod){
       // Outer twigs sweep down in front of the shore rocks, growing
       // out of the same hedge sites as the main clumps in understorey.
       const bank=rand(36119)
       let n=0
       for(const {u,v,x,z,w,h,y,side}of inlet()){
          if(n++%4===0)yield
          const foot=[x,y,z]
          const point=(du,dv,t)=>{
             const [X,Z]=station(u+du,v+dv*side)
             return [X,t,Z]
          }
          const axis=point(0,.081,y+.61*h)
          stem(foot,axis,.066,.032,4)
          for(let j=0;j<3;j++){
             const d=(j-1)*.489+.237*bank()-.081
             const mid=point(.393*w*d,-.317,y+(.29+.464*bank())*h)
             const tip=point(.535*w*d,-.373-.504*bank(),pond+.185+bank()*.442)
             stem(axis,mid,.026,.014,3)
             stem(mid,tip,.014,.004,3)
             const size=.616+.572*bank()
             const a=bank()*TAU,id=j===1?3:2
             const tone=.686+.34*bank()
             spray(mid,a,size*1.774,size*1.251,id,.487,tone,true)
             spray(tip,a+1.86,size,size*.879,2,.751,tone*.875,true)
             if(j!==2){
               const fork=tip.map((p,l)=>(p+mid[l])*.5)
               spray(fork,a-.962,size*1.267,size*1.341,id,.614,tone,true)
             }
          }
       }
     }
     for(let [x,z,h,kind] of banks){
       if(!lod)yield
       const y=base(x,z)-.23,a=r()*TAU
       rootSide=project(x,z)[0]<0?-1:1
       if(kind===2){cypress(x,y,z,h,a);continue}
       const trailing=kind===1
       const split=[x+sin(a)*h*.044,y+h*(trailing?.173:.269),z+cos(a)*h*.044]
       let leader
       if(!trailing){
         const foot=[x,y-.2,z],axis=[x+.13*sin(a),y+.92,z+.13*cos(a)]
         const tip=[x+h*.061*sin(a+.61),y+h*.537,z+h*.058*cos(a+.59)]
         const neck=[split[0]+h*.011*cos(a),y+h*.376,split[2]-h*.012*sin(a)]
         leader=[foot,axis,split,neck,tip]
         if(lod)wood([foot,split,tip],[h*.035,h*.022,h*.006],3,a)
         else wood(leader,[h*.0365,h*.0275,h*.0223,h*.017,h*.0054],6,a)
       }else{
         stem([x,y,z],split,h*.031,h*.021,lod?5:8)
         if(!lod)stem([x,y-.2,z],[x+.13*sin(a),y+.92,z+.13*cos(a)],h*.042,h*.028,7)
       }
       // An established willow at the northwest abutment leans toward
       // open water. The fork grows from the surveyed trunk. All fine
       // shoots begin on the bough and end above the underpass sightline.
       if(x===-181&&z===-291.9){
         const lean=rand(65711)
         const limb=(u,v,h)=>{
           const [a,b]=station(u,v);return [a,y+h,b]
         }
         const crown=[split,limb(-10.42,-7.21,5.47),limb(-10.58,-5.24,7.343),
            limb(-10.72,-3.344,8.614),limb(-11.08,-1.053,9.211),limb(-10.98,1.242,9.161),limb(-11.29,3.144,8.631)]
         for(let j=1;j<crown.length;j++){
           const p=crown[j]
           stem(crown[j-1],p,.182-.023*j,.16-.023*j,lod?4:6)
           if(j<2)continue
           for(let d of sides){
             const start=limb(-10.48+1.5*d,2.07*j-9.57,8.12+lean()*1.96)
             stem(p,start,.079,.021,4)
             for(let i=0;i<(lod?2:5);i++){
               const phi=2.41*i+.51*j,distance=.77+lean()*1.2
               const tip=[start[0]+sin(phi)*distance,start[1]+.773+lean()*1.046,start[2]+cos(phi)*distance]
               if(!lod)stem(start,tip,.027,.008,3)
               const size=lod?3.882:2.362+.852*lean()
               spray(tip,phi+.94,size,2.17+lean(),2,.693,.918+lean()*.33)
               if(!lod)spray(tip,phi-.52,size*.812,2.38+lean()*1.823,1,-.628,.867+.228*lean())
             }
           }
         }
       }
       const count=lod?5:8
       for(let j=0;j<count;j++){
         const u=j*2.39996+a,q=.609+.372*r()
         const l=h*(.138+r()*.223+.035*sin(a))
         const t=clearTip([x+sin(u)*l,y+h*q,z+cos(u)*l])
         // Stagger the forks over the lower trunk. Leave all terminal
         // coordinates and leaf spray seeds unchanged. The two principal
         // limbs grow from lower down and have the heavier collars.
         let root=split
         if(leader){
           const t=j===count-1?2:.08+1.63*((3*j)%7)/7+.135*sin(1.76*j+a)
           const i=t<0?1:t<1?2:3,s=t-i+2
           root=leader[i].map((v,k)=>v+s*(leader[i+1][k]-v))
         }
         if(!lod){
           const joint=clearTip([split[0]+.49*l*sin(u+.21),y+h*.535,split[2]+.47*l*cos(u+.21)])
           if(leader){
             const f=.032*sin(2.341*j+a),g=.016*cos(a+1.84*j)
             const heel=root.map((v,i)=>v+(joint[i]-v)*(i===1?.609:.377))
             heel[0]+=h*(f*cos(u)+g*sin(u));heel[2]+=h*(g*cos(u)-f*sin(u))
             const gauge=(.0159-.0056*(root[1]-split[1])/(h*.269))*(1+.13*cos(2.61*j))
             wood([root,heel,joint,t],[h*gauge,h*gauge*.818,h*.0079,h*.00183],3,u)
           }else{
             stem(split,joint,.014*h,.0079*h,5)
             stem(joint,t,.0081*h,.0018*h,4)
           }
           for(let f=0;f<3;f++){
             const A=u+f*2.094
             const p=clearTip([t[0]+sin(A)*h*.153,t[1]+(r()-.51)*h*.259,t[2]+cos(A)*h*.136])
             stem(t,p,h*.0045,h*.001,3)
             const sun=.823+.26*r()+.13*cos(A)
             spray(p,A+.61,.341*h,h*(.214+.149*r()),trailing?1:2,.174*h,sun)
             spray(p,A+1.71,.339*h,h*(trailing?.367:.246),trailing?1:3,-.115*h,sun)
           }
           // Low side sprays break up the bare pole below each crown.
           if(j%2){
             const q=clearTip([joint[0]+sin(u)*h*.147,joint[1]+r()*.47,joint[2]+cos(u)*h*.153])
             stem(joint,q,.074,.018,3)
             spray(q,u+1.39,.232*h,.221*h,2,-.087*h,.71)
             spray(q,u,.249*h,h*(trailing?.309:.204),trailing?1:3,.164*h,.767)
           }
         }else stem(root,t,.016*h,.005*h,3)
         for(let f=0;f<(lod?2:4);f++){
           const phi=u+f*1.39
           const w=lod?.49:.381,d=lod?.405:.257
           spray(t,phi,w*h,h*(d+.112*r()),trailing&&f===1?1:f%2===0?2:3,(r()-.5)*h*.49,.785+r()*.409)
         }
       }
     }
     if(lod)return
     // Broad shrubs grow in drifts along the outside of the survey rim.
     // Leave breaks between them for rock shelves and the public paths.
     for(let j=0;j<shore.length;j++){
       if(!(j%27))yield
       const [x,z]=shore[j],[x2,z2]=shore[(j+1)%shore.length],d=hypot(x-x2,z-z2)
       const nx=(z2-z)/d,nz=-(x2-x)/d
       for(let t=0;t<d;t+=.81+r()*1.48){
         const xc=x+(x2-x)*t/d,zc=z+(z2-z)*t/d
         const wave=.416+.273*sin(.31*xc+.448*zc)+.247*cos(.72*xc-.203*zc)
         const raised=zc<-281||xc<-181
         if(wave<.091||r()<.171&&!raised)continue
         const push=.502+.507*r()+.729*wave
         const X0=xc+nx*push,Z0=zc+nz*push
         let h=(.841+2.32*wave+r()*.666)*(raised?1.16:.707)
         if(X0> -150&&Z0> -271&&Z0< -239)h*=.377
         const w=h*(1.08+r()*.662)
         if(nearest(X0,Z0)<(1.695+w*.582)**2||hypot(X0-X,Z0-Z)<8.45)continue
         const root=base(X0,Z0)-.236
         const n=k.eco?3:4
         for(let m=0;m<n;m++){
           const phi=2.394*m
           const u=X0+sin(phi)*w*.185,v=Z0+cos(phi)*w*.183
           const height=(.697+.496*r())*h
           spray([u,root+height*.443,v],phi,w*.916,height,m%2?2:3,r()*1.512-.784,.78+.461*r())
         }
       }
     }
   })
 }
 // Path-side furnishings. Selected clear points on the survey offset
 // curves let views into the Pond remain open between clusters of seats.
 const hardware=[
   [[4,-1],[12,-1,.232,1],[16,-1],[20,-1],[24,1],[28,1,.237,2],[32,-1],[36,-1],[40,-1],[44,-1,.26]],
   [[4,1,.251],[8,-1],[12,-1],[24,1],[28,1],[32,1],[36,1,.231],[40,-1],[44,-1],[52,1,.668]],
   [[4,1],[8,1],[12,1],[16,1],[24,1]]
 ]
 // The shared park loop pools both fixture types with the Great Lawn.
 // Back the wider settees away from the path until every foot sits on
 // turf. Their supports follow the relief independently of the boards.
 const loop={chairs:[],posts:[],base:-.173},ironwork=new Map()
 function fitPromenade(b){
   if(loop.chairs.length)return
   const c=cos(b.ry),s=sin(b.ry)
   for(const [j,items]of hardware.entries()){
     const path=[east,west,south][j]
     for(const [i,t,d=0,people=0]of items){
       const [x,z]=path[i],[a,h]=path[i-1],[A,H]=path[i+1]
       const yaw=atan2(A-a,H-h)-t*PI*.5,C=cos(yaw),S=sin(yaw)
       const u=x-S*(2.64+d),v=z-C*(2.64+d)
       if(nearest(u,v)<4.31)continue
       const X=b.x+c*(u-bx)+s*(v-bz),Z=b.z-s*(u-bx)+c*(v-bz)
       const lamp=i%8===0||j===0&&i===44,w=1.98
       if(lamp)loop.posts.push([X,Z,loop.base])
       else loop.chairs.push({x:X,z:Z,c:cos(yaw+b.ry),s:sin(yaw+b.ry),w,
         seed:107+j*276+i,base:loop.base,people})
       const fitting={u,v,C,S,lamp,w},r=lamp?.24:1.19
       for(let a=floor((u-r)/16);a<=floor((u+r)/16);a++)
       for(let h=floor((v-r)/16);h<=floor((v+r)/16);h++){
         const id=a*1000+h
         if(!ironwork.has(id))ironwork.set(id,[])
         ironwork.get(id).push(fitting)
       }
     }
   }
 }
 function block(a,b){
   const x=a+bx,z=b+bz,items=ironwork.get(cell(x,z))
   if(!items)return false
   for(const {u,v,C,S,lamp,w}of items){
     const dx=x-u,dz=z-v
     if(lamp?dx*dx+dz*dz<.224**2:
        abs(dx*C-dz*S)<w*.5+.06&&abs(dx*S+dz*C+.048)<.367)return true
   }
   return false
 }
 // Three measured pockets of earth between the schist lip and the
 // path. Clumps skip the ledge behind them and the jog by the bend.
 const bankBorder=[
   [-143.04,-270.117,1.978],[-142.55,-269,1.873],[-141.74,-267.29,1.543],
   [-140.81,-265.56,1.407],[-140.299,-264.04,1.28],
   [-140.181,-260.15,1.162],[-140.158,-258.13,1.209],[-140.266,-256.236,.985],
   [-140.528,-254.47,.936],[-140.702,-253.55,.79],[-141.127,-252.21,.686],
   [-141.387,-251.06,.528],[-141.446,-250.04,.489],[-141.611,-249.14,.698],
   [-141.739,-247.97,1.09]
 ]
 function borderSeed(){
    const r=rand(934532),out=[]
    for(let j=1;j<bankBorder.length;j++){
       const [x0,z0,w0]=bankBorder[j-1],[x1,z1,w1]=bankBorder[j]
       if(z1-z0>2.67)continue
       const n=max(2,Math.round((z1-z0)*(w0+w1)*1.93))
       for(let i=0;i<n;i++){
          const t=(i+r())/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,w=w0+(w1-w0)*t
          const scale=.69+.311*r(),width=min(w,.83)*scale
          const h=.366+.432*r()+.111*cos(z*2.12)
          const u=x+(r()-.5)*(w-width*.82)
          const y=base(u,z)-.206
          const flower=j>4&&i%3!==1
          out.push({u,y,z,w:width,h,flower})
       }
    }
    return out
 }
 function coneflowers(k){
   if(k.eco||!k.pigments)return
   const r=rand(87910),{T}=k,seed=borderSeed()
   const c=(hex,scale=1)=>new T.Color(hex).multiplyScalar(scale).toArray()
   const stem=c(0x708036),leaf=c(0x82964a),base=c(0x4a5f32)
   surface(k,k.pigments,function* bloom(pt,q,I){
     const v=(p,col)=>pt(p,0,0,col)
     for(let i=0;i<seed.length;i++){
       const {u:x,y,z,w,h,flower}=seed[i]
       if(!flower)continue
       if(i%4===0)yield
       const kind=z< -255.73?0:r()<.23?2:1
       const paint=kind===0?0xffc436:kind===1?0xe884ab:0xffeaec
       const inner=c(kind===0?0x4c3013:0x933c13)
       const tip=c(kind===0?0x9d6016:0xef9223)
       const tint=c(paint,1.14),half=c(paint,.79)
       for(let j=0;j<4;j++){
         const a=r()*TAU,l=h*(.872+.397*r()),dx=.326*w*sin(a),dz=.326*w*cos(a)
         const end=[x+dx,y+l,z+dz]
         const sz=.037+.033*r(),root=[x,y,z]
         for(let f=0;f<=3;f++){
            const X=.0037*sin(f*TAU/3),Z=.0037*cos(f*TAU/3)
            let n=v([x+X,y,z+Z],base)
            v([end[0]+X,end[1],end[2]+Z],stem)
            if(f)I.push(n-2,n,n-1,n-1,n,n+1)
         }
         for(let f=0;f<3;f++){
            const q=.29+.178*f,ori=a+f*2.41,dist=.08+.063*r()
            const p=root.map((v,i)=>v+q*(end[i]-v))
            const u=sin(ori),d=cos(ori)
            const edge=(s,t,h)=>[p[0]+u*s+d*t,p[1]+h,p[2]+d*s-u*t]
            const n=v(p,base)
            v(edge(.58*dist,.019,.042),stem)
            v(edge(dist,.005,.068),leaf)
            v(edge(.59*dist,-.021,.047),stem)
            I.push(n,n+2,n+1,n,n+3,n+2)
         }
         const tiltX=.44*sin(a+.679),tiltZ=.46*cos(a),stagger=(r()-.5)*.511
         const ring=(theta,d,h)=>[end[0]+sz*d*sin(theta),
           end[1]+sz*(h+d*(tiltX*sin(theta)+tiltZ*cos(theta))),end[2]+sz*d*cos(theta)]
         const n=v(ring(0,0,.286),tip),N=10
         for(let f=0;f<N;f++){
            const phi=a+f*TAU/N
            v(ring(phi,.316,.016),inner)
            if(f)I.push(n,n+f,n+f+1)
         }
         I.push(n,n+N,n+1)
         for(let f=0;f<N;f++){
            const phi=a+(f+.5)*TAU/N
            const m=v(ring(phi,.229,.003),half)
            v(ring(phi-.23,.707,-.097),tint)
            v(ring(phi,1.+r()*.22,-.363+stagger),tint)
            v(ring(phi+.224,.687,-.088),half)
            I.push(m,m+1,m+2,m,m+2,m+3)
         }
       }
     }
   })
 }
 function understorey(k){
   // Gaps on the wooded bank uphill of the Pond. These are patches
   // of mapped parkland, beyond the LakeGardens shoreline treatment.
   // Planting outlines and species are interpretive.
   if(!window.CityBotanical)return
   const garden=window.CityBotanical(k,{name:'Pond bank',seed:28159,fine:false})
   const R=rand(82574)
   const groups=[[-114,-268,4],[-105,-260,6],[-111,-254,4],[-103,-246,7],
       [-94,-240,4],[-103,-235,6],[-99,-229,5],[-108,-221,5],[-93,-213,5],[-88,-223,6],
       [-109,-271,3],[-107,-265,3],[-105,-251,3],[-92,-190,2]]
   for(const [x,z,d] of groups){
     const a=R()*TAU,spread=.538+R()*.194
     for(let i=0;i<d*2+1;i++){
       const dx=cos(a)*(i-d)*1.057+R()*2.4-1.2,dz=sin(a)*(i-d)*.676+R()*2.4-1.2
       const u=x+dx,v=z+dz,w=1.34+R()*1.61
       if(nearest(u,v)<(2.22+w*.75)**2)continue
       const h=w*(spread+.319*R())*(1.-.34*abs(i/d-1))
       garden.add('laurel',u,base(u,v)-.217,v,w,h,0xe8d2b4)
     }
   }
   // The small hook of land behind the arch and the opposite shore
   // form two shallow overlapping bands when seen from the Pond.
   for(const [u,v]of [[-42.26,-8.601],[-44.822,-4.319],[-45.613,-2.74],
     [-47.732,-1.115],[-53.413,.173],[-56.046,-1.488],[-58.81,-2.463],
     [-44.311,7.59],[-49.611,6.927],[-50.93,6.462],[-55.611,5.933]]){
      const [x,z]=station(u,v)
      if(nearest(x,z)>19.41)garden.add('laurel',x,base(x,z)-.18,z,3.118+R(),2.184+R()*1.273,0xe7cdab,{yaw:R()*TAU})
   }
   for(const {x,y,z,w,h}of inlet()){
      garden.add('laurel',x,y,z,w,h,0xd8cfab,{aspect:.814+.273*R(),yaw:TAU*R()})
   }
   for(let {u,y,z,w,h,flower} of borderSeed()){
     garden.add(flower?'perennial':'grass',u,y,z,w,h*(flower?.734:1.053),
       flower?(z< -255.73?0xf5a337:0xf5b0d1):0xeecf86)
   }
   garden.flush()
 }
 function* furnishings(k){
   const {rod}=k
   for(const {x,z,c,s,base,people}of loop.chairs){
     if(!people)continue
     const seats=k.parent.userData.diners??=[]
     const y=k.height(x,z)+base,yaw=atan2(s,c)
     if(people===1)seats.push([x,z,yaw,y,.5075])
     else for(let side of sides){
       const d=side*.379
       seats.push([x+c*d,z-s*d,yaw,y,.5075,false,-side*.46,true])
     }
   }
   let count=0
   // Split post-and-rail runs set back along the wooded side of Hallett.
   for(let [path,first,last,s] of [[west,3,14,1],[south,19,29,-1]]){
     let prev=null
     for(let i=first;i<last;i++){
       const [x,z]=path[i],[u,v]=path[i+1],n=Math.ceil(hypot(x-u,z-v)/2.37)
       const a=atan2(u-x,v-z)
       for(let j=0;j<n;j++){
         const X=x+(u-x)*j/n+s*3.46*cos(a),Z=z+(v-z)*j/n-s*3.46*sin(a),Y=base(X,Z)
         if(nearest(X,Z)<4.62){prev=null;continue}
         if(count++%22===21)yield
         rod(X,Y-.26,Z,X+.036,Y+.86,Z,.061,0x514536,5)
         if(prev)for(let y of [.234,.67])rod(prev[0],prev[1]+y,prev[2],X,Y+y,Z,.044,0x645441,5)
         prev=[X,Y,Z]
       }
     }
   }
 }
 function build(k,b,lod=0){
   init(k,b)
   if(lod>=2){
     // Just the bridge arc and stone flanks at map scale. No textures.
     const m=k.shared.gapFar||=new k.T.MeshLambertMaterial({side:k.T.DoubleSide,vertexColors:true,color:0x857e6c})
     return k.group(b.x,0,b.z,b.ry,()=>k.group(X-bx,pond,Z-bz,A,()=>surface(k,m,(pt,q)=>{
       const edge=(u,v)=>[u,span(u,v)-pond+(abs(v)<=L?.76:0),v]
       const inner=(u,v)=>[u,abs(v)<=D?vault(v):-.36,v]
       const w=half+.34
       for(let i=0;i<32;i++){
         const v=end*(i/16-1),e=end*((i+1)/16-1)
         q(edge(-w,v),edge(-w,e),edge(w,e),edge(w,v),1,1,1.19)
         for(let u of [-w,w])q(edge(u,v),edge(u,e),inner(u,e),inner(u,v),1,1,.78)
         if(v<D&&e>-D)q(inner(-w,v),inner(-w,e),inner(w,e),inner(w,v),1,1,.51)
       }
     })))
   }
   if(!k.shared.gapstowStone)schedule(k,'mineral',stone(k),m=>{k.shared.gapstowStone=m})
   k.group(b.x,0,b.z,b.ry,()=>k.group(-bx,0,-bz,0,()=>{
     phases(k,function bridgeDeck(){bridge(k,lod,k.shared.gapstowStone,b)},
       function railings(){if(!lod)shoulders(k)},
       function paths(){routesMesh(k,b,k.shared.gapstowStone)},
       function shelf(){if(!k.shared.gapstowShelf)schedule(k,'shoreDistance',shelfMask(k.T),m=>{k.shared.gapstowShelf=m})},
       function water(){schedule(k,'pondReflection',lake(k,b))},
       function ledges(){rocks(k,lod,k.shared.gapstowStone)},
       function ivyAtlas(){if(!k.shared.gapstowIvy)schedule(k,'vines',ivyMaterial(k))},
       function ivy(){planting(k,lod)},
       function shoots(){tracery(k,lod)},
       function willowAtlas(){if(!k.shared.gapstowWillow)schedule(k,'willow',willow(k),m=>{k.shared.gapstowWillow=m})},
       function woodland(){grove(k,lod)},
       function lamps(){if(!lod)schedule(k,'lampFittings',furnishings(k))},
       function flowers(){if(!lod)coneflowers(k)},
       function sedgeBeds(){if(!lod)marsh(k)},
       function bushes(){if(!lod)understorey(k)})
   }))
 }
 window.Landmarks||={}
 // Visitors looking across the Pond. Set each pair of feet on the
 // actual triangulated camber after the terrain hook has been installed.
 const onBridge=[
    [1.589,-9.936,1.22,'phone'],[1.653,-9.131,.585,'view'],
    [1.623,-8.014,.692,'coffee'],[1.681,-7.183,1.127,'view'],
    [1.574,-3.228,.853,'phone'],[1.652,.749,.959,'view'],
    [1.691,1.625,1.292,'photo',-.124,1.624],[1.582,7.621,1.411,'coffee'],
    [-1.68,-5.639,-1.907,'view'],[-1.557,4.121,-2.16,'phone'],
    [-1.638,4.98,-2.039,'view']
 ]
 window.Landmarks.gapstow={
   get exteriorGuests(){
      return onBridge.map(([u,v,yaw,role,shot,height])=>{
         const [x,z]=local(...station(u,v))
         return {x,z,y:deckFoot(u,v),yaw,role,shot,height,camber:true}
      })
   },
   phased:true,phaseMid:true,phaseFar:true,bins:[],lon:-73.97332108796255,lat:40.767302554313396,north:29,w:388,depth:574,h:31,absoluteY:true,init,walls,walk,block,loop,routes,aisles,build,ivyMaterial}
})()
