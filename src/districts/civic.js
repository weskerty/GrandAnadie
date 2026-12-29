// Civic Center and City Hall Park. Sources, fit and limitations in research/civic.md.
;(() => {
 const L=window.Landmarks ||= {}
 const S=[-1,1],pi=Math.PI,A=pi/2,{cos,sin}=Math
 const pale=0xeee8dc,cream=0xdacfb8,sand=0xb8ad9a,stone=0xc9c3b7,slate=0x5f6466
 const iron=0x2b3233,coal=0x151c21,wood=0x593423,verdigris=0x498478,copper=0x336359
 const tile=0xa28872,granite=0xb6a29a
 L.cityHall={bins:['1079147'],north:33.66,build:build(cityHall)}
 L.tweed={bins:['1079146'],north:31.30,build:build(tweed),phased:true,phaseMid:true,phaseFar:true,nearRange:134}
 L.municipal={bins:['1001394'],north:35.42,build:build(municipal),phased:true,phaseMid:true,phaseFar:true,nearRange:153,
   init(){
     const q=window.MunicipalVaults
     if(q?.build&&window.MunicipalArcade?.build){
        this.walk=q.walk;this.block=q.block;this.prepareView=q.prepareView
     }else{
        this.block=originalArch;delete this.walk;delete this.prepareView
     }
   }
 }
 L.woolworth={bins:['1087167'],north:31.05,phased:true,phaseMid:true,phaseFar:true,nearRange:141,
   init(){
     const hall=window.WoolworthArcade
     if(hall?.build&&window.WoolworthArt?.materials){
       this.ignoreBins=this.bins
       this.walk=hall.walk
       this.block=hall.block
       this.prepareView=hall.prepareView
     }else{
       delete this.ignoreBins
       delete this.walk
       delete this.block
       delete this.prepareView
     }
   },
   build:build(woolworth)
 }
 L.civicPark={bins:[],lon:-74.0071518294,lat:40.7121623242,north:33.66,w:29,depth:29,h:5.45,phased:true,phaseMid:true,phaseFar:true,build:build(fountain)}
 function build(fn){
   return (k,b,lod=0)=>k.group(b.x,0,b.z,b.ry,()=>fn(details(k,lod),b))
 }
 function finishes(k){
   const T=k.T,rand=k.rng(18111881)
   // Paint a single speckle plate. The same tiny pigment works on all
   // stone scales. This avoids tens of thousands of fills on first approach.
   const stipple=document.createElement('canvas')
   stipple.width=stipple.height=128
   const ink=stipple.getContext('2d',{willReadFrequently:true})
   for(let j=0;j<2250;j++){
      ink.fillStyle=rand()<.55?'#ffffff15':'#3327110d'
      ink.fillRect(rand()*128,rand()*128,1.1+rand()*4,rand()*1.9)
   }
   function masonry(base,w=3.2,h=3.2,rows=5,cols=3){
     const map=k.tex(256,256,c=>{
       const [r,g,b]=base
       c.fillStyle='rgb('+[r-44,g-43,b-41].join(',')+')';c.fillRect(0,0,256,256)
       for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
         const x=(j+.5*(i%2))*256/cols,y=i*256/rows,v=rand()*14-7
         c.fillStyle='rgb('+[r+v,g+v,b+v].join(',')+')';c.fillRect(x,y,256/cols-.94,256/rows-.99)
         c.fillStyle='#fff6ed45';c.fillRect(x,y+.55,256/cols-1.14,.93)
       }
       for(let x=0;x<256;x+=128)for(let y=0;y<256;y+=128)c.drawImage(stipple,x,y)
     })
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/w,1/h)
     return new T.MeshStandardMaterial({map,roughness:.72})
   }
   const film=k.tex(768,1024,c=>{
     function fill(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=j*96,y=i*128
       const isGothic=i>=4
       fill(x,y,96,128,isGothic?'#d4cab8':'#ded9cd')
       fill(x+9,y,77,128,isGothic?'#af9d85':'#d9d4c8')
       if(isGothic){
         fill(x+13,y,69,128,'#5c5044')
         for(let r=0;r<7;r++)fill(x+16+r*9,y,4,128,'#87745e')
         for(const h of [5,119])fill(x+14,y+h,68,3,'#bba589')
       }
       fill(x+14,y+17,67,93,'#938679')
       fill(x+16,y+17,63,89,'#3b3c3b')
       const g=c.createLinearGradient(x,y+26,x+11,y+104)
       g.addColorStop(0,rand()<.08?'#d2b587':'#778a99')
       g.addColorStop(.39,'#526270');g.addColorStop(1,'#243340')
       fill(x+20,y+22,55,81,g)
       if(rand()<.53)fill(x+20,y+22,55,7+rand()*67,rand()<.5?'#a19c90':'#777c7e')
       fill(x+20,y+59,55,4,'#272a2a');fill(x+46,y+22,3,81,'#343537')
       fill(x+17,y+19,61,7,'#24201c67')
       fill(x+10,y+105,75,4,'#e7ded2');fill(x+11,y+109,74,4,'#382e2445')
     }
   })
   film.wrapS=T.RepeatWrapping
   const windows=new T.MeshStandardMaterial({map:film,roughness:.57})
   window.CityCasement?.(k,windows,'Civic Center',`
     vec2 sheet=vec2(uvSash.x,1.-uvSash.y)*vec2(768.,1024.);
     vec2 cell=vec2(96.,128.);
     vec2 local=mod(sheet,cell);
     vec2 pix=max(fwidth(sheet),vec2(.86));
     vec2 edges=min(local-vec2(20.,22.),vec2(75.,103.)-local);
     edges=min(edges,abs(local-vec2(47.5,61.))-vec2(1.66,2.));
     vec2 aperture=smoothstep(-.56*pix,.58*pix,edges);
     clearSash=aperture.x*aperture.y*(1.-smoothstep(18.,51.,max(pix.x,pix.y)));
     #ifdef CITY_INTERIOR
       // At skyline scale four sashes can fit under one pixel. Integrate
       // glass minus both painted rails instead of fading the floor away.
       if(nxCycle.x>.0){
         vec2 pane=nxOpening((sheet+vec2(.5,1.5))/cell,vec2(55.,81.)/cell,pix/cell);
         vec2 bars=nxOpening((sheet+vec2(.5,3.))/cell,vec2(3.,4.)/cell,pix/cell);
         vec2 opening=max(vec2(.0),pane-bars);
         clearSash=mix(clearSash,opening.x*opening.y,nxCycle.x);
       }
     #endif
     batchSash=dot(floor(sheet/cell),vec2(1.,8.));
     cellSash=(local-vec2(20.,22.))/vec2(27.5,40.);`,[8,8],.925)
   function label(text){
     const map=k.tex(512,80,c=>{
       c.fillStyle='#766957';c.font='bold 47px Georgia';c.textAlign='center';c.textBaseline='middle'
       c.fillText(text,256,41,479)
     })
     return new T.MeshStandardMaterial({map,alphaTest:.4})
   }
   const glass=new T.MeshStandardMaterial({color:0x3e4d58,metalness:.17,roughness:.22})
   glass.customProgramCacheKey=()=>'CivicSash'
   glass.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 civView=normalize(vViewPosition);
       vec3 civRay=inverseTransformDirection(reflect(-civView,normal),viewMatrix);
       float civAngle=atan(civRay.x+.0001,civRay.z);
       float skyline=.2+.078*sin(civAngle*6.)+.18*fract(civAngle*4.88);
       float skylight=smoothstep(skyline-.066,skyline+.075,civRay.y);
       float f=pow(1.-abs(dot(normal,civView)),3.);
       outgoingLight+=mix(vec3(.048,.043,.036),vec3(.18,.25,.31),skylight)*(.39+.61*f);
       #include <opaque_fragment>`)
   }
   return {base:masonry([164,133,122],4.315,2.28,5,4),chalk:masonry([225,218,203]),ashlar:masonry([201,195,184],4.2,3.1,4,3),stone:masonry([178,169,158],2.56,2.56,4,3),
     paving:masonry([178,170,157],3.3,3.3,6,4),windows,
     court:label('C O U R T   H O U S E'),wool:label('W O O L W O R T H'),
     glass,gold:k.mat(0xe4b957,.28,.34),
     glow:new T.MeshStandardMaterial({color:0xf8f3e4,emissive:0xffdd9f,emissiveIntensity:.18})}
 }
 function details(k,lod){
   const {T,box,group,plane,rod,sphere}=k,m=k.shared.civic ||= finishes(k)
   const hi=!lod,mid=lod<2
   const around=(x,z,w,d,fn)=>{
     group(x,0,z+d/2,0,()=>fn(w,0));group(x+w/2,0,z,A,()=>fn(d,1))
     group(x,0,z-d/2,pi,()=>fn(w,2));group(x-w/2,0,z,-A,()=>fn(d,3))
   }
   function edge(x,z,X,Z,fn){group((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>fn(Math.hypot(X-x,Z-z)))}
   function line(x,y,X,Y,z,r,color,d=r){box((X+x)/2,(Y+y)/2,z,Math.hypot(X-x,Y-y),r,d,color,0,0,Math.atan2(Y-y,X-x))}
   function form(poly,z,color){
     const shape=new T.Shape(poly.map(([x,y])=>new T.Vector2(x,y)))
     k.add(new T.ShapeGeometry(shape).translate(0,0,z),color)
   }
   const uvPlane=new T.PlaneGeometry(1,1),uv=uvPlane.attributes.uv,M=new T.Matrix4()
   function panel(x,y,z,w,h,mat,u=0,v=0,U=1,V=1){
     uv.setXY(0,u,V);uv.setXY(1,U,V);uv.setXY(2,u,v);uv.setXY(3,U,v)
     k.add(uvPlane,mat,M.makeScale(w,h,1).setPosition(x,y+h*.5,z))
   }
   function rows(x,y,z,w,h,n,r,style=0){
     const H=h/r
     for(let j=0;j<r;j++){
       const u=((j*5+1)%8)/8,v=1-(style*4+(j%4)+1)/8
       panel(x,y+j*H,z,w,H,m.windows,u,v+.00065,u+n/8,v+.12435)
     }
   }
   function lathe(x,z,profile,c,n=hi?24:mid?12:6){
     k.add(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),n).translate(x,0,z),c)
   }
   function band(L,y,z,d=.45,mat=cream){
     box(0,y,z,L,.26,d,mat)
     if(hi){
       box(0,y-.185,z-.031,L,.089,d*.76,sand)
       box(0,y+.169,z+.021,L,.121,d*1.22,pale)
     }
   }
   function cornice(L,y,t=.6){
     band(L,y,.127,t,stone)
     if(mid){
       box(0,y+.39,.225,L,.324,t*1.54,cream)
       box(0,y-.4,.118,L,.325,t*.72,cream)
     }
     if(hi){
       const count=Math.ceil(L/.84)
       for(let j=0;j<count;j++)box(L*((j+.5)/count-.5),y-.043,.34,.26,.527,.411,pale)
     }
   }
   function column(x,y,z,h,r,rich=false){
     if(!mid){box(x,y+h/2,z,r*1.84,h,r*1.84,cream);return}
     const n=hi?12:6
     k.add(new T.CylinderGeometry(.87*r,r,h,n).translate(x,y+h/2,z),cream)
     for(const top of [0,1])box(x,y+top*h+(1-2*top)*r*.378,z,r*2.68,r*.756,r*2.68,stone)
     if(hi){
       lathe(x,z,[[y+r*.71,r*1.29],[y+r*1.09,r*1.26],[y+r*1.21,r*1.05],[y+r*1.39,r*1.05]],pale,n)
       lathe(x,z,[[y+h-r*2.24,r*.89],[y+h-r*1.95,r*1.03],[y+h-r*1.7,r*.96],[y+h-r*.69,r*1.33]],pale,n)
       if(rich){
         for(let j=0;j<12;j++){
           const a=pi*2*j/12
           const X=x+r*.89*cos(a),Z=z+r*.89*sin(a)
           box(X,y+h-r*1.25,Z,r*.36,r*.91,r*.68,j%2?stone:pale,A-a,.18)
         }
         for(let j=0;j<9;j++){
           const a=j*pi/8
           plane(x+r*.93*cos(a),y+h*.47,z+r*.93*sin(a),r*.068,h-r*4.22,sand,A-a)
         }
       }
     }
   }
   function arch(x,y,z,r,ht,t,col,depth=.163,segments=hi?12:5){
     const coord=a=>[x+r*cos(a),y+ht*sin(a)]
     for(let j=0;j<segments;j++)line(...coord(pi*j/segments),...coord(pi*(j+1)/segments),z,t,col,depth)
   }
   function aperture(x,y,w,h,round=true,door=false,rich=false){
     const r=w/2,hiArc=round?r:0,H=h-hiArc
     if(!door&&hi&&window.CityOfficePane){
       window.CityOfficePane(k)(x,y+H*.5,.052,w,H,18,H,y,Math.round(x*17+y*5+10802),2)
    }else plane(x,y+H/2,.052,w,H,door?wood:m.glass)
     if(round){
       const p=[]
       for(let i=0;i<=12;i++)p.push([x+r*cos(i*pi/12),y+H+r*sin(i*pi/12)])
       form(p,.052,m.glass)
     }
     if(!mid)return
     box(x,y-.064,.062,w+.365,.147,.25,cream)
     if(round)arch(x,y+H,.122,r+.079,r+.045,.16,cream)
     else box(x,y+h+.092,.128,w+.41,.225,.27,cream)
     if(hi){
       for(const t of S){
         box(x+t*(r+.061),y+H/2,.115,.124,H,.178,cream)
         box(x+t*(r-.031),y+H/2,.079,.065,H,.084,iron)
       }
       if(round){
         box(x,y+H,.091,w+.24,.102,.147,stone)
         box(x,y+h+.022,.131,.295,.369,.28,pale)
       }
       if(door){
         for(const t of S){
           box(x+t*w*.24,y+H*.58,.078,w*.412,H*.62,.044,m.glass)
           box(x+t*w*.24,y+H*.151,.087,w*.42,H*.146,.066,0x795342)
           box(x+.085*t,y+1.13,.134,.039,.51,.068,m.gold)
         }
         box(x,y+H/2,.105,.059,H,.059,iron)
       }else{
         const n=rich?4:2
         for(let j=1;j<n;j++)plane(x-r+w*j/n,y+H/2,.091,.041,H,cream)
         for(let j=1;j<(rich?6:2);j++)plane(x,y+H*j/(rich?6:2),.092,w,.052,rich?cream:iron)
         if(round&&rich)for(let q=1;q<=5;q++)line(x,y+H,x+r*cos(pi*q/6),y+H+r*sin(pi*q/6),.091,.038,cream)
       }
     }
   }
   function stairs(w,y,z,h,n,run,mat=stone){
     if(!mid){box(0,y+h*.5,z+run/2,w,h,run,mat);return}
     for(let j=0;j<n;j++)box(0,y+h*(n-j)/(2*n),z+(j+.5)*run/n,w,h*(n-j)/n,run/n,mat)
   }
   function balustrade(L,y,offset=0){
     box(0,y+.084,offset,L,.172,.29,stone);box(0,y+.92,offset,L,.134,.31,cream)
     if(hi){
       const n=Math.ceil(L/.465)
       for(let i=0;i<n;i++)box(L*((i+.5)/n-.5),y+.49,offset,i%6===0 ? .232:.093,.765,.15,cream)
     }
   }
   function flag(x,y,z,h,kind=0){
     rod(x,y,z,x,y+h,z,.042,stone,5)
     if(!hi)return
     sphere(x,y+h,z,.098,.098,.098,m.gold)
     const w=Math.min(3.48,h*.341)
     for(let j=0;j<6;j++){
       const wave=.24*sin(1.12*j),c=kind===1?0x174369:kind===2?[0xd15c31,pale,0x123d69][j>>1]:pale
       const X=x-(j+.5)*w/6,Y=y+h-.5-w*.268-.031*j
       box(X,Y,z+wave,w/6+.064,w*.53,.04,c,-.32*cos(j*1.12))
       if(!kind){
         for(let q=0;q<7;q++)box(X,Y+(.24-.08*q)*w,z+wave,w/6+.072,w*.041,.059,0xa53439,-.32*cos(j*1.12))
         if(j<=2)box(X,Y+w*.12,z+wave,w/6+.083,w*.266,.082,0x233858,-.32*cos(j*1.12))
       }
     }
   }
   // A compact draped silhouette, with raised arm, crown and an attribute.
   function figure(x,y,z,h,gilded){
     const c=gilded?m.gold:pale
     group(x,y,z,0,()=>{
       if(!mid){box(0,.47*h,0,.23*h,.94*h,.24*h,c);return}
       lathe(0,0,[[0,.17*h],[.13*h,.12*h],[.32*h,.088*h],[.46*h,.112*h],[.57*h,.071*h],[.69*h,.139*h],[.74*h,.09*h]],c)
       sphere(0,.809*h,0,.072*h,.09*h,.072*h,c)
       rod(0,.58*h,0,0,.818*h,0,.04*h,c)
       for(const s of S){
         const Y=s>0 ? .963:.41
         rod(.08*s*h,.68*h,0,.189*s*h,h*.74,0,.041*h,c)
         rod(.189*s*h,h*.74,0,.244*s*h,h*Y,0,.028*h,c)
       }
       if(gilded){
         rod(.244*h,.934*h,0,.244*h,h,0,.097*h,c)
         sphere(-.194*h,.46*h,.04*h,.112*h,.155*h,.038*h,c)
       }else{
         box(.244*h,.963*h,0,.218*h,.018*h,.018*h,c)
         for(const s of S)rod((.244+s*.109)*h,.843*h,0,(.244+s*.109)*h,.97*h,0,.013*h,c)
       }
     })
   }
   return {k,T,m,box,plane,group,rod,sphere,hi,mid,around,edge,line,form,panel,rows,lathe,band,cornice,column,arch,aperture,stairs,balustrade,flag,figure}
 }

 // Public steps to the portico. Keep the flanking building wings solid.
 L.cityHall.ignoreBins=['1079147']
 L.cityHall.walls=[[[-33.23,-14.55],[-9.3,-14.55],[-9.3,-17.94],[9,-17.94],[9,-14.55],[33.23,-14.55],[33.23,17.94],[21.15,17.94],[21.15,11.08],[-21.15,11.08],[-21.15,17.94],[-33.23,17.94]]]
 L.cityHall.walk=(x,z)=>Math.abs(x)<12.7&&z>=11&&z<19.51?
   Math.ceil(Math.min(1,(19.51-z)/4.33,(12.7-Math.abs(x))/3.46)*14)*2.63/14:null
 L.cityHall.block=(x,z)=>Math.abs(z-21.1)<.18&&Math.abs(Math.abs(x)-28.87)<3.911||Math.hypot(Math.abs(x)-24.279,z-21.07)<.265||(Math.abs(z-20.53)<.62&&Math.min(Math.abs(Math.abs(x)-10.76),Math.abs(Math.abs(x)-18.27))<.64)||z<15.13&&z>14.27&&Math.abs(x)<8.78&&Math.abs(x/3.28-Math.round(x/3.28))>.36
 function cityHall({k,m,T,box,plane,group,rod,sphere,mid,hi,around,aperture,column,band,cornice,balustrade,flag,figure,stairs,lathe,rows,arch,line}){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const hall=hi&&window.CityHallRotunda?.build&&window.CityHallArt?.materials?window.CityHallRotunda:null
   const art=hall?window.CityHallArt.materials(k,stage,hall.plan):null
   // Body and projecting east and west wings.
   if(hall)hall.shell(k,m)
   else box(0,6.83,-1.7,66.35,14.02,25.43,m.chalk)
   box(0,1.185,-1.7,66.41,2.71,25.53,m.base)
   for(const s of S){
   stage(function cityHallWing(){
       box(s*27.17,6.85,14.45,11.98,13.93,6.86,m.chalk)
       box(s*27.17,1.18,14.48,12,2.72,6.9,m.base)
       group(s*27.17,0,17.98,0,()=>stage(function cityHallBays(){bays(12,3,true)}))
       group(s*33.25,0,1.71,s*A,()=>stage(function cityHallBays(){bays(32.41,8,false)}))
       group(s*21.09,0,14.51,-s*A,()=>stage(function cityHallBays(){bays(6.91,2,false)}))
       group(s*15.106,0,11.14,0,()=>stage(function cityHallBays(){bays(11.89,4,false)}))
       group(s*21.132,0,-14.52,pi,()=>stage(function cityHallBays(){bays(24.12,6,false)}))
   })
   }
   stage(function cityHallRear(){
     box(0,6.87,hall?-17.341:-16.17,18,13.93,hall?1.088:3.43,m.chalk)
     group(0,0,-17.96,pi,()=>bays(18.03,5,false))
   })
   function bays(L,n,wing,i0=0,end=n){
     if(hi&&end-i0>3){
        const half=Math.floor((i0+end)/2)
        stage(function cityHallWindowRun(){bays(L,n,wing,i0,half)},
              function cityHallWindowRun(){bays(L,n,wing,half,end)})
        return
     }
     if(!mid){rows(0,.11,.025,L,13.5,n,3);return}
     for(let j=i0;j<end;j++){
       const x=L*((j+.5)/n-.5),w=Math.min(1.61,L*.47/n)
       aperture(x,.39,w,1.58,false)
       aperture(x,3.05,w,3.72,true,false,true)
       aperture(x,8.56,w,wing?3.98:3.64,wing,false,true)
       if(hi){
         for(let p=0;p<4;p++){
           box(x,7.12+p*.133,.082,w+.5-p*.1,.076,.178,stone)
         }
         for(const sign of S){
           box(x+sign*(w/2+.224),10.52,.116,.101,4.02,.155,cream)
           box(x+sign*(w/2+.204),4.49,.115,.095,2.856,.125,pale)
         }
         box(x,12.57,.062,w+.43,.139,.24,pale)
         if(wing)arch(x,11.69,.092,1.12,1.09,.122,stone)
         else box(x,12.68,.045,w+.34,.277,.16,stone)
       }
     }
     if(hi)for(let j=i0;j<end;j++){
       const x=(j+.5-n*.5)*L/n
       box(x,12.88,.176,1.339,.322,.141,stone)
       box(x,12.883,.262,1.246,.252,.052,pale)
       box(x,12.894,.299,.914,.175,.043,sand)
       for(let i=-3;i<=3;i++)plane(x+i*.19,1.162,.147,.03,1.55,iron)
     }
     if(end<n)return
     if(hi)for(let j=0;j<=n;j++)box((L-.35)*(j/n-.5),10.81,.068,.224,4.53,.178,pale)
     band(L,2.48,0)
     band(L,7.72,.062)
     cornice(L,13.55)
     balustrade(L,14.09,.066)
   }
   stage(function cityHallPorch(){
     // The porch carries the tall round-headed windows and the attic.
     if(mid)for(let j=0;j<14;j++){
       const depth=8.51-j*4.33/14,width=25.4-j*6.92/14
       box(0,(j+.5)*2.63/14,11+depth*.5,width,2.63/14,depth,j%2?0xc5bdb1:0xc9c0b6)
       if(hi)box(0,(j+.855)*2.63/14,11+depth,width,.042,.048,pale)
     }else box(0,1.264,14.61,21.14,2.728,7.35,stone)
     group(0,0,11.14,0,()=>{
       if(hall)stage(function hallPortico(){hall.portico(k,art)})
       else for(let j=-2;j<=2;j++)aperture(3.28*j,2.68,2.24,3.84,true,true,true)
     })
     stage(function porchBalcony(){group(0,0,15.184,0,()=>{
       box(0,hall?7.646:7.744,-2.04,18.74,hall?.504:.7,4.558,m.chalk)
       box(0,11.035,hall?-.237:-2.221,18.12,5.84,hall?.143:4.11,m.chalk)
       if(hall)for(let s of S)box(s*8.981,11.035,-2.244,.161,5.84,4.073,m.chalk)
       band(18.97,8.041,.028,.72)
       for(let j=-2;j<=2;j++)aperture(3.28*j,8.39,2.39,4.38,true,false,true)
       for(let j=0;j<=5;j++){
         column(3.28*(j-2.5),2.625,-.477,4.812,.273,hi)
         column(3.28*(j-2.5),8.09,-.061,5.31,.251,hi)
       }
       if(mid){
         cornice(18.5,13.48)
         balustrade(18.59,8.05,.254)
       }
       for(const s of S){
         if(mid){
           rod(s*8.43,1,4.32,s*8.43,3.65,0,.044,iron)
           for(let j=0;j<=4;j++)rod(s*8.43,2.61-j*.644,j*1.08,s*8.43,3.65-j*.661,j*1.08,.035,iron)
         }
       }
     })})
   })
   stage(function cityHallAttic(){
     if(hall){
        box(0,18.148,1.12,18.16,.336,27.95,m.chalk)
        for(let s of S){
           box(s*9.017,15.991,1.12,.126,4.633,27.95,m.chalk)
           box(0,15.991,1.12+s*13.913,17.912,4.633,.124,m.chalk)
        }
     }else box(0,15.991,1.12,18.16,4.65,27.95,m.chalk)
     around(0,1.12,18.31,28.1,(L,i)=>{
       if(mid){
         const n=i%2?7:5
         for(let j=0;j<n;j++)aperture((j+.5-n*.5)*L/n,14.64,1.46,2.41,false,false,true)
         band(L,18.17,.143,.95)
         balustrade(L,18.37)
       }
     })
     for(const s of S){
       flag(26.2*s,14.33,14.19,12.8,s<0?0:2)
       if(s<0)flag(8.02*s,18.4,13.74,8.92,1)
       flag(15.57*s,.04,19.86,9.53,s<0?0:2)
       if(s>0)flag(8.02*s,18.4,13.74,9.018,2)
     }
   })
   const garden=hi&&window.Downtown?.gardenAssets(k)
   const stoneBase=m.base
   function shade(x,z,w,d,y=.051){
      if(garden)plane(x,y,z,w,d,garden.occlusion,0,-A)
   }
   function postLamp(x,z){
     lathe(x,z,[[.021,.266],[.269,.263],[.347,.179],[.769,.147],[.901,.093],[3.028,.072],[3.065,.179],[3.25,.166],[3.364,.264]],iron,10)
     lathe(x,z,[[3.346,.215],[3.917,.291],[4.034,.282]],m.glow,6)
     lathe(x,z,[[3.981,.331],[4.044,.329],[4.231,.088],[4.356,.019]],iron,6)
     for(let i=0;i<6;i++){
       const t=i*pi/3
       rod(x+.215*cos(t),3.35,z+.215*sin(t),x+.303*cos(t),4.009,z+.303*sin(t),.022,iron,4)
     }
     shade(x,z,1.35,1.26)
   }
   if(hi)for(const s of S){
   stage(function cityHallLampRow(){
       postLamp(s*24.279,21.07)
       for(let j=0;j<2;j++){
         const x=s*(10.76+j*7.51),z=20.53
         shade(x,z,2.76,1.961)
         lathe(x,z,[[.072,.348],[.255,.405],[.83,.581],[.894,.58],[.91,.657],[1.015,.649],[1.08,.618]],0x994b30)
         lathe(x,z,[[.833,.58],[.882,.599],[.902,.586]],0x783c2a)
         rod(x,1.05,z,x,1.106,z,.566,0x3c3522,12)
         if(garden){
           const rand=k.rng(j+76)
           for(let t=0;t<18;t++){
             const a=2.4*t,d=.113+rand()*.364
             plane(x+sin(a)*d,1.31+.344*rand(),z+cos(a)*d,.968,1.017,t%2?garden.leaves:garden.dark,a,.814*rand()-.39,.51*rand()-.31)
           }
         }
       }
       // Wrought fence at the outer edges of the apron. Through passage
       // stays open in front of the steps and around the wings.
       group(s*28.87,0,21.1,0,()=>{
         for(let t of [-1,0,1])box(t*3.786,.904,0,.113,1.777,.115,iron)
         for(let y of [.31,1.283,1.534])box(0,y,0,7.584,.058,.092,iron)
         for(let i=0;i<43;i++)box((i-21)*.174,.917,0,.037,1.49,.037,0x3b403f)
       })
   })
   }
   if(hi){
     for(let j=-2;j<=2;j++){
   stage(function cityHallPorchBay(){
         const X=j*3.28
         // Original porch fanlights, door panels, shaped ceiling coffers
         // and shadowed returns under the balustrade.
         if(!hall)group(X,0,11.14,0,()=>{
           for(let q=1;q<9;q++)line(0,5.397,1.075*cos(pi*q/9),5.397+1.075*sin(pi*q/9),.119,.033,0x574338,.071)
           arch(0,5.397,.118,.486,.485,.052,wood,.059,9)
           for(let t of S){
             const u=t*.535
             for(let yy of [3.72,4.26,4.812])box(u,yy,.111,.867,.028,.027,0x553924)
             box(u,4.19,.118,.028,1.61,.033,wood)
             box(u,3.102,.106,.781,.289,.056,0x522d1f)
             box(u,3.105,.144,.694,.221,.047,0x794731)
             box(u,5.244,.111,.872,.146,.055,0x603d25)
             box(t*1.122,4.028,.168,.117,2.719,.219,stoneBase)
           }
         })
         group(X,0,13.085,0,()=>{
           box(0,7.381,0,3.091,.105,3.168,0xc5b29b)
           box(0,7.296,0,2.938,.098,3.013,cream)
           box(0,7.252,0,2.68,.058,2.824,pale)
           if(j%2===0){
             rod(0,7.211,0,0,6.519,0,.018,iron,5)
             lathe(0,0,[[5.918,.063],[6.014,.169],[6.109,.213],[6.381,.209]],m.glow,8)
             lathe(0,0,[[6.362,.229],[6.434,.231],[6.544,.071],[6.581,.018]],iron,8)
           }
         })
   })
     }
   stage(function cityHallAtticTrim(){
       for(let j=-6;j<=6;j++)box(j*1.531,8.139,15.523,.117,.277,.286,pale)
       for(let j=-2;j<=2;j++){
         box(j*3.28,12.886,15.386,2.537,.089,.391,pale)
         box(j*3.28,13.035,15.468,2.619,.145,.403,stone)
       }
   })
   }
   stage(function cityHallClock(){
     // Eight-sided clock and bell lantern, ribbed dome and Justice.
     group(0,0,2.76,0,()=>{
       box(0,19.71,0,7.82,3.11,7.92,m.chalk)
       lathe(0,0,[[21,4.36],[21.39,4.37],[21.93,3.51],[28.31,3.51],[28.44,3.94],[28.91,4.02],[29.21,3.52]],cream,8)
       if(mid)for(let j=0;j<8;j++)group(0,0,0,j*pi/4,()=>{
         box(0,24.55,3.536,2.33,4.58,.127,slate)
         column(-1.45,21.54,3.57,6.57,.219)
         if(hi){
           for(let q=0;q<10;q++)box(0,22.62+q*.239,3.669,2.13,.054,.07,pale)
           rod(0,26.22,3.566,0,26.22,3.783,1.054,stone,20)
           rod(0,26.22,3.78,0,26.22,3.81,.856,pale,20)
           for(let i=0;i<12;i++){
             const t=i*pi/6
             box(.717*sin(t),26.22+.717*cos(t),3.82,.072,.157,.019,iron,0,0,-t)
           }
           box(0,26.54,3.833,.042,.633,.051,iron)
           box(.266,26.22,3.826,.534,.047,.051,iron)
           arch(0,28.71,3.531,1.29,.57,.117,stone)
         }
       })
       lathe(0,0,[[29.1,3.45],[29.86,3.29],[30.59,2.88],[31.44,2.28],[31.98,1.36],[32.28,.62],[32.78,.51],[33.08,.72],[33.21,.01]],pale)
       figure(0,33.19,0,3.63,false)
     })
   })
   stage(function cityHallApron(){
     // Flagstone apron between the wings and park.
     box(0,-.119,31.84,51.44,.326,29.26,garden?garden.pavement:m.paving)
     if(hi){
       for(let t of S){
         box(0,.048,32.337+t*12.338,50.872,.006,.116,0x8e8880)
         box(t*24.481,.048,32.338,.104,.006,24.474,0x8e8880)
         for(let i=0;i<6;i++)box(t*23.9,.048,20.69+i*4.61,.316,.005,.316,slate,pi*.25)
       }
       shade(0,19.806,34.63,2.928);shade(0,12.799,20.061,6.19,2.636)
     }
     for(const s of S)box(15.21*s,-.119,13.9775,11.72,.326,6.465,m.paving)
   })
   if(hall)stage(function cityHallInteriors(){
      k.parent.userData.hallPartition=true
      group(0,hall.plan.floorY,0,0,()=>hall.build(k,art,stage))
   })
 }
 // Historic granite staircase along Chambers Street.
 const originalTweed=L.tweed.walk=(x,z)=>Math.abs(x)<=7.86&&z< -27.36&&z> -35.48?
   Math.max(0,Math.ceil((z+35.19)*26/7.83))*4.56/26:null
 L.tweed.walls=[]
 for(const s of S)L.tweed.walls.push([[s*7.97,-35.09],[s*8.61,-35.09],[s*8.61,-27.07],[s*7.97,-27.07]])
 function hasTweed(){
   return window.TweedHall?.build&&window.TweedArt?.materials&&window.CityHallRotunda?.atelier
 }
 L.tweed.init=function(){
   if(hasTweed()){
      const hall=window.TweedHall
      this.ignoreBins=this.bins;this.walk=hall.walk;this.block=hall.block;this.prepareView=hall.prepareView
   }else{
      delete this.ignoreBins;delete this.block;delete this.prepareView
      this.walk=originalTweed
   }
 }
 function tweed(site){
   const {k,m,box,plane,group,rod,mid,hi,around,line,form,band,cornice,column,aperture,arch,rows,stairs,balustrade,panel}=site
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const ready=hasTweed()?window.TweedHall:null,hall=hi&&ready
   const art=hall?window.TweedArt.materials(k,stage,hall.plan):null
   // Projecting end pavilions, deep central body and the later south wing.
   const marble=m.chalk
   stage(function tweedBody(){
     if(hall)hall.shell(site)
     else{
       box(0,10.46,-4.34,76.75,21.35,36.13,marble)
       box(0,2.04,-4.34,76.86,4.55,36.24,m.ashlar)
     }
   })
   for(const s of S)stage(function tweedWing(){
     box(s*29.04,10.46,-4.29,18.45,21.36,47.17,marble)
     box(s*29.04,2.07,-4.29,18.55,4.56,47.22,m.ashlar)
     group(s*29.04,0,-28.01,pi,()=>stage(function courthouseFace(){face(18.51,3,true)}))
     group(s*29.04,0,19.39,0,()=>stage(function courthouseFace(){face(18.51,3,true)}))
     group(s*14.14,0,-22.55,pi,()=>stage(function courthouseFace(){face(11.27,2,false)}))
     group(s*14.21,0,13.91,0,()=>stage(function courthouseFace(){face(11.26,2,false)}))
     group(s*38.43,0,-4.28,s*A,()=>stage(function courthouseFace(){face(47.27,9,false)}))
     group(s*19.64,0,-25.19,-s*A,()=>stage(function courthouseFace(){face(5.64,1,false)}))
     group(s*19.64,0,16.64,-s*A,()=>stage(function courthouseFace(){face(5.61,1,false)}))
   })
   function face(L,n,pavilion){
     const pitch=L/n
     if(!mid){rows(0,.22,0,L,20.61,n,3);return}
     for(let j=0;j<n;j++){
       const x=(j+.5-n/2)*pitch
       aperture(x,.58,1.87,3.09,false)
       aperture(x,5.57,2.32,4.79,false)
       aperture(x,13.12,2.29,4.47,false)
       if(hi){
         arch(x,10.85,.16,1.58,.631,.167,stone,.36)
         box(x,10.82,.168,3.03,.236,.56,cream)
         box(x,17.93,.158,2.97,.211,.53,stone)
         group(x,0,.271,0,()=>balustrade(2.46,4.73))
         for(const sign of S){
           box(x+sign*1.294,7.88,.164,.119,5.42,.211,stone)
           box(x+sign*1.272,15.37,.145,.128,4.87,.218,stone)
         }
       }
     }
     if(hi||pavilion)for(let j=0;j<=n;j++){
       const x=(j/n-.5)*(L-.76)
       box(x,11.9,.082,.77,14.94,.45,cream)
       box(x,19.08,.142,1.12,.64,.61,stone)
       box(x,4.89,.167,1.11,.871,.55,stone)
     }
     if(hi)for(let j=1;j<=6;j++)box(0,j*.682,-.04,L,.034,.12,sand)
     band(L,4.49,.109,.8)
     cornice(L,20.36,.9)
     balustrade(L,20.99)
   }
   // Four tall fluted Corinthian columns and three portal arches.
   stage(function tweedPortico(){group(0,0,-27.36,pi,()=>{
     box(0,2.25,-2.537,17.1,4.62,5.074,m.ashlar)
     box(0,20.21,-2.42,17.82,1.742,6.1,m.chalk)
     for(let j=0;j<4;j++){
       const x=(j-1.5)*4.82
       if(!hall)column(x,4.55,-.59,14.96,.698,true)
       if(j<3)group(x+2.41,0,-4.775,0,()=>{
         if(!hall)aperture(0,4.56,2.86,6.06,true,true,true)
         aperture(0,13.45,2.79,4.21,false)
       })
     }
     form([[-8.97,21.03],[8.97,21.03],[0,24.86]],.569,cream)
     if(mid){
       if(!hall)panel(0,19.8,.642,7.98,.731,m.court)
       band(18.15,21.08,.528,1.02)
       for(const s of S){
         line(0,24.93,s*9.13,21.095,.59,.386,pale,1.13)
         line(0,24.28,s*7.83,21.03,.706,.167,stone,.39)
         for(let j=0;j<18;j++)box(s*8.168,(1.01+j*.243)/2,7.55-j*.432,.56,1.01+j*.243,.446,m.ashlar)
       }
     }
     stairs(15.94,0,0,4.56,26,7.83,m.ashlar)
     if(mid)box(0,-.271,7.82,15.94,.546,.603,m.ashlar)
     if(hi)for(const s of S){
       rod(7.72*s,.96,7.68,7.72*s,5.49,0,.042,iron)
       for(let j=0;j<7;j++)rod(s*7.72,j*.725,7.62-j*1.23,s*7.72,1+j*.725,7.62-j*1.23,.028,iron,6)
     }
     if(hall)hall.portico(site,stage)
   })})
   stage(function tweedSouth(){
   box(.25,10.41,21.01,16.95,21.24,14.28,m.ashlar)
   around(.25,21.01,17.08,14.42,(L,i)=>{
     if(i===2)return
     for(let j=-1;j<=1;j++)for(let l=0;l<3;l++)aperture(j*L*.286,1.03+l*6.3,2.19,4.66,true,false,hi)
     if(mid){
       for(let j=1;j<=2;j++)band(L,6.27*j,.126)
       cornice(L,20.53)
     }
   })
   })
   if(ready){
     stage(function tweedMonitor(){ready.monitor(site,stage)},function tweedRoof(){ready.roof(site,stage)})
     if(hall)stage(function tweedInterior(){hall.build(site,art,stage)})
     return
   }
   box(.12,21.52,-3.47,17.19,.823,17.27,slate)
   if(mid){
     for(const t of S)box(t*4,22.74,-3.47,8.49,.19,16.6,m.glass,0,0,-t*.228)
     for(let j=-5;j<=5;j++)box(0,23.69,-3.47+1.51*j,.23,.07,.081,0x454d4e)
   }
 }

 const munEdge=[[-27,59.1],[-.46,59.1],[25.58,23.72],[26.88,11.77],[26.88,-16.84],[25.64,-29.17],[0,-59.1],[-27,-59.1],[-27,-32.66],[-16.71,-32.66],[-10.69,-24.12],[-10.69,24.12],[-16.77,32.51],[-27,32.51]]
 L.municipal.ignoreBins=['1001394']
 // Three genuine east-west passageways and a recessed colonnade on the west.
 L.municipal.block=(x,z)=>{
   if(x< -28||x>27||Math.abs(z)>59.3)return false
   if(Math.abs(z)<5.31||Math.abs(Math.abs(z)-9.62)<1.93)return false
   if(Math.abs(z)<12.27)return x> -11.81
   if(Math.abs(z)<24&&x< -6.32)return x> -11.57&&x< -9.81&&Math.abs(Math.abs(z)-18.21)<.82
   let c=false
   for(let i=0,j=munEdge.length-1;i<munEdge.length;j=i++){
     const [u,v]=munEdge[i],[U,V]=munEdge[j]
     if((z>v)!==(z>V)&&x<u+(U-u)*(z-v)/(V-v))c=!c
   }
   return c
 }
 const originalArch=L.municipal.block
 function municipal(site){
   const {k,m,T,box,plane,group,rod,sphere,hi,mid,around,edge,line,rows,column,band,cornice,flag,arch,panel,form,aperture,lathe,figure}=site
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const upgrade=window.MunicipalVaults?.build&&window.MunicipalArcade?.build?window.MunicipalVaults:null
   const floorY=17.62
   const perimeter=[3,7,2,5,2,7,3,5,2,2,10,2,2,5]
   for(let i=0;i<munEdge.length;i++){
     const p=munEdge[i],q=munEdge[(i+1)%munEdge.length]
     const count=perimeter[i]
     stage(function municipalBays(){edge(...p,...q,L=>{
       rows(0,19.92,0,L,68.95,count*2,17)
       rows(0,89.16,0,L,12.61,count*2,3)
       plane(0,18.75,0,L,2.48,cream)
       plane(0,103.66,0,L,4.42,stone)
       if(mid){
         for(let j=0;j<=count;j++){
           const x=(L-.31)*(j/count-.5)
           box(x,54.01,.051,.351,68.31,.153,cream)
           box(x,95.37,.196,.78,11.49,.737,pale)
           if(hi){
             box(x,100.92,.281,1.32,.64,.986,stone)
             box(x,89.76,.331,1.38,.65,1.08,stone)
           }
         }
         band(L,19.55,.148,.793)
         band(L,88.85,.146,.93)
         if(hi)cornice(L,101.92,1.33)
         else box(0,101.96,.293,L,.81,.97,cream)
         if(hi)for(let j=0;j<count;j++){
           const x=(j+.5-count/2)*L/count
           box(x,104.41,.061,L/count*.73,1.34,.138,slate)
           for(const s of S)box(x+L/count*s*.245,104.41,.123,.083,1.41,.182,stone)
         }
       }
       if(upgrade||i===10||i===3)return
       if(i===2||i===4)return void plane(0,8.89,0,L,17.86,stone)
       rows(0,.11,-.013,L,17.69,count,3)
       if(mid){
         for(let j=0;j<=count;j++)column((L-1.54)*(j/count-.5),.075,.238,16.44,.764,hi&&i>=7)
         if(hi)box(0,.456,.106,L,.87,.92,m.ashlar)
         box(0,17.11,.232,L,1.32,1.06,m.chalk)
       }
     })})
   }
   stage(function upperParapet(){
     const shape=new T.Shape(munEdge.map(([x,z])=>new T.Vector2(x,-z)))
     k.add(new T.ShapeGeometry(shape).rotateX(-A).translate(0,105.85,0),slate)
   })
   if(upgrade)stage(function municipalCourt(){upgrade.build(site,munEdge,stage)})
   else{
   // Longitudinal vaults. The center passage at the end of Chambers Street
   // has a 35 ft clear span and a crown at approximately 50 ft.
   const walls=[[-12.31,-11.63],[-7.61,-5.39],[5.39,7.61],[11.63,12.31]]
   for(const [a,b] of walls)box(7.65,8.85,(a+b)*.5,38.61,17.88,b-a,m.ashlar)
   for(const s of S){
     box(10.16,8.89,s*18.27,33.46,17.9,12.07,m.ashlar)
     box(-9.14,17.026,s*18.264,5.557,1.488,12.18,m.chalk)
     box(-8.6,8.87,s*24.13,4.55,17.88,.376,m.ashlar)
     if(hi){
       for(let p=0;p<4;p++){
         box(-11.29,16.68+p*.33,s*18.264,1.11-p*.122,.2,12.18,p%2?stone:cream)
       }
       for(let p=1;p<=4;p++)box(-9.12,16.54,s*(12.22+2.74*p),3.88,.22,.262,stone)
     }
     group(-6.61,0,s*18.27,-A,()=>{
       rows(0,.1,.02,12.03,16.49,3,3)
       if(hi)group(0,0,.102,0,()=>aperture(0,.08,2.82,6.36,true,true))
     })
     if(mid)for(const z of [13.22,18.21,23.44])column(-10.71,0,z*s,16.61,.817,true)
   }
   box(7.41,-.161,0,39.15,.417,24.39,m.paving)
   group(-11.61,0,0,-A,()=>{
     box(0,16.79,-18.99,24.48,2.03,38.35,m.chalk)
     if(mid){
       band(24.53,17.87,.103,.826)
       // Broad rusticated band and paired oxidised globe lanterns.
       for(let t of S)for(let i=0;i<4;i++){
          box(t*(.98+1.993*i),16.629,.221,1.976,1.156,.143,i%2?stone:cream)
          box(t*(.98+1.993*i),16.702,.302,1.804,.888,.037,pale)
       }
       for(const t of S){
         const u=t*6.47
         box(u,7.678,.057,1.988,15.38,.684,m.chalk)
         if(hi){
            for(let j=1;j<10;j++)box(u,1.122+j*1.308,.396,1.983,.019,.047,stone)
            box(u,.518,.143,2.225,1.046,.988,m.stone)
            for(let j=0;j<3;j++)box(u,.992+.173*j,.184,2.39-j*.107,.172,1.117-j*.113,stone)
            for(let j=0;j<4;j++)box(u,14.455+j*.297,.221,2.117+j*.189,.306,.898+j*.17,j===1?stone:cream)
            for(let j=-2;j<=2;j++){
              const x=u+.439*j
              box(x,14.631,.764,.296,.711,.253,pale,0,0,j*.062)
              rod(x,14.849,.779,x,14.849,.966,.177,stone,8)
            }
            box(u,5.961,.456,.426,.817,.146,verdigris)
            rod(u,5.917,.446,u,5.698,1.043,.083,copper,7)
            rod(u,5.612,1.041,u,5.279,1.041,.144,verdigris,7)
            sphere(u,5.151,1.041,.323,.377,.324,m.glow)
            lathe(u,1.041,[[5.367,.278],[5.497,.247],[5.622,.084]],verdigris,8)
         }
         box(t*9.62,12.99,.214,4.15,4.28,.523,m.chalk)
         if(hi){
           rod(9.62*t,13,.52,9.62*t,13,.63,1.418,stone,20)
           rod(9.62*t,13,.64,9.62*t,13,.738,1.138,pale,20)
           for(let q=0;q<7;q++){
             const a=pi*(q+1)/8
             box(9.62*t+1.628*cos(a),12.86+1.58*sin(a),.57,.265,.387,.235,stone,0,0,a)
           }
         }
       }
     }
     if(hi){
       // Red brick at the portals and stone bands across the main passage.
       const brick=m.brick??=new T.MeshStandardMaterial({roughness:.853,map:k.tex(256,256,c=>{
          const r=k.rng(1913)
          c.fillStyle='#766354';c.fillRect(0,0,256,256)
          for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
             const x=j*32+i%2*16,y=i*16,q=Math.round(26*r())
             c.fillStyle='rgb('+(122+q)+','+(75+q)+','+(58+q)+')'
             c.fillRect(x+.55,y+.41,31.22,15.15)
             c.fillStyle='#e2d0b23c';c.fillRect(x+1.5,y+1,29,.97)
          }
       })})
       brick.map.wrapS=brick.map.wrapT=T.RepeatWrapping
       brick.map.repeat.setScalar(.593)
       plane(0,.061,-19.233,10.736,38.623,brick,0,-A)
       for(let t of S){
          box(t*4.823,.067,-19.234,.447,.009,38.564,cream)
          box(t*4.327,.068,-19.234,.062,.009,38.566,sand)
       }
       for(let j=0;j<6;j++){
          const v=-3.078-6.31*j
          box(0,.066,v,2.513,.008,2.573,slate)
          box(0,.073,v,2.118,.008,2.144,pale)
          box(0,.079,v,1.448,.007,1.461,sand)
          box(0,.086,v,1.001,.008,1.012,0x9b6652,pi*.25)
       }
     }
     vault(0,5.39,9.91)
     for(const t of S)vault(t*9.62,2.01,8.17)
     function vault(x,r,y){
       const n=hi?24:mid?12:8
       const curve=a=>[x+r*cos(a),y+r*sin(a)]
       for(let j=0;j<n;j++){
         const a=curve(pi*j/n),b=curve(pi*(j+1)/n)
         line(...a,...b,-19.24,.145,m.chalk,38.59)
         const contour=[a,b,[b[0],15.84],[a[0],15.84]]
         form(contour,.022,cream)
         group(x,0,-38.48,pi,()=>form(contour.map(([u,v])=>[u-x,v]),.023,stone))
       }
       if(mid){
         arch(x,y,.081,r+.176,r+.172,.433,stone,.462)
         if(hi){
           arch(x,y,.142,r+.512,r+.521,.198,pale,.462)
           for(let q=0;q<7;q++)arch(x,y,-q*6.24-.91,r-.181,r-.18,.37,cream,.52,14)
           if(x===0){
              // Coffers on the faceted vault soffit. Individual returns
              // follow tangents to the arch rather than a flat ceiling.
              for(let j=0;j<12;j++){
                 const a=(j+.5)*pi/12,U=cos(a),V=sin(a)
                 const C=(d,v,w,h,s,m)=>box(x+U*d,y+V*d,v,w,h,s,m,0,0,a)
                 for(let i=0;i<12;i++){
                    const v=-2.47-i*3.12
                    C(r-.139,v,.115,1.303,2.991,0xa2957d)
                    C(r-.208,v,.07,1.13,2.712,cream)
                    C(r-.245,v,.058,.921,2.417,stone)
                 }
              }
           }
           for(const s of S){
             box(x+r*s,y-.22,-19.07,.681,.58,38.1,stone)
             for(let q=0;q<5;q++)box(x+r*.878*s,y+.83,-4.14-7.44*q,.219,.123,2.46,m.glow)
           }
           box(x,y+r+.31,.167,.726,.793,.508,pale)
           for(let t of S){
             box(x+t*(r-.071),.318,-19.19,.177,.526,38.227,m.stone)
             box(x+t*(r-.066),.623,-19.19,.212,.125,38.214,stone)
             for(let j=0;j<6;j++){
               const v=-j*6.24-.91,u=x+t*(r-.025)
               box(u,y*.468,v,.241,y*.911,.541,m.ashlar)
               box(u,y-.616,v,.364,.452,.734,stone)
               box(u,y-.914,v,.326,.121,.721,pale)
               if(j%2!==0){
                 box(u,3.725,v,.291,1.353,.44,iron)
                 box(u-t*.143,3.727,v,.21,1.164,.344,m.glow)
                 for(let m of S)box(u-t*.14,3.728+m*.462,v,.339,.082,.429,iron)
               }
             }
           }
         }
       }
     }
   })
   }
   // Four satellite cupolas ring a two-stage classical peristyle.
   stage(function civicFame(){
   group(5.26,0,0,0,()=>{
     box(0,115.91,0,26.87,20.21,29.44,m.chalk)
     around(0,0,27.08,29.7,L=>{
       rows(0,106.15,0,L,17.86,8,4)
       if(mid){
         for(let j=-2;j<=2;j++)box(j*L*.23,115.22,.13,.69,18.09,.39,cream)
         band(L,124.34,.133,.75)
       }
     })
     for(const a of S)for(const b of S)group(a*11.48,0,b*12.44,0,()=>{
       lathe(0,0,[[124.01,3.19],[126.73,3.29],[127.21,2.34],[134.36,2.29],[135.16,3.02],[136.05,2.44],[140.18,.49],[140.49,.1]],cream)
       if(mid)for(let j=0;j<8;j++)group(0,0,0,2*pi*j/8,()=>{
         box(0,130.65,2.253,1.126,5.82,.203,slate)
         box(.811,130.67,2.321,.31,6.96,.364,pale)
       })
       rod(0,139.98,0,0,141.65,0,.193,m.gold,5)
     })
     lathe(0,0,[[125.69,11.88],[128.15,11.73],[130.22,9.64],[142.61,9.64],[143.65,11.38],[145.04,10.89],[146.55,8.01],[148.11,7.66],[157.84,7.66],[159.16,9.27],[160.26,8.81],[162.09,7.26],[164.87,4.83],[165.14,4.83],[166.11,2.36],[167.36,1.22]],cream)
     if(mid)for(let j=0;j<16;j++)group(0,0,0,pi*j/8,()=>{
       box(0,136.4,9.644,2.33,11.61,.131,slate)
       box(0,152.88,7.691,1.822,9.07,.124,0x494848)
       for(const [base,r,h] of [[129.33,10.81,13.69],[147.41,8.62,10.89]]){
         const a=pi/16
         rod(r*sin(a),base,r*cos(a),r*sin(a),base+h,r*cos(a),.51,pale,hi?9:5)
         if(hi)box(r*sin(a),base+h-.17,r*cos(a),1.39,.591,1.42,stone)
       }
     })
     if(mid)sphere(0,167.77,0,1.267,1.269,1.267,m.gold)
     figure(0,168.64,0,7.56,true)
   })
   for(const s of S)flag(-18,105.8,s*49,12.41,s===1?0:2)
   })
 }

 // The radius and center of the plaza follow the NYC interior-sidewalk arcs.
 const benchAngles=[8,25,89,107,-64,-81,-134,-151].map(d=>d*pi/180)
 L.civicPark.block=(x,z)=>{
   if(Math.max(Math.abs(x),Math.abs(z))<4.67)return true
   if(Math.hypot(Math.abs(x)-4.46,z)<2.56||Math.hypot(x,Math.abs(z)-4.46)<2.56)return true
   return benchAngles.some(a=>Math.abs(x*cos(a)-z*sin(a))<1.48&&Math.abs(z*cos(a)+x*sin(a)-12.98)<.51)
 }
 L.civicPark.walk=(x,z)=>x*x+z*z<193.2 ? .084:null
 // A single water surface for the Mould fountain, the memorial fountain
 // and Collect Pond. Local reflection bands change with view direction and
 // small capillary waves travel in two directions. No reflection pass.
 L.civicPark.pool=k=>{
   if(k.shared.civicPool)return k.shared.civicPool
   const T=k.T
   const surface=new T.MeshStandardMaterial({color:0x395a54,metalness:.27,roughness:.234})
   surface.name='Civic Center · ruffled basins'
   surface.customProgramCacheKey=()=>'CivicPool1'
   surface.onBeforeCompile=s=>{
     s.uniforms.pondTime=k.time||{value:0}
     s.vertexShader='varying vec3 basinP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n basinP=(modelMatrix*vec4(transformed,1.)).xyz;')
     s.fragmentShader='uniform float pondTime; varying vec3 basinP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=basinP.xz;
       float t=pondTime;
       vec2 slope=vec2(.024,.061)*cos(dot(p,vec2(2.84,6.75))+2.18*t)
                  +vec2(.035,-.027)*sin(dot(p,vec2(12.36,-8.41))-2.54*t)
                  +vec2(.026,.014)*cos(dot(p,vec2(25.5,15.5))+4.18*t);
       vec3 ray=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
       vec3 R=reflect(ray,normalize(vec3(slope.x,1.,slope.y)));
       float edge=pow(1.-clamp(R.y,0.,1.),3.);
       float u=atan(R.x+.001,R.z);
       float cut=.41+.162*cos(7.*u)+.131*sin(13.*u)+.103*floor(cos(21.*u));
       float skyline=smoothstep(cut-.04,cut+.043,R.y);
       vec3 sky=mix(vec3(.152,.159,.138),vec3(.438,.61,.765),skyline);
       sky*=.84+.16*step(.099,fract(u*25.));
       float glint=pow(max(0.,dot(R,normalize(vec3(-.398,1.18,.84)))),113.);
       outgoingLight=.68*outgoingLight+sky*(.14+.519*edge)+glint*.854;
       #include <opaque_fragment>`)
   }
   return k.shared.civicPool=surface
 }
 // Mould's fountain has a mix of polished rose granite, darker panels
 // and weathered bronze. A single noise tile supplies all their length
 // scales, together with the irregular breakup of the falling sheets.
 function mouldFinishes(k){
   if(k.shared.mouldFinishes)return k.shared.mouldFinishes
   const T=k.T,rng=k.rng(1871)
   const field=new Uint8Array(128*128*4)
   for(let i=0;i<field.length;i++)field[i]=rng()*256
   const noise=new T.DataTexture(field,128,128,T.RGBAFormat)
   noise.wrapS=noise.wrapT=T.RepeatWrapping
   noise.minFilter=T.LinearMipmapLinearFilter
   noise.magFilter=T.LinearFilter
   noise.generateMipmaps=true;noise.needsUpdate=true
   const inverse=k.frame?.().clone().invert()||new T.Matrix4()
   function bind(s){
     s.uniforms.mouldBasis={value:inverse}
     s.uniforms.mouldMap={value:noise}
     s.uniforms.mouldT=k.time||{value:0}
     s.vertexShader='uniform mat4 mouldBasis;varying vec3 mouldP;varying vec2 mouldUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       mouldP=(mouldBasis*vec4(position,1.)).xyz;
       mouldUv=uv;
     `)
     s.fragmentShader=`
       varying vec3 mouldP;
       varying vec2 mouldUv;
       uniform sampler2D mouldMap;
       uniform float mouldT;
       vec4 flecks(vec2 st){return texture2D(mouldMap,st/128.);}
     `+s.fragmentShader
   }
   const rock=new T.MeshStandardMaterial({roughness:.71})
   rock.name='Mould Fountain · rose granite'
   rock.customProgramCacheKey=()=>'Mould granite'
   rock.onBeforeCompile=s=>{
     bind(s)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec3 fp=mouldP,fn=normalize(cross(dFdx(fp),dFdy(fp)));
       vec2 st=abs(fn.y)>.731?fp.xz:vec2(abs(fn.x)>abs(fn.z)?fp.z:fp.x,fp.y);
       vec4 vein=flecks(st*vec2(3.85,2.47)),drip=flecks(st*vec2(13.3,.77));
       vec4 grain=flecks(st*53.8),dust=flecks(st*174.);
       vec2 corner=abs(fp.xz);
       float u=min(corner.x,corner.y),v=max(corner.x,corner.y);
       float pool=length(vec2(u,v-4.69));
       float course=abs(fp.y-.953);
       float border=1.-smoothstep(.032,.235,course);
       float cap=1.-smoothstep(.032,.213,abs(fp.y-1.464));
       float pylon=smoothstep(3.704,3.854,u);
       float wet=1.-smoothstep(.085,.271,fp.y+.073*(vein.y-.5));
       float shell=step(4.93,v)*step(pool,2.661);
       float coping=shell*(1.-smoothstep(.29,.36,fp.y));
       float seam=1.-smoothstep(.011,.034,abs(fract((u-.675)/1.064+.5)-.5)*1.064);
       float rot=smoothstep(.566,.852,.633*drip.r+.289*vein.g+.078*grain.x);
       float stain=max(rot,.91*seam)*(1.-cap)*(1.-pylon)*(1.-shell);
       stain=max(stain,smoothstep(2.43,2.54,pool)*shell*.24);
       vec3 tint=mix(vec3(.238,.19,.17),vec3(.375,.334,.326),vein.y);
       tint=mix(tint,vec3(.312,.221,.199),pylon*.69);
       tint=mix(tint,vec3(.212,.206,.213),(.41*cap+.33*border+.42*coping)*(1.-pylon));
       float speck=.66+.422*grain.r+.246*dust.z;
       float shade=1.-.412*wet-.334*stain-.126*(1.-smoothstep(.0,.032,abs(fp.y-1.335)));
       if(abs(fp.y-.084)<.001){
         // Flagstone courses, narrow raked joints and overspray at the lip.
         vec2 flag=fp.xz/vec2(1.365,.758)+.0016*(grain.xy-.5);
         vec2 aa=min(vec2(.091),fwidth(flag));
         vec2 gap=.5-abs(fract(flag)-.5);
         vec2 bond=1.-smoothstep(vec2(.0013),vec2(.0041,.0067)+.68*aa,gap);
         vec4 slab=textureLod(mouldMap,(floor(flag)+.5)/128.,0.);
         wet=1.-smoothstep(2.55,2.93,pool+.211*(vein.x-.5));
         wet=max(wet,1.-smoothstep(4.727,5.147,v+.139*(vein.x-.5)));
         tint=mix(vec3(.177,.175,.164),vec3(.276,.268,.251),.26*vein.y+.74*slab.r);
         speck=.79+.244*grain.y+.184*dust.x;
         shade=1.-.323*max(bond.x,bond.y)-.353*wet;
         stain=rot*.227;
       }
       diffuseColor.rgb*=tint*speck*shade;
       diffuseColor.rgb+=vec3(.114,.093,.087)*smoothstep(.69,.944,grain.y)*shade;
     `).replace('#include <normal_fragment_maps>',`
       normal=normalize(normal+mat3(viewMatrix)*(.153*(dust.xyz-.5)+.082*(grain.xyz-.5)));
     `).replace('#include <roughnessmap_fragment>','float roughnessFactor=.628+.116*grain.z-.254*wet-.181*stain;')
   }
   const bronze=new T.MeshStandardMaterial({color:0x50473b,roughness:.393,metalness:.45})
   bronze.customProgramCacheKey=()=>'Mould bronze'
   bronze.onBeforeCompile=s=>{
     bind(s)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec2 st=vec2(.712*mouldP.x+.928*mouldP.z,mouldP.y+.143*mouldP.x);
       vec4 pool=flecks(st*vec2(8.,2.75)),dew=flecks(st*74.);
       float vert=smoothstep(.573,.82,pool.g*.725+dew.x*.275);
       float spot=smoothstep(.641,.94,dew.y)*smoothstep(.4,.82,pool.z);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.092,.079),vert*.74);
       diffuseColor.rgb*=.671+.478*pool.w+.256*dew.g;
       diffuseColor.rgb+=vec3(.122,.088,.045)*spot;
     `).replace('#include <normal_fragment_maps>',`
       normal=normalize(normal+mat3(viewMatrix)*(dew.xyz-.5)*.123);
     `)
   }
   // Use the same surface lighting as the other civic basins, with local
   // concentric wavefronts centred on each spout and the falling curtains.
   const source=L.civicPark.pool(k),water=source.clone()
   water.customProgramCacheKey=()=>'Mould basin'
   water.onBeforeCompile=s=>{
     source.onBeforeCompile(s)
     bind(s)
     s.fragmentShader=s.fragmentShader.replace('vec3 ray=inverseTransformDirection',`
       vec2 a=abs(mouldP.xz),axis=vec2(min(a.x,a.y),max(a.x,a.y));
       float d=length(axis-vec2(0.,5.763));
       float r=length(axis);
       float fall=step(1.,mouldP.y);
       float w=mix(d,abs(r-1.681),fall);
       float l=length(axis-vec2(3.44));
       float ring=exp(-1.56*w);
       float splash=max(exp(-19.*w),fall*exp(-5.5*l));
       float ripple=sin(38.4*w-7.9*t+1.64*slope.x)*ring;
       float grit=flecks(p*37.26+vec2(t*2.33,-3.88*t)).r;
       slope+=.114*ripple*vec2(.563,1.)+splash*(grit-.5)*.39;
       vec3 ray=inverseTransformDirection`).replace('#include <opaque_fragment>',`
       vec3 foam=vec3(.735,.828,.915);
       outgoingLight+=foam*(.21*pow(max(ripple,0.),4.)+.529*splash*grit);
       #include <opaque_fragment>
     `)
   }
   // The moving curtain is one batch. Its vertex grid carries the path
   // and width, with UV offsets selecting a style and a repeatable phase.
   const spray=new T.MeshStandardMaterial({color:0xd3e4eb,emissive:0x617985,emissiveIntensity:.29,
     roughness:.244,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false})
   spray.name='Mould Fountain · cascade'
   spray.customProgramCacheKey=()=>'Mould falling water'
   spray.onBeforeCompile=s=>{
     bind(s)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec2 band=floor(mouldUv*.5+.0001),uv=mouldUv-2.*band;
       float u=uv.x,v=uv.y;
       bool rain=band.x>1.5;
       bool crown=band.x>2.5;
       float seed=band.y*15.731;
       float t=mouldT;
       float clock=v*15.6-t*13.7+seed;
       vec2 q=vec2((rain?128.:13.)*u+seed,clock);
       vec4 body=flecks(q*vec2(1.,.371));
       vec4 mist=flecks(q*vec2(2.,1.723));
       vec4 droplets=flecks(q*vec2(3.,4.4));
       float twinkle=smoothstep(.612,.92,.58*mist.g+.42*droplets.r);
       float value=.41*body.g+.32*mist.b+.27*droplets.a;
       float opacityWater;
       if(crown){
         opacityWater=(1.-smoothstep(.09,.89,v+.51*(body.z-.5)))*
                       smoothstep(.238,.803,value);
       }else if(rain){
         float rib=.245+.691*smoothstep(.321,.774,value);
         float sheet=.193+.699*smoothstep(.376,.695,body.x*.717+mist.x*.283);
         opacityWater=(rib*sheet+.113*twinkle)*(1.-.54*v);
       }else{
         float edge=abs(u-.5)*2.;
         float core=mix(.8,.275,smoothstep(.011,.54,v));
         float bodyWave=edge+(.5-value)*smoothstep(.02,.257,v);
         float center=1.-smoothstep(.037,core+.16,bodyWave);
         float plume=smoothstep(.025,.46,v)*(1.-smoothstep(.21,.82,edge));
         opacityWater=center*(.654+.266*body.r)+plume*1.33*smoothstep(.451,.799,value);
         opacityWater+=.833*twinkle*plume;
       }
       diffuseColor.a*=clamp(opacityWater,0.,.91);
       diffuseColor.rgb*=.704+.459*mist.y+.683*twinkle;
     `).replace('#include <normal_fragment_maps>',`
       normal=normalize(normal+.538*(mist.xyz-.5)+.386*(droplets.xyz-.5));
     `)
   }
   const glass=new T.MeshStandardMaterial({color:0x79919b,roughness:.225,metalness:.423,
     emissive:0xf4b268,emissiveIntensity:.024})
   glass.customProgramCacheKey=()=>'Mould lantern glass'
   glass.onBeforeCompile=s=>{
     bind(s)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       // Each face of the glazed hexagon reflects a different patch of
       // foliage or sky. Softly seen brass gas nozzles stand behind it.
       vec2 panel=vec2(fract(mouldUv.x*6.),mouldUv.y);
       vec2 edge=min(panel,1.-panel);
       float bevel=1.-smoothstep(.014,.066,min(edge.x,edge.y));
       float pane=floor(mouldUv.x*6.);
       vec4 trees=flecks(vec2(pane*14.+panel.x*1.781,panel.y*2.681));
       float green=smoothstep(.212,.623,trees.x*.617+panel.y*.49);
       float flame=1.-smoothstep(.01,.333,length((panel-vec2(.5,.27))*vec2(1.,2.)));
       float wick=step(abs(panel.x-.5),.06)*step(panel.y,.246);
       diffuseColor.rgb*=.298+.573*green+.263*trees.w+.322*bevel;
       diffuseColor.rgb*=1.-.737*wick;
       diffuseColor.rgb+=vec3(.213,.122,.031)*flame;
     `).replace('#include <emissivemap_fragment>',`
       totalEmissiveRadiance*=vec3(.126+.018*green+5.64*flame);
       totalEmissiveRadiance+=vec3(.912,.432,.076)*flame;
     `)
   }
   k.night?.tint(glass,'lantern',.723)
   return k.shared.mouldFinishes={rock,bronze,water,spray,glass}
 }
 function fountain({k,T,m,box,plane,group,rod,sphere,lathe,arch,mid,hi},b){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const dark=0x333c39,base=0x69615d
   const finish=mid?mouldFinishes(k):null
   const water=finish?.water||L.civicPark.pool(k)
   const rose=finish?.rock||m.stone,alloy=finish?.bronze||dark
   const disc=(y,r,c,n=48)=>{
     const g=new T.CircleGeometry(r,n).rotateX(-A).translate(0,y,0)
     const uv=g.attributes.uv,p=g.attributes.position
     for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getZ(i))
     k.add(g,c)
   }
   disc(.084,13.97,finish?.rock||m.paving,mid?72:24)
   if(mid){
     for(const r of [8.022,8.28,11.41,13.81]){
       k.add(new T.RingGeometry(r-.051,r+.055,84).rotateX(-A).translate(0,.092,0),r===8.28?granite:slate)
     }
   }
   box(0,.441,0,8.94,.87,8.94,rose)
   plane(0,1.198,0,8.52,8.52,water,0,-A)
   for(let i=0;i<4;i++)stage(function basinSide(){group(0,0,0,i*A,()=>{
     box(0,.766,4.418,9.19,1.361,.59,rose)
     box(0,1.459,4.415,9.39,.163,.81,rose)
     if(mid){
       // Beaded coping and recessed grey courses between six accent panels.
       box(0,1.537,4.417,8.18,.043,.746,rose)
       box(0,1.357,4.75,8.61,.044,.092,base)
       box(0,.658,4.751,8.62,.081,.117,rose)
       box(0,.289,4.737,8.62,.238,.149,rose)
       box(0,.452,4.751,8.62,.081,.078,rose)
       box(0,.143,4.774,8.62,.126,.181,base)
       for(const t of S)for(let n=0;n<3;n++){
         const x=t*(1.184+n*1.063)
         box(x,1.028,4.736,1.037,.487,.1,base)
         box(x,1.028,4.792,.982,.399,.026,rose)
         if(hi){
           box(x,1.211,4.805,.947,.028,.03,slate)
           box(x,.846,4.808,.947,.026,.034,granite)
           for(const e of S)box(x+e*.461,1.028,4.803,.028,.345,.022,e===t?base:granite)
         }
       }
       group(0,0,4.69,0,()=>{
         const basin=new T.CylinderGeometry(2.51,2.51,.348,32,1,false,-A,pi)
         k.add(basin.translate(0,.231,0),rose)
         k.add(new T.CircleGeometry(2.361,32,pi,pi).rotateX(-A).translate(0,.429,0),water)
         const rim=[[.081,2.62],[.151,2.59],[.245,2.44],[.336,2.44],[.397,2.54],[.501,2.53],[.609,2.458],[.616,2.34],[.535,2.299],[.361,2.3]]
         k.add(new T.LatheGeometry(rim.map(([y,r])=>new T.Vector2(r,y)),hi?56:18,-A,pi),rose)
         rod(0,1.177,.001,0,1.177,.214,.548,rose,24)
         rod(0,1.177,.21,0,1.177,.286,.364,alloy,24)
         if(hi){
           arch(0,1.127,.163,.547,.538,.129,rose,.314,19)
           arch(0,1.137,.256,.482,.461,.042,base,.112,19)
           for(const [r,t,z,c] of [[.412,.041,.275,rose],[.361,.027,.301,alloy],[.201,.024,.304,alloy],[.114,.017,.357,alloy]]){
             k.add(new T.TorusGeometry(r,t,5,28).translate(0,1.177,z),c)
           }
           const leaf=new T.OctahedronGeometry(),matrix=new T.Matrix4(),scale=new T.Matrix4().makeScale(.067,.084,.051)
           for(let j=0;j<12;j++){
             const a=j*pi/6
             matrix.makeRotationZ(a-A).multiply(scale).setPosition(.268*cos(a),1.177+.268*sin(a),.287)
             k.add(leaf,alloy,matrix)
           }
           sphere(0,1.177,.315,.179,.166,.085,alloy)
           rod(0,1.157,.314,0,1.157,.496,.071,alloy,12)
           rod(0,1.157,.492,0,1.157,.505,.054,coal,12)
           // Radial coping joints, rough enough to catch a dark wet line.
           for(let j=-2;j<=2;j++)group(0,0,0,j*.52+.213,()=>{
             box(0,.616,2.398,.013,.004,.117,base)
             box(0,.455,2.539,.014,.067,.009,base,0,.101)
           })
         }
       })
     }
     group(4.31,0,4.31,0,()=>{
       box(0,.236,0,1.072,.323,1.072,rose)
       box(0,.421,0,1.016,.103,1.016,rose)
       box(0,.706,0,.896,.471,.896,rose)
       box(0,1.061,0,.807,.264,.807,rose)
       box(0,1.354,0,.924,.366,.924,rose)
       box(0,1.572,0,.981,.122,.981,rose)
       box(0,1.676,0,.857,.099,.857,rose)
       if(hi){
         const g=new T.CylinderGeometry(.468,.655,.475,4).rotateY(pi/4).translate(0,.891,0)
         k.add(g,rose)
         box(0,1.151,0,.813,.074,.813,base)
         box(0,.516,0,.939,.128,.939,rose)
       }
       stage(lamp)
     })
   })})
   // The two cast umbrellas and the stepped foot are visible through
   // the water. Give their lips a polished bead and a darker underside.
   stage(function umbrella(){
     lathe(0,0,[[1.131,1.02],[1.314,1.02],[1.431,.817],[1.478,.816],[1.514,.729],
         [1.69,.611],[1.911,.418],[2.111,.494],[2.262,.66],[2.5,1.09],[2.656,1.364],
         [2.707,1.415],[2.783,1.428],[2.814,1.33],[2.849,.449],[2.977,.39],[3.055,.334],
         [3.349,.33],[3.645,.549],[3.797,.787],[3.853,.818],[3.916,.788],[4.131,.359],
         [4.191,.266],[4.249,.266],[4.261,.329],[4.298,.324],[4.378,.217],[4.449,.182],
         [4.663,.082],[4.852,.168],[4.897,.169],[4.951,.01]],alloy,hi?44:mid?22:9)
     if(mid){
       for(const [y,r] of [[1.45,.84],[2.687,1.401],[2.801,1.412],[3.883,.811],[4.29,.329]])rod(0,y,0,0,y+.031,0,r,alloy,24)
       lathe(0,0,[[4.861,.058],[4.98,.066],[4.989,.137],[5.041,.127],[5.105,.034],[5.381,.007]],m.gold,14)
       sphere(0,5.115,0,.136,.111,.136,m.gold)
       if(hi){
         for(let a=0;a<2*pi-.01;a+=pi/7){
           rod(.289*cos(a),4.173,.289*sin(a),.752*cos(a),3.941,.752*sin(a),.018,alloy,3)
         }
         for(const e of S){
           rod(e*.089,5.119,0,e*.295,5.172,0,.019,m.gold,4)
           rod(e*.295,5.172,0,e*.221,5.091,0,.019,m.gold,4)
           rod(e*.221,5.091,0,e*.184,5.134,0,.013,m.gold,4)
         }
       }
       stage(cascades)
     }
   })
   function cascades(){
     const p=[],uv=[],indices=[],full=hi&&!k.eco
     let seed=0
     function sheet(style,across,down,at){
       for(let j=0;j<=down;j++)for(let i=0;i<=across;i++){
         const u=i/across,v=j/down
         const index=p.length/3,a=index-across-1
         p.push(...at(u,v))
         uv.push(style*2+u,seed*2+v)
         if(j&&i)indices.push(a-1,a,index,index,index-1,a-1)
       }
       seed++
     }
     function radial(a,r,y){return [r*cos(a),y,r*sin(a)]}
     for(const [y,H,r,dr] of [[2.8,1.193,1.399,.297],[3.892,2.811,.792,.294]]){
       sheet(2,full?56:22,full?6:3,(u,v)=>{
         const a=u*pi*2
         const lip=r+.021*cos(a*13)+v*dr*(1+.073*sin(a*31))
         return radial(a,lip,y-(y-H)*v*v)
       })
     }
     for(let i=0;i<4;i++){
       const a=i*A+pi/4,b=i*A
       // Crossed ribbons, feathered and broken into strands in the
       // fragment shader. Their widths increase along ballistic arcs.
       for(let j=0;j<2;j++){
         sheet(0,full?3:1,full?22:13,(u,v)=>{
           const w=(2*u-1)*(.066+.406*v)
           const r=1.481+3.38*v,dy=8.63*(1-2*v),n=Math.hypot(3.38,dy)
           const h=1.189+8.63*v*(1-v)
           const t=j?0:w,d=j?w*dy/n:0
           return [cos(a)*(r+d)-sin(a)*t,h-(j?w*3.38/n:0),sin(a)*(r+d)+cos(a)*t]
         })
         sheet(1,2,full?11:7,(u,v)=>{
           const w=(u-.5)*(.146+.103*v)
           const q=5.193+.57*v+(j?w*v:0),x=j?0:w
           return [cos(b)*q-sin(b)*x,1.155-.736*v*v+(j?w*(1-v):0),sin(b)*q+cos(b)*x]
         })
       }
       if(full)for(const [theta,d,h,r] of [[a,4.851,1.191,.427],[b,5.761,.421,.223]]){
         sheet(3,18,2,(u,v)=>{
           const spread=.034+r*v
           return [cos(theta)*d+spread*cos(u*pi*2),h+.83*r*v*(1.69-.8*v),
                   sin(theta)*d+spread*sin(u*pi*2)]
         })
       }
     }
     const geometry=new T.BufferGeometry()
     geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
     geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     geometry.setIndex(indices)
     k.add(geometry,finish.spray)
   }
   function lamp(){
     if(!mid){box(0,2.81,0,.182,2.46,.182,dark);box(0,4.11,0,.652,.56,.652,dark);return}
     lathe(0,0,[[1.711,.324],[1.811,.332],[1.848,.242],[1.989,.231],[2.032,.286],
       [2.097,.261],[2.196,.172],[2.357,.122],[2.792,.091],[2.862,.137],[2.943,.204],
       [3.015,.137],[3.179,.11],[3.246,.089],[3.587,.112],[3.637,.166]],alloy,hi?14:8)
     if(hi)for(let i=0;i<10;i++){
       const a=i*pi/5
       rod(.238*cos(a),2.09,.238*sin(a),.119*cos(a),2.361,.119*sin(a),.026,alloy,3)
     }
     sphere(0,3.129,0,.131,.098,.131,m.gold)
     for(let i=0;i<5;i++)group(0,0,0,i*A,()=>{
       const x=i===4?0:.522,y=i===4?3.641:3.142
       if(i<4){
         rod(.051,2.837,0,.261,2.931,0,.042,alloy,5)
         rod(.261,2.931,0,.387,3.076,0,.042,alloy,5)
         rod(.382,3.076,0,x,3.063,0,.044,alloy,5)
         rod(.072,3.104,0,x,3.094,0,.03,m.gold,4)
       }
       lathe(x,0,[[y-.135,.059],[y-.061,.071],[y-.029,.169],[y,.192],[y+.038,.184]],alloy,6)
       lathe(x,0,[[y+.024,.171],[y+.51,.22]],finish.glass,6)
       lathe(x,0,[[y+.49,.241],[y+.532,.261],[y+.59,.241],[y+.776,.041]],alloy,6)
       if(hi){
         for(let p=0;p<6;p++){
           const a=p*pi/3
           rod(x+.179*sin(a),y+.024,.179*cos(a),x+.228*sin(a),y+.509,.228*cos(a),.015,alloy,3)
           rod(x+.235*sin(a),y+.592,.235*cos(a),x+.047*sin(a),y+.773,.047*cos(a),.009,slate,3)
         }
         lathe(x,0,[[y+.748,.037],[y+.78,.049],[y+.83,.023],[y+.863,.056],[y+.908,.043],[y+.994,.006]],m.gold,6)
       }
     })
   }
   if(hi)for(const a of benchAngles)stage(function fountainBench(){group(0,0,0,a,()=>{
     for(const t of S){
       box(t,.337,12.971,.072,.54,.53,iron)
       box(t,.857,12.826,.079,.91,.074,iron,0,.125)
       box(t,.769,12.901,.085,.069,.653,iron)
     }
     for(let j=0;j<5;j++){
       box(0,.592,12.704+j*.109,2.61,.072,.093,j%2?wood:0x764433)
       box(0,.742+j*.112,13.205+j*.017,2.61,.088,.064,wood)
     }
     const green=window.Downtown?.gardenAssets(k)
     if(green){
       plane(0,.101,12.933,3.863,1.488,green.occlusion,0,-A)
       plane(0,.028,14.889,3.733,1.96,green.occlusion,0,-A)
       for(let j=-4;j<=4;j++)plane(j*.349,.447+(j%3)*.086,14.627,1.216,1.219,j%2?green.leaves:green.dark,j*1.36,.121*j,.138)
     }
     for(let i=0;i<14;i++)box((i-6.5)*.198,.562,14.049,.026,.968,.026,iron)
     for(const y of [.242,.916])box(0,y,14.053,2.724,.037,.04,iron)
   })})
 }

 function woolworth({k,T,m,box,group,plane,rod,mid,hi,around,line,rows,band,column,arch,aperture,panel,lathe}){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const hall=hi&&window.WoolworthArcade?.build&&window.WoolworthArt?.materials?window.WoolworthArcade:null
   const art=hall?window.WoolworthArt.materials(k,hall.floorY,stage):null
   const creamTerra=0xe0d6c1
   // Bronze-white light grazing the terra-cotta piers and green copper
   // pyramids. Only the exposed upper shaft and roof use these finishes.
   const upper=color=>{
     if(!k.night)return color
     const cache=m.woolTower??={}
     return cache[color]??=k.night.wash(k.mat(color).clone(),'Woolworth tower',`
       float h=nxStone.y;
       vec2 edge=abs(nxStone.xz-vec2(18.77,0.));
       float sweep=.981+.138*nxNormal.x+.128*nxNormal.z;
       if(diffuseColor.r<.12){
          float rise=clamp((h-213.46)/25.69,.0,1.);
          float side=min(edge.x,edge.y)/max(.282,max(edge.x,edge.y));
          float rake=.913+.087*cos(12.56637*side)*(1.-rise);
          nxLamp=vec3(.113,.241,.189)*sweep*rake*(1.-.66*rise);
       }else{
          float stage=h>198.4?198.4:h>177.25?177.25:111.39;
          float light=1./(1.+.081*max(.0,h-stage));
          nxLamp=vec3(.243,.197,.135)*sweep*(.267+.733*light);
       }
     `)
   }
   const terra=upper(creamTerra),roofCap=upper(verdigris),needle=upper(copper)
   const v=[[-29.23,21.87],[29.24,21.87],[29.24,-21.87],[-29.23,-21.87],[-29.23,-6.1],[-.31,-6.1],[-.31,5.83],[-29.23,5.83]]
   const edges=[7,5,7,2,4,2,4,2]
   const shape=new T.Shape(v.map(([x,z])=>new T.Vector2(x,-z)))
   k.add(new T.ShapeGeometry(shape).rotateX(-A).translate(0,111.39,0),slate)
   for(let i=0;i<8;i++)stage(function woolworthFront(){
     const [x,z]=v[i],[X,Z]=v[(i+1)%8]
     const L=Math.hypot(X-x,Z-z),bays=edges[i]
     group((x+X)*.5,0,(z+Z)*.5,Math.atan2(z-Z,X-x),()=>{
       if(i<=2&&mid&&k.night){
         const front=i===1,u=front?0:i===0?9.909:-9.909
         const y=front?.926:i===0?-.241:.427
         k.night.canopy(u,y+3.19,.654,front?4.18:3.773,2.87,0xffdeaf,1.416)
         for(const s of S)k.night.light(u+s*(front?2.821:2.178),y+3.75,.977,0xffe5be,.983,'wash')
       }
       if(hall&&i<=2)stage(function woolworthShopLine(){hall.frontage(k,{i,L,m,art,rows})})
       else if(i<=2){
         // The tower meets Broadway flush. The other two portals share the
         // tower center line on Park Place and Barclay Street.
         const front=i===1,u=front?0:i===0?9.909:-9.909
         const w=front?10.31:7.21
         box(0,8.6,-.26,L,17.41,.4,m.chalk)
         for(const s of S){
           const width=L/2-s*u-w/2,c=u+s*(w+width)*.5
           const n=Math.max(1,Math.round(width/5.19))
           for(let j=0;j<n;j++){
             const X=c+width*((j+.5)/n-.5),pitch=width/n
             aperture(X,.597,pitch*.76,7.51,true,false)
             if(mid){
               box(X,4.71,.18,pitch*.83,.28,.58,cream)
               if(hi)for(let a=-1;a<2;a++)box(X+a*pitch*.176,2.59,.125,.064,4.56,.078,iron)
             }
           }
           rows(c,8.81,.013,width,8.21,n*2,2,1)
         }
         group(u,0,0,0,()=>entrance(w,front))
       }else if(hall&&i===5)rows(0,13.391,0,L,3.609,bays*2,1,1)
       else rows(0,.112,0,L,16.888,bays*2,4,1)
       stage(function woolworthUpper(){
         rows(0,17,0,L,79.1,bays*3,20,1)
         rows(0,96.1,0,L,15.32,bays*3,4,1)
         if(mid){
           for(const y of [17.11,36.78,56.56,76.41,96.14,110.47])band(L,y,.108,.47)
           for(let j=0;j<=bays;j++){
             const X=(j/bays-.5)*(L-.38)
             const base=hall&&(i<=2||i===5)?16.976:.065
             box(X,(110.475+base)*.5,.129,.665,110.475-base,.661,creamTerra,pi/4)
             if(hi){
               box(X,(107.525+base)*.5,.551,.169,107.525-base,.183,pale)
               for(const h of [17.04,96.27,108.86])pinnacle(X,h,.447,.42,2.44,false)
             }
           }
           if(hi||i<=2)for(let j=0;j<bays;j++){
             const X=L*((j+.5)/bays-.5)
             crown(X,109.81,L/bays,1.52)
             if(hi)crown(X,98.12,L/bays,2.15)
           }
         }
       })
     })
   })
   stage(function woolworthShoulders(){
   // Steep copper shoulder roofs and the Broadway tower.
   for(const s of S){
     box(-11.42,113.104,13.69*s,33.84,3.69,13.73,stone)
     if(mid)around(-11.42,s*13.69,33.91,13.77,L=>rows(0,111.39,0,L,3.48,Math.round(L/2.48),1,1))
     for(const t of S){
       box(-11.42,116.58,13.69*s+t*3.54,34.61,.34,8.13,copper,0,t*.471)
       if(hi)for(let q=-10;q<=10;q++)box(-11.42+q*1.58,116.63,13.69*s+t*3.54,.089,.381,8.26,verdigris,0,t*.471)
     }
     box(17.37,112.58,17.06*s,22.99,2.63,7.05,stone)
     box(17.42,114.942,17.06*s,23.43,.43,8.16,copper,0,s*.336)
     for(const a of [-24.95,25.08]){
       box(a,114.73,s*17,5.57,7.15,6.01,cream)
       pinnacle(a,117.42,s*17,3.61,5.57,true)
     }
   }
   })
   stage(function woolworthShaft(){shaft(25.71,26.26,111.37,177.42,17,0)})
   stage(function woolworthShaft(){shaft(21.16,21.73,177.42,198.56,5,1)})
   stage(function woolworthShaft(){shaft(20.95,18.84,198.56,213.5,3,1)})
   function shaft(w,d,y,Y,n,mode){
     const x=29.27-w*.5,H=Y-y
     plane(x,Y,0,w,d,slate,0,-A)
     around(x,0,w,d,(L,i)=>{
       const center=L*.406
       for(let j=-1;j<=1;j++){
         const X=j*(L+center)*.25,W=j===0?center:(L-center)*.5
         rows(X,y,0,W,H,j===0?3:mode?1:2,n,1)
         if(mid){
           crown(X,Y-1.37,W,2.29)
           for(const s of S)box(X+s*(W*.5-.25),y+H*.5,.132,.439,H,.522,terra)
           if(hi){
             for(const s of S)box(X+s*(W*.5-.129),y+H*.5,.456,.146,H,.16,pale)
             for(let p=1;p<n;p++)box(X,y+p*H/n,.05,W,.173,.113,cream)
           }
         }
       }
       if(mid){
         band(L,Y-.431,.217,.69)
         for(const t of S)box(t*(L/2-.39),y+H/2,.169,1.03,H,.77,terra)
       }
     })
     if(Y<199)for(const s of S)for(const t of S)pinnacle(x+s*(w*.5-.75),Y-2.38,t*(d*.5-.75),mode?1.51:1.13,mode?14.78:10.56,false)
   }
   function pinnacle(x,y,z,r,h,roof){
     if(!mid)return void box(x,y+h*.353,z,r*.94,h*.706,r*.94,roof?verdigris:y>154?terra:cream)
     const mat=roof?verdigris:y>154?upper(pale):pale
     lathe(x,z,[[y,r*.76],[y+h*.57,r*.76],[y+h*.62,r],[y+h*.68,r*.776],[y+h,.018]],mat,hi?8:5)
     if(hi&&h>3){
       for(let j=0;j<6;j++)group(x,y,z,j*pi/3,()=>{
         box(0,h*.316,r*.713,r*.42,h*.505,r*.109,slate)
         box(.31*r,h*.304,r*.72,r*.147,h*.576,r*.102,mat)
       })
       rod(x,y+h-.23,z,x,y+h+.483,z,.076,m.gold,6)
     }
   }
   function crown(x,y,w,h){
     const n=hi?3:1
     for(let j=0;j<n;j++){
       const u=x+w*((j+.5)/n-.5)
       for(const t of S)line(u,y,u+t*w*.451/n,y-h,.38,.207,cream,.351)
       if(hi){
         box(u,y+.234,.418,.189,1.072,.231,pale)
         box(u,y+.42,.397,.484,.133,.293,pale)
       }
     }
   }
   stage(function woolworthCrown(){
   // Two copper pyramids, dormers, pinnacles and the needle.
   const cx=18.77
   k.add(new T.CylinderGeometry(6.88,13.81,15.4,4).rotateY(pi/4).translate(cx,221.12,0),roofCap)
   lathe(cx,0,[[228.71,5.56],[229.41,5.72],[232.41,5.35],[237.42,1.92],[239.16,.41],[241.4,.021]],needle,8)
   for(const s of S)for(const t of S)pinnacle(cx+s*9.22,209.43,t*8.59,1.092,10.56,false)
   if(mid)for(let i=0;i<4;i++)group(cx,0,0,i*A,()=>{
     for(let j=-2;j<=2;j++){
       box(j*2.78,215.71,8.94,.864,1.41,.76,slate)
       box(j*2.78,216.45,8.97,1.04,.29,.891,pale)
     }
     box(0,230.01,5.14,1.98,3.45,.29,slate)
     if(hi)for(let j=-3;j<=3;j++){
       rod(j*2.67,213.79,9.84,j*1.32,228.82,4.91,.064,copper,6)
       if(j%2===0)rod(j*1.23,229.31,5.01,j*.49,237.23,1.618,.089,verdigris,6)
     }
   })
   })
   if(hall)stage(function woolworthGalleries(){
      // Interior batches are culled separately. The exposed copper roof
      // above the court needs to remain visible at every elevation.
      hall.court(k,m)
      k.flush()
      const d=k.parent.userData
      d.woolStart=k.parent.children.length
      group(0,hall.floorY,0,0,()=>hall.build(k,art,stage))
   })
   function entrance(w,front){
     const H=front?14.37:11.6
     aperture(0,0,w*.88,H,true,false,true)
     if(!mid)return
     for(const s of S)column(s*w*.467,0,.294,H-w*.418,.292,hi)
     arch(0,H-w*.44,.293,w*.444,w*.437,.336,pale,.482)
     for(let i=-1;i<=1;i++){
       group(0,0,.089,0,()=>aperture(i*w*.256,0,w*.231,4.21,true,true))
       box(i*w*.256,4.42,.293,w*.258,.211,.892,m.gold)
     }
     if(front)panel(0,4.973,.247,5.341,.763,m.wool)
     crown(0,H+1.68,w-.217,2.15)
     if(hi){
       for(let q=0;q<23;q++){
         const a=(q+.5)*pi/23
         box(w*.477*cos(a),H-w*.442+w*.472*sin(a),.458,.332,.514,.446,stone,0,0,a-A)
       }
       for(let q=0;q<7;q++)box((q-3)*w*.117,7.48,.21,.069,4.37,.25,iron)
       for(const t of S){
         for(let j=1;j<=4;j++)box(t*w*.437,j*1.999,.397,.541,.218,.628,stone)
         for(let j=0;j<4;j++)line(0,H-.49-j*.61,t*w*.398,H-w*.46,.237,.068,m.gold)
         for(let j=0;j<5;j++)box(t*(w*.465+.088*j),2.36,.412,.054,4.21,.131,cream)
       }
       for(let j=-1;j<=1;j++){
         box(j*w*.256,4.266,.531,1.18,.048,.535,m.glow)
         for(const t of S)box(j*w*.256+t*w*.119,2.11,.214,.087,4.19,.093,m.gold)
       }
     }
   }
 }

})()
