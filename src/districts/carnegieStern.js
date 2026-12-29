// Isaac Stern Auditorium and Ronald O. Perelman Stage.
// Carnegie's published stage dimensions, acoustic shell photographs,
// Blavatnik and second tier plans and sight lines in research/carnegie.md.
;(()=>{
 const {PI,sin,cos,abs,min,max,hypot,atan2,sqrt,round,floor}=Math,Q=PI*.5,TAU=PI*2,S=[-1,1]
 const stage=1.819,apron=9.86,rear=apron+13.183,w=11.874,line=10.109,stairFront=12.516,stairBack=13.471
 const clamp=t=>max(0,min(1,t)),curve=x=>apron+2.511*(x/w)**2
 const boards=(x,z)=>abs(x)<=w&&z>=curve(x)
 const riser=x=>.60+1.219*clamp((w-abs(x))/(w-line))
 const cove=z=>line-.285*(z-14.681)-.686*clamp((z-21.223)/1.82)**2
 const quartet=[
   [3.46,13.36,-2.082],[1.433,14.717,-2.681],[-1.348,14.827,2.744],[-3.627,13.29,2.127]
 ]
 const stands=quartet.map(([x,z,a])=>[x+sin(a)*.855,z+cos(a)*.855])
 const centerPitch=.553,sidePitch=.552,start=5.342,rowPitch=.875,arc=.017691
 // Reserved end chair by the west parquet aisle in the fifth row. Keep
 // a clean line to the players over the two nearest chair backs.
 const seatX=-6.5*centerPitch,seatZ=8.516-4*rowPitch+arc*seatX*seatX
 function reservation(orchestra){
    return {site:'carnegieHall',name:'Carnegie Hall',x:seatX,z:seatZ,
       eye:orchestra(seatZ)+1.236,yaw:atan2(-seatX,seatZ-14.191),pitch:.166,fov:69,
       gate:[-4.632,seatZ,orchestra(seatZ)]}
 }
 const keepOut=(x,y,z)=>z>6.71&&abs(x)<2.81||z< -10.3&&abs(x)>3&&abs(x)<6.3||
   abs(x-seatX)<.24&&z>seatZ-.1&&z<seatZ+2.75||
   abs(x-seatX-centerPitch)<.21&&z>seatZ+.591&&z<seatZ+1.932
 function height(x,z){
   if(abs(x)>=line&&z>=stairFront&&z<=stairBack)return riser(x)
   return boards(x,z)?stage:window.CarnegieHall.orchestra(z)
 }
 function block(x,z){
   const a=abs(x)
   if(z>rear-.367)return true
   if(z>13.446&&a>9.808||z>14.671&&a>cove(z)-.282)return true
   if(z>=stairFront-.167&&z<=stairBack+.207&&a>9.979){
     if(a>w+.117)return z>13.268
     if(z<stairFront+.117||z>stairBack-.137)return true
     return false
   }
   if(z>curve(x)-.161&&a<w+.136){
     if(z<curve(x)+.177)return true
     for(const [u,v] of quartet)if((u-x)**2+(v-z)**2<.573**2)return true
     for(const [u,v] of stands)if((u-x)**2+(v-z)**2<.381**2)return true
     return false
   }
   if(a>12.128)return false
   // The individual shells fold up against the chair backs. Preserve
   // the two longitudinal aisles and the shorter ends of the back rows.
   const j=(8.516+arc*x*x-z)/rowPitch
   if(j<-.478||j>27.477)return false
   const n=round(j)
   if(abs(j-n)>.444)return false
   if(a<(n<27?7:6.5)*centerPitch+.138)return true
   const count=n<25?12:n===25?9:n===26?6:0
   if(a>start-.117&&a<start+count*sidePitch+.116&&count)return true
   return false
 }
 const gold=0xd69a43,gilt=0xf2c76d,bronze=0x89521e,cream=0xf9e6c9,ivory=0xffefdb
 const sand=0xdfc59a,warm=0xf3d5ac,linen=0xfff1da,amber=0xffde92,lamp=0xffefc9,shadow=0xb78b5d
 const cord=0x281914,dark=0x21191b,iron=0x312827,red=0x831925,velvet=0x6f121d
 const planeY=2.232,side=13.56,middle=-9.283
 function drawing(k,set){
   if(set.house)return set.house
   return set.house=k.tex(1536,1024,(c,w,h)=>{
     const rect=(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(x,y,w,h)}
     const rule=(x,y,w,h,q,n=3)=>{c.lineWidth=n;c.strokeStyle=q;c.strokeRect(x,y,w,h)}
     const text=(s,x,y,n,col,w,f='Georgia')=>{
       c.font='bold '+n+'px '+f;c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y,w)
     }
     const dark='#7e4e20',bright='#ffe9a7',mid='#d4a559',ink='#241814',cream='#fff3d9'
     function leaf(x,y,w,h,a,shade=mid){
       c.save();c.translate(x,y);c.rotate(a)
       c.fillStyle=dark;c.beginPath();c.ellipse(2,1.5,w,h,0,0,TAU);c.fill()
       c.fillStyle=shade;c.beginPath();c.ellipse(0,0,w,h,0,0,TAU);c.fill()
       c.fillStyle=bright;c.beginPath();c.ellipse(-.9,-.7,w*.43,h*.91,0,0,TAU);c.fill()
       c.restore()
     }
     function rose(x,y,r,n){
       for(let i=0;i<n;i++){
         const a=TAU*i/n
         leaf(x+.686*r*cos(a),y+.686*r*sin(a),r*1.188/n,r*.342,a+Q)
       }
       leaf(x,y,r*.223,r*.223,0)
     }
     function scroll(x,y,s=1){
       c.save();c.translate(x,y);c.scale(s,s)
       for(const d of S){
         c.save();c.scale(d,1)
         for(let i=0;i<3;i++){
           c.beginPath();c.moveTo(3,34-i*2)
           c.bezierCurveTo(25,46-i*2,41,-41-i*2,82,-26-i*2)
           c.bezierCurveTo(103,-18-i*2,88,18-i*2,70,9-i*2)
           c.bezierCurveTo(56,2-i*2,74,-17-i*2,80,-6-i*2)
           c.lineWidth=[9,6,2][i];c.strokeStyle=[dark,mid,bright][i];c.stroke()
         }
         for(let j=0;j<5;j++)leaf(25+j*9,33-j*8,4,13,1.19-j*.08)
         for(let j=0;j<4;j++)leaf(22+j*7,4-j*9,4,13,-.481+j*.051)
         leaf(76,-8,4.8,5.3,0)
         c.restore()
       }
       rose(0,-16,20,9);leaf(0,16,7,14,0);c.restore()
     }
     rect(0,0,w,h,cream)
     // Acanthus and anthemia on the pilasters and box parapets.
     rect(0,0,1024,253,'#edcf93')
     rule(4,4,1016,245,dark,6);rule(11,11,1002,231,bright,8);rule(24,23,976,208,mid,7)
     rule(33,32,957,190,cream,5);rule(40,40,944,173,dark,2)
     for(const x of [151,345,679,873])scroll(x,122,1.02)
     rose(512,126,73,16)
     for(const x of [75,258,766,949])rose(x,187,19,7)
     rect(0,257,1024,173,'#eedab3')
     for(let j=0;j<8;j++){
       const x=66+127.5*j
       rule(x-61,265,121,157,dark,3);rule(x-55,271,109,145,bright,5)
       rose(x,343,47,13)
     }
     rect(0,433,1024,92,'#bc8a46')
     for(let j=0;j<17;j++){
       const x=31+j*60
       leaf(x,477,23,36,0,'#e5be78')
       for(const d of S)leaf(x+27*d,493,4,24,.32*d)
     }
     rect(1028,0,507,525,'#f5dcb6')
     for(let j=0;j<6;j++)rule(1034+j*9,5+j*9,495-j*18,515-j*18,[dark,mid,bright,mid,cream,bright][j],7)
     rose(1280,261,167,24);rose(1280,261,69,13)
     for(const a of S)for(const b of S)rose(1280+a*142,261+b*152,33,12)
     rect(0,529,1022,283,'#7f3419')
     rect(13,541,996,256,'#a04822')
     rule(27,558,968,225,'#dc9c58',4)
     text('EXIT',500,749,194,'#ffda89',702,'Arial')
     rect(0,819,1023,203,'#573821')
     rule(13,830,999,178,mid)
     text('C A R N E G I E    H A L L',508,926,75,cream,913)
     text('S T E R N    A U D I T O R I U M',508,981,34,bright,851)
     rect(1027,531,504,491,'#fff3de')
     const random=k.rng(1947)
     for(let i=0;i<2;i++){
       const x=1035+i*247
       for(let j=0;j<7;j++){
         const y=564+j*63
         for(let u=0;u<5;u++)rect(x,y+u*6,239,1.3,ink)
         for(let u=0;u<13;u++){
           const a=x+11+u*17,b=y+3*floor(random()*9)
           c.fillStyle=ink;c.beginPath();c.ellipse(a,b,4,3,-.45,0,TAU);c.fill()
           rect(a+3,b-19,1.5,19,ink)
         }
       }
     }
   })
 }
 const relief=[3,3,1017,248],rosette=[1030,2,502,518],frieze=[2,258,1018,170]
 const egg=[2,435,1017,86],exits=[6,534,1009,271],score=[1034,537,489,475]

 // Signed arc length along a horseshoe, measured from the center box.
 // d offsets a seat or profile away from the rail without shearing it.
 function ring(r,z0){
   return (t,d=0)=>{
     const a=(t<0?-1:1)*min(Q,abs(t)/r)
     return [(r+d)*sin(a),z0-(r+d)*cos(a)+max(0,abs(t)-r*Q),-a]
   }
 }
 const first=ring(12.68,-4.44),second=ring(12.819,-4.689)
 const levels=[
   {r:12.68,z:-4.44,y:6.06,start:9.736,n:33,end:9.592,at:first},
   {r:12.819,z:-4.689,y:9.592,start:8.742,n:32,end:13.531,at:second}
 ]
 const circles=[
   {r:11.322,z:-4.328,y:13.531,rise:.387,pitch:.752,rows:[94,96,57,59,61,63],front:6.947},
   {r:10.061,z:-3.733,y:17.663,rise:.492,pitch:.738,rows:[71,72,73,74,75,76,77,78,79,80,82],front:-.492}
 ]
 // A folded chair is a sectioned velvet back, rounded lip, seat board,
 // brass end caps and exposed arm rests. Every seat is an instance.
 function chairMesh(T,detail){
   const p=[],uv=[],n=[],color=[],idx=[],col=new T.Color(),v=new T.Vector3(),a=new T.Vector3(),t=new T.Vector3()
   function face(A,B,C,D,c,d=c,u=6){
     t.fromArray(A);a.fromArray(B).sub(t);v.fromArray(C).sub(t);a.cross(v).normalize()
     const j=p.length/3
     for(let i=0;i<4;i++){
       p.push(...[A,B,C,D][i]);uv.push(u,0);n.push(a.x,a.y,a.z)
       col.set(i<2?c:d);color.push(col.r,col.g,col.b)
     }
     idx.push(j,j+1,j+2,j,j+2,j+3)
   }
   const dark=0x450c16,seat=0x9f192e,light=0xc33345,trim=0x5a2b1e
   function block(x,y,z,w,h,d,c,u=6,top=c,bottom=c){
     const a=x-w*.5,b=x+w*.5,r=y-h*.5,s=y+h*.5,q=z-d*.5,t=z+d*.5
     face([a,r,t],[b,r,t],[b,s,t],[a,s,t],bottom,c,u)
     face([b,r,q],[a,r,q],[a,s,q],[b,s,q],bottom,c,u)
     face([a,r,q],[a,r,t],[a,s,t],[a,s,q],bottom,c,u)
     face([b,r,t],[b,r,q],[b,s,q],[b,s,t],bottom,c,u)
     face([a,s,t],[b,s,t],[b,s,q],[a,s,q],top,top,u)
     if(detail)face([a,r,q],[b,r,q],[b,r,t],[a,r,t],bottom,bottom,u)
   }
   const rows=detail?[[.343,.212,-.148,.083,dark],[.521,.229,-.165,.118,seat],[.806,.226,-.226,.112,seat],
      [.872,.189,-.245,.107,light],[.89,.098,-.249,.081,light]]:
      [[.356,.217,-.146,.089,dark],[.807,.224,-.226,.108,seat],[.884,.154,-.249,.086,light]]
   for(let j=1;j<rows.length;j++){
     const [y,w,z,d,c]=rows[j-1],[Y,W,Z,D,C]=rows[j]
     for(const s of S){
       face([-w,y,z+d*s*.5],[w,y,z+d*s*.5],[W,Y,Z+D*s*.5],[-W,Y,Z+D*s*.5],c,s<0?C:seat)
       face([w*s,y,z-d*.5],[w*s,y,z+d*.5],[W*s,Y,Z+D*.5],[W*s,Y,Z-D*.5],dark,c)
     }
   }
   face([-.097,.89,-.209],[.097,.89,-.209],[.097,.89,-.289],[-.097,.89,-.289],light)
   if(detail){
     block(0,.439,.024,.448,.096,.391,seat,6,0xb12338,dark)
     block(0,.379,-.002,.432,.04,.363,trim)
     for(let s of S){
       block(s*.223,.237,-.106,.042,.483,.166,trim,0,trim,0x241417)
       block(s*.235,.512,-.117,.063,.182,.088,trim)
       block(s*.233,.604,.017,.066,.061,.404,trim,6,0x803b24,0x432017)
       block(s*.234,.606,.222,.059,.039,.018,gold,1)
       block(s*.222,.026,-.021,.068,.053,.349,iron)
     }
     block(0,.732,-.279,.068,.039,.012,gold,1)
   }else{
     block(0,.414,.024,.448,.124,.372,seat,6,seat,dark)
     for(const s of S){
       block(s*.219,.289,-.068,.05,.584,.137,trim)
       block(s*.231,.603,.011,.07,.067,.407,trim)
     }
   }
   const geom=new T.BufferGeometry()
   for(const [name,list,num] of [['position',p,3],['normal',n,3],['color',color,3],['uv',uv,2]]){
     geom.setAttribute(name,new T.Float32BufferAttribute(list,num))
   }
   geom.setIndex(idx)
   return geom
 }
 function placeSeats(k,H,detail,chairs,title){
   const {T,paint}=H,g=chairMesh(T,detail),m=new T.InstancedMesh(g,paint,chairs.length)
   const t=new T.Matrix4(),q=new T.Color(),rng=k.rng(chairs.length+97)
   m.name='Stern · '+title
   m.matrixAutoUpdate=false;m.matrix.copy(k.frame())
   m.userData.carnegie=2;m.castShadow=m.receiveShadow=false
   for(let j=0;j<chairs.length;j++){
     const [x,y,z,a]=chairs[j],v=.83+.212*rng()
     t.makeRotationY(a)
     if(title!=='Parquet')t.elements[5]=title.includes('Tier')?1.152:1.149
     t.setPosition(x,y,z)
     m.setMatrixAt(j,t)
     m.setColorAt(j,q.setRGB(v,v*(.913+.112*rng()),v*(.867+.166*rng())))
   }
   m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
   m.computeBoundingSphere()
   g.addEventListener('dispose',()=>m.dispose())
   k.parent.add(m)
   window.CityHouseSeats?.install(k,chairs,title,title==='Parquet'?{keepOut}:undefined)
 }
 function parquetSeats(k,H){
   const loc=[]
   for(let j=0;j<28;j++){
     const z=8.516-rowPitch*j,n=j===27?13:14,n2=j<25?12:j===25?9:j===26?6:0
     function chair(x){
       const u=z+arc*x*x
       loc.push([x,window.CarnegieHall.orchestra(u),u,-atan2(2*arc*x,1)])
     }
     for(let i=0;i<n;i++)chair((i-(n-1)*.5)*centerPitch)
     for(let i=0;i<n2;i++)for(const s of S)chair(s*(start+(i+.5)*sidePitch))
   }
   if(loc.length!==1021)throw Error('Parquet seats')
   placeSeats(k,H,!k.eco,loc,'Parquet')
 }
 function tierSeats(k,H,tier){
   const {r,z,y,start,n,at}=levels[tier],pitch=2*(Q*r+start-z)/n,loc=[]
   for(let j=0;j<n;j++){
     const center=(j-(n-1)*.5)*pitch
     const limited=tier&&(j<5||j>n-5)
     for(let row=0;row<(limited?2:3);row++){
       const d=[.439,1.139,1.841][row]
       for(const f of row===2?[-1,1]:[-1,0,1]){
         const [x,z,a]=at(center+.596*f,d)
         loc.push([x,y,z,a])
       }
     }
   }
   if(loc.length!==(tier?238:264))throw Error('Box capacity')
   placeSeats(k,H,!k.eco&&!tier,loc,tier?'Second Tier':'First Tier')
 }
 function circleLimits(i,j){
   const {rows,r,z,pitch,front}=circles[i],n=rows[j]
   const groups=i?6:4
   const span=n*.56+(groups-1)*.829+1.122
   const half=i?span*.5:max(span*.5,Q*r+front-z-(j>1?9.715:0))
   return [groups,half]
 }
 function circleSeats(k,H,tier){
   const {r,z,y,rise,pitch,rows}=circles[tier],loc=[]
   for(let j=0;j<rows.length;j++){
     const n=rows[j],a=r+j*pitch,at=ring(a,z)
     const [groups,half]=circleLimits(tier,j)
     let t=-(n*.56+(groups-1)*.829)*.5+.28
     for(let i=0;i<n;i++){
       if(i&&floor(i*groups/n)>floor((i-1)*groups/n))t+=.829
       const [x,Z,angle]=at(t,pitch*.485)
       loc.push([x,y+j*rise,Z,angle]);t+=.56
     }
   }
   if(loc.length!==(tier?837:430))throw Error('Upper house seats')
   placeSeats(k,H,false,loc,tier?'Balcony':'Dress Circle')
 }

 function build(k,b,set,kit){
   const H=kit(k,b,set,2,drawing(k,set)),{T,B,G,F,R,sphere,strip,frame,panel,arch}=H
   const phases=k.phases,rich=!k.eco
   const {orchestra,rear:wall,deck}=window.CarnegieHall
   function floorPanel(x,X,z,Z,dy,c,u=0){
     const pt=(a,d)=>[a,orchestra(d)+dy,d]
     F(pt(x,z),pt(X,z),pt(X,Z),pt(x,Z),c,u)
   }
   function parquet(){
     for(let [z,Z] of [[-9.283,8.66],[8.66,13.546]])floorPanel(-side,side,z,Z,0,velvet,4)
     // Fit the carpet to both curves at the rear doors. Break the
     // mesh at the landing so its surface agrees with the player's feet.
     const edge=z=>4.65+sqrt(max(0,8.91**2-(z-middle)**2))
     const pt=(x,z)=>[x,orchestra(z),z]
     for(let i=0;i<18;i++){
       const d=i===0?-18.193:i<6?-18.193+1.533*i/6:-16.66+(i-6)*7.377/12
       const m=i+1,Z=m<=6?-18.193+1.533*m/6:-16.66+(m-6)*7.377/12
       const a=edge(d),A=edge(Z)
       F(pt(-a,d),pt(a,d),pt(A,Z),pt(-A,Z),velvet,4)
     }
     for(let [z,Z] of [[-16.66,8.66],[8.66,9.734]]){
       for(const s of S){
         floorPanel(s*3.913,s*5.317,z,Z,.007,0x9d2030,4)
         for(let x of [4.008,5.235])floorPanel(s*(x-.023),s*(x+.023),z,Z,.012,0xc99251)
       }
     }
     floorPanel(-3.894,3.894,-15.478,8.66,.008,0x341319,4)
     for(let i=0;i<16;i++){
       const x=5.327+i*.435,X=x+.435
       for(let s of S){
         const a=arc*x*x,A=arc*X*X
         const min=x<8.76?-14.51:x<10.334?-13.719:-12.896
         const pt=(x,z)=>[x*s,orchestra(z)+.008,z]
         F(pt(x,min+a),pt(X,min+A),pt(X,8.66),pt(x,8.66),0x371219,4)
         F(pt(x,8.66),pt(X,8.66),pt(X,8.76+A),pt(x,8.76+a),0x371219,4)
       }
     }
     // Curved return and rear cross-aisle. The three center openings
     // lead into the actual foyer. Side exits are closed fire doors.
     for(let i=-4;i<=4;i++){
       const x=i*1.125
       if(abs(i)===4)continue
       if(!i)door(0,-18.197,0,deck,true)
       else if(abs(i)===2){
         const u=2.737*Math.sign(i)
         B(u,3.907,-18.242,3.146,3.591,.177,cream)
         B(u,2.339,-18.109,3.176,.201,.149,sand)
         B(u,5.305,-18.092,3.164,.166,.213,warm)
       }
     }
     for(const s of S){
       const x=s*5.351,z=wall(x)+.022
       door(x,z,-s*.093,deck,true)
       for(let j=0;j<18;j++){
         const a=.218+(Q-.218)*j/18,c=.218+(Q-.218)*(j+1)/18
         const pt=(a,y,d=0)=>[(4.65+(8.91+d)*sin(a))*s,y,middle-(8.91+d)*cos(a)]
         for(let [lo,hi,d,m] of [[1.438,5.827,.023,cream],[5.191,5.293,-.058,warm],[5.339,5.426,-.127,gold]]){
           F(pt(a,lo,d),pt(c,lo,d),pt(c,hi,d),pt(a,hi,d),m,m===gold?1:0)
         }
         const p=pt(a,0),q=pt(c,0)
         F(pt(a,orchestra(p[2]),-.017),pt(c,orchestra(q[2]),-.017),pt(c,orchestra(q[2])+.201,-.017),pt(a,orchestra(p[2])+.201,-.017),sand)
         if(j%2===0){
           const [x,y,z]=pt(a,5.31,-.189)
           sphere(x,y,z,.079,.051,.073,lamp,2)
         }
       }
       const x1=4.192*s,x2=6.512*s
       B(x1,3.832,-18.217,.156,3.283,.211,cream)
       B(x2,3.928,-18.009,.176,3.568,.221,cream)
       B(side*s,3.019,2.094,.245,5.961,22.912,cream)
       B(13.403*s,5.211,2.116,.189,.164,22.942,warm)
       B(13.329*s,5.379,2.251,.268,.131,22.932,sand)
       B(13.237*s,5.448,2.096,.181,.039,22.829,gold,1)
       for(let j=0;j<14;j++){
         const z=-8.911+1.54*j
         sphere(13.296*s,5.253,z,.097,.057,.113,lamp,2)
       }
       for(let z of [-7.592,-2.65,2.284,7.226])door(s*13.417,z,-s*Q,orchestra(z),false)
       for(let [a,d] of [[-9.29,8.66],[8.66,13.333]]){
         const x=s*13.411
         F([x,orchestra(a),a],[x,orchestra(d),d],[x,orchestra(d)+.267,d],[x,orchestra(a)+.267,a],sand)
       }
     }
   }
   function door(x,z,ry,y,open){
     G(x,y,z,ry,()=>{
       if(open){
         B(0,3.092,0,2.445,1.458,.193,cream)
         for(const s of S){
           B(s*1.137,1.321,.029,.136,2.757,.283,sand)
           B(s*1.049,1.25,-.489,.109,2.422,1.018,cream)
           B(s*1.041,1.197,-.453,.147,.096,.911,bronze,1)
           B(s*1.162,2.313,.041,.24,.139,.342,ivory)
           B(s*1.146,1.847,.072,.251,.099,.189,bronze,1)
         }
       }else{
         B(0,1.346,.087,2.033,2.78,.211,warm)
         B(0,1.154,.221,1.772,2.323,.07,shadow)
         for(const s of S){
           B(s*.437,1.154,.264,.847,2.278,.037,cream)
           B(s*.44,1.115,.323,.726,.061,.084,bronze,1)
           B(s*.439,1.696,.309,.331,.136,.041,cord)
           B(s*.123,1.197,.341,.063,.353,.086,gold,1)
           B(s*.947,1.255,.201,.147,2.539,.186,ivory)
         }
       }
       const w=open?2.462:2.158
       B(0,2.419,.213,w,.101,.182,gold,1)
       B(0,2.506,.207,w+.121,.079,.293,ivory)
       B(0,2.741,.231,.459,.218,.184,bronze,1)
       panel(0,2.742,.337,.421,.171,exits)
       B(0,2.94,.196,w+.203,.161,.282,warm)
     })
   }
   // Front profile and maple apron measured from the Hall's ground plan.
   function platform(){
     const maple=0xe6b373
     for(let i=0;i<34;i++){
       const x=w*(i-17)/17,X=w*(i-16)/17
       const a=curve(x),d=curve(X)
       F([x,stage,a],[X,stage,d],[X,stage,stairFront],[x,stage,stairFront],maple,5)
       for(let [lo,hi,c,v] of [[.53,.72,shadow,0],[.72,1.61,warm,0],[1.61,1.681,cream,0],[1.681,1.731,gold,1],[1.731,stage,maple,5]]){
         F([x,lo,a],[X,lo,d],[X,hi,d],[x,hi,a],c,v)
       }
       if(rich)strip(x,a-.012,X,d-.012,1.646,.022,.029,ivory)
     }
     B(0,stage-.177,(rear+stairFront)*.5,2*line,.354,rear-stairFront,maple,5)
     for(const s of S){
       B(s*(w+line)*.5,.53,12.978,w-line-.022,.143,1.08,velvet,4)
       for(let j=0;j<7;j++){
         const r=(w-line)/7,x=s*(w-(j+.5)*r),y=.6+(j+1)*1.219/7
         B(x,(y+.543)*.5,(stairBack+stairFront)*.5,r-.001,y-.543,stairBack-stairFront,maple,5)
         B(x+.469*r*s,y+.003,(stairBack+stairFront)*.5,.021,.008,stairBack-stairFront-.005,bronze,1)
       }
       B(s*(w+line)*.5,2.271,13.603,w-line+.111,3.302,.209,cream)
       R(11.874*s,1.431,13.397,10.063*s,2.781,13.397,.042,gold,1)
       for(let j of [0,3,6])R(s*(11.732-.251*j),.759+.174*j,13.393,s*(11.732-.251*j),1.547+.181*j,13.393,.028,bronze,1)
       F([w*s,.571,curve(w)],[w*s,.574,stairFront],[w*s,stage,stairFront],[w*s,stage,curve(w)],cream)
       F([line*s,.588,stairFront-.011],[w*s,.588,stairFront-.011],[w*s,stage-.003,stairFront-.011],[line*s,stage-.003,stairFront-.011],sand)
     }
   }

   function capital(x,y,z,w,h=1){
     for(let [a,b,d,t,u] of [[.0,.122,.351,ivory,0],[.141,.088,.392,gold,1],[.326,.286,.328,sand,0],[.491,.054,.438,gilt,1],
       [.556,.097,.488,cream,0],[.654,.097,.613,warm,0],[.726,.051,.714,ivory,0]]){
       B(x,y+a*h,z,w+d*.39,b*h,d,t,u)
     }
     const n=max(4,round(w/.119))
     for(let j=0;j<n;j++){
       const a=x+w*((j+.5)/n-.5)
       B(a,y+.318*h,z+.207,w/(n*1.61),.28*h,.122,gold,1,0,.263)
       if(rich)sphere(a,y+.429*h,z+.259,w/(n*2.26),.069*h,.048,gilt,1)
     }
   }
   function jamb(x,z,w,h){
     const foot=stage+.057
     B(x,foot+h*.5,z,w,h,.244,warm)
     for(let j=0;j<2;j++){
       const x1=x+(j-.5)*w*.427
       B(x1,foot+h*.5,z+.111,w*.354,h-.09,.147,cream)
       frame(x1,foot+h*.53,z+.204,w*.302,h-.824,.043,.068,gilt,1)
       for(let a of S)B(x1+w*.116*a,foot+h*.519,z+.228,.031,h-.971,.046,gold,1)
     }
     for(let j of [0,.176,.321])B(x,foot+.071+j,z+.01,w+.179,.127,.376,j?ivory:sand)
     capital(x,foot+h-.344,z+.103,w)
   }
   function backdrop(){
     B(0,7.723,rear+.132,13.419,11.878,.278,cream)
     G(0,0,rear-.009,PI,()=>{
       for(let i=-1;i<=1;i++){
         const x=i*4.734,W=i?3.336:3.941
         B(x,7.451,.111,W,5.524,.16,warm)
         B(x,7.514,.191,W-.246,5.275,.09,ivory)
         frame(x,7.453,.241,W-.083,5.402,.061,.117,gilt,1)
         frame(x,7.453,.264,W-.229,5.256,.059,.079,cream)
         frame(x,7.453,.226,W+.103,5.592,.073,.131,sand)
         B(x,3.138,.174,W+.24,1.978,.19,linen)
         frame(x,3.058,.28,W-.062,1.683,.037,.062,cream)
         for(let [h,d,ht,c,u] of [[2.038,.241,.437,sand,0],[4.146,.264,.198,sand,0],[4.287,.354,.115,ivory,0],
            [4.411,.291,.105,gilt,1],[4.537,.267,.123,cream,0]])B(x,h,.151,W+.127,ht,d,c,u)
       }
       for(const s of S){
         jamb(s*2.412,.189,.917,8.748)
         jamb(s*6.372,.196,.526,8.667)
       }
     })
     for(const s of S){
       const z0=14.681,z1=21.223,x1=cove(z1),d=hypot(line-x1,z1-z0)
       const yaw=-s*(PI-atan2(z1-z0,line-x1))
       G(s*(line+x1)*.5,0,(z0+z1)*.5,yaw,()=>{
         B(0,7.689,-.131,d+.193,11.932,.269,cream)
         B(0,3.729,.119,3.707,3.939,.208,ivory)
         B(0,3.568,.242,3.129,3.417,.073,warm)
         for(let a of S){
           B(a*.719,3.57,.276,1.404,3.401,.058,linen)
           B(a*.659,3.652,.321,.363,.149,.075,gilt,1)
           frame(a*.719,3.539,.346,1.211,3.091,.042,.039,cream)
           B(a*.189,3.278,.388,.043,.364,.043,bronze,1)
           jamb(a*(d*.5-.305),.181,.596,8.616)
           B(a*1.987,4.45,.24,.215,5.317,.213,cream)
           B(a*1.768,3.809,.233,.118,3.913,.243,gilt,1)
         }
         for(let [y,w,h,t,u] of [[5.661,3.837,.113,sand,0],[5.823,4.224,.209,ivory,0],[6.572,4.253,.162,gilt,1],[6.751,4.39,.163,ivory,0]]){
           B(0,y,.293,w,h,.241,t,u)
         }
         panel(0,6.182,.397,3.841,.577,relief)
         arch(0,6.914,.331,1.891,2.059,2.649,.166,ivory,0,24)
         arch(0,6.914,.372,2.091,2.15,2.832,.14,gilt,1,24)
         panel(0,5.147,.323,.361,.106,exits)
       })
       // Tangent quarter returns between the splayed walls and the rear.
       const n=9
       for(let i=0;i<n;i++){
         const point=(j,y,d=0)=>{
           const t=j/n,a=(1-t)*Q
           return [s*(6.701+(x1-6.701-d)*sin(a)),y,z1+(rear-z1-d)*cos(a)]
         }
         for(let [a,b,d,c] of [[1.807,13.661,-.029,cream],[2.187,4.062,.13,ivory],[4.127,4.368,.219,warm],[4.419,4.524,.198,gold],[4.736,10.018,.087,linen]]){
           F(point(i,a,d),point(i+1,a,d),point(i+1,b,d),point(i,b,d),c,c===gold?1:0)
         }
       }
     }
   }
   function proscenium(s){
     G(s*11.721,0,13.773,PI,()=>{
       B(0,6.152,-.351,3.196,10.868,.619,cream)
       B(0,10.985,.121,3.293,1.352,.24,cream)
       B(.079*s,6.334,.098,1.911,8.871,.177,warm)
       B(.079*s,6.398,.175,1.481,8.27,.16,ivory)
       frame(.079*s,6.401,.278,1.372,8.138,.054,.083,gold,1)
       frame(.079*s,6.401,.244,1.538,8.307,.05,.142,cream)
       for(let i=0;i<6;i++){
         panel(.078*s,3.041+1.331*i,.287,1.219,1.324,rosette)
       }
       for(let a of S){
         B(s*.079+a*.973,6.274,.216,.203,8.848,.187,cream)
         B(s*.079+a*.831,6.304,.287,.057,8.516,.139,gilt,1)
         B(s*.079+a*1.167,6.388,.148,.069,8.94,.282,shadow)
       }
       for(let [h,w,d,t,u] of [[1.829,2.254,.491,sand,0],[2.007,2.444,.537,cream,0],[2.136,2.378,.49,gold,1],[2.248,2.247,.429,ivory,0]]){
         B(.079*s,h,.211,w,.126,d,t,u)
       }
       capital(.079*s,10.439,.258,2.343,1.27)
       capital(.081*s,11.412,.251,2.646,.773)
       B(-1.427*s,7.323,.074,.403,11.107,.102,cream)
     })
     B(s*10.379,7.066,14.479,.503,11.253,1.317,warm)
     B(s*10.343,6.416,14.194,.561,9.447,.767,cream)
     B(s*10.098,6.138,14.094,.122,8.364,.167,gilt,1)
   }
   function shell(){
     G(0,0,13.471,PI,()=>{
       // A segmental opening, gilded coffering and a deep sprung arch.
       for(let [r,R,h,d,z,t,u] of [[10.081,10.198,3.262,1.47,.091,gold,1],[10.206,10.342,3.387,.87,.144,ivory,0],
         [10.331,10.48,3.512,.68,.212,sand,0],[10.49,10.558,3.674,.37,.226,gilt,1]]){
         arch(0,11.187,z,r,R,h,d,t,u,42)
       }
       const point=(i,r,h,z)=>[cos(i*PI/42)*r,11.187+sin(i*PI/42)*h,z]
       for(let j=0;j<42;j++){
         const a=point(j,10.367,3.548,-.441),b=point(j+1,10.367,3.548,-.441)
         F(a,b,[b[0],25.131,b[2]],[a[0],25.131,a[2]],cream)
         F(point(j,10.079,3.238,-1.327),point(j+1,10.079,3.238,-1.327),point(j+1,10.079,3.238,-.119),point(j,10.079,3.238,-.119),rosette)
         F(point(j,10.539,3.721,.157),point(j+1,10.539,3.721,.157),point(j+1,10.776,3.952,.157),point(j,10.776,3.952,.157),relief)
         if(j>4&&j<38&&j%2===0){
           const [x,y,z]=point(j,10.042,3.178,-1.109)
           sphere(x,y,z,.072,.079,.081,lamp,2)
         }
       }
       for(const s of S){
         B(14.793*s,18.698,-.531,8.93,13.114,.232,cream)
         B(14.427*s,8.292,-.627,5.322,8.631,.324,cream)
       }
       B(0,24.929,-.23,35.524,.592,.633,warm)
     })
     // Oval acoustic ceiling and the two suspended light bridges.
     B(0,14.648,18.816,20.623,.311,10.101,linen)
     B(0,14.153,23.164,20.641,1.412,.231,cream)
     for(const s of S)B(10.513*s,13.817,18.916,.397,2.126,10.039,cream)
     const nx=64
     const at=(i,d,y)=>[cos(TAU*i/nx)*(9.628+d),y,18.747+sin(TAU*i/nx)*(4.411+d*.319)]
     for(let j=0;j<nx;j++){
       for(let [a,b,y,Y,t,u] of [[0,0,13.821,14.482,ivory,0],[0,.263,13.803,13.772,gilt,1],[.264,.675,13.766,13.592,warm,0],
          [.674,.712,13.602,13.496,gold,1],[.716,1.191,13.497,13.314,cream,0]]){
         F(at(j,a,y),at(j+1,a,y),at(j+1,b,Y),at(j,b,Y),t,u)
       }
     }
     for(let j=0;j<41;j++){
       const x=-7.38+j*.369,X=x+.369
       const path=(d,s)=>18.711+s*(1.26+1.146*cos(d/7.564*Q))
       for(let s of S){
         const z=path(x,s),Z=path(X,s)
         strip(x,z,X,Z,13.603,.404,.279,warm)
         strip(x+.004,path(x+.004,s),X-.004,path(X-.004,s),13.46,.078,.336,gold,1)
         if(j%2===0)sphere(x,13.389,z,.059,.042,.063,lamp,2)
         if(j%10===0)R(x,13.783,z,x,14.594,z,.013,bronze,1,5)
       }
     }
     for(const s of S)B(s*7.426,13.612,18.714,.216,.378,2.719,warm)
   }

   function ledge(at,a,b,y,i,finial){
     const scale=i<2?.866:.836
     const A=(d,h)=>{const [x,z]=at(a,d);return [x,y+(h>0?h*scale:h),z]}
     const E=(d,h)=>{const [x,z]=at(b,d);return [x,y+(h>0?h*scale:h),z]}
     const strip=(d,h,D,H,t,u=0)=>F(A(d,h),E(d,h),E(D,H),A(D,H),t,u)
     if(i<2){
       // Red upholstered top, warm reeded panels and a bottom cornice.
       strip(.066,-.245,-.163,-.17,sand)
       strip(-.16,-.17,-.187,-.087,ivory)
       strip(-.189,-.086,-.183,-.041,gold,1)
       strip(-.184,-.04,-.08,.003,warm)
       strip(-.081,.001,-.08,.654,cream)
       strip(-.079,.651,-.14,.682,gilt,1)
       strip(-.141,.685,-.091,.736,ivory)
       strip(-.117,.731,-.147,.848,velvet,4)
       strip(-.146,.847,.136,.844,red,4)
       strip(.136,.844,.129,-.006,warm)
       if(i===0)strip(-.086,.047,-.087,.61,relief)
       else strip(-.087,.266,-.089,.563,frieze)
     }else{
       strip(-.091,-.196,.027,-.301,ivory)
       strip(-.089,-.193,-.119,-.124,gold,1)
       strip(-.118,-.128,-.132,-.011,warm)
       strip(-.129,0,-.116,.422,cream)
       strip(-.117,.42,-.162,.483,gold,1)
       strip(-.161,.478,.077,.562,warm)
       strip(.079,.565,.093,-.016,cream)
       strip(-.12,.069,-.124,.369,relief)
       R(...A(-.065,.894),...E(-.065,.894),.029,gold,1,6)
       R(...A(-.076,.711),...E(-.076,.711),.014,bronze,1,5)
       R(...A(-.068,.552),...A(-.068,.898),.02,gold,1,5)
     }
     if(finial){
       sphere(...A(-.131,-.237),.102,.064,.093,lamp,2)
       if(i<2){
         R(...A(-.119,.049),...A(-.119,.654),.033,gold,1,6)
         sphere(...A(-.147,.339),.049,.061,.045,gilt,1)
       }
     }
   }
   function boxRow(tier,lo,hi){
     const {at,r,z,y,start,n,end}=levels[tier],pitch=2*(Q*r+start-z)/n
     const h=end-y,D=2.691
     for(let j=lo;j<hi;j++){
       const t=(j-n*.5)*pitch,v=t+pitch,center=!tier&&j===16
       const at3=(a,d,e)=>{const [x,z]=at(a,d);return [x,y+e,z]}
       const A=(d,e)=>at3(t,d,e),B0=(d,e)=>at3(v,d,e)
       for(let i=0;i<2;i++){
         const u=t+i*pitch/2,w=u+pitch/2
         const P=(d,e)=>at3(u,d,e),Q0=(d,e)=>at3(w,d,e)
         ledge(at,u,w,y,tier,i===0)
         F(P(0,0),Q0(0,0),Q0(D,0),P(D,0),velvet,4)
         F(P(.062,-.241),Q0(.062,-.241),Q0(D+.017,-.241),P(D+.017,-.241),cream)
         F(P(.069,h-.289),Q0(.069,h-.289),Q0(D+.177,h-.289),P(D+.177,h-.289),warm)
         if(!center){
           F(P(D,.0),Q0(D,.0),Q0(D,h-.197),P(D,h-.197),cream)
           F(P(D-.01,.0),Q0(D-.01,.0),Q0(D-.01,.272),P(D-.01,.272),sand)
         }
       }
       function partition(point){
         const top=tier?h-.266:.728
         F(point(.027,.0),point(D,.0),point(D,top),point(.027,top),ivory)
         R(...point(.043,.728),...point(D,.728),.038,red,4,6)
         if(tier){
           R(...point(.066,.728),...point(.066,top),.071,cream,0,8)
           R(...point(.066,top-.168),...point(.066,top),.124,gilt,1,8)
         }
       }
       partition(A);if(j===n-1)partition(B0)
       if(center)continue
       const [x,Z,a]=at((v+t)*.5,D-.048)
       G(x,y,Z,a,()=>{
         B(0,1.219,.007,1.272,2.437,.086,warm)
         B(0,1.179,.069,1.167,2.321,.062,ivory)
         frame(0,1.673,.113,.919,1.112,.041,.041,sand)
         B(.439,1.044,.132,.066,.259,.081,gold,1)
         B(0,2.456,.086,1.414,.123,.172,cream)
         if(tier){
           B(0,2.318,.331,.312,.321,.159,gilt,1)
           sphere(0,2.463,.435,.102,.164,.098,amber,2)
         }
       })
     }
   }
   function centerBox(){
     B(0,5.921,-21.393,2.318,.278,3.198,red,4)
     B(0,8.98,-21.442,2.392,.216,3.364,cream)
     for(let s of S){
       B(s*1.103,7.532,-21.416,.143,3.004,3.292,cream)
       B(s*.907,7.544,-19.811,.56,2.968,.141,warm)
       for(let j=0;j<4;j++){
         const x=s*(.695+j*.107)
         R(x,6.043,-19.872,x,8.81,-19.872,.112,j%2?red:velvet,4,8)
       }
       B(s*.518,7.444,-22.893,.151,2.831,.171,gold,1)
     }
     B(0,8.803,-19.832,2.431,.372,.271,red,4)
     B(0,8.583,-19.851,2.378,.058,.317,gold,1)
     panel(-1.023,7.641,-21.392,1.217,.341,[2,819,1018,198],Q)
   }
   function circlesRow(tier,i){
     const {r,z,y,rise,pitch,rows}=circles[tier]
     const a=r+i*pitch,at=ring(a,z),n=rows[i],h=y+rise*i
     const [groups,half]=circleLimits(tier,i)
     const parts=i?28:48
     for(let j=0;j<parts;j++){
       const t=half*(2*j/parts-1),u=t+2*half/parts
       const P=(d,h)=>{const [x,z]=at(t,d);return [x,h,z]}
       const Q0=(d,h)=>{const [x,z]=at(u,d);return [x,h,z]}
       // A little overlap below the next riser closes all the wedges
       // as each row's sweep and chord change with the radius.
       F(P(-.012,h),Q0(-.012,h),Q0(pitch+.097,h),P(pitch+.097,h),velvet,4)
       F(P(0,h+.01),Q0(0,h+.01),Q0(0,h-rise-.086),P(0,h-rise-.086),red,4)
       if(!i)ledge(at,t,u,h,tier+2,!(j%2))
       const lower=d=>y-.337+rise*(i+d/pitch)*.464
       F(P(0,lower(0)),Q0(0,lower(0)),Q0(pitch+.081,lower(pitch)),P(pitch+.081,lower(pitch)),warm)
       if(i===rows.length-1)F(P(pitch,h-rise*i-.387),Q0(pitch,h-rise*i-.387),Q0(pitch,h+3.282),P(pitch,h+3.282),cream)
       if(!j||j===parts-1){
         const point=j?Q0:P
         F(point(0,h+.043),point(pitch,h+.043),point(pitch,lower(pitch)),point(0,lower(0)),ivory)
         R(...point(.039,h+.072),...point(.039,h+.984),.036,gold,1)
         R(...point(.037,h+.978),...point(pitch+.078,h+.983),.044,bronze,1)
       }
     }
   }
   function upperRoom(){
     for(let s of S){
       for(let d of [5.486,9.038,12.904]){
         B(s*14.89,d,11.677,3.198,.289,4.327,cream)
       }
       B(s*14.975,14.726,2.738,.322,18.712,22.277,cream)
       B(s*17.406,20.695,-7.543,.476,10.231,22.951,warm)
       B(s*14.962,9.589,2.687,.424,7.397,22.164,ivory)
       B(s*14.017,16.298,11.151,1.901,15.254,5.161,cream)
       B(s*13.066,13.891,11.24,.123,5.527,5.036,cream)
       B(s*13.377,8.557,11.507,.131,5.764,4.301,cream)
       B(s*13.189,7.716,11.597,.196,3.342,4.214,warm)
       for(let z of [9.783,12.841])B(s*13.031,9.011,z,.144,6.492,.098,sand)
       // Dress Circle lighting ladders and the two structural posts.
       for(let i=0;i<3;i++)for(let j=0;j<4;j++){
         const x=s*11.243,z=5.773+.441*j,y=14.112+.452*i
         R(x,y,z,x-.472*s,y+.084,z+.293,.152,iron,0,8)
         R(x-.457*s,y+.083,z+.278,x-.501*s,y+.095,z+.332,.117,i?amber:0x97b1d9,2,8)
       }
       for(let j=0;j<5;j++)B(s*11.311,14.539,5.591+.427*j,.041,1.775,.041,bronze,1)
       for(let i=0;i<4;i++)B(s*11.304,13.813+.467*i,6.436,.046,.053,1.892,bronze,1)
       for(let z of [-9.207,-3.991]){
         const x=s*(z< -5?10.63:11.562)
         R(x,13.603,z,x,18.083,z,.107,cream,0,12)
         for(let y of [13.616,17.76])R(x,y,z,x,y+.198,z,.188,gilt,1,12)
       }
     }
     B(0,18.271,-25.044,35.092,13.677,.449,cream)
     B(0,13.884,-21.882,32.911,10.118,.243,warm)
   }

   function houseCeiling(){
     // The center circle and its surrounding star lights are suspended
     // in a rectangular coffer, with a narrow barrel down either side.
     const z0=-1.735,h=25.412
     B(0,h+.269,-5.662,36.124,.517,38.713,cream)
     for(let s of S){
       B(s*12.691,24.267,-1.298,3.804,.778,28.892,cream)
       B(s*14.039,21.612,-1.271,.271,5.484,29.683,cream)
       B(s*11.188,23.653,1.891,.659,.921,23.362,ivory)
       B(s*10.967,23.476,.381,.389,.219,25.047,gold,1)
       for(let j=0;j<10;j++){
         const at=(j,z)=>{
           const a=Q*j/10
           return [s*(9.457+4.435*cos(a)),20.605+4.751*sin(a),z]
         }
         F(at(j,13.546),at(j,-11.859),at(j+1,-11.859),at(j+1,13.546),j%4?cream:warm)
         for(let z of [-10.997,10.628]){
           const q=(j,z)=>{const [x,y,Z]=at(j,z);return [x-s*.119,y-.132,Z]}
           F(q(j,z-.578),q(j,z+.578),q(j+1,z+.578),q(j+1,z-.578),rosette)
         }
       }
       for(let x of [5.276,6.932,8.219,9.326]){
         B(x*s,25.194,0,.137,.263,27.307,ivory)
         B((x-.033)*s,25.04,.013,.188,.084,27.287,gold,1)
       }
       if(s>0)for(let z of [-10.982,10.613]){
         B(0,24.997,z,20.091,.337,1.488,warm)
         for(let j=-7;j<=7;j++){
           const x=j*1.296
           F([x-.602,24.814,z+.569],[x+.602,24.814,z+.569],[x+.602,24.814,z-.569],[x-.602,24.814,z-.569],rosette)
         }
       }
       for(let j=0;j<15;j++){
         const z=-9.847+j*1.361
         F([s*6.967,24.944,z],[s*8.144,24.944,z],[s*8.144,24.944,z+1.309],[s*6.967,24.944,z+1.309],rosette)
       }
     }
     for(let i=0;i<76;i++){
       const at=(j,r,y)=>[r*1.071*cos(j*TAU/76),y,z0+r*1.071*sin(j*TAU/76)]
       for(let [r,R,a,d,t,u] of [[3.04,3.162,25.333,25.12,gold,1],[3.162,3.256,25.116,25.077,lamp,2],
          [3.256,3.443,25.082,24.894,warm,0],[3.443,3.508,24.893,24.847,gilt,1],
          [3.512,4.272,24.867,24.849,frieze,0],[4.278,4.358,24.858,24.814,cream,0],
          [4.361,4.429,24.819,24.867,gold,1],[4.429,4.711,24.871,25.227,warm,0]]){
         F(at(i,r,a),at(i+1,r,a),at(i+1,R,d),at(i,R,d),t,u)
       }
       if(i%2===0){
         R(...at(i,4.009,24.862),...at(i,4.009,24.728),.137,bronze,1)
         sphere(...at(i,4.009,24.66),.121,.142,.121,lamp,2)
       }
       sphere(...at(i,3.278,25.058),.061,.079,.061,lamp,2)
     }
   }

   function musicianInstrument(i){
     // Local instrument axes. The neck is a continuation of the same
     // arched body on viola and cello, with a different playing angle.
     const cello=i===3,scale=cello?2.148:i===2?1.103:1
     const place=(x,v,u)=>{
       x*=scale;v*=scale;u*=scale
       return cello?[.026+x,.629+v*.944+u*.33,.463-v*.33+u*.944]:
         [.206+x*.898+v*.44,1.147+u,.252+v*.898-x*.44]
     }
     const maple=i%2?0xaa511e:0xb96529,ebony=0x211718,bark=0x6b2e17,rope=0xd5c4a5
     const sections=[[-.179,.028],[-.17,.062],[-.143,.094],[-.101,.106],[-.066,.098],[-.043,.081],
       [-.039,.091],[-.032,.073],[-.014,.056],[.021,.054],[.048,.064],[.059,.079],[.064,.067],
       [.084,.078],[.114,.084],[.139,.078],[.163,.056],[.179,.028]]
     for(let j=1;j<sections.length;j++){
       const [a,r]=sections[j-1],[b,R0]=sections[j]
       for(let s of S){
         const at=(v,x,u)=>place(x*s,v,u)
         F(at(a,r,-.027),at(a,r,.024),at(b,R0,.024),at(b,R0,-.027),bark,1)
         F(at(a,r,.024),at(a,0,.037),at(b,0,.037),at(b,R0,.024),maple,1)
         F(at(a,r,-.027),at(a,0,-.033),at(b,0,-.033),at(b,R0,-.027),bark,1)
         if(rich){
           R(...at(a,r,.024),...at(b,R0,.024),.0019*scale,0xdd8c4d,1,4)
           R(...at(a,r*.936,.026),...at(b,R0*.936,.026),.0011*scale,ebony,7,4)
         }
       }
     }
     const at=(v,x=0,u=.039)=>place(x,v,u)
     R(...at(.091,0,.034),...at(.361,0,.051),.014*scale,bark,1,7,.011*scale)
     R(...at(.051,0,.046),...at(.369,0,.062),.021*scale,ebony,7,7,.013*scale)
     R(...at(-.165,0,.029),...at(-.081,0,.046),.012*scale,ebony,7,6,.027*scale)
     R(...at(-.019,-.021,.049),...at(-.019,.021,.049),.013*scale,0xf2c883,1,5)
     R(...at(.352,0,.047),...at(.399,0,.058),.014*scale,bark,1,7)
     for(const s of S){
       R(...at(-.049,.026*s,.037),...at(.027,.036*s,.034),.003*scale,ebony,7,4)
       for(let j=0;j<2;j++){
         const v=.348+j*.021+s*.008
         R(...at(v,0,.053),...at(v,.035*s,.053),.0047*scale,ebony,7,5)
         sphere(...at(v,.036*s,.052),.006*scale,.006*scale,.006*scale,ebony,7)
       }
     }
     for(let j=0;j<4;j++){
       const x=(j-1.5)*.007
       R(...at(-.133,x,.044),...at(-.019,x,.062),.0009*scale,rope,1,4)
       R(...at(-.019,x,.062),...at(.356,x*.69,.074),.0008*scale,rope,1,4)
     }
     sphere(...at(.403,0,.059),.017*scale,.015*scale,.018*scale,maple,1)
     if(cello)R(...at(-.175,0,0),.025,.012,.658,.007,ebony,7)
     const bow=t=>cello?[.026+t,.774+.072*t,.562]:[.212+.898*t,1.224+.082*t,.274-.44*t]
     const horse=t=>{const [x,y,z]=bow(t);return [x,y-(cello?0:.017),z-(cello?.021:0)]}
     const start=cello?-.318:-.36
     const end=cello?.395:.377
     const a=bow(start)
     R(...a,...bow(end),.0047,bark,10+i*10+1,6)
     R(...horse(start),...horse(end),.0023,rope,10+i*10+1,4)
     R(...a,...bow(start+.065),.0129,ebony,10+i*10+1,6)
     R(...a,...horse(start),.008,ebony,10+i*10+1,5)
     R(...bow(end),...horse(end),.006,maple,10+i*10+1,4)
     return [bow(start+.036),at(.249,0,.049)]
   }
   function player(i){
     const [x,z,a]=quartet[i],[sx,sz]=stands[i],cello=i===3,long=i===0||i===2
     const portrait=H.make(new T.SphereGeometry(1,rich?18:11,rich?12:7))
     const smooth=(...args)=>H.shape(portrait,...args)
     G(sx,stage,sz,a,()=>{
       for(let j=0;j<3;j++){
         const u=TAU*j/3
         R(0,.181,0,.289*cos(u),.014,.289*sin(u),.014,iron,7,5)
       }
       R(0,.124,0,0,.845,0,.016,dark,7,6)
       B(0,.929,0,.478,.311,.019,dark,7,0,-.245)
       B(0,.784,-.013,.504,.032,.11,iron,7)
       F([.215,.804,.001],[-.215,.804,.001],[-.215,1.062,-.069],[.215,1.062,-.069],score)
       R(0,.804,-.013,0,1.057,-.079,.0035,cord,7,5)
       R(-.176,.778,.081,.164,.778,.081,.01,iron,7)
     })
     G(x,stage,z,a,()=>{
       const skin=[0xc0835d,0x916044,0xd0936c,0xbb8160][i]
       const hair=[0x3d2419,0x211818,0x241916,0x644933][i]
       const cloth=[0x231b24,0x28262f,0x191820,0x201e23][i],crease=0x151318
       const blouse=[0x44302e,0xeee0c8,0x39272d,0xf0e3cf][i],black=0x151317
       const body=10+i*10
       for(const s of S){
         for(const q of S)R(.214*s,.011,.196*q,.178*s,.437,.168*q,.0147,iron,7,6)
         R(.173*s,.376,-.161,.173*s,.836,-.247,.014,iron,7,6)
         B(.174*s,.414,0,.036,.044,.386,iron,7)
       }
       B(0,.451,0,.423,.064,.397,0x322525,7)
       B(0,.791,-.223,.416,.129,.048,cord,7,0,-.164)
       for(let s of S){
         const k=cello?s*.274:s*(long?.091:.156),v=.37+s*.041
         const ankle=[k,.081,v-.109*s],knee=[k,.491,v]
         R(...ankle,...knee,.054,cloth,7,8,.081)
         R(...knee,s*.093,.531,.011,.081,cloth,7,8,.103)
         sphere(...knee,.079,.082,.081,cloth,7)
         sphere(k,.057,v-.105*s+.063,.067,.053,.14,black,7,.077*s)
         if(long)R(.097*s,.538,.106,k,.281,v-.028,.119,cloth,7,8,.111)
       }
       sphere(0,.573,.004,.163,.133,.144,cloth,7)
       // Shoulder, waist and ribcage sections with a modest forward lean.
       const sections=[[.547,.177,.13,-.017],[.679,.164,.109,.006],[.798,.133,.102,.042],
          [.926,.171,.122,.052],[1.041,.194,.108,.066],[1.099,.158,.089,.067],[1.135,.074,.068,.081]]
       for(let j=1;j<sections.length;j++)for(let v=0;v<16;v++){
         const at=(j,v)=>{
           const [y,w,d,z]=sections[j],u=v*PI/8
           return [w*sin(u),y,z+d*cos(u)]
         }
         const front=v===0||v===15
         F(at(j-1,v),at(j,v),at(j,v+1),at(j-1,v+1),front&&j>3?blouse:v%4?cloth:crease,body)
       }
       if(!long){
         for(const s of S){
           F([s*.098,1.105,.118],[s*.106,1.021,.162],[.0,.867,.164],[.012*s,1.021,.186],crease,body)
           sphere(.026*s,1.074,.168,.034,.018,.017,black,body)
         }
       }
       R(0,1.082,.077,.005,1.193,.102,.051,skin,body,8,.047)
       const cx=long?.006:-.007
       smooth(cx,1.289,.115,.094,.129,.102,skin,body,.054,-.174,.128)
       smooth(cx,1.327,.086,.101,.112,.105,hair,body)
       smooth(cx,1.235,.155,.077,.072,.061,skin,body)
       smooth(cx-.004,1.261,.215,.013,.024,.014,skin,body,.0,.237)
       smooth(cx-.005,1.245,.224,.016,.009,.011,skin,body)
       smooth(cx,1.202,.178,.037,.028,.029,skin,body)
       if(rich)for(let j=0;j<13;j++){
         const a=PI*(.32+j*.113)
         const x=cx+.081*sin(a),z=.093+.079*cos(a)
         const dx=.016*sin(a+.052),dz=.019*cos(a-.107)
         R(x,1.381,z,x+dx,1.301,z+dz,.0176,j%3===0?crease:hair,body,5,.007)
       }
       if(long){
         smooth(.019,1.236,.014,.096,.142,.067,hair,body)
         smooth(.043,1.194,-.021,.062,.069,.068,hair,body)
         for(let j=0;j<10;j++)R(-.053+j*.014,1.297,.023,-.039+j*.019,1.044+.037*cos(j*3.11),-.052,.015,hair,body,5,.006)
         R(-.011,1.17,-.066,.079,1.166,-.073,.008,crease,body)
       }
       for(let s of S){
         sphere(cx+s*.091,1.265,.115,.014,.023,.014,skin,body)
         sphere(cx+s*.035,1.282,.208,.013,.004,.004,0xe1b28d,body)
         sphere(cx+s*.035,1.281,.211,.004,.004,.003,black,body)
         R(cx+s*.022,1.286,.213,cx+s*.047,1.283,.208,.0021,hair,body,4)
         R(cx+s*.017,1.301,.206,cx+s*.056,1.299,.201,.004,hair,body,4)
         R(cx+s*.063,1.379,.139,cx+s*.089,1.284,.133,.019,hair,body,6,.009)
         if(long)sphere(cx+s*.093,1.237,.117,.006,.008,.006,gold,body)
       }
       R(cx-.019,1.218,.212,cx+.019,1.218,.212,.003,0x904332,body,5)
       const [right,left]=musicianInstrument(i)
       for(let s of S){
         const shoulder=[s*.167,1.044,.067],elbow=s<0?(cello?[-.388,.862,.286]:[-.337,.957,.243]):
           (cello?[.208,1.017,.274]:[.397,.976,.301])
         const hand=s<0?right:left,t=s<0?body+1:body
         sphere(...shoulder,.068,.071,.074,cloth,body)
         R(...shoulder,...elbow,.062,cloth,s<0?body+3:body,8,.046)
         sphere(...elbow,.046,.051,.048,cloth,s<0?body+2:body)
         R(...elbow,...hand,.047,cloth,s<0?body+2:body,8,.027)
         if(!long){
           const j=s<0?body+2:body
           const at=t=>elbow.map((p,i)=>p*(1-t)+hand[i]*t)
           R(...at(.838),...at(.877),.034,crease,j,8,.032)
           R(...at(.889),...at(.962),.03,blouse,j,8,.029)
         }
         sphere(...hand,.039,.036,.039,skin,t)
         for(let j=0;j<4;j++){
           const [u,v,d]=hand
           const p=u+(j-1.5)*.011
           R(p,v+.014,d,p-.013,v-.018,d+.033,.0061,skin,t,5)
         }
       }
     })
   }
   function soundShellTrim(){
     // A continuous entablature follows the three rear bays and returns
     // around both stage doors. All courses share mitered end vertices.
     const rim=[]
     const path=(s,j,d)=>{
       const a=j*Q/7
       return [(6.701+(cove(21.223)-6.701-d)*sin(a))*s,21.223+(rear-21.223-d)*cos(a)]
     }
     rim.push(d=>[line-d,14.587])
     for(let j=7;j>=0;j--)rim.push(d=>path(1,j,d))
     for(let j=0;j<=7;j++)rim.push(d=>path(-1,j,d))
     rim.push(d=>[-line+d,14.587])
     for(let i=1;i<rim.length;i++){
       const point=(i,d,y)=>{const [x,z]=rim[i](d);return [x,y,z]}
       const [x,z]=rim[i-1](.337),[X,Z]=rim[i](.337),l=hypot(X-x,Z-z)
       const p=(r,d,h)=>{
         const a=point(i-1,d,h),b=point(i,d,h)
         return [a[0]+(b[0]-a[0])*r,h,a[2]+(b[2]-a[2])*r]
       }
       for(let [d,y,D,Y,c,u] of [[.086,9.95,.179,10.012,sand,0],[.181,10.016,.222,10.061,gilt,1],
         [.221,10.062,.253,10.138,ivory,0],[.252,10.136,.27,10.363,warm,0],
         [.269,10.361,.364,10.427,ivory,0],[.362,10.424,.372,10.512,gilt,1],
         [.371,10.51,.395,10.641,cream,0],[.392,10.636,.518,10.701,sand,0],
         [.519,10.702,.529,10.881,ivory,0],[.533,10.881,.467,10.944,gilt,1],
         [.469,10.948,.064,11.017,warm,0]]){
         F(p(0,d,y),p(1,d,y),p(1,D,Y),p(0,D,Y),c,u)
       }
       const n=max(1,round(l/.912))
       for(let j=0;j<n;j++){
         const a=j/n,d=(j+1)/n
         F(p(a,.402,10.512),p(d,.402,10.512),p(d,.402,10.641),p(a,.402,10.641),egg)
         F(p(a,.281,10.155),p(d,.281,10.155),p(d,.281,10.354),p(a,.281,10.354),relief)
         if(rich&&l>1)for(let j0=0;j0<4;j0++){
           const point=p(a+(j0+.5)/(4*n),.293,10.363)
           B(...point,.071,.091,.076,gold,1)
         }
       }
       // The higher shadow line is carried behind the pilaster heads.
       for(let [d,y,D,Y,c,u] of [[.057,11.459,.129,11.516,sand,0],[.13,11.511,.188,11.542,gold,1],
         [.189,11.541,.197,11.668,ivory,0],[.193,11.668,.056,11.711,warm,0]]){
         F(p(0,d,y),p(1,d,y),p(1,D,Y),p(0,D,Y),c,u)
       }
     }
     // Corner scrollwork and the broad outline around the plaster arch.
     G(0,0,13.854,PI,()=>{
       for(let s of S){
         B(s*10.671,13.977,.137,.071,4.474,.064,sand)
         B(s*10.768,14.086,.146,.069,4.66,.069,ivory)
         B(s*10.859,13.977,.134,.038,4.661,.047,gold,1)
         for(let j=0;j<3;j++){
           panel(s*9.876,14.899-j*.364,.12,.945,.218,relief)
         }
         for(let j=0;j<9;j++){
           const x=7.053+j*.322
           sphere(s*x,15.362,.142,.057,.081,.044,gilt,1)
         }
         panel(s*10.051,15.806,.114,.794,.621,rosette)
       }
       for(const [h,d,w,c,u] of [[16.181,.069,.057,gold,1],[16.294,.123,.121,ivory,0],[16.503,.166,.179,sand,0]]){
         B(0,h,d,21.81,w,.114,c,u)
       }
     })
   }
   function torches(){
     const {at,r,z,y,start,n}=levels[1],pitch=2*(Q*r+start-z)/n
     for(let j=0;j<=n;j++){
       const [x,d,a]=at((j-n*.5)*pitch,-.051)
       G(x,y,d,a,()=>{
         B(0,1.896,.107,.122,.483,.111,gold,1)
         R(0,1.785,.112,0,1.831,.297,.021,gold,1,6)
         R(0,1.79,.283,0,1.897,.283,.064,bronze,1,7,.129)
         R(0,1.897,.283,0,2.067,.283,.107,amber,2,8,.086)
         sphere(0,2.069,.283,.074,.056,.074,lamp,2)
       })
     }
     // Recessed wall lighting at the upper rear and a strip of light
     // on the stairs between the blocks of balcony chairs.
     for(let tier=0;tier<2;tier++){
       const {r,z,y,rise,pitch,rows}=circles[tier],count=tier?6:4
       for(let j=0;j<rows.length;j++){
         const a=r+j*pitch,at=ring(a,z),n=rows[j]
         for(let i=1;i<count;i++){
           const u=-(n*.56+(count-1)*.829)*.5+Math.ceil(i*n/count)*.56+.829*(i-.5)
           const [x,Z,A]=at(u,.111)
           B(x,y+j*rise+.011,Z,.699,.017,.188,warm,0,A)
           B(x,y+j*rise+.018,Z,.427,.013,.051,lamp,2,A)
         }
       }
     }
   }
   phases(parquet,platform,backdrop,soundShellTrim,shell,houseCeiling,upperRoom,torches,centerBox)
   for(const s of S)phases(function pilasters(){proscenium(s)})
   phases(function orchestraSeating(){parquetSeats(k,H)})
   for(let tier=0;tier<2;tier++){
     const n=levels[tier].n
     for(let i=0;i<n;i+=6)phases(function gallery(){boxRow(tier,i,min(n,i+6))})
     phases(function boxes(){tierSeats(k,H,tier)})
     for(let i=0;i<circles[tier].rows.length;i++)phases(function rake(){circlesRow(tier,i)})
     phases(function auditorium(){circleSeats(k,H,tier)})
   }
   for(let i=0;i<4;i++)phases(function musician(){player(i)})
 }
 // Motion is evaluated at the same 76 bpm as the positional sound.
 // Shift the bow hair along its actual axis. The forearm turns from the
 // elbow, the upper arm follows more slowly and the violin moves with
 // its player's shoulders. No animated scene objects survive unloading.
 const gesture=`
   if(chP.z>12.338 && chP.z<15.604 && abs(chP.x)<4.541 && chP.y>2.284 && chP.y<3.531){
     float id=chP.x>2.45?0.:(chP.x>0.?1.:(chP.x> -2.42?2.:3.));
     vec3 plane=id<.5?vec3(3.46,13.36,-2.082):(id<1.5?vec3(1.433,14.717,-2.681):
       (id<2.5?vec3(-1.348,14.827,2.744):vec3(-3.627,13.29,2.127)));
     vec2 arm=vec2(cos(plane.z),-sin(plane.z));
     vec2 face=vec2(-arm.y,arm.x);
     vec2 off=chP.xz-plane.xy;
     vec3 rest=vec3(dot(off,arm),chP.y-1.819,dot(off,face));
     if(length(off)<.766){
       float beat=chMusic*1.266666667;
       float down=beat*3.14159265;
       float phrase=sin(down*.25+id*.381);
       bool bass=id>2.5;
       float stroke=bass?sin(down*.5+.52):sin(down+id*.228);
       if(id<.5)stroke=mix(stroke,.694*sin(down*2.),smoothstep(.1,.6,sin(.25*down)));
       float u=chFinish-10.*(1.+id);
       vec3 offset=vec3(0.);
       if(u>.49 && u<3.5){
         vec3 elbow=bass?vec3(-.388,.862,.286):vec3(-.337,.957,.243);
         vec3 shoulder=vec3(-.167,1.044,.067);
         float bend=1.;
         if(u>2.5)bend=.273*smoothstep(.0,length(elbow-shoulder),length(rest-shoulder));
         else if(u>1.5)bend=.273+.727*smoothstep(.0,bass?.326:.358,length(rest-elbow));
         offset=(bass?vec3(1.,.072,0.):vec3(.898,.082,-.44))*stroke*bend*(bass?.138:.129);
         offset.y+=.021*sin(down+.912)*bend*(1.-bend);
       }
       float breath=sin(.411*down+id*.367);
       offset+=vec3(phrase*.018,breath*.006,.021*breath)*smoothstep(.492,1.127,rest.y);
       vec3 drift=vec3(arm.x*offset.x+face.x*offset.z,offset.y,arm.y*offset.x+face.y*offset.z);
       transformed+=(vec4(drift,0.)*chInv).xyz;
       chP+=drift;
     }
   }
 `
 window.CarnegieStern={height,block,build,quartet,stands,gesture,reservation}
})()
