'use strict'
// Bridgemarket, Queensboro Oval and the Manhattan approach.
// S is the same station as bridges.js. Z points south. U on the market
// grid starts at S=-600.30. All heights are on the city elevation datum.
;(()=>{
 const {sin,cos,abs,hypot,sqrt,floor,PI:pi,max,min,atan2}=Math
 const half=pi/2,tau=pi*2,both=[-1,1],O=-551,S=-600.3,X=S-O,W=8.72,D=8.78
 const N=-21.54,Z=N+4*D,J=W/2,V=6.5*W,H=16.516,L=14.86
 const bins=['1045270','1091009','1090506','1045273','1045274','1045275','1044195','1044196','1044197','1044198','1040747','1040746','1040745','1040644','1040639']
 const cache=new WeakMap(),walls=[],stands=[],shelves=[],tables=[]
 function wall(x,z,w,d,a=0){walls.push([x,z,w/2,d/2,cos(a),sin(a)])}
 function panel(x,y,z,w,d){wall((x+y)/2,z,y-x,d)}
 // Entrance stair, plaza, major anchor and bents at the surveyed offsets.
 wall(-3.599,N+2*D,7.631,4*D+.36)
 wall(6*W,N+2*D,.938,4*D)
 wall(5*W,N+2*D,1.993*W,4*D+.16)
 wall(73.43,-3.627,13.092,36.621)
 wall(64.014,-3.664,6.163,35.327)
 wall(21.134,-20.764,23.237,1.237)
 wall(13.023,15.36,7.621,1.364)
 wall(-3.87,20.881,6.617,2.109)
 for(let x of [51.104,62.558])wall(x,26.749,6.843,7.641)
 wall(17.69,-15.75,2.432,2.067)
 for(let z of [N,Z]){
   panel(0,J-1.744,z,.841)
   panel(J+1.744,6*W,z,.841)
   if(z>0){
      panel(6*W,V-1.521,z,.841)
      panel(V+1.521,8*W,z,.841)
   }else panel(6*W,8*W,z,.841)
 }
 for(let t of both){
   wall(J+3.254*t,15.319,.187,3.668)
   wall(J+2.543*t,-18.063,.192,6.731)
 }
 for(let j=1;j<=6;j++)for(let k=1;k<4;k++)wall(j*W,N+k*D,1.147,1.147)
 for(let i=0;i<7;i++)wall(1.483,-10.309+i*2.347,2.063,.903)
 for(let [s,z,w] of [[21.427,-15.846,17.287],[21.661,-12.433,17.073],[21.584,-8.038,19.423],[21.601,-3.979,19.266],[21.947,.368,18.581]]){
   shelves.push([s,z,w]);wall(s,z,w+.252,1.33)
 }
 for(let i=0;i<4;i++){
   let p=[12.486+i*5.004,8.456,-.521,1.716,4.133]
   stands.push(p);wall(p[0],p[1],p[3]+.192,p[4]+.227,p[2])
 }
 wall(34.178,-3.561,1.366,28.761)
 wall(22.638,12.633,23.134,1.129)
 for(let j=0;j<4;j++)for(let t of both){
    const x=V+t*2.792,z=N+D*(j+.5)
    tables.push([x,z]);wall(x,z,3.297,3.297)
 }
 // Park building and retail annex stand below the bridge deck.
 wall(140.175,3.798,76.261,53.779)
 wall(29.932,26.455,33.795,14.749)
 let ground
 function init(k,b){
   const c=cos(b.ry),s=sin(b.ry)
   ground=(u,z)=>k.height?.(b.x+(u+X)*c+z*s,b.z-(u+X)*s+z*c)||0
 }
 const clamp=(t,l=0,h=1)=>max(l,min(t,h))
 const south=z=>H-.151*clamp(Math.ceil((z-15.116)/.368),0,4)
 const north=z=>L+(H-L)*clamp(floor((z+19.413)/.347),0,10)/10
 
 function walk(u,z,eye){
   if(eye>25)return null
   const a=u-X
   if(a<-.254||a>7.81*W)return null
   if(abs(a-J)<2.549&&z>=N-.822&&z< -15.442)return north(z)
   if(abs(a-J)<3.257&&z>Z&&z<=16.613)return south(z)
   if(z>=N-.053&&z<Z+.084){
      if(a<6*W)return H
      if(a<7.81*W)return 15.706
   }
   if(abs(a-V)<2.486&&z>Z&&z<16.929)return 15.706-.122*clamp(Math.ceil((z-14.57)/.379),0,5)
   return null
 }
 function block(u,z,eye){
   if(eye>25)return false
   let x=u-X
   if(x< -200){
      const dx=x+832.517+S,dz=z-10.564
      const l=.949235*dx+.314567*dz,w=abs(-.314567*dx+.949235*dz)
      return abs(l)<1.866&&w<1.866||l>1.45&&l<15.889&&w<.507
   }
   if(z>36||z< -23||x< -8||x>179)return false
   for(const [a,b,w,d,c,s] of walls){
      if(abs((x-a)*c-(z-b)*s)<w&&abs((x-a)*s+(z-b)*c)<d)return true
   }
   return x<1.46&&z< -15.613&&z>N&&x>0||x>J+2.56&&x<W-.33&&z< -15.666&&z>N
 }
 const maskTree=(x,z)=>{
   let u=x-659.32844651,v=z+5301.07931872
   return abs(u)<141&&abs(v)<48&&u*.998559884-v*.05364848> -57&&u*.998559884-v*.05364848<130&&abs(u*.05364848+v*.998559884-4.395)<30
 }
 const names=['TRADER JOE’S','TJ•maxx','Guastavino’s','BRIDGEMARKET','SUTTON EAST','TENNIS CLUB','405','409',
 'Fresh Produce','Organic','Dairy & Cheese','Frozen Foods','Potatoes','Coffee','Flowers','Check Out',
 '79¢','$1.99','$2.49','$3.99','Citrus','Lemons','Apples','Avocados',
 'Hand-picked','New York','East 59th St','East 60th St','Fresh Bread','Market','Wine & Dine','Sutton Place',
 'THE JEFFREY','BEER  •  COCKTAILS','35','31','33','307','309','313',
 '403','409','417','440','410','QUEENSBORO','LOWER ROADWAY','UPPER LEVEL']
 const stone=0xad9f8d,pale=0xdacfb8,cream=0xefe2c8,shade=0x797264,dk=0x48453f
 const metal=0x334c43,iron=0x222b2c,white=0xfff8e8,brick=0x9c603f,red=0xb41f29,black=0x1c1919
 const brass=0xbe8c44,oak=0x794525,oak2=0xc98b4e,tan=0xc7b69c,wood=0xac7540
 function materials(k){
   if(cache.has(k.shared))return cache.get(k.shared)
   const T=k.T,r=k.rng(19090330),C=new T.Color()
   const basic=(map,extra={})=>{
      const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,...extra})
      m.userData.noShadow=true
      return m
   }
   function tex(w,h,draw,tile=true){
      const m=k.tex(w,h,c=>draw(c,w,h))
      if(tile)m.wrapS=m.wrapT=T.RepeatWrapping
      return m
   }
   function speck(c,w,h,n){
      for(let j=0;j<n;j++){
         c.fillStyle=r()<.5?'#271e151b':'#fffaee29'
         c.fillRect(w*r(),h*r(),1+r()*4,.477+r()*1.23)
      }
   }
   function stones(color){
      return tex(512,512,c=>{
         c.fillStyle='#827a70';c.fillRect(0,0,512,512)
         for(let j=0;j<12;j++)for(let i=-1;i<5;i++){
            const x=(i+j%2*.5)*102.4,y=j*512/12
            c.fillStyle=C.set(color).multiplyScalar(.71+.309*r()).getStyle();c.fillRect(x,y,101.34,41.69)
            c.fillStyle='#fff9eb80';c.fillRect(x+1,y,99.84,1.322)
            c.fillStyle='#50342727';c.fillRect(x+1,y+40.174,99.84,.832)
         }
         speck(c,512,512,22394)
      })
   }
   const herring=tex(512,512,c=>{
      c.fillStyle='#695b4d';c.fillRect(0,0,512,512)
      for(let y=-1;y<17;y++){
         for(let j=-1;j<6;j++){
            let x=4*j+y%4
            for(let [u,w,h] of [[x,2,1],[x+3,1,2]]){
               const a=u*32,b=y*32
               c.fillStyle=C.set(0xfce9c9).multiplyScalar(.81+.213*r()).getStyle()
               c.fillRect(a,b,w*32-1.236,h*32-1.236)
               c.fillStyle='#fffddad7';c.fillRect(a,b,w*32-1.236,.982)
               c.fillStyle='#3a2a1d44';c.fillRect(a,b,.821,h*32-1.236)
            }
         }
      }
      speck(c,512,512,12781)
   })
   const ashlar=stones(0xfffcf6),f = new T.MeshStandardMaterial({map:ashlar,roughness:.824,bumpMap:ashlar,bumpScale:.032,side:T.DoubleSide,vertexColors:true})
   const pattern=tex(256,256,c=>{
      c.fillStyle='#dedbd1';c.fillRect(0,0,256,256)
      for(let x=0;x<256;x+=32)for(let y=0;y<256;y+=32){
         c.fillStyle='#656c6f'
         for(let j of both)for(let t of both){
            c.beginPath();c.arc(x+16+j*6.477,y+16+t*6.477,5.669,0,tau);c.fill()
         }
         c.fillStyle='#9f9889';c.fillRect(x+14,y+14,4,4)
      }
   })
   const title=tex(2048,384,c=>{
      c.textBaseline='middle';c.textAlign='center'
      names.forEach((s,i)=>{
         const x=128+256*(i%8),y=32+64*floor(i/8)
         c.font=i===1?'900 54px Arial':i===2?'italic 44px Georgia':i<4?'900 44px Georgia':i<24?'bold italic 39px Georgia':'bold 38px Arial'
         c.fillStyle='#fff';c.fillText(s,x,y,250)
      })
   },false)
   const cedar=tex(256,256,c=>{
      c.fillStyle='#fac486';c.fillRect(0,0,256,256)
      for(let i=0;i<8;i++){
         c.fillStyle=C.set(0xfdd3a1).multiplyScalar(.62+.38*r()).getStyle()
         c.fillRect(i*32,0,31,256)
      }
      for(let i=0;i<994;i++){
         c.fillStyle=r()<.57?'#ab7a412b':'#fff7b524'
         c.fillRect(256*r(),256*r(),.612+2*r(),4+74*r())
      }
      speck(c,256,256,1005)
   })
   const shelf=tex(1024,512,c=>{
      // The shelf atlas is procedural to avoid a separate mesh per product.
      const cols=['#c0372f','#eddaa6','#e9ac22','#2c6e3e','#b15737','#ece0d9','#f4ebd4','#974d29','#324a72','#6e8b8f']
      const pick=()=>cols[floor(cols.length*r())]
      for(let j=0;j<12;j++){
         let x=0,y=j*512/12
         c.fillStyle='#443132';c.fillRect(0,y,1024,43)
         while(x<1024){
            let v=pick(),d=pick(),n=2+floor(r()*7),w=8+13*r(),h=19+19*r(),bottles=r()<.282
            for(let i=0;i<n;i++){
               c.fillStyle=v;c.fillRect(x,y+38-h,w-1,h)
               c.fillStyle='#fffcf383';c.fillRect(x+1,y+39-h,2,h-2)
               c.fillStyle=d;c.fillRect(x+1,y+45-h,w-3,h*.353)
               c.fillStyle='#fff9df';c.fillRect(x+2,y+47-h,w-5,1.937)
               c.fillRect(x+2,y+50-h,w-6,.914)
               c.fillStyle='#362116d6';c.fillRect(x+3,y+34,w-7,1.458)
               c.fillRect(x+w-3,y+39-h,1.43,h-.694)
               if(bottles){c.fillStyle='#412d24';c.fillRect(x,y+38-h,w-1,6);c.fillStyle=d;c.fillRect(x+w*.29,y+38-h,w*.416,6)}
               x+=w
            }
         }
         c.fillStyle='#d2b895';c.fillRect(0,y+38,1024,4)
         for(let i=1;i<20;i++){
            c.fillStyle='#fff7c1';c.fillRect(i*51,y+38,19,4)
            c.fillStyle='#40221c';c.fillRect(i*51+3,y+39,11,1.981)
         }
      }
   })
   const floorTex=tex(512,512,c=>{
      c.fillStyle='#96705e';c.fillRect(0,0,512,512)
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
         c.fillStyle=C.set(0xf4e3d6).multiplyScalar(.908+.09*r()).getStyle()
         c.fillRect(i*64,j*64,63.679,63.679)
      }
      speck(c,512,512,7948)
   })
   const glass=new T.MeshStandardMaterial({color:0x8fb2b0,transparent:true,opacity:.198,metalness:.181,roughness:.161,side:T.DoubleSide,depthWrite:false})
   glass.userData.noShadow=true
   let out={stone:f,panel:basic(pattern),herring:basic(herring),title:basic(title,{alphaTest:.33}),lit:basic(null),bulk:basic(cedar),stock:basic(shelf),glass,floor:basic(floorTex),terra:basic(ashlar)}
   out.lit.toneMapped=false
   // A static indirect pass over the retail floor. Each axis uses the
   // measured line of piers or a shelving zone. Mirror glints stretch
   // away from the camera across the waxed floor.
   out.floor.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 shop;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec2 v=(modelMatrix*vec4(position,1.)).xz-vec2(659.3284465,-5301.079319);
       shop=vec3(49.3+dot(v,vec2(.99855988,-.05364848)),dot(v,vec2(.05364848,.99855988)),position.y);
      `)
      s.fragmentShader='varying vec3 shop;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 u=shop.xy;
       vec2 corners=(fract(vec2(u.x,u.y+21.54)/vec2(8.72,8.78)+.5)-.5)*vec2(8.72,8.78);
       float contact=1.-.683*exp(-dot(corners,corners)*1.975);
       float edge=smoothstep(0.,1.82,min(min(u.y+21.54,13.58-u.y),abs(u.x-34.54)));
       contact*=.651+.349*edge;
       float shelves=step(11.75,u.x)*step(u.x,31.6)*step(u.y,1.741)*step(-18.2,u.y);
       float row=1.-.55*abs(mod(u.y+18.927,4.34)-2.17);
       contact*=1.-.611*shelves*max(row,0.);
       if(u.y>4.4&&u.y<11.6&&u.x>9.7&&u.x<30.1){
         float stain=cos((u.x+.55*(u.y-8.456)-12.486)*1.254);
         contact*=.69-.271*stain;
       }
       vec2 cam=cameraPosition.xz-vec2(659.3284465,-5301.079319);
       vec2 c=vec2(dot(cam,vec2(.99855988,-.05364848))+49.3,dot(cam,vec2(.05364848,.99855988)));
       vec2 refl=mix(c,u,1.+5./max(1.,cameraPosition.y-shop.z));
       vec2 hotspot=(fract(vec2(refl.x,refl.y+21.54)/vec2(8.72,8.78)+.5)-.5)*vec2(8.72,8.78);
       float light=exp(-.383*dot(hotspot,hotspot));
       vec3 glow=mix(vec3(.241,.191,.142),vec3(.448,.271,.105),step(40.,u.x));
       diffuseColor.rgb*=contact*.865;
       diffuseColor.rgb+=glow*light*contact;
      `)
   }
   const fruit=new T.MeshBasicMaterial({vertexColors:true})
   fruit.userData.noShadow=true
   out.fruit=fruit
   const fabric=tex(256,256,c=>{
      c.fillStyle='#e4e5df';c.fillRect(0,0,256,256)
      for(let j=0;j<8;j++){
         c.fillStyle='#b5b5b0';c.fillRect(j*32,.1,1.731,256)
         c.fillStyle='#f4f4ed';c.fillRect(j*32+2.44,0,3.061,256)
      }
      speck(c,256,256,7891)
   })
   out.fabric=new T.MeshStandardMaterial({map:fabric,roughness:.928,side:T.DoubleSide})
   cache.set(k.shared,out);return out
 }
 function build(k,b,lod=0){
   const {T,box:B,plane:F,rod:R,group:G}=k,near=!lod,far=lod>=2
   if(!ground)init(k,b)
   const m=far?{}:materials(k),r=k.rng(19090330),M=new T.Matrix4(),C=new T.Color()
   const Q=new T.PlaneGeometry(),jewel=new T.IcosahedronGeometry(1,0)
   Q.setIndex([0,1,2,0,2,3]);Q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function quad(a,b,c,d,col,MAT,U=1,Y=1,u=0,v=0){
      const A=Q.attributes
      C.set(col)
      for(let j=0;j<4;j++){
         A.position.setXYZ(j,...[a,b,c,d][j])
         const f=[a,b,c,d][j][3]??1
         A.color.setXYZ(j,C.r*f,C.g*f,C.b*f)
      }
      A.uv.array.set([u,v,U,v,U,Y,u,Y]);Q.computeVertexNormals()
      k.add(Q,MAT||col)
   }
   const tile=(x,y,z,w,h,col,M,u=0,v=0,U=w/5.418,H=h/4.336)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,M,U,H,u,v)
   function sign(i,x,y,z,w,h,c=white){
      if(far)return
      let u=(i%8)/8,v=1-(floor(i/8)+1)/6
      tile(x,y,z,w,h,c,m.title,u+.0005,v+.003,u+.1245,v+.164)
   }
   const put=(g,x,y,z,c)=>{k.add(g,c,M.makeTranslation(x,y,z));g.dispose()}
   const cy=(x,y,z,a,b,h,c,n=8)=>put(new T.CylinderGeometry(b,a,h,n),x,y,z,c)
   const gem=(x,y,z,w,h,d,c)=>k.add(jewel,c,M.makeScale(w,h,d).setPosition(x,y,z))
   const beam=([x,y,z],[a,b,c],w,d,C)=>{
      let u=a-x,v=b-y,t=c-z
      B((x+a)/2,(y+b)/2,(z+c)/2,hypot(u,v,t),w,d,C,atan2(-t,u),0,atan2(v,hypot(u,t)))
   }
   const zRoof=x=>H+4.343+x*.0553
   
   const lift=(u,v)=>1.958*(1-u*u)+1.967*(1-v*v)
   function vault(x,z,event){
      const n=10,w=W/2,d=D/2
      // Double curvature. The herringbone is laid across each bay and
      // the uplights spill out from the four springing points.
      function at(i,j,offset=0){
         const u=i*2/n-1,v=j*2/n-1,x0=x+w*u,z0=z+d*v
         let f=abs(u)*abs(v),edge=(1-abs(u))*(1-abs(v))
         const strength=event?.34+2.642*f*f*f+.262*edge:.515+3.372*f*f*f+.186*edge
         return [x0,zRoof(x0)+lift(u,v)+offset,z0,strength]
      }
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
         quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),event?0xff9d54:0xfff5ea,m.herring,(i+1)*5/n,(j+1)*5/n,i*5/n,j*5/n)
      }
      for(let i=0;i<n;i++){
         for(let side of [0,1]){
            const a=side?at(0,i,-.063):at(i,0,-.082),p=side?at(0,i+1,-.063):at(i+1,0,-.082)
            let u=side?.089:0,v=side?0:.089
            const point=(q,t)=>[q[0]+t*u,q[1],q[2]+t*v,q[3]]
            quad(point(a,-1),point(p,-1),point(p,1),point(a,1),event?0xfb9047:cream,m.terra,1,.114)
            quad(point(a,1),point(p,1),[p[0],p[1]+.21,p[2]],[a[0],a[1]+.21,a[2]],tan,m.terra,1,.063)
         }
      }
   }
   function column(x,z,y,event){
      const Y=zRoof(x)+.348,h=Y-y
      B(x,y+.226,z,1.011,.453,1.003,shade)
      if(!near)return
      for(let i=0;i<4;i++)G(x,y,z,i*half,()=>{
         tile(0,h*.5,.402,.804,h,event?0xc48e54:0xf5e1ce,m.terra,0,0,.369,h/8.179)
         for(let s of both)B(.316*s,h*.5,.413,.087,h,.069,event?wood:light)
         B(0,h-.489,.523,.391,.074,.27,event?brass:tan)
         B(0,h-.268,.7,.563,.157,.234,event?brass:cream)
         tile(0,h-.176,.812,.519,.061,event?0xffcf67:white,m.lit)
      })
      cy(x,Y-.139,z,.578,.757,.456,event?wood:light)
      cy(x,Y-.452,z,.581,.588,.119,event?brass:tan)
   }
   const light=0xd7c8ab
   function facade(i,s){
      const x=(i+.5)*W,bay=s===1?Z:N,door=i===0||i===6&&s>0
      const floor=i<6?(s<0&&i===0?L:H):15.706
      const y0=zRoof(x)-floor
      G(x,floor,bay,s>0?0:pi,()=>{
         const slope=u=>.0553*u*s
         const curve=(t,q=0,u=.172)=>[(J-.49+q)*t,y0+.037+1.991*(1-t*t)+slope(J*t)+q*.75,u]
         const height=12.92+(x-60)*.053+(s<0&&i===0?1.656:i>=6?.810:0)
         B(-J,2.989,0,.971,12.981,1.546,stone)
         B(-J,9.342,0,.972,2.177,1.536,stone)
         if(far){
            B(0,height/2-1.77,0,W,height+3.537,1.132,stone)
            return
         }
         B(0,(height+y0+1.611)/2,.131,W,height-y0-1.56,1.21,stone)
         if(!door)B(0,-1.726,0,W,3.713,1.133,shade)
         tile(-J,(height-3.24)/2,.802,1.167,height+3.23,light,m.stone)
         const hi=height-.247
         for(let j=0;j<12;j++){
            const t=j/6-1,v=(j+1)/6-1
            let a=curve(t,0,.791),p=curve(v,0,.791),c=curve(t,.474,.804),d=curve(v,.474,.804)
            quad(a,p,d,c,j%3?light:stone,m.stone,.118,.109)
            quad(a,p,curve(v,0,-.449),curve(t,0,-.449),tan,m.stone,.164,.355)
            quad(c,d,[d[0],hi,.751],[c[0],hi,.751],stone,m.stone,(j+1)/7,1.789,j/7,.132)
            let e=curve(t,.627,.808),f=curve(v,.627,.808)
            e[0]*=.809;f[0]*=.809
            if(near)quad(e,f,[f[0],hi-.35,.82],[e[0],hi-.35,.82],white,m.panel,(j+1)/2,4,j/2,.138)
            const Y=door?2.634:.182
            let l=curve(t,.014,-.055),r=curve(v,.014,-.055)
            quad([l[0],Y,l[2]],[r[0],Y,r[2]],r,l,0x32443d,near?m.glass:null)
            if(near)beam(curve(t,0,.024),curve(v,0,.024),.182,.16,metal)
         }
         for(let y of [hi,hi+.437])B(0,y,.213,W+.012,.343,1.751,y===hi?trim:light,0,0,.0553*s)
         if(!near)return
         for(let j=-5;j<=5;j++){
            let t=j/6,X=curve(t)[0],Y=curve(t)[1],f=door?2.494:.105
            B(X,(Y+f)*.5,.014,j%3?.043:.091,Y-f,.109,metal)
            if(abs(j)<5)B(j*.821,hi+.318,.947,.206,.189,.247,dk)
         }
         for(let y=.915;y<y0+1.55;y+=.881){
            if(door&&y<2.45)continue
            const q=clamp((y0+1.997-y)/1.993)
            B(0,y,.049,(W-.875)*sqrt(q),.038,.066,metal)
         }
         for(let y of [2.598,4.043])B(0,y,.078,W-.848,.219,.169,metal)
         for(let j of both){
            B(j*3.735,y0*.483,.036,.22,y0,.21,metal)
            B(-J,.116,.412,1.321,1.344,1.102,trim)
            if(door){
               B(2.899*j,1.297,.107,2.324,2.53,.146,m.glass)
               B(1.73*j,1.27,.191,.139,2.582,.129,metal)
               B(3.042*j,1.293,.14,.114,2.617,.14,metal)
               B(2.912*j,.295,.179,2.247,.551,.081,metal)
               B(1.836*j,1.152,.289,.051,.513,.067,brass)
            }
         }
         if(door){
            B(0,3.345,.146,W-.93,1.172,.13,metal)
            if(i===0)sign(0,0,3.352,.224,6.391,1.05,0xff4541)
            B(0,2.572,.248,4.416,.184,.438,iron)
            tile(0,2.501,.472,4.231,.039,white,m.lit)
            sign(i===0?6:7,0,2.601,.473,1.611,.207)
         }
      })
   }
   const trim=0x857969
   function market(){
      for(let t of both){
         for(let i=0;i<8;i++)facade(i,t)
         G(0,0,t===1?Z:N,t>0?0:pi,()=>{
            B(-3.571*t,20.376,0,7.424,19.171,1.799,stone)
            if(!far){
               tile(-3.62*t,21.691,.958,5.262,10.799,cream,m.stone)
               tile(-3.62*t,21.684,.982,3.763,9.065,white,m.panel)
            }
         })
      }
      for(let x of [-3.48,74.798]){
         B(x,20.646,-3.876,x<0?7.133:15,18.364,36.61,stone)
         if(!far)for(let j of both){
            G(x,0,j===1?Z:N,j>0?0:pi,()=>{
               B(0,20.172,.763,1.322,21.031,1.936,shade)
               for(let y of [16.378,25.398,29.71])B(0,y,.798,1.611,.476,2.242,light)
            })
         }
      }
      B(33.744,28.433,-3.806,72,1.096,36.117,shade,0,0,.054)
      if(far)return
      B(17.45,H-2.631,-1.026,35.212,5.236,29.294,trim)
      B(21.8,H-2.642,-18.668,26.187,5.236,5.913,trim)
      B(43.65,H-1.321,-3.917,17.563,10.322,35.199,shade)
      B(59.653,12.915,-4.014,15.196,4.207,35.131,trim)
      if(!near)return
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
         if(i===4||i===5||i===7)continue
         vault((i+.5)*W,N+(j+.5)*D,i>=6)
         if(j&&i&&i<7)column(i*W,N+j*D,i>=6?15.706:H,i>=6)
      }
      for(let t of both){
         G(t>0?4*W:.129,H,-4.029,t>0?-half:half,()=>{
            tile(0,4.352,.343,35.087,8.745,stone,m.terra)
         })
      }
      // North door is at street level. Climb ten steps within the arcade.
      const floor=(x,X,z,q,y,col,n=18)=>{
         for(let j=0;j<n;j++){
            const a=x+(X-x)*j/n,d=x+(X-x)*(j+1)/n
            const strength=u=>1-.161*Math.cos((u-J)*tau/W)
            quad([a,y,z,strength(a)],[a,y,q,strength(a)],[d,y,q,strength(d)],[d,y,z,strength(d)],col,m.floor,q/4,d/4,z/4,a/4)
         }
      }
      floor(0,W,-15.79,Z,H,0xb78970)
      floor(W,W*4,N,Z,H,0xb78d72)
      floor(6*W,7.817*W,N,Z,15.706,0x774833)
      G(J,L,-19.435,0,()=>{
         B(0,-1.053,-1.404,5.15,2.106,2.953,stone)
         for(let i=1;i<=10;i++){
            let y=(H-L)*i/10
            B(0,y-1.11,.347*(i+.5),5.016,2.216,.357,tan)
            F(0,y+.005,.347*i+.043,5.029,.078,cream,0,-half)
         }
         for(let t of both){
            B(t*2.617,1.235,.856,.217,3.682,6.977,metal)
            R(t*2.416,1.094,0,t*2.416,2.723,3.474,.038,brass,6)
         }
      })
      // Raised sales floor, stone landing and four exterior risers.
      G(J,H,15.119,0,()=>{
         B(0,-1.208,-.821,6.43,2.413,1.687,light)
         for(let i=0;i<4;i++){
            B(0,-.151*(i+1)-.803,(i+.5)*.368,6.406,1.596,.376,stone)
            F(0,-.151*(i+1),i*.368+.341,6.408,.046,cream,0,-half)
         }
         for(let t of both){
            B(t*3.274,-.812,-.03,.275,2.368,3.382,stone)
            for(let j=-1;j<=1;j++)B(3.204*t,.319-.296*j,j*1.434,.049,1.035,.049,metal)
            R(3.204*t,1.12,-1.431,3.204*t,1.12,.093,.056,metal,6)
            R(3.204*t,1.12,.093,3.204*t,.521,1.542,.056,metal,6)
         }
      })
   }
   function grocery(){
      if(!near)return
      const ink=0x282830
      const rail=(w,W,y,z,c=white)=>{
         B(0,y,z,w,.132,W,tan)
         tile(0,y-.009,z+W*.568,w-.057,.074,c,m.lit)
         tile(0,y-.009,z-W*.568,w-.057,.074,c,m.lit)
      }
      function board(x,y,z,w,h,id,price){
         B(x,y,z,w,h,.056,wood)
         tile(x,y,z+.033,w-.057,h-.046,ink,m.lit)
         sign(id,x,y+h*.153,z+.04,w*.917,h*.475,white)
         sign(16+price%4,x,y-h*.209,z+.045,w*.899,h*.393,0xffd037)
      }
      function fixture(w,b,y,name){
         B(0,.127,0,w,.251,b,ink)
         B(0,y*.5+.106,0,w-.037,y-.212,b-.081,wood)
         for(let t of both)G(0,0,b*.5*t,t>0?0:pi,()=>{
            const n=Math.ceil(w/4)
            tile(0,y*.545,.008,w-.062,y-.23,0xffd2a4,m.bulk,0,0,w/1.78,1)
            tile(0,y*.559,.027,w-.124,y-.354,white,m.stock,0,.013,w/11.321,.499)
            for(let j=0;j<=5;j++){
               let Y=.271+j*(y-.336)/5
               B(0,Y,.043,w,.047,.109,j===5?oak2:tan)
               if(j%2===0)tile(0,Y+.033,.102,w-.07,.013,white,m.lit)
            }
            for(let j=0;j<n;j++)B(w*((j+.5)/n-.5),y*.5,.069,.061,y-.043,.175,oak2)
         })
         B(0,y+.056,0,w+.075,.114,b+.232,oak2)
         for(let t of both)G(t*w*.5,0,0,half*t,()=>{
            tile(0,y*.548,.061,b-.054,y-.257,white,m.bulk,0,0,1,1.123)
            tile(0,y*.481,.069,b-.178,y-.641,pale,m.stock,0,.333,.116,.745)
            board(0,y-.102,.136,1.064,.529,name,name)
         })
         for(let t of both){
            for(let u of [-.467,-.14,.19,.469])B(u*w,2.314,.391*t,.054,1.074,.059,tan)
            rail(w+.154,.112,2.609,b*.541*t)
            G(w*.491*t,0,0,t*half,()=>rail(b+.271,.106,2.619,.084))
         }
      }
      for(let [i,[x,z,w]] of shelves.entries())G(x,H,z,0,()=>fixture(w,1.182,1.834,[13,14,8,28,9][i]))
      G(34.154,H,-3.563,half,()=>fixture(28.521,1.126,2.263,10))
      G(22.638,H,12.591,0,()=>fixture(22.673,.968,2.119,11))
      G(21.134,H,-20.764,0,()=>fixture(22.958,1.114,2.172,28))
      const fruit=new T.IcosahedronGeometry(1)
      fruit.setAttribute('color',new T.BufferAttribute(new Float32Array(fruit.attributes.position.count*3),3))
      function apple(x,y,z,w,h,d,c){
         const vertices=fruit.attributes.position,tint=fruit.attributes.color
         C.set(c)
         const t=.7+r()*.36
         for(let j=0;j<vertices.count;j++){
            const f=(.646+.281*vertices.getY(j)+.167*vertices.getX(j))*t
            const spec=.286*max(0,vertices.getY(j)+vertices.getX(j)-1.047)
            tint.setXYZ(j,C.r*f+spec,C.g*f+spec,C.b*f+spec)
         }
         k.add(fruit,m.fruit,M.makeScale(w,h,d).setPosition(x,y,z))
      }
      const colors=[0xea7a16,0xffce24,0x9d2920,0x596c21,0xa3b437,0xad6036,0xe5b932,0x6c3141]
      for(let [i,[x,z,a,w,d]] of stands.entries())G(x,H,z,a,()=>{
         B(0,.452,0,w,.92,d,wood)
         B(0,.081,0,w+.05,.14,d+.05,ink)
         B(0,.927,0,w+.068,.115,d+.133,cream)
         B(0,1.14,0,.72,.427,d,oak2)
         for(let t of both){
            G(0,0,t*d*.5,t>0?0:pi,()=>{
               tile(0,.526,.017,w,.697,white,m.bulk,0,0,1,1)
               B(0,.958,.053,w+.078,.058,.179,brass)
               board(0,1.453,-.179,.963,.612,20+i,i)
               G(t*w*.5,0,-d*.5,t*half,()=>{
                  tile(0,.527,.027,d,.678,white,m.bulk,0,0,3,1)
                  for(let j=-2;j<=2;j++){
                     B(j*.79,.928,.062,.298,.109,.068,ink)
                     sign(16+(i+2)%4,j*.79,.934,.103,.417,.112,white)
                  }
               })
            })
            for(let v=0;v<2;v++)for(let j=0;j<18;j++){
               let C=colors[(i+floor(j/6)+v)%8]
               for(let u=0;u<2;u++){
                  let x=t*(v?.169:.572)+(u-.5)*.161+(r()-.5)*.042,z=(j-8.5)*.21+.03*r()
                  const y=(v?1.423:1.06)+.044*r()
                  apple(x,y,z,.117,.128,.121,C)
                  if(j%2===0)apple(x+.043,y+.123,z+.081,.114,.118,.096,C)
               }
            }
         }
         for(let a of both){
            for(let b of both)B(.611*a,1.843,1.829*b,.051,1.657,.047,light)
            G(0,0,a*1.824,0,()=>rail(1.373,.097,2.691,0))
            G(a*.638,0,0,half,()=>rail(3.77,.098,2.691,0))
         }
      })
      fruit.dispose()
      for(let i=0;i<7;i++)G(1.512,H,-10.309+i*2.347,half,()=>{
         B(0,.516,0,.799,1.012,2.036,wood)
         B(0,1.006,0,.843,.081,2.103,ink)
         B(0,.142,0,.872,.108,2.09,iron)
         tile(0,.531,1.023,.775,.788,white,m.bulk,0,0,1,1)
         B(.188,1.283,.343,.043,.489,.039,metal)
         B(.178,1.448,.361,.376,.276,.069,ink)
         tile(.178,1.477,.401,.302,.175,0x7aafc7,m.lit)
         B(-.261,1.772,.828,.034,1.627,.039,metal)
         B(-.267,2.602,.831,.453,.413,.124,red)
         sign(15,-.267,2.608,.901,.411,.176,white)
      })
      // Postcard skyline above refrigeration wall.
      G(33.81,H,-3.178,-half,()=>{
         tile(0,3.296,.084,30.763,1.993,0x5e9abc,m.lit)
         for(let i=0;i<51;i++){
            let x=(i-25)*.591,h=1.444*r()
            B(x,2.523+h/2,.118,.582,h+.228,.089,i%2?blue:0x426b8c)
            if(i%5===0)B(x,3.035+h*.567,.117,.056,h+.641,.113,blue)
         }
         sign(25,0,3.656,.211,6.753,1.19)
      })
      // Cart corral tucked between the exit and an existing bridge bent.
      G(13.023,H-.641,15.36,0,()=>{
         for(let t of both){
            R(-3.631,.867,.619*t,3.45,.867,.619*t,.043,metal,6)
            for(let x of [-3.627,.008,3.446])B(x,.398,.619*t,.073,.933,.077,metal)
         }
         for(let j=0;j<7;j++)G((j-3)*.72,0,0,0,()=>{
            B(0,.627,0,.827,.324,.536,red)
            B(0,.438,0,.811,.061,.553,iron)
            B(-.461,.983,0,.081,.073,.654,red)
            for(let t of both){
               B(-.384,.616,.243*t,.051,.723,.046,metal)
               B(.267,.23,.243*t,.061,.449,.044,metal)
               B(.306,.114,.246*t,.144,.136,.141,iron)
               for(let j=0;j<7;j++)F((j-3)*.102,.628,.277*t,.071,.245,dk,t>0?0:pi)
            }
         })
      })
   }
   const blue=0x223f5c
   function eventRoom(){
      if(!near)return
      B(64.046,19.147,-4.01,6.026,15.174,35.112,trim)
      for(let t of both){
         G(V+t*3.784,15.706,-4.007,-t*half,()=>{
            tile(0,5.437,.022,35.144,10.911,0x6c4330,m.terra)
            for(let j=0;j<4;j++){
               let x=(j-1.5)*D
               B(x,1.459,.152,5.224,2.882,.182,wood)
               B(x,1.61,.256,4.872,2.461,.102,oak)
               for(let u of both){
                  B(x+u*2.632,2.423,.33,.187,4.831,.21,brass)
                  tile(x+u*2.632,2.866,.454,.042,2.884,0xf7b743,m.lit)
               }
            }
         })
      }
      for(let [x,z] of tables)G(x,15.706,z,0,()=>{
         cy(0,.394,0,1.147,1.034,.781,cream,14)
         cy(0,.823,0,1.048,1.033,.086,pale,14)
         cy(0,1.27,0,.131,.086,.844,brass,8)
         for(let j=0;j<28;j++){
            let t=j*2.39,d=.263*sqrt(r())
            gem(d*cos(t),1.783+.115*r(),d*sin(t),.137,.129,.135,[cream,red,pale,0xfddaac][j%4])
         }
         for(let j=0;j<6;j++)G(0,0,0,j*tau/6,()=>{
            cy(0,.868,.806,.171,.166,.034,white,8)
            B(.199,1.112,.658,.048,.402,.049,cream)
            tile(.199,1.348,.692,.045,.121,0xffcf7d,m.lit)
            B(0,.463,1.383,.497,.089,.518,oak)
            for(let u of both){
               B(.211*u,.514,1.587,.042,.973,.042,brass)
               B(.211*u,.229,1.197,.042,.457,.042,brass)
            }
            B(0,.916,1.588,.503,.038,.047,brass)
            B(0,.781,1.588,.474,.046,.042,brass)
         })
      })
      for(let i=0;i<4;i++){
         let z=N+(i+.5)*D,h=zRoof(V)-16.667
         G(V,15.706,z,0,()=>{
            cy(0,h+1.832,0,.024,.024,4.11,brass)
            cy(0,h,0,.553,.539,.138,brass,12)
            for(let j=0;j<9;j++)G(0,0,0,j*tau/9,()=>{
               B(0,h,.791,.054,.068,.717,brass)
               B(0,h-.324,1.081,.071,.695,.073,brass)
               tile(0,h-.538,1.13,.11,.382,0xffcf78,m.lit)
               gem(0,h-.763,1.088,.11,.253,.099,light)
            })
         })
      }
      G(V,15.706,Z,0,()=>{
         B(0,-1.184,.534,4.648,2.355,1.064,light)
         for(let j=0;j<5;j++)B(0,-1.17-(j+1)*.122,1.117+j*.379,4.621,2.337,.393,tan)
         B(0,3.186,1.344,5.559,.303,2.884,dk)
         sign(2,0,3.208,2.797,4.732,.478,cream)
      })
   }
   function paving(){
      if(far)return
      const grid=(u,v,x,z,w,d,c,off=.061)=>{
         let n=Math.ceil(w/2.5),m0=Math.ceil(d/2.5)
         const point=(i,j)=>{
            const a=x+(i/n-.5)*w,b=z+(j/m0-.5)*d
            return [a,ground(a,b)+off,b]
         }
         for(let i=0;i<n;i++)for(let j=0;j<m0;j++){
            let a=point(i,j),b=point(i,j+1),f=point(i+1,j+1),d0=point(i+1,j)
            let C=i%u===0||j%v===0?c:0xc7c0b0
            quad(a,b,f,d0,C,m.stone,1,1)
         }
      }
      grid(4,4,2.418,24.932,21.393,20.111,0xaba597)
      grid(2,4,34.443,16.939,42.671,4.074,0xaaa397)
      grid(3,2,65.666,25.727,36.323,19.246,0xb1a793)
      if(!near)return
      // Low granite planter and handrail at the southwest corner.
      function planter(x,z,w){
         G(x,ground(x,z),z,0,()=>{
            B(0,.337,0,w,.835,1.978,stone)
            B(0,.762,0,w+.159,.138,2.111,light)
            B(0,.841,0,w-.366,.111,1.628,oak)
            for(let j=0;j<w*1.93;j++){
               let X=(j+.5)/1.93-w/2
               gem(X,.983,.101,.501,.322,.72,j%2?0x4e6b29:0x3e4a21)
               for(let t of both)gem(X,1.194,.487*t,.136,.146,.141,j%2?red:0xf4cd31)
            }
            for(let j=-1;j<=1;j++){
               let X=j*w*.262
               cy(X,1.637,0,.489,.132,1.481,0x2a451d,8)
               cy(X,2.314,0,.281,.018,.774,0x456029,7)
            }
         })
      }
      planter(-3.87,20.881,6.411)
      planter(13.066,33.053,8.461)
      for(let [x,z] of [[-3.186,20.859],[10.702,33.055],[49.597,31.053],[72.617,35.367]]){
         G(x,ground(x,z),z,0,()=>{
            cy(0,.267,0,.272,.131,.712,metal)
            cy(0,2.26,0,.103,.071,3.652,metal)
            for(let j=-1;j<=1;j++){
               let y=4.212-.546*abs(j)
               if(j)beam([0,3.22,0],[j*.418,y,0],.071,.077,iron)
               cy(j*.422,y+.164,0,.163,.244,.389,m.lit,8)
               cy(j*.422,y+.412,0,.303,.121,.14,metal,8)
               gem(j*.422,y+.526,0,.069,.163,.074,brass)
            }
         })
      }
      // Paired lawns flanking the walk to the event hall.
      for(let [x,w] of [[51.104,6.477],[62.558,6.897]]){
         let y=ground(x,26.749)
         B(x,y+.223,26.749,w,.751,7.431,trim)
         B(x,y+.608,26.749,w+.072,.142,7.584,light)
         B(x,y+.69,26.749,w-.435,.096,7.013,0x546527)
         for(let j=0;j<11;j++)for(let t of both){
            gem(x+.26*r()+t*(w/2-.636),y+.883,23.592+.609*j,.543,.441,.58,j%2?0x64702a:0x475623)
            gem(x+t*(w/2-.579),y+1.16,23.67+.609*j,.119,.132,.103,0xd5844c)
         }
      }
      for(let [x,z] of [[-5.763,31.366],[58.189,33.471],[44.71,35.597],[73.312,30.404]]){
         G(x,ground(x,z),z,0,()=>{
            cy(0,.542,0,.213,.223,1.052,dk)
            cy(0,1.059,0,.242,.254,.115,iron)
            cy(0,.946,0,.231,.231,.054,light)
         })
      }
   }
   function retail(){
      const h=6.11,lo=ground(29.932,25.95)
      G(29.932,lo,26.455,0,()=>{
         B(0,1.246,0,32.83,7.775,13.284,0x3e2421)
         B(0,h+.11,0,34.714,.346,15.849,0x6d7070)
         B(0,h-.123,0,34.377,.246,15.816,red)
         if(far)return
         for(let t of both){
            G(t*16.815,0,0,t*half,()=>store(14.337,t<0))
            G(0,0,t*7.193,t>0?0:pi,()=>store(33.626,t>0))
         }
         function store(w,entry){
            B(0,.238,0,w,.499,.211,stone)
            B(0,3.147,0,w,5.488,.048,m.glass)
            for(let y of [2.842,4.317,5.834])B(0,y,.066,w,.074,.173,iron)
            const n=Math.ceil(w/1.49)
            for(let j=0;j<=n;j++){
               let x=(j/n-.5)*w
               B(x,2.891,.086,.059,5.879,.149,metal)
               if(!near)continue
               if(entry&&abs(x)<2.609){
                  B(x,1.558,.128,.079,2.781,.112,light)
                  B(x,1.14,.233,.051,.676,.072,brass)
               }
               if(j===n)continue
               let a=x+w/(2*n)
               B(a,3.876,-.189,w/n-.083,3.971,.063,j%3===0?0xf4c65c:0xc68736)
               for(let k=0;k<3;k++){
                  tile(a,2.447+k*1.36,-.126,w/n-.109,.038,white,m.lit)
                  if(k===0)B(a,1.146,-.097,w/n-.118,1.156,.091,j%3?red:stone)
               }
            }
            if(entry){
               B(0,3.913,.211,7.139,1.674,.26,red)
               sign(1,0,3.974,.355,6.323,1.561)
               if(near){
                  B(0,2.708,.205,4.268,.127,.279,light)
                  B(0,.238,.243,4.331,.164,.219,light)
               }
            }
         }
      })
   }
   function tennis(){
      const y=12.133
      G(140.178,y,3.796,0,()=>{
         const n=far?8:18
         for(let j=0;j<n;j++){
            let a=pi*j/n,q=a+pi/n
            const point=(x,t)=>[x,.072+15.98*sin(t),26.779*cos(t),.767+sin(t)*.167]
            quad(point(-37.928,a),point(37.928,a),point(37.928,q),point(-37.928,q),white,far?null:m.fabric,3.586,.644)
            for(let t of both){
               let x=t*37.936,p=[x,.011,0]
               quad(p,point(x,a),point(x,q),p,white,far?null:m.fabric)
            }
            if(near)for(let k=-6;k<=6;k++)beam(point(k*5.571,a),point(k*5.571,q),.071,.092,light)
         }
         B(0,-1.773,0,75.877,4.166,53.433,light)
         if(far)return
         B(0,1.222,26.147,75.968,4.918,1.133,stone)
         B(-31.493,2.475,26.594,9.317,4.289,2.756,0x243c36)
         B(-31.493,4.451,27.421,9.451,.403,2.648,metal)
         sign(4,-31.493,3.661,27.994,7.887,.889)
         sign(5,-31.493,2.959,27.994,5.887,.553)
         for(let t of both){
            B(-31.493+t*.822,1.481,28.018,1.489,2.149,.158,k.finish('glass'))
            B(-31.493+t*.224,1.451,28.188,.059,.749,.071,brass)
         }
         for(let j=0;j<19;j++){
            let x=-36+j*4
            B(x,2.991,26.731,.077,5.661,.09,metal)
            if(near)for(let k=0;k<3;k++)B(x,2.676+k*1.467,26.762,4.005,.051,.061,iron)
         }
      })
   }
   // 35 Sutton Place. Two apartment bars joined by a narrower service
   // spine. The east loggias face the river just south of Queensboro.
   // Reference https://www.cityrealty.com/nyc/beekman-sutton-place/35-sutton-place/review/5270
   function suttonOwners(w,h,lo){
      const decks=window.CityLandmarkRoofs?.(k,lod,true),id=bins[10]
      const rows=19,top=h-.293,floorH=(top-lo)/rows,skin=0xcfc1ac
      function volume(x,z,a,b,base,y,c){
         if(decks)decks.box(x,z,a,b,base,y,c,id,{plant:false,zinc:base>0})
         else B(x,(base+y)*.5,z,a,y-base,b,c)
      }
      // Follow the two light courts all the way to the roof. Avoid the
      // former full rectangular cap over their open ends.
      volume(0,-8.214,w,16.4,-2.30,h,skin)
      volume(0,-37.059,w-.114,15.987,-2.425,h,skin)
      volume(0,-22.73975,13.021,12.6515,-2.419,h,0xb2a591)
      volume(.94,-27.21,8.187,10.34,h-.07,h+3.37,0xcabda7)
      B(.94,h+3.415,-27.21,8.346,.109,10.54,0x968e80)
      if(!far){
         volume(-2.1,-8.84,5.87,4.36,h-.04,h+1.99,stone)
         for(let x of [-3.81,-1.02])B(x,h+1.01,-6.61,2.031,1.263,.186,dk)
      }
      function rise(width,main=false,river=false){
         const W=width-.155
         if(!decks?.panel(0,(lo+top)*.5,.042,W,top-lo,rows,id,5,main?18:17))
            F(0,(lo+top)*.5,.042,W,top-lo,skin)
         if(!main||river){
            B(0,lo*.405,.08,width-.106,lo*1.189,.197,0x978c7e)
            if(!far)decks?.panel(0,lo*.51,.193,W-.51,lo*.839,1,id,5,27)
         }
         B(0,h-.037,.043,width,.49,.315,skin)
         if(far)return
         B(0,h+.231,.061,width+.061,.082,.438,0x878174)
         if(!main&&!near)return
         // Rose-colored header brick under a thin pale sill band.
         for(let i=0;i<rows;i++){
            const y=lo+i*floorH
            F(0,y+.082,.073,W,.299,0xb99d90)
            if(main){
               F(0,y+.521,.096,W,.098,0xe4d5bd)
               if(near)for(let j of [-1,1]){
                  if(river&&j>0)continue
                  const x=j*W*.3
                  F(x,y+1.349,.12,.521,1.619,0x80786b)
                  for(let l=0;l<6;l++)F(x,y+.693+.245*l,.131,.519,.109,0xb9b2a6)
               }
            }
         }
      }
      G(0,0,-.014,0,()=>rise(w,true))
      G(0,0,-45.0525,pi,()=>{
         const W=w-.114
         rise(W,true,true)
         // Twin stacked loggias. Three panels and a warm metal handrail.
         for(let x of [0,(W-.155)*.3]){
            // Sliding doors replace exactly two apartment bays, with deep
            // masonry nibs at the edges and a shadowed bronze head track.
            if(!far){
               const frame=5.019
               decks?.panel(x,(lo+top)*.5,.183,frame,top-lo,rows,id,7,26)
               for(let t of both)B(x+t*2.537,(lo+top)*.5,.237,.162,top-lo,.313,0xcbbcaa)
            }
            for(let j=0;j<rows;j++){
               const y=lo+j*floorH
               if(far){F(x,y+.147,.94,5.393,.267,0x918877);continue}
               B(x,y,.891,5.414,.177,1.827,0xaea599)
               F(x,y+.048,1.838,5.409,.117,0xd4c6ae)
               if(near)B(x,y+floorH-.211,.264,4.972,.236,.186,0x847865)
               B(x,y+1.105,1.746,5.367,.048,.068,0xa89a80)
               F(x,y+.621,1.735,5.268,.909,m.glass)
               if(!near)continue
               for(let t of both){
                  B(x+t*2.638,y+1.102,.93,.043,.047,1.629,0x9b927b)
                  F(x+t*2.622,y+.617,.932,1.563,.924,m.glass,t*half)
               }
               for(let a=-1.5;a<=1.5;a++)B(x+a*1.753,y+.578,1.731,.041,1.027,.049,0x776f64)
               if((j+(x>0?2:0))%5===1){
                  B(x-1.71,y+.293,1.379,1.27,.383,.374,0x575144)
                  B(x-1.71,y+.536,1.379,1.171,.209,.321,0x55593b)
               }
            }
         }
      })
      for(let side of both){
         for(let [a,z,b] of [[w,-8.214,16.4],[w-.114,-37.059,15.987],[13.021,-22.73975,12.6515]])
            G(side*a*.5,0,z,side*half,()=>rise(b))
         if(!far)for(let [a,z,turn] of [[w,-16.414,pi],[w-.114,-29.0655,0]]){
            const aw=(a-13.021)*.5
            G(side*(6.5105+aw*.5),0,z,turn,()=>rise(aw))
         }
      }
      decks?.finish(true)
   }
   function neighbors(){
      const window=k.finish('glass')
      for(let [x,z,rot,w,d,h,n,num,c] of [
         [-566.523,-44.088,.0098,22.937,26.779,24.04,6,40,0xa7794e],
         [-540.063,-44.373,.0098,29.866,29.194,23.594,5,41,0x8f583a],
         [-520.954,-43.502,.0098,8.123,26.787,23.491,6,42,0x884e34],
         [-795.253,-41.151,.0098,8.053,31.358,21.982,5,37,0x9d715b],
         [-787.456,-41.207,.0098,7.581,17.087,13.709,4,38,0xa57e65],
         [-779.786,-41.266,.0098,7.539,18.524,16.812,4,32,0x94482d],
         [-772.162,-41.315,.0098,7.54,18.625,17.436,4,39,0x864433],
         [-555.435,53.813,pi+.035,7.237,19.329,16.874,4,44,0x916744],
         [-449.661,53.126,pi+.006,5.949,21.034,15.579,4,43,0xa46c41],
         [-389.289,85.319,-half+.004,5.103,16.151,13.991,4,36,0x8d4835],
         [-389.204,90.659,-half+.004,5.347,11.489,14.204,4,35,0x94422a],
         [-389.273,67.604,-half+.004,30.022,45.17,57.49,18,34,0xbcb3a4]
      ]){
         const home=num===34,bar=num===32,small=w<9,store=num===32||num===38||num===39
         let no=home?10:small?w<6?2:3:floor(w/2.687)
         let y=ground(x-S,z),lobby=home?4.169:store?3.74:3.991
         G(x-S,y,z,rot,()=>{
            if(home)suttonOwners(w,h,lobby)
            else B(0,h/2-1.251,-d/2,w,h+2.502,d,c)
            if(!home)B(-w*.216,h+.982,-d*.56,w*.263,2.187,3.671,trim)
            if(far)return
            if(!home){
               B(0,h+.019,-d/2,w+.196,.379,d+.346,shade)
               B(0,h+.257,-d/2,w-.261,.113,d-.384,dk)
               B(0,h-.511,.107,w+.121,.627,.433,dk)
               B(0,h-.781,.159,w+.143,.151,.572,light)
            }
            function face(width,count,side){
               const W=width/count,H=(h-lobby-.49)/(n-1)
               tile(0,h/2-.649,.024,width,h+1.171,c,m.stone,0,0,width/2.073,h/1.159)
               for(let i=0;i<count;i++){
                  let u=(i-(count-1)*.5)*W,sw=W*.541
                  for(let j=0;j<n-1;j++){
                     let Y=lobby+H*(j+.467),v=H*.559
                     F(u,Y,.107,sw+.191,v+.122,dk)
                     F(u,Y,.128,sw,v,window)
                     if(!near)continue
                     F(u,Y,.142,sw+.06,.087,light)
                     B(u,Y-v*.5-.086,.155,sw+.367,.166,.324,light)
                     if(r()<.31)F(u,Y+v*.29,.172,sw-.069,v*.359,cream)
                     if(!side&&r()<.14)B(u,Y-v*.5+.156,.293,.741,.327,.512,stone)
                  }
                  if(!near||side)continue
                  for(let j=0;j<4;j++)B(u+(j-1.5)*W*.22,h-.319,.313,.134,.304,.233,trim)
               }
            }
            if(!home)face(w,no,false)
            if(!home&&near&&(!small||num===39||num===37))for(let t of both)G(t*w/2,0,-d/2,t*half,()=>face(d,roundCols(d),true))
            B(0,1.438,.049,w,4.684,.318,home?dk:trim)
            B(0,lobby-.097,.191,w+.024,.261,.523,home?dk:stone)
            for(let i=0;i<no;i++){
               const X=(i-(no-1)*.5)*w/no
               F(X,1.71,.273,w/no-.287,2.702,window)
               if(!near)continue
               B(X-w/no*.5,.992,.286,.218,4.363,.207,home?trim:stone)
               F(X,2.587,.311,w/no-.167,.088,iron)
               F(X,.269,.296,w/no-.34,.379,home?black:dk)
            }
            if(!near)return
            const door=small?1.616:2.48
            B(0,1.251,.347,door,2.561,.136,home?dk:oak)
            for(let j of both){
               F(door*.224*j,1.539,.426,door*.413,1.736,window)
               B(door*.064*j,1.146,.498,.041,.517,.074,brass)
               B((door*.5+.132)*j,1.279,.31,.239,2.831,.383,light)
            }
            if(home||!small){
               const canopy=home?0x393d41:0x2f4336
               B(0,2.977,2.133,3.739,.317,3.967,canopy)
               for(let j of both){
                  B(1.79*j,1.271,4.018,.058,3.267,.063,light)
                  B(0,2.723,2.133,.083,.09,3.843,brass)
                  if(home)G(1.881*j,2.972,2.118,half*j,()=>sign(31,0,0,.02,2.78,.265,cream))
               }
               sign(num,0,2.977,4.143,1.804,.302)
            }else if(bar){
               B(0,3.173,.315,w-.151,.982,.38,0x51453b)
               sign(32,0,3.184,.527,6.889,.897,light)
               sign(33,2.349,1.632,.327,1.959,.317,cream)
               B(-2.864,3.755,1.021,.081,.071,1.417,iron)
               B(-2.864,3.219,1.366,.107,1.042,.815,cream)
               for(let t of both)G(-2.864,3.219,1.366,t*half,()=>sign(32,0,0,.064,.79,.32,oak))
            }else sign(num,0,2.971,.362,1.868,.438,cream)
            if(small&&(num>=37||bar)){
               for(let j=0;j<n-1;j++){
                  let Y=lobby+j*(h-lobby-.49)/(n-1)
                  B(0,Y,.679,w-.717,.113,1.234,iron)
                  B(0,Y+.884,1.281,w-.674,.057,.057,iron)
                  for(let i=-10;i<=10;i++)B(i*(w-.716)/20,Y+.417,1.286,.028,.896,.042,iron)
                  if(j===n-2)continue
                  for(let t of both)beam([-1.878,Y,.886+t*.281],[1.871,Y+(h-lobby-.49)/(n-1),.886+t*.281],.099,.082,iron)
                  for(let i=0;i<12;i++)B(-1.878+i*.319,Y+i*(h-lobby-.49)/(n-1)/12,.886,.342,.061,.677,iron)
               }
            }
         })
      }
      function roundCols(w){return Math.round(w/3.512)}
   }
   function lamp(){
      const copper=0x478676,patina=0x73a793,verdigris=0x306356
      G(-832.517-S,ground(-832.517-S,10.564)-.145,10.564,-.32,()=>{
         B(0,.812,0,3.276,2.766,3.282,stone)
         cy(0,4.512,0,.559,.39,4.89,copper,far?6:12)
         if(far)return
         for(let [y,w,h] of [[.247,3.607,.337],[1.461,3.446,.234],[1.812,3.454,.511],[2.134,3.337,.223],[2.341,3.054,.21]])B(0,y,0,w,h,w,y===2.341?copper:light)
         for(let [y,a,b,h,c] of [[2.61,1.398,.918,.457,patina],[2.917,1.178,.801,.26,copper],[3.394,.774,.717,.886,verdigris],[3.591,.911,.817,.232,patina],[3.916,.663,.424,.44,copper],[4.257,.512,.517,.154,verdigris],[6.823,.52,.56,.133,patina],[7.137,.531,.91,.539,verdigris],[7.476,.593,.574,.737,patina],[7.93,.669,.375,.379,copper],[8.438,.368,.248,.692,patina]])cy(0,y,0,a,b,h,c,12)
         if(!near)return
         for(let i=0;i<16;i++)G(0,0,0,tau*i/16,()=>{
            B(0,5.304,.426,.084,2.963,.092,patina)
            gem(0,3.418,.796,.15,.249,.143,patina)
            gem(0,7.117,.671,.189,.439,.171,copper)
         })
         for(let j=0;j<4;j++)G(0,0,0,pi/4+half*j,()=>{
            beam([0,6.932,.322],[0,7.667,1.115],.143,.199,copper)
            beam([0,7.718,.343],[0,7.706,1.136],.121,.132,patina)
            cy(0,7.679,1.119,.082,.132,.867,copper,8)
            cy(0,8.123,1.119,.196,.229,.159,verdigris,8)
            k.sphere(0,8.435,1.119,.316,.326,.318,white)
            gem(0,7.163,1.112,.152,.317,.151,verdigris)
         })
         k.sphere(0,8.868,0,.403,.414,.399,white)
         // Low curved granite railing at the bridge approach.
         for(let j=0;j<6;j++){
            const X=2.81+j*2.36
            B(X,.533,0,2.348,1.145,.623,stone)
            B(X,1.123,0,2.334,.157,.761,light)
            if(j%2)B(X-1.165,.684,0,.667,1.522,.829,trim)
         }
      })
   }
   function rampDetails(){
      if(far)return
      // Over the approach road, stainless steel below green signage.
      for(let [s,z,r,name] of [[-819.238,15.482,-1.218,46],[-742.268,33.729,-1.329,47]]){
         G(s-S,ground(s-S,z),z,r,()=>{
            cy(0,2.724,0,.117,.087,5.986,trim,8)
            B(0,4.866,.103,3.471,1.388,.103,white)
            B(0,4.871,.168,3.406,1.318,.077,0x155743)
            sign(45,0,5.086,.218,2.956,.538,white)
            sign(name,0,4.587,.219,2.747,.369,white)
         })
      }
      if(!near)return
      // Granite-clad bridge return and entrance plaque.
      G(-7.051,0,-4.012,-half,()=>{
         tile(0,21.806,.083,36.015,15.983,stone,m.stone)
         for(let j=-3;j<=3;j++){
            let x=j*4.993
            B(x,22.235,.177,.871,15.281,.569,trim)
            B(x,16.357,.251,1.21,1.622,.763,light)
            for(let y of [17.128,21.277,27.633])B(x,y,.311,1.112,.279,.774,stone)
         }
         for(let j=-3;j<3;j++)tile((j+.5)*4.993,24.461,.132,3.512,5.459,white,m.panel)
         B(11.376,18.716,.162,4.568,.943,.224,metal)
         sign(3,11.376,18.732,.282,4.172,.763,cream)
      })
   }
   G(b.x,0,b.z,b.ry,()=>G(X,0,0,0,()=>{
      market();grocery();eventRoom();paving();retail();tennis();neighbors();lamp();rampDetails()
   }))
   Q.dispose();jewel.dispose()
 }
 window.Landmarks ||= {}
 window.Landmarks.sutton={bins,lon:-73.96097071447093,lat:40.75965433060009,north:29.519806,w:356,depth:215,h:84,
  absoluteY:true,ignoreBins:bins.slice(0,3),init,walk,block,maskTree,build}
})()

