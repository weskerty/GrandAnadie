// William Van Alen, 405 Lexington Avenue. See research/chrysler.md for the
// initial exterior survey. This pass also integrates TurtleBayLobby, its
// 42nd and 43rd Street doors and the East 43rd Street coffee room. Furniture, ornament
// profiles and service roofs use estimated dimensions. The crown and eagles
// are original lofts based on the successive vaults, polished sheet metal,
// fluting and hood ornaments described in the designation report.
// https://s-media.nyc.gov/agencies/lpc/lp/0992.pdf
// https://s-media.nyc.gov/agencies/lpc/lp/0996.pdf
;(() => {
 const pi=Math.PI, side=[-1,1], abs=Math.abs
 const marble=0xe5dfd2, grout=0xb3aea6, brick=0xd3cec0, pale=0xf0ecdf, graphite=0x323539, slate=0x51575d, voids=0x12191e
 const registry=(window.Landmarks ||= {})
 // Surveyed street frame. The avenue footpath is narrower than the
 // 42nd Street sidewalk. Keep the lamps and hydrants already present.
 const bins=[[-33.796,27.661],[1.727,36.281]],news=[-23.713,36.221]
 registry.chrysler={bins:['1036156'],north:29,phased:true,phaseMid:true,phaseFar:true,
 // Room inside the surveyed shell. WatchHouse occupies two bays on
 // East 43rd Street. The doorway and bank positions are approximate.
 // https://watchhouse.com/blogs/locations/chrysler-building
 // https://www.chase.com/locator/banking/us/ny/new-york/405-lexington-ave
 exteriorGuests:[
    {x:-29.615,z:31.413,y:.024,yaw:3.075,role:'browse'},
    {x:-25.725,z:31.514,y:.024,yaw:2.824,role:'view'},
    {x:-24.846,z:31.737,y:.024,yaw:-2.881,role:'view'},
    {x:-22.34,z:36.079,y:0,yaw:-1.951,role:'phone'},
    {x:-16.816,z:35.674,y:0,yaw:1.28,role:'order'},
    {x:-13.701,z:31.429,y:.024,yaw:-2.346,role:'phone'},
    {x:-2.811,z:31.436,y:.024,yaw:-2.93,role:'browse'},
    {x:11.291,z:31.471,y:.024,yaw:-1.515,role:'coffee'},
    {x:10.468,z:31.161,y:.024,yaw:1.209,role:'view'},
    {x:-33.652,z:12.07,y:0,yaw:-1.019,role:'phone'}
 ],
 prepareView(group,eye,site){window.ChryslerLobby?.prepareView(group,eye,site)},
 init(k,b){
   if(!window.TurtleBayLobby||!window.ChryslerLobby)return
   window.TurtleBayLobby.open(this,k,b)
   const lobbyBlock=this.block,lobbyHeight=this.walk
   // The fitted 43rd Street face extends a few centimetres beyond
   // the architectural threshold. Bridge that sliver at every entrance.
   const crossing=(x,z)=>abs(x+8.88)<.783&&abs(z)>30.17&&abs(z)<30.711||
      abs(z)<.783&&x< -30.802&&x> -31.341
   // Street survey puts a strip of the south sidewalk 19 cm below
   // grade. Carry the stone apron out to the actual pavement seam.
   this.walk=(x,z)=>{
     if(z>30.29&&z<31.788&&x> -30.853&&x<19.36)return .024
     if(crossing(x,z))return .016
     return window.ChryslerCoffee?.walk(x,z)??lobbyHeight(x,z)
   }
   this.block=(x,z)=>{
     if(crossing(x,z))return false
     if(Math.abs(x-news[0])<.811&&Math.abs(z-news[1])<.285)return true
     if(z>27.26&&bins.some(([u,v])=>(x-u)**2+(z-v)**2<.127))return true
     return window.ChryslerCoffee?.block(x,z)??lobbyBlock(x,z)
   }
 },
 build(k,b,lod=0){
   const {T,group,box,plane}=k, hero=!lod, mid=lod<2
   const lobby=hero&&window.ChryslerLobby&&window.TurtleBayLobby
   // The skyline uses the casements. Street signs are visible at block
   // distance, and only the close entrances carry the marble threshold.
   const resume=()=>registry.chrysler.build(k,b,lod)
   const set=k.shared.chrysler
   if(!set)return k.sharedSheets('chrysler',finishes,resume)
   if(mid&&!k.shared.chryslerSigns)return k.sharedSheets('chryslerSigns',lettering,resume)
   if(hero&&!k.shared.chryslerMarble)return k.sharedSheets('chryslerMarble',marbleFloor,resume)
   if(hero&&!k.shared.chryslerGallery)return k.sharedSheets('chryslerGallery',gallery,resume)
   if(mid&&!set.words)Object.assign(set,k.shared.chryslerSigns)
   if(hero&&!set.plinth)Object.assign(set,k.shared.chryslerGallery)
   if(hero&&!set.threshold)Object.assign(set,k.shared.chryslerMarble)
   const {silver,granite,windows,sash,shop,opals,black}=set
   // Coordinates are with respect to the center of the setback tower, not the lobby.
   const W=Math.min(50.3,b.w-11.4), D=Math.min(60.6,b.depth), x0=(W-b.w)*.5
   // The kit copies patch data immediately. Reuse scratch triangles
   // and quads for the small folded surfaces and custom atlas strips.
   function drawing(n){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n),3))
     g.setAttribute('normal',new T.BufferAttribute(new Float32Array(3*n),3))
     g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*n),2))
     if(n===4)g.setIndex([0,1,2,0,2,3])
     return g
   }
   const tri=drawing(3),quad=drawing(4)
   group(b.x,0,b.z,b.ry,()=>{
     k.phases(podium)
     if(hero)k.phases(curbs)
     if(lobby)k.phases(function vestibule(){lobby.draw(k,b)},function watchHouse(){window.ChryslerCoffee?.build(k,b,set)})
     k.phases(function shaft(){
     // Two light courts. Above their heads the slab contracts in successive steps.
     court(17.8,66.6,W,D,x0,17.7,12,0)
     court(66.6,74.1,48.8,49,-4.1,17.7,2,1)
     court(74.1,89.6,43.3,48.6,-2.05,17.7,4,2)
     terrace(89.6,100.8,38.1,43.4,3,3)
     terrace(100.8,111.75,32.8,38,3,4)
     terrace(111.75,113.9,32.8,38,1,5)
     terrace(113.9,210.6,27.5,32.65,28,6)
     })
     if(hero&&!k.eco)k.phases(service)
     k.phases(perch,dome,function releasePatches(){
       tri.dispose();quad.dispose();if(eagle.molds)for(const [g] of eagle.molds)g.dispose()
     })
   })

   // Primitive polygons in the current local frame, with optional atlas coordinates.
   function patch(m,a,c,d,e,uv){
     // The barrel closes to a point at the four diagonal seams.
     if(e&&a[0]===e[0]&&a[1]===e[1]&&a[2]===e[2])e=undefined
     if(e&&d[0]===c[0]&&d[1]===c[1]&&d[2]===c[2]){d=e;e=undefined}
     const g=e?quad:tri,p=g.attributes.position.array,t=g.attributes.uv.array
     p.set(a);p.set(c,3);p.set(d,6)
     if(e)p.set(e,9)
     if(uv)t.set(uv);else t.fill(0)
     g.computeVertexNormals()
     k.add(g,m)
   }
   function panel(m,x,y,z,w,h,u=0,v=0,U=1,V=1){
     patch(m,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[u,v,U,v,U,V,u,V])
   }
   function line(x,y,X,Y,z,t,m,depth=t){
     box((x+X)/2,(y+Y)/2,z,Math.hypot(y-Y,x-X),t,depth,m,0,0,Math.atan2(Y-y,X-x))
   }
   function sheet(x,z,w,d,fn){
     group(x,0,z+d/2,0,()=>fn(w,0))
     group(x+w/2,0,z,pi/2,()=>fn(d,1))
     group(x,0,z-d/2,pi,()=>fn(w,2))
     group(x-w/2,0,z,-pi/2,()=>fn(d,3))
   }
   function lid(x,z,w,d,y){
     plane(x,y,z,w,d,hero?k.finish('concrete'):0x858582,0,-pi/2)
     if(mid)sheet(x,z,w,d,L=>box(0,y+.025,-.09,L,.16,.22,silver))
   }
   // Window surrounds are flush with the brick, an intentional feature of the original.
   function wall(x,y,w,h,rows,style,n=Math.max(1,Math.round(w/2.23)),z=0){
     if(w<=.01)return
     const H=h/rows, pitch=w/n
     for(let i=0;i<rows;i++){
       let st=style
       if(st===2&&i>1)st=1
       if(st===3&&i!==rows-1)st=4

       const v=(7-st)/8
       // The atlas repeats horizontally. A whole number of repeats
       // carries the floor address without changing its source tile.
       const u=(st===5?0:((i*5+Math.floor(y*w))%8)/8)+8*Math.round((y+H*i)*.283)
       panel(windows,x,y+H*i,z,w,H,u,v+.00065,u+n/8,v+.12435)
     }
     if(hero&&!k.eco&&style===7){
       // White marble and recessed square spiral vents under each pair
       // of second-floor windows, with full-height steel mullions.
       for(let j=0;j<n;j++){
          const X=x+(j+.5)*pitch
          const win=pitch*.705
          plane(X,y+.621,z+.023,win,.592,0x626668)
          for(let t of side){
             plane(X+t*(win*.5-.153),y+.594,z+.038,.295,.548,0x232629)
             const u=X+t*(win*.5-.159)
             for(let [dx,dy,W,H] of [[-.121,.016,.025,.397],[.019,.206,.274,.039],[.121,.139,.028,.167],[.046,.046,.177,.032],[-.041,-.062,.028,.232],[.029,-.173,.166,.031]]){
                plane(u+t*dx,y+.581+dy,z+.056,W,H,silver)
             }
             plane(X+t*win*.5,y+H*.516,z+.027,.056,H*.613,silver)
          }
          plane(X,y+.598,z+.052,Math.max(.211,win-.643),.493,0xa5a59c)
          for(let r=1;r<rows;r++){
             plane(X,y+H*r+.536,z+.024,win+.153,.752,marble)
             plane(X,y+H*r+.882,z+.043,win,.064,0x746b62)
          }
          for(let r=0;r<rows;r++){
             plane(X,y+H*(r+.516),z+.065,.044,H*.567,0x404246)
             plane(X,y+H*(r+.208),z+.086,win,.052,silver)
          }
       }
     }
     if(hero&&(!k.eco||style!==0)&&style<=2){
       for(let i=1;i<n;i+=style===0?2:1)box(x+i*pitch,y+h/2,z+.013,.072,h,.05,style===0?grout:marble)
       if(!style)for(let i=1;i<rows;i+=2)box(x+w/2,y+i*H,z+.016,w,.076,.045,pale)
     }
   }
   function court(y,Y,w,d,c,gap,rows,style){
     const wing=(d-gap)/2, span=27.5
     for(const s of side){
       group(c,0,s*d/2,s<0?pi:0,()=>{
         wall(-w/2,y,w,Y-y,rows,style)
         if(hero&&!k.eco&&style===2){
           const n=Math.round(w/2.23)
           for(let j=0;j<n;j++){
             const x=w*((j+.5)/n-.5)
             for(const h of [y+3.875,y+7.75]){
               for(const t of side)line(x,h-.53,x+t*.66,h+.38,.055,.085,silver)
               box(x,h,.061,.125,1.05,.13,silver)
             }
           }
         }
         if(mid&&style===2)for(const t of side){
           group(t*(w/2-.56),Y,-.53,0,()=>{
             box(0,.25,0,1.36,.6,1.36,marble)
             for(let j=0;j<8;j++)group(0,0,0,j*pi/4,()=>{
               patch(silver,[-.31,.23,.54],[.31,.23,.54],[0,1.86,.95])
               patch(silver,[-.205,.45,.44],[.205,.45,.44],[0,2.72,.22])
             })
           })
         }
       })
       for(const t of side){
         group(c+t*w/2,0,s*(gap+wing)/2,t*pi/2,()=>wall(-wing/2,y,wing,Y-y,rows,style))
         const dx=(w-span)/2+t*c
         if(dx>0)group(t*(span+dx)/2,0,s*gap/2,s>0?pi:0,()=>wall(-dx/2,y,dx,Y-y,rows,style))
       }
       group(s*span/2,0,0,s*pi/2,()=>wall(-gap/2,y,gap,Y-y,rows,style))
       lid(c,s*(gap+wing)/2,w,wing,Y)
     }
     lid(0,0,span,gap,Y)
   }
   function terrace(y,Y,w,d,rows,style){
     const h=Y-y
     lid(0,0,w,d,Y)
     sheet(0,0,w,d,(L,i)=>{
       if(style===6&&!mid){
         panel(set.skyline,-L/2,y,0,L,h,0,0,1,rows/7)
       }else if(style===6){
         // Three paired central strips with continuous ribs, then black horizontal corner bands.
         for(const s of side)wall(s===1?7.05:-L/2,y,L/2-7.05,h,rows,4,i%2?5:4)
         for(let j=-1;j<=1;j++){
           const x=j*4.7
           wall(x-2.35,y,4.7,h,rows,6,2)
           box(x,y+h/2,.078,.31,h,.23,pale)
           for(const s of side){
             box(x+s*1.87,y+h/2,.041,.47,h,.124,marble)
             if(hero)box(x+s*1.615,y+h/2,.108,.055,h,.066,grout)
           }
         }
       }else{
         const n=style===5?2*Math.round(L/5.6):Math.round(L/2.1)
         wall(-L/2,y,L,h,rows,style,n)
         if(hero&&!k.eco&&style===5)for(let j=0;j<n;j++){
           const x=L*((j+.5)/n-.5)
           k.rod(x,y+h*.51,.008,x,y+h*.51,.105,.206,silver,12)
           k.rod(x,y+h*.51,.1,x,y+h*.51,.159,.101,slate,10)
         }
       }
     })
     if(mid&&style===5)for(const sx of side)for(const sz of side){
       group(sx*w/2,Y,sz*d/2,Math.atan2(sx,sz),()=>{
         // Winged radiator caps, 15 ft across.
         const lathe=new T.LatheGeometry([[.45,-2.3],[.66,-1.4],[1.03,-.72],[1.45,-.27],[1.54,-.04],[1.53,.13],[1.34,.26],[.01,.26]].map(a=>new T.Vector2(...a)),hero?20:8)
         k.add(lathe,silver);lathe.dispose()
         if(hero){
           // The cap has pressed wings raked back, a ring in the nose
           // and a light strip running down the centre of the shell.
           k.rod(0,.233,0,0,.396,0,1.165,graphite,24)
           k.rod(0,.366,0,0,.487,0,1.146,silver,24)
           k.sphere(0,.825,.24,.639,.462,.971,silver)
           k.rod(0,.869,.851,0,.869,1.174,.384,graphite,16)
           k.rod(0,.869,1.145,0,.869,1.225,.338,silver,16)
           k.rod(0,.869,1.198,0,.869,1.251,.237,slate,16)
           box(0,1.174,.189,.088,.348,1.394,silver,0,.174)
         }
         for(const s of side)for(let j=0;j<(hero?5:1);j++){
           const dx=hero?1.284+.254*j:2.344
           const dz=dx*.513,y=hero ? .631+j*.219 : 1.13,depth=hero ? .199 : 1.062
           box(s*dx*.5,y,.321-dz*.5,Math.hypot(dx,dz),depth,.567,silver,s*.474,0,s*.086)
           if(hero){
              box(s*(dx*.5+.066),y+.065,.457-dz*.5,Math.hypot(dx,dz),.054,.371,silver,s*.474,0,s*.086)
              for(let u=1;u<=4;u++){
                 const r=.364+.134*u
                 plane(s*(dx*r+.139),y+.05+dx*(r-.5)*.086,.612-dz*r,.031,.141,slate,s*.474,0,s*-.17)
              }
           }
         }
       })
     }
   }
   // Coping follows the exposed ends of the setbacks. These service
   // fittings are indicative. Preserve both light courts and their sightlines.
   function service(){
      const zinc=k.finish('zinc')
      function casing(x,y,z,w,d,h){
         box(x,y+.095,z,w+.16,.188,d+.16,graphite)
         box(x,y+.183+h*.5,z,w,h,d,zinc)
         box(x,y+.198+h,z,w+.135,.112,d+.112,0x909295)
         for(let s of side){
            plane(x,y+.182+h*.5,z+s*(d*.5+.007),w-.143,h*.744,graphite,s>0?0:pi)
            for(let j=0;j<6;j++)plane(x,y+.181+h*(.198+j*.12),z+s*(d*.5+.031),w-.159,h*.051,grout,s>0?0:pi,-.17)
         }
         const n=Math.max(1,Math.floor(w/1.499))
         for(let j=0;j<n;j++){
            const u=x+w*((j+.5)/n-.5)
            k.rod(u,y+h+.248,z,u,y+h+.32,z,.616,voids,12)
            for(let i=-2;i<=2;i++)plane(u,y+h+.33,z+.211*i,1.129-.08*i*i,.025,grout,0,-pi/2)
         }
      }
      for(let s of side){
         casing(-22.862,66.6,s*27.44,5.837,2.283,1.342)
         casing(9.783,66.6,s*27.41,7.015,2.782,1.821)
         casing(-27.222,17.8,s*4.157,2.731,2.468,1.012)
         box(-5.824,66.948,s*27.583,28.282,.611,.863,zinc)
         for(let j=-12;j<=12;j++)box(-5.817+j*1.072,66.951,s*27.583,.034,.668,.932,0x686664)
         for(let [y,w,d] of [[66.6,50.3,30.3],[74.1,48.8,24.5],[89.6,43.3,24.3],[100.8,38.1,21.7]]){
            const x=y===66.6?x0:y===74.1?-4.1:y===89.6?-2.05:0
            box(x,y+.262,s*(d-.169),w-.242,.436,.259,brick)
            box(x,y+.491,s*(d-.17),w,.075,.369,zinc)
         }
         // 61st-floor terrace, with grates and lighting beneath the eagles.
         group(0,214.7,s*16.325,s<0?pi:0,()=>{
            for(let j=-6;j<=6;j++)plane(j,.011,-.944,.021,1.732,grout,0,-pi/2)
            for(let z of [-1.74,-.271])plane(0,.009,z,13.21,.168,slate,0,-pi/2)
            for(let j=-2;j<=2;j++){
               box(j*2.74,.077,-1.829,.473,.136,.394,0x57544e)
               box(j*2.74,.283,-1.839,.648,.312,.317,slate,0,.674)
               plane(j*2.74,.399,-1.968,.494,.224,marble,pi,-.674)
            }
         })
         group(s*13.75,214.7,0,s*pi/2,()=>{
            for(let z of [-1.29,-.217])plane(0,.016,z,13.21,.129,graphite,0,-pi/2)
         })
      }
      casing(24.846,66.6,-20.866,4.855,8.134,2.018)
      casing(22.683,17.8,-2.98,2.729,2.168,1.32)
   }
   function perch(){
     // Level 61 has eight eagle bases around a chamfered perimeter.
     sheet(0,0,27.5,32.65,(L,i)=>{
       wall(-L/2,210.6,L,3.63,1,4)
       box(0,214.46,0,L,.49,.28,marble)
       if(mid)for(const s of side)group(s*8.68,214.8,0,s*pi/4,()=>{
         eagle()
       })
     })
     lid(0,0,27.5,32.65,214.7)
     if(mid)for(const s of side)for(const t of side){
       group(s*7.89,0,t*11.62,Math.atan2(s,t),()=>{
         wall(-2.15,214.72,4.3,19.55,5,4,2)
         box(0,224.46,-1.64,4.3,19.49,3.21,brick)
         box(0,234.26,-1.6,4.35,.25,3.34,silver)
       })
     }
   }
   function eagle(){
     // Smoothly loft the separate pressed parts along the projecting beak.
     // Each section is depth, half breadth, centre, half height. The neck
     // and cheek are nearly rectangular, with much rounder folds at the beak.
     if(!eagle.molds){
       const molds=[]
       function press(sections,exponent=.72,m=silver,n=hero&&!k.eco?16:8){
          const g=new T.BufferGeometry(),vert=[],idx=[]
          const round=t=>Math.sign(t)*Math.pow(Math.abs(t),exponent)
          for(let [i,[z,w,c,h]] of sections.entries())for(let j=0;j<n;j++){
             const a=j*2*pi/n,p=(i-1)*n+j,q=(i-1)*n+(j+1)%n
             vert.push(w*round(Math.sin(a)),c+h*round(Math.cos(a)),z)
             if(i)idx.push(p,p+n,q,q,p+n,q+n)
          }
          const end=vert.length/3-n
          for(let j=1;j<n-1;j++)idx.push(0,j,j+1,end,end+j+1,end+j)
          g.setAttribute('position',new T.Float32BufferAttribute(vert,3))
          g.setIndex(idx);g.computeVertexNormals()
          molds.push([g,m])
       }
       press(hero?[[-1.563,.96,.325,.694],[-.5,.884,.27,.826],[.12,.846,.203,.862],[.39,.76,.165,.865],[.85,.654,.286,.614],[1.38,.552,.476,.419],[1.71,.404,.591,.325],[1.989,.365,.572,.283],[2.181,.22,.423,.13]]:[[-1.46,.91,.181,.882],[.392,.71,.142,.842],[1.961,.454,.55,.412],[2.52,.224,.405,.245],[2.59,.091,.162,.155]],.553)
       if(hero){
          // The swept brow, upper bill, mouth line and lower jaw meet in
          // opposed curves. Two independent flutes encircle the shoulders.
          press([[.026,.794,.784,.282],[.545,.751,.767,.396],[1.333,.623,.948,.229],[1.845,.519,.962,.186],[2.072,.491,.962,.149],[2.123,.41,.975,.12]],.571)
          press([[1.789,.474,.683,.282],[2.079,.54,.674,.35],[2.298,.506,.683,.301],[2.511,.46,.568,.264],[2.673,.369,.433,.221],[2.767,.257,.298,.204],[2.765,.176,.145,.159],[2.724,.098,.036,.052]],.829)
          press([[1.43,.362,.307,.079],[1.923,.461,.364,.066],[2.274,.476,.361,.087],[2.591,.316,.302,.037]],.611,voids,10)
          press([[.594,.615,.089,.367],[1.12,.487,.241,.189],[1.736,.433,.223,.099],[2.071,.396,.245,.087],[2.44,.316,.238,.061]],.669,silver,12)
          for(let q=0;q<3;q+=k.eco?2:1){
             const d=q*.229-.259,s=q*.033
             press([[d-.115,.887-s,.169,.977],[d-.063,.984-s,.179,1.109],[d+.032,1.018-s,.184,1.152],[d+.092,.983-s,.179,1.091],[d+.122,.87-s,.179,.966]],.622)
          }
       }
       eagle.molds=molds
     }
     for(let [g,m] of eagle.molds)k.add(g,m)
     for(const s of side){
       // Raked wing plates continue up to the edge of the parapet.
       for(let j=0;j<(hero?5:2);j++){
         const a=-.624+j*.205
         box(1.073*s,a,-1.251,1.074,.183,2.484,silver,-s*.678,-.122,s*.035)
       }
       if(hero){
         group(.591*s,.692,1.461,s*(pi/2-.172),()=>{
            patch(voids,[-.525,s>0?-.17:.051,.063],[.525,s>0 ? .051:-.17,.063],[s*-.516,.167,.063])
            k.sphere(-.217*s,.011,.071,.163,.095,.054,silver)
            line(-.441,.121,.442,.122,.065,.036,silver,.041)
            line(-.462,-.035*s-.062,.481,.035*s-.062,.048,.046,silver,.061)
         })
         k.sphere(s*.513,.733,2.294,.039,.046,.083,voids)
       }
     }
   }

   function dome(){
     // One receding barrel vault per terrace, closed along the diagonal groin.
     // width, depth, apex, rise and number of fan lights
     const tiers=[
       [6.16,13.77,241.8,6.33,0],
       [10.50,10.50,248.3,11.37,6],
       [9.45,9.46,255.5,10.82,5],
       [8.08,8.09,263.0,10.23,5],
       [6.73,6.74,270.5,9.7,5],
       [5.24,5.25,278.1,9.28,3],
       [3.74,3.75,285.8,8.89,3],
       [2.02,2.03,292.8,8.55,2]
     ]
     // Keep the polished crown and its fine metal ribs out of a single
     // frame-length job. Each trio of arches can stream independently.
     const stride=hero?3:8
     for(let i=0;i<4;i++)group(0,0,0,i*pi/2,()=>{
       for(let j=0;j<tiers.length;j+=stride)k.phases(function crownRibs(){
         arches(j,Math.min(tiers.length,j+stride))
       })
     })
     k.phases(pinnacle)
     function arches(start,end){
       for(let j=start;j<end;j++){
         const [w,d,h,r,n]=tiers[j],prev=tiers[j-1],next=tiers[j+1]
         const back=next?next[1]:0, foot=j<2?214.7:prev[2]-prev[3]-1.5
         const steps=hero?(k.eco?24:44):mid?16:8
         const xx=t=>w*Math.sin(t)
         const yy=t=>h+r*(Math.cos(t)-1)
         for(let q=0;q<steps;q++){
           const a=pi*(q/steps-.5),b=pi*((q+1)/steps-.5)
           const x=xx(a),X=xx(b),y=yy(a),Y=yy(b)
           patch(j?silver:marble,[x,foot,d],[X,foot,d],[X,Y,d],[x,y,d])
           patch(silver,[x,y,d],[X,Y,d],[X,Y,Math.max(back,abs(X))],[x,y,Math.max(back,abs(x))])
           if(hero||mid&&j===0){
             const h=j?(hero ? .22:.33):.47
             patch(silver,[x,y-h,d+.065],[X,Y-h,d+.065],[X,Y+.04,d+.065],[x,y+.04,d+.065])
             if(hero){
               patch(slate,[x,y-h-.055,d+.068],[X,Y-h-.055,d+.068],[X,Y-h,d+.068],[x,y-h,d+.068])
               const v=a+(b-a)*.077,bx=xx(v),by=yy(v)
               const u=Math.sin(a)*.009,t=Math.cos(a)*.009
               patch(graphite,[x+u,y+t,d],[bx+u,by+t,d],[bx+u,by+t,Math.max(back,abs(bx))],[x+u,y+t,Math.max(back,abs(x))])
               patch(silver,[x,y-h,d+.067],[X,Y-h,d+.067],[X,Y-h,d-.015],[x,y-h,d-.015])
               if(j>0)patch(silver,[x,y+.045,d+.066],[X,Y+.045,d+.066],[X,Y-.017,d-.077],[x,y-.017,d-.077])
             }
           }
         }
         if(!j){
           if(!mid)for(let q=0;q<5;q++)panel(windows,-w,foot+(h-r-foot)*q/5,d+.15,2*w,(h-r-foot)/5,0,1/8,6/8,2/8)
           if(mid){
             for(const s of side){
               group(w*s,0,d,pi/2*s,()=>wall(s>0?0:back-d,foot,d-back,h-r-foot,5,4,1))
               wall(s*3.98-1.22,foot,2.44,h-r-foot,5,0,1,d+.021)
               box(s*1.58,h-3.28,d+.041,.98,1.23,.105,sash)
             }
             wall(-1.82,foot,3.64,h-r-foot,5,6,2,d+.021)
             for(const s of side){
               box(s*(w-.16),foot+(h-r-foot)/2,d+.08,.36,h-r-foot,.29,silver)
               box(s*(w-.34),foot+(h-r-foot)/2,d+.08,.09,h-r-foot,.09,slate)
               box(s*1.79,foot+(h-r-foot)/2,d+.08,.19,h-r-foot,.22,grout)
               // Narrow vertical light strips return on either side of each arch.
               wall(s*8.36-.96,foot,1.92,19.4,5,1,1,10.59)
             }
             for(let q=0;q<14;q++){
               const a=pi*q/14,b=pi*(q+1)/14
               patch(sash,[0,h-r,d+.032],[1.5*Math.cos(a),h-r+1.79*Math.sin(a),d+.032],[1.5*Math.cos(b),h-r+1.79*Math.sin(b),d+.032])
             }
             box(0,foot+(h-r+1.79-foot)/2,d+.082,.175,h-r+1.79-foot,.12,grout)
           }else for(const s of side)plane(s*w,(foot+h-r)/2,(d+back)/2,d-back,h-r-foot,marble,s*pi/2)
           continue
         }
         const spread=j===1?1.36:j<=4?1.245:1.11
         const p=t=>{
           const x=Math.min(prev[0],w*.78)*Math.sin(t)
           return [x,prev[2]+prev[3]*(Math.sqrt(1-(x/prev[0])**2)-1)]
         }
         const apex=t=>[xx(t)*.946,yy(t)-.913]
         function rib(a,b,t,m,z){
           const dx=b[0]-a[0],dy=b[1]-a[1],r=t/Math.hypot(dx,dy),u=dy*r,v=-dx*r
           patch(m,[a[0]-u,a[1]-v,z],[a[0]+u,a[1]+v,z],[b[0]+u,b[1]+v,z],[b[0]-u,b[1]-v,z])
         }
         for(let q=0;q<n;q++){
           const step=spread*2/n, a=-spread+(q+.5)*step
           const l=p(a-step*.34),r=p(a+step*.34),t=apex(a)
           // The shafts widen from the preceding semicircle, so the tips fan outwards.
           patch(set.fan||sash,[l[0],l[1]-.07,d+.035],[r[0],r[1]-.07,d+.035],[...t,d+.035])
           if(mid){
             for(const end of [l,r]){
               rib(end,t,.078,black,d+.043)
               rib(end,t,.033,silver,d+.075)
             }
           }
           if(hero){
             for(const v of [.164,.329,.497,.665,.832]){
               const mix=e=>[e[0]*(1-v)+t[0]*v,e[1]*(1-v)+t[1]*v]
               rib(mix(l),mix(r),.024,grout,d+.065)
             }
             rib(p(a),t,.019,silver,d+.058)
             if(q<n-1){
               // Splayed metal sheets are folded lengthwise. Their bevels
               // catch opposite highlights as the viewer circles the crown.
               const divs=k.eco?3:6,later=p(a+.66*step)
               const low=u=>{
                  const dx=later[0]-r[0],dy=later[1]-r[1]
                  return [r[0]+u*dx,r[1]+u*dy]
               }
               const high=u=>{const phase=a+step*(.106+u*.788);return[xx(phase),yy(phase)-.262]}
               for(let s=0;s<divs;s++){
                  const q0=s/divs,q1=(s+1)/divs,q2=(s+.5)/divs
                  const a0=low(q0),a1=low(q1),a2=low(q2),b0=high(q0),b1=high(q1),b2=high(q2)
                  patch(silver,[...a0,d+.03],[...a2,d+.039],[...b2,d+.091],[...b0,d+.03])
                  patch(silver,[...a2,d+.039],[...a1,d+.03],[...b1,d+.03],[...b2,d+.091])
                  if(s!==0)rib(a0,b0,.019,graphite,d+.071)
               }
             }
           }
         }
         if(hero&&j<6)for(const s of side){
           const z=d+.03
           for(let q=0;q<10;q++){
             const a=1.49-q*.026
             rib([s*w*.81,h-r-.6],[xx(a)*s,yy(a)-.3],.038,slate,z)
           }
         }
       }
     }
     function pinnacle(){
       k.night?.light(0,318.9,0,0xff4924,2.98,'beacon')
       const needle=[[1.66,288],[1.44,292.1],[.88,294.4],[.62,298.2],[.21,311.4],[.04,318.9]]
       k.add(new T.LatheGeometry(needle.map(a=>new T.Vector2(...a)),hero?20:mid?10:5),silver)
       if(hero){
         for(let j=0;j<8;j++)group(0,0,0,j*pi/4,()=>{
            for(let i=0;i<needle.length-2;i++){
               const [a,c]=needle[i],[e,f]=needle[i+1]
               box(0,(c+f)*.5,(a+e)*.5,.033,Math.hypot(f-c,e-a),.066,silver,0,Math.atan2(e-a,f-c))
            }
         })
         for(const [r,h] of needle.slice(1,-1))k.rod(0,h,0,0,h+.14,0,r+.08,slate,16)
         for(let j=0;j<4;j++)group(0,0,0,j*pi/2,()=>{
           for(const [y,d] of [[276,5.04],[285.4,3.53]]){
             box(0,y,d,2.27,.042,.047,slate)
             for(const s of side)box(1.109*s,y+.3,d,.042,.86,.053,silver)
           }
         })
       }
     }
   }

   function podium(){
     lid(x0,0,W,D,17.8)
     if(mid){
       box(-5.747,-.103,31.039,50.213,.254,1.498,hero?set.threshold:marble)
       if(hero){
         for(let i=-13;i<=18;i++)box(-8.887+i*1.491,.027,31.068,.014,.005,1.422,slate)
         box(-5.751,.028,31.197,50.155,.007,.013,graphite)
         for(const s of side)box(-8.88,.032,30.559+s*.06,5.849,.01,.038,set.burnished)
       }
     }
     // The slanted party line makes the 43rd Street wing appreciably wider.
     // The west edge here meets the east face of the rectangular body.
     const edge=[[W/2+x0,-D/2],[b.w/2-.16,-D/2],[b.w/2-.16,-22.1],[24.13,2.22],[21.87,12.5],[W/2+x0,D/2]]
     for(let i=1;i<edge.length-1;i++){
       const pts=[edge[0],edge[i+1],edge[i]].map(([x,z])=>[x,17.8,z])
       patch(slate,...pts)
     }
     for(let j=1;j<edge.length;j++){
       const [x,z]=edge[j-1],[X,Z]=edge[j],w=Math.hypot(X-x,Z-z)
       group((X+x)/2,0,(Z+z)/2,Math.atan2(Z-z,x-X),()=>{
         wall(-w/2,5,w,12.8,3,j===1?7:1)
         if(j===1&&mid){
           // Match the east return with a single face. A box here had a
           // coplanar end cap projecting onto the adjoining stone wall.
           plane(0,2.5,0,w,5,granite)
           for(const s of side){
             plane(w*.24*s,1.98,.043,w*.39,3.96,slate)
             if(hero)for(let q=0;q<38;q++)box(w*.24*s,q*.102+.064,.057,w*.39,.016,.024,graphite)
           }
         }else plane(0,2.5,0,w,5,granite)
       })
     }
     const north=[edge[0],edge[1],edge[2],[27.02,-8.85],[x0+W/2,-8.85]]
     for(let i=1;i<north.length-1;i++)patch(0x858582,...[north[0],north[i+1],north[i]].map(([x,z])=>[x,66.6,z]))
     for(let j=1;j<north.length;j++){
       const [x,z]=north[j-1],[X,Z]=north[j],w=Math.hypot(X-x,Z-z)
       group((X+x)/2,0,(Z+z)/2,Math.atan2(Z-z,x-X),()=>{
         wall(-w/2,17.8,w,48.8,12,0)
         if(mid)box(0,66.65,-.09,w,.23,.23,silver)
       })
     }
     sheet(x0,0,W,D,(L,i)=>{
       const main=i===3||i===0
       if(!mid){
         wall(-L/2,5,L,12.8,3,0)
         plane(0,2.5,0,L,5,granite)
         if(main)plane(0,6.9,.08,8.1,13.8,black)
         return
       }
       if(i===1){
         wall(-L/2,5,L,12.8,3,0)
         box(0,2.5,-.15,L,5,.29,granite)
         return
       }
       const offset=i===0?-3.1:i===2?3.1:0,half=main?5.06:4.02
       for(const s of side){
         const width=L/2-s*offset-half
         const x=offset+s*(half+width*.5)
         group(x,0,0,0,()=>{
           wall(-width/2,5,width,12.8,3,7,2*Math.round(width/5.15))
           box(0,4.88,-.19,width,.29,.42,granite)
           const n=Math.round(width/5.15)
           if(!hero)for(let j=0;j<n;j++)group(width*((j+.5)/n-.5),0,0,0,()=>storeBay(width/n,j,i,s))
           for(let j=1;j<n;j++)box(width*(j/n-.5),11.4,.01,.029,12.8,.03,grout)
         })
       }
       group(offset,0,0,0,()=>{
         if(main){
           wall(-half,13.66,half*2,4.14,1,7,5)
           portico(i===3)
         }else{
           wall(-half,5,half*2,12.8,3,7,4)
           backing(8.04,5,-1.4,.16)
           for(const s of side)box(s*3.52,2.5,-.65,1,5,1.4,granite)
           doors(-1.26)
           box(0,4.25,-.59,6,1.5,1.34,granite)
           title(0,4.08,.1,4.7,.35,false)
         }
       })
       for(const h of [9.12,13.62,17.75]){
         if(h<12&&main)continue
         box(0,h,.012,L,.056,.043,grout)
       }
     })
     // The detail stages run after the whole shell, including in a
     // synchronous build. This keeps material batching independent of LOD.
     if(hero)sheet(x0,0,W,D,(L,i)=>{
       if(i===1)return
       const offset=i===0?-3.1:i===2?3.1:0,half=i===2?4.02:5.06
       for(const s of side){
         const width=L/2-s*offset-half
         const x=offset+s*(half+width*.5),n=Math.round(width/5.15)
         for(let j=0;j<n;j++)group(x+width*((j+.5)/n-.5),0,0,0,()=>{
           k.phases(function displayBay(){storeBay(width/n,j,i,s)})
         })
       }
     })
   }
   function script(i,x,y,z,w,h){
     panel(set.words,x-w*.5,y-h*.5,z,w,h,0,(2.02-i)/2,1,(2.98-i)/2)
   }
   function picture(x,y,z,w,h,index){
      const a=index<6?[index*256,0,256,384]:[
         [0,390,512,264],[518,390,339,264],[873,390,192,265],[1073,390,192,265],
         [1273,390,261,135],[1273,534,261,118],[0,661,971,107],[0,777,971,107],
         [0,893,971,107],[980,661,553,109],[980,779,553,109],[980,897,553,121]
      ][index-6]
      panel(set.plinth,x-w*.5,y-h*.5,z,w,h,(a[0]+2)/1536,1-(a[1]+a[3]-2)/1024,(a[0]+a[2]-2)/1536,1-(a[1]+2)/1024)
   }
   function curbs(){
      const green=0x274438,jade=0x385648,rim=0x526c5c,dark=0x181c1b
      for(let [x,z] of bins)group(x,0,z,x<0?-pi/2:0,()=>{
         const round=(y,r,Y,c,e=r)=>k.rod(0,y,0,0,Y,0,(r+e)*.5,c,18)
         round(-.06,.282,.112,jade,.301)
         round(.108,.26,.869,green,.293)
         round(.854,.311,.982,green,.319)
         round(.981,.32,1.033,jade,.273)
         round(1.028,.211,1.042,dark,.203)
         for(let t=0;t<18;t++){
            const a=t*pi/9
            box(.297*Math.sin(a),.497,.297*Math.cos(a),.048,.722,.033,t%2?jade:rim,a,.047)
         }
         for(let a of [0,pi])group(0,0,0,a,()=>{
            box(0,.636,.306,.31,.186,.032,dark)
            picture(0,.636,.327,.294,.101,17)
         })
      })
      group(news[0],0,news[1],0,()=>{
         for(let t of side){
            box(t*.614,.141,0,.144,.314,.297,green)
            box(t*.614,.048,0,.234,.134,.42,jade)
            box(t*.614,.123,0,.174,.064,.363,rim)
         }
         box(0,.654,0,1.541,.829,.514,green)
         box(0,1.105,0,1.613,.119,.56,jade)
         box(0,1.164,0,1.576,.034,.516,rim)
         box(0,.267,0,1.579,.057,.551,rim)
         picture(0,.662,.271,1.343,.325,17)
         group(0,0,0,pi,()=>{
            box(0,.676,.268,1.447,.705,.059,dark)
            for(let j=0;j<4;j++){
               const u=(j-1.5)*.349
               box(u,.671,.297,.315,.546,.033,0xcfbb8e)
               picture(u,.679,.32,.292,.467,[4,1,2,5][j])
               box(u,.416,.337,.243,.023,.057,0x786c54)
               box(u,.967,.327,.187,.023,.072,slate)
            }
            for(let j=0;j<3;j++)box((j-1)*.349,.666,.343,.022,.681,.064,jade)
            box(0,.353,.351,1.432,.042,.047,green)
         })
      })
      // Standpipe pairs stay behind the door jamb line and out of the
      // circulation lane. Shanks, discs and chains are separate pieces.
      for(let [u,z,a] of [[-30.923,15.17,-pi/2],[-19.676,30.293,0],[7.749,30.293,0]])group(u,0,z,a,()=>{
         const brass=0x9d8054,paint=0x913f29
         box(0,.687,.078,.506,.352,.097,slate)
         k.rod(-.182,.663,.157,.182,.663,.157,.08,brass,10)
         for(let s of side){
            const t=s*.141
            k.rod(t,.663,.123,t,.663,.289,.087,brass,12)
            k.rod(t,.663,.291,t,.663,.329,.097,paint,10)
            box(t,.663,.332,.076,.073,.021,0xd3b270)
            for(let j=0;j<6;j++)box(t+s*(.025+j*.019),.599-.099*Math.sin(j*.556),.294-j*.021,.025,.023,.024,brass)
         }
         box(0,1.293,.077,.307,.172,.024,slate)
         picture(0,1.293,.094,.28,.14,10)
      })
   }
   function exhibitFrame(width,i,s,j,bank,door){
      // Bright rolled metal returns read at street distance. Hold the
      // shop numbering off the mirrored face to avoid surface overlap.
      for(const t of side){
         const u=t*(width*.5+.2)
         box(u,.182,.057,.359,.268,.088,black)
         box(u,.326,.077,.352,.022,.066,silver)
         for(let q=-1;q<=1;q++){
            box(u+q*.059,2.039,.052,.022,3.172,.052,q?graphite:silver)
         }
         box(t*(width*.5-.032),1.949,.016,.037,3.121,.025,set.burnished)
      }
      box(0,3.562,.07,width+.36,.079,.184,silver)
      box(0,3.492,.032,width,.033,.114,set.burnished)
      box(0,4.682,.038,width+.917,.143,.074,black)
      box(0,4.759,.092,width+.936,.052,.142,silver)
      box(0,4.802,.037,width+.911,.025,.135,slate)
      if(!door){
         box(0,.383,.056,width+.044,.038,.196,black)
         box(0,.429,.079,width+.15,.027,.16,silver)
      }
      if(door&&bank){
         box(0,4.064,.061,width+.221,.871,.076,0x0f2950)
         script(1,-.209,4.067,.116,2.513,.493)
         const x=1.371,y=4.075
         for(let a=0;a<8;a++){
            const t=pi*(a+.5)/4
            box(x+.202*Math.sin(t),y+.202*Math.cos(t),.137,.193,.119,.064,0x2378b7,0,0,-t)
         }
      }else if(door){
         box(0,4.088,.059,width-.172,.516,.069,black)
         picture(0,4.085,.108,width-.277,.392,i===3?12:16)
         for(let t of side){
            const x=t*(width*.5-.317)
            line(x,3.692,x-t*.091,3.826,.099,.054,silver)
            line(x,4.468,x-t*.091,4.346,.099,.054,silver)
         }
      }else if(!bank&&(i===3&&j===2||i===0&&j===1&&s<0)){
         box(0,4.078,.073,width-.066,.726,.106,black)
         picture(0,4.071,.146,width-.329,.41,i===3?13:14)
      }
      // Continuous slot with two individual aimable heads per case.
      for(let t of side){
         const x=width*.329*t
         box(x,3.434,-.388,.232,.162,.344,graphite)
         box(x,3.333,-.39,.184,.046,.182,set.glow)
      }
   }
   function lobbyLeaf(width,i,s,j,bank){
      // Recessed, closed storefront doors. Maintain the stock access
      // surface and keep the lit interiors behind the glazing.
      const bar=bank?0x25466a:0x3f332a
      box(0,1.772,-1.725,width,3.514,.089,bar)
      box(0,.089,-.836,width,.143,1.746,slate)
      box(0,3.484,-.849,width,.071,1.722,0x968b7a)
      for(let t of side){
         box(t*width*.498,1.808,-.847,.056,3.273,1.696,0x3b3937)
         box(.48*t,1.532,-.257,.053,2.841,.093,silver)
         box(.523*t,.207,-.156,.926,.114,.089,slate)
         for(const h of [.356,.961,2.741])box(.511*t,h,-.128,.982,h===.356?.317:.049,.07,silver)
         for(const x of [.049,.996])box(x*t,1.571,-.154,.081,2.753,.132,silver)
         box(.168*t,1.217,-.004,.047,.643,.056,silver)
         for(const h of [.984,1.445])box(.169*t,h,-.059,.056,.035,.152,slate)
         const u=(1.04+width*.5)*.5*t,W=width*.5-1.068
         box(u,.349,-.138,W,.343,.09,graphite)
         box(u,2.81,-.116,W,.064,.091,silver)
         box(u,1.874,-1.211,W-.103,2.488,.12,black)
         if(bank){
            box(u,1.291,-1.014,W-.133,1.589,.345,slate)
            picture(u,1.601,-.822,W-.243,.514,7)
            box(u,1.189,-.761,.381,.05,.112,black)
            box(u,.859,-.706,.579,.069,.283,set.burnished)
         }else{
            const h=(W-.188)*1.47
            picture(u,1.901,-1.131,W-.188,h,(j+i+(t>0?1:3))%6)
         }
      }
      box(0,2.833,-.102,width,.097,.151,silver)
      box(0,3.437,-.824,width-.343,.053,.111,set.glow)
      box(0,.128,-.183,width,.094,.471,0x777572)
      box(0,.172,-.039,width-.144,.044,.14,silver)
      for(let a=-5;a<=5;a++)box(a*.29,3.118,-.164,.027,.501,.122,black)
      if(bank){
         box(0,1.949,-1.575,1.818,2.768,.067,0x184d7c)
         script(1,0,2.24,-1.519,1.607,.322)
         picture(.608,1.681,-.184,.373,.521,8)
      }else{
         box(0,1.768,-1.631,1.951,1.202,.062,0x211d19)
         picture(0,1.756,-1.58,1.827,.94,6)
         picture(-.328,1.714,-.173,.314,.423,9)
      }
      plane(0,1.918,-.066,width,3.075,shop)
   }
   function displayLight(x,y,z,w,h,id){
      box(x,y,z,w+.073,h+.065,.079,0x292523)
      box(x,y,z+.044,w+.038,h+.039,.017,set.burnished)
      picture(x,y,z+.071,w,h,id)
   }
   function archiveWindow(width,i,s,j,n){
      const bronze=0x875940,wood=0x574433
      const wall=i===3?0x21303a:0x463626
      box(0,1.903,-1.678,width-.052,2.869,.114,wall)
      for(let t of side){
         for(let a=0;a<3;a++)box(t*(width/2-.142-a*.121),1.951,-1.516,.047,2.818,.142,set.burnished)
      }
      for(let y of [.631,3.163])box(0,y,-1.496,width-.173,.033,.069,bronze)
      box(0,.527,-.968,width-.063,.214,1.225,wood)
      box(0,.661,-.968,width-.074,.049,1.233,set.burnished)
      box(0,.567,-.349,width-.241,.028,.035,set.glow)
      const clock=i===3&&j===2,maquette=i===3&&j===1||i===0&&j===1
      if(maquette||clock){
         const x=clock ? .723:i===3?-.672:.719
         displayLight(-x*1.158,1.932,-1.447,1.164,1.772,clock?5:i===3?2:0)
         box(x,.798,-.972,1.413,.232,.866,0x241d17)
         box(x,.932,-.974,1.426,.043,.881,set.burnished)
         box(x,.723,-.502,1.333,.037,.071,bronze)
         if(clock){
            const Y=1.896
            for(let q=-3;q<=3;q++){
               const w=.81-.092*abs(q)
               box(x+q*.143,1.19,-1.042,.131,.473,w,silver)
            }
            k.rod(x,Y,-1.352,x,Y,-.824,.617,set.burnished,28)
            k.rod(x,Y,-.82,x,Y,-.785,.558,0x22201d,30)
            for(let a=0;a<12;a++){
               const t=pi*a/6
               box(x+.463*Math.sin(t),Y+.463*Math.cos(t),-.77,.033,.11,.022,set.glow,0,0,-t)
            }
            line(x,Y,x-.263,Y+.167,-.737,.046,silver)
            line(x,Y,x+.322,Y+.189,-.715,.031,silver)
            k.rod(x,Y,-.701,x,Y,-.676,.055,bronze,9)
         }else{
            for(let t of side){
               for(let u=0;u<5;u++)line(x,.947,x+t*(.281+u*.169),2.976-u*.194,-1.534,.023,bronze)
            }
            for(let a=-3;a<=3;a++){
               const h=1.127-.063*abs(a)
               box(x+a*.092,.964+h/2,-.976,.083,h,.564,set.burnished)
               plane(x+a*.092,.982+h/2,-.685,.037,h-.106,0x4c3420)
               for(let q=0;q<7;q++)box(x+a*.092,1.073+.11*q,-.672,.044,.021,.018,0xa29b83)
            }
            for(let a=0;a<7;a++)box(x,2.113+.094*a,-.976,.627-a*.081,.087,.548-a*.071,silver)
            box(x,2.928,-.976,.037,.417,.037,set.burnished)
         }
         picture(x,.803,-.517,1.131,.116,14)
      }else{
         const artSet=i===3?[0,4,1]:[1,3,4]
         for(let a=-1;a<=1;a++){
            const u=a*(width-.161)*.307,p=a===0?1.051:.867
            displayLight(u,1.996,-1.429+.234*(1-abs(a)),p,p*1.497,artSet[a+1])
            for(let t of side)box(u+t*p*.427,2.972,-1.429+.234*(1-abs(a)),.012,.717,.021,silver)
            box(u,.826,-.648,.711,.277,.397,0x292320)
            box(u,.984,-.648,.711,.055,.413,set.burnished)
            for(let t=0;t<3;t++)box(u+.024*t,1.024+t*.047,-.648,.333-t*.021,.044,.221,t===2?0xa78154:0x5a6d69,.113*t-.169)
         }
      }
   }
   function storeBay(w,j,i,s){
     if(lobby&&window.ChryslerCoffee&&i===2&&s===-1&&j>=3)return
     const accent=j%2?0xb79a65:0x966d4d,door=(j+2*i+s+9)%4===0
     const bank=i===3&&s<0||i===2&&s===1
     if(hero&&door)box(0,.059,-.235,w,.164,.49,granite)
     else box(0,.205,-.235,w,.41,.49,granite)
     box(0,4.14,-.24,w,1.22,.51,granite)
     if(!hero)box(0,1.98,-.54,w,3.35,.077,black)
     for(const sign of side){
       box(sign*(w/2-.19),1.98,-.24,.38,3.21,.52,granite)
       box(sign*(w/2-.436),1.98,-.055,.112,3.25,.19,silver)
     }
     const width=w-.96
     if(hero)exhibitFrame(width,i,s,j,bank,door)
     if(hero&&door){
       lobbyLeaf(width,i,s,j,bank)
     }else if(hero){
       const {burnished:nickel,glow}=set
       const archive=i===3||i===0&&s<0
       const n=(j+i*2+s+9)%3
       box(0,1.95,-1.816,width,3.154,.089,bank?0x6c7b89:archive?0x764f33:0x57504b)
       for(let t of side)box(t*width*.5,1.947,-.94,.088,3.142,1.788,bank?0x757978:0x6a5746)
       box(0,.366,-.969,width,.085,1.792,0x70685a)
       box(0,3.559,-.903,width,.089,1.847,0x917d61)
       box(0,3.389,-.924,width*.723,.085,.147,glow)
       if(bank){
          if(n===1){
             for(let t of side){
                const x=t*.773
                box(x,1.321,-1.093,.896,1.851,.637,0x4c5362)
                box(x,1.551,-.737,.826,1.003,.113,nickel)
                picture(x,1.687,-.662,.649,.481,7)
                box(x,1.937,-.644,.628,.013,.043,glow)
                box(x,1.293,-.643,.357,.044,.025,voids)
                box(x,1.11,-.665,.573,.074,.221,black)
             }
             script(2,0,2.672,-1.057,2.517,.372)
          }else{
             box(0,1.977,-1.68,width*.961,2.757,.127,0x33455a)
             for(let q=-3;q<=3;q++)box(q*.451,1.944,-1.535,.03,2.73,.182,0x9aa2a4)
             box(0,2.131,-1.478,2.813,1.379,.162,n?0x334c61:0x20649e)
             script(1,0,2.126,-1.382,1.946,.323)
             box(0,.884,-.968,width-.23,.993,.525,nickel)
             box(0,1.399,-.913,width-.153,.083,.748,marble)
             for(let t of side)box(.732*t,1.622,-.937,.52,.373,.118,graphite)
          }
       }else if(archive){
          archiveWindow(width,i,s,j,n)
       }else if(i===0&&j===3){
          // A closed lease bay at the eastern end. Back the printed
          // glazing with individual ribs instead of an opaque black plane.
          for(let t=-8;t<=8;t++)box(t*width/18,1.933,-1.159,.123,2.903,.281,t%2?0x4b413e:0x736e67)
          displayLight(0,1.924,-.727,3.281,1.719,6)
          for(let t of side){
             box(t*1.051,.821,-.726,.053,.629,.049,black)
             box(t*1.051,.476,-.726,.356,.097,.388,slate)
          }
       }else{
          const r=k.rng(37631+i*131+j*292)
          const colors=[0xc6aa79,0xe7d9c8,0x9f5634,0x6d8396,0x293b43,0x8b3831,0x5c6b54,0x9a8767]
          const bays=j%2?3:2,pitch=(width-.219)/bays
          const gleam=0xc29f69
          for(let t=0;t<bays;t++){
             const x=(t+.5-bays*.5)*pitch
             box(x,1.901,-1.626,pitch-.072,2.887,.118,0x563c2a)
             for(let s of side)box(x+s*(pitch*.5-.035),1.903,-1.311,.044,2.918,.577,0x785039)
             if(t===j%bays){
                displayLight(x,2.092,-1.466,1.009,1.504,(i+j*2)%6)
                box(x,1.151,-1.303,pitch-.118,.061,.579,accent)
                for(let a=0;a<5;a++)box(x-.18,1.208+a*.057,-1.287,.396,.051,.31,colors[a],r()*.237)
                continue
             }
             for(let a=0;a<4;a++){
                const h=.67+.595*a
                box(x,h,-1.311,pitch-.12,.064,.549,accent)
                box(x,h+.014,-1.019,pitch-.103,.022,.019,gleam)
                if(a%2)box(x,h-.044,-1.104,pitch-.163,.019,.027,glow)
                let u=.1
                while(u<pitch-.453){
                   const x0=x-pitch*.5+u
                   if(r()>.588&&u<pitch-.567){
                      let v=h+.041
                      for(let p=0;p<3;p++){
                         const z=.067+.029*r()
                         box(x0+.147,v+z*.5,-1.26,.298,z,.232,colors[Math.floor(8*r())],.19*r())
                         v+=z+.006
                      }
                      u+=.395
                   }else if(u<pitch-.674&&r()>.557){
                      const q=.253+.066*r()
                      box(x0+.139,h+.036+q*.53,-1.218,.272,q,.105,0x282524)
                      picture(x0+.141,h+.036+q*.53,-1.153,.24,q*.968,(t+a+j)%6)
                      u+=.292
                   }else{
                      const q=.238+.14*r(),w=.057+.064*r()
                      box(x0+w*.5,h+.039+q*.5,-1.226,w,q,.195,colors[Math.floor(8*r())])
                      box(x0+w*.5,h+.052+q*.264,-1.121,w*.79,.025,.006,pale)
                      u+=w+.017
                   }
                }
             }
          }
          box(0,3.146,-1.288,width-.146,.137,.541,0x693c28)
          box(0,3.069,-1.133,width-.238,.025,.037,glow)
          box(0,.581,-.756,width-.167,.338,.353,0x433126)
          box(0,.751,-.751,width-.131,.043,.367,set.burnished)
          for(let j=-2;j<=2;j++){
             const x=j*.641
             box(x,.781,-.746,.313,.021,.169,0xc5bb9c)
             box(x,.957,-.753,.239,.348,.127,0x221e1a)
             picture(x,.972,-.676,.217,.311,(j+i+8)%6)
          }
       }
       for(const sign of side)box(sign*width/6,1.975,-.085,.055,3.18,.098,silver)
       for(const y of [.42,2.79,3.51])box(0,y,-.046,width,.083,.157,silver)
       if(i===3&&s<0&&j===3||i===2&&s===1&&j===1)script(1,0,4.118,.046,2.639,.551)
       else if(!(i===3&&j===2||i===0&&j===1&&s<0)){
          for(let a=0;a<9;a++)box(0,3.887+a*.061,.049,width-.38,.027,.046,slate)
       }
       plane(0,1.96,-.154,width,3.08,shop)
     }else plane(0,1.96,-.12,width,3.08,sash)
   }
   function title(x,y,z,w,h,number){
     panel(number?set.number:set.name,x-w/2,y-h/2,z,w,h)
   }
   function backing(w,h,z,d){
     if(!lobby){box(0,h/2,z,w,h,d,granite);return}
     box(0,(h+3)/2,z,w,h-3,d,granite)
     for(const s of side)box(s*(w+1.9)/4,1.5,z,(w-1.9)/2,3,d,granite)
   }
   function doors(d){
     const w=2.06
     for(let j=-1;j<=1;j++){
       const x=j*w
       if(!lobby||j)box(x,1.52,d-.63,w,3.05,.081,sash)
       if(hero){
         if(j){
           for(let s of side)group(x,0,d-.28,s*pi/4,()=>{
              for(let h of [.948,1.062])box(0,h,0,.082,.057,1.806,silver)
              for(let t of side){
                 plane(.035*t,1.586,.448*t,.812,2.512,shop,pi/2*t)
                 box(0,.198,.424*t,.094,.363,.854,silver)
              }
           })
           for(let a=0;a<6;a++){
             const angle=(a-2.5)*pi/6
             group(x+Math.sin(angle)*.915,0,d-.3+Math.cos(angle)*.915,angle,()=>{
               plane(0,1.505,0,.49,2.88,shop)
               for(const y of [.12,2.92])box(0,y,0,.51,.2,.08,silver)
               box(0,.985,0,.49,.055,.059,silver)
               box(.224,1.49,.006,.031,2.783,.058,silver)
             })
           }
           for(const s of side)group(x,0,d-.28,s*pi/4,()=>{
             box(0,1.5,0,.073,3,1.83,silver)
             for(const tag of side)box(0,1.5,tag*.88,.055,3,.063,silver)
           })
         }else if(!lobby){
           box(0,1.5,d,w,3,.11,silver)
           box(0,1.722,d+.064,1.13,2.18,.07,sash)
           patch(sash,[-.565,.65,d+.099],[0,.235,d+.099],[.565,.65,d+.099])
           for(const y of [1.09,1.23])box(0,y,d+.12,1.27,.079,.064,silver)
           for(const t of side)for(let a=0;a<4;a++)box(t*(.67+.075*a),1.51,d+.061,.02,3,.034,grout)
         }
       }
       for(const s of side)box(x+s*(w/2-.065),1.54,d-.29,.13,3.08,.79,silver)
     }
     box(0,3.068,d,6.21,.202,1.61,silver)
     if(hero){
       for(let s of side){
          box(s*.916,1.515,d-.412,.079,2.861,1.051,silver)
          box(s*.861,1.601,d-.491,.047,2.135,.846,graphite)
          for(let y of [1.088,1.263])box(s*.832,y,d-.416,.061,.077,.977,silver)
          box(s*.853,1.493,d+.036,.132,2.901,.055,silver)
          box(s*.809,1.42,d-.043,.038,.588,.046,set.burnished)
       }
       for(const x of [-2.081,0,2.081]){
          k.rod(x,2.926,d+.329,x,2.987,d+.329,.213,set.glow,12)
          box(x,3.151,d+.795,1.437,.156,.09,0x6a6c6c)
          for(let i=-4;i<=4;i++)box(x+i*.142,3.174,d+.862,.039,.177,.043,silver)
       }
     }
     if(hero)for(let j=-2;j<=2;j++){
       const x=j*1.045,h=j%2 ? .415:.67
       patch(slate,[x-.36,3,d+.818],[x+.36,3,d+.818],[x,3+h,d+.818])
       for(const s of side)line(x+s*.34,3,x,3+h,d+.84,.057,silver)
     }
   }
   function portico(lex){
     const d=-1.94
     backing(10.12,13.7,d-1.14,.18)
     box(0,.033,d*.67,8.8,.063,3.32,hero?set.threshold:marble)
     if(hero){
       for(let j=0;j<5;j++){
         const w=3.4-j*.078,z=-.06-j*.078
         for(const t of side)box(t*w,.069,z-1,.034,.009,2,j===1?slate:grout)
         box(0,.069,z,w*2,.009,.034,j===1?slate:grout)
       }
       for(let j=-10;j<=10;j++)for(const s of side)box(.292*j+s*.078,.071,-.704,.028,.014,.34,grout,s*.466)
     }
     for(const s of side){
       box(s*4.25,2.49,-1.42,1.63,4.98,2.83,granite)
       box(s*4.25,9.25,-1.42,1.63,8.54,2.8,marble)
       // Tapered black granite reveals, stainless edges and stepped fascia.
       for(let j=0;j<(hero?4:1);j++){
         const x=s*(3.93-j*.174),z=-.28-j*.45
         box(x,4.45,z,.45,8.9,.58,granite)
         line(x,8.74,x-s*1.2,13.53,z,.47,granite,.58)
         if(hero){
           box(x-s*.219,4.42,z+.261,.036,8.82,.061,silver)
           line(x-s*.219,8.74,x-s*1.4,13.48,z+.26,.031,silver,.061)
         }
       }
       if(s>0)patch(marble,[s*4.233,8.64,.018],[s*4.233,13.64,.018],[s*2.88,13.64,.018])
       if(s<0)patch(marble,[-4.233,8.64,.018],[-2.88,13.64,.018],[-4.233,13.64,.018])
       box(s*4.125,2.5,-.02,.081,4.98,.143,slate)
     }
     box(0,13.35,-1.275,6.18,.6,2.52,granite)
     box(0,13.68,.061,6.73,.24,.49,granite)
     box(0,13.806,.186,6.66,.039,.24,silver)
     if(hero){
       // Four arched clerestory windows beneath a stepped crest.
       box(0,15.84,.05,10.12,4.01,.132,marble)
       for(const sign of side){
         const x=4.28*sign
         box(x,15.28,.137,1.39,2.31,.05,sash)
         box(x,15.18,.17,1.39,.063,.06,silver)
         box(x,17.05,.165,1.49,1.17,.09,marble)
       }
       for(let j=0;j<4;j++){
         const x=(j-1.5)*1.49
         box(x,15.1,.14,1.11,2.51,.04,sash)
         box(x,14.99,.17,1.11,.058,.055,slate)
         for(const t of side)box(x+t*.57,15.1,.157,.062,2.53,.06,grout)
         for(let q=0;q<14;q++){
           const a=pi*q/14,b=pi*(q+1)/14
           const arc=t=>[x+.582*Math.cos(t),16.35+.59*Math.sin(t)]
           patch(grout,[x,16.35,.145],[...arc(a),.145],[...arc(b),.145])
           line(...arc(a),...arc(b),.183,.043,brick)
           if(q%3===1)line(x,16.35,...arc(a),.173,.026,pale)
         }
       }
       for(let q=0;q<3;q++)box(0,17.85+q*.28,.19+q*.055,6.69-1.17*q,.47,.34,marble)
       for(let q=0;q<3;q++)k.rod(0,18.21,.47+q*.06,0,18.21,.54+q*.06,.56-q*.11,[slate,silver,grout][q],18)
       for(const t of side)for(let q=0;q<3;q++)line(t*.47,18.29-q*.12,t*(1.55-q*.2),18.54-q*.15,.43,.098,silver)
     }
     doors(d)
     box(0,8.229,d-.14,6.35,10.33,.14,opals)
     for(let j=-6;j<=6;j++){
       const x=.522*j
       const t=j%4===2||j%4===-2 ? .131:.027
       line(x,5.67,x,9.82,d,t,black,.14)
       line(x,9.82,x*.693,13.08,d,t,black,.14)
     }
     for(const y of [5.625,7.05,8.42,9.82,11.68])box(0,y,d,6.25-(y>10 ? .96:0),.05,.155,black)
     if(hero){
       for(let j=-12;j<=12;j++){
         const x=.24*j
         box(x,3.274,d+.36,.237,.24,.17,j%2===0?silver:slate)
         if(j%2===1||j%2===-1)box(x,3.274,d+.454,.125,.18,.023,voids)
       }
       for(let j=-1;j<=1;j++){
         const x=j*2.06
         box(x,3.09,d+.17,.14,.06,.13,opals)
         if(j===0&&!lobby)plane(0,1.75,d+.115,1.1,2.04,shop)
       }
       for(const s of side){
         line(s*1.86,3.28,s*3.024,5.63,d+.041,.118,silver)
         line(s*2.18,3.28,s*3.025,4.951,d+.071,.056,silver)
         line(s*1.45,4.25,s*2.31,4.25,d+.013,.033,black)
         line(s*1.08,4.83,s*1.78,4.83,d+.013,.033,black)
         line(s*1.032,9.84,s*.72,13.06,d+.055,.069,silver,.16)
       }
     }
     for(const s of side){
       for(const dx of [0,.96,1.93])line(s*dx,5.63,s*(1.01+dx),3.06,d,.054,black,.12)
       line(s*1.032,3.06,s*1.032,9.84,d+.055,.07,silver,.16)
       if(hero)for(let j=0;j<4;j++){
         const y=3.29+j*.51,x=2.66+j*.071
         line(s*x,y,s*(x-.28),y+.255,d+.081,.134,silver)
         line(s*(x-.28),y+.255,s*x,y+.51,d+.081,.143,grout)
       }
     }
     if(hero){
        // Narrow, stepped metal lanterns pick up the geometry above the
        // door drums. Leave all light cases inside the return of the pier.
        for(let t of side){
           const x=t*4.548
           box(x,1.517,.056,.619,.841,.128,black)
           box(x,1.514,.133,.542,.749,.031,set.burnished)
           picture(x,1.519,.167,.498,.712,9)
           for(let y of [1.133,1.888])for(let u of side)k.rod(x+u*.268,y,.128,x+u*.268,y,.147,.015,silver,5)
           box(x,3.212,.091,.283,1.464,.21,black)
           for(let j=-1;j<=1;j++){
              const length=1.183-abs(j)*.212,z=j?.168:.212,u=x+j*.108
              box(u,3.214,z,.067,length,.11,set.glow)
              for(let s of side){
                 box(u,3.214+s*(length+.084)*.5,z,.081,.087,.137,silver)
              }
              box(u+.046,3.214,z+.022,.019,length+.161,.121,slate)
           }
           box(x,2.474,.089,.352,.083,.201,silver)
           box(x,3.946,.089,.352,.083,.201,silver)
           for(let i=0;i<5;i++){
              const y=.363+.044*i
              box(x,y,.065,.731,.021,.053,i%2?slate:silver)
           }
        }
        for(let j=-1;j<=1;j++){
           const x=j*2.061
           box(x,2.866,d+.729,1.491,.127,.139,black)
           box(x,2.869,d+.81,1.392,.044,.031,set.glow)
           if(j){
              box(x,1.529,d-.553,1.78,2.648,.059,0x433832)
              for(let s of side){
                 box(x+s*.626,1.631,d-.492,.052,2.315,.065,set.burnished)
                 box(x+s*.673,1.632,d-.485,.018,2.183,.046,set.glow)
              }
              picture(x,1.584,d-.5,.756,1.034,9)
           }
        }
     }
     if(lex)title(0,4.1,d+.23,1.25,.48,true)
     else title(0,4.1,d+.23,2.66,.22,false)
   }
 }}

 function finishes(k,phase,texture,raster){
   const {T}=k,rand=k.rng(1036156)
   const tex=texture(1024,1536,(c,w,h)=>{
     const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     const ring=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=col;c.fill()}
     const poly=(pts,col)=>{
       c.beginPath()
       for(const [x,y] of pts)c.lineTo(x,y)
       c.closePath();c.fillStyle=col;c.fill()
     }
     function glass(x,y,w,h){
       fill(x-2,y-2,w+4,h+4,'#777775')
       fill(x,y,w,h,'#1b2024')
       const g=c.createLinearGradient(x,y,x+w*.2,y+h)
       const warm=rand()<.052
       g.addColorStop(0,warm?'#b2a28a':'#54626a')
       g.addColorStop(.12,warm?'#dfc7a2':'#8899a7')
       g.addColorStop(.54,warm?'#a89275':'#53616d')
       g.addColorStop(1,warm?'#7a6151':'#2b343d')
       fill(x+4,y+5,w-8,h-9,g)
       if(!warm&&rand()<.63){
         const drop=rand()*(h-11)
         fill(x+4,y+5,w-8,drop,rand()<.7?'#a29f97':'#757979')
         for(let a=5;a<drop+3;a+=3)fill(x+4,y+a,w-8,1,'#24232531')
       }
       fill(x+4,y+6,w-8,5,'#1118204b')
       fill(x+1,y+h*.49-2,w-2,6,'#242729')
       fill(x+2,y+h*.49+4,w-4,1,'#838384')
     }
     // Prepaint staggered mortar once. A repeated stamp keeps generation cheap at skyline distance.
     const stamp=document.createElement('canvas');stamp.width=132;stamp.height=192
     const p=stamp.getContext('2d',k.streamPaint?{willReadFrequently:true}:undefined)
     for(let y=0;y<192;y+=4)for(let x=y%8?-5:0;x<132;x+=11){
       p.fillStyle=rand()<.5?'#4d382211':'#35221107';p.fillRect(x,y,11,4)
       p.fillStyle='#4930221f';p.fillRect(x,y,11,1);p.fillRect(x,y,1,4)
     }
     for(let i=0;i<8;i++)phase(function casementStrip(){
      for(let j=0;j<8;j++){
       c.save();c.translate(j*128,i*192)
       c.beginPath();c.rect(0,0,128,192);c.clip()
       fill(0,0,128,192,i===7?'#e1ddd4':'#d9d4c9')
       if(i===0){
         fill(0,0,128,11,'#e4e0d9')
         fill(0,181,128,11,'#e4e0d9')
         if(j%2)fill(107,0,21,192,'#e8e5dd')
         else fill(0,0,21,192,'#e8e5dd')
       }
       if(i===1||i===2||i===6){
         const start=i===6?17:24,breadth=128-start*2
         fill(start,0,breadth,192,i===6?'#a39988':'#727677')
         for(let j=0;j<9;j++)fill(start+j*breadth/9,0,4,192,i===6?'#dad2c6':'#aaa59c')
         if(i===6)fill(0,0,11,192,'#ece9db')
       }
       if(i===3||i===4){
         fill(0,36,128,115,'#363940')
         if(i===3){
           fill(0,0,128,21,'#525458')
           for(const [u,col] of [[0,'#e3dbcc'],[13,'#4f5255'],[22,'#d9d5c6']]){
             poly([[-56,81+u],[0,u],[56,81+u]],col)
             poly([[72,81+u],[128,u],[184,81+u]],col)
           }
         }
       }
       if(i===5){
         fill(0,7,128,178,'#a19d95')
         fill(0,16,128,105,'#706e69')
         fill(0,139,128,10,'#78756e')
         fill(0,161,128,16,'#716e68')
         // The two wheel and cowl motif extends across adjacent cells.
         c.save()
         if(j%2){c.translate(128,0);c.scale(-1,1)}
         fill(61,76,70,56,'#dcd7ca')
         fill(61,92,70,19,'#514e4b')
         poly([[61,77],[93,44],[129,32],[129,94]],'#3d4244')
         fill(94,38,34,9,'#dbd4c9')
         c.restore()
         ring(64,102,57,'#e5dcc9')
         ring(64,94,54,'#5c5955')
         for(let r=52;r>15;r-=11)ring(64,94,r,r%2?'#ede1cb':'#a6a297')
         ring(64,94,15,'#252a2e');ring(65,94,10,'#adbac2');ring(61,90,4,'#f3f3ed')
       }
       if(i!==7)c.drawImage(stamp,0,0)
       else {
          for(let j=0;j<12;j++)fill(rand()*128,rand()*192,1,rand()*81,'#8679710a')
       }
       if(i!==5){
         const width=i===4?78:i===7?92:82
         glass((128-width)/2,35,width,116)
         if(i===7){
           fill(16,150,96,25,'#666663')
           for(let q=0;q<8;q++){
             fill(17+12*q,152,10,20,'#a3a095')
             fill(18+12*q,157,8,9,'#423d38')
           }
         }
       }
       c.restore()
      }
       raster(c)
     })
   })
   tex.wrapS=T.RepeatWrapping
   const windows=new T.MeshStandardMaterial({map:tex,roughness:.65})
   // A wash of cool reflected light across the dark glazing of the atlas.
   windows.customProgramCacheKey=()=>'ChryslerCasementsLocal4'
   windows.onBeforeCompile=shader=>{
     window.CityLocalGlass?.(k,shader,true)
     k.night?.emission(shader)
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 viewC=normalize(vViewPosition);
       vec3 wcN=inverseTransformDirection(normal,viewMatrix);
       vec3 wcP=cameraPosition-inverseTransformDirection(viewC,viewMatrix)*length(vViewPosition);
       vec3 rC=inverseTransformDirection(reflect(-viewC,normal),viewMatrix);
       float edgeC=pow(1.-clamp(abs(dot(viewC,normal)),0.,1.),3.);
       vec2 tileC=fract(vMapUv*8.);
       float typeC=7.-floor(vMapUv.y*8.);
       vec2 innerC=min(tileC,1.-tileC);
       float frameC=typeC>6.5 ? .181:(typeC>3.5&&typeC<4.5 ? .226:.207);
       float sashC=smoothstep(.014,.033,abs(tileC.y-.523));
       float paneC=smoothstep(frameC-.005,frameC+.019,innerC.x)*smoothstep(.224,.244,tileC.y)*(1.-smoothstep(.783,.802,tileC.y));
       paneC*=sashC*(1.-step(abs(typeC-5.),.09));
       vec2 bandC=vec2(dot(wcP.xz,vec2(wcN.z,-wcN.x)),wcP.y);
       // Seed by pane to keep each blind continuous across the glass.
       vec2 siteC=floor(vMapUv*8.)+floor(vec2(wcN.x,wcN.z)*6.+.5)*7.;
       float hashC=fract(3549.2231*sin(dot(siteC,vec2(9.187,4.117))));
       vec3 sheenC=mix(vec3(.104,.112,.126),vec3(.48,.61,.79),smoothstep(.15,.54,rC.y));
       #ifdef CITY_LOCAL_GLASS
         if(paneC>.02){
            vec2 wcSlope=vec2(dot(rC.xz,vec2(wcN.z,-wcN.x)),rC.y)/max(.08,dot(wcN,rC));
            wcSlope.x+=.005*sin(tileC.x*6.283)*sin(tileC.y*6.283);
            sheenC=mirrorVista(wcP,wcN,wcSlope,sheenC,sheenC,.91);
         }
       #endif
       float hoodC=smoothstep(.19,.283,innerC.x)*smoothstep(.174,.314,innerC.y);
       vec3 reflectC=sheenC*(.184+.349*edgeC);
       float pigmentC=1.-.149*smoothstep(.22,.49,innerC.x)*smoothstep(.754,.843,tileC.y);
       float stainC=.014*sin(19.14*bandC.x)+.006*cos(bandC.x*3.8+sin(bandC.y*3.));
       outgoingLight*=pigmentC*(.95+stainC+.059*hashC);
       vec3 casementC=outgoingLight*(.433+.413*hashC)+reflectC+vec3(.007,.009,.014);
       if(typeC>6.5&&paneC>.02){
          float heightC=fract(33.141*hashC+.812);
          float offsetC=.81-.554*heightC;
          float blindC=smoothstep(offsetC-.003,offsetC+.007,tileC.y)*step(.49,hashC);
          float ribC=abs(fract(91.*tileC.y)-.5);
          float fadeC=1.-smoothstep(.272,.697,fwidth(tileC.y)*91.);
          float slatC=.877+.161*fadeC*smoothstep(.083,.325,ribC);
          vec3 shadeC=mix(vec3(.173,.192,.207),vec3(.294,.26,.196),fract(hashC*19.613));
          shadeC*=slatC*(.627+.249*heightC)*(.638+.362*hoodC);
          casementC=mix(casementC,shadeC+reflectC*.626,.887*blindC);
          float peakC=smoothstep(.634,.651,tileC.y)*(1.-smoothstep(.665,.685,tileC.y));
          float tubeC=peakC*step(.26,innerC.x)*step(hashC,.184);
          casementC+=vec3(.192,.123,.049)*tubeC;
       }
       #ifdef CITY_INTERIOR
         vec2 pixC=fwidth(vMapUv*8.);
         vec2 addressC=vec2(mod(vMapUv.x,8.)*8.,floor(vMapUv.x*.125));
         float faceC=276.+floor(wcN.x*5.+.5)*17.+floor(wcN.z*5.+.5);
         vec3 bulbC=nxTenancy(addressC,faceC,.936,pixC);
         casementC=nxOutside(casementC)+bulbC*(.33+.443*tileC.y)*(1.-.493*edgeC);
         float weightC=smoothstep(.194,.767,max(pixC.x,pixC.y));
         paneC=mix(paneC,.297*(1.-step(abs(typeC-5.),.09)),weightC);
       #endif
       casementC*=.647+.353*hoodC;
       outgoingLight=mix(outgoingLight,casementC,paneC);
       #include <opaque_fragment>`)
   }
   // One repeating elevation for the distant shaft preserves the three central mullions.
   const distant=texture(384,384,(c,w,h)=>phase(function distantBands(){
     for(let y=0;y<7;y++)for(let j=0;j<14;j++){
       const middle=j>3&&j<10,src=(j+y)%8
       c.drawImage(tex.image,src*128,(middle?6:4)*192,128,192,j*w/14,y*h/7,w/14+.5,h/7+.5)
     }
     for(let i=0;i<=3;i++){
       c.fillStyle='#e1dbcb';c.fillRect((4+2*i)*w/14-6,0,12,h)
     }
   }))
   distant.wrapT=T.RepeatWrapping
   const skyline=new T.MeshStandardMaterial({map:distant,roughness:.68})
   skyline.customProgramCacheKey=()=>'Chrysler distant shaft'
   skyline.onBeforeCompile=s=>{
     k.night?.emission(s)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       #ifdef CITY_INTERIOR
         vec2 p=vMapUv*vec2(14.,7.),d=fwidth(p),edge=min(fract(p),1.-fract(p));
         vec2 cut=smoothstep(vec2(.216)-.53*d,vec2(.237)+.53*d,edge);
         float panes=mix(cut.x*cut.y,.293,smoothstep(.213,.756,max(d.x,d.y)));
         outgoingLight+=nxTenancy(p,276.,.94,d)*panes*.591;
       #endif
       #include <opaque_fragment>`)
   }
   const fan=k.night?.wash(new T.MeshStandardMaterial({color:0x182634,roughness:.27,metalness:.12}),'Chrysler fan',`
     nxLamp=vec3(1.33,1.134,.88)*(.726+.245*nxNormal.z);
   `)
   // Layered warm-ground / blue-sky response for the folded stainless steel.
   const silver=new T.MeshStandardMaterial({color:0xb9b9b8,metalness:.59,roughness:.289})
   silver.customProgramCacheKey=()=>'ChryslerNirostaBrushed'
   silver.onBeforeCompile=shader=>{
     k.night?.emission(shader)
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 EyeC=normalize(vViewPosition);
       vec3 DirC=inverseTransformDirection(reflect(-EyeC,normal),viewMatrix);
       vec3 PntC=cameraPosition-inverseTransformDirection(EyeC,viewMatrix)*length(vViewPosition);
       vec3 NrmC=inverseTransformDirection(normal,viewMatrix);
       vec2 xyC=vec2(dot(PntC.xz,vec2(NrmC.z,-NrmC.x)),PntC.y);
       float grainC=sin(dot(floor(xyC*vec2(4.39,315.)),vec2(12.85,3.74)));
       grainC*=1.-smoothstep(.177,.667,315.*fwidth(xyC.y));
       float distortionC=.005*sin(xyC.x*11.2)+.0035*sin(6.97*xyC.y+xyC.x*1.6);
       float rollsC=DirC.y+distortionC;
       float sunC=dot(DirC,normalize(vec3(-.45,.739,.493)));
       float roofC=smoothstep(148.,212.,PntC.y);
       float fieldC=sin(11.*DirC.x+DirC.z*14.+distortionC)+.5*cos(21.*DirC.x-17.*DirC.z);
       float specC=pow(abs(sin(4.*fieldC)),11.);
       float skyC=smoothstep(-.021,.061,rollsC+.414*roofC+.122*fieldC-.31);
       vec3 underC=mix(vec3(.141,.119,.09),vec3(.11,.135,.165),roofC)*(.66+.32*fieldC+.4*specC);
       vec3 skyToneC=mix(vec3(.938,.98,1.),vec3(.125,.241,.401),smoothstep(-.07,.925,rollsC));
       vec3 steelC=mix(underC,skyToneC,skyC);
       steelC+=vec3(1.,.895,.771)*pow(max(0.,sunC),50.)*4.;
       steelC+=vec3(.234,.157,.108)*pow(abs(cos(fieldC*1.75)),15.)*(1.-.78*skyC);
       float shineC=pow(1.-abs(dot(normal,EyeC)),4.);
       #ifdef CITY_INTERIOR
         vec3 facetC=vec3(.061,.072,.105)*(.473+.553*specC+.31*shineC);
         steelC=nxOutside(steelC)+nxCycle.x*facetC*smoothstep(212.,257.,PntC.y);
       #endif
       outgoingLight=outgoingLight*.369+steelC*(.475+.295*shineC+.026*grainC);
       #include <opaque_fragment>`)
   }
   // Reflections follow the camera. Approximate the opposite avenue as one
   // plane of masonry, sky and window strips rather than requiring a live cube map.
   function urban(glass){
     const mat=new T.MeshStandardMaterial(glass?
       {color:0x42586a,transparent:true,opacity:.33,depthWrite:false,roughness:.22}:
       {color:0x2c2c29,roughness:.22,metalness:.17})
     mat.customProgramCacheKey=()=>glass?'ChryslerGlaze2':'ChryslerPolishedStone2'
     mat.onBeforeCompile=shader=>{
       window.CityLocalGlass?.(k,shader,true)
       k.night?.emission(shader)
       shader.vertexShader='varying vec3 chryslerPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nchryslerPos=(modelMatrix*vec4(transformed,1.)).xyz;')
       shader.fragmentShader='varying vec3 chryslerPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 nC=inverseTransformDirection(normal,viewMatrix);
         vec3 eC=normalize(chryslerPos-cameraPosition);
         vec3 rC=reflect(eC,nC);
         vec3 pointC=chryslerPos+rC*(23./max(.15,abs(dot(rC,nC))));
         float sC=dot(pointC,normalize(vec3(-nC.z,.002,nC.x)));
         float towerC=floor(sC/25.);
         float randC=fract(sin(towerC+5.)*343.34);
         float highC=27.+56.*randC;
         vec2 paneC=fract(vec2(sC/2.32,pointC.y/3.85));
         float glassC=smoothstep(.21,.28,paneC.x)*smoothstep(.24,.32,paneC.y);
         glassC*=smoothstep(0.,.06,1.-paneC.x)*smoothstep(0.,.08,1.-paneC.y);
         vec3 envC=mix(vec3(.26,.22,.19),vec3(.049,.082,.138),glassC)*(.64+randC*.92);
         envC=mix(envC,vec3(.43,.59,.85),smoothstep(highC-1.,highC,pointC.y));
         envC=mix(vec3(.09,.1,.125)+.05*smoothstep(0.,9.,-pointC.y),envC,smoothstep(-1.,1.,pointC.y));
         #ifdef CITY_LOCAL_GLASS
           vec2 localC=vec2(dot(rC.xz,vec2(nC.z,-nC.x)),rC.y)/max(.08,dot(rC,nC));
           if(abs(nC.y)<.21)envC=mirrorVista(chryslerPos,nC,localC,envC,vec3(.59,.67,.81),.964);
         #endif
         float edgeC=pow(1.-clamp(abs(dot(nC,eC)),0.,1.),3.);
         #ifdef CITY_INTERIOR
           envC=nxOutside(envC);
         #endif
         ${glass?`
           diffuseColor.a=.274+.579*edgeC;
           outgoingLight=envC*vec3(.647,.711,.782)+outgoingLight*.196;
         `:`
           float flecksC=fract(sin(dot(floor(chryslerPos*153.),vec3(.103,11.23,3.7)))*379.99);
           vec2 marbleC=vec2(dot(chryslerPos.xz,vec2(nC.z,-nC.x)),chryslerPos.y-11.4);
           vec2 unitC=marbleC/vec2(1.222,1.184);
           vec2 seamC=abs(fract(unitC+.5)-.5);
           float gapC=1.-smoothstep(.001,.009,min(seamC.x,seamC.y));
           float mottledC=.493+.215*sin(marbleC.x*17.+sin(marbleC.y*6.10))+
              .218*cos(marbleC.x*8.33+marbleC.y*2.41)+.127*sin(marbleC.y*1.862);
           float decayC=1.-smoothstep(.0,.167,marbleC.y);
           float fleckC=smoothstep(.91,.974,flecksC);
           float sharpC=1.-smoothstep(.001,.038,fwidth(marbleC.x));
           outgoingLight*=.844+.223*mottledC+.273*decayC-.359*gapC*sharpC;
           outgoingLight+=envC*(.059+.189*edgeC)*(.873+.226*mottledC)+.013*fleckC*sharpC;
         `}
         #include <opaque_fragment>`)
     }
     return mat
   }
   const opals=new T.MeshStandardMaterial({color:0xf4e8cb,emissive:0xffe4bc,emissiveIntensity:.21,roughness:.56})
   opals.customProgramCacheKey=()=>'ChryslerLuminousGlass'
   opals.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 positionC=vUv;
       float grainC=fract(sin(dot(floor(positionC*128.),vec2(.904,.345)))*3254.12);
       vec2 lampC=clamp(positionC/vec2(6.35,10.33),.0,1.);
       float glowC=pow(16.*lampC.x*(1.-lampC.x)*lampC.y*(1.-lampC.y),.46);
       outgoingLight*=.52+.39*glowC+.073*grainC-.073*sin(6.283*positionC.y/1.37);
       outgoingLight+=vec3(.06,.033,.02)*sin(6.283*positionC.x/.522);
       #include <opaque_fragment>`)
   }
   opals.defines={USE_UV:''}
   const burnished=new T.MeshStandardMaterial({color:0xc7b9a4,roughness:.52,metalness:.38,emissive:0x49392a})
   const glow=new T.MeshStandardMaterial({color:0xfff5e9,emissive:0xffdeb1,emissiveIntensity:1.412})
   return {burnished,glow,fan,skyline,windows,silver,granite:urban(false),
      black:k.mat(0x333133,.39,.37),sash:k.mat(0x182634,.27,.12),shop:urban(true),opals}
 }
 function lettering(k,phase,texture){
   const T=k.T
   function text(s,number){
     const map=texture(512,96,(c,w,h)=>phase(function entryName(){
       c.textAlign='center';c.textBaseline='middle'
       c.fillStyle=number?'#19191b':'#dacea9'
       c.font=number?'bold 87px Arial':'30px Georgia'
       c.scale(number?2.17:1,number?1:1.88)
       c.fillText(s,number?118:256,number?47:26)
     }))
     return new T.MeshStandardMaterial({map,alphaTest:.31,roughness:.35})
   }
   const signs=texture(768,256,c=>phase(function branchSign(){
      c.textAlign='center';c.textBaseline='middle'
      c.fillStyle='#f1f9ff';c.font='bold 139px Arial';c.fillText('C H A S E',384,67,717)
      c.fillStyle='#e9f3ff';c.font='bold 54px Arial';c.fillText('AT M    •    24 H O U R S',384,195,717)
   }))
   const words=new T.MeshStandardMaterial({map:signs,alphaTest:.314,emissiveMap:signs,emissive:0xe1dcce,roughness:.416})
   return {words,name:text('C H R Y S L E R   B U I L D I N G',false),number:text('4 0 5',true)}
 }
 // Near-only lettering and a miniature exhibition about this building.
 // The study sheets, posters and window dressing are original artwork.
 // Mixed metal diaphragms and stepped skylines repeat the public portals.
 function gallery(k,phase,texture){
   const T=k.T
   const map=texture(1536,1024,c=>{
      function rect(x,y,w,h,m){c.fillStyle=m;c.fillRect(x,y,w,h)}
      function path(m,d,...pts){
         c.beginPath();c.moveTo(pts[0],pts[1])
         for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
         if(d){c.lineWidth=d;c.strokeStyle=m;c.stroke()}
         else{c.closePath();c.fillStyle=m;c.fill()}
      }
      function arc(x,y,r,tone,w=0){
         c.beginPath();c.arc(x,y,r,0,2*pi)
         if(w){c.strokeStyle=tone;c.lineWidth=w;c.stroke()}
         else{c.fillStyle=tone;c.fill()}
      }
      function txt(x,y,n,text,ink,w=228,font='bold Arial'){
         c.font=(font.startsWith('bold ')?'bold ':'')+n+'px '+font.replace('bold ','')
         c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,x,y,w)
      }
      const gold='#ead2a1',linen='#fcf3de',blue='#1e5362',navy='#172b35',black='#181619'
      for(let i=0;i<6;i++)phase(function decoPoster(){
         c.save();c.translate(i*256,0)
         c.beginPath();c.rect(0,0,256,384);c.clip()
         const dark=[navy,'#792d29','#16485c','#383024','#183943','#943f28'][i]
         const pale=[gold,'#e9b875','#e9e4cc','#ddd5c9','#dbbf82','#f0b768'][i]
         rect(0,0,256,384,dark)
         c.strokeStyle=pale;c.lineWidth=1.91;c.strokeRect(10,10,236,364)
         c.lineWidth=.62;c.strokeRect(15,15,226,354)
         for(const t of side)for(let j=0;j<5;j++)path(pale,1.21,128+t*(20+16*j),69,128+t*(20+16*j),83+3*j,128+t*107,98+4*j)
         if(i===2){
            for(let j=0;j<17;j++)rect(31+j*12,87,.67,213,'#b4dacf4f')
            for(let j=0;j<18;j++)rect(31,87+j*12,194,.67,'#b4dacf4f')
         }
         if(i===4){
            // A hood ornament in opposing, folded facets.
            for(let t of side)for(let j=0;j<7;j++){
               const u=t*(106-3*j)
               path(pale,0,128+u,141+15*j,128+t*22,167+9*j,128+t*26,182+9*j,128+u,144+15*j)
            }
            path(linen,0,96,165,119,135,164,146,177,166,142,159,125,244,100,226)
            path(gold,0,100,182,110,156,144,159,125,244,100,226)
            path(dark,0,124,151,149,150,137,157)
            for(let j=0;j<9;j++)path(dark,.74,101+2.17*j,212+1.64*j,115+2.89*j,171)
         }else if(i===1||i===5){
            const r=k.rng(16433+i)
            arc(124,174,72,pale)
            for(let j=0;j<3;j++){
               let u=22
               while(u<227){
                  const w=Math.min(233-u,7+r()*21),Y=152+40*j+r()*59
                  const m=['#c26e3f','#623230','#272629'][j]
                  rect(u,Y,w,301-Y,m)
                  rect(u+w*.21,Y-3,w*.577,4,m)
                  for(let k=0;k<5;k++)for(let a=0;a<3;a++)if(r()>.53)rect(u+w*.234+a*3.61,Y+4+k*6,1.7,2.7,pale)
                  u+=w-.32
               }
            }
            rect(98,189,43,112,navy)
            for(let j=0;j<6;j++)rect(98+j*3,187-j*9,43-j*6,13,navy)
            path(navy,0,114,142,119,72,124,142)
            for(let j=0;j<4;j++)rect(105+j*8,189,1,111,pale)
         }else{
            const bright=i===2?'#f1fcfb':gold
            for(let l=0;l<7;l++){
               const rad=78-9*l,Y=251-12*l
               path(bright,1.3,128-rad,Y+42,128-rad,Y)
               path(bright,1.3,128+rad,Y+42,128+rad,Y)
               c.strokeStyle=bright;c.lineWidth=1.7;c.beginPath();c.arc(128,Y,rad,pi,2*pi);c.stroke()
               c.lineWidth=.82;c.beginPath();c.arc(128,Y,rad-4,pi,2*pi);c.stroke()
               if(i!==2)for(let j=0;j<13;j++){
                  const a=(j+.5)*pi/13,t=.077
                  path(pale,0,
                     128-Math.cos(a)*(rad-6),Y-Math.sin(a)*(rad-6),
                     128-Math.cos(a-t)*(rad-13),Y-Math.sin(a-t)*(rad-13),
                     128-Math.cos(a+t)*(rad-13),Y-Math.sin(a+t)*(rad-13))
               }
            }
            path(bright,1.4,124,181,128,86,132,181)
            for(let j=-8;j<=8;j++)rect(127+j*8,266+Math.abs(j)*1.442,1.3,29-Math.abs(j),bright)
         }
         rect(19,22,218,46,dark);rect(17,303,222,59,dark)
         txt(128,44,16,'C H R Y S L E R',pale,202)
         txt(128,321,24,['THE CROWN','NEW YORK','VAN ALEN','NIROSTA','THE EAGLES','1930'][i],linen,201,'Georgia')
         txt(128,347,9,['77 FLOORS ABOVE LEXINGTON','A CITY BUILT IN STEEL','DESIGN  •  1928–1930','STAINLESS STEEL','61ST FLOOR','THE SKYLINE CHANGES'][i],pale,202)
         c.restore()
      })
      phase(function displayPanels(){
         rect(0,390,512,264,'#efe7cf');rect(9,398,494,248,navy)
         for(let j=0;j<6;j++)for(let t of side)path(gold,1.2,256+t*(32+j*14),411,256+t*(32+j*14),426,256+t*222,431+j*5)
         txt(256,444,19,'C H R Y S L E R   B U I L D I N G',gold,313)
         txt(256,515,67,'RETAIL',linen,459,'Georgia')
         txt(256,569,36,'AVAILABLE',linen,388)
         txt(256,616,17,'405 LEXINGTON AVENUE',gold,361)
         rect(518,390,339,264,'#192634')
         rect(523,397,329,236,'#3069a2')
         txt(688,432,27,'C H A S E','#fefefe')
         txt(688,473,17,'Welcome','#fff')
         for(let j=0;j<3;j++){
             rect(548,502+j*34,278,28,j===2?'#247b62':'#1e4472')
             txt(686,516+j*34,13,['Insert card','Tap to begin','Languages'][j],'#fff')
         }
         rect(873,390,192,265,'#1e3a48')
         txt(969,429,22,'ATM','#fff')
         for(let j=0;j<3;j++)rect(892,461+j*25,153,.98,'#fec87a')
         txt(969,482,18,'24 HOURS','#fff')
         txt(969,544,14,'Banking center','#fff')
         txt(969,567,13,'Please use other door','#fdf5e5')
         rect(1073,390,192,265,navy)
         txt(1169,423,15,'C H R Y S L E R',gold)
         txt(1169,448,15,'B U I L D I N G',gold)
         txt(1169,523,64,'405',linen,152,'Georgia')
         txt(1169,585,16,'LEXINGTON AVE',gold)
         rect(1273,390,261,135,'#922522')
         txt(1404,424,35,'F D N Y','#fff')
         txt(1404,481,26,'STANDPIPE','#fff')
         rect(1273,534,261,118,'#2f5545')
         txt(1403,593,36,'E 42 ST','#fff')
      })
      phase(function cityType(){
         const words=['CHRYSLER  BUILDING','AN  ART  DECO  LANDMARK','THE  ARCHIVES     •     1930']
         for(let i=0;i<3;i++){
            rect(0,661+i*116,971,107,[black,navy,black][i])
            txt(488,719+i*116,i?53:67,words[i],i===1?gold:linen,909,'Georgia')
         }
         rect(980,661,553,109,'#345540')
         txt(1256,722,68,'Lexington Av','#fff',499)
         rect(980,779,553,109,'#302a23')
         txt(1256,835,61,'4 2   S T R E E T',gold,501,'Georgia')
         rect(980,897,553,121,'#223b40')
         txt(1256,938,25,'GRAND CENTRAL',linen,466,'Georgia')
         txt(1256,981,18,'P A R T N E R S H I P',gold,417)
      })
   },true)
   const plinth=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffefdc,emissiveIntensity:.612,roughness:.404})
   plinth.userData.noShadow=true
   return {plinth}
 }
 function marbleFloor(k,phase,texture){
   const T=k.T
   const streaks=texture(256,384,(c,w,h)=>{
     const ran=k.rng(405),bytes=c.createImageData(w,h),rgba=bytes.data
     // Veining follows the original column-major noise stream.
     const rowShade=Float64Array.from({length:h},(_,j)=>Math.cos(j*.02))
     for(let x=0;x<w;x+=8)phase(function marbleVeins(){
       for(let i=x;i<x+8;i++){
        const shade=.125*Math.sin(i*.045)
        for(let j=0;j<h;j++){
          const y=j+3.22*Math.sin(i*.0491+j*.095)+1.423*Math.sin(i*.0982+j*.1)
          const u=.24*ran()+.242*Math.sin(y*11.71)+.18*Math.cos(y*1.7)+.198*Math.cos(y*.218)+shade*rowShade[j]
          const t=ran()>.989?-.832:u+(i<128?-.073:.12)+(j<192 ? .055:-.072)
          const pos=(j*w+i)*4
          rgba[pos]=163+38*t;rgba[pos+1]=92+40*t;rgba[pos+2]=68+46*t;rgba[pos+3]=255
        }
       }
     })
     phase(function sealMarble(){
       c.putImageData(bytes,0,0);c.fillStyle='#3f1e1347';c.fillRect(0,0,w,1);c.fillRect(0,0,1,h)
     })
   })
   streaks.wrapS=streaks.wrapT=T.RepeatWrapping;streaks.repeat.set(.527,.466)
   const travertine=new T.MeshStandardMaterial({map:streaks,roughness:.449,emissiveMap:streaks,emissive:0x7d736a})
   const threshold=travertine.clone()
   threshold.color.setRGB(1.183,2.288,2.718)
   threshold.emissive.setRGB(.51,.773,.961)
   return {travertine,threshold}
 }
})()

