// West 125th Street. Coordinate frame, massing and source notes in research/apollo.md.
;(()=>{
 const {sin,cos,PI,max,min,hypot}=Math,TAU=PI*2,side=[-1,1]
 const ivory=0xeae1cd,white=0xfff1d7,ash=0xb3a99a,cream=0xd6cab6,shadow=0x907e6d,amber=0xce8134,wood=0x54372d
 const bronze=0x996e42,gold=0xc29c63,steel=0x9da6a7,pewter=0x575858,walnut=0x3f2522,iron=0x272b2b,black=0x17191b
 const claret=0x5b1a20,ruby=0x8b2322,gasket=0x591415,red=0x9f2c24,charcoal=0x33363a,roof=0x666762
 const rect=(x,u,z,v)=>[[x,z],[u,z],[u,v],[x,v]]
 const walls=[rect(-17.05,17.08,-30.23,-4.33),rect(-16.94,-2.29,-4.33,17.26),
   rect(-17.02,-16.46,17.12,30.24),rect(-9.98,-2.23,17.12,30.22),
   rect(-16.59,-14.45,27.22,27.56),rect(-12.19,-9.88,27.22,27.56),
   rect(-16.64,-15.63,28.1,30.16),rect(-10.83,-9.8,28.05,30.16),
   rect(-16.51,-14.39,25.28,25.57),rect(-12.21,-9.9,25.28,25.57),
   rect(-11.53,-9.78,21.54,24.38),rect(-16.53,-15.33,17.12,21.34)]
 const cache=new WeakMap()
 function materials(k){
   const key=k.shared||k,T=k.T
   if(cache.has(key))return cache.get(key)
   const basic=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)})
   const warm=basic(3.52,1.986,.774),tube=basic(3.95,.047,.012),blue=basic(.26,.38,1.71)
   const mirror=new T.MeshStandardMaterial({color:0x547380,roughness:.247,metalness:.21,transparent:true,opacity:.23,depthWrite:false})
   mirror.customProgramCacheKey=()=>'Apollo-glass1'
   mirror.onBeforeCompile=m=>{m.fragmentShader=m.fragmentShader.replace('#include <opaque_fragment>',`
     float angle=1.-abs(dot(normalize(vViewPosition),normal));
     diffuseColor.a+=.54*pow(angle,2.3);
     outgoingLight+=vec3(.09,.14,.18)*pow(angle,1.8);
     #include <opaque_fragment>`)}
   // Painted signage, poster artwork and the LED matrix share a single atlas.
   const cells={},letters='APOLLO'
   const atlas=k.tex(1536,1536,(c,w,h)=>{
      function print(x,y,width,t,size,color='#fff5de',wt=700,font='Arial'){
         c.font=wt+' '+size+'px '+font;c.fillStyle=color;c.textAlign='center';c.fillText(t,x,y,width)
      }
      function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      function cell(id,x,y,W,H,bg,draw){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip();rect(0,0,W,H,bg)
         cells[id]=[(x+2)/w,1-(y+H-2)/h,(W-4)/w,(H-4)/h];draw();c.restore()
      }
      for(let j=0;j<2;j++)cell('show'+j,0,202*j,880,198,'#eee4dc',()=>{
         const ink='#2d2331'
         const bg=c.createLinearGradient(0,0,0,198);bg.addColorStop(0,'#acafc6');bg.addColorStop(.35,'#f7ebdf');bg.addColorStop(1,'#c6cadb')
         rect(0,0,880,198,bg)
         if(j===0){
            print(440,57,724,'WELCOME  TO  THE  WORLD  FAMOUS',41,ink,800)
            print(440,157,775,'APOLLO THEATER',103,ink,900)
         }else{
            print(440,83,772,'AMATEUR NIGHT',85,ink,900)
            print(440,160,708,'AT THE APOLLO',71,ink,900)
         }
         for(let i=0;i<880;i+=4)rect(i,0,1,198,'#29204d42')
         for(let i=0;i<198;i+=4)rect(0,i,880,1,'#29204d36')
      })
      const copy=[
       ['store','THE APOLLO','#bea27c','#5f3927'],['tickets','BOX  OFFICE','#471a1d','#e2bf88'],['entry','THE  APOLLO','#45161b','#ffe5af'],
       ['blick','BLICK   art materials','#1e2022','#ef4e39'],['banana','BANANA REPUBLIC','#292a2c','#e7e4de'],
       ['pharm','DUANEreade','#191a1c','#f4efee'],['corner','271   WEST 125','#16161a','#ecdfbf'],
       ['game','GameStop','#252426','#fcf5e9'],['phone','Cinderella','#16407c','#ffc735'],['style','HARLEM  STYLE','#7c3e34','#ffedcc'],
       ['stage','STAGE   DOOR','#431b20','#ffeece'],['street','253   WEST   125TH','#262221','#e4d0ad']]
      copy.forEach(([id,t,bg,fg],i)=>cell(id,884+Math.floor(i/6)*326,i%6*66,322,62,bg,()=>{
         print(161,46,294,t,id==='pharm'?42:37,fg,id==='banana'?400:700,id==='banana'?'Georgia':'Arial')
      }))
      cell('flag',0,405,660,158,'#303036',()=>{
        print(330,108,602,'#HARLEMLUV',118,'#edebe1',800)
        rect(28,119,604,5,'#e8974a')
      })
      cell('factory',665,405,334,158,'#333337',()=>{
         print(167,53,304,'BANANA',39,'#e1ddd3',500,'Georgia')
         print(167,96,310,'REPUBLIC',41,'#e1ddd3',500,'Georgia')
         print(167,133,279,'FACTORY STORE',24,'#e1ddd3',500)
      })
      cell('apolloShop',1003,405,528,158,'#bd965f',()=>{
         c.font='bold 102px Arial';c.strokeStyle='#715539';c.lineWidth=2;c.textAlign='center';c.strokeText('THE APOLLO',264,122,489)
      })
      for(let i=0;i<5;i++)cell('poster'+i,304*i,568,300,462,['#8d2027','#161a22','#df712e','#232527','#551618'][i],()=>{
          const fg=['#f8da8a','#ef5145','#212125','#d9c69b','#dab068'][i]
          for(let j=0;j<7;j++){
             c.strokeStyle=fg;c.lineWidth=5;c.beginPath();c.arc(137,237,28+18*j,-1.34+j*.41,1.86+j*.41);c.stroke()
          }
          print(150,55,260,'THE APOLLO',39,fg,900)
          rect(18,67,264,3,fg)
          print(150,133,259,['AMATEUR','HARLEM','JAZZ','LIVE','THE SOUL'][i],67,fg,900)
          print(150,193,262,['NIGHT','NIGHTS','FEST','ON STAGE','OF HARLEM'][i],61,fg,900)
          rect(18,387,264,3,fg)
          print(150,423,257,'125th   STREET   •   NYC',23,fg,700)
      })
      cell('fame',0,1037,382,382,'#846449',()=>{
         for(let i of [13,22]){c.strokeStyle='#d3ab6c';c.lineWidth=4;c.strokeRect(i,i,382-i*2,382-i*2)}
         print(191,88,266,letters,55,'#ecd59a',900)
         c.fillStyle='#dec082';c.beginPath()
         for(let i=0;i<10;i++){let r=i%2?36:84,t=i*PI/5;c.lineTo(191+r*sin(t),195-r*cos(t))}
         c.closePath();c.fill()
         print(191,324,287,'WALK OF FAME',31,'#e7ca82',700)
      })
      for(let i=0;i<4;i++)cell('glass'+i,390+i*282,1037,277,463,'#354753',()=>{
         let g=c.createLinearGradient(0,0,0,463)
         g.addColorStop(0,['#6c8289','#839eae','#374b55','#4e625d'][i])
         g.addColorStop(.41,'#586969');g.addColorStop(.44,'#526168');g.addColorStop(.997,'#273638')
         rect(0,0,277,463,g)
         for(let j=0;j<7;j++){
           let x=j*52-20,y=150+((i*120+j*67)%115)
           rect(x,y,51,316,'#15202645')
           for(let k=0;k<7;k++)rect(x+9,y+11+k*36,21,24,'#26252267')
         }
         if(i===0||i===3)for(let j=0;j<9;j++)rect(0,9+j*12,277,7,'#c7b68e4f')
         rect(2,2,7,463,'#d8d0be3c')
      })
   })
   const sign=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0x605244,roughness:.55})
   const led=new T.MeshBasicMaterial({map:atlas,color:new T.Color(1.15,1.145,1.24)})
   const glass=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0x414c58,roughness:.28,metalness:.15})
   const decals=new Map()
   function planeGeometry(id){
      if(decals.has(id))return decals.get(id)
      const g=new T.PlaneGeometry(),uv=g.attributes.uv,[x,y,w,h]=cells[id]
      for(let j=0;j<uv.count;j++)uv.setXY(j,x+uv.getX(j)*w,y+uv.getY(j)*h)
      decals.set(id,g)
      return g
   }
   // Display cases and racks seen through the surrounding shop glass.
   const display=k.tex(1024,512,(c,w,h)=>{
      const rnd=k.rng(125664)
      for(let s=0;s<4;s++){
         c.save();c.translate(s*256,0)
         c.beginPath();c.rect(0,0,256,512);c.clip()
         const r=(x,y,W,H,col)=>{c.fillStyle=col;c.fillRect(x,y,W,H)}
         const g=c.createLinearGradient(0,0,0,h)
         g.addColorStop(0,'#162129');g.addColorStop(.29,'#353532');g.addColorStop(.78,'#29211c');g.addColorStop(.89,'#73706a');g.addColorStop(1,'#383932')
         r(0,0,256,h,g)
         for(let i=0;i<3;i++){
           r(12+91*i,72,56,5,'#dacdb4')
           r(31+91*i,104,34,4,'#938678')
         }
         const clothes=['#695b4e','#c8b9aa','#76504a','#cda357','#68565e','#ac9d8b','#293442','#38342d']
         if(s<2){
            r(0,213,256,5,'#a69c8c')
            for(let j=0;j<10;j++){
               c.save();c.translate(193-25*j,222+17*rnd())
               r(35,-22,3,28,'#a28a78')
               c.beginPath();c.moveTo(0,26);c.lineTo(24,1);c.lineTo(63,0);c.lineTo(81,21)
               c.lineTo(97,94);c.lineTo(78,101);c.lineTo(71,76);c.lineTo(74,151)
               c.lineTo(16,154);c.lineTo(16,71);c.lineTo(5,107);c.lineTo(-12,102);c.closePath()
               c.fillStyle=clothes[(rnd()*8)|0];c.fill()
               r(34,0,2,153,'#17161177');c.restore()
            }
            r(s?17:141,168,83,95,s?'#d7cbb3':'#702e25')
            c.font='bold 22px Arial';c.fillStyle=s?'#231b19':'#eddfd8';c.fillText(s?'NEW':'SALE',s?29:153,225)
         }else{
            for(let j=0;j<5;j++){
               const y=198+j*54
               r(0,y,256,8,'#999389');r(0,y+9,256,8,'#1d1a16')
               for(let x=4;x<256;x+=17){
                  const H=18+rnd()*17
                  r(x,y-H,15,H,['#c5bb94','#af5642','#746747','#445e68','#b7833c','#757865'][(rnd()*6)|0])
                  r(x+1,y-H*.68,13,H*.34,'#c5c0a38d')
               }
            }
         }
         const glare=c.createLinearGradient(0,0,0,460)
         glare.addColorStop(0,'#8399aa70');glare.addColorStop(1,'#39485249')
         r(0,0,256,h,glare)
         for(let i=0;i<4;i++){
            let x=i*72-14,y=194+rnd()*86
            r(x,y,72,240,'#17283251')
            for(let j=0;j<8;j++)r(x+14,y+9+j*29,28,14,'#1727284a')
         }
         c.restore()
         cells['display'+s]=[(s*256+2)/w,.007,252/w,.986]
      }
   })
   const shops=new T.MeshStandardMaterial({map:display,emissiveMap:display,emissive:0x907b61,roughness:.31,metalness:.08})
   const carpet=k.tex(384,512,(c,w,h)=>{
      c.fillStyle='#721d20';c.fillRect(0,0,w,h)
      for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=12){
         c.fillStyle='#b86d484e';c.fillRect(x+y%24*.5,y,3,3)
      }
      for(let x of [21,31,w-22,w-32]){c.fillStyle='#b78559';c.fillRect(x,0,3,h)}
      for(let y of [29,160,302,450]){
         const glow=c.createRadialGradient(w*.5,y,0,w*.5,y,114)
         glow.addColorStop(0,'#f8b7734d');glow.addColorStop(1,'#f8b77300')
         c.fillStyle=glow;c.fillRect(0,0,w,h)
      }
   })
   const rug=new T.MeshStandardMaterial({map:carpet,emissiveMap:carpet,emissive:0x947452,roughness:.82})
   const out={warm,tube,blue,sign,led,glass,mirror,planeGeometry,shops,rug}
   cache.set(key,out)
   return out
 }

 function build(k,b,lod=0){
   const {T,box,rod,group}=k,near=lod===0,far=lod>=2
   const inside=near&&window.ApolloHouse&&window.ApolloLobby,houseHeight=window.ApolloHouse?17.686:15.859
   const {warm,tube,blue,sign,led,glass,mirror,planeGeometry,shops,rug}=far?{}:materials(k)
   const mat=new T.Matrix4(),scl=new T.Vector3(),rnd=k.rng(253125)
   const redbrick=far?0x9c5e48:k.finish('redbrick'),darkbrick=far?0x765044:k.finish('brownbrick'),buff=far?0xc3ac86:k.finish('buffbrick')
   const plaster=far?0xc4bbab:k.finish('limestone')
   const bulbMesh=new T.SphereGeometry(1,6,4),plane=new T.PlaneGeometry()
   function oval(x,y,z,w,h,d,m){k.add(bulbMesh,m,mat.makeScale(w,h,d).setPosition(x,y,z))}
   function panel(id,x,y,z,w,h,m=sign,turn=0){
     if(far)return
     k.add(planeGeometry(id),m,mat.makeRotationX(turn).scale(scl.set(w,h,1)).setPosition(x,y,z))
   }
   function beam(x,y,z,X,Y,Z,w,d,m){
      box((x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,hypot(X-x,Y-y),d,m,0,0,-Math.atan2(X-x,Y-y))
   }
   function letter(ch,x,y,z,w,h){
     const lines=[]
     if(ch==='A'){
       lines.push([[-.41,-.435],[-.363,-.034],[-.281,.182],[-.157,.35],[0,.444],[.157,.35],[.281,.182],[.363,-.034],[.41,-.435]])
       lines.push([[-.36,-.081],[.36,-.081]])
     }else if(ch==='P'){
       lines.push([[-.34,-.448],[-.34,.411],[.073,.411],[.21,.384],[.315,.301],[.36,.183],[.337,.044],[.234,-.062],[.124,-.096],[-.336,-.096]])
     }else if(ch==='O'){
       lines.push(Array.from({length:25},(_,j)=>[.422*sin(j*TAU/24),.43*cos(j*TAU/24)]))
     }else lines.push([[-.278,.448],[-.278,-.415],[.354,-.415]])
     const thickness=min(w,h)*.181
     for(let path of lines){
       const vectors=path.map(([a,c])=>[x+a*w,y+c*h])
       let s=vectors.map(([u,v],i)=>{
         const prev=vectors[i?i-1:ch==='O'?vectors.length-2:0],next=vectors[i+1]||vectors[ch==='O'?1:i]
         const dx=next[0]-prev[0],dy=next[1]-prev[1],length=hypot(dx,dy)
         return [-dy/length,dx/length]
       })
       for(let j=1;j<vectors.length;j++){
         const [u,v]=vectors[j-1],[U,V]=vectors[j]
         beam(u,v,z,U,V,z,thickness,.101,gasket)
       }
       if(!near)continue
       // Indexed ribbons follow each curve, preserving the dark gap between tubes.
       for(let [size,offset,depth,color] of [[.455,0,.054,red],[.078,-.248,.062,tube],[.078,.248,.062,tube],[.053,0,.066,tube]]){
          const p=[],uv=[],idx=[]
          for(let j=0;j<vectors.length;j++){
             const [u,v]=vectors[j],[dx,dy]=s[j]
             for(let a of side){const L=(offset+size*a)*thickness;p.push(u+L*dx,v+L*dy,z+depth);uv.push(j,a>0?1:0)}
             const q=j*2;if(q)idx.push(q-2,q,q-1,q-1,q,q+1)
          }
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(p,3))
          g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
          g.setIndex(idx);k.add(g,color)
       }
     }
   }
   const X=-13.204
   function marquee(){
     group(X,0,30.245,0,()=>{
       const width=7.488,d=5.581,y=4.444
       box(0,y,d*.5,width,1.965,d,iron)
       box(0,5.451,d*.5,width-.036,.079,d,steel)
       if(far){
         box(0,y,d,width-.379,1.412,.14,ivory)
         box(0,14.691,3.461,.479,12.6,2.042,0xb6553a)
         return
       }
       for(let u of [-1,1]){
         for(let [off,h,depth,color] of [[.897,.211,.074,steel],[.794,.043,.102,blue],[.852,.019,.106,blue],[.697,.055,.087,pewter]]){
            const v=y+u*off
            box(0,v,d+depth*.5,width,h,depth,color)
            for(let s of side)box(s*(width+depth)*.5,v,d*.5,depth,h,d,color)
         }
         rod(u*3.662,y-.977,d-.067,u*3.662,y+.978,d-.067,.194,steel,12)
       }
       panel('show0',0,y,d+.013,width-.428,1.384,led)
       for(let s of side)group(s*(width*.5+.011),y,2.722,s*PI/2,()=>{
          panel('show1',0,0,0,5.202,1.386,led)
          box(0,1.427,-.085,4.756,.956,.19,cream)
          box(0,1.91,-.085,4.531,.042,.19,cream)
          for(let i=0;i<6;i++)letter('APOLLO'[i],(i-2.5)*.737,1.452,.058,.619,.761)
       })
       // The vertical blade hangs above the lettering. A riveted steel
       // lattice cantilevers from the roof over the upper façade.
       for(let s of side){
          box(s*.227,14.649,3.456,.056,12.694,2.002,ivory)
          for(let z of [2.447,4.461])box(s*.222,14.636,z,.074,12.691,.044,steel)
          group(s*.315,14.629,3.451,s*PI/2,()=>{
             for(let i=0;i<6;i++)letter('APOLLO'[i],0,(2.5-i)*2.033,0,1.647,1.703)
             if(near)for(let i=-2;i<=2;i++)box(0,i*2.033,-.05,1.984,.016,.02,ash)
          })
       }
       box(0,14.649,3.456,.424,12.69,2.03,0xc9c0ae)
       for(let j of [8.326,20.978])box(0,j,3.448,.546,.114,2.059,steel)
       for(let s of side){
          const u=s*.65
          for(let z of [-1.226,-.34])box(u,17.148,z,.129,6.72,.139,iron)
          for(let y of [14.722,16.635,18.544,20.355]){
             box(u,y,.556,.127,.131,3.673,iron)
             rod(u,y,2.349,s*.193,y,2.513,.069,iron,6)
             rod(-.654,y,-.344,.654,y,-.344,.054,iron,6)
             if(y<20)rod(u,y,-1.165,u,y+1.82,2.351,.054,iron,6)
             if(near&&y>15)rod(u,y,-.387,u,y-1.88,2.337,.039,iron,6)
          }
          rod(s*.287,8.915,2.398,s*.367,8.93,.044,.068,iron,6)
          rod(s*.287,11.892,2.398,s*.361,11.889,.045,.07,iron,6)
          rod(s*.29,14.46,2.387,s*.29,9.122,2.387,.058,iron,6)
          if(near)for(let y of [10.32,12.976,15.829,17.625,19.812]){
             rod(s*.34,y,2.447,s*.34,y,.01,.047,iron,5)
             rod(s*.325,y,.107,s*.319,y-1.24,2.47,.039,iron,5)
          }
       }
       if(!near)return
       box(0,3.443,2.781,width-.244,.056,d-.062,0x554331)
       k.night?.canopy(0,3.322,d*.5,width-.176,d-.156,0xffd4a1,.968)
       for(let i=-4;i<=4;i++)box(i*.851,3.417,2.776,.028,.042,d-.17,gold)
       for(let i=0;i<=7;i++)box(0,3.414,.18+i*.73,7.333,.044,.049,gold)
       for(let j=0;j<13;j++)for(let i=-8;i<=8;i++){
         if(absEven(i,j))continue
         oval(i*.413,3.383,.284+.412*j,.066,.066,.066,warm)
       }
       for(let u of side)for(let i=0;i<27;i++)oval(u*3.573,3.373,.141+i*.197,.052,.056,.052,warm)
       for(let i=-17;i<=17;i++)oval(i*.198,3.373,5.362,.051,.057,.051,warm)
     })
   }
   const absEven=(i,j)=>Math.abs(i)%2===0&&j%2===1

   function windowBay(x,y,z,w,h,scheme=0,double=false){
      if(far)return
      box(x,y,z,w+.11,h+.12,.156,black)
      panel('glass'+scheme,x,y,z+.085,w,h,glass)
      if(!near)return
      const f=z+.112
      for(let s of side)box(x+s*(w-.05)*.5,y,f,.065,h,.051,pewter)
      box(x,y+(double?.015:.268)*h,f,w,.066,.057,pewter)
      box(x,y-h*.5-.035,f,w+.198,.113,.259,ash)
      box(x,y-h*.5-.081,f+.033,w+.233,.041,.257,cream)
      if(double)box(x,y,f,.057,h,.063,iron)
   }
   function front(){
      const center=-9.62,pitch=3.467
      if(inside){
         box(center,9.816,29.683,14.666,10.275,.394,plaster)
         for(let s of side)box(center+s*7.176,9.803,12.771,.296,10.274,33.815,darkbrick)
      }else{
         box(center,9.816,24.004,14.666,10.275,11.756,plaster)
         box(center,9.806,6.927,14.666,10.263,22.427,darkbrick)
      }
      if(far)return
      group(center,0,29.902,0,()=>{
         const band=(y,h,d,m)=>box(0,y,d*.5-.041,14.729,h,d,m)
         for(let [y,h,d,m] of [[4.739,.186,.494,shadow],[4.879,.133,.502,cream],[5.012,.092,.677,ivory],[5.129,.122,.448,ash],
              [13.132,.301,.341,cream],[13.347,.131,.455,ivory],[13.556,.293,.41,ash],[13.903,.348,.795,cream],
              [14.148,.19,1.02,white],[14.367,.208,.916,cream],[14.71,.556,.443,ivory],[15.017,.107,.519,cream]])band(y,h,d,m)
         for(let i=0;i<4;i++){
            const x=(i-1.5)*pitch
            for(let j=0;j<2;j++){
               const y=j?11.226:6.931
               windowBay(x,y,.093,2.787,2.847,(i+j+1)%4,i===0&&j===0)
               if(near){
                  box(x,y+1.45,.206,2.976,.106,.23,cream)
                  box(x,y+.667,.193,2.814,.036,.095,ash)
                  for(let s of side)box(x+s*1.426,y,.182,.081,2.851,.151,cream)
               }
            }
            box(x,9.098,.075,2.875,1.014,.235,ash)
            if(near){
               box(x,9.094,.189,2.749,.786,.063,cream)
               for(let j=-14;j<=14;j++)box(x+j*.087,9.088,.236,.041,.665,.051,ivory)
               for(let s of side){
                  box(x,9.088+s*.423,.238,2.745,.087,.06,ivory)
                  beam(x,8.708,.306,x+s*.325,8.994,.306,.062,.109,ivory)
                  beam(x+s*.325,8.994,.306,x+s*.351,9.404,.306,.053,.109,ivory)
               }
               box(x,9.195,.274,.639,.451,.127,cream)
               oval(x,9.041,.285,.346,.277,.11,cream)
               box(x,9.403,.301,.814,.082,.235,ivory)
               box(x,12.882,.161,2.801,.324,.166,ash)
               for(let j=-6;j<=6;j++){
                  const u=x+j*.205
                  box(u,12.873,.266,.044,.195,.05,ivory)
                  box(u+.079,12.954,.266,.172,.039,.05,ivory)
                  box(u+.127,12.886,.266,.038,.116,.05,ivory)
               }
            }
         }
         for(let i=-2;i<=2;i++){
           const x=i*pitch,outer=Math.abs(i)===2
           box(x,8.945,.196,outer?.728:.508,7.722,.403,cream)
           for(let [y,h,w,m] of [[5.355,.404,.828,ash],[5.603,.164,.766,ivory],[12.411,.109,.697,ivory],[12.625,.331,.746,cream],[12.889,.16,.941,ivory],[13.063,.134,.978,cream]]){
               box(x,y,.254,w,h,.516,m)
           }
           if(!near)continue
           for(let j=0;j<6;j++){
               const y=6.31+j*1.073
               if(outer){
                  box(x,y,.408,.521,1.05,.035,ash)
                  box(x,y,.434,.454,.972,.024,cream)
               }else for(let u=-2;u<=2;u++){
                  rod(x+u*.099,y-.527,.405,x+u*.099,y+.527,.405,.031,ivory,6)
               }
           }
           if(!outer)for(let s of side){
              const u=x+s*.337
              oval(u,12.75,.508,.171,.146,.17,cream)
              oval(u,12.75,.644,.104,.094,.046,shadow)
              oval(u,12.75,.684,.055,.051,.028,ivory)
           }
           for(let j=-3;j<=3;j++){
              const a=j*.317
              oval(x+.25*sin(a),12.579+.13*cos(a),.511,.058,.086,.044,ivory)
           }
           if(!outer){
              box(x,15.072,.032,.867,.646,.657,cream)
              box(x,15.418,.031,1.055,.112,.758,ivory)
           }
         }
         if(near){
            for(let i=-15;i<=15;i++){
              const u=i*.467
              box(u,13.717,.624,.19,.29,.617,ivory)
              box(u,13.643,.515,.115,.267,.381,ash)
            }
            for(let i=-39;i<=39;i++){
               box(i*.184,4.913,.471,.104,.168,.157,ivory)
               box(i*.184,14.093,.925,.101,.104,.076,cream)
            }
            for(let i=-29;i<=29;i++)box(i*.24,14.68,.412,.012,.549,.01,ash)
         }
      })
   }
   function poster(id,x,z,width=1.06,height=1.661,y=1.77){
      box(x,y,z,width+.105,height+.096,.101,iron)
      if(!near)return
      box(x,y,z+.05,width+.045,height+.059,.021,gold)
      panel('poster'+id,x,y,z+.065,width,height,led)
      box(x,y+height*.487,z+.092,width,.021,.055,warm)
   }
   function glassDoor(x,z,w,open=0){
      group(x,0,z,open,()=>{
        box(0,1.238,0,w,2.476,.026,mirror)
        for(let s of side)box(w*.482*s,1.217,0,.058,2.435,.083,bronze)
        for(let y of [.144,2.363])box(0,y,0,w,.21,.092,bronze)
        for(let s of side)box(0,1.128,.057*s,w*.92,.049,.077,gold)
        rod(w*.344,.873,.068,w*.344,1.448,.068,.025,gold,6)
      })
   }
   function shop(x,z,w,id,prefix,h=4.31,color=iron,label=true){
      group(x,0,z,0,()=>{
        const H=h-.9
        box(0,H*.5-.116,-.733,w-.03,H+.261,.453,black)
        box(0,h-.445,-.234,w-.024,.927,.637,color)
        if(far)return
        if(label)panel(id,0,h-.421,.093,min(w*.91,6.456),.734,led)
        const bays=max(3,Math.round(w/1.966))
        for(let i=0;i<bays;i++){
           const u=(i+.5-bays*.5)*w/bays
           const store=near&&i!==Math.floor(bays*.5)
           const item=(id==='banana'||id==='style'?0:2)+(prefix+i)%2
           panel(store?'display'+item:'glass'+((prefix+i)%4),u,H*.5,-.164,w/bays-.026,H-.08,store?shops:glass)
           if(!near)continue
           box(u-w/bays*.5,H*.5,-.077,.077,H,.137,pewter)
           box(u,H-.508,-.07,w/bays,.061,.149,pewter)
           if(i===Math.floor(bays*.5)){
              box(u,1.137,.014,.091,2.34,.113,steel)
              box(u,2.372,-.001,w/bays,.126,.116,steel)
              for(let s of side)box(u+s*.154,1.205,.113,.033,.644,.043,steel)
           }else if(i%4===1&&prefix%2===1){
              poster((prefix+i)%5,u,-.104,min(w/bays*.581,.834),1.35,1.577)
           }
        }
        box(0,.13,-.036,w,.297,.279,color)
        if(near)for(let s of side)box((w*.5-.055)*s,H*.5,-.15,.139,H,.432,iron)
      })
   }
   function lobby(){
      if(!inside)box(-9.621,2.21,6.444,14.641,4.991,21.597,claret)
      box(-16.732,2.142,23.707,.533,5.086,13.026,walnut)
      if(inside){
        box(-9.727,2.167,25.879,.526,5.042,8.663,walnut)
        box(-5.851,2.188,24.832,7.217,4.978,7.062,iron)
        box(-2.443,2.189,8.589,.327,4.974,25.331,darkbrick)
        box(-16.836,2.19,6.46,.284,5.098,21.638,darkbrick)
      }else{
        box(-9.727,2.167,23.704,.526,5.042,13.011,walnut)
        box(-5.851,2.188,22.761,7.217,4.978,11.202,iron)
      }
      box(-13.212,4.115,23.641,6.583,1.135,13.155,cream)
      box(-13.22,.007,23.839,6.57,.037,13.54,0x4d4543)
      if(far){
         box(-9.621,2.149,29.329,14.55,5.008,1.571,iron)
         return
      }
      box(-5.837,4.089,29.595,7.226,1.243,1.274,bronze)
      panel('apolloShop',-5.837,4.089,30.246,7.12,1.185,sign)
      for(let i=0;i<5;i++){
         const x=-8.754+i*1.459
         box(x,1.756,29.616,1.387,3.533,.527,black)
         poster(i,x,29.996,1.017,1.811,1.659)
         if(near)box(x-.702,1.707,30.022,.096,3.415,.414,gold)
      }
      for(let s of side){
         box(X+s*2.847,1.71,29.17,.94,3.47,2.145,plaster)
         poster(s>0?0:1,X+s*2.848,30.238,.777,1.44)
         group(X+s*2.357,0,29.199,-s*PI/2,()=>poster(s>0?3:2,0,0,.917,1.539))
      }
      if(!near)return
      k.add(plane,rug,mat.makeRotationX(-PI/2).scale(scl.set(5.711,8.221,1)).setPosition(X,.038,21.48))
      for(let n=0;n<7;n++)for(let i=0;i<5;i++){
         const x=X+(n-3)*.919,z=25.936+i*1.012
         box(x,.027,z,.906,.018,.995,(n+i)%2?0x9a8a76:0xafa28f)
      }
      box(X,.043,30.511,6.54,.025,.147,gold)
      for(let u of side){
         const edge=X+u*2.364
         box(edge,.173,29.144,.08,.31,2.18,iron)
         box(X+u*2.849,.177,30.269,1.033,.323,.099,iron)
         box(X+u*2.849,3.286,30.294,1.073,.227,.143,bronze)
         for(let j=0;j<5;j++){
            let y=.408+j*.681
            box(edge,y,29.063,.04,.017,2.17,shadow)
            box(X+u*2.857,y,30.249,.942,.012,.019,shadow)
         }
         for(let v of [-1,1])box(X+u*2.842+v*.449,1.782,30.286,.036,3.05,.041,gold)
         box(edge,3.206,29.133,.082,.081,2.159,bronze)
         box(X+u*1.935,3.402,28.864,.086,.099,2.933,warm)
         box(X+u*2.33,3.431,29.196,.159,.114,2.017,gold)
         for(let j=0;j<4;j++)oval(X+u*2.326,3.36,28.36+j*.532,.061,.063,.061,warm)
      }
      for(let j=0;j<6;j++)box(X,3.529,27.603+j*.419,3.793,.083,.035,gold)
      for(let z of [27.4,25.435]){
         for(let s of side){
            for(let i=0;i<2;i++)glassDoor(X+s*(1.643+i*1.092),z,1.083)
            glassDoor(X+s*1.063,z-.531,1.065,s*PI/2)
         }
         box(X,2.926,z,6.596,.93,.103,mirror)
         box(X,2.492,z,6.638,.144,.142,bronze)
         for(let i=-2;i<=2;i++)box(X+i*1.096,2.962,z,.053,.916,.109,bronze)
         box(X,3.419,z,6.564,.177,.211,walnut)
         panel('entry',X,2.882,z+.076,1.963,.35,led)
      }
      if(!inside){
        for(let i=0;i<6;i++)glassDoor(X+(i-2.5)*1.062,17.39,1.061)
        box(X,1.639,17.29,6.322,3.325,.065,claret)
      }
      for(let s of side){
         for(let j=inside&&s>0?2:0;j<3;j++)group(X+3.212*s,0,18.884+j*2.411,-s*PI/2,()=>poster((s===1?2:0)+j,0,0,1.33,1.983))
         const cut=inside&&s>0
         for(let y of [.15,.89,3.18])box(X+3.154*s,y,cut?23.615:21.446,.265,.121,cut?4.317:8.648,gold)
         box(X+2.531*s,3.361,21.447,1.322,.31,8.413,claret)
         box(X+1.89*s,3.38,21.447,.083,.119,8.354,warm)
         box(X+s*2.099,3.183,21.447,.072,.044,8.401,gold)
      }
      for(let z of [19.19,21.64,24.088,26.357]){
         rod(X,3.094,z,X,3.644,z,.031,gold)
         for(let j=0;j<12;j++){
           const a=j*TAU/12,l=(j%2)?.248:.349
           const u=X+l*sin(a),v=z+l*cos(a)
           rod(X,3.207,z,u,3.063,v,.014,gold,5)
           oval(u,3.027,v,.041,.076,.041,warm)
           rod(u,3.024,v,X,2.787,z,.012,ivory,4)
         }
         oval(X,2.784,z,.079,.085,.079,warm)
      }
      for(let s of side)group(X+s*3.17,0,26.414,-s*PI/2,()=>poster(1,0,0,1.042,1.44))
      group(-10.735,0,23.01,-PI/2,()=>{
        box(0,.566,0,2.72,1.12,1.394,walnut)
        box(0,1.114,0,2.874,.125,1.531,bronze)
        box(0,1.937,0,2.735,1.529,1.389,mirror)
        box(0,2.803,0,2.856,.366,1.544,claret)
        panel('tickets',0,2.82,.786,1.339,.281,led)
        for(let x of [-1.331,0,1.331])box(x,1.927,.705,.051,1.538,.056,gold)
        for(let s of side)box(s*.659,1.683,.72,.475,.437,.043,iron)
      })
      // Outline the ticket queue without closing the passage through the lobby.
      for(let j=0;j<4;j++){
        const z=17.693+j*1.111
        rod(-15.44,.037,z,-15.44,.93,z,.032,gold)
        rod(-15.44,.028,z,-15.44,.111,z,.144,bronze,10)
        oval(-15.44,.944,z,.074,.074,.074,gold)
        if(j<3)for(let p=0;p<6;p++)rod(-15.44,.874-.175*sin(p*PI/6),z+p*1.111/6,-15.44,.874-.175*sin((p+1)*PI/6),z+(p+1)*1.111/6,.023,ruby,5)
      }
      for(let j=0;j<9;j++)for(let s of side){
         const x=X+(j-4)*.806,z=s===1?31.343:32.303
         box(x,.023,z,.644,.037,.644,shadow)
         panel('fame',x,.045,z,.606,.606,sign,-PI/2)
      }
   }

   function roofUnit(x,z,y,w,d,h){
      box(x,y+h*.5,z,w,h,d,pewter)
      if(!near)return
      box(x,y+h+.028,z,w+.115,.092,d+.112,steel)
      const r=min(w,d)*.313
      rod(x,y+h+.079,z,x,y+h+.096,z,r,black,14)
      for(let s of side){
         const u=z+s*(d*.5+.011)
         box(x,y+h*.5,u,w*.83,h*.736,.034,iron)
         for(let i=0;i<=6;i++)box(x,y+h*(.164+.112*i),u+s*.024,w*.828,.022,.046,steel)
      }
      for(let i=0;i<10;i++){
         const a=TAU*i/10
         rod(x,y+h+.107,z,x+r*sin(a),y+h+.107,z+r*cos(a),.019,steel,4)
      }
   }
   function cap(x,z,y,w,d,material=roof){
      box(x,y,z,w,.123,d,material)
      if(far)return
      for(let s of side){
         box(x+s*(w/2-.123),y+.164,z,.216,.377,d,ash)
         box(x,y+.159,z+s*(d/2-.123),w,.355,.206,ash)
      }
      if(near)for(let j=1;j<floorCount(w);j++){
         box(x-w*.5+j*1.618,y+.069,z,.027,.015,d-.5,pewter)
      }
   }
   const floorCount=w=>Math.floor(w/1.618)
   function stage(){
      // Auditorium and stage-house on West 126th, behind the thin lobby wing.
      if(inside){
         box(-16.878,8.461,-17.273,.377,18.43,25.876,darkbrick)
         box(-6.256,8.458,-30.072,21.623,18.431,.287,darkbrick)
         box(10.893,9.512,-30.088,12.597,21.022,.307,darkbrick)
         box(17.024,9.513,-17.301,.312,21.023,25.863,darkbrick)
         box(10.895,9.511,-4.512,12.576,21.022,.302,darkbrick)
         box(1.154,8.457,-4.481,6.924,18.432,.291,darkbrick)
         box(-9.636,16.149,-4.492,14.813,3.092,.249,darkbrick)
         box(4.691,18.721,-17.289,.377,2.601,25.876,darkbrick)
      }else{
         box(-6.256,(houseHeight-.453)*.5,-17.273,21.623,houseHeight+.45,25.876,darkbrick)
         box(10.893,9.513,-17.309,12.597,21.02,25.873,darkbrick)
      }
      cap(-6.25,-17.268,houseHeight,21.667,25.85,0xb5aea0)
      cap(10.85,-17.314,20.016,12.449,25.796,0x999693)
      cap(-9.627,12.684,14.972,14.606,34.209,0x9b9791)
      if(far)return
      box(-9.31,16.697,.173,7.09,1.569,7.948,darkbrick)
      cap(-9.31,.173,17.48,7.056,7.91)
      roofUnit(-5.332,18.21,15.032,3.055,3.981,1.642)
      roofUnit(-11.1,8.81,15.031,2.81,2.906,1.392)
      roofUnit(-13.186,-24.951,houseHeight+.081,4.132,5.918,2.134)
      roofUnit(-13.186,-17.197,houseHeight+.081,4.132,5.918,2.134)
      for(let j=0;j<4;j++)box(-3.958,houseHeight+.218,-8.94-j*4.884,3.081,.333,2.033,pewter)
      if(near){
         for(let s of side){
            rod(-10.361+s*.118,15.334,9.239,-10.361+s*.118,15.334,22.43,.116,steel)
            rod(-10.361+s*.118,15.334,22.43,-5.697,15.334,22.43,.108,steel)
            rod(-5.697,15.334,22.43,-5.697,15.334,18.24,.108,steel)
            box(10.834,20.384,-17.348+s*6.176,3.293,.553,2.05,pewter)
         }
      }
      group(0,0,-30.254,PI,()=>{
         for(let i=0;i<8;i++){
            const x=(i-3.5)*4.19,h=i<3?19.95:houseHeight-.129
            box(x-2.013,h*.5,.065,.568,h,.307,darkbrick)
            box(x,h-.514,.143,4.241,.181,.317,shadow)
            if(i!==3&&i!==5)box(x,2.353,.053,2.836,4.786,.121,iron)
            if(!near)continue
            if(i<2){
               for(let n=0;n<19;n++)box(x,.199+n*.249,.144,2.76,.227,.067,0x625e59)
            }else if(i!==3&&i!==5){
               box(x,1.477,.184,2.58,3.011,.102,0x46433e)
               box(x,1.449,.267,.036,2.965,.064,ash)
               for(let s of side)box(x+.556*s,1.017,.247,.888,.084,.116,steel)
               panel('stage',x,3.522,.143,1.783,.344,sign)
            }
            if(i>4)for(let j=0;j<3;j++)windowBay(x,6.549+j*3.284,.132,1.673,1.816,2,true)
            if(i%2===0)rod(x+1.492,.044,.268,x+1.492,h-.278,.268,.079,pewter)
         }
      })
   }
   function bailey(){
      const west=-85.578,right=-48.062,z=30.041,h=17.239
      box(-66.821,8.185,17.487,37.492,18.074,25.104,redbrick)
      box(-75.608,8.185,2.454,19.908,18.074,5.011,redbrick)
      cap(-66.821,17.479,h,37.492,25.08,0x565358)
      cap(-75.608,2.423,h,19.887,4.981,0x65645e)
      box(-60.566,20.73,15.247,14.478,7.08,9.111,redbrick)
      cap(-60.566,15.247,24.272,14.478,9.11,0x918574)
      roofUnit(-77.601,23.076,17.314,4.341,2.648,1.488)
      if(far)return
      function elevation(w,n){
         const W=w/n
         for(let j=0;j<n;j++){
            const x=(j-(n-1)*.5)*W
            windowBay(x,7.243,.064,W-.838,3.433,2,true)
            if(near){
              for(let s of side)box(x+s*W*.228,7.238,.186,.066,3.499,.081,black)
              box(x-W*.5+.092,7.211,.166,.362,4.048,.306,redbrick)
            }
            for(let i=0;i<2;i++)for(let s of side){
               const u=x+s*W*.191,y=11.188+i*3.763
               windowBay(u,y,.081,W*.256,2.506,(j+i+4+s)%4,true)
               if(near)box(u,y+1.36,.146,W*.318,.16,.227,shadow)
            }
         }
         for(let [y,t,m] of [[5.178,.261,cream],[5.417,.174,ash],[9.249,.222,ash],[9.391,.097,ivory],[16.39,.114,cream],[17.165,.193,cream]])
           box(0,y,.199,w,t,.391,m)
         box(0,4.725,.128,w,.783,.622,ivory)
         box(0,2.12,.139,w,4.317,.259,iron)
         for(let j=0;j<n;j++)shop((j+.5-n*.5)*W,.601,W,'pharm',j,4.25,black,j===1||j===n-2)
         if(near){
            for(let j=0;j<n*2;j++)box((j+.5-n)*W*.5,16.965,.129,.226,.299,.264,redbrick)
         }
      }
      group((west+right)*.5,0,z,0,()=>elevation(37.498,7))
      group(west,0,15,-PI*.5,()=>elevation(29.985,6))
      if(near){
         for(let j=0;j<4;j++)windowBay(-65.811+j*3.439,20.408,19.95,2.701,4.58,1)
         for(let j=0;j<2;j++)roofUnit(-63.211+j*5.549,14.57,24.353,3.63,5.964,1.657)
         box(-65.113,9.926,30.19,.165,7.739,.249,pewter)
         group(-65.119,8.422,30.624,PI*.5,()=>{
            box(0,0,0,1.515,6.482,.165,iron)
            for(let s of side)group(0,0,.097*s,s>0?0:PI,()=>{
               k.add(planeGeometry('corner'),sign,mat.makeRotationZ(PI*.5).scale(scl.set(5.88,1.092,1)))
            })
         })
      }
   }
   function blick(){
      const front=29.933
      box(-32.508,6.203,14.824,30.864,14.315,30.163,charcoal)
      cap(-32.508,14.828,13.381,30.859,30.101,0xc7c3b4)
      if(far)return
      box(-32.58,12.739,30.189,30.851,.253,.71,pewter)
      box(-32.58,5.631,30.057,30.966,1.081,.442,iron)
      box(-32.58,8.727,30.093,30.959,4.653,.368,charcoal)
      panel('flag',-34.56,8.674,30.329,15.632,3.833,sign)
      panel('factory',-19.957,10.652,30.352,4.299,2.171,sign)
      if(near)for(let j=0;j<78;j++)box(-32.511,5.443+j*.097,30.298,30.861,.021,.038,0x44474a)
      for(let i=0;i<4;i++)shop(-44.18+i*7.701,front+.42,7.689,i===3?'blick':'banana',i,5.298,charcoal,i===1||i===3)
      for(let j=0;j<4;j++)roofUnit(-43.847+j*4.625,10.943,13.421,2.416,4.023,1.259)
   }
   function east(){
      if(window.ApolloRetail?.neighbors&&window.ApolloLobby)return window.ApolloRetail.neighbors(k,b,lod,{panel,windowBay,shop,roofUnit,cap,mirror,glass,led,sign,shops,buff,plaster,warm})
      box(9.174,7.295,19.662,22.776,16.391,20.928,buff)
      box(16.284,7.295,4.521,8.609,16.391,9.264,buff)
      cap(9.171,19.663,15.516,22.779,20.922,0xe2ded4)
      cap(16.289,4.507,15.511,8.604,9.239,0xd8d4c2)
      box(28.642,4.579,14.923,15.807,11.012,30.19,plaster)
      cap(28.642,14.919,10.096,15.798,30.187,0xa09a89)
      if(far)return
      for(let i=0;i<3;i++){
         let u=1.511+i*7.591
         shop(u,30.414,7.476,i===0?'game':i===1?'style':'phone',i+4,4.221)
         for(let j=0;j<3;j++)for(let s of side)windowBay(u+s*1.721,6.121+j*3.511,30.222,1.678,2.326,(i+j+2+s)%4,true)
         if(i===0){
            box(u,7.139,30.427,7.384,.969,.3,0xeeb73d)
            panel('phone',u,7.139,30.586,7.266,.901,sign)
         }
         if(near){
           for(let s of side)box(u+s*3.637,9.603,30.271,.147,10.736,.27,cream)
           roofUnit(u,24.252,15.598,2.408,3.244,1.248)
         }
      }
      for(let h of [4.426,7.859,14.519,15.112])box(9.161,h,30.326,22.721,.203,.47,ash)
      for(let s of side){
         const u=28.65+s*3.929
         shop(u,30.364,7.822,s===1?'style':'game',3,4.961)
         windowBay(u,7.425,30.123,6.342,3.673,1,true)
         if(near)for(let j=-2;j<=2;j++)box(u+j*1.136,7.445,30.296,.079,3.779,.131,steel)
      }
      for(let h of [5.167,9.724,10.054])box(28.653,h,30.196,15.791,.196,.546,cream)
   }
   group(b.x,0,b.z,b.ry,()=>{
      const parts=[stage,front,lobby,marquee,bailey,blick,east]
      if(inside)parts.push(function auditorium(){window.ApolloHouse.build(k,b,lod)})
      if(k.phases&&window.ApolloHouse)k.phases(...parts)
      else for(let step of parts)step()
   })
 }
 window.Landmarks ||= {}
 window.Landmarks.apollo={bins:['1058654','1089941','1058652','1058655','1058656'],ignoreBins:['1058654'],north:29,walls,build,
   // Preserve the original two-tone GameStop fascia above the open bay.
   init(k,b){
     if(window.ApolloLobby)window.ApolloRetail?.prepare?.(this)
     const rooms=window.CityDoorCut?.(k,b,this,[{id:1058655,h:3.353,head:2.814,trim:iron,fascia:false}])
     for(let p of rooms||[])if(String(p.id)==='1058655')window.ApolloRetail?.games?.(p)
   }}
})()

