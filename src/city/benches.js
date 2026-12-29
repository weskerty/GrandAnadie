// Shared fixture geometry for the city and its park landmarks.
;(()=>{
const {cos,sin,PI,min,max,hypot,abs}=Math
// Compact local-space meshes. Separate faces on the rounded-over boards keep
// the edge glints crisp. Sweep the metal sections through the smooth curves.
function mesh(T){
 const P=[],N=[],UV=[],C=[],I=[],color=new T.Color()
 function v(x,y,z,nx,ny,nz,tone,s=1,u=944,h=408){
   P.push(x,y,z);N.push(nx,ny,nz);UV.push(u/1024,1-h/512)
   color.setHex(tone);C.push(color.r*s,color.g*s,color.b*s)
   return P.length/3-1
 }
 function join(i,j,m,n){I.push(i,j,m);if(n!==i)I.push(i,m,n)}
 function quad(p,q,r,s,c,t=1,tile){
   let x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],a=s[0]-p[0],b=s[1]-p[1],d=s[2]-p[2]
   let X=y*d-z*b,Y=z*a-x*d,Z=x*b-y*a,k=1/hypot(X,Y,Z)
   let [U,V,W,H]=tile||[944,408,0,0],i=P.length/3
   for(let [pt,u,h] of [[p,0,1],[q,1,1],[r,1,0],[s,0,0]])v(...pt,X*k,Y*k,Z*k,c,t,U+W*u,V+H*h)
   join(i,i+1,i+2,i+3)
 }
 function box(x,y,z,w,h,d,tone,tile,top){
   const p=(a,b,c)=>[x+a*w*.5,y+b*h*.5,z+c*d*.5],A=p(-1,-1,1),B=p(1,-1,1),C=p(1,1,1),D=p(-1,1,1),E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,1,-1),H=p(-1,1,-1)
   quad(A,B,C,D,tone,1,tile);quad(F,E,H,G,tone,.89);quad(D,C,G,H,tone,1,top)
   quad(A,E,F,B,tone,.45);quad(E,A,D,H,tone,.82);quad(B,F,G,C,tone,.9)
 }
 function tube(x,line,w,depth,tone,n=6){
   for(let j=0;j<line.length;j++){
     const [y,z,b=1]=line[j],p=line[max(0,j-1)],q=line[min(j+1,line.length-1)]
     let a=q[0]-p[0],d=q[1]-p[1],l=hypot(a,d);a/=l;d/=l
     for(let i=0;i<n;i++){
       let t=2*PI*i/n,c=cos(t),s=sin(t),nx=c/w,r=s/depth,k=1/hypot(nx,r)
       let u=v(x+c*w*b,y+s*d*depth*b,z-s*a*depth*b,nx*k,r*d*k,-r*a*k,tone,.78+.26*(i%2))
       if(j){let m=i+1<n?u+1:u+1-n;join(u-n,m-n,m,u)}
     }
   }
 }
 function turn(x,z,profile,n,tone){
   for(let j=0;j<profile.length;j++){
     let [r,y,t=1]=profile[j],p=profile[max(j-1,0)],q=profile[min(profile.length-1,j+1)],a=q[1]-p[1],b=p[0]-q[0],l=hypot(a,b)
     for(let i=0;i<n;i++){
       let u=2*PI*i/n,c=cos(u),s=sin(u),v0=v(x+r*s,y,z+r*c,s*a/l,b/l,c*a/l,tone,t)
       if(j){let m=i+1<n?v0+1:v0+1-n;join(v0-n,m-n,m,v0)}
     }
   }
 }
 function finish(){
   let g=new T.BufferGeometry()
   for(let [n,a,k] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k))
   g.setIndex(I);g.computeBoundingSphere()
   return g
 }
 return {v,join,quad,box,tube,turn,finish}
}


// CityBench dimensions and profiles:
// https://www.nycstreetdesign.info/index.php/furniture/benches
// https://www.flickr.com/photos/nycstreets/54890823908
// https://media.wnyc.org/i/800/0/c/85/photologue/photos/bench.JPG
// Settees and circular castings:
// https://www.centralparknyc.org/articles/central-park-benches
// https://gardens.si.edu/collections/explore/object/hac_1988.022
const white=0xffffff,steel=0xb2b2aa,iron=0x404c47,bolt=0xb7ad94
function atlas(k){
 const r=k.rng(731171)
 return k.tex(1024,512,c=>{
   c.fillStyle='white';c.fillRect(0,0,1024,512)
   // Achromatic timber for tinted paint / oiled oak. Chip edges and stain
   // at the carriage bolts without reading pixels back from the renderer.
   for(let i=0;i<9;i++){
     const y=38*i
     c.save();c.beginPath();c.rect(0,y,1024,38);c.clip()
     let h=212+r()*35;c.fillStyle='rgb('+h+','+h+','+h+')';c.fillRect(0,y,1024,38)
     for(let j=0;j<240;j++){
       let x=r()*1250-270,z=y+r()*38,w=18+r()**2*352
       c.beginPath();c.moveTo(x,z);c.bezierCurveTo(x+w*.52,z+r()*4-2,x+w*.64,z+r()*3-1.5,x+w,z+r()*4-2)
       c.lineWidth=.2+r()**4*1.3;c.strokeStyle=j%3?'#29160836':'#fff7e95e';c.stroke()
     }
     for(let x of [118,906]){
       const g=c.createLinearGradient(x-19,0,x+19,0);g.addColorStop(0,'#130c0800');g.addColorStop(.5,'#27150861');g.addColorStop(1,'#130c0800')
       c.fillStyle=g;c.fillRect(x-19,y,38,38)
     }
     c.restore()
   }
   c.fillStyle='#f1f1f0';c.fillRect(0,352,690,159)
   for(let i=0;i<1200;i++){
     c.fillStyle=i%4?'#34332f13':'#ffffffcf';c.fillRect(r()*630,352+158*r(),r()*17,.74)
   }
   c.fillStyle='#566e26';c.fillRect(700,356,140,63)
   c.fillStyle='#f3f5ea';c.font='24px Arial';c.textAlign='center';c.fillText('CityBench',770,394)
 })
}
// The steel flats arch over the transverse saddle. Slots are through cuts
// with real inner walls, so both the leg and the paving show between them.
function dot(T,high,backed){
 const {box,tube,turn,quad,finish}=mesh(T)
 const edge=0xababaa,shell=0xdfdfde
 function panel(X,back){
   let n=back?13:12,L=back?.403:.482,W=.343
   function at(x,v,h){
     let t=v/L
     return back?[X+x,.456+.417*t,.171+.081*t-h]:[X+x,.457-.028*(t-.5)**2*4+h,-.258+v]
   }
   // Positive normal of seat is +Y; back faces -Z. Both need the width
   // vector crossed in reverse with panel length.
   function strip(l,r,a,b){
     let p=at(l,a,0),q=at(l,b,0),m=at(r,b,0),o=at(r,a,0)
     quad(p,q,m,o,shell,1,[3+(l+W)*843,355+a/L*147,1+(r-l)*843,(b-a)/L*147])
     if(high)quad(at(l,a,-.006),at(r,a,-.006),at(r,b,-.006),at(l,b,-.006),edge,.74)
     else quad(o,m,q,p,edge,.72)
   }
   function lip(l,a,r,b){
     quad(at(l,a,0),at(r,b,0),at(r,b,-.006),at(l,a,-.006),edge,.6)
   }
   if(high){
     let prev=0
     for(let i=0;i<n;i++){
       const center=.033+(L-.066)*i/(n-1),a=center-.0064,b=center+.0064
       let spans=i%3===0?[[-.291,-.134],[-.097,.148],[.183,.291]]:i%3===1?[[-.284,-.218],[-.18,.049],[.085,.286]]:[[-.291,-.022],[.015,.161],[.2,.288]]
       strip(-W,W,prev,a);prev=b
       let x=-W
       for(let [l,r] of spans){
         strip(x,l,a,b);x=r
         lip(r,a,l,a);lip(l,a,l,b);lip(l,b,r,b);lip(r,b,r,a)
       }
       strip(x,W,a,b)
     }
     strip(-W,W,prev,L)
     lip(-W,0,W,0);lip(W,L,-W,L)
     for(let j=0;j<7;j++){
       let a=L*j/7,b=L*(j+1)/7
       lip(-W,b,-W,a);lip(W,a,W,b)
     }
   }else{strip(-W,W,0,L/2);strip(-W,W,L/2,L)}
 }
 const frame=0xbcbdb9
 for(let x of [-.732,0,.732]){
   panel(x,false)
   if(backed)panel(x,true)
   for(let u of [-.215,.215]){
     let d=x+u
     tube(d,backed?[[.414,-.23],[.43,-.08],[.435,.041],[.424,.168],[.467,.191],[.851,.266]]:[[.411,-.232],[.436,0],[.411,.224]],.01,.016,frame,4)
   }
 }
 box(0,.352,0,2.215,.082,.075,0xb7b9ba)
 for(let x of [-1.098,-.366,.366,1.098]){
   let h=backed?.625:.561
   let arm=[[.389,-.099],[h-.029,-.099],[h-.009,-.091],[h,-.07],[h,.069],[h-.009,.09],[h-.029,.099],[.389,.099]]
   tube(x,high?arm:[arm[0],arm[2],arm[5],arm[7]],.014,.014,white,high?8:4)
   box(x,.389,0,.042,.032,.224,frame)
   if(high)for(let side of [-1,1]){
     turn(x,side*.098,[[.019,.4],[.019,.407],[.013,.413]],8,edge)
     let u=x-.024
     quad([u,.403,0],[u+.048,.403,0],[u+.037,.425,.113*side],[u+.011,.425,.113*side],frame)
   }
 }
 if(!high)for(let side of [-1,1])box(1.098*side,.149,0,.065,.42,.224,steel)
 return finish()
}

function pedestal(T,high){
 const {box,turn,quad,finish}=mesh(T)
 box(0,.182,0,.064,.364,.225,0xd3d3d2)
 box(0,.013,0,.086,.048,.259,steel)
 if(high){
   for(let u of [-1,1]){
     const p=(z,y)=>[u*.0327,y,u*z]
     quad(p(.087,.302),p(-.087,.302),p(-.087,.348),p(.087,.348),white,1,[701,357,138,60])
     turn(0,u*.107,[[.012,.037],[.012,.044],[.003,.05]],6,bolt)
     box(u*.023,.183,.111,.009,.31,.008,steel)
   }
 }
 return finish()
}
function park(T,high,settee){
 const {v,join,tube,box,quad,finish}=mesh(T)
 // The settee's five-seat boards and open two-rail back follow the
 // seven-board H standard. Other parks also use the World's Fair frame.
 const boards=[]
 for(let j=-2;j<=2;j++)boards.push([.4825+.004*j*j,.094*j,-.082*j])
 if(settee)boards.push([.68,-.256,1.37],[.848,-.29,1.37])
 else for(let j=0;j<4;j++)boards.push([.588+.093*j,-.239-j*.023,1.335])
 const rail=.763,half=.99
 const end=high?[[.025,.038],[.025,-.038],[.021,-.043],[-.021,-.043],[-.025,-.038],[-.025,.038],[-.021,.043],[.021,.043]]:[[.025,.043],[.025,-.043],[-.025,-.043],[-.025,.043]]
 boards.forEach(([Y,Z,a],j)=>{
   const c=cos(a),s=sin(a),p=(x,y,z)=>[x,Y+y*c-z*s,Z+y*s+z*c]
   for(let i=0;i<end.length;i++){
     let [y,z]=end[i],[u,h]=end[(i+1)%end.length]
     quad(p(-half,y,z),p(half,y,z),p(half,u,h),p(-half,u,h),white,i===0?1:high&&i%2?1.39:.66,[1,j*38+1,1022,36])
   }
   for(let side of [-1,1]){
     let x=side*half
     quad(p(x,-.024,.041*side),p(x,-.024,-.041*side),p(x,.024,-.041*side),p(x,.024,.041*side),white,.66,[210,j*38+3,75,32])
     if(!high)continue
     let b=rail*side
     for(let i=0;i<6;i++){
       let t=i*PI/3,r=sin(t),u=cos(t)
       let h=v(...p(b+.0128*u,.0258,.0128*r),0,c,s,0x625849,.96)
       v(...p(b+.008*u,.03,.008*r),0,c,s,white,1.48+u*.33)
       let k=i===5?h-10:h+2
       join(h,h+1,k+1,k)
       if(i===5)join(h-9,h-3,h-5,h-7),join(h-9,h+1,h-1,h-3)
     }
   }
 })
 for(let side of [-1,1]){
   const x=rail*side
   tube(x,[[.462,.222],[.441,.091],[.434,-.122],[.449,-.217],[.484,-.252],[.56,-.274],[.879,-.326]],.03,.024,0x676c6c,high?6:4)
   if(settee){
     tube(x,[[.231,-.164],[.221,-.124],[.208,0,1.19],[.221,.124],[.231,.164]],.023,.019,0x747873,high?6:4)
     if(high)box(x,.21,0,.055,.046,.048,0x717771)
   }else{
      let line=[],n=high?24:12
      for(let j=0;j<=n;j++){
        let a=PI*2*j/n
        line.push([.49+.228*cos(a),.248*sin(a)-.013,1+.24*max(0,cos(a))])
      }
      tube(side*1.013,line,.024,.019,0x515856,high?6:4)
      for(let z of [-.19,.19])box(side*.885,.438,z,.264,.028,.031,0x565c59)
      tube(side*1.013,[[.438,-.208],[.438,-.254],[.577,-.272],[.848,-.345]],.021,.02,0x606465,high?6:4)
      box(side*.886,.791,-.319,.265,.025,.034,0x484b4a)
      tube(side*1.013,[[.267,-.016],[.34,-.022],[.43,-.022]],.033,.025,0x5a6357,5)
   }
 }
 if(high&&settee)box(0,.212,0,1.54,.017,.017,0x60665e)
 if(!high)for(let side of [-1,1]){
    let x=side*(settee?.763:1.013)
    for(let f of [-1,1])tube(x,[[-.084,f*.213],[.14,f*.164],[settee?.455:.27,settee?f*.132:0]],.025,.02,0x555e53,4)
 }
 return finish()
}
// Each leg is fitted to its own ground level, including the four feet at
// sloping trail edges. Scale each bend rather than canting the entire seat.
function parkFoot(T,high,settee){
 const {tube,turn,finish}=mesh(T)
 let arc=settee?[[.006,.212,1.34],[.05,.185],[.161,.161],[.238,.152],[.341,.158],[.404,.175],[.452,.146]]:
   [[.006,.212,1.23],[.078,.206],[.159,.183],[.22,.141],[.257,.079],[.272,0]]
 tube(0,high?arc:[arc[0],arc[2],arc[4],arc.at(-1)],.026,.022,iron,high?6:4)
 turn(0,.212,[[.044,-.018],[.045,.017],[.018,.03]],high?8:5,iron)
 return finish()
}

// Only the active streamed tile may claim a bench. No second spatial
// catalog or collision map. Releasing one layer must leave the other intact.
const live=new WeakMap()
function use(k){
 if(!k.scene||!k.eye||!k.rng||!k.tex)return null
 if(live.has(k))return live.get(k)
 const T=k.T||window.THREE,bank=new Map(),tiles=new Map(),root=new T.Group(),terrain=k.height||(()=>0)
 root.name='Street and park seating'
 let material,dirty=false,X=Infinity,Y=Infinity,Z=Infinity
 function batch(kind,high){
   const id=kind+(high?'':' distant')
   let row=bank.get(id)
   if(!row){
     if(!material){
       material=new T.MeshStandardMaterial({vertexColors:true,roughness:.573,metalness:.147,map:atlas(k)})
       material.name='Weathered park paint and powder-coated steel'
       k.scene.add(root)
     }
     let g=kind==='plinth'?pedestal(T,high):kind==='H leg'||kind==='arch'?parkFoot(T,high,kind==='H leg'):
       kind==='settee'||kind==='fair'?park(T,high,kind==='settee'):dot(T,high,kind==='backed')
     row={g,id,count:0,items:[]};bank.set(id,row)
   }
   return row
 }
 function upload(b){
   let o=b.object
   if(!b.count){if(o){o.visible=false;o.count=0}return}
   if(!o||o.instanceMatrix.count<b.count){
     if(o){root.remove(o);o.dispose()}
     const n=2**Math.ceil(Math.log2(max(b.count,8)))
     o=b.object=new T.InstancedMesh(b.g,material,n)
     o.name='Bench • '+b.id
     o.castShadow=o.receiveShadow=true
     o.instanceMatrix.setUsage(T.DynamicDrawUsage)
     root.add(o)
   }
   o.visible=true;o.count=b.count
   for(let i=0;i<b.count;i++){
     let p=b.items[i]
     o.setMatrixAt(i,p.matrix)
     o.setColorAt(i,p.tone)
   }
   o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
   o.computeBoundingSphere()
 }
 function update(){
   const {x,y,z}=k.eye
   if(!dirty&&(x-X)**2+(y-Y)**2+(z-Z)**2<.36)return
   X=x;Y=y;Z=z
   let change=dirty
   for(let layers of tiles.values())for(let seats of layers.values())for(let p of seats){
     let d=(x-p.x)**2+(z-p.z)**2+(y-p.y)**2
     let range=(k.eco?11:20)+(p.level===2?3:0),level=d>166**2?0:d>range*range?1:2
     if(level!==p.level){change=true;p.level=level}
   }
   if(!change)return
   dirty=false
   for(let row of bank.values()){row.count=0;row.items.length=0}
   for(let layers of tiles.values())for(let seats of layers.values())for(let p of seats){
     if(!p.level)continue
     let high=p.level===2,b=batch(p.kind,high)
     b.items[b.count++]=p
     if(high){
       let f=batch(p.footKind,true)
       for(let q of p.feet)f.items[f.count++]=q
     }
   }
   for(let b of bank.values())upload(b)
 }
 function track(group,key,p){
   if(!tiles.has(group))tiles.set(group,new Map())
   const layers=tiles.get(group)
   if(!layers.has(key))layers.set(key,[])
   layers.get(key).push(p);dirty=true
 }
 function release(group,key){
   const layers=tiles.get(group)
   if(layers?.delete(key)){if(!layers.size)tiles.delete(group);dirty=true}
 }
 // A single struck curb bench can move without rebuilding the park
 // seating batches. Include its two feet in the same update.
 function shifted(p){
   if(dirty||!p.level)return
   for(const row of bank.values()){
     if(!row.count||!row.object)continue
     const o=row.object,a=o.instanceMatrix
     for(let i=0;i<row.count;i++){
       const item=row.items[i]
       if(item!==p&&item!==p.feet[0]&&item!==p.feet[1])continue
       o.setMatrixAt(i,item.matrix)
       a.needsUpdate=true
     }
   }
 }
 function curb(group,matrix,backed,seed){
   const M=matrix.clone(),e=M.elements,x=e[12],y=e[13],z=e[14]
   const color=seed%5?[0x4a4c4d,0x404344,0x515454][seed%3]:0xc4c5c1
   const p={x,y,z,kind:backed?'backed':'backless',footKind:'plinth',matrix:M,tone:new T.Color(color),feet:[]}
   for(let s of [-1,1]){
     let u=s*1.098,U=x+e[0]*u,V=z+e[2]*u
     let ground=terrain(U,V),slope=(y+e[1]*u+.364-ground)/.364
     let m=M.clone().setPosition(U,ground,V)
     m.elements[5]=max(.31,slope)
     p.feet.push({matrix:m,tone:p.tone})
   }
   track(group,'f',p)
   return p
 }
 function trail(group,x,z,C,S,w,offset,seed){
   const y=terrain(x,z)+offset
   // Reserve most of the seven-board settees for Central Park. The exact
   // local color and model are illustrative, as are these trail positions.
   let central=x> -1770&&x< -312&&z< -4980&&z> -9150
   // On steep rock outcrops the low arch would disappear into the
   // uphill side of the bank. Keep the surface horizontal and use the
   // taller H frame, with its legs set further inboard.
   let settee=central?seed%5!==0:seed%3===1
   if(!settee){
     for(let i of [-1,1])for(let j of [-1,1]){
       const u=i*1.013*w/2.078,v=j*.212
       if(terrain(x+C*u+S*v,z-S*u+C*v)+offset>y+.193)settee=true
     }
   }
   const color=settee?[0x41705c,0x497565,0x305545][seed%3]:[0xba8961,0xb28965,0x966c50,0xae754a][seed%4]
   const scale=w/(settee?1.98:2.078)
   const matrix=new T.Matrix4().set(C*scale,0,S,x,0,1,0,y,-S*scale,0,C,z,0,0,0,1)
   const p={x,y,z,kind:settee?'settee':'fair',footKind:settee?'H leg':'arch',tone:new T.Color(color),matrix,feet:[]}
   for(let side of [-1,1])for(let f of [-1,1]){
     let u=side*scale*(settee?.763:1.013),v=f*.212
     let U=x+C*u,V=z-S*u,base=terrain(U+S*v,V+C*v)+offset
     const top=settee?.452:.272,h=max(.08,(y+top-base)/top)
     const m=new T.Matrix4().set(C*f,0,S*f,U,0,h,0,base,-S*f,0,C*f,V,0,0,0,1)
     p.feet.push({matrix:m,tone:new T.Color(white)})
   }
   track(group,'a',p)
 }
 function dispose(){
   root.removeFromParent()
   for(let row of bank.values()){row.object?.dispose();row.g.dispose()}
   if(material){material.map.dispose();if(k.retire)k.retire(material);else material.dispose();material=null}
   tiles.clear();bank.clear();live.delete(k)
 }
 const api={curb,trail,update,release,dispose,tiles,root,shifted}
 live.set(k,api)
 return api
}
window.CityBenches={mesh,use}
})()
