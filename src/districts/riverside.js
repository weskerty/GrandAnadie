// Riverside Park · West 89th through the West 91st Street pedestrian passage.
// City survey, NYC Parks measured drawings and assumptions in research/riverside.md.
;(()=>{
 const {sin,cos,PI,min,max,abs,hypot,floor,ceil,atan2}=Math,TAU=2*PI
 const rng=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const sx=[-1,1],lon=-73.97892223417952,lat=40.792096539525716
 const cx=-2559.58161457,cz=-7518.56403595,c=.99803208,s=.06270540
 const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
 const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
 const es=26.088,upper=24.54,lower=23.32,view=19.67
 const banks=[[-268,-140],[-220,-139.5],[-180,-139],[-120,-138.25],[-100,-138.25],[-40,-137.5],[0,-138],[32,-138.65],[67,-138.02],[104,-137.13],[145,-136.19],[190,-135.43],[240,-134.25]]
 const shore=z=>{
   const i=max(1,banks.findIndex(a=>a[0]>=z)),[a,b]=banks[i-1],[d,e]=banks[i]
   return b+(e-b)*(z-a)/(d-a)
 }
 // The parkway remains on top. Cut out only the two approach slots
 // through the survey terrain, under the retaining-wall copings.
 const conduit=[[-75.3,-189.4,9.79],[-71.6,-203.1,8.15],[-65.1,-220.4,5.71],[-63.15,-230.7,4.1],[-63.62,-236.44,3.44],[-65.85,-240.55,3.022],[-68.69,-243.18,2.71],[-110.44,-251.24,1.34],[-114.13,-248.91,1.796],[-117.46,-241.62,2.6],[-126.92,-230.02,3.43],[-133.3,-215.43,3.774]]
 const portal=(i)=>i===6
 window.RiversideOpening=ref=>{
   const chunks=[]
   for(let i=0;i<conduit.length-1;i++){
     if(portal(i))continue
     const [a,b]=world(...conduit[i]),[x,z]=world(...conduit[i+1])
     let u=x-a,v=z-b
     chunks.push(`{vec2 vv=vec2(${u.toFixed(5)},${v.toFixed(5)}),p=cp-vec2(${a.toFixed(4)},${b.toFixed(4)});
       vec2 off=p-vv*clamp(dot(p,vv)/dot(vv,vv),0.,1.);
       if(dot(off,off)<5.67${i===5?'&&dot(vv,p-vv)<.45':i===7?'&&dot(vv,p)>-.45':''})discard;}`)
   }
   return `{vec2 cp=(${ref});if(abs(cp.x+2674.)<43.&&abs(cp.y+7731.)<42.){${chunks.join('\n')}}}`
 }
 // The municipal path footprint spans both traffic lanes in plan view.
 // On the upper deck the same patch carries asphalt, not sidewalk flags.
 window.RiversidePaving=(point,kind)=>`{
    vec2 q=mat2(.99803208,.06270540,-.06270540,.99803208)*(${point}+vec2(2559.58161,7518.56404));
    if(q.x>-106.4&&q.x< -73.2&&abs(q.y+242.5-(q.x+89.)*.22)<6.28&&
        (${kind}==1.||${kind}==4.||${kind}==5.||${kind}==11.))${kind}=0.;
 }`
 const stairways=[
   [0,19,0,15.23,12.6,upper,es,10],
   [0,32.62,0,29.48,14.72,lower,upper,8],
   [0,45.66,0,43.14,13.82,21.97,lower,8],
   [13.42,23.87,9.85,23.87,9.47,23.14,upper,9],
   [0,-15.22,0,-19.4,5.22,es,23.95,13],
   [0,-20.4,0,-24.81,5.22,23.95,21.88,13],
   [0,-25.73,0,-30.87,5.22,21.88,view,14],
   [-7.26,-35.61,-20.39,-35.61,4.07,view,16.87,18],
 ]
 const upperTrail=[[-24,-78],[-22.69,-60],[-21.96,-42],[-21.8,-35.62],[-21.14,-10],[-20.89,17],[-21.09,29],[-23.97,56],[-24.57,72],[-22.48,94],[-17.33,120]]
 const traverse=[[-24,-78],[-27.41,-80.86],[-33.2,-81.42],[-47.5,-81.59],[-61.3,-81.58]]
 const promenade=[[-73.1,150],[-74.59,108],[-74.66,68],[-74.1,25],[-72.45,-1],[-70.4,-28],[-68.19,-47],[-64.95,-71],[-61.3,-81.58],[-58.42,-106],[-54.1,-130],[-52.7,-142],[-54.25,-152],[-60.22,-161.17],[-69.89,-170.03],[-74.92,-178.7],[-75.3,-189.4]]
 const mall=[[-58.2,152],[-60.25,121],[-61.18,85],[-61.02,44],[-60.22,25],[-58.77,1],[-56.23,-25],[-53.53,-50],[-50.22,-71],[-45.58,-87],[-42.58,-110],[-40.32,-132],[-40.54,-139]]
 const riverside=[[-133.3,-215.43],[-136.48,-207]]
 for(let z=-197;z<198;z+=6)riverside.push([shore(z)+1.16,z])
 const embankment=j=>j>=19&&j<=65&&j!==35&&j!==52
 const upperApproach=[[26.22,23.87],[20.05,23.87],[13.42,23.87]]
 const westArc=[]
 for(let i=0;i<=30;i++){
   const a=(i/30-.5)*PI
   westArc.push([-12.98-7.91*cos(a),24.07+7.91*sin(a),upper-5.64*min(1,cos(a)/.879)])
 }
 // The two curved stairs meet at the western foot of the flagstaff.
 const aisles=[upperTrail.slice(0,6),promenade,mall,riverside,[...conduit.map(([x,z])=>[x,z])]]
 const routes=[
   [[22.71,23.87],[10,23.87],[1,23.87],[1,12],[5.5,10],[10,4],[10,-3],[7,-9],[1,-12],[1,-35.61],[-21.82,-35.61],[-22.69,-60],...traverse,...promenade.slice(9),...conduit.slice(1).map(([x,z])=>[x,z]),...riverside.slice(1)],
   [[0,51],[0,33],[0,24],[0,12],[-7,8],[-10.5,2],[-10.5,-4],[-6,-10],[0,-12],[0,-39]],
   [[-11.9,21],[-11.9,16.16],...westArc,[-11.9,31.98],[-11.9,26.9]],
   upperTrail,promenade,mall,
 ]
 aisles.push(routes[0].slice(0,12),[[3.11,41],[3.11,31.44],[3.11,19.54],[3.11,12.8],[-5.34,11.2],[-10.22,5.17],[-11.87,.6]])
 const linear=(a,b,t)=>a+(b-a)*t
 const clamp=x=>min(1,max(0,x))
 function line(u,v){
   const x=v[0]-u[0],z=v[1]-u[1],d=hypot(x,z)
   return {x:u[0],z:u[1],a:x/d,b:z/d,d}
 }
 const uv=(t,x,z)=>[(x-t.x)*t.a+(z-t.z)*t.b,(x-t.x)*t.b-(z-t.z)*t.a]
 const at=(t,d,w,h)=>[t.x+d*t.a+w*t.b,h,t.z+d*t.b-w*t.a]
 const stair=stairways.map(([x,z,u,v,w,y,h,n])=>({...line([x,z],[u,v]),w,y,h,n}))
 const overlookReturn=stair.at(-1)
 const grid=new Map(),index=(x,z)=>floor(x/12)*100+floor(z/12)
 function strip(path,w,kind){
   for(let i=0;i<path.length-1;i++){
     const p=path[i],q=path[i+1],t={...line(p,q),w,i,kind,y:p[2],h:q[2]}
     for(let x=min(p[0],q[0])-8;x<=max(p[0],q[0])+20;x+=12)
       for(let z=min(p[1],q[1])-8;z<=max(p[1],q[1])+20;z+=12){
         let id=index(x,z)
         if(!grid.has(id))grid.set(id,[])
         grid.get(id).push(t)
       }
   }
 }
 strip(conduit,2.29,1);strip(riverside,2.04,2);strip(westArc,1.52,3)
 for(let p of [upperTrail,traverse,promenade,mall,upperApproach])strip(p,1.66,4)
 function near(x,z){
   const list=grid.get(index(x,z))
   if(!list)return
   let best=Infinity,r
   for(let t of list){
     let [u,v]=uv(t,x,z),f=clamp(u/t.d),dist=hypot(v,u-f*t.d)
     if(dist<best){best=dist;r={t,f,dist}}
   }
   return r
 }
 let terrain=()=>0
 let shoreY
 const init=k=>{
   terrain=(x,z)=>k.height?.(...world(x,z))??0
   shoreY=riverside.map(p=>waterfront(...p))
 }
 const waterfront=(x,z)=>terrain(shore(z)+2.63,z)+.192+.584*clamp((-z-203)/12.43)
 const stairHeight=(t,u)=>linear(t.y,t.h,clamp(u/t.d))
 function walk(x,z,y=0){
   if(x< -148||x>42||z< -270||z>221)return null
   for(let t of stair){
     const [u,v]=uv(t,x,z)
     if(t===overlookReturn){
       // The upper trail drops northward across the bottom landing. Give
       // each step a share of the crossfall, matching the visible stone.
       if(u>=0&&u<=t.d+.006&&abs(v)<=t.w*.5)
         return linear(t.y,t.h+.087*v,min(t.n,1+floor(u*t.n/t.d))/t.n)
       continue
     }
     if(u>=-.22&&u<=t.d+.22&&abs(v)<=t.w*.5)return stairHeight(t,u)
   }
   if(hypot(x,z)<=15.39)return es
   if(abs(x)<2.57&&z< -14&&z> -30.9)return z> -20.37?23.95:21.88
   if(x>=-7.34&&x<=7.34&&z<=-30.77&&z>=-44.75)return view
   if(x>=-11.5&&x<=10.22&&z>=18.88&&z<=29.7)return upper
   if(hypot(x+12.1,z-24.07)<5.6)return upper
   if(x>=-12.98&&x< -8.7&&abs(z-24.07)<9.52)return upper
   if(abs(x)<=8.03&&z>=32.5&&z<=43.23)return lower
   if(abs(x)<6.9&&z>=45.6&&z<=49.6)return linear(21.97,terrain(x,z)+.047,clamp((z-45.66)/3.94))
   if(x>12.9&&x<26.22&&abs(z-23.87)<4.64)return linear(23.14,terrain(x,z)+.05,clamp((x-13.42)/12.8))
   const r=near(x,z)
   if(!r||r.dist>r.t.w)return null
   const {t,f}=r
   if(t.kind===1||t.kind===3){
     if(t.kind===1&&t.i===6&&y>5.61)return null
     return linear(t.y,t.h,f)
   }
   if(t.kind===2){
     // The slab cross sections stay horizontal, including through the
     // two short bends at the foot of the West 91st Street passage.
     const a=riverside[t.i],b=riverside[t.i+1]
     return linear(shoreY[t.i],shoreY[t.i+1],clamp((z-a[1])/(b[1]-a[1])))
   }
   return terrain(x,z)+.041
 }
 function block(x,z,y){
   if(x< -148||x>42||z< -270||z>221)return false
   const r=hypot(x,z)
   if(r<7.76)return true
   if(r>=14.87&&r<=15.57&&!(z>0&&abs(x)<6.32||z<0&&abs(x)<2.52))return true
   if(z<=-30.9&&z> -45&&abs(x)<7.5&&(z< -43.94||abs(x)>6.93&&(x>0||abs(z+35.61)>2)))return true
   if(hypot(x+12.12,z-24.1)<1.68)return true
   if(abs(abs(x)-6.1)<.988&&abs(z-52.7)<1.88)return true
   if(abs(abs(x)-9.53)<1.04&&(abs(z-18.83)<.835||abs(z-29.26)<.85))return true
   if(z< -179&&x< -55){
     const a=near(x,z)
     if(a?.t.kind===1&&a.dist>2.04&&a.dist<2.76&&!(a.t.i===6&&y>5.61))return true
   }
   if(x< -130&&z>=-207&&z<=194){
     const d=x-shore(z)
     if(abs(d+.71)<.26||embankment(3+floor((z+197)/6))&&abs(d-3.17)<.31)return true
   }
   return false
 }
 function masks(X,Z,wide=false){
   if(abs(X-cx)>179||abs(Z-cz)>269)return false
   const [x,z]=local(X,Z)
   if(x> -23&&x<22&&z>=-46&&z<=46)return true
   if(x> -40&&x<=-21&&z>=-43&&z<=39&&wide)return true
   const a=near(x,z)
   return a&&a.dist<a.t.w+(wide?1.26:.75)
 }
 const maskTree=(x,z)=>masks(x,z),maskFurniture=(x,z)=>masks(x,z,true)
 function sheet(k,m,fn){
   const {T}=k,p=[],c=[],u=[],ix=[]
   function pt(a,s,t,v=1){p.push(...a);u.push(s,t);c.push(v,v,v);return p.length/3-1}
   function quad(a,b,c,d,s=0,t=0,x=1,y=1,h=1,l=h){
     const i=pt(a,s,t,h);pt(b,x,t,h);pt(c,x,y,l);pt(d,s,y,l)
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   fn(quad,pt,ix)
   if(!ix.length)return
   const g=new T.BufferGeometry()
   for(let [name,arr,n] of [['position',p,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,m)
 }

 function materials(k){
   const {T}=k,r=rng(34991)
   function paint(id,color,size,w,h){
     const n=id===0?512:384
     const stone=document.createElement('canvas');stone.width=stone.height=n
     const g=stone.getContext('2d',{willReadFrequently:true}),W=n,H=n
     {
       g.fillStyle=color;g.fillRect(0,0,W,H)
       for(let i=0;i<297;i++){
         g.fillStyle=r()<.45?'#5448300c':'#f4ecd611';g.beginPath()
         g.ellipse(W*r(),H*r(),4+67*r(),2+34*r(),r()*PI,0,TAU);g.fill()
       }
       if(id===0||id===1||id===2){
         const q=W/w,t=H/h
         for(let j=0;j<h;j++){
           for(let i=-1;i<w;i++){
             const x=q*(i+(j%2)*.5),y=t*j
             const a=r()*.075
             g.fillStyle=r()<.49?'rgba(29,20,13,'+a+')':'rgba(233,229,204,'+a+')'
             g.fillRect(x,y,q,t)
             for(let u=0;u<24;u++){
               const sx=x+q*r(),sy=y+t*r()
               g.strokeStyle=r()<.71?'#332b220f':'#fff8ea14';g.lineWidth=.4+2*r()
               g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+q*.19,sy+3*r());g.stroke()
             }
             g.strokeStyle='#42393086';g.lineWidth=id===1?1.95:1.38;g.strokeRect(x,y,q,t)
             g.strokeStyle='#fff8e670';g.lineWidth=1.16;g.beginPath();g.moveTo(x+1,y+t-1);g.lineTo(x+1,y+1);g.lineTo(x+q-1,y+1);g.stroke()
           }
         }
       }
       if(id===0||id===2){
         for(let i=0;i<197;i++){
           const x=r()*W,y=H*r(),l=42+r()*205
           const col=g.createLinearGradient(x,y,x,y+l)
           col.addColorStop(0,'#362f2a00');col.addColorStop(.15,'#48453718');col.addColorStop(1,'#342d2900')
           g.fillStyle=col;g.fillRect(x,y,1+r()**3*16,l)
         }
       }
       if(id===3)for(let i=0;i<2100;i++){
         g.fillStyle=r()<.54?'#17181935':'#ccc5a833';g.fillRect(r()*W,r()*H,.52+2.04*r(),.59+2*r())
       }
       const pixels=g.getImageData(0,0,W,H),a=pixels.data
       for(let j=0;j<a.length;j+=4){
         const u=(r()+r()+r()-1.5)*(id===3?54:31)
         for(let i=0;i<3;i++)a[j+i]+=u
       }
       g.putImageData(pixels,0,0)
     }
     const map=new T.CanvasTexture(stone)
     map.colorSpace=T.SRGBColorSpace
     map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.setScalar(1/size);map.anisotropy=4
     return new T.MeshStandardMaterial({map,bumpMap:k.eco?null:map,bumpScale:id===2?.17:.054,vertexColors:true,side:T.DoubleSide,roughness:.86})
   }
   return {marble:paint(0,'#cbc6bb',6.38,5,10),rose:paint(1,'#ac8c72',3.51,6,9),granite:paint(2,'#847e76',4.27,5,10),path:paint(3,'#7c7871',3.1,0,0)}
 }
 const pale=0xddd8cb,limestone=0xbcb6a9,earth=0x7d746a,bronze=0x323b32
 function monument(k,m,lod){
   const {T,box,rod,group}=k
   const n=lod===2?24:lod?48:84
   const P=(rad,y,a)=>[rad*sin(a),y,rad*cos(a)]
   function turn(material,profile,count=n,from=-PI,to=PI){
     sheet(k,material,(q,pt,I)=>{
       for(let j=1;j<profile.length;j++){
         const [r,y,f=1]=profile[j-1],[s,h,g=1]=profile[j]
         for(let i=0;i<=count;i++){
           const a=linear(from,to,i/count)
           const v=pt(P(r,y,a),7*a,y,f),w=pt(P(s,h,a),7*a,h,g)
           if(i)I.push(v-2,v,w,v-2,w,w-2)
         }
       }
     })
   }
   const granite=m?.granite||k.mat(earth),marble=m?.marble||k.mat(pale)
   group(0,es,0,0,()=>{
     turn(marble,lod===2?[[7.53,0],[7.54,5.6],[6.33,7.94],[4.42,8.1],[4.1,22.64],[6.8,23.02],[7,25],[6.04,25.6],[5.8,28.42],[.81,30.2],[0,30.46]]:
      [[7.79,-.24,.52],[7.79,.36,.83],[7.34,.36],[7.31,.61],[7.14,.75],[7.14,1.95,.7],[6.96,2.03],[6.95,2.33],[6.76,2.45],[6.74,5.86],[7.02,6.07,.72],[7.09,6.34],[7.25,6.55],[7.24,6.84],[6.85,6.9],[6.65,7.19],[6.17,7.9],[5.98,8.16],[4.33,8.22],[4.25,8.51,.66],[4.26,22.02,.51],[5.91,22.07,.64],[6.61,22.21],[6.61,22.52],[6.71,22.59],[6.74,23.92],[6.89,24.01],[7.14,24.4,.59],[7.17,24.96],[6.77,25.18],[6.07,25.39],[5.85,25.82],[5.82,27.87],[6.02,28.18],[5.88,28.43],[4.67,28.88],[3.22,29.45],[1.69,29.97],[.57,30.02],[.51,30.27],[0,30.31]])
     if(lod<2){
       turn(granite,[[7.83,-.01],[7.83,.38],[7.32,.38],[7.29,.69],[7.19,.76],[7.19,1.98],[6.94,2.01]])
       for(let [y,r,w] of [[.79,7.32,.165],[2.19,7.14,.189],[3.12,6.83,.12],[4.09,6.8,.116],[5.09,6.81,.12],[6.02,7.08,.136],[6.56,7.33,.197],[22.39,6.67,.14],[23.99,6.92,.13],[24.6,7.24,.126],[25.42,6.08,.13],[27.92,6.01,.154]]){
         turn(marble,[[r-.18,y-.02,.47],[r,y,.9],[r,y+w,1.12],[r-.18,y+w+.05]],lod?28:64)
       }
       if(!lod){
         for(let i=0;i<112;i++){
           const a=i*TAU/112
           box(...P(7.111,6.357,a),.222,.202,.258,pale,a)
           box(...P(7.062,24.238,a),.263,.22,.271,pale,a)
         }
       }
     }
     for(let i=0;i<12;i++){
       const a=(i+.5)*TAU/12
       group(...P(5.588,0,a),a,()=>{
         if(lod===2){rod(0,7.85,0,0,22.95,0,.664,pale,7);return}
         rod(0,7.8,0,0,8.71,0,.93,limestone,14)
         rod(0,8.61,0,0,9.13,0,.79,pale,14)
         const flutes=lod?12:48
         sheet(k,marble,(q,pt,I)=>{
           for(let j=0;j<=flutes;j++){
             const t=j*TAU/flutes,shade=lod?.98:j%2?.89:1.08,inc=lod||j%2?0:.036
             const p=pt(P(.71+inc,9.02,t),j*4.39/flutes,0,.71*shade)
             pt(P(.696+inc,13.21,t),j*4.39/flutes,4.19,shade)
             pt(P(.613+inc,20.46,t),j*4.39/flutes,11.44,shade*.82)
             if(j)I.push(p-3,p,p+1,p-3,p+1,p-2,p-2,p+1,p+2,p-2,p+2,p-1)
           }
         })
         rod(0,20.33,0,0,21.75,0,.743,limestone,12)
         box(0,21.97,0,1.945,.296,1.945,pale)
         if(lod)return
         for(let [y,r,h] of [[8.69,.951,.133],[8.97,.884,.145],[9.07,.794,.082],[20.32,.722,.104],[21.76,.949,.14]]){
           rod(0,y-h*.5,0,0,y+h*.5,0,r,pale,14)
         }
         // Three overlapping rows of acanthus, rolled tips and volutes.
         sheet(k,marble,(q)=>{
           for(let row=0;row<3;row++)for(let leaf=0;leaf<10;leaf++){
             const t=TAU*(leaf+row*.5)/10,y=20.34+.366*row
             const r=.868+row*.099
             for(let s of sx){
               q(P(.74,y,t),P(.735,y,t+s*.241),P(r,y+.36,t+s*.206),P(r+.031,y+.49,t),0,0,.21,.42,.69,1.24)
               q(P(r+.031,y+.49,t),P(r,y+.36,t+s*.206),P(r+.1,y+.325,t+s*.108),P(r+.106,y+.357,t),0,0,.21,.12,1.08,.87)
             }
           }
         })
         for(let s of sx)for(let t of sx)rod(s*.719,21.666,t*.675,s*.719,21.666,t*.957,.186,pale,9)
       })
     }
     if(lod===2)return
     for(let i=0;i<12;i++){
       const a=i*TAU/12
       group(...P(5.82,26.39,a),a,()=>{
         box(0,0,.013,.713,.997,.226,limestone)
         box(0,.55,.038,.83,.124,.27,pale)
         box(0,-.48,.05,.41,.41,.18,pale,0,0,PI*.25)
         for(let s of sx){
           box(s*.78,.381,.011,1.27,.311,.195,pale,0,0,s*.473)
           if(!lod)for(let j=0;j<6;j++)box(s*(.451+j*.154),.093+.082*j,.151,.216,.39,.11,0xb1ac9f,0,0,s*.43)
         }
         rod(0,.48,.15,0,.89,.17,.162,pale,7)
         if(!lod)box(.121,.835,.217,.23,.13,.15,limestone,0,0,-.21)
       })
     }
     rod(0,30.19,0,0,30.77,0,.458,pale,10)
     rod(0,30.74,0,0,31.08,0,.251,pale,9)
     // A recessed bronze door and laurel frame on the south radius.
     box(0,1.82,7.22,1.75,3.64,.22,0x242a26)
     for(let s of sx){
       box(s*1.204,2.11,7.065,.64,4.24,.93,marble)
       box(s*1.201,4.01,7.18,.82,.25,.911,pale)
       box(s*1.207,.35,7.2,.782,.72,.881,granite)
       box(s*.849,1.81,7.33,.116,3.65,.13,limestone)
       if(!lod)for(let i=0;i<5;i++)box(s*.425,.483+.656*i,7.364,.676,.532,.09,bronze)
     }
     box(0,3.89,7.02,2.68,.72,.74,pale)
     box(0,4.32,7.092,3.54,.266,1.08,marble)
     for(let s of sx)box(.721*s,4.877,7.05,1.71,.34,.61,limestone,0,0,.356*s)
     rod(0,4.36,7.26,0,5.25,7.26,.262,limestone,9)
     if(lod)return
     function words(key,title,w){
       return k.shared[key]||=new T.MeshStandardMaterial({alphaTest:.31,side:T.DoubleSide,map:k.tex(w,96,(c,w,h)=>{
         c.fillStyle='#50493e';c.font='bold 66px Georgia';c.textAlign='center';c.fillText(title,w*.5,74,w-24)
       })})
     }
     const frieze=words('hudsonFrieze','TO THE MEMORY OF THE BRAVE SOLDIERS AND SAILORS WHO SAVED THE UNION',2048)
     sheet(k,frieze,q=>{
       for(let i=0;i<72;i++){
         const a=3.77*(i/72-.5),b=a+3.77/72
         q(P(6.769,22.82,a),P(6.769,22.82,b),P(6.769,23.71,b),P(6.769,23.71,a),i/72,0,(i+1)/72,1)
       }
     })
     const inscription=words('hudsonDoor','IN MEMORIAM',544)
     sheet(k,inscription,q=>q([-.788,3.742,7.405],[.788,3.742,7.405],[.788,4.061,7.405],[-.788,4.061,7.405]))
   })
 }
 function terraces(k,m,lod){
   const {T,box,rod,group}=k,{marble:mar,granite:g,rose:p}=m
   function paved(x,z,w,d,y,b){
     box(x,y-b*.5-.09,z,w,b-.06,d,g)
     box(x,y-.1,z,w+.07,.2,d+.08,p)
   }
   group(0,es,0,0,()=>{
     const n=lod?36:96
     for(let [mat,parts] of [[g,[[0,-.069,15.24,-.069],[15.24,-.068,15.24,-8.32]]],[p,[[7.7,0,15.24,0]]],[mar,[[14.86,.033,15.33,.033],[15.33,.03,15.33,-.24],[9.52,.017,9.81,.017]]]]){
       sheet(k,mat,q=>{
         for(let [a,y,b,h] of parts)for(let i=0;i<n;i++){
           const u=TAU*i/n,v=TAU*(i+1)/n
           const at=(t,r,y)=>[r*sin(t),y,r*cos(t)]
           q(at(u,a,y),at(v,a,y),at(v,b,h),at(u,b,h),u*14.9,h,v*14.9,abs(a-b)+y,1,a===b?.58:1)
         }
       })
     }
     if(lod)return
     for(let i=0;i<20;i++){
       const a=TAU*(i+.5)/20
       box(12.52*sin(a),.009,12.52*cos(a),.16,.018,5.71,mar,a)
       box(12.52*sin(a+.019),.009,12.52*cos(a+.019),.077,.017,5.71,mar,a+.019)
     }
   })
   paved(-10.9,24.07,4.22,19.19,upper-.012,5.34)
   paved(0,24.18,20.48,11.32,upper,5.54)
   paved(0,37.96,16.06,10.98,lower,3.41)
   paved(0,-37.54,14.67,13.76,view,4.49)
   paved(0,-22.6,5.28,8.21,21.88,4.62)
   paved(0,-19.74,5.28,1.49,23.95,6.25)
   for(let t of stair){
     const count=lod?3:t.n,step=t.d/count
     for(let i=0;i<count;i++){
       const r=(i+(t===overlookReturn||t.h>t.y?1:0))/count
       const d=(i+.5)*step,y=linear(t.y,t.h,r)
       const height=t.x===0&&t.z< -14?4:2.29
       if(t===overlookReturn){
         const angle=Math.atan(.087*r)
         box(...at(t,d,height*.5*sin(angle),y-height*.5*cos(angle)),t.w/cos(angle),height,step+.012,g,atan2(t.a,t.b),0,angle)
         if(!lod)box(...at(t,d,0,y-.042),t.w/cos(angle)+.052,.083,step+.061,mar,atan2(t.a,t.b),0,angle)
         continue
       }
       box(...at(t,d,0,y-height*.5),t.w,height,step+.012,g,atan2(t.a,t.b))
       if(!lod)box(...at(t,d,0,y-.042),t.w+.052,.083,step+.061,mar,atan2(t.a,t.b))
     }
     if(!lod)for(let side of sx){
       if(t.z< -13||t.z>0&&t.x===0){
         const w=side*(t.w*.5-.28)
         rod(...at(t,0,w,t.y+.94),...at(t,t.d,w,t.h+.94),.036,bronze,7)
         for(let i=0;i<=4;i++)rod(...at(t,i*t.d/4,w,linear(t.y,t.h,i/4)),...at(t,i*t.d/4,w,linear(t.y,t.h,i/4)+.95),.027,bronze,6)
       }
     }
   }
   // Western overlook, paired curved steps and circular flag-post apron.
   const count=lod?16:48
   sheet(k,g,q=>{
     const pt=(a,y)=>[-12.13+5.58*sin(a),y,24.08+5.58*cos(a)]
     for(let i=0;i<count;i++){
       const a=TAU*i/count,b=TAU*(i+1)/count
       q(pt(a,18.53),pt(b,18.53),pt(b,upper-.081),pt(a,upper-.081),a*5.58,0,b*5.58,upper-18.61,.51,.98)
     }
   })
   sheet(k,p,q=>{
     const pt=(a,y)=>[-12.13+5.65*sin(a),y,24.08+5.65*cos(a)]
     for(let i=0;i<count;i++){
       const a=TAU*i/count,b=TAU*(i+1)/count
       q(pt(a,upper),pt(b,upper),[-12.13,upper,24.08],[-12.13,upper,24.08],a*4.37,0,b*4.37,5.65)
       q(pt(a,upper-.12),pt(b,upper-.12),pt(b,upper),pt(a,upper),a*5.65,0,b*5.65,.12)
     }
   })
   for(let i=0;i<westArc.length-1;i++){
     const a=westArc[i],b=westArc[i+1],t=line(a,b)
     if(!lod){
       const p=u=>[u[0]+(u[0]+12.98)*(-.173),u[2],u[1]+(u[1]-24.07)*(-.173)]
       const t=p(a),v=p(b)
       rod(...t,t[0],t[1]+1,t[2],.04,bronze,6)
       rod(t[0],t[1]+1,t[2],v[0],v[1]+1,v[2],.05,bronze,6)
     }
     for(let j=0;j<(lod?1:4);j++){
       const n=lod?1:4,f=(j+.5)/n
       box(...at(t,f*t.d,0,linear(a[2],b[2],f)-.761),3.46,1.53,t.d/n+.12,g,atan2(t.a,t.b))
     }
   }
   rod(-12.1,upper,24.08,-12.1,upper+1.4,24.08,1.69,mar,8)
   rod(-12.1,upper+1.4,24.08,-12.1,upper+2.04,24.08,1.32,bronze,8)
   rod(-12.1,upper+2.02,24.08,-12.1,upper+21.09,24.08,.098,0xd6d0c0,7)
   if(lod)return
   function pattern(x,z,y,w,d){
     for(let j of [0,.668,1.17])for(let s of sx){
       box(x+s*(w*.5-j),y+.008,z,.307,.018,d-j*2,mar)
       box(x,y+.013,z+s*(d*.5-j),w-j*2,.016,.288,mar)
     }
     rod(x,y+.008,z,x,y+.028,z,1.889,mar,24)
     rod(x,y+.027,z,x,y+.039,z,1.504,p,24)
     rod(x,y+.038,z,x,y+.047,z,.65,mar,16)
   }
   pattern(0,24.18,upper,17.32,9.28);pattern(0,37.84,lower,13.97,8.63);pattern(0,-37.54,view,12.73,9.95)
   function rail(x,z,u,v,y,decor=true){
     const t=line([x,z],[u,v]),a=atan2(t.a,t.b)
     box(...at(t,.5*t.d,0,y+.144),.65,.33,t.d+.14,g,a)
     box(...at(t,.5*t.d,0,y+1.07),.635,.224,t.d+.13,mar,a)
     if(decor){
       const n=max(1,floor(t.d/.616))
       for(let i=0;i<n;i++){
         const d=(i+.5)*t.d/n
         rod(...at(t,d,0,y+.27),...at(t,d,0,y+.988),.115,pale,6)
         rod(...at(t,d,0,y+.38),...at(t,d,0,y+.618),.174,limestone,7)
         rod(...at(t,d,0,y+.864),...at(t,d,0,y+.957),.157,pale,6)
       }
     }else box(...at(t,.5*t.d,0,y+.614),.45,.69,t.d+.21,mar,a)
     for(let p of [[x,z],[u,v]]){
       box(p[0],y+.57,p[1],.83,1.21,.808,mar,a)
       box(p[0],y+1.21,p[1],.921,.14,.91,limestone,a)
     }
   }
   for(let s of sx){
     for(let i=0;i<9;i++){
       const a=.452+(2.47*i/9),b=.452+2.47*(i+1)/9
       rail(s*15.11*sin(a),15.11*cos(a),s*15.11*sin(b),15.11*cos(b),es)
     }
     rail(s*7.007,-43.76,7.007*s,-38.04,view)
     rail(s*7.007,-33.07,7.007*s,-31.18,view)
     rail(s*7.71,33.24,s*7.71,42.34,lower,false)
     rail(s*9.52,18.88,s*7.06,18.88,upper,false)
     rail(s*9.71,29.32,s*7.97,29.32,upper,false)
     for(let z of [18.83,29.26]){
       const x=9.53*s
       box(x,upper+1.89,z,1.64,3.92,1.46,mar)
       for(let [y,w,d] of [[.17,2.17,.41],[.68,1.86,.26],[3.24,1.91,.22],[3.68,2.04,.25],[3.92,1.71,.21]])box(x,upper+y,z,w,d,w,limestone)
       for(let a of sx)rod(x,upper+4.35,z,x+a*.86,upper+3.97,z,.17,pale,8)
       const face=k.shared.riverPlinth||=new T.MeshStandardMaterial({
         map:k.tex(656,256,(c,w,h)=>{
           c.fillStyle='#aba599';c.fillRect(0,0,w,h)
           c.strokeStyle='#59513f';c.textAlign='center'
           const panels=[['PORTER','MOBILE BAY','CEDAR CREEK','FIVE FORKS','RICHMOND','APPOMATTOX'],
             ['SHERMAN','GETTYSBURG','VICKSBURG','PORT HUDSON','CHATTANOOGA','ATLANTA'],
             ['FARRAGUT','NEW ORLEANS','FAIR OAKS','MALVERN HILL','ANTIETAM','CORINTH'],
             ['GRANT','FORT SUMTER','BULL RUN','PORT ROYAL','FORT HENRY','SHILOH']]
           for(let i=0;i<4;i++){
             c.strokeRect(i*164+6,6,152,h-12)
             for(let j=0;j<6;j++){
               c.font=j?'bold 14px Georgia':'bold 22px Georgia'
               const row=panels[i][j],x=i*164+82,y=39+j*36
               c.fillStyle='#dbd1ba';c.fillText(row,x,y+1,143)
               c.fillStyle='#4d493f';c.fillText(row,x,y,143)
             }
           }
         })
       })
       box(x,upper+2.09,z+.76,.861,1.34,.041,0x8a8274)
       const u=(s>0?.5:0)+(z>22?.25:0)
       sheet(k,face,q=>q([x-.409,upper+1.43,z+.79],[x+.409,upper+1.43,z+.79],[x+.409,upper+2.75,z+.79],[x-.409,upper+2.75,z+.79],u,0,u+.25,1))
     }
     for(let z of [35.14,40.14]){
       const x=s*6.72
       box(x,lower+.236,z,.411,.41,1.75,g)
       box(x,lower+.492,z,.677,.146,2.31,limestone)
     }
   }
   rail(-6.89,-43.76,6.89,-43.76,view)
   rail(7,-38.04,7,-33.07,view)
   // West terrace flag and staff. The red and white bands follow one
   // consistent fabric surface, with a separate blue canton and star field.
   const flag=k.shared.riverFlag||=new T.MeshLambertMaterial({side:T.DoubleSide,map:k.tex(512,270,(g,W,H)=>{
     for(let j=0;j<13;j++){g.fillStyle=j%2?'#f3eee4':'#a72338';g.fillRect(0,j*H/13,512,H/13+1)}
     g.fillStyle='#28365c';g.fillRect(0,0,204.8,H*7/13)
     g.fillStyle='#e4e3d7'
     for(let j=0;j<9;j++)for(let i=0;i<(j%2===0?6:5);i++){
       const x=(i+(.5+j%2*.5))*34,y=(j+.5)*16
       g.beginPath()
       for(let t=0;t<10;t++)g.lineTo(x+(t%2?2.4:5)*sin(t*PI/5),y-(t%2?2.4:5)*cos(t*PI/5))
       g.fill()
     }
   })})
   sheet(k,flag,q=>{
     const p=(u,v)=>[-12.12-4*u,upper+18.82+2.11*v-.53*u+.166*u*sin(u*11+v),24.11+u*.7+.33*sin(u*14+v*.49)]
     for(let i=0;i<24;i++)q(p(i/24,0),p((i+1)/24,0),p((i+1)/24,1),p(i/24,1),i/24,0,(i+1)/24,1)
   })
 }
 function routesMesh(k,m,lod){
   const {box,rod}=k,{marble:mar,granite:g,path:asphalt}=m
   const pavement=(x,z)=>terrain(x,z)+.039
   // The planar meshes sit just clear of the triangular city relief.
   function ribbon(path,width,mat,height){
     sheet(k,mat,q=>{
       let dist=0
       for(let i=1;i<path.length;i++){
         const t=line(path[i-1],path[i]),n=ceil(t.d/(lod?7:2))
         const p=(d,w)=>{const a=at(t,d,w,0);a[1]=height(a[0],a[2]);return a}
         for(let j=0;j<n;j++){
           const a=j*t.d/n,b=(j+1)*t.d/n
           q(p(a,-width),p(b,-width),p(b,width),p(a,width),dist+a,0,dist+b,2*width,.88,.85)
         }
         dist+=t.d
       }
     })
   }
   if(!lod){
     sheet(k,g,q=>{
       const pt=(x,z)=>[x,linear(21.97,pavement(x,z),clamp((z-45.66)/3.94)),z]
       for(let j=0;j<7;j++)for(let i=-6;i<6;i++){
         const x=i*1.15,z=45.66+j*.5628
         q(pt(x,z),pt(x+1.15,z),pt(x+1.15,z+.5628),pt(x,z+.5628),x,z,x+1.15,z+.5628)
       }
     })
     ribbon(upperTrail,1.61,asphalt,pavement)
     ribbon(traverse,1.845,g,pavement)
     ribbon(promenade,2.911,asphalt,pavement)
     ribbon(mall,2.63,asphalt,pavement)
     ribbon(upperApproach,4.64,m.path,(x,z)=>linear(23.14,pavement(x,z),clamp((x-13.42)/12.8)))
   }
   // Inner retaining walls form a narrow open trench on each approach.
   // A faceted vault continues beneath the parkway deck.
   const points=conduit.map(([x,z,h],i)=>{
     const prev=line(conduit[max(0,i-1)],conduit[max(1,i)])
     const next=line(conduit[min(i,conduit.length-2)],conduit[min(i+1,conduit.length-1)])
     const L=1+prev.a*next.a+prev.b*next.b
     return (w,y)=>[x+(prev.b+next.b)*w/L,h+y,z-(prev.a+next.a)*w/L]
   })
   sheet(k,g,q=>{
     let d=0
     for(let i=0;i<points.length-1;i++){
       const p=points[i],v=points[i+1],l=line(conduit[i],conduit[i+1]).d
       q(p(-2.74,0),v(-2.74,0),v(2.74,0),p(2.74,0),d,0,d+l,5.48,portal(i)?.48:.86)
       for(let s of sx){
         const w=2.27*s
         if(portal(i)){
           q(p(w,-.21),v(w,-.21),v(w,2.33),p(w,2.33),d,0,d+l,2.33,.385,.62)
           continue
         }
         const top=(p,w,clearance)=>{
           const [x,y,z]=p(w,0)
           return [x,max(y+clearance,terrain(x,z)+.52),z]
         }
         const a=top(p,w,.61),b=top(v,w,.61),u=top(p,w*1.22,.5),t=top(v,w*1.22,.5)
         q(p(w,-.21),v(w,-.21),b,a,d,0,d+l,b[1]-v(w,0)[1],.52,.84)
         q(a,b,t,u,d,0,d+l,.51)
         q(p(w*1.22,-.17),v(w*1.22,-.17),t,u,d,0,d+l,3.63)
         if(!lod&&!portal(i)){
           const pts=[a,b]
           for(let yy of [.29,.74]){
             const [l,r]=pts.map(([x,y,z])=>[x,y+yy,z])
             rod(...l,...r,.029,bronze,6)
           }
           const n=ceil(l/2.1)
           for(let j=0;j<=n;j++){
             const [X,Y,Z]=a.map((v,h)=>linear(v,b[h],j/n))
             rod(X,Y,Z,X,Y+.76,Z,.031,bronze,5)
           }
         }
       }
       d+=l
     }
     const p=points[6],v=points[7]
     for(let j=0;j<16;j++){
       const f=t=>[2.37*cos(t*PI/16),2.23+.686*sin(t*PI/16)]
       const a=f(j),b=f(j+1)
       q(p(...a),p(...b),v(...b),v(...a),j*.41,0,(j+1)*.41,33.61,.46,.51)
       for(let t of [p,v]){
         q(t(...a),t(...b),t(b[0],t===p?5.51:3.86),t(a[0],t===p?5.51:3.86),j*.41,0,(j+1)*.41,1.74)
       }
     }
   })
   for(let i of [6,7]){
     const p=points[i]
     for(let s of sx){
       const height=i===6?5.51:3.86
       box(...p(s*2.68,height*.5),1.38,height+.13,1.25,g)
       box(...p(s*2.68,height),1.55,.34,1.43,mar)
     }
     for(let j=0;j<16;j++){
       const f=a=>p(2.33*cos(a*PI/16),2.24+.706*sin(a*PI/16))
       rod(...f(j),...f(j+1),.187,limestone,6)
     }
   }
   if(!lod){
     const lamp=k.shared.riverLamp||=new k.T.MeshBasicMaterial({color:0xffebbf})
     const t=line(conduit[6],conduit[7])
     for(let i=0;i<9;i++){
       const y=linear(conduit[6][2],conduit[7][2],(i+.5)/9),d=t.d*(i+.5)/9
       box(...at(t,d,0,y+2.843),.51,.098,1.14,bronze,atan2(t.a,t.b))
       box(...at(t,d,0,y+2.768),.381,.069,.92,lamp,atan2(t.a,t.b))
     }
   }
   // Asphalt, cut granite and timber handrail. Each lane edge follows the
   // exact end heights of the deck slab, including the rise by the tunnel.
   const paint=k.shared.riverLane||=new k.T.MeshLambertMaterial({side:k.T.DoubleSide,vertexColors:true})
   const deck=(u,d,h)=>[u[0]+d,waterfront(...u)+h,u[1]]
   let marks=[],caps=[]
   sheet(k,g,q=>{
     for(let j=1;j<riverside.length;j++){
       const a=riverside[j-1],b=riverside[j],t=line(a,b)
       const p=deck
       const l=p(a,-2.11,0),r=p(b,-2.11,0)
       q(l,r,[r[0],-1.44,r[2]],[l[0],-1.44,l[2]],0,0,t.d,l[1]+1.44,.83,.167)
       q(l,r,p(b,-1.7,.142),p(a,-1.7,.142),0,0,t.d,.41)
       const L=p(a,2.076,.02),R=p(b,2.076,.02)
       q(L,R,p(b,2.076,-1),p(a,2.076,-1),0,0,t.d,1)
       const closed=embankment(j)
       if(closed){
         for(let x of [1.89,2.33])
           q(p(a,x,-.22),p(b,x,-.22),p(b,x,.919),p(a,x,.919),0,0,t.d,1.139,.58,.967)
         for(let u of [a,b])if(!embankment(j+(u===a?-1:1)))q(p(u,1.89,-.22),p(u,2.33,-.22),p(u,2.33,.919),p(u,1.89,.919),0,0,.44,1.139,.68,.855)
         caps.push([a,b,1.836,2.394,.898,1.013])
       }
       caps.push([a,b,-2.016,-1.866,1.068,1.179])
       if(lod)continue
       const pt=(f,d,h)=>p(a,d,h).map((v,i)=>linear(v,p(b,d,h)[i],f))
       for(let y of [.286,.586,.882])rod(...p(a,-1.93,y),...p(b,-1.93,y),.022,0x697071,4)
       for(let h=0;h<4;h++){
         const f=h/4
         rod(...pt(f,-1.93,.078),...pt(f,-1.93,1.079),.046,0x7e8483,6)
         rod(...pt(f,-1.93,.104),...pt(f,-1.93,.197),.087,0x61665e,6)
       }
       if(!closed){
         for(let y of [.245,.789])rod(...p(a,1.96,y),...p(b,1.96,y),.043,earth,5)
         for(let f of [0,.5])rod(...pt(f,1.96,-.178),...pt(f,1.96,.81),.054,bronze,6)
         if(embankment(j+1)||j===riverside.length-1)rod(...p(b,1.96,-.18),...p(b,1.96,.81),.052,bronze,6)
       }else if(j%2===0){
         box(...pt(.5,1.866,.614),.068,.144,.259,bronze)
         box(...pt(.5,1.829,.611),.023,.092,.195,0xf0e3c6)
       }
       for(let d of [-1.442,1.578])marks.push([a,b,d-.039,d+.039])
       if((j+3)%8===0){
         for(let d of sx){
           const u=d*.788,D=.5
           const draw=(x,y)=>pt(D+d*y/t.d,u+d*x,.023)
           const tri=(a,b,c,d)=>marks.push([draw(...a),draw(...b),draw(...c),draw(...d)])
           tri([-.071,.629],[.071,.629],[.071,-.263],[-.071,-.263])
           for(let s of sx)tri([0,-.506],[.337*s,-.088],[.253*s,.017],[0,-.243])
         }
       }
     }
   })
   sheet(k,asphalt,q=>{
     for(let j=1;j<riverside.length;j++){
       const a=riverside[j-1],b=riverside[j],x=6*j
       q(deck(a,-2.106,0),deck(b,-2.106,0),deck(b,2.072,0),deck(a,2.072,0),x,0,x+6,4.18,.319,.297)
     }
   })
   sheet(k,paint,q=>{
     for(let [a,b,d,e] of marks){
       if(Array.isArray(d))q(a,b,d,e,0,0,1,1,.872)
       else q(deck(a,d,.016),deck(b,d,.016),deck(b,e,.016),deck(a,e,.016),0,0,1,1,.84)
     }
   })
   const stripe=k.shared.riverStripe||=new k.T.MeshLambertMaterial({side:k.T.DoubleSide,color:0xf3b632})
   sheet(k,stripe,q=>{
     for(let j=1;j<riverside.length;j++){
       const a=riverside[j-1],b=riverside[j]
       q(deck(a,-.056,.016),deck(b,-.056,.016),deck(b,.056,.016),deck(a,.056,.016))
     }
   })
   sheet(k,m.marble,q=>{
     for(let [a,b,l,r,h,H] of caps){
       const p=deck,t=l<0?.617:1
       q(p(a,l,H),p(b,l,H),p(b,r,H),p(a,r,H),0,0,6,r-l,t)
       for(let x of [l,r])q(p(a,x,h),p(b,x,h),p(b,x,H),p(a,x,H),0,0,6,H-h,t*.788,t*.963)
       if(l<0)q(p(a,l,h),p(b,l,h),p(b,r,h),p(a,r,h),0,0,6,r-l,t*.45)
       if(l>0)for(let u of [a,b])if(!embankment(riverside.indexOf(u)+(u===a?0:1)))q(p(u,l,h),p(u,r,h),p(u,r,H),p(u,l,H),0,0,r-l,H-h)
     }
   })
 }
 // Tiered dogwoods along the upper walk, below the large tree canopy.
 function plant(k,m){
   const {T,rod,box,group}=k,r=rng(8955)
   const canopy=k.shared.riverDogwood||=new T.MeshLambertMaterial({
     vertexColors:true,side:T.DoubleSide,alphaTest:.365,
     map:k.tex(512,256,(g,w,h)=>{
       const r=rng(543765)
       for(let strip=0;strip<2;strip++){
         const x0=128+256*strip,y0=241
         for(let j=0;j<21;j++){
           const a=r()*2.4-1.2,reach=(.25+.75*r())*(183-76*abs(a))
           const x=x0+reach*sin(a),y=y0-reach*(.92+.15*r())
           g.strokeStyle=strip?'#6a392c':'#54402c';g.lineWidth=1.5
           g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x0+.23*(x-x0),.5*(y0+y),x,y);g.stroke()
           for(let j=0;j<45;j++){
             const t=r()*TAU,f=Math.sqrt(r()),u=x+47*cos(t)*f,v=y+29*sin(t)*f
             if(abs(u-x0)>118||v>240)continue
             const b=23+r()*26+(180-v)*.086
             g.fillStyle='hsl('+(67+18*r()+7*strip)+',39%,'+b+'%)'
             g.beginPath();g.ellipse(u,v,5+r()*4.2,2+2.68*r(),.6*cos(t)+.71*r(),0,TAU);g.fill()
             if(strip&&r()<.019){
               g.fillStyle='#eee9cc';g.beginPath()
               for(let i=0;i<4;i++)g.ellipse(u+cos(i*PI*.5)*3,v+sin(i*PI*.5)*3,2.9,2.46,0,0,TAU)
               g.fill()
             }
           }
         }
       }
     })
   })
   const trees=[[12.37,45.93,8.97],[-10.34,43.28,9.07],[-12.28,34.44,9.71],[14.03,32.17,7.83],[18.34,8.23,7.4],[18.6,15.97,5.11],[20.02,-3.31,7.81],[15.02,-12.9,6.23],[18.91,-18.96,6.62],[13.7,-29,7.82],[10.21,-43,8.2],[-13.69,-39.62,6.2],[-8.67,-24.7,7.1],[-15.9,-16.3,7.8],[-17.55,-6.8,7.01],[-17.34,8,7.71],[-14.18,39,8.1],[11.54,36.4,5.4],[10.67,42.57,5.9]]
   sheet(k,canopy,q=>{
     function flush(x,y,z,a,w,h,d,light,flower){
       const u=flower?.5:0
       const p=(t,l)=>[x+w*cos(a)*t+l*d*sin(a),y+h*l,z-w*sin(a)*t+d*l*cos(a)]
       q(p(-.51,0),p(.51,0),p(.5,1),p(-.5,1),u+.005,.01,u+.495,.99,.48*light,light)
     }
     for(let [x,z,H] of trees){
       const y=terrain(x,z)-.23,start=[x+.42*r()-.21,y+.272*H,z+.45*r()-.22]
       rod(x,y,z,...start,H*.0182,0x594638,7)
       for(let j=0;j<6;j++){
         const a=j*2.4+.53*r(),h=.5+j*.09+.14*r(),L=.79+1.19*r()
         const mid=[x+.52*L*cos(a),y+.705*h*H,z+.52*L*sin(a)]
         rod(...start,...mid,.067,0x624d3a,5)
         const end=[x+L*cos(a),y+h*H-.59,z+L*sin(a)]
         rod(...mid,...end,.049,0x584536,5)
         for(let b of sx){
           const angle=a+b*(.56+.71*r()),len=1.03+1.23*r()
           const tip=[end[0]+len*cos(angle),end[1]+.2+.54*r(),end[2]+len*sin(angle)]
           rod(...end,...tip,.029,0x594538,4)
           for(let j=0;j<5;j++){
             const t=j/5
             const [x,y,z]=end.map((v,i)=>linear(v,tip[i],t))
             const u=angle+2.21*j+1.32*r(),light=.8+.47*r()+t*.34
             flush(x,y-.26,z,u,1.29+r(),.64+.69*r(),1.24,light,r()<.29)
             flush(x,y-.29,z,u+.87,1.11+r(),1.19+.58*r(),.72,light,r()<.14)
           }
         }
       }
     }
     function thicket(x,z){
       const H=.59+r()**2*1.36,y=terrain(x,z)-.125
       for(let j=0;j<5;j++)flush(x,y-.085,z,j*1.4+r(),H*(1+.8*r()),H*(.74+.48*r()),.78,.77+r()*.53,r()<.31)
     }
     // Along the Henry Hudson Parkway west shoulder, sampled at the
     // transition from highway asphalt to grass in the municipal ground.
     const guard=[[-111,-192],[-115,-168],[-118,-144],[-121.5,-120],[-124.5,-96],[-126.5,-72],[-128.5,-48],[-130,-24],[-131,0],[-132,24],[-132.5,48],[-133,72],[-133,96],[-133.5,120],[-133,144],[-132,168],[-131.8,180]]
     for(let i=1;i<guard.length;i++){
       const [a,b]=guard[i-1],[u,v]=guard[i],n=(v-b)/3
       const loc=(j,d=0,h=0)=>{
         const x=linear(a,u,j/n),z=linear(b,v,j/n)
         return [x+d,terrain(x,z)+h,z]
       }
       for(let j=0;j<n;j++){
         const [x,y,z]=loc(j)
         box(x,y+.232,z,.136,.982,.116,0x716c5f)
         for(let h of [.348,.538])rod(...loc(j,-.081,h),...loc(j+1,-.081,h),.078,0x747974,5)
         if(j%4===0)box(...loc(j,-.137,.631),.086,.121,.072,0xe9e3bf)
         // Keep the through lane and the end of the underpass clear.
         const gap=x-shore(z)-3.856
         if(gap<.86)continue
         for(let l=0;l<5;l++){
            const [X,Y,Z]=loc(j+r(),-min(3.21,gap)*(.18+r()*.76))
            const H=.625+1.24*r()**2
            for(let i=0;i<4;i++)flush(X,terrain(X,Z)-.307,Z,i*1.49+r(),H*(.92+.774*r()),H*(.749+.45*r()),.51,.885+r()*.31,r()<.071)
         }
       }
     }
     for(let i=0;i<270;i++){
       const a=r()*TAU,R=15.55+2.73*r(),x=R*cos(a),z=R*sin(a)
       if((z<0&&abs(x)<3.51)||(z>12.3&&x<10.91)||z>17.61)continue
       thicket(x,z)
     }
     for(let i=0;i<149;i++){
       const side=i%2===0?1:-1
       if(i<80)thicket((3.39+r()*3.78)*side,-18-r()*12)
       else thicket((8.72+r()*2.14)*side,34+r()*8)
     }
     for(let i=0;i<127;i++){
       const path=i<55?upperTrail:mall
       const t=line(...path.slice(floor((path.length-1)*r())))
       const [x,,z]=at(t,t.d*r(),(path===upperTrail?2.96:4.84)+r(),0)
       if((abs(z+81.47)>3.16&&abs(z+35.61)>3.12)&&(x< -31||z< -40||z>42))thicket(x,z)
     }
   })
   // Fine ground cover under the groves. Slope each patch to the city
   // relief so the mulch stays in contact down the western embankment.
   const mulch=k.shared.riverMulch||=new T.MeshLambertMaterial({
     side:T.DoubleSide,alphaTest:.48,map:k.tex(144,144,(g,w,h)=>{
       let r=rng(985664)
       for(let i=0;i<4400;i++){
         const t=r()*TAU,d=r()**.63*66
         const x=w*.5+d*cos(t),y=h*.5+d*sin(t)
         g.fillStyle='hsl('+(26+r()*36)+',32%,'+(18+r()*19+d*.115)+'%)'
         g.fillRect(x,y,2+4*r(),1.1+3*r())
       }
     })
   })
   mulch.userData.noShadow=true
   sheet(k,mulch,q=>{
     for(let [x,z,H] of trees){
       const w=.72+.049*H
       const p=(u,v)=>[x+u*w,terrain(x+u*w,z+v*w)-.16,z+v*w]
       q(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
     }
   })
   // Slatted benches face west along the broad promenade.
   for(let i of [1,2,3,4,5,7,9,10]){
     const t=line(promenade[i],promenade[i+1]),[x,,z]=at(t,.44*t.d,-2.41,0)
     group(x,terrain(x,z)+.04,z,atan2(t.b,-t.a),()=>{
       for(let i=0;i<5;i++)box(0,.412,.22-i*.1,1.96,.054,.092,0x425542)
       for(let i=0;i<4;i++)box(0,.564+i*.11,-.254-i*.025,1.96,.098,.057,0x344937,0,-.21)
       for(let s of sx){
         const x=s*.74
         rod(x,-.06,.154,x,.43,.154,.032,bronze,5)
         rod(x,-.06,-.17,x,.93,-.34,.032,bronze,5)
         box(x,.369,.016,.078,.08,.533,bronze)
         box(x,.61,-.006,.05,.044,.56,bronze)
         rod(x,.38,.24,x,.61,.24,.028,bronze,5)
       }
     })
   }
   // Memorial saluting guns. Each is mounted on a stone bed.
   for(let s of sx){
     const x=6.1*s,z=52.7,y=terrain(x,z)
     group(x,y,z,s*.221,()=>{
       box(0,.14,0,1.79,.713,3.52,m.granite)
       box(0,.51,0,1.88,.152,3.61,m.marble)
       for(let v of sx){
         box(v*.298,.827,-.075,.176,.59,1.78,bronze,0,.093)
         rod(v*.286,1.158,0,v*.528,1.158,0,.142,0x3c4840,8)
       }
       const barrel=(a,b,r,col=0x435745)=>rod(0,1.18+.132*a,a,0,1.18+.132*b,b,r,col,12)
       barrel(-1.29,-.994,.267);barrel(-1.02,-.335,.353);barrel(-.37,.144,.308)
       barrel(.111,.322,.261);barrel(.3,1.52,.211);barrel(1.49,1.676,.252)
       barrel(1.675,1.692,.139,0x17221d)
     })
   }
   for(let s of sx)for(let x of [2,5.3]){
     box(x*s,view+.248,-42.9,.512,.496,1.06,m.granite)
     box(x*s,view+.54,-42.9,2.49,.148,1.12,m.marble)
   }
 }
 function build(k,b,lod=0){
   init(k)
   k.group(b.x,0,b.z,b.ry,()=>{
     const m=lod<2?(k.shared.riverStone||=materials(k)):null
     monument(k,m,lod)
     if(lod===2)return
     terraces(k,m,lod)
     routesMesh(k,m,lod)
     if(!lod)plant(k,m)
   })
 }
 window.Landmarks||={}
 window.Landmarks.riverside={bins:['1083332'],lon,lat,north:29,w:296,depth:512,h:58,absoluteY:true,init,maskTree,maskFurniture,walk,block,aisles,routes,build}
})()
