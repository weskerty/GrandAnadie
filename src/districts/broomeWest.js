'use strict'
// Broome Street, east side of Broadway to west side of Lafayette.
// Contours in world metres. The first segment always faces the camera
// when viewed from Broome. See research/broomeWest.md for survey sources.
;(()=>{
 const pi=Math.PI,tau=pi*2,{cos,sin,abs}=Math,sides=[-1,1],cache=new WeakMap()
 const chalk=0xe4dccc,buff=0xc9b89e,clay=0x9e4c39,red=0x8d4639,iron=0x282629
 const soot=0x191c20,sage=0x778682,pewter=0x8a8880,gold=0xb88c47,glass=0x384148,wine=0x6b1e25
 const cast=0x554e51,white=0xe8e7dd,fawn=0xb49f83,silver=0xb4b6b7
 // number, BIN, shell height, street height, stories, bays, return side
 // and bays, material, field, trim, frame, ground frame, display program,
 // ground height, fire escape fractions on main / return, contour
 const rows=[
 [488,0,22.9,22.9,5,13,0,0,'arc',chalk,0xece1ca,0x4d483e,0x756c60,'tailor',4.65,[.29],[],[[172.51,.035],[202.3,.035]]],
 [438,1007241,21.67,21.67,5,3,0,0,'hood',0xc88781,0x41413f,iron,0x782629,'tools',4.51,[.59],[],[[202.31,-.089],[209.6,-.73],[209.89,-34.16],[202.31,-34.28]]],
 [436,1090398,30.78,26.88,6,6,1,10,'steel',0xb6c0c4,silver,0x454b4f,0x5d6162,'gallery',5.33,[],[],[[209.61,-.73],[231.13,-1.9],[230.93,-36.89],[221.16,-37.05],[221.04,-30.07],[209.96,-29.91]]],
 [430,1007226,22.31,21.58,5,3,-1,11,'queen',clay,0x342e30,iron,soot,'bar',4.62,[],[.476],[[245.17,-2.63],[253.09,-3.16],[253.28,-30.14],[245.37,-30.2]]],
 [428,1081554,24.11,23.54,5,6,0,0,'marble',0xe2d6bb,chalk,0x55524d,0xddd0b8,'design',5.09,[.752],[],[[253.09,-3.16],[268.47,-4.2],[268.67,-31.39],[260.84,-31.44],[260.83,-30.43],[253.89,-37.27],[245.42,-37.32],[245.37,-30.2],[253.28,-30.14]]],
 [424,1007224,27.66,27.66,7,3,0,0,'pier',0xb28a68,0xcfbea1,0x45352d,0x313333,'tailor',4.46,[],[],[[268.47,-4.2],[276.47,-4.74],[276.68,-34.93],[268.69,-34.99]]],
 [416,1007223,32.28,30.7,7,12,1,17,'arcade',0xa35c41,0x9c6d53,0x41362e,0xc4914d,'market',4.96,[],[.54],[[276.47,-4.74],[306.65,-6.76],[306.94,-48.37],[276.78,-48.57],[276.69,-36.44],[291.44,-36.34],[291.4,-31.38],[276.66,-31.48]]],
 [437,0,26.149,26.149,6,12,0,0,'triple',0x944536,0xd7c6ae,0x3f3432,0x523932,'tailor',4.65,[],[],[[202.3,19.967],[172.51,19.967]]],
 [435,1007014,24.45,24.45,5,3,0,0,'gothic',0xb39b83,0xd7bda3,0x544337,0x513d32,'gallery',4.85,[.62],[],[[207.41,20.19],[202.31,20.487],[202.31,51.76],[207.61,51.7]]],
 [433,1007015,18.19,18.19,4,3,0,0,'iron',0x84918b,0x646f6f,0x475151,0x81918e,'tea',5.19,[.6],[],[[215.53,19.72],[207.41,20.19],[207.61,51.7],[215.74,51.62]]],
 [431,1007016,19.74,16.24,4,3,0,0,'hotel',0xb56247,0x8b5643,soot,soot,'hotel',5.35,[],[],[[222.97,19.29],[215.53,19.72],[215.63,34.93],[223.07,34.88]]],
 [429,1007017,23.33,23.33,5,3,-1,11,'brownstone',0xbcaa92,0xc5ad91,0x625345,0xe1d3b5,'gallery',5.06,[],[.36,.74],[[231.07,18.82],[222.97,19.29],[223.18,51.55],[231.28,51.47]]],
 [425,1007020,33.89,26.279,5,6,1,12,'grec',0x4a484b,cast,0x241f25,0x585251,'atelier',5.91,[],[.545],[[260.65,17.97],[245.94,18.88],[245.92,54.23],[259.5,54.23],[259.5,49.95],[260.63,49.95]]],
 [423,1007021,30.5,30.5,7,3,0,0,'terra',red,0xae6248,0x432c2a,0x5f5046,'tailor',4.91,[],[],[[268.51,17.48],[260.65,17.97],[260.63,49.95],[268.49,49.96]]],
 [419,1079136,31.5,24.92,5,6,0,0,'tulip',0xbab7ae,0xc4bdb1,0x515056,0x1e1b20,'fashion',5.58,[],[],[[283.12,16.58],[268.51,17.48],[268.49,49.96],[276.03,49.96],[276.04,48.23],[283.1,48.23]]],
 [417,1007022,5.57,5.57,1,1,0,0,'power',0x9f7859,0x88684d,0x504339,iron,'power',5.57,[],[],[[299.05,15.59],[283.12,16.58],[283.1,41.7],[299.04,41.7]]],
 [413,1007023,18.31,18.31,5,2,-1,6,'modern',0xc4a47f,0x857061,0x303738,0x9a553d,'beauty',4.19,[],[],[[306.24,15.14],[299.05,15.59],[299.03,49.81],[306.22,49.81]]]
 ].map(([id,bin,H,h,f,n,end,endBays,type,masonry,trim,sash,base,style,gh,fires,secondary,ring])=>({id,bin,H,h,f,n,end,endBays,type,masonry,trim,sash,base,style,gh,fires,secondary,ring}))
 const bins=rows.filter(b=>b.bin).map(b=>String(b.bin))
 const angle=([x,z],[u,v])=>Math.atan2(z-v,u-x)
 const makePoint=(x,z,r,u,v)=>[x+cos(r)*u+sin(r)*v,z-sin(r)*u+cos(r)*v]
 const portals={433:[1,2.48],419:[4,2.26],416:[10,3.262]}
 const walls=[],entries=[]
 let champers=-1
 for(const b of rows){
   if(!b.bin)continue
   let poly=b.ring.slice()
   const p=portals[b.id]
   if(p){
     const [[x,z],[u,v]]=poly,a=angle(...poly),pitch=Math.hypot(x-u,z-v)/b.n,mid=(p[0]+.5)*pitch,h=pitch*.367
     entries.push([x-239,z-8,cos(a),sin(a),mid,h,p[1]])
     // The door is open to a shallow display vestibule behind the glass.
     poly.splice(1,0,...[[mid-h,0],[mid-h,-p[1]],[mid+h,-p[1]],[mid+h,0]].map(([i,j])=>makePoint(x,z,a,i,j)))
   }
   // The live Champers room provides its own ground-floor ring. Keep the
 // closed ring when running the standalone architectural preview.
 if(b.bin===1007226){champers=walls.length}
 walls.push(poly.map(([x,z])=>[x-239,z-8]))
 }
 function walk(x,z){
   for(const [u,v,c,s,mid,half,d] of entries){
     const a=(x-u)*c-(z-v)*s-mid,b=(x-u)*s+(z-v)*c
     if(abs(a)<half&&b<=.35&&b>=-d)return .093
   }
   return null
 }
 const labels=['488 BROADWAY','O.K. HARDWARE','KEYS   •   TOOLS   •   PAINT','42 CROSBY','CHAMPERS','SOCIAL CLUB','R O B I N A    B E N S O N','DESIGN HOUSE','INDOCHINO','EATALY','VINI','PANE','PASTA','CAFFÈ','BUCK MASON','435','HARNEY & SONS','FINE TEAS','The Broome','431','429','425','423','FLYING SOLO','419','421','Ceremonia','413','NO PARKING','DANGER','HIGH VOLTAGE','200 LAFAYETTE','CROSBY STREET','SOHO   NEW YORK','B R O O M E   S T R E E T','OPEN','ATELIER','G A L L E R Y','L I N E N','STUDIO','B U O N G I O R N O','TO GO','MARKET','RESTAURANT','MERCATO','426','428','430','438','416','424','433','437','39','HOTEL','LAFAYETTE','42','41','NEW YORK CITY TRANSIT','417','EXIT','FIRE DEPARTMENT','486','1894']
 const cap={488:0,438:1,436:3,430:4,428:6,424:8,416:9,437:14,435:15,433:16,431:18,429:20,425:21,423:22,419:23,413:26}
 function textures(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const {T}=k,r=k.rng(1007017),widths=[]
    const letters=k.paintSteps(1536,1024,function* lettering(c){
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
       for(const [i,s] of labels.entries()){
          c.font=([1,8,9,23,28,29,30,58].includes(i)?'bold 45px Arial':[4,5,14,16,18,26,33].includes(i)?'47px Georgia':'500 43px Arial')
          const w=Math.min(369,Math.ceil(c.measureText(s).width)+4)
          widths.push(w)
          c.fillText(s,192+384*(i%4),32+64*(i>>2),w-2)
          yield
       }
    })
    const brick=k.paintSteps(768,512,function* brickwork(c){
       const line=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
       line(0,0,768,512,'#c5baac')
       for(let j=0;j<40;j++)for(let i=-1;i<24;i++){
          if(i===-1&&j&&j%4===0)yield
          const x=(i+j%2*.5)*32,y=j*12.8
          const w=31.21-r()*.7,h=11.98-r()*.45,v=172+r()*82|0
          line(x,y,w,h,'rgb('+[v,v-.5-r()*9,v-1-r()*11].join(',')+')')
          line(x,y,w,1,'#2c17133c');line(x,y+h-.89,w,1,'#fff6e441')
          for(let m=0;m<8;m++)line(x+r()*24,y+r()*10,r()*7,1.15,'#503d321e')
       }
    })
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    const panes=k.paintSteps(1536,768,function* upperWindows(c){
       for(let j=0;j<12;j++){
          c.save();c.translate((j%6)*256,Math.floor(j/6)*384);c.beginPath();c.rect(0,0,256,384);c.clip()
          const shade=[0,0,0,0,70,114,178,64,277,0,338,11][j]
          const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
          const g=c.createLinearGradient(0,0,0,384)
          g.addColorStop(0,'#14151a');g.addColorStop(.73,j===1?'#664630':'#252428');g.addColorStop(1,'#171618')
          rect(0,0,256,384,g)
          for(let i of sides){
             let w=22+46*r(),x=i===1?256-w:0
             rect(x,0,w,384,j%2?'#f2e6c728':'#fff4e308')
             for(let u=0;u<w;u+=5+r()*7)rect(x+u,0,3,384,i===1?'#ffffff12':'#1313152c')
          }
          if(j%3===1)rect(44,122,138,3,'#f5d593ad')
          if(shade){
            rect(0,0,256,shade,j%2?'#a79a84':'#c1bcae')
            for(let y=0;y<shade;y+=5)rect(0,y,256,1.3,'#251d1d5b')
            rect(0,shade,256,4,'#8a806c')
          }
          rect(0,0,256,12,'#100c1070');rect(247,0,9,384,'#13121660')
          c.restore()
          yield
       }
    })
    const m={
       print:new T.MeshBasicMaterial({map:letters,vertexColors:true,alphaTest:.25,side:T.DoubleSide}),
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,bumpMap:brick,bumpScale:.019,roughness:.91}),
       window:new T.MeshBasicMaterial({map:panes}),
       glass:new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false}),
       light:new T.MeshBasicMaterial({color:0xffde99,toneMapped:false}),
       room:new T.MeshStandardMaterial({vertexColors:true,emissive:0x422d20,roughness:.79,side:T.DoubleSide}),
       detail:new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide}),
       widths
    }
    for(const mat of [m.light,m.print,m.glass])mat.userData.noShadow=true
    for(const mat of [m.glass,m.window]){
       const see=mat===m.glass
       mat.customProgramCacheKey=()=>see?'bw-shop':'bw-loft'
       mat.onBeforeCompile=s=>{
          const a='varying vec3 broomePt; varying vec3 broomeN;\n'
          s.vertexShader=a+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            broomePt=(modelMatrix*vec4(position,1.)).xyz;
            broomeN=mat3(modelMatrix)*normal;`)
          s.fragmentShader=a+s.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            vec3 sight=normalize(cameraPosition-broomePt),n=normalize(broomeN);
            vec3 r=reflect(-sight,n);
            float f=clamp(dot(n,sight),.08,1.);
            vec3 pt=broomePt+r*mix(20.,13.6,abs(n.x))/f;
            vec2 q=vec2(pt.x*n.z-pt.z*n.x,pt.y);
            float lot=fract(sin(floor(q.x/8.6)*47.41)*709.2);
            vec2 win=vec2(q.x*.36,q.y*.237);
            vec2 v=abs(fract(win)-.5);
            vec2 a=min(fwidth(win)+.021,vec2(.22));
            vec2 light=1.-smoothstep(vec2(.278,.342)-a,vec2(.278,.342)+a,v);
            vec3 facade=mix(vec3(.28,.114,.067),vec3(.39,.361,.311),lot);
            facade*=1.-.21*smoothstep(.41,.485,v.y);
            facade=mix(facade,vec3(.063,.087,.102),light.x*light.y);
            vec3 sky=mix(vec3(.92,1.,1.11),vec3(.19,.444,.765),smoothstep(.05,.94,r.y));
            vec3 view=mix(vec3(.112,.107,.103),mix(facade,sky,smoothstep(16.+lot*17.,17.+lot*17.,q.y)),smoothstep(-.4,1.4,q.y));
            float strength=.16+.58*pow(1.-f,2.31);
            ${see?'diffuseColor=vec4(view,strength);':'diffuseColor.rgb=mix(diffuseColor.rgb,view,strength+.076);'}
          `)
       }
    }
    k.phases(function publishBroome(){cache.set(k.shared,m)})
    return m
 }
 function build(k,anchor,lod=0){
   const {T,box:B,group:G,plane:F,rod}=k,near=!lod,far=lod===2,m=far?{}:textures(k),r=k.rng(426)
   const q=new T.PlaneGeometry(),tint=new T.Color()
   q.setIndex([0,1,2,0,2,3])
   q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function patch(p,mat,uv,color=0xffffff){
      if(typeof mat==='number'){color=mat;mat=m.detail||color}
      const a=q.attributes;tint.set(color)
      for(let i=0;i<4;i++){
        a.position.setXYZ(i,...p[i]);a.color.setXYZ(i,tint.r,tint.g,tint.b)
      }
      a.uv.array.set(uv||[0,0,1,0,1,1,0,1]);q.computeVertexNormals()
      k.add(q,mat)
   }
   const tile=(x,y,z,w,h,material,u,v,U,V,color)=>patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],material,[u,v,U,v,U,V,u,V],color)
   function sign(j,x,y,z,w,h,color=chalk){
      const a=(j%4+.5)/4,d=m.widths[j]/3072,v=(15-(j>>2))/16
      tile(x,y,z,w,h,m.print,a-d,v,a+d,v+.0625,color)
   }
   const brick=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.brick,0,0,w/5.13,h/3.21,c)
   function pane(x,y,z,w,h){
     const j=r()*12|0,a=(j%6)/6,b=j<6?.5:0
     tile(x,y,z,w,h,m.window,a+.002,b+.002,a+.164,b+.498)
   }
   function bar(x,y,X,Y,z,d,c){
      const a=Math.atan2(Y-y,X-x),l=Math.hypot(Y-y,X-x)
      F((x+X)/2,(y+Y)/2,z,l,d,c,0,0,a)
   }
   function slope(x,y,X,Y,z,d,depth,c){
      B((x+X)/2,(y+Y)/2,z,Math.hypot(Y-y,X-x),d,depth,c,0,0,Math.atan2(Y-y,X-x))
   }
   function arch(x,y,z,w,h,thick,c,fill){
      const n=near?10:4
      for(let j=0;j<n;j++){
         const point=(i,t)=>[x+(w/2+t)*cos(i*pi/n),y+(h+t)*sin(i*pi/n),z]
         const a=point(j,0),b=point(j+1,0)
         patch([a,b,point(j+1,thick),point(j,thick)],c)
         if(fill)patch([[a[0],y-.013,z-.065],[b[0],y-.013,z-.065],[b[0],b[1],z-.065],[a[0],a[1],z-.065]],fill)
         if(fill&&near&&h>.51&&j%3===1)bar(x,y,a[0],a[1],z-.035,.034,iron)
      }
   }
   function outline(p,lo,h,c){
     const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
     const g=new T.ExtrudeGeometry(shape,{depth:h-lo,bevelEnabled:false})
     g.rotateX(-pi/2).translate(0,lo,0);k.add(g,c);g.dispose()
     if(!far){
       const roof=new T.ShapeGeometry(shape)
       roof.rotateX(-pi/2).translate(0,h+.024,0);k.add(roof,0x635f59);roof.dispose()
     }
   }
   function along(a,b,fn){
     const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
     G(x,0,z,angle(a,b),()=>fn(Math.hypot(a[0]-b[0],a[1]-b[1])))
   }
   function ladder(x,w,start,dy,count,c){
      for(let i=0;i<count;i++){
         const y=start+i*dy,run=.59*w
         B(x,y,.701,w,.086,1.296,c)
         if(!near)continue
         B(x,y+.959,1.321,w,.049,.052,c)
         F(x,y+.236,1.336,w,.034,c)
         for(let j=0;j<=20;j++)F(x+w*(j/20-.5),y+.502,1.348,.024,.906,c)
         for(let s of sides){
           B(x+s*w*.494,y+.955,.699,.046,.046,1.277,c)
           B(x+s*w*.418,y-.431,.694,.072,.074,1.401,c,0,-.587)
           B(x+s*w*.492,y+.498,.706,.034,.954,.044,c)
         }
         if(i>0){
            const a=x-run/2,b=x+run/2
            for(let z of [.172,.793])slope(a,y-dy,b,y,z,.121,.045,c)
            for(let j=1;j<14;j++){
               const X=a+j*run/14,Y=y-dy+j*dy/14
               patch([[X-.14,Y,.181],[X+.14,Y,.181],[X+.14,Y,.785],[X-.14,Y,.785]],c)
               F(X,Y+.414,.796,.025,.911,c)
            }
            bar(a,y-dy+.847,b,y+.847,.804,.042,c)
         }else{
            for(let s of sides)B(x-.52+s*.226,y-.378,1.396,.032,2.859,.048,c)
            for(let j=0;j<10;j++)F(x-.52,y+.927-.291*j,1.42,.476,.038,c)
         }
      }
   }
   function cornice(w,y,c,thin=false){
      B(0,y-.106,.247,w,.218,.698,c)
      if(!near)return
      B(0,y-.281,.139,w,.147,.561,c)
      B(0,y-.414,.155,w,.085,.472,c)
      B(0,y-.664,.092,w,.43,.249,c)
      B(0,y-.894,.154,w,.077,.352,c)
      const n=Math.ceil(w/(thin?1.117:.686))
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        B(x,y-.503,.34,.138,.437,.274,c)
        F(x,y-.51,.482,.063,.243,0x504a45)
        B(x,y-.413,.465,.17,.105,.144,c)
        F(x+w*.4/n,y-.62,.219,w*.453/n,.196,0x665f54)
      }
   }
   function upper(b,w,side){
      let {id,n,endBays,h,f,gh,type,masonry,trim,sash}=b
      if(f<=1)return
      const steel=type==='steel',brickface=['hotel','queen','triple','terra','arcade','pier','modern'].includes(type)||side&&id===425
      const count=side?endBays:n,rise=(h-gh)/(f-1)
      const base=side&&id===425?red:masonry
      const offset=b.bin?.036:.06
      if(brickface)brick(0,(h+gh)/2,offset,w,h-gh,base)
      else F(0,(h+gh)/2,offset,w,h-gh,base)
      for(let j=0;j<f-1;j++){
         const bays=id===423&&j===5?4:count
         const pitch=w/bays,l=gh+j*rise,u=l+rise
         const ry=id===431?.521:.698
         if(steel||type==='modern'){
            B(0,l+.136,.12,w,.335,.363,trim)
            if(near)B(0,l+.327,.123,w,.094,.458,steel?silver:iron)
         }else if(!side||id===425||id===416){
            if(!brickface||j===0||id===416&&j<=2||id===423&&j%2===1||id===430&&j%2===1||id===424&&j===4){
               B(0,l+.064,.133,w,.156,.326,trim)
               if(near){
                  B(0,l-.082,.168,w,.137,.473,trim)
                  F(0,l-.18,.172,w,.06,0x6f6254)
               }
            }
         }
         for(let i=0;i<bays;i++){
           const x=(i+.5)*pitch-w/2
           const arched=id===488||id===437&&j===0||id===416&&(j===1||j===5)&&(!side||i<3||j===5)
           const segmental=id===419||id===428||id===435||id===430&&j===0||id===433&&j===2||id===425&&side&&i%3===0
           const broad=steel||id===413||id===425&&!side||id===419
           const gap=pitch*(steel?.88:broad?.789:id===431?.476:side&&id!==416?.51:id===488?.573:id===437?.66:.613)
           const sill=l+(steel?.381:id===431?.613:side?.751:ry)
           const head=u-(steel?.135:j===f-2?1.066:.61),curve=arched?Math.min(gap*.496,.857):segmental?.207:0
           const y=(sill+head-curve)*.5,hh=head-curve-sill
           if(!near){
              F(x,(sill+head)/2,.084,gap,head-sill,glass)
              if(arched)arch(x,head-curve,.108,gap,curve,.11,trim)
              continue
           }
           F(x,y,.077,gap+.194,hh+.155,0x322a24)
           pane(x,y,.092,gap,hh)
           if(steel||id===413){
              F(x,y,.113,.052,hh,sash)
              if(i%2===0&&j%2===0)for(let u=0;u<8;u++)F(x,head-u*.063,.144,gap,.035,pewter)
              B(x-pitch/2,(l+u)/2,.201,.136,rise,.315,trim)
              if(steel)B(x-pitch/2+.126,(l+u)/2,.249,.032,rise,.214,silver)
              continue
           }
           const c=side&&id===425?0x4c3733:trim
           for(let s of sides){
              F(x+s*(gap/2-.018),y,.105,.055,hh,sash)
              B(x+s*(gap/2+.079),y,.124,.128,hh+.136,.188,c)
              if(!side&&[488,425,419,438,433,428,435].includes(id)){
                 F(x+s*(gap/2+.037),y,.22,.039,hh,shade(c,.62),0,0)
                 B(x+s*(gap/2+.078),head-curve-.017,.199,.211,.132,.193,c)
                 B(x+s*(gap/2+.078),sill+.023,.191,.204,.156,.153,c)
              }
           }
           F(x,y+hh*.063,.125,gap,.086,sash)
           if(id!==431&&id!==430||j===0)F(x,y,.123,.046,hh,sash)
           if(id===428||id===437||id===433){
              F(x,y+hh*.288,.119,gap,.032,sash);F(x,y-hh*.222,.119,gap,.032,sash)
           }
           B(x,sill-.082,.167,gap+.357,.126,.315,c)
           if(curve){
              arch(x,head-curve,.241,gap+.069,curve,.119,c,0x303033)
              if(!side)arch(x,head-curve,.253,gap+.334,curve+.109,.063,c)
              B(x,head+.089,.209,.166,.218,.113,c)
           }else{
              B(x,head+.059,.128,gap+.356,.14,.232,c)
              if(!side&&id!==431)B(x,head+.139,.158,gap+.473,.072,.336,c)
           }
           if(id===430&&j===1&&i===1||id===425&&side&&i%3===2){
              for(let s of sides)slope(x,head+.435,x+s*(gap*.5+.22),head+.16,.196,.095,.241,c)
           }
           if(!side&&id===419&&j===0){
              for(let t=-3;t<=3;t++)F(x+t*gap*.13,l+.326,.2,.092,.368,c)
              B(x,l+.195,.119,gap,.099,.222,c)
           }
           if(!side&&id===488){
              const X=x-pitch*.5
              B(X,(l+u)/2,.226,.146,rise-.23,.242,c)
              B(X,u-.52,.289,.341,.259,.31,c)
           }
           if(!side&&id===437&&i%3===0&&i!==0){
              B(x-pitch*.5,(l+u)*.5,.214,.398,rise,.291,red)
              B(x-pitch*.5,l+.213,.284,.475,.176,.308,chalk)
           }
           if(!side&&id===425&&i===3||!side&&id===419&&i%2===0||!side&&id===428&&i===3){
              B(x-pitch*.5,(l+u)/2,.16,.383,rise-.081,.358,c)
              F(x-pitch*.5,(l+u)/2,.346,.202,rise-.76,shade(c,.68))
           }
           if(!side&&id===423&&j!==5){
              boxRelief(x,l+.31,.223,.31,trim)
              if(i===1&&j%2===1)for(let s of sides)slope(x,l+.134,x+s*.792,l+.434,.22,.135,.189,trim)
           }
           if(!side&&id===435){
              for(let s of sides)slope(x,head+.521,x+s*gap*.655,head+.216,.224,.123,.223,c)
           }
           if((b.bin+29*j+41*i)%23===0&&id!==416){
              B(x+.143,sill+.114,.364,.648,.357,.449,0xb9b2a3)
              F(x+.143,sill+.125,.596,.521,.257,0x5a5754)
              for(let t=0;t<4;t++)F(x+.14,sill+.036+t*.052,.597,.497,.014,pewter)
           }
         }
      }
      if(type==='hotel'){
         for(let i=-1;i<=1;i++)B(i*2.27,h-.147,.036,.851,.51,.282,base)
         for(let s of sides)slope(0,h+.32,s*.72,h+.091,.146,.124,.235,base)
         return
      }
      if(!steel&&id!==413)cornice(w,h,trim,side)
      else B(0,h-.164,.116,w,.33,.418,trim)
      if(id===433||id===419||id===423){
         arch(0,h-.089,.154,Math.min(w*.49,3.71),1.07,.221,trim,shade(trim,.49))
         if(near){
            for(let i=-2;i<=2;i++)F(i*.346,h+.26,.179,.117,.577,trim)
            for(let s of sides)B(s*w*.433,h+.14,.174,.243,.636,.311,trim)
         }
      }
      if(id===430&&!side&&near){
         rod(-w/2+.106,gh,0,-w/2+.106,h,.006,.163,iron,9)
         for(let j=0;j<4;j++)rod(-w/2+.106,h-.32+j*.16,0,-w/2+.106,h-.16+j*.16,0,.416-.038*j,iron,12)
      }
      if(near)for(let t of side?b.secondary:b.fires)ladder((t-.5)*w,Math.min(w*.587,4.44),gh+.388,rise,f-1,[488,419,433].includes(id)?silver:iron)
   }
   const shade=(c,u)=>tint.set(c).multiplyScalar(u).getHex()
   function boxRelief(x,y,z,size,c){B(x,y,z,size,size,.14,c,0,0,pi/4);F(x,y,z+.073,size*.41,size*.41,shade(c,.42),0,0,pi/4)}
   const goods=[0xa74627,0xd4ad57,0xb1956e,0xedc795,0xd7d5cd,0x87645a,0x52453f,0x4f6749,0x16222a,0x41415e]
   function display(x,w,d,style,idx,gh){
      const gallery=style==='gallery'||style==='design'
      const back=gallery?0xe4d5bd:style==='bar'?0x654535:style==='tea'?0x9b7151:0x664936
      tile(x,gh/2,-d+.009,w,gh,m.room,0,0,1,1,back)
      B(x,gh-.967,-d+.11,w*.84,.046,.163,m.light)
      if(gallery){
        B(x,.46,-.971,w*.7,.926,.623,0xc9b99e)
        B(x,.948,-.968,w*.77,.058,.65,0xf1e3c7)
        if(idx%2===1)k.sphere(x,1.297,-.948,.281,.318,.244,0xaf8666)
        else B(x,1.343,-.96,.29,.834,.33,0x604841,.38,.36,.17)
        tile(x,2.079,-d+.058,w*.633,1.53,m.room,0,0,1,1,goods[2*idx%10])
        return
      }
      if(['tools','tea','market','bar','beauty'].includes(style)){
         const n=Math.max(3,Math.floor(w/.199))
         for(let j=0;j<4;j++){
            const y=.546+j*.528
            B(x,y,-d+.207,w*.922,.062,.411,0x583a2a)
            F(x,y-.041,-d+.425,w*.84,.023,m.light)
            for(let i=0;i<n;i++){
               const X=x+(i-(n-1)*.5)*w*.86/n,h=.123+r()*.266
               tile(X,y+h*.5+.042,-d+.314,.12,h,m.room,0,0,1,1,goods[r()*10|0])
               F(X,y+h*.63,-d+.321,.095,.045,chalk)
               if(style==='bar'||style==='market'){
                  F(X,y+h+.067,-d+.314,.047,.096,0x413e2c)
                  F(X,y+h+.112,-d+.316,.052,.036,0xa99254)
               }
            }
         }
         B(x,.371,-.723,w*.599,.745,.487,back)
         B(x,.773,-.718,w*.634,.057,.516,chalk)
         for(let j=-1;j<=1;j++){
            B(x+.186*j,.906,-.708,.127,.221,.136,goods[r()*10|0])
            B(x+.186*j,1.024,-.71,.134,.027,.141,gold)
         }
         return
      }
      // Rail with folded sleeves and individual garments.
      B(x,2.207,-d+.383,w*.91,.038,.055,gold)
      B(x,.439,-d+.341,w*.944,.28,.571,0x977256)
      for(let j=-2;j<=2;j++){
         const X=x+j*w*.159,y=.918+.344*r(),col=goods[r()*10|0]
         const Z=-d+.406+j*.048
         patch([[X-.163,y,Z],[X+.123,y+.044,Z],[X+.086,2.041,Z-.058],[X-.103,2.024,Z-.058]],m.room,null,col)
         bar(X,2.2,X+.182,2.017,Z,.022,gold)
         B(X,2.153,Z,.013,.106,.012,iron)
      }
      B(x,.446,-.701,.697,.901,.493,0xa9957e)
      for(let j=0;j<4;j++)B(x,.958+j*.096,-.683,.506,.093,.373,goods[(idx+j)%10],j*.021)
   }
   function boxwood(x,z){
      B(x,.309,z,.572,.614,.526,0x262524)
      for(let i=0;i<3;i++)B(x,.768+i*.259,z,.427-.049*i,.416,.441-i*.072,0x4e632f,i*.79)
      for(let i=0;i<48;i++){
         const a=i*2.389,y=r(),d=.308-.11*y
         F(x+cos(a)*d,.668+y*.763,z+sin(a)*d,.105,.178,[0x48562a,0x647d34,0x839944,0x3e4827][i%4],a,.18,a)
      }
   }
   function shop(b,w,side){
      const {id,style,gh,base,sash,trim}=b
      const n=side?b.endBays:b.n,pitch=w/n
      const d=b.bin?side?1.17:portals[id]?.[1]+.099||1.818:.039
      if(style==='power'){
        brick(0,gh/2,.026,w,gh,b.masonry)
        B(0,gh-.113,.071,w,.213,.358,sash)
        B(-2.531,1.816,.088,4.766,3.624,.144,0x766961)
        if(near){
           for(let j=-7;j<=7;j++)F(-2.53+j*.312,1.714,.174,.023,3.426,iron)
           B(2.267,1.36,.084,1.739,2.721,.172,iron)
           B(5.038,3.821,.127,2.419,1.251,.235,iron)
           for(let i=0;i<14;i++)F(5.038,3.241+.084*i,.25,2.266,.027,pewter)
           F(-2.53,1.723,.18,1.026,.744,chalk)
           sign(29,-2.53,1.908,.191,.854,.251,0xb62c1f);sign(30,-2.53,1.61,.19,.851,.221,iron)
           sign(58,2.35,2.939,.134,3.626,.187,chalk)
           F(2.31,1.629,.179,.386,.212,chalk);sign(59,2.31,1.63,.181,.33,.133,soot)
           for(let i=0;i<3;i++)B(-.578+i*.442,1.116,.353,.096,2.224,.156,0x5b5956)
        }
        return
      }
      if(!near){
         B(0,gh/2,.052,w,gh,.086,glass)
         B(0,gh-.49,.172,w,.824,.341,base)
         for(let j=0;j<=n;j++)B((j-n*.5)*pitch,gh/2,.093,.192,gh,.216,base)
         return
      }
      const hist=b.bin!==0,open=side?null:portals[id],h=gh-.81,back=hist?-d:.086
      B(0,gh-.34,.146,w,.681,.374,base)
      B(0,gh-.743,.178,w,.132,.471,base)
      B(0,gh-.126,.183,w,.074,.614,trim)
      if(hist){
         B(0,.044,-d/2,w,.09,d,0x887669)
         B(0,h+.039,-d/2,w,.08,d,base)
         B(0,gh/2,-d-.026,w,gh,.083,0x533f30)
         for(let s of sides)B(s*(w/2-.047),gh/2,-d/2,.086,gh,d,base)
      }
      const num=cap[id]
      if(!side&&id!==431&&id!==416&&id!==419&&id!==488&&id!==438&&id!==413){
         const width=Math.min(w*.72,Math.max(1.03,labels[num].length*.307))
         sign(num,0,gh-.431,.337,width,.373,[436,428,429,433].includes(id)?iron:chalk)
      }
      for(let i=0;i<=n;i++){
         const x=(i-n/2)*pitch+(i===0?.071:i===n?-.071:0),c=base,thick=i===0||i===n?.129:id===425&&i===3?.426:.197
         B(x,h/2,.113,thick,h,.314,c)
         if(id!==436&&id!==413){
            B(x,.328,.178,thick+.095,.658,.418,c)
            B(x,.735,.181,thick+.128,.144,.435,c)
            B(x,h-.321,.164,thick+.072,.217,.388,c)
            B(x,h-.164,.186,thick+.207,.137,.494,trim)
            F(x,h*.539,.275,Math.max(.077,thick*.483),h-.964,shade(c,.741))
            if(!side)boxRelief(x,h-.324,.345,.162,trim)
         }
      }
      for(let i=0;i<n;i++){
         const x=(i+.5-n/2)*pitch,ww=pitch-.243
         const enter=open&&i===open[0]
         const door=enter||(!open&&i===Math.floor(n/2))||i===n-1&&n>=5||side&&i%4===1||id===431&&i===2
         const stair=id===431&&i===2
         const z=enter?-d+.066:hist?door?-.327:.058:.108
         if(hist){
            if(!door){
               if(!side||i%3===0)display(x,ww,d,style,i,h)
               else tile(x,h*.547,-d+.058,ww,h*.857,m.room,0,0,1,1,0x635446)
            }
            if(enter){
               for(let s of sides){
                  B(x+s*(ww*.5-.058),h/2,-d*.5,.146,h,d,0x8c7255)
                  for(let j=0;j<4;j++){
                     const y=.621+j*.504
                     B(x+s*(ww*.5-.123),y,-d*.5,.161,.058,d*.823,0x977d5a)
                     for(let p=0;p<7;p++){
                        const dz=-d*(.155+p*.112)
                        const q=x+s*(ww*.5-.178)
                        B(q,y+.155,dz,.114,.264,.143,goods[r()*10|0])
                        B(q,y+.298,dz,.119,.029,.147,j%2?gold:iron)
                        G(q,y+.167,dz,-s*pi/2,()=>{
                           F(0,0,.059,.101,.117,chalk)
                           F(0,.012,.061,.083,.023,red)
                           F(0,-.024,.061,.066,.011,iron)
                        })
                     }
                  }
               }
               for(let j=0;j<8;j++)B(x,.091,-d*(j+.5)/8,ww,.006,.014,shade(fawn,.54))
               for(let j=0;j<3;j++)B(x,h-.079,-d*(j+.5)/3,ww*.656,.092,.16,m.light)
               B(x,.041,.325,ww,.085,.661,fawn)
            }else if(door){
               for(const s of sides)B(x+s*ww*.5,h*.5,-.174,.094,h,.423,base)
            }
         }
         if(door){
            const width=Math.min(ww-.096,1.666)
            if(stair){
               B(x,2.146,.148,ww,4.29,.118,0x34251e)
               arch(x,3.935,.258,ww,.925,.169,0x895842,soot)
               sign(19,x,4.256,.265,.61,.291,buff)
               for(let j=0;j<4;j++)B(x,(4-j)*.088,.322+.267*j,ww,(4-j)*.176,.282,iron)
               for(let s of sides)boxwood(x+s*(ww/2+.33),.63)
            }
            const Dz=stair?.23:z,low=stair?.716:.02
            B(x,(h+low)/2,Dz-.068,ww,h-low,.11,sash)
            for(let s of sides){
               pane(x+s*width*.236,low+1.39,Dz+.018,width*.424,2.23)
               B(x+s*.097,low+1.244,Dz+.129,.032,.714,.041,gold)
               for(let y of [low+.929,low+1.564])B(x+s*.097,y,Dz+.084,.051,.04,.112,gold)
               B(x+s*width*.483,low+1.401,Dz+.067,.074,2.802,.146,base)
            }
            B(x,low+.153,Dz+.028,ww,.274,.128,base)
            B(x,low+2.655,Dz+.038,ww,.122,.174,base)
            if(!stair)sign(id===416?9:id===430?47:id===419?24:num,x,Math.max(2.779,h*.5+1.31),Dz+.043,Math.min(width*.89,labels[num].length*.159),.189,chalk)
         }else{
            if(!hist)pane(x,h*.5,.105,ww,h-.16)
            else tile(x,h*.5,z,ww,h,m.glass,0,0,1,1)
            B(x,.225,.126,ww,.45,.163,base)
            B(x,.502,.142,ww,.078,.195,trim)
            B(x,h-.738,.114,ww,.071,.152,base)
            if(id===431||id===433||id===416||id===430)F(x,h-.343,.174,.041,.68,base)
            if(id===419&&(i===1||i===5))sign(23,x,1.401,.169,ww*.87,.183,white)
            if(id===416&&!side)sign(10+i%4,x,1.39,.181,ww*.477,.167,chalk)
         }
      }
      if(!side&&id===438)sign(1,0,gh-.411,.345,5.104,.431)
      if(!side&&id===419){
         const x=-w*.246
         sign(23,x,gh-.427,.347,4.683,.402)
         for(let s of sides){
            const X=s*w*.362
            B(X,1.711,.448,.837,2.765,.111,soot)
            F(X,1.741,.509,.722,2.604,s>0?0xad653b:0x9d8191)
            for(let i=0;i<6;i++)F(X,1.243+i*.292,.515,.358,.314,i%2?gold:iron,0,0,.477*i)
         }
      }
      if(id===416){
         const entrance=(side?0:10)
         const x=(entrance+.5)*pitch-w/2
         for(let d of sides)slope(x,gh+.649,x+pitch*d*.595,gh-.11,.31,.136,.532,base)
         for(let d of sides){
            const X=x+pitch*d*.527
            for(let j=0;j<15;j++)B(X,.27+j*.57,.286,.457,.523,.36,0x986b52)
            B(X,8.91,.269,.663,.261,.41,trim)
         }
         sign(9,x,gh-.441,.36,2.11,.427,0x472e23)
      }
      if(id===431){
         for(let j=-1;j<=1;j++)B(j*w*.402,gh-.213,.193,.368,.421,.269,base)
         sign(18,-w*.164,gh-.371,.343,2.682,.387,buff)
      }
      if(id===430||id===433||id===438||id===488||id===416||id===413){
         const c=id===488?0x984438:id===430?soot:id===433?sage:id===438?0x8a2822:id===416?wine:0xc57247
         const awnings=id===416?Math.ceil(n/4):side?3:id===488?4:1
         for(let j=0;j<awnings;j++){
            const width=w/awnings*.92,x=(j+.5)*w/awnings-w/2
            if(id===416){
               rod(x,h+.21,.217,x,h+1.314,1.928,.025,gold,6)
               patch([[x,h-.918,.404],[x,h+.353,.404],[x,h+1.309,1.909],[x,h+.038,1.909]],c)
               for(let dir of sides)G(x,h+.18,1.147,dir*pi/2,()=>sign(9,0,0,.018,1.228,.308,chalk))
               continue
            }
            B(x,h-.213,.804,width,.066,1.227,c,0,.355)
            B(x,h-.561,1.392,width,.309,.063,c)
            F(x,h-.678,1.429,width,.036,chalk)
            if(id===488)for(let t=-6;t<=6;t++)B(x+t*width/13,h-.212,.81,.076,.069,1.228,chalk,0,.355)
            sign(id===430?5:id===438?2:id===433?17:num,x,h-.528,1.433,Math.min(width*.79,3.217),.209,chalk)
         }
      }
      if(!side&&[430,419,425,433,413,438,436].includes(id)){
         const x=w*.357
         B(x,3.153,.582,.064,.061,1.136,iron)
         B(x,2.781,.776,.076,.706,.701,base)
         for(let s of sides)G(x,2.783,.774,s*pi/2,()=>sign(num,0,0,.042,.627,.116,white))
      }
      if(!side&&b.bin&&id!==416){
         for(let i=0;i<Math.max(2,n/2);i++){
            const X=((i+.5)/Math.max(2,Math.ceil(n/2))-.5)*w
            B(X,gh-.164,.521,.049,.051,.591,iron)
            B(X,gh-.237,.806,.149,.126,.148,iron)
            B(X,gh-.306,.806,.131,.026,.131,m.light)
         }
      }
      if(!side&&[430,433,425,413].includes(id))for(let s of sides)boxwood(s*w*.413,.776)
      if(!side&&id!==416){
         const x=-w*.275
         B(x,.031,.763,1.334,.067,1.134,0x625e55)
         for(let i=-4;i<=4;i++)B(x+i*.131,.069,.761,.031,.012,1.014,0x807d73)
      }
   }
   function roof(b){
      const {ring:p,h,H,end,id}=b
      if(!b.bin||id===417)return
      const [[x,z],[u,v]]=p
      const w=Math.hypot(x-u,z-v)
      G((x+u)/2,h,(v+z)/2,angle(...p),()=>{
        if(H-h>1.3){
          const d=id===431?8.23:15.4,ht=H-h
          B(0,ht*.5,-4.47-d*.5,w-.88,ht,d,0x636262)
          B(0,ht,-4.45-d*.5,w-.646,.194,d+.246,silver)
          if(near){
             B(0,ht*.65,-4.395,w-1.38,ht*.58,.268,0x334751)
             for(let i=0;i<b.n;i++)B((i-(b.n-1)/2)*(w-1.46)/b.n,ht*.5,-4.211,.084,ht,.126,pewter)
          }
        }else if(near)B(0,.94,-8.77,3.15,1.88,3.725,shade(b.masonry,.64))
        if(!near)return
        if(id===430||id===416||id===419){
           const y=Math.max(H-h,0),x=id===416?7:0
           for(let s of sides)for(let t of sides){
              B(x+s*1.16,y+1.17,-13+t*1.16,.184,2.34,.184,iron)
              B(x,y+1.282,-13+t*1.167,3.213,.097,.095,iron,0,0,s*.711)
           }
           rod(x,y+2.248,-13,x,y+6.341,-13,1.955,0x715242,24)
           for(let j=0;j<7;j++)rod(x,y+2.387+j*.617,-13,x,y+2.463+j*.617,-13,2.011,iron,24)
           for(let j=0;j<24;j++){
              const P=a=>[x+2.11*cos(a),y+6.366,-13+2.11*sin(a)]
              const tip=[x,y+7.54,-13]
              patch([P(j*tau/24),P((j+1)*tau/24),tip,tip],iron)
           }
        }
      })
   }
   function building(b){
      const {ring:p,h,gh,id,bin,end}=b
      // The detailed Haughwout hall now wraps both Broadway and Broome.
      if(!bin&&id===488&&window.Landmarks?.sohoHaughwout)return
      if(bin){
         if(!far&&id!==417){
            const base=p.map(v=>v.slice()),a=angle(...p)
            for(let i=0;i<2;i++)base[i]=makePoint(...base[i],a,0,-(portals[id]?.[1]+.217||2.03))
            if(end){
               const i=end>0?1:0,j=end>0?2:base.length-1
               const yaw=end>0?angle(p[i],p[j]):angle(p[j],p[i])
               for(let v of [i,j])base[v]=makePoint(...base[v],yaw,0,-1.288)
            }
            outline(base,-.164,gh-.121,0x564538)
            outline(p,gh-.123,h,b.masonry)
         }else outline(p,-.164,h,b.masonry)
      }
      if(!far){
        const paint=(a,d,side)=>along(a,d,w=>{
           upper(b,w,side)
           shop(b,w,side)
        })
        paint(p[0],p[1],false)
        if(end)paint(...(end===1?[p[1],p[2]]:[p.at(-1),p[0]]),true)
        if(id===419)along(p.at(-1),p[0],w=>{
           brick(0,h/2,.085,w,h,0xac8e73)
           for(let j=0;j<4;j++)for(let i=0;i<6;i++){
              const x=(i-2.52)*w/7,y=gh+2.24+j*4.859
              pane(x,y,.109,1.527,2.2)
              F(x,y,.135,.071,2.21,iron)
              B(x,y-1.124,.129,1.79,.112,.183,buff)
           }
        })
      }
      roof(b)
   }
   k.phases(...rows.map(b=>function broomeFront(){building(b)}),()=>q.dispose())
 }
 window.Landmarks ||= {}
 window.Landmarks.broomeWest={phased:true,phaseMid:true,label:'Broome Street',bins,ignoreBins:bins,walls,walk,north:32.595113819782924,lon:-73.99902003901417,lat:40.72142276348969,w:144,depth:116,h:34,build,
   init(k,b){
     const cut=window.CityDoorCut?.(k,b,this,[{id:1007226,h:3.122,head:2.789,fascia:false,trim:0x2b3133,cutReach:.484}])
     this.walls=cut?.length?walls.filter((p,i)=>i!==champers):walls
   }
 }
})()
