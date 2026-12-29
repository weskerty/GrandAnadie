// Broadway from Worth Square through Greeley Square. See research/nomad.md.
// Survey ring indices and all local offsets follow the 29-degree Midtown grid.
;(()=>{
const {PI,sin,cos,atan2,hypot,abs,round,min,max,ceil,floor}=Math,tau=2*PI,S=[-1,1]
const A=.06274657314,X=-262.83263525,Z=-2260.40801852
const ivory=0xddd4be,marble=0xf1e7d4,sand=0xb7a083,ochre=0xb9855f,clay=0x925342,
 ox=0x702520,red=0xb14a33,choc=0x724736,gray=0x928a7d,slate=0x4b535c,smoke=0x35424b,
 gold=0xcba568,coffee=0x635342,cream=0xf9eccf,ink=0x212225,metal=0x37433e,jade=0x255342,
 rose=0xc16d56,navy=0x203345,teal=0x265664,brass=0xaa854f,tan=0xba8050,white=0xf5eddb
const cache=new WeakMap()

// A turn can pause one storefront halfway through a sheet and start a
// neighbouring site. Share the pending work as well as the final result.
// Either site can finish the next part. Only the last cancelling owner
// can release the private pages, with no changes to published materials.
function paintSet(k,table,make){
 const ref=k.shared||k
 let entry=table.get(ref)
 if(!entry){
   const jobs=[],owned=[]
   const value=make(k,fn=>jobs.push(fn),(...items)=>owned.push(...items))
   let next=0
   jobs.push(()=>{
     table.set(ref,{value})
     if(value.atlas?.map)k.prepare?.queueTexture?.(value.atlas.map)
   })
   const parts=jobs.map((fn,i)=>function broadwayArt(){
     if(next===i){fn();next++}
   })
   entry={value,parts,owned,users:0}
   table.set(ref,entry)
 }
 if(entry.parts){
   entry.users++
   k.onStageCancel?.(()=>{
     if(--entry.users||table.get(ref)!==entry)return
     table.delete(ref)
     for(const item of entry.owned)item?.dispose()
   })
   k.phases(...entry.parts)
 }
 return entry.value
}

// The two paved terraces reuse the aggregate page. Red carries real-scale
// aggregate, green a seamless field of old binder, and blue a plan of the
// furniture footprints. Packing it here avoids a readback or another pass.
// The plaza and park builders read the same lists as the footprint pass.
const ironTables=[14.1,17.67,21.26,25,48,52,56,60,64,68]
const boxes=[17.5,22.1,27.2,43,49,54,59,64],bows=[27.21,45.74,66.035]
const westSeat=s=>-3.91+.178*sin(s)
const dividerPlanters=[15.62,20.36,28.69,33.53,42.168,54.918,61.65]
const greeleyIron=[[-.76,-44.516,.874,.874,.176,0],[.673,-34.123,.821,1.398,.037,2],[-2.76,-26.423,.733,.733,-.461,0]]
const parkTables=[[-321,-777.6],[-321,-781.79],[-321,-787.36],[-321.154,-790.978],[-321,-795.2],[-310.8,-782.2],[-312,-785.76],[-314.983,-791.27],[-316.7,-795.2]]
const parkBeds=[[-323.27,-775.78,-323.19,-798.83],[-306.88,-780.92,-313.14,-796.41],[-316.233,-801.02,-321,-813.16],[-322.926,-802.2,-322.929,-815.802]]
// Cast details in the alpha channel. Make it at least half opaque to
// keep precision when Canvas premultiplies the other three ingredients.
// The running surface is completely opaque and consumes RGB separately.
function ironwork(k,phase,data){
 const r=k.rng(617483),letters=[17,25,21,19,17,17,17,17,17,10,4,4,4,4,14,17,16,16,16,17,14]
 for(let start=0;start<256;start+=16)phase(function foundry(){
   for(let j=start;j<start+16;j++)for(let i=0;i<256;i++){
     const x=i-127.5,z=j-127.5,X=abs(x),Z=abs(z)
     const noise=r()*31+r()*15-23
     const ring=Math.sqrt(x*x+z*z)
     const a=abs((i+j)%16-8),b=abs((256+i-j)%16-8)
     const grid=min(a,b),tread=grid<1.2?-29:grid<2.4?23:1
     let lid=86+tread*.86
     if(ring>123)lid=33
     else if(ring>118)lid=70-noise*.4
     else if(ring>108)lid=103-.24*z
     else if(ring>105)lid=45
     else if(ring>98)lid=87-.22*z
     else if(abs(X-68)<7&&Z<6)lid=33
     else if(X<57&&Z<27){
        const u=floor((x+53)/6),v=floor((z+21)/6)
        const lit=u>=0&&u<17&&u%6<5&&v>=0&&v<7&&letters[v+floor(u/6)*7]&(16>>(u%6))
        lid=X>53||Z>23?54:lit?132:68
     }
     let right=78+noise*.32+tread
     if(X>122||Z>120)right=42
     else if(X>113||Z>107)right=108
     else if(X>109||Z>103||X<1.53)right=42
     if(abs(X-19)<4&&Z<13)right=133
     if(abs(X-106)<9&&abs(Z-69)<7)right=115
     const bars=i%11
     let grate=bars<6?24:bars===6?132:83
     if(X>119||Z>114||abs(Z-65)<4||Z<3)grate=91
     if(X>124||Z>123)grate=39
     const p=4*(j*512+i)+3
     data[p]=128+(lid+noise)*.5
     data[p+1024]=128+(right+noise)*.5
     data[p+524288]=128+(grate+noise*.55)*.5
   }
 })
}
function terraceContact(phase,bytes){
 const regions=[[0,-59,-39,286],[286,-326,-823,434],[434,-8,-77,512]]
 const stamps=[]
 function local(i){
   const [left,x0,z0,right]=regions[i]
   return (x,z,w,d,a=0,density=.46,reach=.54)=>{
     stamps.push([left+(x-x0)*4.625,(z-z0)*6.75,w*.5,d*.5,cos(a),sin(a),density,reach,left,right])
   }
 }
 window.Landmarks?.heraldSquare?.contact?.(local(0))
 const park=local(1),strip=local(2)
 function table(brush,x,z,angle){
   brush(x,z,.43,.43,angle,.42,.64)
   for(let s of S)brush(x+.697*s*sin(angle),z+.697*s*cos(angle),.28,.33,angle,.28,.39)
 }
 for(const s of ironTables)table(strip,westSeat(s),-s,.257*sin(3*s))
 for(const s of boxes)strip(-5.67,-s,.83,2.58)
 for(const s of bows)strip(-3.88,-s,1.38,.54)
 for(const s of dividerPlanters)strip(1.567,-s,.796,1.353,.114*sin(s),.496,.685)
 for(const [x,z,w,d,a] of greeleyIron)strip(x,z,w*.82,d*.82,a,.378,.448)
 for(const [x,z] of parkTables)table(park,x,z,.32+.249*sin(z))
 for(const [x,z,u,v] of parkBeds){
   const a=atan2(z-v,u-x),len=hypot(x-u,z-v)
   park((x+u)*.5,(z+v)*.5,len,.85,a,.49,.67)
   park((x+u)*.5,(z+v)*.5,len,.77,a,.16,1.83)
 }
 park(-316.1,-779.24,2.7,2.91,-2.944)
 park(-309.65,-770.15,5.23,8.07,.041,.55,.91)
 park(-320.76,-770.33,5.23,8.1,0,.55,.91)
 for(let j=0;j<stamps.length;j+=8)phase(function groundContact(){
   for(let i=j;i<min(j+8,stamps.length);i++){
      const [x,z,w,d,c,s,density,reach,left,right]=stamps[i]
      const X=(abs(c)*w+abs(s)*d+reach)*4.625,Z=(abs(s)*w+abs(c)*d+reach)*6.75
      for(let y=max(0,floor(z-Z));y<min(512,z+Z);y++){
        const dz=(y+.5-z)/6.75
        for(let t=max(left,floor(x-X));t<min(right,x+X);t++){
           const dx=(t+.5-x)/4.625
           const u=max(0,abs(dx*c-dz*s)-w),v=max(0,abs(dx*s+dz*c)-d)
           const fall=max(0,1-(u*u+v*v)/(reach*reach))
           bytes[(y*512+t)*4+2]*=1-density*.565*fall*fall
        }
      }
   }
 })
}

// The summer plantings and resin-bound surfaces continue up to Macy's. Keep
// both plazas on one foliage page and one aggregate texture per renderer.
const boulevard=new WeakMap()
window.BroadwayGarden=k=>paintSet(k,boulevard,garden)
function garden(k,phase,own){
 const {T}=k,r=k.rng(33425),pick=p=>p[floor(r()*p.length)]
 const tex=(w,h,f)=>typeof document==='undefined'?null:k.tex(w,h,f)
 const leafPage=tex(768,512,c=>{
   const oval=(x,y,w,h,a,col)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
   const stem=(x,y,X,Y,h,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=h;c.stroke()}
   for(let i=0;i<8;i++)phase(function summerPlants(){
     c.save();c.translate(i%4*192,floor(i/4)*256);c.beginPath();c.rect(3,3,186,250);c.clip()
     if(i===7){
       // Silver falls, leaf pairs hanging from the rim.
       for(let t=-3;t<=3;t++){
         const u=96+t*20,h=79+149*r()
         let x=u,y=8
         for(let j=0;j<21;j++){
           let Y=10+j*h/21,X=u+j*t*.248+sin(j*.49+t)*6
           stem(x,y,X,Y,2,'#647445')
           oval(X+sin(j*2)*6,Y,3.67+1.89*r(),7.72,j*2,pick(['#62825d','#a3b98a','#739d55','#547047','#93a974']))
           if((j+t)%7===1){
              oval(X-2,Y+4,5,4,.55,'#a5224b')
              oval(X-4,Y+2,4,3,1.3,'#e65083')
              oval(X,Y,3,2,1.45,'#ffabbf')
           }
           x=X;y=Y
         }
       }
     }else if(i===6){
       // Broad tapered canna leaves, bright veins and a browned edge.
       for(let j=0;j<19;j++){
         let a=(j%2?1:-1)*(.04+.79*r()),l=(218+26*r())*(1-.584*abs(a))*(1-.027*j),w=12+12*r()
         c.save();c.translate(84+24*r(),244);c.rotate(a)
         let g=c.createLinearGradient(-w,-l*.25,w,-l*.812)
         g.addColorStop(0,'#162d1c');g.addColorStop(.58,pick(['#365f2d','#587d37','#6c8c3a','#738f42']))
         g.addColorStop(1,'#a2b15c')
         c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.42,-w,-l*.82,-4,-l)
         c.bezierCurveTo(w,-l*.78,w,-l*.51,0,0);c.fillStyle=g;c.fill()
         stem(0,0,-4,-l,.88,'#e4e29994')
         for(let t=0;t<13;t++)for(let s of S)stem(-1,-l*(.21+t*.041),s*w*.55,-l*(.31+t*.041),.72,'#e9eda12b')
         c.restore()
       }
     }else if(i===5){
       for(let n=0;n<154;n++){
         let d=r()-.5,L=(1-abs(d)*.85)*r()*166+64
         c.beginPath();c.moveTo(67+56*r(),248);c.quadraticCurveTo(90+d*91,229-L,96+d*177,244-L+abs(d)*72)
         c.strokeStyle=pick(['#7d8d31','#abb04c','#556b2f','#637235','#bdad54']);c.lineWidth=.77+2*r();c.stroke()
       }
     }else{
       const leaves=['#142d1a','#234024','#39602c','#527236','#718e4a','#60803d','#82a24e']
       for(let t=0;t<89;t++){
         let a=PI*(.055+r()*.89),v=.31+r()*.66,x=96+cos(a)*v*84,y=212-sin(a)*192*v
         stem(96+cos(a)*33,244,x,y,2.2,'#364725')
         for(let j=0;j<18;j++){
           let f=.12+.9*r(),u=96+(x-96)*f+23*r()-11,Y=246+(y-246)*f+19*r()-11
           const a=r()*PI,w=2.43+4.766*r(),h=5+7.472*r()
           oval(u,Y,w,h,a,leaves[floor(r()*4+min(3,(246-Y)*.014))])
           if(j%4===0)stem(u,Y,u-sin(a)*h*.87,Y+cos(a)*h*.87,.91,'#d8e69561')
         }
         if(i&&t>62&&v>.47){
           let petals=[0,['#e9505c','#b12636','#f73456'],['#facbd1','#fff7de','#ed8058'],['#f3b242','#f76329','#f8df8a'],['#e34591','#b7206f','#ed808f']][i]
           for(let j=0;j<15;j++)oval(x+17*r()-8,y+20*r()-13,2+2*r(),3+r()*3,r()*PI,pick(petals))
           oval(x,y,2,2,0,'#ffcc72')
         }
       }
       // Petunia heads are clustered near the tips. Break their silhouette
       // into lit lips, a shaded funnel and a few unresolved buds.
       if(i){
         const colors=[null,
           ['#9d1638','#e33d5c','#fc7183','#f6ab9d'],
           ['#c48d97','#e6cdc8','#fcf1da','#fff9e3'],
           ['#952653','#cc5681','#ed8b83','#ffc398'],
           ['#751449','#c72267','#ed458e','#fc80b7']][i]
         for(let j=0;j<19;j++){
           const u=96+132*(r()-.5),v=44+89*r()+.52*abs(u-96)
           oval(u,v+6,13,11,.3,'#152713a6')
           for(let h=0;h<6;h++){
             const x=u+24*r()-12,y=v+19*r()-9,s=2.23+2.9*r()
             const near=round(r()),A=r()*tau
             oval(x,y+s*.51,s*1.23,s*.94,A,colors[0])
             for(let b=0;b<5;b++){
               const a=A+b*1.2566
               oval(x+s*.68*cos(a),y+s*.61*sin(a),s*.687,s*.72,a,colors[1+near+(sin(a)<-.56)])
             }
             oval(x,y,s*.36,s*.35,0,colors[0])
             oval(x,y+.39,.49,.5,0,'#ffe4bc')
           }
         }
       }
     }
     c.globalCompositeOperation='source-atop'
     const shade=c.createLinearGradient(0,0,0,250)
     shade.addColorStop(0,i===7?'#19241365':'#d7f7a321')
     shade.addColorStop(.51,'#17281105')
     shade.addColorStop(1,i===7?'#a8e59e12':'#14220ecf')
     c.fillStyle=shade;c.fillRect(3,3,186,250)
     c.restore()
   })
 })
 const leaves=new T.MeshStandardMaterial({map:leafPage,side:T.DoubleSide,alphaTest:.391,roughness:.94})
 leaves.userData.noShadow=true
 const cards=Array.from({length:8},(_,i)=>{
   const q=new T.PlaneGeometry(),u=q.attributes.uv,n=q.attributes.normal
   for(let j=0;j<4;j++){
     u.setXY(j,(i%4+u.getX(j)*.979+.0105)*.25,1-(floor(i/4)+.991-u.getY(j)*.982)*.5)
     n.setXYZ(j,(j%2-.5)*.55,j<2?.71:.27,.71)
   }
   return q
 })
 const M=new T.Matrix4(),V=new T.Vector3()
 function bouquet(K,x,y,z,w,h,i,a=0,tall=false){
   const card=(id,x,y,z,w,h,a)=>K.add(cards[id],leaves,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
   if(tall)for(let t of [0,1.46])card(i%3?6:5,x,y+h*.88,z,w*.878,h*1.91,a+t+.308)
   for(let j=0;j<3;j++){
     const t=a+j*2.09439
     card(j===2?0:i,x+w*.132*sin(t),y+h*(.345+.051*cos(a+t)),z+w*.132*cos(t),w,h,t)
   }
 }
 function tendrils(K,x,y,z,w,a){
   K.add(cards[7],leaves,M.makeRotationY(a).scale(V.set(w,.527,1)).setPosition(x,y-.113,z))
 }
 const aggregate=tex(512,512,c=>{
   const d=c.createImageData(512,512),a=d.data,weather=k.rng(913765)
   // Tileable low-frequency laitance and a sharper comb of chipped aggregate.
   const field=(n)=>{
     const F=Float32Array.from({length:n*n},()=>weather()-.5)
     return (x,y)=>{
       x*=n/512;y*=n/512
       const i=floor(x),j=floor(y),I=(i+1)%n,J=(j+1)%n
       const u=x-i,v=y-j
       return (1-v)*((1-u)*F[j*n+i]+u*F[j*n+I])+v*((1-u)*F[J*n+i]+u*F[J*n+I])
     }
   }
   const broad=field(9),chip=field(32),fleck=field(112)
   for(let first=0;first<512;first+=16)phase(function aggregateGrain(){
     for(let y=first;y<first+16;y++)for(let x=0;x<512;x++){
       const i=4*(y*512+x)
       const v=201+(weather()-.5)*52+(weather()-.5)*31-(weather()<.036?79:weather()<.079?-39:0)
       a[i]=v
       a[i+1]=174+98*broad(x,y)+66*chip(x,y)+47*fleck(x,y)
       a[i+2]=255;a[i+3]=255
     }
   })
   for(let first=0;first<576;first+=96)phase(function aggregateChips(){
     for(let i=first;i<first+96;i++){
       const x=weather()*512,y=weather()*512,l=12+weather()*53
       for(let j=0;j<21;j++){
          const u=floor(x+weather()*l),v=floor(y+weather()*l)
          const w=1+floor(weather()*5),h=1+floor(weather()*3)
          const gray=i%3?-13:12
          for(let a1=u;a1<u+w;a1++)for(let b1=v;b1<v+h;b1++)a[((b1%512)*512+(a1%512))*4]+=gray
       }
     }
   })
   ironwork(k,phase,a)
   terraceContact(phase,a)
   phase(()=>c.putImageData(d,0,0))
 })
 if(aggregate){aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;aggregate.repeat.setScalar(.216);aggregate.anisotropy=4}
 const binder=new T.MeshStandardMaterial({map:aggregate,vertexColors:true,roughness:.873})
 binder.userData.noShadow=true
 if(aggregate)binder.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     vec2 bwUV=vMapUv;
     vec2 bwP=bwUV/.216;
     if(bwP.x>200.){
        float patina=clamp(2.*texture2D(map,bwP-vec2(224.,0.)).a-1.,.019,1.);
        diffuseColor.rgb*=patina*patina*vec3(.932,.901,.867);
     }else{
     vec2 crumb=texture2D(map,bwUV).rg;
     vec2 spread=texture2D(map,bwUV*.189).rg;
     vec2 grit=texture2D(map,vec2(bwUV.y,-bwUV.x)*.513).rg;
     float scuff=.596*spread.g+.246*grit.g+.158*crumb.g;
     float cuts=1.-smoothstep(.233,.321,scuff);
     float tone=(crumb.x*1.64)*(.721+.576*scuff+.128*(spread.x-.555)+.24*(grit.x-.56));
     diffuseColor.rgb*=tone*mix(vec3(1.),vec3(.896,.814,.754),cuts);
     // Only Greeley's plaza uses the positive offset. Garden UVs are in
     // survey coordinates. Herald has its own court and asphalt divisions.
     if(bwP.x>70.||bwP.x< -200.){
        bool park=bwP.x< -200.;
        vec2 at=park?(bwP+vec2(326.,823.))*vec2(4.625,6.75)+vec2(286.,0.):
             (bwP+vec2(-120.,77.))*vec2(4.625,6.75)+vec2(434.,0.);
        vec2 uvA=vec2(at.x,512.-at.y)/512.;
        float ash=texture2D(map,uvA).b;
        vec2 bs=park?vec2(.268,.125):vec2(3.873,3.957);
        vec2 pq=bwP/bs;
        if(park)pq.x+=mod(floor(pq.y),2.)*.5;
        vec2 edges=(.5-abs(fract(pq)-.5))*bs;
        float gap=park?.0053:.007;
        float aa=max(.0008,.57*max(fwidth(bwP.x),fwidth(bwP.y)));
        float seam=1.-smoothstep(gap-aa,gap+aa,min(edges.x,edges.y));
        float dark=park?.468:.252;
        float pigment=fract(dot(floor(pq),vec2(.61973,.35621)));
        float damp=1.-smoothstep(0.,.212,min(edges.x,edges.y));
        vec3 tint=park?vec3(.564,.605,.649):vec3(.994,.985,.963);
        diffuseColor.rgb*=tint*(.929+.12*pigment)*(1.-(dark*seam*min(1.,gap/aa)+damp*.037))*(.08+.92*ash);
     }
     }
   `)
 }
 const lathe=(p,n)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n)
 const pail=lathe([[.254,0],[.263,.053],[.318,.064],[.321,.101],[.475,.58],[.491,.699],[.484,.727],[.512,.741],[.509,.801],[.481,.821],[.454,.806],[.45,.721]],12)
 const tray=lathe([[.043,-.209],[.162,-.178],[.293,-.061],[.306,-.024],[.304,.006]],10)
 function cascade(K,x,y,z,i,w){
   // Stagger the skirt around the lip, including inward-facing bunches on
   // the rear side. The pendulous stems can be read below the heads.
   const a=i*2.449
   bouquet(K,x,y,z,w*1.248,w*.821,0,a)
   for(let t=0;t<4;t++){
     const d=a+t*1.57079,h=.36+.052*sin(t*17+i)
     bouquet(K,x+sin(d)*w*.354,y+h*.104,z+cos(d)*w*.354,w*.853,w*h*1.298,(t+i*2)%3?4:2,d+.347)
     tendrils(K,x+sin(d)*w*.517,y+.02,z+cos(d)*w*.517,w*.503,d)
   }
 }
 function urn(K,x,y,z,j){
   const a=j*1.368
   K.add(pail,j%3===2?0x887d6b:0x4c4d49,M.makeTranslation(x,y,z))
   K.rod(x,y+.727,z,x,y+.755,z,.455,0x423125,12)
   bouquet(K,x,y+.769,z,1.057,.774,1+(j%4),a,j%5!==1)
   cascade(K,x,y+.764,z,j,1.02)
 }
 function hanging(K,x,y,z,i,yaw){
   K.group(x,y,z,yaw,()=>{
     const rod=(x,y,z,u,v,w,d)=>K.rod(x,y,z,u,v,w,d,0x273632,4)
     rod(0,-.461,0,.521,-.022,0,.016)
     rod(0,.067,0,.731,.052,0,.022)
     rod(.731,.052,0,.713,-.039,0,.014)
     for(let t=0;t<3;t++){
        const a=t*tau/3
        rod(.713,-.036,0,.713+.273*sin(a),-.574,.273*cos(a),.0065)
     }
     K.add(tray,0x303630,M.makeTranslation(.713,-.569,0))
     cascade(K,.713,-.562,0,i,.821)
   })
 }
 // Eight taut ribs carry a shallow sag between seams. Keep the hem open
 // underneath and give the upper vent its own overlapping crown.
 const fabric=(()=>{
   const p=[],tri=[],n=16
   const row=(r,h,drop)=>{
     const base=p.length/3
     for(let j=0;j<n;j++){
       const t=j*tau/n,d=j%2
       const x=r*(1-.07369*d)
       p.push(x*sin(t),h-d*drop,x*cos(t))
     }
     return base
   }
   const flare=(a,b)=>{
     for(let j=0;j<n;j++){
        const t=(j+1)%n
        tri.push(a+j,b+j,b+t,a+j,b+t,a+t)
     }
   }
   const peak=row(.016,.507,.002),vent=row(.253,.429,.014)
   const top=row(.211,.398,.011),outer=row(1,0,.026),hem=row(1,-.07,.047)
   flare(peak,vent);flare(top,outer);flare(outer,hem)
   const mesh=index=>{
      const f=new T.BufferGeometry()
      f.setAttribute('position',new T.Float32BufferAttribute(p,3))
      f.setIndex(index);f.computeVertexNormals()
      return f
   }
   return [mesh(tri),mesh([...tri].reverse())]
 })()
 function awning(K,h,r,tint,under){
   M.makeScale(r,1,r).setPosition(0,h,0)
   K.add(fabric[0],tint,M)
   K.add(fabric[1],under,M)
 }
 // The cover coordinates follow the underlying triangles. The positive
 // UV tag selects their original foundry marks from the same bound map.
 function iron(K,material,height,x,z,w,d,angle,kind){
   const q=kind?new T.PlaneGeometry(1,1,4,4):new T.CircleGeometry(.5,32)
   const {position:p,uv}=q.attributes
   const c=cos(angle),s=sin(angle)
   for(let i=0;i<p.count;i++){
      const u=p.getX(i)*w,v=-p.getY(i)*d
      const X=x+u*c+v*s,Z=z-u*s+v*c
      p.setXYZ(i,X,height(X,Z)+.006,Z)
      uv.setXY(i,224+((kind===1?256:0)+3+250*uv.getX(i))/512,1-((kind===2?256:0)+3+250*(1-uv.getY(i)))/512)
   }
   q.computeVertexNormals()
   K.add(q,material||binder);q.dispose()
 }
 own(binder,leaves,leafPage,aggregate,pail,tray,...cards,...fabric)
 return {binder,bouquet,tendrils,urn,hanging,cascade,awning,iron}
}
// Building, roof datum, storeys, color, kind, start/end edges and retail slices.
const sites=[
[
[1015619,24.3,7,ivory,'d',3,5,'PORCELANOSA'],
[1015620,19.1,5,sand,'n',2,3,'204  FIFTH'],
[1015621,20.9,5,ivory,'n',2,3,'NoMad  •  COFFEE'],
[1015618,49.1,12,sand,'a',9,10,'1121  BROADWAY|MAMA  MEZZE|GALLERY'],
[1086728,7.8,1,gray,'n',0,1,'1129'],
[1015625,61.7,16,ivory,'a',10,0,'LA PECORA BIANCA|RIZZOLI|RIZZOLI'],
[1015622,29,8,ochre,'a',9,10,'1130  BROADWAY'],
[1015624,80.5,20,gray,'g',2,4,'212  FIFTH|DESIGN'],
[1015623,47.1,11,clay,'a',7,8,'1132  BROADWAY'],
[1015645,33.7,9,ivory,'d',1,2,'ANITA|GELATO'],
[1015646,19.3,5,ochre,'n',0,1,'1145'],
[1015647,19.1,5,choc,'n',0,1,'BAGELS'],
[1015649,67.9,16,ivory,'a',9,13,'VIN SUR VINGT|1140 BROADWAY|FRENCH BISTRO'],
[1015648,15.7,4,sand,'a',0,2,'CAFÉ'],
[1015655,15.1,4,slate,'d',6,1,'PIZZA|1151'],
[1015654,81,20,clay,'a',8,13,'1148  BROADWAY|THE SMITH|THE SMITH'],
[1015657,43.1,12,sand,'n',3,0,'1155  BROADWAY|NoMad']
],[
[1080699,23,5,choc,'a',4,6,'PASTAGASM'],
[1080700,25,5,sand,'n',4,5,'1160  BROADWAY'],
[1090657,45.1,13,gray,'n',3,0,'1162'],
[1080713,18.5,5,clay,'n',4,5,'1164'],
[1015683,21,5,red,'a',1,2,'1161  BROADWAY|NoMad  •  HOME|BRASS|DESIGN|1175'],
[1015697,14.5,4,clay,'n',1,2,'1179'],
[1015696,7.4,2,choc,'n',0,1,'1177'],
[1015698,49.3,11,sand,'a',49,0,'1181  BROADWAY'],
[1080710,47.2,12,ivory,'m',8,10,'CECCONI’S|THE NED|THE NED'],
[1015727,21.2,5,sand,'a',5,8,'1178'],
[1015726,20.9,5,ivory,'a',2,3,'1180  BROADWAY'],
[1090462,19,4,slate,'t',3,4,'ZAYTINYA|THE RITZ-CARLTON|ZAYTINYA'],
[1015725,67.9,17,sand,'g',3,5,'1182|L’ADRESSE'],
[1015739,45.5,13,ivory,'a',8,10,'1186 BROADWAY|CAFFÈ|NoMad'],
[1015740,36.3,10,clay,'a',0,1,'1195|BROADWAY|KITCHEN']
],[
[1015759,36.1,8,marble,'m',8,9,'GILSEY HOUSE|1200'],
[1090443,16.1,3,slate,'t',5,6,'Virgin Hotels|1227 BROADWAY|EVERDENE|MARKET|Virgin Hotels'],
[1015758,17,5,sand,'n',5,7,'1204|CLOTH|NoMad'],
[1080722,6.2,1,ink,'n',1,2,'1212'],
[1080723,15.4,4,ivory,'a',4,6,'1214|DESIGN'],
[1079187,17.5,4,gray,'d',0,1,'BROADWAY|COFFEE'],
[1082273,68.3,16,slate,'d',6,8,'NoMad'],
[1015778,34.8,9,ochre,'n',12,14,'1218|KITCHEN|1224'],
[1078654,45.9,12,marble,'m',12,13,'BROADWAY|GRAND|1238'],
[1090786,37.8,9,gray,'t',1,2,'1241 BROADWAY|1241|COFFEE']
],[
[1015803,50.1,11,sand,'a',0,1,'1255|BROADWAY|DELI'],
[1015804,14.5,4,slate,'n',0,1,'1263'],
[1015834,29,7,gray,'a',3,0,'MIXUE|1271'],
[1015833,33.5,10,clay,'n',0,1,'1265|KITCHEN'],
[1015805,44.3,11,sand,'g',7,8,'1240 BROADWAY|KOREA TOWN|MARKET'],
[1087997,3.7,1,metal,'n',0,1,'PERROS  Y  VAINAS'],
[1015842,3.7,1,metal,'n',0,1,'RESTROOMS'],
[1015858,45.9,12,ivory,'a',8,10,'1270  BROADWAY|GREELEY|DINER'],
[1083630,60.8,17,sand,'m',6,7,'MARTINIQUE|CARNEGIE DINER'],
[1015859,87.7,25,sand,'g',5,9,'BROADWAY']
]]
// The two lists are separate to keep the shop entrances on the Broadway alignment.
const flanks={
1015619:[[0,2],[2,3]],1015620:[[0,1]],1015621:[[0,1]],1015618:[[10,11],[11,13]],1015625:[[8,10]],1015622:[[3,5]],
1015624:[[4,6],[6,8],[8,11]],1015623:[[1,3]],1015645:[[78,79]],1015649:[[7,9]],1015654:[[13,16],[16,19],[19,0]],
1015657:[[2,3]],1080699:[[2,4]],1015683:[[2,3]],1015698:[[6,8]],1080710:[[27,0]],1015727:[[3,5]],1090462:[[4,5]],1015739:[[10,14],[14,16]],1015740:[[3,0]],
1015759:[[5,6],[6,8],[3,5],[2,3]],1090443:[[6,7]],1080723:[[6,8],[8,0]],1079187:[[2,4]],1015778:[[8,12]],1078654:[[0,1]],1090786:[[0,1]],1015803:[[1,2],[2,3]],1015834:[[2,3]],1015805:[[3,7]],1015858:[[10,13],[13,15]],1083630:[[3,4],[4,6],[13,0]]}
const names=[...new Set(sites.flatMap(group=>group.flatMap(t=>t[7].split('|'))).concat(['NoMad   PIAZZA','GREELEY  SQUARE','PERROS  Y  VAINAS','RESTROOMS','BROADWAY','28 STREET','LA PECORA BIANCA','THE NED','GREELEY','HOTEL','RIZZOLI','AREA  PEDONALE']))]
const materials=(k,lod)=>{
 if(lod===2)return {}
 return {...paintSet(k,cache,shops),garden:window.BroadwayGarden(k)}
}
function shops(k,phase,own){
 const {T}=k,m={}
 const rnd=k.rng(111312)
 m.tiles=new Map()
 let atlas=k.tex(1536,2048,c=>{
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function tile(name,x,y,w,h,draw){
     m.tiles.set(name,[x,y,w,h])
     phase(function storefrontArt(){
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
     })
   }
   const dark='#241f1a',bronze='#906842',cream='#e6d4b7',light='#fae7c1',brass='#d9ad6d',stone='#a59077'
   c.textAlign='center';c.textBaseline='middle'
   names.forEach((name,i)=>tile(name,i%6*256,floor(i/6)*44,256,44,()=>{
     const bar=/NED|RIZZOLI|VINGT|PASTA|Virgin|MIXUE/.test(name),parlor=/ANITA|GELATO|PECORA|MEZZE/.test(name)
     let bg=bar?'#641516':parlor?'#dfedd6':/PIAZZA|GREELEY|RESTROOMS|CECCONI/.test(name)?'#174035':'#1c1d1c'
     let ink=parlor?'#254131':bar?'#ffe4b7':/SMITH|Virgin|RIZZOLI/.test(name)?'#fff9ec':'#ebd5ab'
     fill(0,0,256,44,bg);fill(0,1,256,1,'#faf5d755');fill(0,41,256,1,'#140d083f')
     c.font=(/ANITA|MEZZE|VINGT/.test(name)?'italic bold ':'bold ')+(/SMITH|PASTA|MIXUE|BROADWAY/.test(name)?'30px Arial':'31px Georgia')
     c.fillStyle=ink;c.fillText(name,128,23,232)
   }))
   // The 34th Street arcades use the remainder of the nameplate strip.
   // 88 legends end at x=1024 of the 15th row. Reserve its right edge
   // and the 108 px below it for emblems and the four poster cases.
   const sign=(i,x,y,w,h,word,bg,ink,font)=>{
      tile(i,x,y,w,h,()=>{
         fill(0,0,w,h,bg)
         c.fillStyle=ink;c.font=font;c.fillText(word,w*.5,h*.541,w*.928)
      })
   }
   tile(29,0,660,242,106,()=>{
      c.fillStyle='#162e52';c.beginPath();c.ellipse(121,53,118,50,0,0,tau);c.fill()
      c.strokeStyle='#d4d8d8';c.lineWidth=3;c.stroke()
      c.fillStyle='#fafdfb';c.font='bold 41px Arial';c.fillText('OLD NAVY',121,55,201)
   })
   sign(30,244,660,209,53,'t.j.maxx','#af1725','#f9faf4','bold 47px Arial')
   tile(31,244,714,209,53,()=>{
      fill(0,0,209,53,'#fa7025')
      c.fillStyle='#211b19';c.font='bold 38px Arial';c.fillText('moomoo',118,28,154)
      c.beginPath();c.arc(23,29,14,0,tau);c.fill()
      for(let s of S){
         fill(22+s*10,12,2.8,13,'#211b19')
         fill(21+s*6,26,3.4,4,'#fa7025')
      }
   })
   sign(32,455,660,286,53,'HERALD  TOWERS','#252828','#ebd9aa','bold 31px Georgia')
   sign(33,455,714,286,53,'50  WEST  34TH  STREET','#232321','#ccad73','bold 26px Georgia')
   sign(34,743,660,278,53,'Bath & Body Works','#193455','#f7f9fa','bold 33px Arial')
   sign(35,743,714,278,53,'DELIVERIES   33 STREET','#323735','#e0d4c2','bold 21px Arial')
   for(let j=0;j<4;j++)tile(36+j,1024+128*j,616,128,150,()=>{
      const pair=[['#283d5a','#dee6e9'],['#c1dfeb','#172d4b'],['#7d1721','#ffe4cb'],['#f2ba80','#502233']][j]
      const ink=pair[1],paper=pair[0]
      fill(0,0,128,150,paper)
      const word=(s,y,sz)=>{
         c.font='bold '+sz+'px Arial';c.fillStyle=ink;c.fillText(s,64,y,119)
      }
      if(j===1||j===2){
         // Patchwork seams, shaded piping, woven welt and a hanging ticket.
         const blue=j===1
         const tones=blue?['#182942','#234463','#345778','#476a83']:['#63283a','#b87036','#c69263','#cc9771']
         for(let t=0;t<7;t++){
            c.save();c.translate(4+18*t,43+6*cos(t));c.rotate((t-3)*.038)
            c.fillStyle=tones[t%4]
            c.beginPath();c.moveTo(-7,68);c.lineTo(-5,14);c.lineTo(2,0);c.lineTo(12,1);c.lineTo(21,41);c.lineTo(19,81);c.lineTo(-8,84);c.fill()
            fill(0,7,1.2,79,'#f2e6c864');fill(3,5,4,80,'#01112835')
            if(t===4){fill(6,15,6,13,'#ede2d3');fill(7,17,4,2,'#962f22')}
            c.restore()
         }
         fill(0,122,128,29,paper)
         word(blue?'DENIM':'THE EDIT',21,25)
         word(blue?'N E W   Y O R K':'F A L L   C O L L E C T I O N',137,10)
      }else{
         for(let t=0;t<16;t++)fill(0,t*7,128,3,t%2?'#4a87bb24':'#fff1cd1e')
         word(j?'new':'OLD',38,37)
         word(j?'season':'NAVY',75,41)
         fill(13,105,102,1.5,ink)
         word(j?'F I N D S':'B R O A D W A Y',124,11)
      }
   })
   for(let i=0;i<12;i++)tile(i,i%8*192,768+floor(i/8)*294,192,294,()=>{
     const arch=i>=8
     if(arch){c.beginPath();c.arc(96,96,95,PI,0);c.lineTo(191,294);c.lineTo(1,294);c.closePath();c.clip()}
     fill(0,0,192,294,'#29241d')
     let g=c.createLinearGradient(12,0,0,294),modern=i===6||i===7
     g.addColorStop(0,modern?'#8db7c6':'#7d929c');g.addColorStop(.63,modern?'#4c636e':'#41494c');g.addColorStop(1,'#21272b')
     fill(6,6,181,283,g)
     for(let q=0;q<5;q++){
       let x=6+36*q,h=modern?136:41+rnd()*108
       fill(x,h,36,289-h,'#311f1a55')
       for(let t=h+8;t<266;t+=30)fill(x+6,t,21,19,rnd()>.924?'#e6c99b72':'#0f151880')
     }
     let pale=i===3||i===11
     for(let t=0;t<2;t++)if(!modern){
       const w=84,x=10+t*86,h=i%3===1?21:rnd()*169
       fill(x,6,w,h,pale?'#d6cdbeb4':'#91897e51')
       for(let y=7;y<h;y+=5)fill(x,y,w,1.61,'#14101174')
       fill(x,h+4,w,3,'#eee6d364')
     }
     let frame=pale?'#ccc0a9':modern?'#35464d':'#29251f'
     for(let x of [6,184,...(modern&&i%2?[]:i%3===0?[56,134]:[95])]){fill(x-3,4,7,289,frame);fill(x-3,4,2,289,'#e2c39354')}
     for(let y of [6,290,...(modern?[]:arch?[96,182]:i%3===0?[77,166]:[139])]){fill(4,y-3,184,8,frame);fill(4,y-3,184,2,'#f8e6bc6f')}
     if(arch)for(let r=0;r<9;r++){
       c.beginPath();c.moveTo(96,95);c.lineTo(96+89*cos(r*PI/8),95-89*sin(r*PI/8));c.strokeStyle=frame;c.lineWidth=3;c.stroke()
     }
   })
   for(let i=0;i<4;i++)tile(12+i,768+192*i,1062,192,294,()=>{
     fill(0,0,192,294,stone)
     let g=c.createLinearGradient(0,0,192,294);g.addColorStop(0,'#cfbea9');g.addColorStop(.6,'#a58c6e');g.addColorStop(1,'#77624d')
     fill(6,6,180,282,g);fill(12,12,168,270,cream);fill(19,19,154,256,'#826856')
     c.shadowColor='#453326';c.shadowOffsetY=3
     c.translate(96,147)
     function ellipse(x,y,a,b,t,col){c.beginPath();c.fillStyle=col;c.ellipse(x,y,a,b,t,0,tau);c.fill()}
     for(let y of [-97,-61,61,97])for(let s of S){
       for(let t=-2;t<=2;t++)ellipse(41*s,y+t*6,23,6,s*t*.134,cream)
       ellipse(0,y,12,12,0,light)
     }
     for(let t=0;t<18;t++){
       c.rotate(PI/9);ellipse(0,47,7,22,.24,i%2?light:cream)
     }
     ellipse(0,0,33,33,0,cream);ellipse(0,0,23,23,0,stone);ellipse(-1,-1,15,15,0,light)
   })
   for(let i=0;i<6;i++)tile(16+i,256*i,1356,256,322,()=>{
     fill(0,0,256,322,i===4?'#7f735a':'#52382a')
     for(let j=0;j<6;j++){
       let y=32+j*45
       fill(0,y+30,256,8,dark);fill(0,y+34,256,4,bronze)
       for(let t=0;t<26;t++){
         let x=t*10,h=15+rnd()*24,col=['#733729','#daa94f','#655447','#e5d7be','#937345','#3c5048'][floor(rnd()*6)]
         if(i===0){
           fill(x,y+30-h,8,h,col);fill(x+2,y+36-h,4,3,light);fill(x,y+23,8,2,brass)
         }else if(i===1||i===4){
           fill(x+2,y+4,7,26,col);fill(x+4,y-7,3,14,col);fill(x+3,y+13,5,10,cream)
         }else if(t%3===0){
           fill(x,y-4,25,33,col);fill(x+7,y,12,7,light);fill(x+3,y+18,19,5,cream)
         }
       }
       fill(0,y-7,256,6,'#0a090a57')
     }
     if(i===1||i===2){
       const col=i===2?'#e7deba':'#b69063'
       fill(0,0,256,322,'#251b1a38')
       for(let x of [36,126,217]){
         fill(x,0,2,47,dark)
         c.beginPath();c.arc(x,49,15,PI,tau);c.fillStyle=brass;c.fill()
         c.beginPath();c.arc(x,49,10,0,PI);c.fillStyle='#fce2aa';c.fill()
       }
       fill(0,217,256,105,dark);fill(0,224,256,5,brass);fill(0,205,256,12,col)
       for(let x=8;x<243;x+=37){
         fill(x,179,27,26,col);fill(x+5,185,12,3,light);fill(x+4,197,16,4,bronze)
       }
     }else if(i===3){
       fill(0,0,256,322,'#756658')
       for(let j=0;j<17;j++){
         let x=j*15+4,y=rnd()*21+72
         c.fillStyle=['#62534d','#d1ae76','#40463e','#b8afa6','#9f724e'][floor(rnd()*5)]
         c.beginPath();c.moveTo(x,41);c.lineTo(x+17,y);c.lineTo(x+11,247);c.lineTo(x-6,249);c.lineTo(x-9,y);c.fill()
         fill(x+1,y+6,4,165,'#11060933')
       }
       fill(0,37,256,6,bronze);fill(0,272,256,49,dark);fill(0,252,256,7,stone)
     }else if(i===4){
       fill(0,0,256,322,'#40352d')
       for(let j=0;j<3;j++){
         let x=j*84+8
         fill(x,0,73,322,'#554f49')
         for(let y=35;y<306;y+=84){
           fill(x,y+62,74,7,'#342f29')
           fill(x+6,y+54,62,10,brass)
           fill(x+13,y+50,49,6,cream)
           for(let t=0;t<2;t++){
             let u=x+19+26*t
             fill(u-6,y+20,19,33,t?bronze:stone);fill(u+1,y+8,6,14,t?bronze:stone)
           }
         }
       }
     }else if(i===5){
       fill(0,0,256,322,'#36271caa')
       for(let x of [41,162]){
         fill(x,62,62,96,cream);fill(x+5,67,52,86,bronze)
         fill(x-12,211,86,63,'#805132');fill(x-17,210,95,6,light)
       }
     }
     fill(19,4,221,6,'#fff3cd')
   })
   for(let i=0;i<4;i++)tile(22+i,i*214,1678,214,364,()=>{
     const ground=['#163d45','#831929','#e3673a','#352b65'][i]
     fill(0,0,214,364,ground)
     c.fillStyle=i<2?'#799764':'#faa25d'
     for(let j=0;j<7;j++){
       c.beginPath();c.ellipse(46+j*22,233+j*22,48,11,-.54,0,tau);c.fill()
     }
     c.fillStyle='#fff8db';c.font='bold 45px Arial'
     c.fillText(['FLATIRON','34th St','NoMad','BROADWAY'][i],107,59,188)
     c.font='24px Arial'
     c.fillText(['N O M A D','PARTNERSHIP','P I A Z Z A','S H A R E D'][i],107,104,175)
     c.fillText(['N E W  Y O R K','NEW  YORK','BROADWAY','S T R E E T'][i],107,155,173)
   })
   tile(26,856,1678,170,364,()=>{
     fill(0,0,170,364,'#242329');fill(3,3,164,358,brass);fill(7,7,156,350,'#281f1d')
     c.fillStyle=light;c.font='bold 26px Georgia';c.fillText('NoMad',85,46,146)
     c.font='18px Georgia';c.fillText('L U N C H',85,86);c.fillText('D I N N E R',85,194)
     for(let y of [104,215])for(let j=0;j<6;j++){
       fill(19,y+j*12,60+rnd()*46,3,cream);fill(134,y+j*12,11,4,cream)
     }
     c.font='bold 21px Georgia';c.fillText('BROADWAY',85,326,135)
   })
   tile(28,1026,1678,276,276,()=>{
    c.translate(138,138)
    for(let [r,col] of [[133,dark],[129,light],[122,stone],[117,cream]]){
       c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
    }
    for(let i=1;i<=12;i++){
       c.rotate(PI/6);c.font='bold 21px Georgia';c.fillStyle=dark
       c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i-1],0,-97,42)
    }
    c.rotate(.9);fill(-4,-88,8,97,dark);c.rotate(-1.983);fill(-5,-69,10,84,dark)
   })
   tile(27,1302,1678,234,364,()=>{
     fill(0,0,510,364,'#344638')
     for(let x=0;x<510;x+=22)fill(x,0,8,364,'#567b55')
     c.fillStyle='#eae6c9';c.font='bold 50px Georgia';c.fillText('G R E E L E Y',117,111,211);c.fillText('S Q U A R E',117,209,211)
   })
 })
 m.atlas=new T.MeshBasicMaterial({map:atlas,alphaTest:.51})
 m.atlas.userData.noShadow=true
 // Clerestory glass shares the baked frame/roller atlas. Mirror the
 // facing buildings continuously along each wing. Keep the sash paint
 // and engraving independent of the changing angle of the reflected sky.
 if(!k.eco&&window.CityLocalGlass){
   const glass=m.hotelGlass=m.atlas.clone()
   own(glass)
   glass.customProgramCacheKey=()=>'herald-towers-arcades-1'
   glass.onBeforeCompile=s=>{
      window.CityLocalGlass(k,s,true)
      const vars='varying vec3 htPos, htN;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         htPos=(modelMatrix*vec4(position,1.)).xyz;
         htN=mat3(modelMatrix)*normal;`)
      s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 panel=(vMapUv*vec2(1536.,-2048.)+vec2(0.,1280.))/vec2(192.,294.);
         vec2 q=fract(panel);
         float rim=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
         vec3 n=normalize(htN),eye=normalize(htPos-cameraPosition);
         vec3 ray=reflect(eye,n);
         float facing=clamp(abs(dot(eye,n)),.113,1.);
         vec3 sky=mix(vec3(.064,.084,.096),vec3(.358,.422,.502),smoothstep(.024,.628,ray.y));
         vec3 seen=sky;
         #ifdef CITY_LOCAL_GLASS
            vec2 slope=vec2(dot(ray.xz,vec2(n.z,-n.x)),ray.y)/facing;
            seen=mirrorVista(htPos,n,slope,sky,sky,.819);
         #endif
         float grating=smoothstep(.014,.057,max(outgoingLight.r,outgoingLight.g));
         float blind=smoothstep(.224,.447,outgoingLight.r);
         float tint=fract(dot(floor(panel),vec2(.247,.683)));
         float angle=pow(1.-facing,2.43);
         vec3 glaze=seen*mix(vec3(.363,.427,.449),vec3(.703,.749,.816),angle);
         vec3 backing=outgoingLight*mix(.162+.108*tint,.492,blind);
         vec3 lite=backing+glaze*(1.-.474*blind);
         lite*=.54+.46*smoothstep(.021,.146,rim);
         outgoingLight=mix(outgoingLight*.738,lite,grating);
         #include <opaque_fragment>`)
   }
 }
 m.pane=k.finish('shopglass')
 if(!m.pane.transparent){
   m.pane=new T.MeshStandardMaterial({color:0x709fb3,transparent:true,opacity:.37,depthWrite:false,roughness:.3})
   own(m.pane)
 }
 m.light=new T.MeshBasicMaterial({color:0xffdfa5});m.light.userData.noShadow=true
 const brick=k.tex(384,384,c=>phase(function brickwork(){
  c.fillStyle='#c1b6ac';c.fillRect(0,0,384,384)
  for(let j=0;j<38;j++)for(let i=-1;i<12;i++){
    let x=(i+.5*(j%2))*32,y=j*384/38,v=167+rnd()*86
    c.fillStyle='rgb('+v+','+(v-3)+','+(v-5)+')';c.fillRect(x,y,30.73,9.324)
    c.fillStyle='#45352354';c.fillRect(x,y,30.67,.94)
   }
 }))
 brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.setScalar(.381)
 m.brick=new T.MeshStandardMaterial({map:brick,vertexColors:true})
 own(m.brick,m.atlas,m.light,brick,atlas)
 return m
}
function build(k,b,lod,index){
 const {T,box:B,group:G,rod:R}=k,m=materials(k,lod),near=lod===0,fine=near&&!k.eco,far=lod===2
 const decks=window.CityLandmarkRoofs?.(k,lod,true)
 const temp=new Map(),M=new T.Matrix4(),V=new T.Vector3(),C=new T.Color(),pl=new T.PlaneGeometry(),trim=new T.BoxGeometry()
 trim.setIndex(Array.from(trim.index.array).slice(12,30))
 const offset=(x,z)=>[X+x*cos(A)+z*sin(A),Z-x*sin(A)+z*cos(A)]
 const ground=(x,z)=>k.height?.(...offset(x,z))||0
 const local=([x,z])=>CityGeo.rotate(x-X,z-Z,-A)
 const cap=(x,y,z,w,h,d,c)=>k.add(trim,c,M.makeScale(w,h,d).setPosition(x,y,z))
 function card(x,y,z,w,h,c,a=0,key){
  let g=pl
  if(key!==undefined){
   if(!temp.has(key)){
    let [u,v,l,d]=m.tiles.get(key),f=pl.clone(),uv=f.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(u+1.29+(l-2.58)*uv.getX(i))/1536,1-(v+1.29+(d-2.58)*(1-uv.getY(i)))/2048)
    temp.set(key,f)
   }
   g=temp.get(key)
  }
  M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z);k.add(g,c,M)
 }
 const art=(key,x,y,z,w,h,a=0)=>card(x,y,z,w,h,m.atlas,a,key)
 const column=(x,z,y,h,r,c,n=8)=>R(x,y,z,x,h,z,r,c,n)
 const q=new T.BufferGeometry(),vertices=new Float32Array(12),uvs=new Float32Array(8),tints=new Float32Array(12)
 q.setAttribute('position',new T.BufferAttribute(vertices,3));q.setAttribute('uv',new T.BufferAttribute(uvs,2));q.setAttribute('color',new T.BufferAttribute(tints,3))
 q.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,color,brick=false){
   vertices.set(a);vertices.set(b,3);vertices.set(c,6);vertices.set(d,9)
   q.computeVertexNormals()
   if(brick){
     C.setHex(color)
     for(let i=0;i<4;i++)C.toArray(tints,3*i)
     if(brick==='plaza'){
       const tag=index===3&&a[0]>-200?128:0
       uvs.set([a[0]+tag,a[2],b[0]+tag,b[2],c[0]+tag,c[2],d[0]+tag,d[2]])
     }
     else{
       const w=hypot(a[0]-b[0],a[2]-b[2])
       uvs.set([0,a[1],w,b[1],w,c[1],0,d[1]])
     }
   }
   k.add(q,brick==='return'?k.longWall:brick==='plaza'?m.garden.binder:brick?m.brick:color)
 }
 function mass(p,y,h,c,mask={},brick=false,roof=gray,returns,id,secondary=false){
   if(!id||!decks?.plate(p,h,id,secondary?{plant:false,secondary:true}:undefined)){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,h,z]),3))
     g.setAttribute('uv',new T.Float32BufferAttribute(p.flat(),2))
     g.setIndex(T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse())
     g.computeVertexNormals();k.add(g,roof)
   }
   for(let i=0;i<p.length;i++){
     let [a,b]=p[(i+1)%p.length],[u,v]=p[i],t=mask[i]??y
     if(hypot(a-u,b-v)<.001)continue
     // Keep the opening rhythm across the exposed party-wall returns
     // in flight. Already modelled shop fronts retain their own window film.
     const W=hypot(a-u,b-v)
     const panel=returns&&k.longWall&&h>8.1&&W>5.6&&
       (far||!returns.some(([l,d])=>l<d?i>=l&&i<d:i>=l||i<d))
     // A single profile supplies the room depth and local reflections
     // for the full-height returns, without adding one card per sash.
     const floor=max(4.58,t+.377),head=h-.422
     let used=false
     if(panel&&decks&&!far&&head-floor>2.56){
       const shade=c===clay?3:c===choc?6:c===red?1:c===ochre?8:c===ivory?16:c===slate?28:c===gray?20:19
       G((u+a)*.5,0,(v+b)*.5,atan2(b-v,u-a),()=>{
         used=decks.panel(0,(head+floor)*.5,0,W,head-floor,max(1,round((head-floor)/3.83)),id,h>36?4:3,shade)
       })
     }
     if(used){
       face([a,t,b],[u,t,v],[u,floor,v],[a,floor,b],c,brick)
       face([a,head,b],[u,head,v],[u,h,v],[a,h,b],c,brick)
     }else face([a,t,b],[u,t,v],[u,h,v],[a,h,b],c,panel?'return':brick)
   }
 }
 const edge=([a,b],[u,v],fn)=>G((a+u)*.5,0,(b+v)*.5,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 function arc(x,y,r,h,z,c,n=8){
   for(let i=0;i<n;i++){
    const f=(j,s)=>[x+cos(j*PI/n)*(r+s),y+sin(j*PI/n)*(h+s),z]
    face(f(i,0),f(i,.152),f(i+1,.152),f(i+1,0),i%2?c:ivory)
   }
 }
 const settings=(key)=>{
   if(/RIZZOLI/.test(key))return [ox,brass,16]
   if(/NED|VIN SUR VINGT|Virgin|MIXUE|PASTA|PIZZA|BISTRO|DELI/.test(key))return [ox,gold,17]
   if(/ANITA|GELATO|LA PECORA|MEZZE|CAFÉ|BAGELS|COFFEE|CAFFÈ/.test(key))return [0xb4c8a2,jade,18]
   if(/CECCONI|ADRESSE|ZAYTINYA|EVERDENE|KITCHEN/.test(key))return [teal,brass,17]
   if(/BROADWAY|FIFTH|1241|1151|1180|1182|DESIGN|MARKET|BRASS/.test(key))return [ink,coffee,20]
   if(/SMITH|DINER/.test(key))return [metal,ivory,17]
   if(/GILSEY|GRAND|CARLTON|MARTINIQUE/.test(key))return [navy,brass,17]
   return [black,brass,21]
 }
 const black=0x222222
 function shop(key,W,F,id,main){
   const [c,trimColor,tile]=settings(key),H=min(3.451,F-1.004),d=W-.274
   const canopy=/NED|CARLTON|MARTINIQUE|Virgin/.test(key),books=key==='RIZZOLI',dining=tile===17||tile===18
   if(d<.3)return
   if(!near||!main){
     if(!far&&d>1.6){
       art(tile,0,H/2,.043,d-.171,H-.421)
       art(key,0,H+.408,.089,d-.16,.588)
       if(near)for(let t of S)cap(t*W*.5,F*.473,.053,.296,F*.972,.259,ivory)
     }
     return
   }
   const n=max(1,round(d/2.41)),step=d/n,door=floor((n-1)*.5)
   B(0,.031,-.453,W,.512,1.42,slate)
   B(0,F-.326,-.377,W,.831,1.478,metal)
   cap(0,H+.274,.134,W,.787,.414,c)
   if(id!==1015647&&id!==1015655)art(key,0,H+.297,.356,min(6.754,d-.093),.562)
   cap(0,F-.109,.194,W,.145,.635,trimColor)
   for(let s of S){
     const x=W*.5*s
     B(x,F*.451,-.345,.303,F*1.137,1.386,metal)
     cap(x-s*.071,F*.474,.173,.138,F*.998,.435,trimColor)
     cap(x-s*.089,.476,.233,.173,1.284,.433,c)
   }
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*step
     if(j===door){
       B(x,H*.5,-.726,step,H,.163,ink)
       B(x,.044,-.302,step,.103,1.066,gray)
       for(let s of S){
         const u=x+s*step*.243
         B(x+s*step*.479,H*.5,-.281,.128,H,.943,c)
         card(u,H*.498,-.636,step*.429,H*.846,smoke)
         card(u,H*.498,-.608,step*.414,H*.834,m.pane)
         cap(x+s*.111,1.273,-.548,.048,.686,.073,gold)
       }
       cap(x,H-.113,-.228,step,.258,1.065,c)
     }else{
       art(tile,x,H*.49,-1.008,step,H)
       card(x,H*.558,.008,step-.027,H-.416,m.pane)
       cap(x,.259,.076,step,.503,.306,c)
       cap(x,2.569,.039,step,.089,.148,trimColor)
       cap(x,2.785,-.682,step*.794,.076,.126,m.light)
       if(books){
         for(let t of S){
           const u=x+t*step*.224
           cap(u,.752,-.347,step*.428,.553,.604,choc)
           cap(u,1.048,-.351,step*.451,.064,.66,gold)
           for(let q=-2;q<=2;q++){
             let v=u+q*.155
             card(v,1.258,-.14,.151,.413,[sand,ox,jade,navy,ivory][q+2])
             card(v,1.334,-.129,.121,.067,cream)
           }
         }
       }else if(dining){
         cap(x,.827,-.462,step,.794,.636,choc)
         cap(x,1.25,-.436,step,.093,.74,ivory)
         if(fine){
           column(x,-.546,2.267,2.813,.011,coffee,4)
           column(x,-.546,2.161,2.292,.099,brass,6)
           column(x,-.546,2.104,2.164,.121,m.light,7)
         }
         if(fine)for(let t=-2;t<=2;t++){
           const u=x+step*t*.181
           cap(u,1.362,-.248,.154,.159,.14,cream)
           card(u,1.46,-.231,.168,.142,t%2?red:tan)
         }
       }else if(tile===20&&fine){
         B(x,.424,-.487,step*.684,.496,.613,coffee)
         B(x,.681,-.485,step*.723,.063,.631,ivory)
         for(let t of S){
           cap(x+t*.45,.972,-.441,.427,.539,.341,t<0?gold:cream)
           cap(x+t*.45,1.131,-.254,.241,.079,.041,brass)
         }
       }else if(/CLOTH|RETAIL/.test(key))art(19,x,1.374,-.288,step*.866,1.978)
       else{
         cap(x,.536,-.449,step*.735,.214,.601,choc)
         cap(x,1.221,-.384,step*.422,1.116,.141,id%3?teal:ox)
         art(key,x,1.426,-.292,step*.388,.122)
         for(let t of S)cap(x+t*.266*step,.857,-.387,step*.083,.474,.17,brass)
       }
     }
     cap(x-step*.5,H*.497,.067,.087,H,.157,trimColor)
   }
   if(canopy){
     B(0,3.064,1.24,d,.187,2.476,c)
     cap(0,3.107,2.473,d,.45,.116,c)
     art(key,0,3.096,2.549,d*.776,.317)
     for(let t of S)R(t*d*.412,4.616,.201,t*d*.412,3.186,2.48,.023,brass,5)
   }else if(dining||books){
     let h=H-.164
     B(0,h,.746,d,.057,1.401,c,0,.316)
     cap(0,h-.339,1.426,d,.276,.064,c)
     art(key,0,h-.337,1.472,min(3.91,d*.812),.214)
     if(tile===18||books){
       const count=ceil(d/.37)
       for(let j=0;j<count;j++){
         const x=(j+.5-count*.5)*d/count
         B(x,h+.034,.752,d/count*.53,.024,1.356,ivory,0,.315)
         card(x,h-.329,1.466,d/count*.535,.247,ivory)
       }
     }
     if(fine&&d>3.979){
       B(d*.36,1.354,.253,.648,1.321,.152,choc)
       art(26,d*.36,1.355,.341,.594,1.258)
       // Blade signs are hung above clear head height, beside the valance.
       if(d>5.31&&tile!==18&&id%2===0){
         const u=-d*.421
         R(u,3.667,.337,u,3.667,1.53,.024,trimColor,5)
         B(u,3.478,1.112,.079,.33,.884,c)
         for(let s of S)art(key,u+.046*s,3.479,1.112,.861,.247,s*PI/2)
       }
     }
   }
 }
 function upper(w,F,H,n,id,c,kind,key,main){
   if(n<2)return
   const modern=kind==='t',french=kind==='m',classic=kind==='a'||french,gothic=kind==='g',head=french?H-min(8.34,H*.196):H
   const floors=french?n-2:n,step=(head-F)/(floors-1),bays=max(1,round(w/(modern?4.183:classic?3.09:2.946))),W=w/bays
   const band=(y,h,d,col)=>cap(0,y,.051,w+.108,h,d,col)
   band(F,.287,.687,modern?slate:ivory)
   band(head-.136,.402,.844,modern?ink:ivory)
   if(near&&main&&!modern){
     band(head-.623,.169,.677,coffee)
     band(head+.152,.231,1.06,ivory)
     if(floors>4){
       band(F+step-.039,.201,.442,ivory)
       band(head-step*2-.181,.239,.598,ivory)
     }
     if(classic&&fine){
       let q=ceil(w/.674)
       for(let j=0;j<q;j++)cap((j+.5-q*.5)*w/q,head-.486,.16,.182,.57,.426,ivory)
     }
   }
   if(french){
     const h=H-head
     band(head+h*.774,.181,.828,coffee)
     band(H,.297,.622,slate)
     for(let j=0;j<bays;j++){
       let x=(j+.5-bays*.5)*W
       art(8+j%4,x,head+h*.399,.362,W*.546,h*.491)
       if(near){
         cap(x,head+h*.379,.126,W*.592,h*.524,.384,ink)
         cap(x,head+h*.148,.204,W*.656,.216,.599,ivory)
         for(let s of S)cap(x+s*.32*W,head+h*.362,.199,.171,h*.484,.481,ivory)
         if(main)arc(x,head+h*.535,W*.293,h*.136,.421,ivory)
       }
     }
   }
   for(let i=0;i<bays;i++){
     const x=(i+.5-bays*.5)*W,regular=classic||gothic
     if(near&&(main||classic)&&n>3){
       if(gothic||i%2===0){
         cap(x-W*.5,head*.48+F*.52,.046,.267,(head-F)*.933,.213,regular?ivory:c)
         cap(x-W*.5,head-.831,.079,.373,.481,.413,ivory)
       }
       if(main&&fine&&classic)art(12+i%4,x,F+step+.011,.076,W*.592,.814)
     }
     if(near&&classic&&main){
       let u=x-W*.5
       for(let [h,t] of [[F+.289,.301],[F+step-.478,.216],[head-step*2+.413,.396]]){
          if(t===.396&&floors<6)continue
          cap(u,h,.149,.394,t,.367,ivory)
          cap(u,h+.502*t,.175,.538,.093,.441,ivory)
       }
       if(french||id===1015625){
         for(let j=0;j<floors-1;j++){
           let y=F+j*step
           cap(u,y+step*.476,.163,.254,step-.227,.269,ivory)
           if(fine)art(13,x,y+.009,.184,W*.447,.661)
           cap(u,y+.20,.223,.416,.334,.276,ivory)
           cap(u,y+step-.29,.202,.392,.271,.39,ivory)
           if(french)cap(x,y+.123,.19,W,.206,.448,ivory)
         }
       }
     }
     for(let j=0;j<floors-1;j++){
       const h=step*(modern?.817:classic?.657:.623),ar=classic&&(j===0||j===floors-2||j===1&&french)
       const u=W*(modern?.962:regular?.643:.599),y=F+(j+.5)*step
       const image=modern?6+i%2:ar?8+(i+j)%4:(j+i+id)%6
       art(image,x,y,.084,u,h)
       if(!near)continue
       if(main&&j<3||classic&&(j===0||j===floors-2)){
         cap(x,y-h*.5-.044,.101,u+.219,.141,.292,ivory)
         if(ar&&fine){
           arc(x,y+h*.174,u*.5,h*.326,.154,ivory,7)
           cap(x,y+h*.496,.158,.244,.286,.201,ivory)
         }else if(!ar)card(x,y+h*.5+.076,.109,u+.218,.182,sand)
       }else if(main&&!modern)card(x,y-h*.5-.064,.107,u+.093,.103,ivory)
     }
   }
   if(main&&fine&&n>3&&n<8&&w>5.5&&w<14){
     for(let j=0;j<floors-1;j++){
       let y=F+j*step+.462
       cap(0,y,.651,3.473,.113,1.214,iron)
       for(let t of [-1,1])card(0,y+.624+.294*t,1.273,3.471,.044,iron)
       for(let t=-7;t<=7;t++)card(t*.232,y+.475,1.279,.036,.926,iron)
       if(j<floors-2){
         B(0,y+step*.502,.794,hypot(2.261,step),.161,.112,iron,0,0,(j%2?1:-1)*atan2(step,2.261))
         for(let q=1;q<9;q++)cap((j%2?1:-1)*(q/9-.5)*2.261,y+step*q/9,.711,.273,.071,.631,iron)
       }
     }
   }
 }
 const iron=0x222623
 function tower(id,x,z,w,d,y,h,n,angle,type){
   G(x,0,z,angle,()=>{
    B(0,(h+y)/2,0,w,h-y,d,type===1?smoke:slate)
    if(decks)decks.box(0,0,w+.44,d+.44,h-.069,h+.539,gray,id,{type:7,year:2019})
    else B(0,h+.235,0,w+.44,.608,d+.44,gray)
    if(far&&!decks)return
    for(let i=0;i<4;i++){
      const front=i%2?d:w,side=(i%2?w:d)*.5
      G(0,0,0,i*PI/2,()=>{
       const bays=ceil(front/(type===1?3.78:4.109)),W=front/bays,step=(h-y)/n
       const glazed=decks?.panel(0,(h+y)*.5,side+.045,front,h-y,n,id,type===1?6:7,type===1?19:17)
       if(far)return
       for(let j=0;j<bays;j++){
        let t=(j+.5-bays*.5)*W
        if(!glazed)for(let f=0;f<n;f++)art(6+(f+j)%2,t,y+step*(f+.5),side+.044,W-.089,step-.247)
        if(near)cap(t-W*.5,(h+y)*.5,side+.084,type===1?.336:.136,h-y,.212,type===1?gray:metal)
       }
       if(near)for(let f=1;f<n;f++)cap(0,y+step*f,side+.087,front,type===1?.361:.182,.267,type===1?gray:blue)
      })
    }
   })
 }
 const blue=0x546974
 function crown(id,H,c){
   function house(x,z,w,d,y,h,color,angle=0){
     if(!decks){B(x,y+h*.5,z,w,h,d,color,angle);return}
     G(x,0,z,angle,()=>{
       decks.box(0,0,w,d,y,y+h,color,id,{zinc:true,type:6})
       for(let j=0;j<4;j++){
         const W=j%2?d:w,D=j%2?w:d
         G(0,0,0,j*PI*.5,()=>{
           if(h>7.7&&W>7){
             if(k.longWall)face([-W*.5,y,D*.5+.042],[W*.5,y,D*.5+.042],[W*.5,y+h,D*.5+.042],[-W*.5,y+h,D*.5+.042],color,'return')
           }else if(!far&&W>8&&h>1.99){
             // Setback motor room intake with individual louver blades.
             const L=min(7.89,W*.64)
             card(0,y+h*.52,D*.5+.043,L,min(1.42,h*.55),slate)
             for(let t=-2;t<=2;t++)card(0,y+h*.52+t*.233,D*.5+.069,L,.057,gray)
           }
         })
       }
     })
   }
   if(id===1090462){
     G(-200.83,0,-468.51,.368,()=>{
       for(let i=-3;i<=3;i++)for(let s of S)B(i*2.972,H+4.641,13.21*s,.595,9.332,.674,gray)
       B(0,H+3.898,0,14.421,8.039,10.413,slate)
     })
     tower(id,-200.83,-468.51,19.435,31.31,H+8.75,152.76,31,.368,1)
     house(-201.9,-468.1,12.32,14.78,152.6725,2.023,slate,.368)
   }else if(id===1090443){
     tower(id,-245.68,-560.723,35.09,17.34,H,152.1,35,.002,2)
     house(-246.3,-562.4,19.6,9.91,151.947,3.52,gray)
     if(!far)for(let t of S)art('Virgin Hotels',-245.68,148.64,-560.723+t*8.973,21.7,3.418,t>0?0:PI)
   }else if(id===1090786){
     tower(id,-275.62,-653.871,28.143,24.263,H,65.33,6,.005,1)
     tower(id,-276.96,-653.616,22.73,21.57,65.33,92.37,6,.005,1)
     tower(id,-277.67,-653.463,17.945,17.361,92.37,106.44,3,.005,1)
   }else if(id===1015805){
     tower(id,-237.83,-718.962,27.57,40.124,H,137.82,26,.368,2)
     house(-238.84,-719.5,17.16,29.2,137.7975,5.061,slate,.368)
   }else{
     const blocks={
       1015624:[[-63.35,-266.62,35.9,9.43,4.1],[-66.61,-266.32,16.61,7.68,6.32],[-65.2,-266.56,8.732,6.21,10.22]],
       1015625:[[-127.7,-264.9,17.71,15.01,3.11]],1015645:[[-139.1,-303.73,15.94,8.16,6.42]],1015654:[[-80.3,-336.01,49.62,14.759,4.119],[-73.2,-339.94,19.2,7.24,5.933]],
       1015657:[[-153.3,-344.9,10.55,12.54,6.83]],1080710:[[-132,-418.85,17.298,20.6,3.4],[-131.4,-414.27,10.232,14.44,6.892]],
       1015739:[[-150.2,-505.25,35.53,9.12,3.56]],1015759:[[-175.26,-547.3,16.94,12.656,4.612]],
       1083630:[[-263.45,-775.31,15.82,10.34,11.61]]
     }
     for(let [x,z,w,d,h] of blocks[id]||[])house(x,z,w,d,H,h,c)
   }
 }
 // Relative to BIN 1015859 vertex 11. Roof cuts in metres from the
 // local NYC OTI CityGML plates, articulated to the nearest centimetre.
 const mcalpinRoof=[
    [21.3,73.2,[
       0.11,16.39,37.4,16.31,37.42,22.12,0.91,22.18,7.11,37.94,37.37,37.94,37.36,44.14,9.23,44.23,
       15.41,59.97,61.01,59.89,60.97,30.01,56.1,30.03,56.11,30.48,52.55,30.49,52.53,24.65,52.51,14.45,
       60.96,14.4,60.95,-0.09,-0.02,0]],
    [73.2,87.7,[
       0.11,16.39,37.4,16.31,37.42,22.12,0.91,22.18,7.11,37.94,37.37,37.94,37.36,44.14,9.23,44.23,
       15.41,59.97,61.01,59.89,61,44.84,50.59,44.87,50.55,39.72,60.98,39.72,60.97,30.01,56.1,30.03,
       56.11,30.48,52.55,30.49,52.51,14.45,60.96,14.4,60.95,-0.09,-0.02,0]],
    [87.7,91.9,[
       29.19,15.32,29.19,16.33,37.4,16.31,37.42,22.12,0.91,22.18,7.11,37.94,37.37,37.94,37.36,44.14,
       9.23,44.23,15.41,59.97,61.01,59.89,61,44.84,50.59,44.87,50.55,39.72,60.98,39.72,60.97,30.01,
       56.1,30.03,56.11,30.48,52.55,30.49,52.53,24.65,52.51,14.45,60.96,14.4,60.95,2.18,4.76,2.26,
       4.77,3.66,2.64,3.66,2.64,12.09,1.01,12.09,1.01,15.37]],
    [91.9,93.6,[
       37.39,14.47,37.41,24.63,5.56,24.65,9.16,34.79,8.56,34.77,8.55,36.2,13.75,36.22,13.75,35.52,
       37.37,35.49,37.38,46.4,45.21,46.37,45.23,48.8,19.37,48.86,19.37,55.97,25.04,55.96,25.05,59.29,
       27.83,59.29,27.82,55.88,45.25,55.86,45.26,59.91,61.01,59.89,61,44.84,50.59,44.87,50.55,39.72,
       60.98,39.72,60.97,30.01,56.1,30.03,56.11,30.48,52.55,30.49,52.53,24.65,49.45,24.64,49.43,14.41,
       45.39,14.43,45.4,11.91,51.79,11.88,51.79,9.8,54.43,9.79,54.43,6.83,51.65,6.84,51.63,5.92,
       45.39,5.92,45.4,6.2,34.85,6.23,34.85,4.72,10.17,4.78,10.19,11.42,17.75,11.42,17.78,13.6,
       22.82,13.58,22.84,11.41,30.96,11.41,30.98,14.47]],
    [93.6,95.8,[
       37.39,14.47,37.41,24.63,5.56,24.65,9.16,34.79,8.56,34.77,8.55,36.2,13.75,36.22,13.75,35.52,
       37.37,35.49,37.38,46.4,45.21,46.37,45.26,59.91,61.01,59.89,61,44.84,50.59,44.87,50.55,39.72,
       60.98,39.72,60.97,30.01,56.1,30.03,56.11,30.48,52.55,30.49,52.53,24.65,49.45,24.64,49.43,14.41,
       45.39,14.43,45.4,11.91,51.79,11.88,51.79,9.8,54.43,9.79,54.43,6.83,51.65,6.84,51.63,5.92,
       45.39,5.92,45.4,6.2,34.85,6.23,34.85,4.72,10.17,4.78,10.19,11.42,30.96,11.41,30.98,14.47]],
    [95.8,99.8,[
       45.39,14.43,45.37,11.12,39.19,11.1,39.2,26.4,8.04,26.41,10.48,34.09,39.33,34.06,39.33,44.76,
       43.44,44.74,43.44,34.05,41.42,34.05,41.42,32.23,39.64,32.22,39.63,30.51,45.02,30.48,45.02,41.18,
       46.24,41.17,46.26,44.86,45.22,44.87,45.26,59.91,61.01,59.89,61,44.84,50.59,44.87,50.55,39.72,
       60.98,39.72,60.97,30.01,56.1,30.03,56.11,30.48,52.55,30.49,52.53,24.65,45.4,24.63]],
    [95.8,99.8,[
       22.84,11.41,34.86,11.4,34.85,4.72,10.17,4.78,10.19,11.42]],
    [99.8,102.4,[
       56.1,30.03,56.12,33.15,53.69,33.18,53.7,39.72,60.98,39.72,60.97,30.01]],
    [99.8,102.4,[
       52.53,24.65,45.02,24.63,45.02,30.48,52.55,30.49]],
    [99.8,102.4,[
       61,44.84,57.72,44.85,57.73,47.94,56.34,47.95,56.35,50.48,58.14,50.51,58.15,54.86,61,54.84]],
    [102.4,104.5,[
       52.53,24.65,45.02,24.63,45.02,30.48,52.55,30.49]]
 ]
 // McAlpin Hotel. The Broadway wall changes course twice and the last
 // four survey vertices of each light well align with its three wings.
 // Keep these individual runs. One long chord cuts through the middle
 // wing and hides the windows more than a metre behind the shell.
 function mcAlpin(p,H,Y){
   const id=1015859,roof=21.3,wall=0xcac1ae,field=0xb17c62
   const bands=[[11,16,11],[9,11,3],[8,9,1],[7,8,3],[6,7,1],[5,6,3],[1,5,8]]
   const notches=new Set([6,8]),mask={}
   if(near)for(let i=1;i<16;i++)mask[i]=5.417
   mass(p,-1.93,roof,wall,mask)
   // The W 33rd and W 34th street walls continue through two full tiers.
   // Across those tiers preserve the row of rear airshafts, and skin
   // only the five uninterrupted streetside faces with authored windows.
   const stage=([lo,hi,v],i)=>{
      if(far&&i>6)return
      const ring=[]
      // Survey tier rings wind opposite to the live lot boundaries.
      for(let j=v.length-2;j>=0;j-=2)ring.push([p[11][0]+v[j],p[11][1]+v[j+1]])
      const end=ring.length-1
      const exposed=i<2?[[end-4,end-3],[end-9,end-7],[end,1]]:[]
      const color=i<3?field:i<6?0x9c7760:0x89847d
      mass(ring,lo,hi,color,{},!far&&i<6,gray,exposed,id,i!==1)
   }
   for(let i=0;i<mcalpinRoof.length;i++)k.phases(function crownPlate(){stage(mcalpinRoof[i],i)})
   if(far)return
   const bevel=0xa59a88,terra=0xbf9273,stone=0xe4ddc9,shadow=0x655749,metal=0x262c2c
   const pane=new T.PlaneGeometry()
   pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   // Place the room behind the real exterior case, leaving space for
   // three-dimensional clothing, sales cards, lamps and door hardware.
   function room(x,lo,hi,z,w,j,seed){
      const deep=k.shared.shopDepth
      if(!deep?.userData?.encode){
         art(j===8?21:j===4?20:19,x,(lo+hi)*.5,z,w,hi-lo)
         return
      }
      const h=hi-lo
      deep.userData.encode(pane,x,0,h,w,0,{x,w,h,j,seed})
      k.add(pane,deep,M.makeScale(w,h,1).setPosition(x,(lo+hi)*.5,z))
   }
   const sash=(key,x,y,z,w,h)=>card(x,y,z,w,h,m.hotelGlass||m.atlas,0,key)
   function belts(w,open){
      const band=(h,t,d,col)=>cap(0,h,.031,w+.039,t,d*2,col)
      band(5.587,.293,.531,wall);band(13.983,.251,.459,stone)
      band(17.672,.287,.602,stone)
      if(!open){
         band(18.297,.391,.243,wall)
         band(21.033,.498,.193,wall)
         band(H-17.511,.316,.422,stone);band(H-6.661,.344,.417,wall)
         band(H-.47,.512,.605,wall);band(H-.117,.214,.832,stone)
      }
      if(!near)return
      band(5.386,.094,.376,shadow);band(5.783,.081,.409,stone)
      band(13.729,.116,.327,bevel);band(14.212,.16,.294,bevel)
      band(17.389,.167,.386,bevel);band(17.908,.184,.719,bevel)
      if(open)return
      band(18.607,.101,.352,stone);band(21.338,.108,.291,stone)
      band(H-17.861,.124,.317,terra);band(H-16.98,.44,.184,wall)
      band(H-6.994,.172,.288,bevel)
      band(H-1.142,.268,.363,bevel)
      band(H-1.376,.139,.242,wall)
   }
   function upperBay(W,j,salt,n){
      const pitch=(H-18.435)/22
      const jamb=W*.5-.237
      for(let t of S){
         const x=t*W*.247,w=W*.271
         if(near&&j===(t<0?0:n-1)){
            const at=jamb*t
            card(at,(H+roof)*.5,.086,.421,H-roof-.716,terra)
            for(let k=0;k<10;k++)card(at,22.116+4.804*k,.128,.415,.591,wall)
         }
         for(let l=0;l<22;l++){
            const y=18.435+pitch*(l+.5),top=l>=17,arch=l===19||l===21
            const h=pitch*(l===21?.534:arch?.787:.681)
            const u=(l===21?-.424:0)+y
            const i=(salt+(t<0?1:3)+floor(l*2.469)+floor(l*.139))%6
            const wide=top?1.114*w:w
            sash(arch?8+i%4:i,x,u,.146,wide,h)
            if(!near)continue
            if(l===0||l===1||top){
               cap(x,u-h*.5-.079,.082,wide+.195,.157,.227,wall)
               if(arch&&j%2===0)arc(x,u+h*.174,wide*.5,h*.327,.216,wall,6)
               if(top&&l!==21)card(x,u+h*.5+.193,.167,wide+.094,.274,l===19?terra:wall)
            }else if(fine)card(x,u-h*.5-.054,.157,wide+.072,.104,bevel)
         }
      }
      if(!near)return
      for(let u of [0,-jamb]){
         cap(u,H-8.964,.104,.312,15.42,.276,wall)
         cap(u,H-1.434,.202,.423,.583,.371,stone)
         cap(u,H-6.984,.273,.477,.504,.332,stone)
      }
      if(fine){
         art(12+(j+salt)%4,0,H-4.126,.193,W*.174,.975)
         for(let i=-2;i<=2;i++)cap(i*W*.186,H-.871,.371,.273,.384,.448,wall)
      }
   }
   function arcade(W,j,salt){
      const w=W*.711,h=7.075,y=9.585
      const spring=y+h*.174,r=w*.5
      sash(8+(j+salt)%4,0,y,.161,w,h)
      for(let t of S)sash((j+(t<0?2:1)+salt)%5,t*W*.225,15.816,.127,W*.284,2.19)
      arc(0,spring,r,h*.326,.225,wall,near?13:7)
      for(let t of S){
         cap(t*(r+.122),8.428,.132,.245,4.942,.227,stone)
         cap(t*(W*.5-.168),11.516,.049,.319,11.55,.254,wall)
      }
      if(!near)return
      cap(0,5.934,.226,w+.591,.197,.439,wall)
      cap(0,13.129,.219,.437,.897,.338,stone)
      cap(0,13.528,.252,.531,.164,.386,wall)
      cap(0,spring,.196,w+.126,.086,.121,metal)
      for(let t of S){
         const x=t*(r+.129)
         cap(x,10.721,.176,.453,.246,.292,bevel)
         cap(x,10.907,.242,.583,.15,.306,stone)
         cap(x,6.432,.197,.298,.851,.247,bevel)
         cap(x,6.878,.225,.348,.114,.247,wall)
         cap(t*W*.225,14.609,.157,W*.351,.168,.247,wall)
         if(fine){
            art(12+(j+salt)%4,t*W*.352,12.708,.182,W*.123,1.057)
            card(t*W*.225,17.008,.136,W*.317,.159,bevel)
         }
      }
      if(fine){
         // Window guards with a rounded coping, spindle rail and curled
         // tips. The moulded supports flank the stone jambs.
         const loft=!(j%3)&&W>5
         const width=w+.273,step=width/12
         if(loft){
            B(0,6.057,.517,width,.183,1.043,bevel)
            for(let t of S)B(t*(r-.142),5.851,.492,.243,.453,.641,wall)
            for(let y of [6.289,6.89])cap(0,y,1.002,width,.066,.077,metal)
            for(let t=-6;t<=6;t++)card(t*step,6.52,1.018,.042,.751,metal)
            for(let t of S)B(t*width*.5,6.902,.559,.052,.067,.912,metal)
         }else{
            card(0,8.46,.189,.064,4.81,metal)
            card(0,8.639,.208,w,.064,metal)
         }
      }
   }
   function shopfront(a,j,W,level){
      const north=a===11,south=a===1
      const id=north?(j<4?34:j===4?32:29):south?(j<2?31:j<6?30:35):
         a===5&&j===2?31:a>7?29:30
      const entered=north?j===2||j===4||j===8:south?j===0||j===3:
         (a===9||a===7)&&j===1
      const lobby=id===32,service=id===35,jeans=id===29,tj=id===30,orange=id===31
      const bright=orange?0xff7226:tj?0xab1c28:jeans?0x203552:lobby?0x262825:id===34?0x283952:0x3e4744
      const brass=lobby?0xc29e5c:0x918777,frame=lobby?0x463a2e:orange?0x2f2724:0x363c40
      const sign=north?entered:south?entered||j===6:a===5?j===2:a===9?j===1:a===7?j===1:false
      const threshold=level+.038,L=threshold+(entered?.006:.287),T=4.228,w=W-.737
      const h=T-L,mid=(T+L)*.5
      if(!near){
         art(lobby?21:service?20:19,0,mid,.078,w,h)
         card(0,4.762,.106,W-.072,1.104,bright)
         if(sign)art(id,0,4.747,.167,min(4.135,w),jeans?1.173:.82)
         return
      }
      // Each bay meets the sampled grade independently. Only the head
      // bands are level across the uphill walk from 33rd to 34th.
      B(0,threshold-.344,-.689,W-.035,.661,1.742,shadow)
      B(0,4.861,-.538,W-.059,1.276,1.438,metal)
      B(0,4.779,.176,w,1.053,.233,lobby?metal:jeans?0x273547:bright)
      cap(0,5.288,.251,w,.098,.211,brass)
      cap(0,4.211,.239,w,.079,.232,frame)
      if(!entered)cap(0,L-.161,.078,w,.313,.153,frame)
      for(let t of S){
         const x=t*(W*.5-.192)
         B(x,2.291,-.467,.374,6.317,1.611,wall)
         cap(x,level+.229,.186,.38,.593,.442,bevel)
         cap(x,level+.573,.236,.372,.068,.381,stone)
         cap(x,4.986,.221,.367,.578,.292,bevel)
         cap(t*(w*.5-.073),mid,.056,.132,h,.193,frame)
         if(fine)for(let r=0;r<5;r++)card(x,level+.97+.634*r,.348,.351,.023,bevel)
      }
      if(service){
         B(0,mid,.007,w-.186,h,.205,0x545550)
         for(let r=0;r<22;r++)card(0,L+.097+r*h/22,.127,w-.225,.035,0x35393a)
         cap(0,L+.183,.104,w-.217,.103,.128,frame)
      }else{
         const display=fine&&(jeans||tj)&&(
            north&&j===9||a===9&&j===0||a===5&&j===1||south&&j===2)
         const seed=a*297+j*6389
         room(0,L,T,entered?-1.059:-1.167,w-.103,
            lobby?8:jeans||tj?24:orange?13:4,742723+seed)
         for(let t of S){
            B(t*(w*.5-.063),mid,-.633,.11,h,1.299,frame)
            cap(t*w*.254,T-.23,-.579,w*.33,.076,.128,m.light)
         }
         if(entered){
            const door=2.243,Y=L+2.761
            cap(0,L-.046,-.311,w,.067,1.071,bevel)
            cap(0,Y,-.135,w,.158,.579,frame)
            for(let t of S){
               const x=t*door*.5
               B(x,(Y+L)*.5,-.159,.142,Y-L,.588,frame)
               cap(t*.034,(Y+L)*.5,-.305,.052,Y-L,.093,brass)
               cap(t*door*.242,L+.104,-.317,door*.443,.193,.097,brass)
               if(fine){
                  R(t*.164,L+.807,-.162,t*.164,L+1.628,-.162,.021,brass,6)
                  for(let r of [.839,1.604])cap(t*.164,L+r,-.239,.041,.045,.195,brass)
               }
               card(t*.568,(Y+L)*.5,-.351,1.039,Y-L-.115,m.pane)
               const u=(w*.5-door*.5-.206)
               card(t*(door*.5+u*.5+.052),mid,.056,u,h,m.pane)
            }
            card(0,(Y+T)*.5,.046,door-.166,T-Y-.148,m.pane)
            if(lobby){
               cap(0,Y+.288,-.043,door-.165,.416,.215,metal)
               art(33,0,Y+.287,.084,door-.241,.329)
               for(let t of S){
                  const x=t*(w*.5-.284)
                  cap(x,L+1.709,.197,.233,.779,.194,brass)
                  card(x,L+1.709,.309,.103,.626,m.light)
               }
            }
         }else{
            for(let t of S)cap(t*w*.203,mid,.064,.058,h,.082,frame)
            cap(0,T-.696,.048,w-.144,.067,.137,frame)
            B(0,L-.049,-.567,w-.194,.085,1.225,shadow)
            card(0,mid,.016,w-.205,h,m.pane)
            if(display){
               const x=jeans?.229:-.239
               B(x,L+.126,-.495,1.732,.254,.824,jeans?0xb1a68f:0x774734)
               cap(x,L+.232,-.477,1.813,.065,.861,stone)
               const suit=window.CityFifthAtelier?.(k)
               if(suit){
                  suit.outfit(x,L+.264,-.543,(jeans?1:-1)*.237,
                     north?'jacket':south?'gown':jeans?'trench':'puffer',
                     north?0xa29067:south?0xa32d30:jeans?0x314469:0xc67342,
                     jeans?0x24354a:0x473937,.974)
               }
            }
            if((tj||jeans)&&j%3!==0||display){
               const x=(jeans?-1:1)*w*.317,baseY=L+1.758
               const poster=(jeans?36:38)+(j+a)%2
               cap(x,baseY,-.322,1.139,1.576,.092,frame)
               art(poster,x,baseY,-.262,1.077,1.489)
               if(fine)for(let s of S)cap(x+s*.428,(baseY+.789+T)*.5,-.309,.014,T-baseY-.789,.028,metal)
            }else if(orange){
               // A bank of dark market displays below the orange frieze.
               cap(0,L+1.53,-.427,w*.741,1.396,.133,ink)
               for(let i=0;i<22;i++){
                  const rise=.611+.147*sin(i*1.6)-.054*cos(i*2.39)+i*.011
                  card((i-10.5)*w*.029,L+.842+rise,-.344,.041,.18+.071*sin(i*2.118),i%4?0x55936b:0xb44936)
               }
            }else if(id===34){
               for(let t of S)for(let r=0;r<4;r++){
                  const x=t*w*.319
                  cap(x,L+.656+r*.431,-.431,w*.241,.069,.426,stone)
                  if(fine)for(let v of S)cap(x+v*.213,L+.824+r*.431,-.376,.144,.269,.164,r%2?0x85a4ae:0xe8cec3)
               }
            }
         }
      }
      if(sign&&!lobby){
         const size=jeans?2.86:tj?3.513:3.974
         art(id,0,4.741,.339,min(w-.218,size),jeans?1.183:.806)
      }
      if(lobby){
         const width=W+.013
         B(0,4.341,1.751,width,.618,3.172,metal)
         cap(0,4.658,1.812,width+.133,.116,3.253,brass)
         cap(0,4.041,1.811,width+.099,.078,3.193,ink)
         art(32,0,4.361,3.351,width*.83,.459)
         for(let s of S){
            const x=s*(width*.5-.266)
            R(x,4.641,3.161,x,6.917,.492,.032,metal,7)
            art(32,s*(.5*width+.021),4.352,1.87,2.661,.363,s*PI*.5)
            cap(x,3.994,1.859,.061,.044,2.763,brass)
         }
         for(let r=-2;r<=2;r++)cap(.837*r,3.977,1.866,.087,.049,2.652,m.light)
      }
      if((north&&j===10||a===9&&j===0||a===7&&j===1)&&!lobby){
         // Large illuminated badges set into the deep second-storey arches.
         const y=8.383,wide=W*.803
         cap(0,y,.354,wide,.151,.396,frame)
         cap(0,y-.478,.366,wide*.68,.124,.364,frame)
         art(id,0,y,.584,wide,jeans?2.059:1.203)
      }else if(jeans&&(north&&j===7||a===9&&j===2)){
         cap(0,8.44,.247,W*.537,4.191,.107,frame)
         art(37,0,8.44,.318,W*.521,4.102)
      }
   }
   for(const [a,d,n] of bands){
      const open=notches.has(a),lo=ground(...p[d])-Y,hi=ground(...p[a])-Y
      edge(p[d],p[a],w=>{
         const W=w/n
         k.phases(function podiumBelts(){belts(w,open)})
         // Keep rising store thresholds and window stacks independent.
         // A single 60 m return should not build in a single walk frame.
         for(let j=0;j<n;j++)G((j+.5-n*.5)*W,0,0,0,()=>{
            const level=lo+(j+.5)/n*(hi-lo),salt=(a+j)*7
            k.phases(function cornerBay(){
               shopfront(a,j,W,level)
               arcade(W,j,salt)
            })
            if(!open)k.phases(function hotelWindows(){upperBay(W,j,salt,n)})
            else k.phases(function courtSashes(){for(const t of S)sash(t<0?3:5,t*W*.249,19.976,.163,W*.267,2.221)})
         })
      })
   }
   k.phases(function returnTools(){pane.dispose()})
 }
 function lot([id,H,n,c,kind,lo,hi,keys]){
   if(id===1087997||id===1015842)return
   const p=b.members[id]?.map(local)
   if(!p)return
   const anchor=p[lo],Y=ground(...anchor)
   G(0,Y,0,0,()=>{
     if(id===1015859)return mcAlpin(p,H,Y)
     const runs=[[lo,hi],...(flanks[id]||[])],slots={},F=kind==='t'?5.116:n<5?4.112:4.588
     const brick=[ochre,choc,red,clay].includes(c)
     for(let i=lo;i!==hi;i=(i+1)%p.length)if(near)slots[i]=F-.356
     if(near)for(let [a,d] of (flanks[id]||[]).slice(0,1))if(hypot(p[a][0]-p[d][0],p[a][1]-p[d][1])>6.21)for(let i=a;i!==d;i=(i+1)%p.length)slots[i]=F-.356
     // West 32nd Street uses the existing footprint and crown. The
     // registered return provides its own elevation, reveal and entry.
     const west32=near&&window.CityMartinique
     if(west32&&id===1083630)slots[3]=7.032
     if(west32&&id===1015805)runs.push([8,9],[9,11],[11,12],[12,13],[13,0])
     mass(p,-1.9,H,c,slots,near&&brick,gray,runs,id)
     let shopNames=keys.split('|')
     crown(id,H,c)
     if(id===1080710||id===1015739||id===1015698||id===1015759)corner(id,p,H)
     if(far)return
     const mansard=kind==='m',capH=H-min(8.34,H*.196)
     let rand=k.rng(id)
     for(let i=0;i<p.length;i++){
       let a=p[i],d=p[(i+1)%p.length]
       const w=hypot(a[0]-d[0],a[1]-d[1])
       if(w<.07)continue
       if(mansard)edge(d,a,w=>cap(0,(capH+H)*.5,.053,w,H-capH,.131,slate))
       if(near&&!decks&&w>4.8)B((a[0]+d[0])/2,H+.12,(a[1]+d[1])/2,w,.289,.194,sand,atan2(a[1]-d[1],d[0]-a[0]))
       const listed=runs.some(([a,d])=>a<d?i>=a&&i<d:i>=a||i<d)
       if(listed||w<5.6||!near||k.longWall&&H>8.1)continue
       edge(d,a,w=>{
         const bays=min(14,floor(w/3.08))
         for(let t=0;t<bays;t++)for(let y=F+2.069;y<H-.987;y+=4.181)art((t+i)%5,(t+.5-bays*.5)*w/bays,y,.15,1.631,2.304)
       })
     }
     const dress=([a,d],j)=>edge(p[d],p[a],w=>{
       if(w<1.38)return
       const main=!j||j===1&&w>6.21,sk=!j?shopNames:[shopNames[j%shopNames.length]],num=!j?sk.length:max(1,round(w/6.672)),W=w/num
       if(west32&&id===1083630&&(a===3||a===4||a===6)){
          west32.hotel({k,w,H,Y,art,cap,card,face,m,a})
          return
       }
       if(west32&&id===1015805&&a!==3){
          west32.tower({k,w,H,Y,art,cap,card,face,m,a})
          return
       }
       upper(w,F,H,n,id,c,kind,keys,main)
       for(let t=0;t<num;t++)G((t+.5-num*.5)*W,0,0,0,()=>shop(sk[t%sk.length],W,F,id,main))
     })
     // Let each custom corner finish its own projection and finish
     // before the next edge claims the material batch.
     if(west32&&(id===1083630||id===1015805))k.phases(...runs.map((r,j)=>function westFace(){dress(r,j)}))
     else runs.forEach(dress)
     if(!decks&&near&&n>2&&kind!=='t')k.phases(function tank(){
       let [a,d]=p[lo],u=p[hi][0]-a,v=p[hi][1]-d,w=hypot(u,v)
       let x=a+u*.463-v*5.84/w,z=d+v*.463+u*5.84/w
       if(CityGeo.contains(p,x,z)){
        if(rand()<.372&&n>=6){
           for(let s of S)for(let t of S)B(x+s*1.078,H+1.146,z+t*1.078,.132,2.311,.128,coffee)
           column(x,z,H+2.292,H+6.39,1.694,0x815c41,14)
           if(fine)for(let j=0;j<5;j++)column(x,z,H+2.48+j*.906,H+2.53+j*.906,1.71,iron,14)
           k.add(new T.ConeGeometry(1.83,1.326,14),slate,M.makeTranslation(x,H+7.041,z))
        }else{
           B(x,H+.656,z,2.72,1.32,2.31,gray,A)
           B(x,H+1.335,z,2.857,.162,2.461,ivory,A)
           column(x,z,H+1.382,H+1.482,.743,slate,9)
        }
       }
     })
   })
 }
 function table(x,z,y,c,shade,rot=0){
   G(x,y,z,rot,()=>{
     column(0,0,.737,.778,.425,c,fine?14:8)
     column(0,0,.006,.047,.249,iron,7)
     B(0,.369,0,.069,.746,.069,iron)
     if(fine&&sin(x*137+z*3)>.074){
       column(.19,0,.779,.896,.041,cream,6)
       column(.19,0,.886,.909,.044,coffee,6)
       card(-.119,.849,.069,.149,.127,sand)
     }
     for(let s of S){
       const slats=index===3&&fine?4:1
       for(let j=0;j<slats;j++)B(0,.441,s*.697+.405*((j+.5)/slats-.5),.409,.036,.405/slats-.009,c)
       B(0,.803,s*.876,.404,.097,.029,c,0,s*.168)
       if(z>-775||z< -791||x> -318)k.diningSeat?.(0,.697*s,s>0?PI:0,.461,0)
       if(fine)B(0,.681,s*.856,.404,.084,.029,c,0,s*.168)
       if(fine)for(let t of S){
         B(t*.174,.432,.669*s,.031,.948,.03,index===3?c:iron,0,s*.464)
         B(t*.18,.231,s*.703,.032,.572,.031,iron,0,-s*.734)
       }
       else B(0,.243,s*.67,.25,.413,.054,iron)
     }
     if(shade){
       B(0,1.371,0,.048,2.8,.048,metal)
       m.garden.awning(k,2.365,1.445,shade,index===3?(shade===0x218694?0x156a77:0x1c488f):shade)
       column(0,0,2.835,2.931,.048,brass,6)
       if(fine)for(let i=0;i<8;i++){
         let a=tau*i/8
         R(0,2.067,0,1.415*cos(a),2.293,1.415*sin(a),.012,coffee,3)
         R(0,2.864,0,1.446*cos(a),2.373,1.446*sin(a),.012,ivory,3)
       }
     }
   })
 }
 function pot(x,z,y,w,d,c,a=0,banner=-1){
   G(x,y,z,a,()=>{
     B(0,.323,0,w,.63,d,c)
     B(0,.052,0,w*.915,.129,d*.93,slate)
     cap(0,.609,0,w+.036,.061,d+.036,c===gray?sand:coffee)
     B(0,.649,0,w-.041,.04,d-.041,0x493a26)
     if(!near)return
     const n=ceil(max(w,d)/.618),id=abs(round(3*x+9*z))
     for(let i=0;i<n;i++){
       const h=(i+.5)/n-.5,u=w>d?w*h:0,v=d>=w?d*h:0
       m.garden.bouquet(k,u,.648,v,.93,.671+.067*sin(id+i*3),i%3?id%4+1:0,.391*i+id,(i+id)%3===0)
       if(fine&&i%2===1)m.garden.tendrils(k,w/2+.039,.687,v,.516,PI/2)
       if(fine&&index===3&&d>1){
          const side=i%2?1:-1
          m.garden.bouquet(k,w*.418*side,.684,v,.71,.487,i%3===0?2:4,id*.481+i)
          m.garden.tendrils(k,-w*.5-.044,.711,v,.563,-PI/2)
       }
     }
     if(fine&&d>1){
       for(let s of S){
         for(let j=0;j<4;j++)B(s*(w/2+.009),.165+j*.112,0,.025,.009,d*.962,0x51483a)
         B(0,.389,s*(d/2+.026),w*.779,.264,.039,id%2?teal:rose)
         art(c===gray?'BROADWAY':index===3?'GREELEY  SQUARE':'NoMad   PIAZZA',0,.387,s*(d/2+.051),w*.749,.109,s<0?PI:0)
       }
     }
     if(index===3&&fine&&d>1){
        for(const t of S){
           B(0,.131,t*(d*.5+.006),w-.023,.043,.02,0x282c2b)
           B(t*(w*.5-.007),.334,0,.027,.044,d+.011,0x474842)
        }
     }
     if(banner>=0){
       column(0,0,.643,4.031,.042,metal,7)
       for(let t of [2.498,3.94])B(.437,t,0,.964,.038,.039,metal)
       for(let s of S)art(banner,.459,3.221,s*.009,.827,1.418,s<0?PI:0)
     }
   })
 }
 const nodes=[[-76.3,-208.2],[-106.9,-288.4],[-136.1,-365.8],[-166.3,-444.7],[-196.5,-523.2],[-226.8,-602],[-256.1,-680.5],[-287.2,-759],[-316.5,-836]]
 const green=0x77927b
 function piazza(j){
   let [a,d]=nodes[j],[u,v]=nodes[j+1],D=hypot(a-u,d-v),A=atan2(a-u,d-v),W=cos(A),T=sin(A)
   const place=(x,s)=>[a+x*W-T*s,d-x*T-W*s]
   const base=(x,s)=>ground(...place(x,s))-.145
   const point=(x,s,y)=>[x,base(x,s)+y,-s]
   const stripe=(x,w,s,l,c,h=.015)=>{
     let n=ceil(l/2.74)
     for(let t=0;t<n;t++){
       let y=s+t*l/n,b=y+l/n
       face(point(x,y,h),point(x+w,y,h),point(x+w,b,h),point(x,b,h),c,'plaza')
     }
   }
   G(a,0,d,A,()=>{
     const full=j<=1||j===7,start=j===7?10.39:11.3,L=D-(j===7?20.45:22.3)
     if(full){
       stripe(-6.142,12.265,start,L,j===7?0xb7a788:0xc2a878,.014)
       stripe(-6.142,.216,start,L,0x968674,.022)
       stripe(2.012,.238,start,L,0xae986f,.022)
     }
     if(near&&j===7){
        // Interpolate exactly on the two triangles of each stripe. Calling
        // height at the road centre misses the camber of this former lane.
        const pitch=L/ceil(L/2.74)
        const surface=(x,z)=>{
           const f=(-z-start)/pitch,b=floor(f),s=start+b*pitch
           const u=(x+6.142)/12.265,v=f-b
           const a=base(-6.142,s),c=base(6.123,s+pitch)
           return .014+a*(1-max(u,v))+c*min(u,v)+(u>v?base(6.123,s):base(-6.142,s+pitch))*abs(u-v)
        }
        for(const q of greeleyIron)m.garden.iron(k,null,surface,...q)
     }
     const x=4.03
     stripe(x-1.68,3.36,start,L,green,.029)
     for(let s of S)stripe(x+s*1.634,.11,start,L,0xe4dfcd,.042)
     for(let t=0;t<L-1.3;t+=4.085)stripe(x-.023,.073,start+t,1.657,0xdcc485,.042)
     if(!near)return
     for(let t of [-1,1])for(let s of [20,58])G(x+.777*t,base(x,s)+.053,-s,t>0?0:PI,()=>{
        B(0,.016,-.112,.08,.018,1.26,white)
        for(let d of S)B(d*.155,.016,-.517,.068,.018,.525,white,.648*d)
        if(fine){
          const wheel=new k.T.RingGeometry(.232,.295,11)
          for(let i of [1.07,2.14])k.add(wheel,white,M.makeRotationX(-PI/2).setPosition(0,.018,i))
          for(let [u,v,l,a] of [[-.268,1.013,.552,-.43],[-.377,1.165,.447,.102],[.149,1.371,.914,.77],[-.124,1.568,.864,-.72],[.165,1.936,.607,-.5],[-.143,1.972,.665,.67],[-.298,1.51,.643,0],[-.385,1.664,.348,0]])B(u,.014,v,.069,.016,l,white,a)
        }
     })
     let color=j===0?0xd87950:j===1?0xe2b765:j===7?jade:ivory
     if(full){
       for(let s of ironTables){
         if(s>D-12.6)continue
         table(westSeat(s),-s,base(-3.95,s)+.024,j===7?(s<50?0xa6bd43:jade):s%2?teal:jade,s>(j===0?45:15)&&s<63?(j===7?0x25559c:color):0,.257*sin(3*s))
       }
       for(let s of boxes){
         if(s>D-14.2)continue
         pot(-5.67,-s,base(-5.67,s)+.019,.856,2.63,gray,0,s===22.1||s===49?(j===7?23:s<25?24:22):-1)
       }
       for(let s of bows){
         if(s>D-13.12)continue
         pot(-3.88,-s,base(-3.88,s)+.019,1.43,.562,coffee)
       }
       // Containers stop short of the painted buffer. Leave the deep
       // central opening between 33rd St and the Greeley garden clear.
       if(j===7)for(let s of dividerPlanters){
         const angle=.114*sin(s),x=1.567
         pot(x,-s,base(x,s)+.018,.796,1.353,0x504e48,angle)
       }
       if(j===1||j===0){
         for(let s of [31,35.41,39.7]){
           table(1.31,-s,base(1.31,s)+.025,jade,0,.117)
           pot(1.37,-s-1.711,base(1.34,s+1.711),.717,.829,coffee)
         }
       }
       for(let i of [-1,1]){
         let s=i>0?D-12.4:12.4
         for(let x of [-5.41,-2.84,1.67]){
           column(x,-s,base(x,s),base(x,s)+1.039,.096,metal,6)
           column(x,-s,base(x,s)+.851,base(x,s)+.924,.106,white,6)
         }
       }
     }else{
       for(let s of [18,26.3,38,44.2,58]){
         pot(.69,-s,base(.69,s),.79,1.561,gray,0,s===26.3?25:-1)
       }
     }
   })
 }
 function lathe(x,z,profile,n,c){
   const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
   k.add(g,c,M.makeTranslation(x,0,z))
 }
 function corner(id,p,H){
   if(id===1015759){
     edge(p[8],p[6],w=>{
       B(0,H-1.124,.207,w*.831,6.094,1.862,marble)
       B(0,H+1.386,.292,w*.976,.472,2.102,ivory)
       for(let s of S)B(s*w*.242,H+2.145,.348,w*.576,.413,2.289,ivory,0,0,-s*.429)
       if(far)return
       art(28,0,H-.315,1.206,2.499,2.499)
       for(let t of S){
         column(t*w*.38,.958,H-2.889,H+1.377,.212,marble,8)
         column(t*w*.38,.958,H+1.074,H+1.296,.313,ivory,8)
         column(t*w*.38,.958,H-2.914,H-2.65,.312,sand,8)
       }
       if(near){
         B(0,3.11,.441,3.87,.371,1.251,ink);art('GILSEY HOUSE',0,3.143,1.092,3.567,.319)
         for(let j=0;j<5;j++){
           const y=6.629+j*4.884
           for(let t of S)column(t*2.173,.324,y-2.006,y+2.477,.173,ivory,7)
           cap(0,y+2.084,.311,4.712,.274,.748,marble)
         }
       }
     })
     return
   }
   let main=id===1080710,j=main?10:id===1015739?10:8,e=main?27:id===1015739?14:49
   let [x,z,r,a,d]=main?[-146.41,-432.408,3.828,-1.395,-3.13]:id===1015739?[-176.462,-510.518,3.662,-1.685,-2.939]:[-175.746,-434.261,1.569,PI,1.53]
   if(main){
     lathe(x,z,[[4.274,H-.171],[4.586,H+.25],[4.587,H+.573],[4.217,H+.717],[4.106,H+1.415],[3.844,H+1.684],[3.676,H+2.826],[3.244,H+3.936],[2.383,H+4.866],[1.367,H+5.462],[.252,H+5.784],[.122,H+7.431]],near?28:16,slate)
     if(near){
       k.sphere(x,H+7.374,z,.176,.176,.176,brass)
       for(let q=0;q<13;q++){
          let angle=q*tau/13
          for(let [u,v] of [[[4.084,1.634],[3.284,3.914]],[[3.284,3.914],[1.32,5.526]]]){
            R(x+u[0]*sin(angle),H+u[1],z+u[0]*cos(angle),x+v[0]*sin(angle),H+v[1],z+v[0]*cos(angle),.061,metal,5)
          }
       }
     }
   }
   if(far)return
   const n=main?4:id===1015739?3:2,F=4.588,N=main?9:id===1015739?12:10,head=main?H-8.34:H,step=(head-F)/N
   for(let t=0;t<n;t++){
      let ang=a+(d-a)*(t+.5)/n
      G(x,0,z,ang,()=>{
       const w=r*abs(d-a)/n
       cap(0,2.138,r+.122,w,4.539,.306,metal)
       art(17,0,1.848,r+.347,w*.848,2.592)
       for(let i=0;i<N;i++){
         const y=F+step*(i+.5)
         art(i===0?11:(t+i)%6,0,y,r+.263,w*.71,step*.631)
         if(near){
           cap(-w*.49,y,r+.167,.183,step,.352,ivory)
           cap(0,y-step*.381,r+.269,w*.886,.164,.487,ivory)
           if(main)art(12,0,y-step*.488,r+.283,w*.564,.474)
         }
       }
       if(main)art(10,0,H-4.859,r+.48,w*.736,3.935)
      })
   }
   for(let u=j;u<e;u++)edge(p[u+1],p[u],w=>{
      if(w<.019)return
      for(let y of [F,F+step,head-step*2,head])cap(0,y,.054,w+.068,.32,.996,ivory)
   })
   G(x,0,z,(a+d)*.5,()=>{
     B(0,3.729,r+.667,r*1.437,.333,2.247,ink)
     art(main?'THE NED':id===1015739?'1186 BROADWAY':'1181  BROADWAY',0,3.722,r+1.802,r*1.293,.316)
     for(let s of S)column(s*r*.677,r+1.457,0,3.691,.058,brass,6)
   })
 }

 // NYC's public-restroom points place the WC by Sixth, west of the food kiosk.
 function greeleyGarden(){
   const glass=0x73918c,bronze=0x30433e,path=0xb1a090
   const level=(x,z)=>ground(x,z)-.173
   const pavilion=(x,z,w,d,kiosk,ang)=>{
    G(x,level(x,z),z,ang,()=>{
     const ring=[[w,d-.99],[w-.91,d],[-w+.91,d],[-w,d-.99],[-w,-d+.99],[-w+.91,-d],[w-.91,-d],[w,-d+.99]]
     mass(ring,-.041,2.894,metal,{},false,glass)
     // The restroom's north eave bears on the face beam closer to the
     // wall. Keep its coping and corner braces clear of the mature trunk
     // immediately beyond the roof, without moving the building or tree.
     const cap=ring.map(([u,v])=>[u*1.198,v*(!kiosk&&v<0?1.072:1.152)])
     mass(cap,2.832,3.084,bronze,{},false,glass)
     mass(ring.map(([u,v])=>[u*.815,v*.815]),3.076,3.414,glass,{},false,metal)
     if(far)return
     for(let j=0;j<8;j++){
       const a=ring[j],q=ring[(j+1)%8],u=cap[j],v=cap[(j+1)%8]
       edge(q,a,W=>{
         const front=j===5||j===1,window=kiosk&&j!==2||front
         capPanel(W,front,window,j)
       })
       if(near){
         column(...a,-.06,2.884,.085,jade,6)
         R(a[0],2.44,a[1],u[0],2.963,u[1],.056,metal,5)
         R(u[0],3.1,u[1],a[0]*.811,3.415,a[1]*.811,.042,bronze,5)
       }
     }
     function capPanel(W,front,window,j){
       const s=kiosk?.89:.116
       if(window){
         art(kiosk?17:6,0,(s+2.213)/2,.052,W-.226,2.213-s)
         if(near){
          if(!kiosk){
            B(0,1.184,.094,W-.179,2.166,.042,bronze)
            for(let t of S){
              B(t*.219*W,1.161,.126,W*.402,2.128,.041,jade)
              B(t*.217*W,1.578,.158,.283,.347,.026,ivory)
              B(t*.102,1.125,.177,.04,.346,.054,brass)
            }
          }
          B(0,s,.079,W,.127,kiosk?.571:.247,ivory)
          B(0,2.221,.077,W,.117,.233,jade)
          for(let i=-1;i<=1;i++)B(i*(W*.5-.096),1.162,.071,.079,2.285,.141,bronze)
          if(kiosk&&j===0)art(26,1.23,1.606,.184,.653,1.14)
         }
       }else if(near){
         const N=ceil(W/.444)
         for(let i=1;i<N;i++)B(W*(i/N-.5),1.233,.022,.056,2.453,.054,jade)
       }
       if(front||j===0)art(kiosk?'PERROS  Y  VAINAS':'RESTROOMS',0,2.549,.076,min(4.362,W-.114),.429)
     }
    })
   }
   pavilion(-309.65,-770.15,2.666,4.063,true,.041)
   pavilion(-320.76,-770.33,2.645,4.112,false,0)
   if(far)return
   // Keep both entries and the long walk through the triangle open.
   let pad=(u,v,y=.029)=>[u,level(u,v)+y,v]
   for(let i=0;i<13;i++){
     let a=-767.16-i*4,z=a-4,end=t=>-301.46+(t+767.16)*.379
     face(pad(-324.094,a),pad(end(a),a),pad(end(z),z),pad(-324.094,z),path,'plaza')
     if(near)face(pad(-324.094,a,.034),pad(end(a),a,.034),pad(end(a-.051),a-.051,.034),pad(-324.094,a-.051,.034),gray)
   }
   G(-316.1,level(-316.1,-779.24),-779.24,-2.944,()=>{
     const g=0x827a70
     B(0,.172,0,2.725,.328,2.924,g)
     B(0,.423,0,2.381,.213,2.568,sand)
     B(0,1.581,0,1.855,2.311,1.902,g)
     B(0,2.664,0,2.109,.307,2.219,sand)
     B(0,2.836,0,1.959,.102,2.126,g)
     B(0,2.909,0,1.547,.151,1.873,bronze)
     art('GREELEY',0,1.891,.963,1.441,.264)
     B(0,3.636,-.258,.892,.162,.992,bronze)
     B(0,4.173,-.665,.897,1.278,.097,bronze,0,-.152)
     if(!near){B(0,4.352,-.196,.883,1.637,.647,bronze);return}
     for(let s of S){
       for(let i of S)B(.364*s,3.333,-.21+i*.408,.107,.807,.096,bronze)
       R(.21*s,3.837,-.218,.32*s,3.741,.462,.224,bronze,7)
       R(.32*s,3.741,.462,.30*s,3.092,.481+.101*s,.163,bronze,7)
       k.sphere(.30*s,3.064,.602+.101*s,.152,.109,.281,bronze)
       R(.33*s,4.601,-.198,.454*s,4.099,-.094,.154,bronze,7)
       R(.454*s,4.099,-.094,.227*s,4.208,.315,.118,bronze,6)
       k.sphere(.227*s,4.208,.315,.108,.11,.155,bronze)
       B(.164*s,4.163,.422,.36,.024,.561,metal,.124*s,.461,s*.219)
     }
     k.sphere(0,4.216,-.182,.472,.706,.383,bronze)
     k.sphere(0,4.879,-.024,.235,.296,.232,bronze)
     k.sphere(0,4.696,.077,.185,.189,.165,metal)
     R(0,4.944,.16,0,4.866,.229,.047,bronze,5)
   })
   if(!near)return
   for(let [u,z,a] of [[-313.41,-775.47,PI],[-317.7,-775.47,PI],[-319.54,-801.88,PI],[-322.62,-801.88,PI]]){
     G(u,level(u,z),z,a,()=>{
       B(0,.884,0,.538,1.768,.539,gray)
       B(0,1.762,0,.651,.154,.682,sand)
       if(fine){
         k.sphere(0,2.095,0,.181,.296,.162,bronze)
         k.sphere(0,2.311,0,.188,.161,.178,bronze)
         for(let s of S){
           R(.162*s,2.129,0,.275*s,2.56,-.098,.075,bronze,6)
           card(.074*s,2.328,.171,.059,.055,gold)
         }
       }
     })
   }
   for(let [i,[x,z,t,u]] of parkBeds.entries()){
     edge([x,z],[t,u],w=>{
       const Y=level((x+t)*.5,(z+u)*.5)
       B(0,Y+.248,0,w,.531,.892,gray)
       B(0,Y+.511,0,w+.025,.103,1.123,sand)
       B(0,Y+.947,-.06,w,.057,.052,metal)
       if(fine){
          const out=(i===0||i===3)?1:-1
          for(const v of w>15?[-.398,.31]:[.157]){
             const u=w*v
             column(u,0,Y+.47,Y+3.466,.044,metal,6)
             column(u,0,Y+3.357,Y+3.411,.084,brass,6)
             m.garden.hanging(k,u,Y+3.287,0,3+i,-out*PI/2)
          }
       }
       const n=ceil(w/.541)
       for(let j=0;j<n;j++){
          const x=(j+.5-n*.5)*w/n
          B(x,Y+.741,-.06,.038,.561,.044,metal)
          m.garden.bouquet(k,x,Y+.553,.063*sin(5.25*j),1.07,.728+.144*sin(j*2),j%5,.14*j,j%4===0)
          if(fine&&j%3===1)m.garden.tendrils(k,x,Y+.606,.582,.605,0)
       }
     })
   }
   // Center the two west parasols between the existing street trees.
   for(let [x,z] of parkTables){
      table(x,z,level(x,z)+.033,z< -786?0x99b83b:jade,z< -782&&z> -794?(x< -320?0x2b5a96:0x218694):0,.32+.249*sin(z))
   }
   G(-313.41,level(-313.41,-775.472),-775.472,PI,()=>{
      B(2.13,3.084,0,4.556,.517,.101,bronze)
      art('GREELEY  SQUARE',2.13,3.083,.055,4.511,.449)
      for(let u of [0,4.26]){
         B(u,2.271,-.237,.069,1.678,.082,metal)
         B(u,3.087,-.126,.071,.142,.281,metal)
      }
   })
 }
 G(X,0,Z,A,()=>{
   if(index===3)k.phases(greeleyGarden)
   for(let row of sites[index])k.phases(function blockFace(){lot(row)})
   if(!far)for(let j=index*2;j<=index*2+1;j++)k.phases(function plaza(){piazza(j)})
 })
 if(decks)k.phases(()=>decks.finish())
}
const L=window.Landmarks||={}
for(let i=0;i<4;i++)L[['nomad','nomadNed','nomadGilsey','greeley'][i]]={
 phased:true,phaseMid:true,label:['NoMad Piazza','NoMad','Gilsey House','Greeley Square'][i],
 north:29,combine:true,bins:sites[i].map(q=>String(q[0])),absoluteY:true,h:[92,169,162,144][i],
 init(k,b){
   const openings=[
     [{id:1015647,trim:0x2d5037,h:4.386,head:3.693},{id:1015655,trim:0x5d6754,h:3.982,head:3.242}],
     [{id:1015696,trim:0x583023,h:4.022,head:3.239}],
     [{id:1015759,j:16,kind:"shop",trim:0x302b27,h:4.283,head:3.692}],
     [{id:1015804,trim:0x6c2b1f,h:3.979,head:3.262},{id:1015833,trim:0x356249}]
   ]
   window.CityDoorCut?.(k,b,this,openings[i])
   if(i!==3)return
   const toLocal=([x,z])=>CityGeo.rotate(X+x*cos(A)+z*sin(A)-b.x,Z-x*sin(A)+z*cos(A)-b.z,-b.ry)
   this.walls=[
     [[-317.21,-780.39],[-315.03,-780.39],[-315.03,-778.12],[-317.21,-778.12]]
   ].map(r=>r.map(toLocal))
   window.CityMartinique?.attach(k,b,this)
 },
 build(k,b,lod=0){build(k,b,lod,i)}
}
})()
