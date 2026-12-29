// Small metalwork for the Greene expansion. See research/hardware.md.
// The same renderer can be used for a single facade via hardware.build.
;(()=>{
 const dark=0x252425,coal=0x343431,ink=0x2b3436,forest=0x263d33,cream=0xe1dccd,
   putty=0xbdb8a8, zinc=0x858783,lead=0x504f4e,iron=0x443933,rust=0x804b39
 const clamp=(x,l,h)=>Math.min(Math.max(x,l),h)
 const kits=new WeakMap()
 // Each flight is independent. Escape center is a fraction of its frontage,
 // width is in metres. Descent and hoist can be on opposite sides.
 const run=(center,width,rise,color,rail='pin',roof=false,drop=rise)=>({center,width,rise,color,rail,roof,drop})
 const fronts={
   37:[run(0,5.6,-1,forest)],
   41:[run(0,5.6,1,forest,'pin',true)],
   46:[run(0,4.76,-1,coal,'pin',true)],
   47:[run(.02,4.22,1,dark,'pin',true,-1)],
   51:[run(0,3.69,-1,ink,'cross')],
   52:[run(.02,5.09,1,coal,'cross',false,0)],
   54:[run(-.055,6.16,-1,dark,'pin',false,1)],
   98:[run(.012,4.65,-1,cream)],
   100:[run(-.083,4.34,-1,ink,'pin',true,1)],
   112:[run(-.12,5.1,-1,putty,'pin',false,1)],
   114:[run(.11,5.15,1,cream,'pin',false,1)],
   118:[run(.065,5.14,1,cream,'pin',false,-1)]
 }
 // [x,z] in metres in the district frame. Plan location inferred from
 // state orthos. Distinguish the stone cylindrical tower on Grand.
 const tanks={38:[28.1,123.5,'drum'],55:[-20.9,30.5,'staves'],112:[17.9,-271.5,'staves'],114:[31.4,-287,'staves']}
 function profiles({T}){
    // Each box face owns four vertices. Drop the hidden vertex pages, too,
    // because the kit copies every attribute even for unreferenced indices.
    const unit=new T.BoxGeometry()
    function casting(...faces){
      const g=new T.BufferGeometry()
      for(const [key,a] of Object.entries(unit.attributes)){
        const stride=4*a.itemSize,buf=new Float32Array(faces.length*stride)
        faces.forEach((f,i)=>buf.set(a.array.subarray(f*stride,(f+1)*stride),i*stride))
        g.setAttribute(key,new T.BufferAttribute(buf,a.itemSize))
      }
      g.setIndex(Array.from(unit.index.array.subarray(0,faces.length*6)))
      return g
    }
    return casting
 }
 function setup(k){
   const {T,box,rod}=k
   const casting=profiles(k)
   const pose=new T.Matrix4(),tube=casting(0,1,4,5),rails=casting(2,3,4,5)
   const beam=(x,y,z,w,h,d,m)=>k.add(rails,m,pose.makeScale(w,h,d).setPosition(x,y,z))
   const ringGeo=new T.CylinderGeometry(1,1,1,32,1,true),lidGeo=new T.ConeGeometry(1,1,32)
   const stick=(x,y,z,Y,t,m)=>k.add(tube,m,pose.makeScale(t,Y-y,t).setPosition(x,(y+Y)/2,z))
   const line=(x,y,u,v,z,t,d,m)=>box((x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v),t,d,m,0,0,Math.atan2(v-y,u-x))
   const ring=(x,y,z,r,h,m)=>k.add(ringGeo,m,pose.makeScale(r,h,r).setPosition(x,y,z))
   function ladder(x,y,z,Y,m){
     for(const s of [-1,1])box(x+s*.24,(Y+y)/2,z,.035,Y-y,.058,m)
     for(let a=y+.104;a<Y;a+=.296)beam(x,a,z,.463,.022,.031,m)
   }
   function guard(x,X,y,z,m,rail,post=true){
     const w=X-x,c=(x+X)/2
     if(w<.08)return
     box(c,y+.96,z,w+.021,.04,.046,m)
     box(c,y+.104,z,w,.024,.026,m)
     const special=rail==='cross',n=Math.max(1,Math.ceil(w/(special ? 1.15 : .165)))
     for(let j=0;j<=n;j++){
       const a=x+w*j/n,b=a+w/n
       if(post||j!==n)stick(a,y,z,y+.964,special||j%6===0||j===n ? .035 : .019,m)
       if(j<n&&special){
         line(a,y+.12,b,y+.946,z,.021,.025,m)
         line(a,y+.946,b,y+.12,z,.021,.025,m)
         box((a+b)/2,y+.535,z,.103,.103,.032,m,0,0,.785398)
       }
     }
   }
   function landing(l,r,y,m,rail,opening,drop){
     const d=1.156
     for(let j=0;j<=11;j++){
       const z=.078+.098*j,h=j===0||j===11 ? .077 : .027
       if(j>3&&j<11&&opening!=null){
         let A=opening-.391,B=opening+.391
         if(A>l)beam((l+A)/2,y-.04,z,A-l,h,.032,m)
         if(r>B)beam((r+B)/2,y-.04,z,r-B,h,.032,m)
       }else beam((l+r)/2,y-.04,z,r-l,h,.032,m)
     }
     if(opening!=null)for(let s of [-1,1])box(opening+s*.39,y-.077,.56,.057,.09,1.22,m)
     const n=Math.ceil((r-l)/1.48)
     for(let i=0;i<=n;i++){
       let x=l+(r-l)*i/n
       if(opening!=null&&Math.abs(x-opening)<.37)continue
       box(x,y-.077,.492,.054,.09,1.36,m)
       // Steel bracket beneath every cross-bearer, inset into the facade.
       box(x,y-.715,-.055,.116,.214,.31,m)
       box(x,y-.401,.546,.045,1.29,.049,m,0,1.063)
       box(x,y-.289,.368,.039,.578,.04,m,0,-.82)
     }
     if(drop==null)guard(l,r,y,d,m,rail)
     else{
       guard(l,drop-.289,y,d,m,rail)
       guard(drop+.289,r,y,d,m,rail)
       box(drop,y+.721,d,.592,.021,.022,m)
     }
     for(const x of [l,r])k.group(x,y,.078,-Math.PI/2,()=>guard(0,d-.078,0,0,m,rail,false))
   }
   function flight(x,u,y,v,m){
     for(const z of [.462,1.066]){
       line(x,y,u,v,z,.113,.041,m)
       line(x,y+.89,u,v+.89,z,.029,.034,m)
       const count=Math.ceil(Math.hypot(u-x,v-y)/1.55)
       for(let i=0;i<=count;i++){
         let f=i/count,Y=y+(v-y)*f
         stick(x+f*(u-x),Y,z,Y+.89,.025,m)
       }
     }
     const n=Math.max(8,Math.ceil((v-y)/.255))
     for(let i=1;i<n;i++)beam(x+(u-x)*i/n,y+(v-y)*i/n,.763,.194,.027,.591,m)
   }
   function escape(b,levels,spec){
     let {width=4.4,rise=1,color:m=dark,rail='pin',roof=false,drop=rise,center=0}=spec
     const clear=b.w/2-.30
     if(clear<1||levels.length<2)return
     const w=clamp(width,1.95,clear*2),c=clamp(center*b.w,-clear+w/2,clear-w/2)
     const l=c-w/2,r=c+w/2,x=c-rise*(w*.5-.53),X=2*c-x
     const i0=levels[0],last=levels.at(-1),top=b.streetH||b.h
     const leadX=c+drop*(w*.5-.53)
     for(let j=0;j<levels.length;j++){
       const y=levels[j]
       landing(l,r,y,m,rail,j ? X : null,j ? null : leadX)
       if(j>0)flight(x,X,levels[j-1],y,m)
     }
     // Counterbalanced drop with a suspended lower extension. Weight
     // channels extend above the second landing to the double sheaves.
     const Y=levels[1]+.73,bottom=Math.max(3.46,i0-1.08)
     ladder(leadX,bottom,1.357,Y,m)
     box(leadX,Y+.09,1.357,.804,.056,.065,m)
     for(const sign of [-1,1]){
       const a=leadX+sign*.348
       box(a,(i0+Y)/2,1.357,.059,Y-i0+.27,.086,m)
       for(const h of [i0,levels[1],Y])box(a,h,1.243,.079,.072,.29,m)
       rod(a,Y,1.269,a,Y,1.437,.086,m,8)
       box(a,i0+.7,1.398,.09,1.22,.115,m)
     }
     if(roof&&last<top-.5){
       const end=top+.73
       flight(x,X,last,end,m)
       for(let s of [-1,1]){
         const a=X+s*.33
         stick(a,last-.055,1.126,end+.93,.043,m)
         box(a,end+.92,.178,.042,.042,1.95,m)
         stick(a,top,-.76,end+.93,.043,m)
       }
       box(X,end-.053,.187,.71,.096,1.93,m)
     }
   }
   function tank(x,z,h,r,type,rand){
     const drum=type==='drum',legs=drum?4.64:2.29,base=h+legs,H=r*2.23
     if(drum){
       rod(x,h,z,x,base,z,r*.86,putty,28)
       for(const a of [h+.155,base-.29,base-.118])ring(x,a,z,r*.952,.125,cream)
       for(let i=0;i<16;i++)k.group(x,h,z,i*Math.PI/8,()=>{
         box(0,legs*.472,r*.853,.37,legs*.68,.065,lead)
         box(0,legs*.823,r*.872,.47,.13,.153,cream)
       })
     }else{
       const d=.596*r
       for(let i=0;i<4;i++)k.group(x,h,z,i*Math.PI*.5,()=>{
         stick(d,0,d,legs,.153,iron)
         for(const s of [-1,1])line(s*d,.176,-s*d,legs-.12,d,.076,.067,lead)
         box(0,.115,d,2*d+.26,.23,.20,iron)
         box(0,legs-.11,d,r*1.84,.22,.214,iron)
       })
       rod(x,h,z,x,base,z,.167,lead,12)
       rod(x+r*.52,h,z,x+r*.52,base,z,.069,rust,8)
     }
     // Bands grow closer together toward the bottom of the stave drum.
     const wood=[0x7b6150,0x604938,0x998268,0x816c5a,0x6a5345,0x896c55]
     for(let i=0;i<52;i++){
       const t=i*Math.PI/26
       box(x+r*Math.sin(t),base+H/2,z+r*Math.cos(t),2.03*r*Math.tan(Math.PI/52),H,.074,wood[Math.floor(rand()*6)],t)
     }
     rod(x,base,z,x,base+.089,z,r+.07,iron,32)
     for(let f of [.04,.08,.133,.197,.274,.36,.476,.624,.794,.967]){
       ring(x,base+H*f,z,r+.068,.043,dark)
       box(x+.159,base+H*f,z+r+.087,.14,.051,.071,iron)
     }
     k.add(lidGeo,type==='tin'?zinc:lead,pose.makeScale(r+.174,r*.51,r+.174).setPosition(x,base+H+r*.245,z))
     rod(x,base+H,z,x,base+H+r*.661,z,.103,lead)
     rod(x,base+H+r*.644,z,x,base+H+r*.679,z,.205,lead)
     ladder(x-.452,h+.24,z+r+.23,base+H+.57,dark)
     for(const y of [base,base+H*.45,base+H-.12])box(x-.452,y,z+r+.11,.616,.06,.39,dark)
   }
   function chiller(x,y,z,rand){
     const w=1.16+.86*rand(),h=.8+rand()*.68
     box(x,y+.18+h*.5,z,w,h,1.23,zinc)
     box(x,y+h+.15,z,w+.08,.086,1.31,lead)
     rod(x,y+h+.18,z,x,y+h+.31,z,.466,coal,12)
     for(let i=0;i<7;i++)box(x,y+.31+(h-.24)*i/7,z+.646,w*.85,.056,.086,lead,0,.21)
     for(const s of [-1,1])box(x+s*.38*w,y+.087,z,.118,.186,1.33,lead)
     box(x,y+.501,z-1.08,.596,.659,1.05,putty)
     box(x,y+.358,z-1.721,.596,.76,.51,putty)
   }
   function vent(x,h,z,r,H,m){
     rod(x,h,z,x,h+H,z,r,m,9)
     ring(x,h+H-.01,z,r*1.24,.14,coal)
     rod(x,h+H+.055,z,x,h+H+.09,z,r*1.42,m,10)
   }
   function chimney(x,h,z,rand){
     const top=h+1.09+rand()*1.22,w=.688+rand()*.21,n=1+Math.floor(rand()*3)
     const d=.48*n+.15,m=rand()>.5?0x845243:0x775649
     box(x,(h+top)/2,z,w,top-h,d,m)
     box(x,h+.12,z,w+.09,.184,d+.09,lead)
     box(x,top-.12,z,w+.091,.128,d+.089,m)
     box(x,top+.014,z,w+.151,.128,d+.148,putty)
     for(let j=0;j<n;j++)vent(x,top+.06,z+(j-(n-1)/2)*.48,.147,.36+.171*rand(),j&1?iron:rust)
   }
   function daylight(x,y,z,w,d){
     const glass=0x455760,slope=.43
     box(x,y+.16,z,w,.362,d,lead)
     const ridge=y+.36+Math.tan(slope)*w*.5
     for(const s of [-1,1]){
       const t=w*.5/Math.cos(slope)
       box(x+s*w*.25,(ridge+y+.36)/2,z,t,.092,d,glass,0,0,-s*slope)
       const n=Math.ceil(d/1.12)
       for(let i=0;i<=n;i++)box(x+s*w*.25,(ridge+y+.50)/2,z-d*.5+i*d/n,t+.064,.074,.053,zinc,0,0,-s*slope)
     }
     box(x,ridge+.048,z,.152,.115,d+.18,zinc)
     for(let s of [-1,1]){
       const g=new T.BufferGeometry()
       const t=d*s/2
       g.setAttribute('position',new T.Float32BufferAttribute([-s*w*.5,.34,t,s*w*.5,.34,t,0,ridge-y,t],3))
       g.computeVertexNormals()
       k.add(g,lead,pose.makeTranslation(x,y,z))
     }
   }
   function gunther(h){
     // Low light grey rooftop bay set back from both curved corner walls.
     const y=h+.755
     box(-1,y,-5.8,5.7,1.54,6.25,0x9f9686)
     box(-1,h+1.56,-5.8,5.95,.083,6.51,putty)
     for(let i=0;i<5;i++){
       const x=-3.23+1.118*i
       box(x,y+.108,-2.669,.929,.83,.041,0x394148)
       box(x,y-.316,-2.625,1.013,.06,.136,zinc)
     }
     for(let i=0;i<4;i++)box(-1,h+1.63,-3.3-i*1.68,5.93,.05,.06,zinc)
     chiller(.66,h+1.595,-5,()=>.17)
   }

   // The survey has two distinct roof membranes. Rolled cap sheet laps
   // and patches are painted directly on the existing sill and roof boxes.
   let roofs
   function roofPalette(){
      if(roofs)return roofs
      const rng=k.rng(91478)
      const map=k.tex(256,256,(c)=>{
        const w=512,h=512
        c.scale(.5,.5)
        c.fillStyle='#b9b4ac';c.fillRect(0,0,w,h)
        for(let i=0;i<12;i++){
           const x=i*w/12
           c.fillStyle=i%3===1?'#dedbd429':'#67645e12'
           c.fillRect(x,0,w/12,h)
           c.fillStyle='#443b344e';c.fillRect(x,0,1.4,h)
           c.fillStyle='#fffff35a';c.fillRect(x+1.4,0,1,h)
           const y=54+Math.floor(rng()*409)
           c.fillStyle='#141b1920';c.fillRect(x,y,w/12,2)
        }
        for(let j=0;j<12;j++){
           const x=32+rng()*427,y=30+rng()*432,n=5+rng()*25
           c.fillStyle='#463d3838';c.fillRect(x-2,y-1,n+4,n*.67+2)
           c.fillStyle=rng()>.42?'#a9a396':'#bbb4a3';c.fillRect(x,y,n,n*.66)
        }
        for(let i=0;i<1300;i++){
          c.fillStyle=i&1?'#ffffe91b':'#54463a1b';c.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng()*5)
        }
      })
      map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(.09)
      const material=color=>new T.MeshStandardMaterial({color,map,roughness:.834})
      return roofs=[material(0x8f8d8b),material(0xfdfcf8)]
   }
   // North addresses use different roof plans. Shapes follow NYS orthos,
   // not metadata about equipment type or current rooftop occupancy.
   function northRoof(b,back,rand,reserved,par){
      const {num:n,h,w,depth:d}=b,H=h+.047,extent=w*.5-(back?.65:.21)
      const pale=[90,92,93,96,98,100,104,107,109,111,113,114,118].includes(n)
      b.roofFinish=roofPalette()[pale?1:0]
      // The short buildings at 91, 115 and 122 expose their neighbors'
      // party walls. Flashing, anchors and downpipes follow those roof
      // lines. The neighboring slab still supplies the full wall surface.
      if(n===93||n===113||n===118){
         const side=n===113?1:-1
         const length=n===93?23.9:n===113?6.03:15.69
         const bottom=n===93?7.69:n===113?4.949:16.58
         const top=b.streetH||h,m=n===113?iron:putty
         const at=v=>side*v
         k.group(side*w/2,0,0,side*Math.PI/2,()=>{
            box(at(length*.5+.227),bottom+.216,.023,length-.454,.285,.113,lead)
            box(at(length*.5+.229),bottom+.373,.049,length-.458,.051,.142,zinc)
            box(at(d*.5+.246),top-.116,.017,d-.521,.127,.133,lead)
            for(const u of (n===113?[3.977]:[3.511,length-1.936])){
               const x=at(u)
               box(x,(top+bottom)/2,.088,.14,top-bottom+.088,.145,m)
               for(let y=top-.348;y>bottom+.7;y-=3.32)
                  box(x,y,.092,.192,.087,.196,lead)
            }
            const sx=at(n===113?1.09:2.356)
            for(let y=top-1.879;y>bottom+1;y-=4.13){
               box(sx,y,.033,.139,.452,.071,0x887e71)
               box(sx,y,.079,.091,.09,.023,lead)
            }
         })
      }
      function riser(x,z,W,D,Y,skin,windows=0){
         const cap=H+Y
         box(x,H+Y*.5,z,W,Y,D,skin)
         box(x,cap+.024,z,W+.101,.093,D+.123,zinc)
         if(windows)for(let j=0;j<windows;j++){
            const u=x+W*((j+.5)/windows-.5)
            box(u,cap-Y*.447,z+D*.5+.024,W/windows-.127,Y*.573,.084,ink)
            box(u,cap-Y*.731,z+D*.5+.069,W/windows-.048,.082,.177,zinc)
         }
         return cap+.061
      }
      function mechanical(x,z,y=H,scale=1){
         box(x,y+.468*scale,z,1.239*scale,.931*scale,1.216*scale,putty)
         box(x,y+.945*scale,z,1.303*scale,.073,1.267*scale,zinc)
         rod(x,y+.984*scale,z,x,y+1.074*scale,z,.488*scale,coal,9)
         rod(x,y+1.069*scale,z,x,y+1.114*scale,z,.181*scale,lead,6)
         for(let t of [-1,1])box(x+t*.462*scale,y+.463*scale,z+.613*scale,.033,.826*scale,.059,iron)
      }
      function duct(x,z,run,turn,y=H){
         box(x,y+.327,z-run*.5,.414,.443,run,putty)
         box(x,y+.308,z-run,.477,.588,.483,zinc)
         if(turn)box(x+turn*.5,y+.327,z-run,Math.abs(turn),.433,.406,putty)
         for(let j=1;j<run/2;j++)box(x,y+.313,z-j*2,.466,.481,.061,lead)
      }
      function light(x,z,W,D){
         box(x,H+.238,z,W,.465,D,lead)
         box(x,H+.474,z,W+.169,.123,D+.152,cream)
         box(x,H+.539,z,W-.233,.051,D-.255,ink)
         for(let i=1;i<Math.ceil(D/1.29);i++)
            box(x,H+.559,z-D*.5+D*i/Math.ceil(D/1.29),W-.182,.041,.054,zinc)
      }
      function garden(x,z,run,y){
         box(x,y+.244,z,run,.417,.669,0x79503c)
         for(let j=0;j<Math.round(run/.63);j++){
           const X=x-run*.5+(j+.5)*run/Math.round(run/.63)
           box(X,y+.579,z,.711,.249+rand()*.58,.576,[0x566342,0x404d35,0x677049][j%3],rand()*.31)
         }
      }
      const rear=-d+(back?.79:.307)
      box(0,H+par*.394,rear,extent*2,.332,.212,lead)
      if(n===104){
         // Rouss. Narrow front terrace in the lee of the machinery roof.
         const cap=riser(.202,-20.98,18.994,19.121,3.327,lead,11)
         box(-.624,cap+.052,-20.99,3.211,.104,18.967,putty)
         for(let i=0;i<4;i++)mechanical(-6.692,-23.795+i*2.158,cap,1.16)
         for(let i=0;i<3;i++)duct(-2.711+i*2.794,-12.4,13.817,-1.361,cap)
         riser(6.773,-5.759,5.352,6.539,2.593,putty,3)
         light(10.742,-4.218,1.826,5.643)
         garden(-1.68,-1.268,8.964,H)
         for(let n=0;n<5;n++)box(-5.113+n*1.8,H+.076,-5.425,1.768,.139,6.808,0xa88a70)
      }else if(n===114||n===118){
         // A common metal and glass rooftop bay straddles the division
         // between the two lots. Each half stays on its own roof slab.
         if(n===118){
            daylight(-1.227,H,-12.338,4.435,6.322)
            riser(1.88,-20.455,5.753,6.029,2.198,lead,3)
            light(-2.714,-5.097,3.411,3.166)
            duct(2.293,-4.12,11.517,-1.754)
         }else{
            for(let j=0;j<3;j++)mechanical(-3.725,-7.95-j*3.427)
            riser(3.274,-13.42,3.764,8.38,1.666,putty,2)
            duct(-2.421,-6.22,10.13,4.31)
            vent(3.729,H,-4.713,.319,.931,zinc)
         }
      }else if(n===107||n===109||n===111){
         if(n!==107)light(.039,-16.433,3.419,7.012)
         else garden(.279,-16.133,5.097,H)
         duct(.04,-6.603,5.35,1.977)
         mechanical(1.528,-7.349)
         mechanical(-1.403,-7.436,H,.829)
         garden(0,-2.171,w-1.426,b.streetH+.059)
      }else if(n===93||n===101){
         const shift=n===93?1:-1
         const cap=riser(shift*3.886,-12.008,8.351,6.071,2.587,lead,5)
         for(let j=0;j<2;j++)mechanical(shift*3.864,-10.488-j*2.327,cap)
         riser(-shift*6.87,-20.148,5.704,5.333,2.921,putty,3)
         duct(0,-15.623,5.834,shift*6.353)
         garden(shift*6.889,-2.448,5.18,b.streetH+.052)
         garden(-shift*3.48,-2.341,4.947,b.streetH+.052)
         garden(shift*4.984,-21.531,9.795,H)
         if(n===93)light(-8.147,-8.801,3.497,4.036)
      }else if(n===92){
         riser(1.327,-12.168,6.03,7.274,1.882,putty,4)
         mechanical(1.539,-6.347)
         garden(3.997,-1.734,4.156,b.streetH+.05)
         garden(-3.718,-1.734,4.836,b.streetH+.05)
         for(let j=0;j<4;j++)box(-3.927+j*2.612,H+.073,-21.034,2.578,.136,7.792,0x8e6155)
      }else if(n===100||n===102||n===96){
         const cap=riser(-.257,-15.313,3.866,7.133,1.749,lead,2)
         if(n===100)mechanical(-.514,-14.512,cap)
         duct(2.231,-5.723,9.585,-1.227)
         if(n!==96)mechanical(-1.316,-6.712,H,.893)
         vent(-2.891,H,-21.193,.214,.946,iron)
      }else if(n===87||n===90||n===113||n===115){
         const off=n===113?-d+4.75:-d*.529
         if(n!==113)for(let i=0;i<3;i++)mechanical((i-1)*3.19,off,H,.894)
         else mechanical(2.424,off)
         duct(n===113?-1:4.38,off+.82,2.282,n===113?2:-5.547)
      }else if(n===112){
         if(!reserved||Math.abs(reserved.z+17.79)>3.9)mechanical(-1.494,-17.79)
         duct(3.499,-4.373,11.72,-2.029)
      }else if(n!==98&&d>9)chiller(0,H,-6.193,rand)
      if(n!==115&&n!==87&&n!==90&&n!==98&&n!==114&&n!==118&&n!==104&&n!==112){
         chimney(extent-.693,H,-back-2.241,rand)
      }
   }
   function roof(b,opt,rand){
     const {w,h}=b,d=b.depth||12,front=b.streetH||h,back=front<h-.5?(b.setback||4):0
     if(d<3.1||w<2.8||h<4.1)return
     const north=b.zone==='north'&&b.z < -162&&b.z> -307,edge=Math.max(.19,b.cutCorner||0),par=rand()*.29+.285
     if(edge<w*.48){
       box(0,front+par*.49,-.38,w-2*edge,par,.21,lead)
       box(0,front+par,-.38,w-2*edge,.082,.292,zinc)
     }
     for(const s of [-1,1]){
       const inset=north&&back?.582:0
       const z0=Math.max(back+inset,edge),depth=d-inset
       if(depth<=z0+.28)continue
       const x=s*(w/2-.136-inset)
       box(x,h+par/2,-(depth+z0)/2,.205,par,depth-z0,0x755444)
       box(x,h+par,-(depth+z0)/2,.251,.093,depth-z0,putty)
     }
     if(!north&&(h<8||d-back<5||w<4))return
     if(opt.gunther&&d>16&&w>13)gunther(h)
     const s=rand()>.5?1:-1
     let reserved=null
     if(opt.tank&&w>5.6&&d-back>6){
       const {x=0,z=-7,type='staves',radius=1.84}=opt.tank
       const r=Math.min(radius,w*.33,(d-back)*.33),X=clamp(x,-w*.5+r+.49,w*.5-r-.49),Z=clamp(z,-d+r+.472,-back-r-.61)
       tank(X,Z,h,r,type,rand)
       reserved={x:X,z:Z,r:r+.5}
     }
     if(north){northRoof(b,back,rand,reserved,par);return}
     function clear(x,z,rad){
       return !reserved||Math.hypot(reserved.x-x,reserved.z-z)>rad+reserved.r
     }
     const z=-back-1.38-rand()*Math.min(2.73,d-back-3.4)
     const x=s*(w/2-.794)
     if(clear(x,z,1.16))chimney(x,h,z,rand)
     const zx=-back-3.1-rand()*Math.min(5.38,d-back-5),xx=-s*w*.231
     if(!opt.gunther&&clear(xx,zx,1.94)&&w>5.4)chiller(xx,h,zx,rand)
     if(!opt.gunther&&w>=12&&d-back>=12&&clear(0,-back-6.6,4.42))daylight(0,h,-back-6.6,2.33,5.98)
     if(w>16&&d-back>15&&clear(-x,-back-11,1.1))chimney(-x,h,-back-11,rand)
   }
   function build(b,opt={}){
     const id=String(b.id??b.num)+':'+b.address
     let seed=2352
     for(const c of id)seed=Math.imul(seed,31)+c.charCodeAt(0)|0
     const rand=k.rng(seed),top=b.streetH||b.h
     const levels=(opt.levels||b.hardwareLevels||[]).filter((v,i,a)=>Number.isFinite(v)&&v>4.15&&v<top-.99&&(i===0||a[i-1]<v-1.6))
     const compose=()=>{
       if(opt.roof!==false)roof(b,opt,rand)
       for(const e of opt.escapes||[])escape(b,levels,e)
     }
     // Detached facade modules can pass an arbitrary angle, including
     // zero on cross streets. A missing angle means the standard kit frame.
     if(Number.isFinite(b.ry))k.group(b.x,0,b.z,b.ry,compose)
     else k.front(b,compose)
   }
   return build
 }
 function single(k,b,opts){
   if(!kits.has(k))kits.set(k,setup(k))
   kits.get(k)(b,opts)
 }
 function hardware(k){
   for(let b of k.buildings){
     const opts={escapes:fronts[b.num]||[],gunther:b.num===55}
     if(tanks[b.num]){
       const [X,Z,type]=tanks[b.num]
       opts.tank={x:b.side*(Z-b.z),z:-b.side*(X-b.x),type,radius:type==='drum'?2.07:1.81}
     }
     single(k,b,opts)
   }
 }
 hardware.profiles=profiles
 hardware.build=single
 window.parts.hardware=hardware
})()
