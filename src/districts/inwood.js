// Upper Broadway, Dyckman and Inwood. Streamed neighborhoods with shared original art.
// Coordinates and references are in research/inwood.md.
;(()=>{
 const {abs,min,max,hypot,cos,sin,round,floor,atan2,PI}=Math,H=PI/2,S=[-1,1]
 const bins=['1064934','1064935','1064891','1064892','1064897','1064898','1064227','1064226','1064228','1064949','1064947']
 const farmBins=['1075616','1064901','1064955']
 const north=64.7,rise=1.50604,F=[-26.41,-423.96],farmNorth=north-rise*180/PI
 const white=0xeee6d4,ivory=0xe4d2b5,stone=0xbda887,ash=0xb5ae9e,black=0x202222,steel=0x7b7c7a
 const night=0x152f39,iron=0x323739,green=0x154c39,red=0xae2f24,rust=0x953923,navy=0x1b416b,tan=0xc68c52
 const ochre=0xe49c31,slate=0x605e59,timber=0x754531,earth=0x5a3d2c,bark=0x473a35,oak=0x916448
 const spec=[
   [20.07,0x994b33],[21.45,0xa3533c],[5.43,0xb4764f],[5.61,0xb98352],[22.28,0xb37148],[22.14,0x995541],
   [8.7,0x9a5238],[20.23,0xad6c4b],[19.45,0xb16740],[3.39,0xb38b5d],[19.3,0x9f5335],[18.74,0x934832],[19.93,0xc3854b]]
 const signs=[
 ['STARBUCKS','C O F F E E',0x134633,white],
 ['MAMASUSHI','LATIN  ASIAN  FUSION',0x191a1b,0xf8dfc1],
 ['PAPASITO','M E X I C A N   G R I L L',red,white],
 ['DYCKMAN','B A R   &   K I T C H E N',black,white],
 ['BROADYKE','4 7 6 1   B R O A D W A Y',0x403127,0xe1c38b],
 ['BROADWAY','CLEANERS   •   TAILOR',navy,white],
 ['Delicias','PANADERÍA   •   CAFÉ',0xa12f32,white],
 ['BOTÁNICA','FLORES  •  REGALOS',0x285a37,0xf6da98],
 ['La  Marina','PESCADOS  Y  MARISCOS',0x006678,white],
 ['McDonald’s','',0x343231,0xf6f3df],
 ['BANK OF AMERICA','',0x113c8a,white],
 ['INWOOD  RX','PHARMACY   •   FARMACIA',green,white],
 ['GOURMET  DELI','DESAYUNO   •   EMPAREDADOS',0xb73721,0xf7d185],
 ['CASA  DE  CAMBIO','ENVÍOS   •   RECARGAS',0x1a5186,white],
 ['BROADWAY  PIZZA','HOT  &  FRESH',0x81231f,white],
 ['OPTICAL','EXÁMENES  DE  LA  VISTA',0x14687d,white],
 ['DYCKMAN','G R O C E R Y',0x1b5734,white],
 ['Studio','NAILS  &  SPA',0x6f3457,white],
 ['Academy','FINE  WINES  &  LIQUOR',0x4f2122,0xf2ce96],
 ['COFFEE','E S P R E S S O   B A R',0x463428,0xfde8ba],
 ['BROADWAY  204','TAKE  OUT  •  DELIVERY',navy,white],
 ['INWOOD','FAMILY  DENTAL  CARE',0x288081,white],
 ['JUAN  PABLO','B A R B E R   S H O P',0x252728,white],
 ['WEST  204','MARKET   •   FRUTAS',0x398359,white],
 ['MAMA','E N T R A D A',0x252526,white],
 ['INWOOD','E L E C T R O N I C S',0x0d427c,white],
 ['CAFÉ  DEL  SOL','MORIR SOÑANDO   •   BATIDAS',0x823522,0xffdb8e],
 ['APARTMENTS','D Y C K M A N   S T R E E T',black,0xd3bb87],
 ['QUISQUEYA  PLAZA','D Y C K M A N   S T R E E T',green,white],
 ['DYCKMAN  FARMHOUSE','M U S E U M   •   c. 1 7 8 4',0x303732,0xfde3b4],
 ['Dyckman St','A',0x191b20,0xffffff],
 ['BROADWAY','M A N H A T T A N',green,white]]
 const cache=new WeakMap()
 const hex=v=>'#'+v.toString(16).padStart(6,'0')
 function atlas(k){
   const key=k.shared||k
   if(cache.has(key))return cache.get(key)
   const {T}=k,cells={},r=k.rng(17344)
   const map=k.tex(2048,2048,c=>{
      const fill=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(x,y,w,h)}
      const circ=(x,y,r,s)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=s;c.fill()}
      function type(s,x,y,size,color,w,font='bold',family='Arial'){
         c.font=font+' '+size+'px '+family;c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y,w)
      }
      function cell(id,x,y,w,h,color,fn){
         cells[id]=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048]
         c.save();c.translate(x,y);fill(0,0,w,h,color);c.beginPath();c.rect(1,1,w-2,h-2);c.clip();fn();c.restore()
      }
      signs.forEach(([s,t,b,f],i)=>cell(i,512*(i%4),104*floor(i/4),510,102,hex(b),()=>{
         if(i===30){
            fill(8,7,494,5,'#fafafa');type('Dyckman St',184,76,58,'#fff',333)
            circ(442,56,36,'#1854a9');type('A',442,77,57,'white',70)
            return
         }
         c.shadowColor='#19182161';c.shadowBlur=2;c.shadowOffsetX=2;c.shadowOffsetY=3
         type(s,255,t?63:73,i===1?57:61,hex(f),468,[6,8,17,18].includes(i)?'italic bold':'bold',[4,6,8,17,18,29].includes(i)?'Georgia':'Arial')
         c.shadowColor='transparent';if(t)type(t,255,88,18,hex(f),442)
         if(i===29||i===4){c.strokeStyle=hex(f);c.lineWidth=2;c.strokeRect(5,5,500,92)}
      }))
      for(let i=0;i<8;i++)cell('w'+i,i*256,832,255,344,'#302f2c',()=>{
         const bg=c.createLinearGradient(0,8,0,335)
         bg.addColorStop(0,['#647985','#797f84','#516475','#4e5656'][i%4]);bg.addColorStop(1,'#1e2525')
         fill(9,8,236,325,bg)
         for(let j=0;j<5;j++){
            const x=j*49,y=120+74*r()
            fill(x,y,48,255,'#17202991')
            for(let h=0;h<4;h++)for(let n=0;n<2;n++)fill(x+6+n*22,y+8+h*37,13,23,'#d7d6d120')
         }
         if(i%2===1)for(let j=0;j<5+i*4;j++){
            fill(11,7+j*6,231,6,'#bdb39e');fill(11,11+j*6,231,2,'#60574488')
         }
         if(i%3===0)for(let j=0;j<11;j++)for(let side of S)fill((side===1?182:11)+5*j,12,5,315,j%2?'#a993777a':'#d7c8ac8c')
         fill(0,0,256,29,'#1d23305c');fill(0,0,24,340,'#12141b55')
         const edge=i>4?'#6d6c69':'#b9b1a3'
         for(let x of [9,238])fill(x,10,8,324,edge)
         fill(11,173,232,9,'#202527');fill(11,164,232,10,edge);fill(7,325,240,7,edge)
         if(i===2||i===6)fill(121,12,9,313,edge)
      })
      for(let i=0;i<8;i++)cell('d'+i,i%4*512,1177+floor(i/4)*335,511,334,'#212323',()=>{
         const g=c.createLinearGradient(0,0,0,333)
         g.addColorStop(0,'#696358');g.addColorStop(.36,'#312d27');g.addColorStop(1,'#443626')
         fill(0,0,511,334,g)
         for(let j=0;j<5;j++)for(let n=0;n<3;n++){
            const x=25+102*j,y=20+n*28
            fill(x,y,64-8*n,7-n,'#ddd3ae');fill(x+4,y,55-8*n,4,'#ffffdf')
         }
         const colors=['#d04231','#e8c574','#f4ebcf','#699682','#a7855a','#535e77','#91432c']
         for(let j=0;j<6;j++){
            const y=111+j*25
            fill(3,y,506,4,'#a08e78')
            for(let n=0;n<33;n++){
               let x=7+n*15
               fill(x,y-18,12,17,colors[floor(7*r())]);fill(x+1,y-12,10,4,'#f7d4b165')
            }
         }
         if(i<4){
            fill(0,189,512,88,['#7e4830','#69412b','#b59268','#9b9c91'][i]);fill(0,185,512,13,'#b3a083')
            if(i!==3)for(let t=0;t<3;t++){
              const x=6+166*t
              fill(x,81,157,72,'#28272a');circ(x+45,115,26,'#ae6639')
              for(let j=0;j<8;j++)fill(x+88,95+6*j,54-j*2,3,'#ece7cf')
            }
            for(let j=0;j<6;j++){fill(21+j*88,193,42,44,'#37271f');fill(32+j*88,222,7,72,'#242321')}
         }
         if(i===7||i===5)fill(5,87,500,179,i===5?'#385567':'#93836d')
         fill(0,0,511,334,'#0a181d33')
         for(let j=0;j<7;j++){
            const h=75+45*r(),x=j*73
            fill(x,h,72,250,'#21334a4a')
            for(let a=0;a<3;a++)fill(x+13+a*19,h+13,9,27,'#bddaf327')
         }
      })
      for(let i=0;i<10;i++)cell('p'+i,204*i,1848,203,199,['#903526','#a13032','#161821','#184255','#c95424'][i%5],()=>{
         const fg='#f7e8c1'
         type(['SÁBADO','HOY','EN VIVO','INWOOD','CAFÉ','BRUNCH','FRESH','MÚSICA','OPEN','MENÚ'][i],101,38,29,fg,178)
         fill(14,52,175,3,fg)
         for(let j=0;j<8;j++){c.beginPath();c.arc(87+j*5,101,j*3+16,.42,5.53);c.strokeStyle=j%2?'#f6b64a':'#e6c989';c.lineWidth=2;c.stroke()}
         type(['BACHATA','DEL DÍA','DYCKMAN','207','ESPRESSO','DOMINGO','LOCAL','EN LA PLAZA','ABIERTO','DEL DÍA'][i],101,171,19,fg,183)
      })
   })

   function repeat(mode){
      const tex=k.tex(512,512,c=>{
         c.fillStyle=['#a59f97','#675547','#938271'][mode];c.fillRect(0,0,512,512)
         const h=[12,32,43][mode]
         for(let y=0;y<512;y+=h){
            const count=mode===2?6+floor(5*r()):mode===1?20:14
            for(let j=-1;j<count;j++){
               const x=(j+((y/h)%2)*.5)*512/count
               const shade=196+floor(56*r()),l=mode===1?shade*.87:shade
               c.fillStyle='rgb('+[shade,l,l*.938].join(',')+')'
               if(mode===2){
                  const width=512/count-2
                  c.beginPath();c.moveTo(x+1,y+6)
                  c.lineTo(x+2+r()*7,y+2);c.lineTo(x+width-6,y+1)
                  c.lineTo(x+width,y+4+r()*5);c.lineTo(x+width-1,y+h-9)
                  c.lineTo(x+width-7,y+h-1);c.lineTo(x+6,y+h-2)
                  c.lineTo(x+2,y+h-8);c.closePath();c.fill()
               }else c.fillRect(x+1,y+1,512/count-1.2,h-1.25)
               c.fillStyle='#161a1c33';c.fillRect(x+1,y+1,512/count-1.2,mode===0?1:3)
               for(let d=0;d<h;d++){
                  c.fillStyle=d%2?'#18131522':'#f4ead631'
                  c.fillRect(x+512/count*r(),y+r()*h,mode===1?1:3,mode===1?7:1.4)
               }
            }
         }
      })
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      return tex
   }
   const brick=repeat(0),shake=repeat(1),rock=repeat(2)
   const paint=(color,map)=>new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.011,roughness:.91})
   const materials={cells,paint:new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x514739,roughness:.63}),
      glass:new T.MeshStandardMaterial({color:0x537b88,transparent:true,depthWrite:false,opacity:.237,roughness:.224,metalness:.32}),
      light:new T.MeshBasicMaterial({color:new T.Color(2.1,1.53,.92)}),
      wall:new T.MeshStandardMaterial({map:brick,bumpMap:brick,bumpScale:.014,roughness:.881,vertexColors:true}),
      roof:paint(0x70594a,shake),field:paint(0xb3a488,rock),flue:paint(0xa54b35,brick.clone())}
   for(const t of [materials.field,materials.roof,materials.flue])t.map.repeat.set(.289,.289)
   materials.flue.map.needsUpdate=true;materials.field.map.repeat.set(.394,.394)
   materials.glass.userData.noShadow=true
   cache.set(key,materials);return materials
 }
 function tools(k,b,lod,farm=false){
   const {T,box,group,plane,rod}=k,near=lod===0,far=lod===2,m=far?{}:atlas(k)
   const face=new T.PlaneGeometry(1,1),matrix=new T.Matrix4(),pivot=new T.Vector3(),spin=new T.Quaternion(),scale=new T.Vector3(),eul=new T.Euler()
   const R=k.rng(287401),hull=new T.IcosahedronGeometry(1,0)
   function label(id,x,y,z,w,h,ry=0,rx=0,rz=0){
      const [u,v,U,V]=m.cells[id]
      face.attributes.uv.array.set([u,V,U,V,u,v,U,v])
      matrix.compose(pivot.set(x,y,z),spin.setFromEuler(eul.set(rx,ry,rz,'YXZ')),scale.set(w,h,1))
      k.add(face,m.paint,matrix)
   }
   function bud(x,y,z,s,c,r=1,h=1){
      matrix.compose(pivot.set(x,y,z),spin.setFromEuler(eul.set(R()*.7,R()*3,R()*.318)),scale.set(s*r,s*h,s))
      k.add(hull,c,matrix)
   }
   function real(u,v){
      const p=CityGeo.rotate(u,v,b.ry-(farm?rise:0))
      return [b.x+p[0],b.z+p[1]]
   }
   function ground(x,z){return k.height?.(...real(x-(farm?F[0]:0),z-(farm?F[1]:0)))||0}
   function flush(){face.dispose();hull.dispose()}
   return {T,box,group,plane,rod,m,R,label,bud,near,far,ground,flush}
 }
 function blocks(k,b,lod,ctx,farm=false){
   const {T,box,group,plane,rod,m,R,label,bud,near,far,ground}=ctx
   const roof=[]
   for(const i of farm?[11,12]:[0,1,2,3,4,5,6,7,8,9,10]){
      const id=farm?farmBins[i-10]:bins[i],poly=b.members[id].map(([x,z])=>{
         const p=CityGeo.rotate(x-b.x,z-b.z,-b.ry+(farm?rise:0))
         return farm?[p[0]+F[0],p[1]+F[1]]:p
      })
      const [x,z,X,Z]=CityGeo.bbox(poly),u=(x+X)/2,v=(z+Z)/2,[height,rgb]=spec[i]
      const top=roof[i]=ground(u,v)+height,low=min(...poly.map(p=>ground(...p)))-.69
      if(!T.ShapeUtils.isClockWise(poly.map(p=>new T.Vector2(...p))))poly.reverse()
      const g=new T.BufferGeometry(),pos=[],uv=[],color=[],idx=[],c=new T.Color(rgb)
      for(let j=0;j<poly.length;j++){
         const [a,d]=poly[j],[A,D]=poly[(j+1)%poly.length],w=hypot(A-a,D-d)
         if(w<.004)continue
         const n=pos.length/3
         pos.push(a,low,d,A,low,D,A,top,D,a,top,d)
         uv.push(0,0,w/2.97,0,w/2.97,(top-low)/3.27,0,(top-low)/3.27)
         for(const r of [.79,.79,1.26,1.26])color.push(c.r*r,c.g*r,c.b*r)
         idx.push(n,n+1,n+2,n,n+2,n+3)
         if(!far&&w>.5)box((a+A)/2,top-.096,(d+D)/2,w+.022,.28,.37,ash,atan2(d-D,A-a))
      }
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(idx);g.computeVertexNormals()
      k.add(g,far?rgb:m.wall)
      const cap=new T.ShapeGeometry(new T.Shape(poly.map(q=>new T.Vector2(q[0],-q[1]))))
      cap.rotateX(-H);cap.translate(0,top-.148,0);k.add(cap,i%2?0x777469:0x929085)
      if(!far){
         box(u,top+.698,v,3.54,1.71,4.091,steel)
         box(u,top+1.66,v,3.87,.26,4.3,ash)
      }
      if(near)for(let j=0;j<7;j++){
         let a=x+3+R()*(X-x-6),d=z+3+R()*(Z-z-6)
         if(!CityGeo.contains(poly,a,d))continue
         box(a,top+.41,d,1.57,1.12,2.43,ash)
         box(a,top+.979,d,1.65,.127,2.52,steel)
         for(const s of S)rod(a,top+1,d+s*.56,a,top+1.11,d+s*.56,.452,iron,8)
      }
   }
   if(far)return
   function escape(x,y,h,count,brown){
      const paint=brown?0x873625:0x3a3330
      for(let i=0;i<count;i++){
         const a=y+i*h
         box(x,a,.657,4.094,.099,1.232,paint)
         box(x,a+.972,1.24,4.084,.054,.056,paint)
         const d=i%2===0?1:-1
         for(let j=0;j<14;j++)box(x-1.983+j*.305,a+.484,1.234,.027,.998,.036,paint)
         for(const s of S){
            box(x+s*1.978,a+.97,.682,.05,.064,1.161,paint)
            box(x+s*1.696,a-.406,.493,.055,1.349,.073,paint,0,.812)
         }
         if(i<count-1){
            for(let j=0;j<10;j++)box(x+(j-4.5)*d*.256,a+(j+.5)*h*.1,.768,.277,.041,.612,paint)
            for(let n of [0,.88])rod(x-d*1.28,a+n,1.06,x+d*1.28,a+n+h,1.06,.029,paint,4)
         }
      }
   }
   function storefront(id,w,head,open){
      const [,,color]=signs[id],fr=[0,1,3,4,6,19,27].includes(id)?0x362923:iron
      const aw=[0,1,2,3,6,7,8,12,14,16,18,20,23,26].includes(id)
      const type=id===9||id<4?id%3:id%8
      box(0,head+.431,.171,w,.936,.433,color)
      if(!open)label(id,0,head+.452,.401,min(6.461,w*.954),min(.891,w*.201))
      const n=max(1,round(w/3.33)),bw=w/n
      if(!near){label('d'+type,0,1.29,.081,w,2.44);return}
      box(0,.024,.242,w,.594,.408,fr)
      box(0,head-.057,.264,w,.104,.496,fr)
      for(let j=0;j<n;j++){
         const entry=j===floor(.5*n),a=-w*.5+(j+.5)*bw,h=head-.31
         label('d'+type,a,.309+h/2,.075,bw-.033,h)
         plane(a,.309+h/2,.171,bw-.03,h,m.glass)
         box(a,h-.246,.203,bw,.061,.063,fr)
         box(a-bw*.5+.045,head*.5,.181,.103,head,.28,fr)
         if(entry){
            for(const s of S){
               box(a+s*.91,1.113,.245,.062,2.263,.104,fr)
               box(a+s*.137,1.018,.296,.033,.522,.062,steel)
               box(a+s*.435,.863,.209,.88,.058,.069,steel)
            }
            box(a,1.106,.241,.055,2.264,.115,fr)
            box(a,2.231,.244,1.872,.082,.127,fr)
            if(!open)box(a,.106,.311,1.831,.218,.313,ash)
            label(id,a,2.443,.273,1.752,.319)
         }else{
            box(a,head*.5,.202,.048,head,.092,fr)
            label('p'+((id+j)%10),a+.461,1.23,.249,.629,.676)
         }
      }
      box(w/2-.041,head*.5,.185,.099,head,.281,fr)
      if(aw&&!open){
         const c=id===0?0x185138:color
         box(0,head-.176,.781,w,.084,1.392,c,0,.316)
         box(0,head-.482,1.42,w,.262,.072,c)
         for(const s of S)rod(s*(w/2-.133),head-.772,.191,s*(w/2-.133),head-.39,1.41,.027,steel,4)
         if(id===6||id===8||id===16||id===20||id===26)for(let j=.186;j<w-.19;j+=.44){
            box(j-w*.5,head-.132,.798,.193,.024,1.343,ivory,0,.316)
            box(j-w*.5,head-.47,1.46,.193,.249,.024,ivory)
         }
      }
      if(!open&&[1,7,12,15,18,20].includes(id)){
         const a=-w*.5+.373
         box(a,5.046,.736,.183,2.566,1.017,color)
         for(const s of S)label(id,a+s*.103,5.046,.736,2.457,.57,s*H,0,H)
      }
   }

   function front(i,x,z,X,Z,retail,levels,n,esc=0){
      const w=hypot(X-x,Z-z),a=atan2(z-Z,X-x),u=(x+X)/2,v=(z+Z)/2
      const base=ground(u,v),h=roof[i]-base,r=w/n,first=retail.length?4.011:1.021
      group(u,base,v,a,()=>{
         if(retail.length){
            const span=w/retail.length
            retail.forEach((id,t)=>{
               const q=(t+.5-retail.length/2)*span
               const dh=ground(u+q*cos(a),v-q*sin(a))-base
               // The original commercial bays and the newer door survey
               // have different widths. Retire lettering over the cut.
               const edited=near&&(i===1&&X>x&&t===0||i===7&&t===2||i===8&&t===4||i===10&&t===0)&&k.portals?.byBin(bins[i])
               group(q,dh,.09,0,()=>storefront(id,span-.032,i===9?2.466:2.933,edited))
            })
            if(near)box(0,first-.056,.204,w,.264,.443,stone)
         }
         if(!levels){
            if(near&&h>4.48){
               for(let j=0;j<=n;j++)box(-w*.5+j*r,(h+4.06)/2,.132,.181,h-4.076,.228,ivory)
               box(0,h-.456,.173,w,.144,.241,ivory)
               if(i===6)label(9,0,h-2.136,.319,9.86,1.716)
            }
            return
         }
         const floorH=(h-first-.599)/levels,tw=min(1.749,r*.593),th=min(2.021,.676*floorH)
         for(let j=0;j<n;j++){
            let q=(j+.5-n/2)*r
            const pair=(n%4>0&&j%4===1)?.196:j%4===2?-.146:0
            q+=pair
            for(let t=0;t<levels;t++){
               const cy=first+(t+.5)*floorH,style=(i*271+Math.imul(j,131)+t*7)%8
               label('w'+style,q,cy,.079,tw,th)
               if(!near)continue
               box(q,cy-th/2-.067,.098,tw+.272,.141,.305,ash)
               if(t===0||t===levels-1)box(q,cy+th/2+.104,.117,tw+.344,.207,.246,t===0?ivory:stone)
               if(style===6){
                  box(q,cy-th/2+.224,.184,tw*.79,.425,.401,ash)
                  box(q,cy-th/2+.23,.39,tw*.641,.312,.089,iron)
                  for(let f=0;f<3;f++)box(q,cy-th/2+.147+.091*f,.441,tw*.603,.023,.026,steel)
               }
            }
            if(near){
               box(q,h-.542,.173,.36,.324,.477,stone)
               if(i===0||i===1){
                  const b=q-r*.5
                  box(b,first+(h-first)*.51,.053,.263,h-first-.497,.196,0xa45843)
                  box(b,first+floorH-.18,.13,.377,.274,.273,ivory)
                  box(b,h-1.043,.13,.373,.371,.263,ivory,0,0,PI/4)
               }
            }
         }
         if(near){
            for(let t of [first+floorH-.11,h-.62])box(0,t,.127,w,.125,.331,stone)
            box(0,h-.168,.201,w+.047,.289,.49,ivory)
            for(let j=0;j<esc;j++)escape(-w/2+(j+.5)*w/esc,first+.292,floorH,levels,i===0||i===1)
            if(esc){
               const q=.354*w
               rod(q,.077,.214,q,h-.097,.214,.051,timber,5)
               for(let t=0;t<levels;t++)box(q,first+floorH*t,.223,.124,.069,.125,iron)
            }
         }
      })
   }
   if(farm){
      front(11,16.05,-374.68,16.48,-340.01,[20,13,21,11],4,12,2)
      front(11,16.09,-374.68,27.94,-374.83,[],5,4)
      front(12,-14.65,-298.61,-14.58,-374.59,[23,19,22,4,18,21,27,16],5,26,3)
      front(12,-14.58,-374.59,-26.05,-374.6,[],6,4)
      return
   }
   front(0,-14.81,-10.80,-14.87,-84.18,[0,6,5,4,7,19,13,8],5,26,3)
   front(0,-48.66,-.83,-14.81,-10.8,[1,24,3,0],5,12,2)
   front(0,-58.78,-72.05,-48.66,-.83,[],6,24)
   front(1,-89.44,11.84,-55.05,1.40,[1,26,2],5,12,2)
   front(1,-100.72,-25.36,-89.44,11.84,[14,17,19],5,14,1)
   front(1,-55.05,1.4,-61.95,-37.7,[],6,14)
   front(2,16.34,-45.45,16.47,-22.02,[5,11,12],0,5)
   front(2,21.34,-17.01,38.65,-17.32,[12,17,13],0,4)
   front(2,38.65,-17.32,50.07,-15.92,[14],0,3)
   for(let [x,z,X,Z] of [[16.47,-22.02,17.05,-19.36],[17.05,-19.36,18.46,-17.73],[18.46,-17.73,21.34,-17.01]]){
      front(2,x,z,X,Z,[],0,1)
      group((x+X)/2,ground(x,z),(z+Z)/2,atan2(z-Z,X-x),()=>{
         label('d3',0,1.5,.09,hypot(X-x,Z-z),2.899)
         box(0,3.465,.181,hypot(X-x,Z-z),1,.437,signs[12][2])
      })
   }
   front(3,16.12,-83.61,16.33,-46.89,[16,23,15,18],0,9)
   front(4,65.04,-16.01,80.34,-16.10,[19,22],5,6,1)
   front(5,50.07,-15.92,65.04,-16.01,[6,26],5,6,1)
   front(6,52.05,15.25,19,15.66,[10,9],0,8)
   front(6,19,15.66,24.25,46.16,[9,10],0,8)
   front(7,24.25,46.16,29.39,76.04,[21,5,19],5,11,1)
   front(8,105.28,14.6,52.05,15.25,[27,19,11,22,8,5],5,18,2)
   front(9,-14.87,-84.18,-14.74,-116.73,[23,18,21],0,7)
   front(10,-14.96,-135.69,-15.13,-166.36,[20,27,19],5,11,1)
 }
 // Quisqueya Plaza follows the old Dyckman carriageway, with a central
 // pedestrian aisle running between the two rows of terrace tables.
 const band=u=>-u*.294+2.47
 const tables=[[-80,1],[-74,2],[-68,1],[-63,0],[-46,2],[-40,0],[-34,1],[-28,0]]
 const stair={x:-11.35,z:69.83,a:-.17}
 function streetBlock(u,v){
   if(v>61&&v<76&&u< -8){
      const [x,z]=CityGeo.rotate(u-stair.x,v-stair.z,-stair.a)
      return abs(x)<1.11&&abs(z)<2.45
   }
   if(u< -24&&u> -83){
      for(const [x] of tables)if(hypot(x-u,band(x)+2.25-v)<1.038)return true
   }
   return false
 }
 function plaza(k,ctx){
   const {R,box,group,plane,rod,m,label,ground,T,near,bud}=ctx
   const y0=ground(stair.x,stair.z)
   // Fifth A-train stair at the edge of Anne Loftus Playground. Other
   // entrances at this intersection come from the regular city furniture.
   group(stair.x,y0,stair.z,stair.a,()=>{
      box(0,.041,0,2.067,.151,4.986,black)
      for(const s of S){
         box(s*.984,.168,0,.121,.346,4.821,green)
         box(s*.984,1.142,0,.103,.118,4.851,green)
         for(let a of [-2.36,0,2.36])box(s*.984,.613,a,.132,1.248,.141,green)
         box(s*.984,1.775,2.355,.096,1.284,.098,green)
         if(near){
            for(let a=0;a<22;a++)box(s*.984,.647,-2.27+a*.218,.029,.943,.033,green)
            rod(s*.788,1.03,2.393,s*.788,.168,1.143,.034,steel,7)
            box(s*1.012,.819,1.116,.14,.612,2.361,black)
            label(30,s*1.094,.822,1.121,2.291,.513,s*H)
            rod(s*.984,2.63,2.37,s*.984,2.908,2.37,.045,green,6)
            k.sphere(s*.984,2.944,2.37,.175,.174,.175,green)
            k.sphere(s*.984,2.887,2.37,.176,.127,.176,white)
         }
      }
      box(0,.618,-2.365,2.031,1.107,.111,green)
      box(0,2.445,2.361,2.179,.538,.138,black)
      label(30,0,2.447,2.441,2.104,.48)
      if(near){
         for(let j=0;j<19;j++)box(0,.117,2.236-4.47*(1-Math.exp(-j*.219)),1.849,.017,.03,0x716d62)
         box(0,.149,2.381,1.88,.053,.121,ochre)
         label(30,0,2.447,2.283,2.104,.48,PI)
      }
   })

   for(const [x,j] of tables){
      const z=band(x)+2.25,y=ground(x,z)-.141
      group(x,y,z,.277,()=>{
         const c=[0x1b5c54,0xb63826,0xd69d48][j]
         rod(0,.056,0,0,2.878,0,.047,iron,6)
         rod(0,.035,0,0,.104,0,.312,iron,8)
         rod(0,.786,0,0,.864,0,.562,oak,10)
         const g=new T.CylinderGeometry(.087,1.49,.452,8)
         g.translate(0,2.542,0);k.add(g,c)
         rod(0,2.229,0,0,2.329,0,1.49,c,8)
         if(near){
            for(let n=0;n<8;n++){
              const t=n*PI*.25
              rod(0,2.803,0,1.462*cos(t),2.337,1.462*sin(t),.017,white,4)
            }
            for(let n=0;n<3;n++)group(0,0,0,n*2*PI/3+.12,()=>{
               box(0,.458,.839,.457,.059,.442,c)
               box(0,.81,1,.457,.279,.055,c,0,.112)
               for(const s of S){
                 box(s*.189,.468,.978,.031,.931,.032,iron,0,.083)
                 box(s*.189,.214,.655,.032,.468,.032,iron,0,.181)
               }
               rod(0,.861,.392,0,1.008,.392,.049,white,5)
            })
         }
      })
   }
   if(!near)return
   for(let u of [-84,-77,-71,-48,-43,-37,-31,-24]){
      const v=band(u)+4.31
      group(u,ground(u,v)-.123,v,.286,()=>{
         box(0,.396,0,1.693,.957,.603,0x5c3928)
         for(let n=0;n<6;n++)box(0,.12+n*.129,.312,1.731,.087,.064,oak)
         for(let j=0;j<17;j++){
            const x=.699*(R()*2-1),z=.201*(R()*2-1)
            bud(x,.963+R()*.14,z,.169,[0x395322,0x748d35,0x48743d][j%3],1,1.46)
            if(j%2===0)bud(x,1.233+R()*.181,z,.067,[0xb83c4e,0xf9c85b][j%4===0?0:1],1.2)
         }
      })
   }
   for(const [u,U] of [[-81,-62],[-46,-26]]){
      const z=band(u)+4.71,Z=band(U)+4.71,y=ground(u,z)+3.27,Y=ground(U,Z)+3.27
      for(const [a,h,d] of [[u,y,z],[U,Y,Z]]){
         rod(a,h-3.53,d,a,h+.12,d,.043,iron,6)
         box(a,h-1.41,d,1.57,.419,.151,green,.275)
         label(28,a+.028,h-1.41,d+.091,1.503,.341,.275)
      }
      const cord=t=>[u+(U-u)*t,y+(Y-y)*t-.33*sin(t*PI),z+(Z-z)*t]
      for(let j=0;j<17;j++){
         const p=cord(j/17)
         rod(...p,...cord((j+1)/17),.012,iron,3)
         rod(...p,p[0],p[1]-.098,p[2],.019,black,4)
         bud(p[0],p[1]-.139,p[2],.055,m.light,1,1.183)
      }
   }
 }
 function build(k,b,lod=0){
   const c=tools(k,b,lod)
   c.group(b.x,0,b.z,b.ry,()=>{blocks(k,b,lod,c);if(!c.far)plaza(k,c)})
   c.flush()
 }
 // Dyckman Farmhouse. Local +Z is the porch facing Broadway, not grid south.
 const lawn=14.239,deck=15.183,gate=12.68,edge=10.986
 const inGarden=(x,z)=>x>=-14.3&&x<=13.82&&z>=-13.18&&z<=edge
 function farmWalk(x,z){
   if(abs(x)<1.226&&z>edge&&z<13.238)return gate
   if(!inGarden(x,z))return null
   if(abs(x)<1.36&&z>8.932)return lawn+(gate-lawn)*(z-8.932)/(edge-8.932)
   if(abs(x)<1.132&&abs(z)>6.542&&abs(z)<=7.814)return lawn+(deck-lawn)*(7.814-abs(z))/1.272
   if(abs(x)<6.371&&abs(z)<=6.542&&abs(z)>=4.411)return deck
   return lawn
 }
 function farmBlock(x,z){
   if(!inGarden(x,z))return false
   if(abs(x)<6.47&&abs(z)<4.604)return true
   if(x< -6.21&&x> -11.76&&z> -4.518&&z<(x> -8.78?4.62:2.29))return true
   if(z>8.89&&z<edge-.013&&abs(abs(x)-1.311)<.223)return true
   if(abs(x)<6.566&&abs(z)<6.699&&abs(z)>6.341&&abs(x)>1.014)return true
   if(abs(x)<1.446&&abs(x)>.912&&abs(z)>6.497&&abs(z)<7.885)return true
   if(abs(abs(x)-6.313)<.217&&abs(z)>4.45&&abs(z)<6.626)return true
   if((x< -14.126||x>13.68||z< -12.979||z>10.783)&&!(abs(x)<1.186&&z>10))return true
   return false
 }

 function farmhouse(k,c){
   const {T,box,plane,group,rod,m,bud,label,R,near,far}=c
   const field=far?0x988772:m.field,roof=far?0x796250:m.roof
   const siding=0xe8e0cb,cream=0xf7f2e3,trim=0xd3cdb9,shutter=0x214734,pine=0x564030,glass=0x3b5052
   const leaf=[0x2f542b,0x4a6c32,0x576d2c,0x729439],bloom=[0xefb6b5,0xe16b69,0xc9455e,0xf4dcb8]
   const ridge=21.353,wall=18.372
   const profile=[[0,ridge],[2.972,20.565],[4.423,18.545],[5.566,18.152],[6.341,18.005],[6.946,17.98]]
   function pitched(width,pts){
      for(let i=1;i<pts.length;i++){
         const [z,y]=pts[i-1],[Z,Y]=pts[i],a=atan2(y-Y,Z-z),length=hypot(Z-z,Y-y)
         for(let d of S){
            box(0,(Y+y)*.5,d*(z+Z)*.5,width,.147,length+.047,roof,0,a*d)
            if(!far){
               for(let s of S)box(s*width*.5,(Y+y)*.5-.028,d*(z+Z)*.5,.127,.192,length+.069,trim,0,a*d)
               if(near){
                  const n=round(length/.237)
                  for(let j=0;j<n;j++){
                     const t=(j+.331)/n
                     box(0,y+(Y-y)*t+.081*cos(a),d*(z+(Z-z)*t+.081*sin(a)),width,.019,.029,0x4e4034,0,d*a)
                  }
               }
            }
         }
      }
      box(0,pts[0][1]+.069,0,width+.061,.102,.179,0x8a6d4e)
   }
   function chimney(x,z,top){
      const material=far?rust:m.flue
      box(x,top-1.42,z,.971,2.84,.799,material)
      if(!far){
         box(x,top-.23,z,1.089,.206,.933,material)
         box(x,top-.079,z,1.231,.111,1.032,ash)
         for(const s of S)box(x+s*.206,top+.056,z,.303,.173,.454,timber)
         box(x,top-1.46,z,1.178,.159,1.023,slate)
      }
   }
   // The kitchen wing has its own chimney and steps. Main gables run
   // perpendicular to the porch. Clapboards pick up raking afternoon light.
   box(0,14.476,0,12.831,1.91,8.921,field)
   box(0,16.789,0,12.788,3.341,8.917,siding)
   box(0,18.873,0,12.781,.953,7.222,trim)
   pitched(13.543,profile)
   for(let s of S){
      group(s*6.412,0,0,s*H,()=>{
         const outline=[[-4.44,18.357],[-2.977,20.569],[0,ridge],[2.977,20.569],[4.44,18.357]]
         const g=new T.ShapeGeometry(new T.Shape(outline.map(p=>new T.Vector2(...p))))
         k.add(g,siding)
         if(near)for(let y=15.267;y<ridge-.093;y+=.149){
            const half=y<18.54?4.443:y<20.566?4.441-(y-18.54)*.723:2.97-(y-20.566)*3.754
            box(0,y,.019,2*max(.067,half),.018,.033,0xc8bcaa)
         }
      })
      chimney(s*5.384,.149,22.544)
   }
   group(-8.993,0,-1.143,0,()=>{
      box(0,15.239,0,5.198,2.337,6.641,field)
      box(0,16.807,0,5.187,1.107,6.573,siding)
      const pts=[[0,18.998],[3.684,17.052]]
      pitched(5.665,pts)
      for(let s of S)group(s*2.602,0,0,s*H,()=>{
         const g=new T.ShapeGeometry(new T.Shape([[-3.336,17.18],[0,18.98],[3.336,17.18]].map(p=>new T.Vector2(...p))))
         k.add(g,siding)
      })
      chimney(-1.964,.316,19.793)
      box(1.376,15.002,4.432,2.191,1.472,2.39,field)
      box(1.332,16.367,4.338,2.122,1.872,2.497,siding)
      box(1.33,17.167,4.41,2.681,.16,2.996,roof,0,.164)
   })
   if(far)return
   function sash(x,y,width=1.233,h=1.641,slats=true){
      const l=width*.5
      box(x,y,.039,width+.15,h+.146,.091,cream)
      box(x,y,.097,width,h,.049,glass)
      box(x,y-h*.5-.041,.132,width+.294,.1,.269,trim)
      box(x,y+h*.5+.067,.117,width+.22,.147,.174,cream)
      if(slats)for(const s of S)box(x+s*(l+.342),y,.104,.491,h+.027,.117,shutter)
      if(!near)return
      for(const s of S){
         box(x+s*width*.163,y,.154,.023,h,.04,cream)
         box(x,y+s*h*.251,.153,width,.027,.033,cream)
         if(slats){
            const a=x+s*(l+.342)
            for(let t of S)box(a+t*.209,y,.17,.048,h,.064,0x183f2e)
            for(let i=0;i<13;i++)box(a,y-h*.465+i*h*.077,.181,.388,.041,.047,0x416046,0,-.37)
            for(let t of S)box(a,y+h*.397*t,.197,.396,.044,.041,iron)
         }
      }
      box(x,y,.163,width,.072,.052,cream)
   }
   function door(x,y,w,h){
      box(x,y+h*.5,.053,w+.294,h+.186,.128,trim)
      box(x,y+h*.5,.121,w,h,.078,shutter)
      box(x,y+h*.5,.163,w,.061,.074,0x365d42)
      for(const s of S)for(let i=0;i<2;i++){
         const a=x+s*w*.221,b=y+h*(.25+i*.5)
         box(a,b,.17,w*.333,h*.398,.054,0x143029)
         box(a,b,.201,w*.265,h*.366,.028,0x2b4d36)
      }
      box(x,y+h+.051,.155,w+.427,.119,.216,cream)
      if(near){
         k.sphere(x+w*.376,y+.962,.234,.057,.057,.057,0xb7985e)
         for(const s of S)box(x-w*.359,y+h*.5+s*.713,.243,w*.271,.061,.029,iron)
      }
   }
   for(let s of S){
      group(0,0,0,s>0?0:PI,()=>{
         if(near)for(let j=0;j<21;j++)box(0,deck+.079+j*.149,4.476,12.814,.019,.038,0xb5aa9a)
         group(0,0,4.46,0,()=>{
            for(let x of [-4.84,-2.474,2.474,4.84])sash(x,16.753,1.055,1.741)
            door(0,deck,1.387,2.36)
         })
         box(0,14.631,5.449,12.883,1.039,2.163,field)
         box(0,deck-.089,5.461,12.917,.18,2.212,oak)
         if(near)for(let j=0;j<11;j++)box(0,deck+.009,4.534+j*.188,12.77,.012,.012,pine)
         for(let x of [-6.25,-3.582,-1.167,1.167,3.582,6.25]){
            box(x,16.541,6.342,.178,2.766,.171,cream)
            box(x,deck+.192,6.342,.24,.384,.246,trim)
            box(x,17.757,6.342,.296,.183,.248,trim)
            if(near)box(x,17.646,6.342,.214,.071,.224,siding)
         }
         box(0,17.791,6.385,13.079,.19,.211,cream)
         box(0,17.984,6.955,13.593,.174,.093,0xe5dcce)
         for(let d of S){
            for(let y of [deck+.173,deck+.834]){
               box(d*3.71,y,6.349,5.119,.073,.08,cream)
               box(d*6.247,y,5.424,.083,.071,1.96,cream)
            }
            if(near){
               for(let j=0;j<27;j++)box(d*(1.289+j*.183),deck+.51,6.342,.037,.667,.037,cream)
               for(let j=0;j<10;j++)box(d*6.247,deck+.51,4.561+j*.179,.037,.667,.037,cream)
            }
         }
         if(near)for(let j=0;j<25;j++)box((j-12)*.526,17.965,5.742,.066,.083,2.276,trim,0,.147)
      })
      group(6.427*s,0,0,s*H,()=>{
         sash(-1.51,19.294,.858,1.108,false)
         sash(1.51,19.294,.858,1.108,false)
         if(s===1)for(let x of [-2.54,0,2.54])sash(x,16.742,1.097,1.531)
      })
   }
   group(-11.604,0,-1.143,-H,()=>{sash(-1.716,15.817,.984,1.353);sash(1.682,15.817,.984,1.353);sash(0,17.941,.649,.76,false)})
   group(-7.655,0,4.469,0,()=>door(0,14.475,1.078,2.146))
   group(-10.22,0,2.189,0,()=>sash(0,15.756,1.217,1.47))
   if(near)for(let s of S){
      for(let z of [-2.045,2.167])box(s*6.422,16.544,z,.107,2.936,.122,cream)
      rod(s*6.46,17.937,6.738,s*6.46,14.399,6.738,.044,steel,7)
      rod(s*6.46,14.405,6.738,s*6.762,14.356,6.738,.044,steel,7)
   }
 }

 function gardens(k,c){
   const {T,box,plane,group,rod,m,bud,label,R,near,far}=c
   const field=far?0x978776:m.field,walk=far?0x855343:m.flue
   const leaf=[0x285229,0x385d2e,0x627b38,0x55752a,0x668135]
   const bloom=[0xdfaaaf,0xd66461,0xb43a57,0xf0cdb6,0xe5c969]
   // Two terrace wings leave the original grade at the foot of the stairs.
   box(-.24,lawn-1.534,-2.124,28.12,3.034,22.112,field)
   box(-.24,lawn-.037,-2.126,28.11,.07,22.099,0x67834a)
   for(const s of S){
      const w=s===1?12.459:12.939,x=s*(1.36+w/2)
      box(x,lawn-1.538,9.963,w,3.037,2.049,field)
      box(x,lawn-.03,9.963,w,.06,2.042,0x608141)
      box(x,lawn-.964,10.893,w,2.094,.274,field)
      box(x,lawn+.114,10.902,w,.105,.398,ash)
   }
   if(far)return
   for(let j=0;j<4;j++)for(let t=0;t<4;t++)box((j-1.5)*.611,gate-.098,11.255+.56*t,.608,.187,.554,ash)
   box(-.287,lawn+.016,-9.173,25.79,.048,1.839,walk)
   box(-.155,lawn+.016,8.149,25.682,.048,1.427,walk)
   for(const s of S){
      box(s*12.522,lawn+.014,-.877,1.164,.049,16.934,walk)
      box(0,lawn+.012,s*7.341,2.338,.067,1.794,walk)
   }
   function steps(z,Z,y,Y,w,n,a){
      for(let j=0;j<n;j++){
         const t=(j+.5)/n,h=y+(Y-y)*(j+1)/n,v=z+(Z-z)*t
         box(0,h-.844,v,w,1.679,abs(Z-z)/n+.006,a?oak:field)
         box(0,h+.004,v,w+.065,.044,abs(Z-z)/n+.064,a?0x917050:0xb4aa94)
      }
      for(const s of S){
         const x=s*(w/2-.055)
         rod(x,y+.94,z,x,Y+.94,Z,.039,a?white:iron,6)
         for(let t of [0,.49,1]){
            const h=y+(Y-y)*t,v=z+(Z-z)*t
            box(x,h+.382,v,.079,1.208,.075,a?ivory:iron)
         }
      }
   }
   steps(edge,8.932,gate,lawn,2.602,8,false)
   for(let s of S)steps(s*7.814,s*6.542,lawn,deck,2.202,5,true)
   // Brick walkway immediately beside the lower stair landing.
   for(let s of S){
      box(s*1.375,13.412,9.95,.157,1.696,2.147,field)
      box(s*1.375,14.274,9.961,.193,.107,2.17,ash)
      for(let x of [s*1.581,s*6.731,s*12.568]){
         box(x,14.443,10.881,.544,1.194,.578,field)
         box(x,15.061,10.881,.691,.13,.666,ash)
      }
      for(let y of [lawn+.329,lawn+.869])box(s*7.302,y,10.893,11.812,.058,.069,iron)
      if(near)for(let j=0;j<58;j++)box(s*(1.927+j*.199),lawn+.601,10.888,.027,.857,.035,iron)
      for(let d of [-13.077,13.689]){
         const rz=s>0?5.971:-6.127
         box(d,lawn+.594,rz,.058,.073,11.967,iron)
         if(near)for(let j=0;j<34;j++)box(d,lawn+.389,rz-5.756+j*.35,.034,.929,.046,iron)
      }
   }
   group(-3.281,lawn,10.85,0,()=>{
      for(let s of S)box(s*.94,.874,.068,.101,1.926,.103,iron)
      box(0,1.426,.143,2.58,.911,.099,0x303732)
      label(29,0,1.426,.209,2.458,.656)
   })
   // Terraced beds, arbor, orchard and low rock borders around the open loop.
   // Leaf clusters are built from several intersecting cutouts, avoiding
   // geometric spheres without paying for geometry on every individual leaf.
   if(!m.spray){
      let seed=1024
      const rand=()=>{seed=Math.imul(seed,16807)>>>0;return seed/4294967296}
      const tex=k.tex(384,384,c=>{
         for(let n=0;n<87;n++){
            const angle=n*2.394,d=(.11+.85*Math.sqrt(rand()))*156,x=188+d*cos(angle),y=183+d*sin(angle)
            c.beginPath();c.moveTo(189,205);c.quadraticCurveTo(x+11,192,x,y)
            c.lineWidth=1.2;c.strokeStyle='#504737';c.stroke()
            for(let j=0;j<19;j++){
               const u=x+(rand()-.5)*53,v=y+(rand()-.5)*49
               c.save();c.translate(u,v);c.rotate(rand()*PI)
               c.fillStyle=['#397021','#4f7d29','#31571b','#557828','#5e932d','#63893b','#78943c','#8a9c37'][floor(8*rand())]
               c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-4,12,11,0);c.quadraticCurveTo(0,-11,-12,0);c.fill()
               c.restore()
            }
         }
      })
      m.spray=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,alphaTest:.49,roughness:.904,emissive:0x111807})
   }
   function spray(x,y,z,size,n){
      for(let i=0;i<n;i++)plane(x,y+.081*R(),z,size*(.91+R()*.22),size,m.spray,i*2.39+R(),(.5-R())*2.58,R()*1.54)
   }
   function bed(x,z,w,d,n){
      box(x,lawn+.079,z,w,.185,d,earth)
      for(let s of S){
         box(x,lawn+.142,z+s*d/2,w+.197,.153,.12,timber)
         box(x+s*w/2,lawn+.146,z,.129,.151,d,timber)
      }
      const count=near?n:round(n*.271)
      for(let j=0;j<count;j++){
         const a=x+(R()-.5)*w,v=z+(R()-.5)*d,h=.323+R()*.267,s=near?.263:.472
         spray(a,lawn+h,v,s*3.886,near?3:2)
         if(near&&j%2===0)for(let t=0;t<3;t++)bud(a+.172*(R()-.5),lawn+h+.301+R()*.079,v+.329*(R()-.5),.057+.039*R(),bloom[(j+t)%5],1.198,.841)
      }
   }
   for(let s of S){
      bed(s*6.57,9.792,8.761,1.096,68)
      bed(s*7.111,-11.514,9.889,1.291,59)
      bed(s*3.992,-7.436,4.344,1.301,35)
   }
   for(let x of [7.94,10.763])for(let z of [-4.33,.84,5.22])bed(x,z,1.736,3.273,33)
   bed(-9.122,-6.309,4.365,2.351,44);bed(-10.066,5.177,2.201,3.061,33)
   if(near){
      group(9.213,lawn,5.758,0,()=>{
         for(let s of S){
            for(let t of S)box(s*1.272,1.331,t*.712,.118,2.673,.122,0x665641)
            box(0,2.63,s*.774,3.335,.183,.129,oak)
         }
         for(let j=0;j<8;j++)box((j-3.5)*.414,2.757,0,.108,.132,2.156,oak)
         for(let j=0;j<31;j++)spray(2.93*(R()-.5),2.84+R()*.217,1.627*(R()-.5),.982,3)
      })
      for(let s of S){
         group(s*9.861,lawn,-10.183,0,()=>{
            for(let j=0;j<4;j++){
               box(0,.427,.133*j,1.91,.044,.109,oak)
               box(0,.656+.132*j,-.084,1.928,.105,.046,oak)
            }
            for(let a of S){
               box(a*.759,.208,.256,.09,.469,.119,iron)
               box(a*.759,.549,-.041,.084,1.173,.057,iron)
            }
         })
      }
   }
   for(const [x,z,h] of [[-12.9,7.21,5.24],[-12,-11,6.091],[11.849,-8.43,7.493],[10.658,8.438,4.199]]){
      rod(x,lawn-.33,z,x+.244,lawn+h*.812,z-.136,.192,bark,7)
      for(let j=0;j<(near?12:6);j++){
         const a=j*2.402,v=z+sin(a)*1.417,u=x+cos(a)*1.62,y=lawn+h+R()*2.703
         rod(x+.179,lawn+h*.549,z,u,y,v,.076,bark,4)
         spray(u,y,v,3.68,near?6:3)
         if(near)for(let j=0;j<4;j++){
            const dx=2*R()-1,dz=2*R()-1
            rod(u,y-1.27,v,u+dx,y,v+dz,.043,bark,4)
            spray(u+dx,y-.55,v+dz,1.861,3)
         }
      }
   }
 }
 function farmBuild(k,b,lod=0){
   const c=tools(k,b,lod,true)
   c.group(b.x,0,b.z,b.ry,()=>{
      c.group(0,0,0,-rise,()=>c.group(-F[0],0,-F[1],0,()=>blocks(k,b,lod,c,true)))
      gardens(k,c);farmhouse(k,c)
   })
   // West 204th Street return. The recessed shop sits on an 8.47 m
   // section of masonry between two deeper walls, off the avenue.
   const r=c.near&&k.portals?.byBin(1064955)
   if(r)c.group(r.x,r.y,r.z,r.ry,()=>{
      const {box,rod,label}=c
      box(.724,3.134,.094,8.442,.291,.377,stone)
      box(.724,3.314,.219,8.461,.114,.324,ivory)
      box(0,3.237,.756,6.689,.077,1.526,0x6c2021,0,.219)
      box(0,2.962,1.497,6.715,.245,.076,0x732823)
      box(0,2.864,1.543,6.72,.028,.036,ochre)
      for(const s of S){
         const x=3.12*s
         rod(x,4.073,.108,x,3.096,1.412,.025,iron,6)
         box(x,4.062,.074,.148,.21,.133,steel)
      }
      for(let j=0;j<4;j++)for(let column=0;column<3;column++){
         const x=.72+(column-1)*2.673,y=5.329+3.257*j
         label('w'+(j+column*3)%8,x,y,.051,1.412,1.943)
         box(x,y-.994,.089,1.617,.162,.294,ash)
         box(x,y+1.047,.073,1.637,.188,.219,stone)
      }
   })
   c.flush()
 }

 window.Landmarks ||= {}
 window.Landmarks.inwood={bins,absoluteY:true,lon:-73.927270435074,lat:40.865542831745,north,w:221,depth:305,h:35,block:streetBlock,build,
    init(k,b){window.CityDoorCut?.(k,b,this,[
      {id:1064935,head:3.136,h:4.023,trim:0x271e1b,cutReach:1.76,fascia:'MAMASUSHI'},
      {id:1064226,trim:0x6e1e18},
      {id:1064228,h:3.931,trim:0x75281c,cutReach:1.76},
      {id:1064947,trim:0x1c514d,cutReach:1.76}
    ])}}
 window.Landmarks.dyckmanFarm={bins:farmBins,ignoreBins:['1075616'],absoluteY:true,
    lon:-73.92285750986271,lat:40.86738640892867,north:farmNorth,w:173,depth:131,h:35,
    walk:farmWalk,block:farmBlock,build:farmBuild,
    init(k,b){window.CityDoorCut?.(k,b,this,[{id:1064955,trim:0x782923}])}}

 // Inwood survey from the December archive. Each group begins with its
 // cell, lon, lat, bounds and roof height, then building records.
 // [BIN,cm,floors,year,address number,class,fronts]. Fronts carry
 // [x dm,z dm,width dm,rotation mrad,...local sign IDs].
 const shopNames=["CLOISTERS GRILL","WILLOW CORNER DELI","RUSTICO CRAFT SANDWICHES","PATE PALO","MAMAJUANA CAFE","BEECH FRUIT & VEG","HAVEN DELI","SUBWAY","DYCKMAN BAKERY","DYCKMAN PHARMACY","CANAL SANDWICHES","CANAVE","SILVER COLOR STUDIO","THE INWOOD FARM","TD BANK","INWOOD BAR AND GRILL","PJWINE.COM","DAWN KITCHEN","RED 96 GROCERY","CHASE","BURGER KING","MERCER PINE GOURMET","ANALIA'S RESTAURANT","CASA EMILIO RESTAURANT","BAMBOO EMPANADAS & JUICE BAR","PEARL DRUGS","THE LIFFY II BAR","INWOOD LOCAL","YUMMY THAI","BUUNNI COFFEE","DICHTER PHARMACY","CITIBANK","VITAL PHARMACY GROUP","GRANDPA'S BRICK OVEN PIZZA","SILVER SANDWICHES","SERRANO SALSA","DYCKMAN BAR & KITCHEN","CANAL PRODUCE","LA NUEVA ESPANA","BOCA CHICA SEAFOOD","TACO MIX","APPLE BANK","SPRUCE 132 NAIL BAR","SANTA ISABEL PHARMACY","SABOR TROPICAL","PARK TERRACE DELI","HAVEN COLOR STUDIO","MAMA TACO","PATOK BY RACH","POST BILLIARDS CAFE","MOON RIVER WINE & LIQUORS","GUACADO MEXICAN GRILL","EQUIS PICA POLLO","NOEL'S PIZZA","ELIZABETH & CO FINE JEWELRY","TROCITOS DE MEXICO","RAIL BARBER CO.","DISFRUTA","129 POST GROCERY STORE","FLORIDITA 3865","TULCINGO AZTECA","LIQUID","ANTILLANA MEAT MARKET"]
 const ledger=[
["25",-73.9285838173,40.867343216,276,343,24,[
  [1065052,1920,6,1926,1825,"D4",[[-34053,-166974,329,442],[-34395,-166820,124,309],[-34288,-166862,105,443],[-34217,-166937,75,-1126],[-34253,-166961,44,441]]],
  [1065053,2140,6,1920,1803,"D4",[[-34910,-167083,342,1313],[-35192,-166797,206,-257],[-34981,-166815,125,1313],[-35003,-166930,101,-257],[-35045,-166763,97,-161],[-35216,-166995,58,-257],[-35077,-166955,55,-256],[-35111,-166937,53,1314]]],
  [1065054,2204,6,1925,1795,"D7",[[-35500,-167215,309,-1821,0],[-35438,-166861,303,-257],[-35569,-166959,122,-1828],[-35491,-167053,99,-257],[-35272,-167009,57,-258],[-35395,-167001,57,-1829],[-35415,-167036,57,-257]]],
  [1065055,2245,6,1926,1793,"D4",[[-35859,-166972,257,-267],[-35672,-167173,147,1304],[-35718,-166999,128,1303],[-35748,-167118,119,-267],[-35627,-167338,109,1304],[-35813,-167108,53,1304],[-35765,-167297,43,1306],[-35917,-167170,42,-267]]],
  [1065056,2321,6,1920,1781,"D1",[[-36239,-167264,176,-1444],[-36174,-167380,129,-260],[-36220,-167458,126,-1829],[-36167,-167140,111,-3021],[-36174,-167183,110,105],[-36217,-167079,109,-1469],[-36027,-167187,96,-267],[-36178,-167026,66,21],[-36118,-167342,45,-1842],[-36079,-167022,44,-118],[-36036,-167015,44,-178],[-36123,-167025,44,-54],[-36115,-167168,42,-1409]]],
  [1065057,1582,5,1925,37,"C7",[[-34478,-168076,207,-1836],[-34414,-168311,158,-1837],[-34275,-167918,132,-265,1,2],[-34442,-167959,130,-265],[-34282,-168159,127,-1836],[-34331,-167962,56,-1836],[-34344,-167994,41,-264]]],
  [1065058,1961,6,1925,55,"D1",[[-34300,-168725,169,-1841],[-34363,-168499,166,-1841],[-34226,-168582,67,-1840],[-34197,-168389,42,-1841]]],
  [1065059,1907,5,1925,34,"C1",[[-33621,-169489,263,2775],[-33519,-169361,167,1311],[-33562,-169140,162,1311],[-33714,-169293,148,1344],[-33593,-169232,108,2881]]],
  [1065060,1950,5,1926,30,"C1",[[-33609,-168962,207,1311],[-33679,-168699,202,1311],[-33801,-168872,182,1311],[-33697,-168808,92,2882]]],
  [1065061,2099,6,1926,20,"D1",[[-33723,-168532,144,1311],[-33777,-168329,144,1311],[-33870,-168462,66,1311],[-33961,-168329,51,1311],[-33876,-168635,47,1312]]],
  [1065062,1793,5,1930,2,"C7",[[-33892,-167917,208,1305],[-33828,-168153,157,1305],[-34147,-167883,133,-265,3],[-33982,-167834,129,-266,4],[-34018,-168090,126,1305],[-34076,-167894,58,1306],[-34048,-167916,42,-264]]],
  [1065063,2227,6,1935,91,"D4",[[-33946,-170103,155,-1808],[-33735,-169733,153,-359],[-33946,-169813,145,-359],[-33997,-169907,142,-1812],[-33785,-169819,127,-1930],[-33634,-169753,111,1013],[-33617,-169871,100,1006],[-33523,-169929,98,1005],[-33798,-169892,76,-358],[-33929,-170019,72,-237],[-33900,-169984,54,-1807],[-33570,-169901,48,-566]]],
  [1077201,1208,3,1920,65,"C0",[[-34261,-168857,48,-1820]]],
  [1077203,805,2,1945,67,"C0",[[-34238,-168949,46,-1821]]],
  [1077205,880,2,1940,69,"C3",[[-34220,-169022,50,-1824]]],
  [1077217,935,2,1940,81,"C3",[[-34090,-169518,49,-1829]]],
  [1080397,844,2,1940,83,"C3",[[-33914,-169598,90,2885],[-33995,-169625,81,2884],[-34065,-169612,50,-1829]]],
  [1080538,447,1,1940,83,"C3",[[-33802,-169558,55,2884]]],
  [1082507,819,2,1940,71,"C0",[[-34193,-169113,49,-1826]]],
  [1082508,883,2,1940,73,"C2",[[-34175,-169186,50,-1816]]],
  [1082509,804,2,1920,75,"B1",[[-34151,-169279,46,-1817]]],
  [1082510,928,2,1920,77,"C0",[[-34132,-169352,51,-1811]]],
  [1082511,867,2,1945,79,"C0",[[-34110,-169444,48,-1810]]],
  [1087603,1341,4,1998,1815,"M9",[[-34747,-167081,354,-1819],[-34810,-166832,54,-1820],[-34788,-166881,53,-1820],[-34529,-166847,51,-248],[-34667,-166807,50,-248],[-34793,-166799,50,-247],[-34730,-166821,47,1322],[-34558,-166836,36,1321]]]]],
["43",-73.923198884,40.8689761147,113,150,23,[
  [1064971,2063,6,1932,121,"D1",[[-31896,-172049,225,-2125],[-31712,-172032,59,-2125],[-31800,-171891,58,-2125]]],
  [1064972,2061,6,1928,125,"D1",[[-31802,-172202,135,-2125],[-31716,-172341,105,-2125],[-31677,-172230,43,-2123]]],
  [1065072,2148,6,1937,116,"D1",[[-32419,-172028,154,2586],[-32294,-171891,146,1015],[-32537,-172028,132,-2477],[-32484,-171948,43,1014],[-32410,-171902,43,-2126]]],
  [1080545,1660,5,1920,128,"C1",[[-32251,-172339,168,-561],[-32047,-172284,166,1010],[-32130,-172238,90,-560],[-32158,-172278,39,-2133]]],
  [1080546,1740,5,1920,128,"C1",[[-31958,-172426,168,1009]]],
  [1080547,1768,5,1920,128,"C1",[[-31869,-172567,166,1010]]],
  [1080548,1754,5,1920,128,"C1",[[-31780,-172709,168,1009],[-31967,-172754,46,1009]]],
  [1080549,1739,5,1920,128,"C1",[[-31691,-172851,169,1010],[-31879,-172897,45,1010]]],
  [1080550,1766,5,1920,128,"C1",[[-31680,-173120,268,2581],[-31606,-172986,149,1010],[-31797,-173040,38,1008]]],
  [1091578,2225,7,2024,112,"D6",[[-32375,-171762,159,1001],[-32492,-171885,75,-2335],[-32558,-171811,45,-2243],[-32531,-171843,40,-2299]]]]],
["44",-73.9248200389,40.8680990913,248,214,30,[
  [1064951,1951,7,2019,11,"D6",[[-32248,-170061,152,-2118]]],
  [1064952,1839,5,1916,15,"C4",[[-32169,-170188,148,-2136]]],
  [1064953,2107,6,1937,25,"D4",[[-31918,-170582,128,-2137],[-32013,-170433,119,-2136],[-31873,-170446,42,-2137]]],
  [1064954,2060,6,1925,33,"D4",[[-31526,-170953,265,2576],[-31767,-170821,123,-2137],[-31671,-170972,123,-2136],[-31530,-170801,108,2575],[-31701,-170852,78,2577],[-31653,-170855,56,-2136]]],
  [1064958,2054,5,1924,65,"C1",[[-32986,-170065,271,-558],[-32977,-170334,128,-2129],[-33068,-170189,124,-2129],[-32976,-170259,81,-558],[-32902,-170185,73,-2129],[-32827,-170132,62,-558],[-32909,-170233,61,-557]]],
  [1064959,1895,5,1930,73,"C1",[[-32902,-170454,155,-2129]]],
  [1064960,1816,5,1920,77,"C1",[[-32821,-170584,152,-2129]]],
  [1064961,2048,6,1930,81,"C1",[[-32740,-170714,153,-2130]]],
  [1064962,1933,6,1925,85,"C1",[[-32659,-170843,151,-2129]]],
  [1064963,1808,5,1930,89,"C7",[[-32584,-170963,133,-2129],[-32489,-171115,129,-2129],[-32435,-170978,69,-2129]]],
  [1064964,1816,5,1930,97,"C7",[[-32180,-171352,273,2584],[-32421,-171224,129,-2129],[-32330,-171371,128,-2129],[-32351,-171257,84,2583],[-32250,-171224,71,-2129],[-32295,-171210,61,2585]]],
  [1064965,2032,6,1925,686,"D1",[[-31893,-171178,268,2584],[-31906,-170905,124,1013],[-31811,-171056,120,1013],[-31914,-170983,98,2583],[-31941,-171033,57,1013]]],
  [1064966,1813,5,1930,30,"C1",[[-31971,-170799,125,1012],[-32069,-170644,122,1013],[-32117,-170782,68,1013],[-32249,-170707,38,1012]]],
  [1064967,1873,5,1925,24,"C6",[[-32141,-170529,150,1012]]],
  [1064968,1911,6,1928,10,"D1",[[-32218,-170404,144,1013],[-32388,-170132,140,1013],[-32303,-170268,84,1012],[-32420,-170262,49,1013],[-32349,-170373,47,1012]]],
  [1064969,1878,5,1925,2,"C1",[[-32699,-169890,270,-558],[-32567,-170013,176,-558],[-32550,-169873,129,1012],[-32459,-170019,126,1013],[-32660,-170029,71,1014]]],
  [1064970,1791,5,1918,109,"C6",[[-32041,-171562,266,-554],[-31996,-171887,155,-2125],[-32117,-171693,142,-2125],[-31926,-171700,134,-2125],[-32001,-171799,84,-554],[-31890,-171596,44,-554]]],
  [1064980,2068,6,1925,46,"D4",[[-31772,-171396,300,-553],[-31600,-171389,168,1017],[-31491,-171565,142,1017],[-31583,-171537,128,-553],[-31725,-171625,63,-553],[-31651,-171549,51,1018],[-31774,-171642,38,-555]]],
  [1065064,1020,2,1920,105,"B1",[[-33886,-170256,57,-1811]]],
  [1065065,2182,6,1937,115,"D4",[[-33851,-170468,84,-1878],[-33816,-170542,77,-1835],[-33625,-170583,41,-1834],[-33772,-170628,38,-1860],[-33791,-170594,37,-1835]]],
  [1065066,2218,6,1930,119,"D1",[[-33711,-170717,180,-2240],[-33563,-170885,152,-2321]]],
  [1065067,2318,6,1927,139,"D1",[[-33237,-171252,206,-2299],[-33063,-171451,197,-2303],[-33044,-171286,143,-2129],[-33027,-171082,134,1013],[-32940,-171220,107,1013],[-32860,-171347,104,1013],[-33127,-171091,44,-2129]]],
  [1065068,1763,5,1927,88,"C1",[[-32780,-171116,462,1012]]],
  [1065069,1899,6,1930,80,"D1",[[-32936,-170867,126,1011],[-33031,-170716,125,1012],[-33297,-170900,108,-2136],[-33218,-171027,106,-2136],[-33064,-170842,52,1007]]],
  [1065070,1824,6,1926,72,"D1",[[-33098,-170609,128,1011],[-33192,-170456,125,997],[-33222,-170581,53,1005]]],
  [1065071,1890,6,1925,60,"D1",[[-33371,-170074,201,1361],[-33276,-170324,188,1011],[-33564,-170105,45,1005],[-33391,-170484,36,1006]]],
  [1065075,2370,7,1929,100,"D1",[[-32932,-171597,195,-2302],[-32754,-171793,189,-2309],[-32610,-171389,180,1013],[-32465,-171620,177,1013],[-32654,-171575,138,1013],[-32735,-171623,116,-2129],[-32601,-171489,91,2584],[-32529,-171737,46,-2128],[-32612,-171788,45,1013]]],
  [1083055,1871,5,1916,15,"C4",[[-32087,-170317,156,-2136]]],
  [1088127,2987,8,2009,29,"D6",[[-31844,-170704,157,-2102]]]]],
["45",-73.9260023634,40.8666181936,195,200,69,[
  [1064936,1836,5,1925,11,"C1",[[-33529,-168322,397,-1835]]],
  [1064939,898,2,1920,47,"B1",[[-33232,-169471,56,-2100],[-33222,-169523,44,-2100]]],
  [1064940,1863,5,1930,49,"C1",[[-33182,-169731,285,-1783],[-33064,-169817,207,2593]]],
  [1064941,2130,6,1938,690,"D1",[[-32878,-169703,227,2594],[-33012,-169613,92,-2119],[-33052,-169584,37,2593]]],
  [1064942,1746,5,1930,686,"C1",[[-32716,-169604,153,2593],[-32767,-169437,63,2593]]],
  [1064943,1787,5,1930,682,"C1",[[-32585,-169525,152,2594],[-32713,-169404,63,2593]]],
  [1064944,1747,5,1930,678,"C1",[[-32455,-169445,154,2594],[-32585,-169347,42,2593]]],
  [1064945,1719,5,1930,674,"C1",[[-32325,-169366,150,2593],[-32459,-169260,39,2593]]],
  [1064946,375,1,1930,4799,"K1",[[-32024,-168998,305,996,5],[-32068,-169207,301,2575,6]]],
  [1064950,2031,6,1952,675,"D4",[[-32423,-169782,107,-2112],[-32335,-169918,102,-2112],[-32326,-169670,96,-541],[-32104,-169526,94,-541],[-32180,-169582,93,-541],[-32411,-169712,93,-541],[-32220,-169679,76,-540],[-32204,-169633,62,-2113],[-32365,-169843,59,-2112]]],
  [1064957,1925,6,1921,4841,"C7",[[-31918,-169412,270,-542],[-31682,-169542,133,1029],[-31770,-169396,125,1029],[-31764,-169514,113,-542],[-31907,-169587,88,-542],[-31823,-169525,42,1028]]],
  [1091724,6888,19,2023,0,"",[[-32028,-168383,457,-2104]]]]],
["46",-73.9264071537,40.864840247,86,215,39,[
  [1064229,465,1,1927,190,"K1",[[-31974,-166652,173,2594]]],
  [1064231,482,1,1927,180,"K1",[[-31726,-166500,152,2593,7]]],
  [1064232,531,1,1927,172,"K1",[[-31530,-166381,305,2593,8]]],
  [1064895,1880,5,1930,8,"C1",[[-31683,-167182,163,1016]]],
  [1064896,549,1,2003,201,"K1",[[-31968,-167010,302,-555,9],[-31788,-167013,194,1016]]],
  [1091659,3871,12,2024,0,"",[[-32201,-168095,215,-2122]]]]],
["47",-73.9285969989,40.8636367413,165,222,32,[
  [1064219,1671,5,1920,4672,"C7",[[-33278,-164005,299,-907],[-33112,-164257,159,-2690],[-33128,-164088,110,-2477],[-32951,-164331,108,-2708],[-33282,-164182,102,-2709],[-32959,-164216,95,-2478],[-33162,-164195,68,-907,10],[-33349,-164142,57,-2391]]],
  [1064221,1973,6,1937,4700,"D1",[[-33453,-165134,187,-1705],[-33483,-164828,169,-1537],[-33479,-164951,79,-1734],[-33442,-164986,63,3009],[-33435,-165037,63,-132],[-33407,-165007,52,-1703]]],
  [1064222,1935,6,1930,4706,"D7",[[-33419,-165388,325,-1705],[-33307,-165605,172,2594],[-33125,-165494,146,2594],[-33239,-165309,115,2594],[-33389,-165599,102,-1732,11],[-33201,-165510,50,-2118],[-33247,-165483,45,2595]]],
  [1064224,1977,6,1920,4720,"D7",[[-33099,-165703,147,-545],[-33237,-166036,144,-1970],[-33268,-165805,124,-546],[-33300,-165886,106,-1970],[-33056,-165942,92,-2116],[-33144,-165832,49,-546],[-33134,-165800,44,-2117],[-33151,-165759,43,-2116],[-33261,-165948,38,-1984,12]]],
  [1064237,1776,5,1914,40,"C1",[[-31987,-164799,345,2590],[-31971,-164628,143,2590],[-32148,-164739,119,2590],[-31937,-164547,102,1019],[-31865,-164668,95,1019],[-32019,-164687,51,1019]]],
  [1064238,3139,8,2022,26,"D7",[[-32044,-164374,304,1019]]],
  [1064239,1974,6,1920,20,"D7",[[-32153,-164195,116,1019],[-32237,-164050,115,1019],[-32284,-164177,52,1019]]]]],
["60",-73.9181940248,40.8722280594,148,117,24,[
  [1065036,2064,6,1939,251,"D4",[[-30011,-177338,208,-1803],[-29953,-177587,189,-1802],[-29890,-177445,57,-1803],[-29857,-177222,55,-1803],[-29759,-177613,48,-1802]]],
  [1065081,2066,7,1953,25,"D4",[[-31104,-177799,125,-1806],[-31146,-177626,123,-1806],[-31020,-177687,54,-1807],[-30952,-177535,52,-1805],[-30885,-177787,48,-1807]]],
  [1065082,2160,6,1936,600,"D7",[[-31085,-177962,200,-1806],[-31027,-178206,141,-1806],[-30759,-178248,110,-1806],[-30933,-177869,91,-1806],[-30719,-178295,57,2907],[-30966,-178281,45,2898],[-30909,-178284,44,2909],[-30864,-178053,44,-1807],[-30627,-178301,41,2905,13],[-30826,-178290,39,2908],[-30669,-178298,39,2908],[-30866,-178287,37,2906],[-30817,-178166,37,2904],[-30586,-178303,37,2907]]],
  [1065083,2128,6,1926,270,"D4",[[-30166,-178336,281,-3081],[-30046,-178262,170,1329],[-30093,-178057,158,1328],[-30130,-178148,115,2899],[-30279,-178185,101,2900],[-30180,-178184,46,1328]]],
  [1065084,2189,6,1930,260,"D1",[[-30139,-177871,226,1328],[-30276,-177999,39,1328],[-30325,-177820,38,1328]]],
  [1065085,1910,5,1926,256,"C1",[[-30185,-177685,157,1328]]],
  [1065086,2328,6,1925,254,"D1",[[-30261,-177377,132,1329],[-30219,-177547,127,1328],[-30353,-177491,45,1327],[-30428,-177381,39,1329],[-30370,-177629,39,1328]]]]],
["61",-73.9189149227,40.8714899164,168,159,31,[
  [1065033,2175,6,1935,235,"D1",[[-30182,-176642,271,-1839],[-30084,-176755,129,2874],[-29915,-176709,118,2874],[-29985,-176678,97,-1839],[-30023,-176637,51,2874],[-29931,-176522,50,2875]]],
  [1065034,1950,5,1937,243,"C1",[[-29972,-176916,270,-276],[-30086,-177021,139,-1803]]],
  [1065035,2221,6,1937,245,"D1",[[-30053,-177162,152,-1802],[-29934,-177116,66,-232],[-29908,-177080,58,-1802],[-29887,-177171,58,-1803]]],
  [1065076,2045,6,1937,586,"D4",[[-31312,-177019,151,-1801],[-31276,-176898,143,-724],[-31231,-177074,133,2855],[-31147,-176785,128,-749],[-31062,-177024,120,2855],[-31131,-177003,78,-1867],[-31163,-176973,45,2855]]],
  [1065077,2071,6,1953,580,"D1",[[-30808,-176702,132,-289],[-30993,-176752,132,-289],[-30772,-176926,114,2853],[-30934,-176974,76,2852],[-30879,-176802,50,-289],[-30879,-176958,38,2853]]],
  [1065078,1913,5,1926,230,"C1",[[-30519,-176874,270,2872],[-30452,-176611,132,1301],[-30405,-176780,119,1301],[-30546,-176690,98,2873],[-30582,-176744,87,1301],[-30465,-176682,62,2872],[-30631,-176612,38,1302]]],
  [1065079,1763,5,1926,222,"C1",[[-30505,-176418,268,1301],[-30590,-176316,102,-630],[-30700,-176398,98,-696],[-30801,-176484,91,-697],[-30634,-176401,90,874],[-30697,-176507,38,-697],[-30591,-176424,37,-697]]],
  [1065080,2223,6,1930,583,"D1",[[-31219,-177404,271,-1806],[-30875,-177169,130,-235],[-31189,-177258,127,-235],[-31033,-177215,114,-235],[-31079,-177268,83,-1805],[-31058,-177449,78,-1806],[-30939,-177278,46,-235],[-31089,-177313,41,-234]]],
  [1065087,3039,10,1966,244,"D4",[[-30301,-177243,146,1328],[-30684,-177131,101,-242]]],
  [1065088,1869,5,1926,571,"C1",[[-30477,-177058,272,-267],[-30326,-177095,153,1303]]],
  [1080039,2096,6,1924,221,"C1",[[-29907,-175997,334,-283],[-29726,-176019,144,1288],[-29837,-176119,67,1288]]],
  [1080040,2038,6,1924,221,"C1",[[-29675,-176214,145,1288],[-29928,-176250,98,-282],[-29818,-176184,68,1288],[-29786,-176210,47,-283]]],
  [1080041,2245,6,1924,221,"C1",[[-30176,-176075,226,-283],[-30316,-176184,147,-1854],[-30168,-176211,61,-1853],[-30311,-176107,52,-284]]],
  [1080042,2083,6,1924,221,"C1",[[-30259,-176379,144,-1854],[-30022,-176277,97,-283],[-30149,-176275,73,-1854],[-30159,-176317,43,-283]]]]],
["63",-73.9215901538,40.8686848526,191,245,22,[
  [1064973,2105,6,1928,133,"D1",[[-31550,-172609,129,-2125],[-31636,-172469,104,-2125],[-31517,-172485,47,-2124]]],
  [1064974,1906,6,1936,143,"D1",[[-31240,-172850,274,2588],[-31392,-172865,133,-2124],[-31485,-172714,118,-2124],[-31432,-172750,53,2588],[-31368,-172739,38,-2126]]],
  [1064976,1105,3,1920,644,"B1",[[-31038,-172643,40,2580]]],
  [1064977,1135,3,1920,642,"C0",[[-30969,-172598,40,2580]]],
  [1064978,1471,3,1920,640,"C0",[[-30926,-172466,222,1008],[-30911,-172562,40,2578]]],
  [1064979,1973,6,1925,60,"D4",[[-31303,-171866,154,1017],[-31207,-172012,88,1016],[-31397,-171717,84,1017],[-31442,-171827,57,1018],[-31331,-172003,49,1018]]],
  [1064983,1792,5,1916,624,"C6",[[-30380,-172329,156,2605],[-30530,-172189,39,2606]]],
  [1064987,1812,5,1930,153,"C1",[[-31179,-173206,167,-2069],[-31155,-173093,149,-548],[-31117,-173325,101,-2015],[-31015,-173214,41,-548]]],
  [1064988,1971,6,1937,165,"D7",[[-30943,-173612,131,-549],[-31038,-173504,53,-2121],[-30777,-173722,53,-2121],[-30898,-173531,50,-2119],[-30959,-173785,45,-2120],[-30979,-173703,38,-2120]]],
  [1064989,1868,6,1930,100,"D1",[[-30485,-173169,223,1022],[-30588,-173319,73,1022],[-30666,-173192,73,1022]]],
  [1064991,1993,6,1954,647,"D7",[[-31019,-173026,154,-549],[-30979,-173147,77,-2120],[-30979,-173191,45,-551]]],
  [1064993,2196,6,1937,97,"D1",[[-30366,-173058,155,-2132],[-30248,-173247,152,-2132],[-30170,-173067,70,-2131],[-30065,-173184,68,-2131],[-30227,-172921,65,-2132]]],
  [1064997,1936,5,1925,623,"C7",[[-30266,-172543,188,-561],[-30111,-172660,49,-561],[-30229,-172734,48,-560]]],
  [1064998,1839,5,1930,631,"C7",[[-30427,-172643,191,-561],[-30389,-172834,52,-562],[-30269,-172759,48,-562]]],
  [1077393,1138,4,1989,75,"C2",[[-30832,-172215,54,-2131]]],
  [1077394,2188,6,1924,620,"W2",[[-30389,-173393,76,1022],[-30329,-173440,66,1022],[-30512,-173393,54,1021]]],
  [1082056,1613,3,1924,620,"W2",[[-30389,-173867,496,2593],[-30256,-173610,300,1022]]],
  [1082057,1847,3,1924,620,"W2",[[-30766,-174082,162,2595],[-30878,-173954,161,-2117]]],
  [1085684,1108,4,1989,75,"C2",[[-30861,-172168,58,-2132]]],
  [1085685,1108,4,1989,73,"C2",[[-30891,-172121,54,-2132]]],
  [1085686,1108,4,1989,71,"C2",[[-30921,-172074,58,-2131]]],
  [1085687,1158,4,1989,69,"C2",[[-30952,-172024,59,-2132]]],
  [1085688,1158,4,1989,67,"C2",[[-30982,-171976,55,-2132]]],
  [1085689,1158,4,1989,65,"C2",[[-31012,-171928,58,-2130]]],
  [1085690,1128,4,1989,63,"C2",[[-31041,-171882,51,-2132]]],
  [1085691,1158,4,1989,61,"C2",[[-31069,-171838,54,-2131]]],
  [1090864,1189,2,2017,4951,"K2",[[-30054,-172418,297,-545],[-29876,-172420,187,1003,14],[-29792,-172542,110,908]]]]],
["64",-73.9229544995,40.8670869693,213,206,29,[
  [1064902,1960,5,1916,650,"C1",[[-30425,-170280,164,2594]]],
  [1064903,1965,5,1917,644,"C1",[[-30289,-170197,154,2594]]],
  [1064904,698,2,1936,86,"Z3",[[-30094,-170078,302,2594],[-30023,-169905,222,1023],[-30127,-169794,77,1023]]],
  [1064915,527,1,1930,4892,"K1",[[-30394,-171002,148,-2129,15]]],
  [1064916,1424,4,1930,4896,"K2",[[-30316,-171127,147,-2129,16]]],
  [1064917,712,2,1927,4910,"K1",[[-30169,-171362,369,-2129]]],
  [1064921,1872,5,1925,98,"C7",[[-29948,-170282,270,-547],[-29711,-170412,133,1023],[-29804,-170259,111,1023],[-29928,-170467,99,-546],[-29779,-170376,79,-547],[-29831,-170368,66,1024],[-29830,-170541,36,1026]]],
  [1064922,2113,6,1932,639,"D1",[[-30186,-170431,226,-542],[-30170,-170626,47,-542]]],
  [1064981,2042,6,1936,55,"D1",[[-31218,-171699,127,-2131],[-31315,-171544,124,-2132],[-31197,-171577,40,-2132]]],
  [1064986,2032,5,1915,677,"C1",[[-31274,-171289,191,-2131],[-31341,-171133,90,-560],[-31228,-171062,89,-561],[-31360,-171188,73,-2132],[-31216,-171206,45,-560]]],
  [1077392,1179,4,1990,45,"C1",[[-31413,-171389,243,-2132],[-31441,-171264,85,-561]]],
  [1082052,734,2,1920,610,"K2",[[-29992,-171647,301,-2129,17]]],
  [1085692,1280,4,1989,59,"C2",[[-31097,-171793,52,-2132]]],
  [1085693,1311,4,1989,57,"C2",[[-31125,-171748,55,-2132]]],
  [1089788,2826,7,2013,4857,"D7",[[-31441,-169921,151,1021]]]]],
["65",-73.9241520369,40.8657620203,227,219,27,[
  [1064804,580,1,1914,41,"K1",[[-30754,-168234,302,-2119],[-30643,-168343,76,2594]]],
  [1064805,1907,5,1923,618,"C1",[[-30512,-168263,230,2594],[-30682,-168153,56,2594],[-30530,-168059,47,2594]]],
  [1064820,1868,5,1930,57,"C1",[[-30426,-168764,153,-2117]]],
  [1064822,1865,5,1930,73,"C7",[[-29838,-169301,212,-2117],[-30108,-169286,153,-2117],[-29949,-169548,151,-2118]]],
  [1064834,1901,5,1925,611,"C1",[[-30078,-168290,120,-545],[-30232,-168383,119,-546],[-30172,-168556,43,-546],[-29951,-168421,42,-547],[-30101,-168425,41,-544]]],
  [1064899,1875,5,1924,4850,"C1",[[-31344,-169502,151,-2119],[-31173,-169465,38,-2117]]],
  [1064900,2090,4,1994,4852,"W1",[[-31222,-169682,110,-2118],[-31009,-170031,108,-2128],[-31101,-169882,104,-2119],[-31043,-169948,69,-2119],[-31139,-169768,58,-2119],[-31187,-169529,57,-2119]]],
  [1064906,1818,5,1916,76,"C1",[[-30281,-169481,153,1023],[-30394,-169614,42,1023]]],
  [1064907,1819,5,1916,72,"C1",[[-30361,-169350,152,1023],[-30480,-169491,37,1024]]],
  [1064908,1820,5,1916,66,"C1",[[-30461,-169187,230,1023]]],
  [1064909,1752,5,1920,64,"C1",[[-30560,-169025,150,1023]]],
  [1064910,1743,5,1917,54,"C1",[[-30639,-168895,153,1023]]],
  [1064911,1732,5,1917,631,"C6",[[-30875,-168769,273,-547],[-30719,-168764,154,1023],[-30851,-168912,39,1024]]],
  [1064912,1821,5,1917,645,"C1",[[-31083,-168896,152,-548]]],
  [1064913,1807,5,1916,647,"C1",[[-31212,-168975,151,-548]]],
  [1076776,2682,5,1932,0,"W1",[[-31126,-168129,510,1024],[-31092,-168576,391,2595],[-31826,-168720,328,-2118],[-31647,-168802,220,2595],[-31470,-168695,194,2595],[-30963,-168413,145,1024],[-31295,-168707,92,2596]]],
  [1081916,786,2,1930,4840,"K2",[[-31404,-169404,78,-2118]]],
  [1081917,1055,2,1930,651,"O2",[[-31353,-169060,164,-548]]],
  [1084356,1870,5,1930,61,"C1",[[-30189,-169153,157,-2117],[-30345,-168896,156,-2117],[-30088,-168917,156,-2117]]]]],
["66",-73.9251348291,40.8643790117,196,188,20,[
  [1064746,1864,5,1915,109,"C1",[[-30150,-166880,154,-2120]]],
  [1064747,1925,5,1915,113,"C1",[[-30071,-167011,152,-2119]]],
  [1064748,1898,5,1915,117,"C1",[[-29991,-167141,153,-2120]]],
  [1064795,918,2,1926,177,"K2",[[-31496,-166723,305,-547],[-31547,-166931,302,-2119]]],
  [1064796,1885,5,1922,11,"C1",[[-31415,-167116,152,-2118],[-31277,-166967,40,-2119],[-31216,-167062,37,-2118]]],
  [1064797,1858,5,1922,15,"C1",[[-31336,-167247,153,-2119],[-31196,-167095,40,-2118],[-31139,-167195,38,-2119]]],
  [1064798,1924,5,1922,19,"C7",[[-31256,-167377,152,-2118],[-31119,-167228,40,-2118],[-31057,-167323,39,-2117]]],
  [1064799,1914,5,1922,23,"C1",[[-31176,-167508,154,-2119],[-31037,-167356,39,-2119]]],
  [1064800,1901,5,1915,25,"C1",[[-31097,-167638,151,-2118],[-30966,-167505,58,-2119]]],
  [1064801,1692,3,1920,31,"Y1",[[-31029,-167772,126,-2119]]],
  [1064802,1884,5,1915,35,"C1",[[-30938,-167900,153,-2119]]],
  [1064803,1881,5,1914,37,"C1",[[-30858,-168030,154,-2119]]],
  [1064806,1954,5,1927,616,"C7",[[-30209,-168078,122,2594],[-30363,-168172,119,2594],[-30491,-168035,45,2594],[-30272,-167900,45,2595],[-30345,-168032,42,2595]]],
  [1064807,1845,5,1916,600,"C1",[[-30012,-167958,268,2594],[-29937,-167824,152,1023],[-30132,-167882,46,1023]]],
  [1064808,1914,5,1915,132,"C1",[[-30016,-167695,151,1023],[-30150,-167842,40,1022]]],
  [1064809,1898,5,1916,128,"C1",[[-30087,-167577,124,1023]]],
  [1064810,1865,5,1916,124,"C1",[[-30151,-167472,122,1023]]],
  [1064811,1916,5,1910,120,"C1",[[-30215,-167368,123,1023]]],
  [1064812,1880,5,1916,116,"C1",[[-30279,-167263,122,1023]]],
  [1064813,1900,5,1910,112,"C1",[[-30342,-167160,120,1024]]],
  [1064814,636,1,1928,108,"K1",[[-30414,-167042,157,1023]]],
  [1064815,625,1,1963,104,"K1",[[-30493,-166912,149,1024]]],
  [1064816,617,1,1958,96,"K1",[[-30628,-166692,242,1023,18]]],
  [1064817,538,1,1925,161,"K1",[[-30771,-166456,309,1023],[-30980,-166402,300,-547,19]]],
  [1064818,767,2,1965,175,"K1",[[-31236,-166564,305,-548,20]]]]],
["67",-73.9262593267,40.8631470343,202,166,18,[
  [1064159,439,1,1927,65,"K1",[[-30932,-165308,307,-548,21],[-31023,-165453,151,-2120,22,23]]],
  [1064160,1781,5,1926,73,"C1",[[-30945,-165581,151,-2119]]],
  [1064162,1731,5,1920,152,"C7",[[-30553,-165787,151,2593]]],
  [1064163,1513,4,1950,130,"K1",[[-30153,-164833,230,-548],[-29769,-165316,154,2593,24],[-29901,-165389,148,2594]]],
  [1064233,880,2,1921,168,"M9",[[-31650,-165745,154,-548],[-31334,-166261,154,2594]]],
  [1064744,518,1,1930,151,"K1",[[-30507,-166298,304,-2119],[-30458,-166090,300,-549]]],
  [1081883,404,1,1910,150,"K1",[[-30357,-165667,309,2593]]],
  [1081884,412,1,1910,150,"K1",[[-30095,-165507,305,2593]]],
  [1089923,549,1,2013,141,"K1",[[-30199,-165932,307,-548,25]]]]],
["80",-73.9166301197,40.8715932935,200,120,26,[
  [1065006,2462,9,1939,75,"D4",[[-28150,-177560,221,1638],[-28232,-177665,151,-3074],[-28558,-177643,150,-3074],[-28403,-177540,144,-3074]]],
  [1065007,2589,9,1939,70,"D4",[[-29160,-177487,246,-1812],[-28925,-177565,123,-1812],[-28974,-177362,94,-1812],[-28799,-177617,73,2901],[-28875,-177616,73,2901],[-29019,-177604,73,2901],[-29103,-177600,57,2900],[-28985,-177498,44,2901]]],
  [1065020,1754,6,1927,520,"D7",[[-27959,-178339,280,1375],[-28168,-178462,144,-3079],[-28353,-178450,129,-3080],[-27992,-178473,121,-3080],[-28093,-178412,109,1633],[-28136,-178233,61,1632],[-28258,-178347,49,-3079],[-28067,-178359,44,-3080]]],
  [1065021,1869,6,1951,532,"D4",[[-28490,-178442,145,-3080],[-28867,-178418,141,-3079],[-28680,-178430,138,-3079],[-28747,-178392,68,-1509],[-28947,-178333,59,-1509],[-28583,-178368,49,-3080],[-28769,-178356,48,-3081],[-28964,-178282,41,-1507]]],
  [1065022,1038,3,1934,96,"A1",[[-29013,-178063,61,-1523],[-28997,-178009,49,-1521]]],
  [1065023,966,2,1935,545,"A1",[[-29048,-177875,99,-1522],[-29025,-177826,41,49],[-28956,-177841,38,47]]],
  [1065024,2036,6,1925,95,"D4",[[-28170,-177856,223,62],[-28056,-178036,66,62],[-28261,-178022,62,61],[-28087,-178007,54,1634],[-28020,-178072,49,1632],[-28053,-177882,40,1300],[-28049,-177921,39,1632]]],
  [1065037,1995,6,1927,261,"D1",[[-29909,-177773,193,-1802],[-29847,-178033,189,-1803],[-29718,-177867,137,-1803],[-29748,-177660,49,-1803],[-29657,-178063,44,-1803]]],
  [1065038,1855,6,1939,558,"D1",[[-29794,-178244,246,-1802],[-29559,-178374,150,-3092],[-29726,-178366,81,-3095],[-29631,-178341,60,-1477],[-29654,-178308,51,-3048],[-29652,-178110,50,-1801]]],
  [1065039,1139,2,1925,95,"C3",[[-29265,-178355,229,2894],[-29166,-178278,54,1322]]],
  [1065040,2147,6,1940,87,"D1",[[-29241,-177949,226,1337],[-29421,-177908,62,1337],[-29383,-178067,62,1338]]],
  [1065041,678,2,1920,73,"A1",[[-29380,-177518,64,1329]]],
  [1065042,774,2,1920,67,"B1",[[-29388,-177444,55,1320]]],
  [1075617,1083,3,1925,93,"B1",[[-29180,-178218,46,1326]]],
  [1077193,972,2,1921,77,"B1",[[-29318,-177660,58,1335]]],
  [1077195,1065,2,1921,79,"B1",[[-29304,-177720,66,1335]]],
  [1077197,1124,2,1921,81,"B1",[[-29299,-177815,63,1336]]],
  [1077199,1082,3,1925,91,"C2",[[-29208,-178098,79,1337]]],
  [1080510,1180,3,1934,537,"B1",[[-28716,-177883,51,62]]],
  [1080519,1040,2,1935,539,"A1",[[-28805,-177872,54,50]]],
  [1080523,850,2,1933,535,"A5",[[-28618,-177884,54,61]]],
  [1080526,851,2,1933,533,"A5",[[-28564,-177888,55,62]]],
  [1080528,882,2,1933,531,"A5",[[-28464,-177895,54,59]]],
  [1080530,964,2,1933,529,"A5",[[-28408,-177874,54,60]]],
  [1080532,833,2,1933,527,"A1",[[-28316,-177904,53,51]]],
  [1089215,366,1,1925,95,"C3",[[-29417,-178379,41,2893]]]]],
["81",-73.9175104374,40.8703935096,210,213,26,[
  [1065002,2050,6,1929,5009,"D7",[[-27896,-175547,546,1167,26],[-28125,-175332,254,-289]]],
  [1065003,2074,6,1925,10,"D1",[[-28579,-175523,184,-2031],[-28483,-175724,141,-2036],[-28400,-175899,130,-2011],[-28460,-175633,122,-461],[-28577,-175430,89,-251],[-28331,-175762,60,-2030],[-28417,-175580,58,-2011],[-28218,-175895,39,-2010]]],
  [1065004,2534,9,1939,55,"D4",[[-28412,-176610,219,1294],[-28641,-176679,179,-276],[-28514,-176525,150,-276],[-28828,-176615,147,-277]]],
  [1065005,2569,9,1939,65,"D4",[[-28351,-177081,177,1359],[-28275,-176898,149,1359],[-28209,-177217,148,1359]]],
  [1065008,2596,9,1939,60,"D4",[[-29214,-176722,219,-280],[-29146,-176950,178,-1851],[-29299,-176824,149,-1850],[-29209,-177137,148,-1851]]],
  [1065028,2143,6,1941,48,"D4",[[-28166,-176534,221,-1922],[-28083,-176816,189,-1779],[-28154,-176413,105,-351],[-28013,-176372,96,-350],[-28060,-176660,89,-1921],[-28076,-176407,46,-352],[-27906,-176855,39,-1781]]],
  [1065029,1278,3,1920,42,"C0",[[-28166,-176289,124,2838],[-28235,-176278,62,-1875],[-28084,-176273,39,2837]]],
  [1065030,2228,6,1937,30,"D1",[[-28350,-176019,131,-1913],[-28287,-176187,119,-1913],[-28291,-176068,79,2800],[-28124,-176009,78,2799],[-28244,-176080,54,-1914]]],
  [1065031,1974,6,1925,50,"D4",[[-29418,-176427,269,-1839],[-29179,-176500,128,2873],[-29328,-176542,113,2874],[-29270,-176309,88,-1838]]],
  [1065032,2317,6,1940,45,"D4",[[-29696,-176644,268,2865],[-29585,-176546,128,1293],[-29633,-176376,117,1293],[-29661,-176445,91,2865],[-29698,-176483,54,1292],[-29814,-176392,48,1293]]],
  [1065043,2037,6,1960,65,"D1",[[-29450,-177155,116,1321],[-29403,-177339,112,1321],[-29433,-177250,76,1322]]],
  [1065044,2071,6,1937,57,"D4",[[-29652,-176827,267,-249],[-29506,-176861,137,1321],[-29461,-177038,116,1321],[-29508,-176990,69,-250],[-29569,-176974,39,1321]]],
  [1082065,1353,5,1913,37,"W9",[[-28478,-176211,177,1223],[-28511,-176317,134,2795],[-28524,-176083,94,1224]]]]],
["83",-73.9198939333,40.8678408182,218,237,22,[
  [1064848,1935,5,1920,149,"C1",[[-28502,-171916,150,-2120]]],
  [1064849,1910,5,1920,153,"C1",[[-28423,-172045,153,-2120]]],
  [1064850,1868,5,1912,157,"C1",[[-28343,-172175,152,-2120]]],
  [1064851,1846,5,1928,546,"C1",[[-28224,-172370,305,-2120],[-28041,-172363,125,-2120],[-27961,-172388,111,2593],[-28098,-172471,109,2593],[-28135,-172191,92,-2121],[-28095,-172323,50,2592]]],
  [1064859,1802,5,1921,573,"C7",[[-28428,-173194,212,-3078],[-28657,-173099,207,-539],[-28633,-173181,199,-3078],[-28477,-172991,125,-540],[-28507,-173106,43,-539],[-28393,-173047,36,2603]]],
  [1064860,1767,5,1915,170,"C1",[[-28312,-172892,201,-539],[-28046,-173141,143,1032],[-28175,-173210,132,-3077],[-28199,-172997,116,-539],[-28153,-173074,116,2602],[-28199,-172885,104,1031],[-28064,-173217,92,-3078],[-28127,-173006,89,1032],[-28260,-173008,44,1031],[-28192,-173121,41,1030]]],
  [1064870,1986,5,1925,4996,"C7",[[-28406,-173853,322,-2078],[-28066,-174012,147,-3072],[-28256,-173998,145,-3072],[-28279,-173792,111,-1501],[-28171,-173883,81,-3072]]],
  [1064924,1111,3,1950,4948,"K1",[[-29415,-172518,232,-2236]]],
  [1064925,2180,6,1938,4960,"D7",[[-29266,-172693,224,-2118],[-29148,-172527,63,-2118],[-29042,-172661,46,-2118]]],
  [1064926,1801,5,1920,4966,"C7",[[-28892,-172954,276,2594],[-29052,-172849,163,2594],[-29165,-172840,134,-2266],[-29049,-172978,123,-2265],[-28894,-172765,70,2593],[-28949,-172817,64,-2119]]],
  [1064927,2067,6,1938,570,"D1",[[-28682,-172826,144,2594]]],
  [1064928,1871,6,1930,560,"C1",[[-28436,-172500,299,1023],[-28529,-172659,126,1024],[-28405,-172657,111,2595],[-28543,-172741,108,2594],[-28635,-172501,92,1023],[-28540,-172592,52,2596]]],
  [1064929,1853,5,1925,158,"C1",[[-28554,-172306,157,1023],[-28671,-172443,43,1023]]],
  [1064930,1872,5,1925,154,"C1",[[-28635,-172173,153,1023]]],
  [1064931,1892,5,1911,150,"C1",[[-28715,-172042,153,1023]]],
  [1064933,1899,5,1930,595,"C7",[[-29242,-171924,169,-548]]],
  [1064994,428,1,1938,4957,"K1",[[-29564,-172828,308,901,27,28,29]]],
  [1064995,424,1,1937,4953,"K1",[[-29709,-172646,156,889,30,31]]],
  [1064999,1885,6,1930,577,"C7",[[-29029,-173513,318,912,32,33,34,35],[-29103,-173668,117,1019],[-29223,-173514,116,1019],[-29301,-173495,112,-551],[-28979,-173668,112,2590],[-29117,-173745,105,2590],[-29169,-173413,100,-552],[-29113,-173605,50,2590],[-29172,-173551,49,-550]]],
  [1065000,1801,5,1930,585,"C1",[[-29405,-173559,132,-551],[-29554,-173650,129,-551],[-29395,-173881,103,2590],[-29271,-173805,102,2590],[-29421,-173701,76,-552],[-29380,-173767,42,2591]]],
  [1065001,1827,5,1930,603,"C7",[[-29737,-173938,300,-2122],[-29574,-173941,124,-2122],[-29666,-173777,99,-2122],[-29651,-173709,97,-551],[-29775,-173786,95,-552],[-29620,-174042,89,2590],[-29511,-173975,73,2590],[-29661,-173832,50,-551],[-29627,-173901,47,2591]]],
  [1082058,1243,3,1936,4967,"M1",[[-30042,-173546,170,-2139],[-29945,-173586,120,2573]]],
  [1082059,1956,5,1936,4967,"M1",[[-29515,-173261,273,2596],[-30000,-173291,147,-2117],[-29441,-173100,143,1025],[-29778,-173421,62,2595],[-29626,-173397,59,2596],[-29686,-173431,45,2596],[-29949,-173366,39,-1602],[-29873,-173438,37,3098],[-29742,-173421,36,-2117]]]]],
["84",-73.9211660331,40.8662170412,218,236,29,[
  [1064777,1846,5,1930,201,"C7",[[-28296,-169914,189,-2117],[-28155,-170147,186,-2117],[-27979,-170126,40,-2116],[-28195,-169769,39,-2118]]],
  [1064835,1845,5,1914,101,"C1",[[-29508,-170012,272,-548],[-29585,-170147,150,-2118],[-29385,-170086,46,-2119]]],
  [1064836,1907,5,1914,103,"C1",[[-29506,-170276,152,-2119],[-29369,-170126,39,-2118]]],
  [1064837,1887,5,1914,107,"C1",[[-29426,-170406,152,-2119],[-29315,-170272,39,-2119],[-29259,-170370,38,-2118]]],
  [1064838,1330,3,1940,111,"M1",[[-29350,-170530,141,-2119]]],
  [1064839,1964,5,1916,115,"C1",[[-29266,-170668,150,-2119],[-29104,-170635,38,-2119],[-29163,-170537,37,-2119]]],
  [1064840,2065,6,1931,119,"D1",[[-29188,-170797,151,-2119],[-28985,-170734,47,-2119],[-29042,-170646,45,-2119]]],
  [1064841,1929,5,1910,121,"C4",[[-29116,-170886,76,-2120],[-28992,-170790,41,-2120]]],
  [1064842,1898,5,1910,123,"C4",[[-29076,-170951,76,-2118],[-28935,-170887,40,-2119]]],
  [1064843,1898,5,1910,125,"C4",[[-29036,-171017,77,-2118],[-28914,-170921,40,-2119]]],
  [1064844,1929,5,1910,127,"C4",[[-28996,-171082,76,-2119],[-28854,-171016,41,-2120]]],
  [1064858,584,1,1925,565,"K1",[[-28297,-171346,333,-549,36]]],
  [1064918,610,1,1925,600,"K1",[[-29485,-171776,124,2584]]],
  [1064919,1758,5,1925,118,"C1",[[-29349,-171089,174,1027],[-29273,-171202,98,1027],[-29409,-170977,80,1027]]],
  [1064920,1843,5,1925,106,"C7",[[-29599,-170678,167,1027],[-29665,-170556,96,1027],[-29528,-170780,81,1026]]],
  [1078377,646,1,1930,572,"K1",[[-28631,-171223,469,2594,19,37],[-28919,-171231,259,-2119]]],
  [1081910,2898,5,2010,186,"W1",[[-28670,-169893,396,1031],[-28969,-169686,300,-540],[-28806,-169666,132,1030]]],
  [1082051,914,2,1920,610,"K2",[[-29664,-171888,300,2584,38],[-29852,-171871,227,-2129]]],
  [1082053,457,1,1925,582,"K1",[[-29236,-171621,462,2584,39,40,41],[-29156,-171312,151,1012,42],[-29078,-171437,143,1013]]],
  [1085555,1802,5,1926,611,"D2",[[-29241,-169981,76,-547],[-29258,-169859,59,-547],[-29340,-169909,56,-548]]],
  [1087042,1416,3,1940,111,"M1",[[-29080,-170448,200,2594]]]]],
["85",-73.9222841848,40.8648539553,201,214,30,[
  [1064765,2957,6,2018,153,"W3",[[-29282,-168298,243,-2119]]],
  [1064766,685,2,1925,159,"M1",[[-29202,-168430,65,-2119]]],
  [1064767,636,1,1950,161,"M1",[[-29147,-168521,147,-2118]]],
  [1064770,2038,6,1925,570,"D7",[[-27978,-168628,269,1023],[-27980,-168787,168,2594],[-28355,-169015,162,2594],[-28166,-168900,135,2594],[-28153,-168644,96,1022],[-28312,-168861,72,2594],[-28148,-168760,44,2594]]],
  [1064771,1908,6,1925,74,"C1",[[-28262,-168163,157,1023],[-28106,-168418,156,1023],[-28379,-168383,97,1023],[-28342,-168443,45,1023]]],
  [1064784,2093,6,1920,579,"D1",[[-28241,-169239,132,-546],[-28088,-169146,116,-547],[-28122,-169254,55,-546]]],
  [1064823,1797,5,1924,85,"C1",[[-29638,-169797,272,2596],[-29875,-169670,134,-2117],[-29782,-169821,109,-2117],[-29656,-169619,101,2596],[-29806,-169707,78,2596],[-29756,-169714,65,-2118]]],
  [1064824,1916,5,1927,610,"C1",[[-29286,-169584,121,2596],[-29442,-169678,120,2595],[-29347,-169411,45,2596],[-29421,-169539,44,2598],[-29569,-169544,44,2597]]],
  [1064825,1818,5,1925,608,"C1",[[-29176,-169517,137,2596]]],
  [1064826,1746,5,1915,600,"C7",[[-29047,-169281,269,1024],[-29047,-169438,165,2595],[-29195,-169307,46,2596]]],
  [1064827,1920,5,1915,172,"C1",[[-29181,-169079,74,1025],[-29285,-169207,40,1025],[-29349,-169113,39,1024]]],
  [1064828,1906,5,1916,168,"C1",[[-29261,-168947,74,1025],[-29427,-168981,40,1025],[-29369,-169079,39,1024]]],
  [1064829,1900,5,1916,164,"C1",[[-29340,-168817,76,1024],[-29504,-168850,37,1026],[-29447,-168948,36,1026]]],
  [1064830,1853,5,1915,160,"C1",[[-29419,-168686,72,1025],[-29524,-168817,39,1024],[-29585,-168720,38,1026]]],
  [1064831,1826,5,1915,156,"C1",[[-29499,-168555,70,1024],[-29664,-168589,39,1025],[-29604,-168688,37,1024]]],
  [1064832,1817,5,1916,152,"C1",[[-29578,-168424,70,1025],[-29746,-168461,38,1025]]],
  [1064846,1741,5,1926,611,"D2",[[-29111,-169902,77,-548],[-29128,-169780,60,-547],[-29210,-169830,54,-549]]]]],
["86",-73.9235839893,40.8633040019,215,260,20,[
  [1064708,1838,5,1920,9,"C1",[[-29288,-166011,133,-2119],[-29378,-165864,132,-2119],[-29215,-165865,40,-2120]]],
  [1064709,1861,5,1917,17,"C1",[[-29130,-166270,133,-2119],[-29219,-166124,133,-2119],[-29056,-166125,38,-2118]]],
  [1064710,1843,5,1917,25,"C1",[[-29060,-166384,133,-2119],[-28970,-166532,132,-2119],[-28897,-166386,41,-2117]]],
  [1064711,1896,5,1925,33,"C1",[[-28901,-166645,134,-2119],[-28813,-166789,132,-2119]]],
  [1064712,1867,5,1926,552,"C1",[[-28690,-166991,270,-2119],[-28509,-166967,124,-2119],[-28426,-166988,119,2593],[-28281,-166900,119,2594],[-28569,-167076,117,2594],[-28638,-166843,77,-2120],[-28416,-166841,51,2594]]],
  [1064713,1863,5,1926,544,"C1",[[-28171,-166832,139,2593],[-28004,-166731,137,2593],[-28147,-166683,57,2592]]],
  [1064720,1560,5,1925,569,"C1",[[-28418,-167435,267,-2121],[-28452,-167300,84,-549]]],
  [1064721,1868,5,1940,65,"C1",[[-28152,-167869,223,-2121]]],
  [1064733,1651,5,1925,565,"C1",[[-28339,-167230,104,-550]]],
  [1064749,1928,5,1930,121,"C1",[[-29912,-167271,152,-2119]]],
  [1064750,1902,5,1930,125,"C1",[[-29832,-167401,153,-2120]]],
  [1064751,1904,5,1930,129,"C1",[[-29753,-167531,152,-2119]]],
  [1064753,1842,5,1925,580,"C1",[[-29153,-167432,152,2593],[-29295,-167303,44,2593]]],
  [1064754,1766,5,1930,578,"C1",[[-29045,-167366,102,2593]]],
  [1064755,1766,5,1935,48,"C1",[[-28899,-167277,159,2593],[-28943,-167052,115,1022],[-28860,-167188,111,1022],[-28945,-167121,76,2594],[-28984,-167171,56,1023]]],
  [1064756,1930,5,1920,38,"C1",[[-29029,-166911,153,1022]]],
  [1064757,1939,5,1920,34,"C1",[[-29109,-166781,153,1022]]],
  [1064758,1871,5,1920,30,"C1",[[-29188,-166651,152,1022]]],
  [1064759,1810,5,1920,26,"C1",[[-29268,-166521,152,1022]]],
  [1064760,1802,5,1920,22,"C1",[[-29347,-166391,152,1022]]],
  [1064761,1980,5,1922,10,"D3",[[-29434,-166249,179,1022],[-29579,-166012,176,1022]]],
  [1064764,492,1,1925,143,"K1",[[-29425,-168065,305,-2119,43,44],[-29376,-167856,301,-547]]],
  [1064772,1876,5,1930,70,"C1",[[-28363,-167997,231,1023]]],
  [1064773,1885,5,1917,66,"C1",[[-28482,-167802,227,1023]]],
  [1080025,1656,5,1940,63,"C1",[[-28306,-167618,94,-2121]]],
  [1080035,1672,5,1925,557,"C1",[[-28250,-167176,103,-549]]],
  [1080037,1656,5,1940,63,"C1",[[-28236,-167732,99,-2120]]],
  [1084223,1706,5,1925,557,"C1",[[-28131,-167103,103,-550]]]]],
["100",-73.9142789897,40.8702806656,286,160,25,[
  [1064513,1279,4,2007,4055,"O1",[[-25870,-177632,1478,63],[-26619,-177772,374,-1508],[-25134,-177702,47,1634]]],
  [1065018,1842,5,1925,510,"C7",[[-27314,-178340,172,1628],[-27526,-178505,118,-3077],[-27362,-178514,112,-3077,45],[-27304,-178473,91,1634],[-27437,-178417,49,-3078]]],
  [1065019,1975,5,1925,108,"C1",[[-27659,-178493,149,-3039],[-27748,-178423,128,-1801],[-27782,-178263,105,-1776],[-27733,-178318,78,-3039],[-27696,-178345,45,-1468],[-27592,-178330,38,-3040]]],
  [1065025,2236,6,1949,98,"D4",[[-27844,-177959,122,-1781],[-27808,-178125,111,-1781],[-27694,-177891,41,-1783]]],
  [1065026,2414,6,1949,90,"D4",[[-27853,-177836,122,-1781],[-27890,-177660,122,-1782],[-27803,-177733,42,-1782]]],
  [1082037,1964,3,1951,4035,"Y6",[[-25414,-177470,668,-3079],[-25381,-176946,668,63],[-25064,-177229,525,1633]]],
  [1082062,521,1,1953,5063,"G2",[[-27354,-177353,116,1357],[-27326,-177483,71,1356],[-27403,-177443,40,1358],[-27457,-177495,39,1357]]]]],
["101",-73.9160537976,40.8691902979,226,342,24,[
  [1064874,2137,6,1925,5000,"D4",[[-28078,-174193,227,66],[-28080,-174436,160,-2075],[-27710,-174217,113,66],[-28167,-174278,112,-2074],[-27867,-174207,112,66],[-27953,-174362,53,66],[-27802,-174371,51,65],[-27891,-174486,48,-1505],[-28098,-174356,47,-455],[-27896,-174439,45,-1506],[-28044,-174327,41,-1505]]],
  [1064879,1873,5,1910,3990,"C7",[[-26930,-174881,178,-3087],[-26740,-174822,138,1624,46],[-26792,-174888,98,-3088]]],
  [1064884,559,1,1920,5044,"O7",[[-27270,-175941,281,62],[-27389,-175993,128,-1909]]],
  [1064885,498,1,1925,5048,"K1",[[-27355,-176093,84,-1884]]],
  [1064886,1819,5,1920,5056,"C7",[[-27139,-176450,174,-3075],[-27215,-176324,115,-3075],[-27291,-176269,109,-1920],[-27241,-176401,91,-1898],[-27159,-176346,37,-1507]]],
  [1064888,686,2,1920,4020,"K4",[[-26821,-176034,114,1637]]],
  [1065009,2385,6,1925,5025,"D7",[[-27787,-176190,271,2853],[-27758,-175878,171,1205,47],[-27685,-176077,159,1212],[-27848,-176017,93,1234],[-27765,-175971,78,2804],[-27945,-176012,73,2854],[-27837,-175965,57,2852],[-27944,-175864,41,1283]]],
  [1065010,509,1,1958,5037,"O2",[[-27565,-176418,279,1233],[-27694,-176318,177,-365]]],
  [1065011,337,1,1950,5045,"O5",[[-27487,-176696,301,1360]]],
  [1065012,1736,6,1939,5057,"D7",[[-27391,-177185,228,1357,48]]],
  [1065027,2333,6,1956,60,"D4",[[-27949,-177452,309,-1781],[-28048,-176981,149,-1781],[-27986,-177173,148,-1781],[-27961,-177066,52,-1781],[-27918,-177261,52,-1783]]],
  [1082036,1272,3,1951,4035,"Y6",[[-26294,-177420,607,-3078],[-26256,-176817,607,63],[-26578,-177100,604,-1508]]]]],
["103",-73.9185550621,40.8667431682,126,141,20,[
  [1064852,1935,5,1926,536,"C1",[[-27681,-172216,127,2587],[-27832,-172309,125,2588],[-27827,-172149,76,2588],[-27735,-172047,40,2590],[-27958,-172184,38,2589]]],
  [1064853,1809,5,1920,530,"C1",[[-27485,-172096,270,2592],[-27409,-171962,150,1022],[-27604,-172020,45,1022]]],
  [1064854,1859,5,1913,252,"C1",[[-27488,-171833,153,1021],[-27622,-171982,38,1021]]],
  [1064861,1791,5,1922,549,"C1",[[-27936,-172840,309,-2118],[-27836,-172598,111,-546],[-27969,-172679,111,-547],[-27855,-172675,111,-2117],[-27792,-172753,89,-2118],[-27797,-172808,67,-547]]],
  [1064862,1815,5,1916,181,"C1",[[-27796,-173070,230,-2117]]],
  [1064865,1766,5,1926,276,"C1",[[-26932,-172738,117,1024],[-26792,-172968,112,1024],[-26861,-172854,74,1025],[-26901,-172945,41,1024],[-26961,-172848,40,1025]]],
  [1064868,1813,5,1926,541,"C1",[[-27556,-172428,134,-546],[-27701,-172516,131,-546],[-27572,-172562,53,-546]]]]],
["104",-73.9194683116,40.8655204069,170,206,20,[
  [1064778,470,1,1923,213,"K1",[[-28027,-170356,303,-2118]]],
  [1064787,1787,6,1927,253,"C7",[[-27183,-171734,306,-2120],[-26812,-171687,163,2593],[-27034,-171823,162,2593],[-27016,-171604,135,2593],[-27097,-171527,42,-2121]]],
  [1064789,754,2,1947,152,"K2",[[-26580,-170913,140,1022,49]]],
  [1064790,717,2,1947,148,"O5",[[-26652,-170796,137,1022]]],
  [1064791,676,2,1941,513,"O1",[[-26767,-170609,264,1022],[-26914,-170504,71,-549],[-26860,-170491,49,212]]],
  [1064792,638,1,1929,515,"K1",[[-27040,-170581,225,-549]]],
  [1064793,790,2,1922,521,"K2",[[-27282,-170729,341,-549,50,51,52]]],
  [1064855,1933,5,1913,248,"C1",[[-27553,-171727,96,1021],[-27622,-171614,92,1021],[-27709,-171743,39,1022]]],
  [1064856,538,1,1930,238,"K1",[[-27706,-171477,229,1021]]],
  [1064857,1704,5,1915,232,"C7",[[-28040,-171189,269,-549,53,54],[-27890,-171176,136,1022],[-27800,-171324,131,1021],[-28007,-171370,123,-549],[-27871,-171291,87,-549],[-27918,-171296,39,1022]]],
  [1076770,852,2,1989,501,"K2",[[-26569,-170461,245,-2114,55],[-26466,-170391,121,1646],[-26521,-170326,120,75,56],[-26475,-170510,117,1646],[-26607,-170339,62,-588]]],
  [1081906,826,2,1930,504,"K2",[[-26606,-170022,58,2601]]],
  [1081907,803,2,1930,504,"K2",[[-26812,-170060,147,-2113],[-26750,-170109,56,2600,57]]],
  [1084341,822,2,1930,504,"K2",[[-26654,-170051,55,2599]]],
  [1084342,852,2,1930,504,"K2",[[-26702,-170080,56,2599]]]]],
["105",-73.9205092966,40.8641024523,163,213,21,[
  [1064724,1885,5,1940,79,"C1",[[-27933,-168227,84,-2121]]],
  [1064725,1859,5,1920,83,"C1",[[-27869,-168331,85,-2120]]],
  [1064726,1866,5,1920,87,"C1",[[-27806,-168435,86,-2121]]],
  [1064727,1808,5,1920,520,"C1",[[-27729,-168560,133,-2121],[-27504,-168500,124,2593],[-27643,-168585,121,2592],[-27575,-168502,72,-2121],[-27611,-168482,40,2591]]],
  [1064734,1806,6,1927,101,"C1",[[-27385,-168714,424,-542],[-27496,-168940,272,-2113],[-27321,-169231,266,-2113]]],
  [1064735,1789,6,1926,113,"C1",[[-27192,-169379,121,-2112],[-27096,-169538,120,-2113]]],
  [1064736,1884,5,1911,121,"C1",[[-27068,-169635,75,-2113]]],
  [1064737,1888,5,1920,123,"C1",[[-27028,-169702,79,-2113]]],
  [1064738,1825,5,1920,125,"C1",[[-26988,-169767,73,-2112]]],
  [1064739,1795,5,1920,127,"C1",[[-26950,-169830,75,-2114]]],
  [1064740,488,1,1930,129,"K1",[[-26890,-169931,154,-2113,58]]],
  [1064781,1739,5,1935,118,"C7",[[-27368,-169693,167,1024],[-27213,-169941,164,1025]]],
  [1064782,1915,6,1939,110,"D1",[[-27596,-169298,170,1024],[-27443,-169544,164,1024],[-27663,-169510,146,1024]]],
  [1064783,2030,5,1926,100,"C7",[[-27893,-169027,272,-546],[-27652,-169161,123,1024],[-27745,-169008,120,1025],[-27726,-169134,97,-546],[-27795,-169185,74,-547],[-27845,-169175,70,1024]]],
  [1080026,1876,5,1911,3854,"C7",[[-26392,-169263,164,1637]]],
  [1080036,1841,5,1911,3854,"C7",[[-26404,-169429,169,1638,59]]],
  [1081908,593,1,1911,500,"K4",[[-26420,-169672,317,1638]]]]],
["106",-73.9221966866,40.863230893,44,127,19,[
  [1064722,1837,5,1926,71,"C1",[[-28067,-168009,105,-2121]]],
  [1064723,1849,5,1940,75,"C1",[[-27997,-168124,83,-2120]]],
  [1064730,1652,5,1940,545,"C1",[[-27835,-166922,103,-550]]],
  [1064731,1631,5,1940,549,"C1",[[-27922,-166975,102,-549]]],
  [1064732,1634,5,1925,553,"C1",[[-28043,-167049,103,-549]]]]],
["125",-73.919242861,40.8633455643,59,217,9,[
  [1064497,659,1,1976,3815,"M1",[[-26014,-168328,238,-1510],[-25903,-168454,237,-3080]]],
  [1064500,711,2,1958,439,"M3",[[-25656,-167901,209,66],[-25599,-168083,70,66]]],
  [1064501,404,1,1951,3843,"K1",[[-26075,-169100,299,-1509],[-25991,-169255,186,-3079]]],
  [1064509,896,2,1914,3859,"K2",[[-26115,-169661,164,-1509,60,61]]],
  [1064510,750,2,1914,3863,"K2",[[-26124,-169817,149,-1510]]],
  [1064511,370,1,1990,3867,"K1",[[-25984,-170053,308,-3080,62],[-26134,-169968,152,-1510]]],
  [1089924,355,1,1951,3843,"K1",[[-25793,-169259,40,-3072]]]]]
 ]
 // North of Dyckman. The survey ring and its simplified public edges have
 // different starts, windings and vertex densities. Match in metre space.
 const storeIds=[1064994,1064995],churchId=1082059,postId=1064904,archId=1082062
 const upperPaint=[0x995039,0xb96b42,0xaa5c39,0xb8875e,0x8e4732,0xb0774d,0x98573b,0xb4714b]
 const warmStone=[0xd4ad78,0xd6b38c,0xb97a49,0xe4c9a0,0xb5906b,0xd8b67b,0xd1b086,0xc5996d]
 const wine=0x6b2834,gold=0xc89a55,cream=0xf0dbc0,brown=0x63432b,silver=0x918e83,basalt=0x454442
 const roofTile=0x96462b,bronze=0x866a47,tar=0x514f4d,teal=0x235349,pine=0x14412f
 const here=({x,z,c,s},u,v)=>[x+u*c+v*s,z-u*s+v*c]
 function faceFrom(points,j){
  const [a,b]=points[j],[A,B]=points[(j+1)%points.length],w=hypot(A-a,B-b)
  return {x:(a+A)/2,z:(b+B)/2,w,ry:atan2(b-B,A-a),c:(A-a)/w,s:(b-B)/w,j}
 }
 function fit(poly,row){
  const pts=poly.slice()
  // Merge intermediate survey vertices along the same straight wall.
  for(let i=pts.length-1;i>=0&&pts.length>3;i--){
   const a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length]
   if(CityGeo.closest(a,b,...pts[i])[2]<.057**2)pts.splice(i,1)
  }
  if(pts.reduce((a,[x,z],j)=>a+x*pts[(j+1)%pts.length][1]-z*pts[(j+1)%pts.length][0],0)>0)pts.reverse()
  const edges=[]
  for(let j=0;j<pts.length;j++){
   const e=faceFrom(pts,j)
   if(!Number.isFinite(e.c))continue
   let best=Infinity
   for(const [u,v,w,r,...tags] of row[6]){
    const dx=e.x-u/10,dz=e.z-v/10
    const dot=cos(e.ry-r/1000),span=abs(dx*e.c-dz*e.s),away=abs(dx*e.s+dz*e.c)
    const cost=away+max(0,span-w/20)*2+(1-dot)*10
    if(dot<.982||away>.68||span>w/20+e.w/2-.85||cost>=best)continue
    e.tags=tags;e.public=true;best=cost
   }
   edges.push(e)
  }
  const ordered=edges.filter(e=>e.public).sort((a,b)=>b.w-a.w)
  const [l,t,r,b]=CityGeo.bbox(pts)
  return {pts,edges,primary:ordered[0],x:(l+r)/2,z:(t+b)/2}
 }
 function store(k,data,id){
  const e=data.primary
  if(!e)return null
  const cafe=id===1064994,w=cafe?9.36:6.91,offset=cafe?e.w/3:-e.w/4,[x,z]=here(e,offset,0)
  const base=k.height?.(x,z)||0
  const walls=cafe?[[-4.68,-8.6,-2.44,-1.46],[2.42,-9.62,4.67,-.42],[-4.68,-10.5,4.68,-9.63]]:
    [[-3.456,-7.45,-1.26,-.89],[1.35,-7.68,3.46,-1.06],[-3.46,-8.71,3.46,-7.78]]
  const name=cafe?'Buunni Coffee':'Dichter Pharmacy',num=cafe?4961:4953
  // The ground rises by half a metre under the rear of the café. Use
  // a level finished floor above that grade and short stone entry steps.
  const p={id:String(id),x,z,ry:e.ry,c:e.c,s:e.s,y:base+(cafe?.393:.118),w,depth:cafe?10.52:8.81,h:3.16,head:2.57,base,seed:id%65536,
    num,street:'Broadway',manual:true,name,label:name,title:name,address:num+' Broadway',kind:cafe?'coffee':'pharmacy',
    j:cafe?9:4,gap:0,walls,offset,edge:e,shape:data.pts}
  ;(k.landmarkRetail??=[]).push(p)
  return p
 }
 const extraMaps=new WeakMap()
 function uptownAtlas(k){
  const key=k.shared||k
  if(extraMaps.has(key))return extraMaps.get(key)
  const cells={},bg=[teal,navy,wine,pine,0x22467e,0x43231a,black,0xbc4a29]
  const words=shopNames.concat(['NEW YORK PUBLIC LIBRARY','INWOOD LIBRARY','INWOOD STATION','UNITED STATES POST OFFICE','GOOD SHEPHERD','THE ELIZA','SODA FOUNTAIN','PRESCRIPTIONS','COFFEE   •   TEA','ESPRESSO   /   BUNA','EAST AFRICA','COLD DRINKS','ISHAM PARK','I N W O O D','SCHOOL','SEAMAN'])
  const tex=k.tex(1536,1536,c=>{
   const text=(s,x,y,size,w,col,f='bold',font='Arial')=>{
    c.font=f+' '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y,w)
   }
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function cell(id,x,y,w,h,fn){
    cells[id]=[(x+1)/1536,1-(y+h-1)/1536,(x+w-1)/1536,1-(y+1)/1536]
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn();c.restore()
   }
   words.forEach((s,i)=>cell(s,384*(i%4),58*Math.floor(i/4),382,56,()=>{
    const cafe=s==='BUUNNI COFFEE',rx=s==='DICHTER PHARMACY'
    const citi=s==='CITIBANK',dining=/PIZZA|CHICA|BAR |CAFE|GRILL|HALAL/.test(s)
    const color=rx?0xf2edd5:cafe?0x27231c:citi||s==='CHASE'?0x0d4a91:i>=63?0x443e38:bg[(i*31+4)%8]
    rect(0,0,382,56,hex(color))
    if(cafe||rx){rect(0,4,380,2,'#bb7f3f');rect(0,50,380,2,'#bc8749')}
    const named=cafe?'Buunni Coffee':rx?'Dichter Pharmacy':s
    text(named,191,40,36,359,rx?'#ae3124':cafe?'#f7d991':'#fcf2df',dining?'italic bold':'bold',cafe||dining||rx?'Georgia':'Arial')
   }))
   for(let i=0;i<4;i++)cell('deco'+i,i*192,1162,190,187,()=>{
    rect(0,0,190,187,['#504739','#5f3930','#796045','#425244'][i])
    for(let j=0;j<5;j++){
     c.strokeStyle=j%2?'#b27d48':'#e7c689';c.lineWidth=6
     c.beginPath();c.moveTo(1,j*31+8);c.lineTo(95,109+j*31);c.lineTo(189,j*31+8);c.stroke()
     rect(35+j*27,7,9,12+13*(2-abs(j-2)),'#c69851')
    }
    c.strokeRect(3,3,184,181)
   })
   for(let i=0;i<4;i++)cell('door'+i,i*192,1350,190,185,()=>{
    rect(0,0,190,185,['#194238','#312b23','#6d4333','#514135'][i])
    for(const u of [12,100]){
     rect(u,13,77,112,'#172126');rect(u+4,16,69,105,'#46555b')
     for(let n=0;n<4;n++)rect(u+8+17*n,41,10,81,'#26313a')
     for(let j=0;j<4;j++)rect(u,24+j*26,77,3,'#70614e')
     rect(u,135,77,36,'#1d2422');rect(u+5,140,66,26,'#4c392c')
    }
    for(const t of [85,101])rect(t,90,4,24,'#e1bb7e')
   })
   for(let i=0;i<3;i++)cell('list'+i,768+256*i,1161,253,299,()=>{
    rect(0,0,253,299,i===2?'#8e3425':'#252923')
    text(['Ethiopian coffee','Bakery','Ice cream'][i],126,49,34,219,'#ffe2ab','italic','Georgia')
    rect(13,61,227,2,'#bd9567')
    const items=[['BUNA','MACCHIATO','CORTADO','ESPRESSO','TEA','LATTE'],['INJERA WRAP','CROISSANT','MUFFIN','SAMBUSA','BAGEL','SANDWICH'],['EGG CREAM','MILK SHAKE','SUNDAE','FLOAT','SODA','SCOOP']][i]
    for(let t=0;t<items.length;t++){
     text(items[t],99,97+t*34,17,160,'#f8edde')
     rect(187,90+t*34,31,2,'#ece3c4')
    }
   })
   // Ground-floor lending room. The spines, stacks, ceiling baffles and
   // reflections occupy previously unused space in the sign sheet.
   cell('gate',1152,1102,261,56,()=>{
    rect(0,0,261,56,'#195042')
    text('Isham Park',130,31,29,227,'#f2f2db')
    text('N Y C    P A R K S',130,47,9,181,'#e8ead6')
   })
   cell('mile',1416,1102,116,56,()=>{
    rect(0,0,116,56,'#884832')
    text('12',58,18,16,54,'#512c22','bold','Georgia')
    text('MILES',58,29,9,89,'#5c3023')
    text('FROM',58,38,8,69,'#542c22')
    text('NEW YORK',58,49,9,92,'#552d21')
   })
   for(let i=0;i<6;i++)cell('stack'+i,768+i*128,1461,126,74,()=>{
    const random=k.rng(771+i),tints=['#806653','#915d44','#546865','#978770','#787561','#615953','#aa9c84']
    rect(0,0,126,74,'#22313b')
    for(let j=0;j<7;j++)rect(9+j*16,0,7,10,'#485258')
    rect(9,10,94,1,'#d2bca0')
    for(let j=0;j<4;j++){
     for(let x=0;x<122;x+=4){
      const h=4+random()*4
      rect(x,26+j*9-h,3,h,tints[floor(random()*7)])
     }
     rect(0,26+j*9,126,1,'#a57e5a')
    }
    for(let x of [8,48,91])rect(x,16,2,38,'#745338')
    for(let x of [27,88]){
     rect(x-14,54,37,3,'#806246')
     rect(x+1,55,6,16,'#34383a')
    }
    rect(0,0,126,74,'rgba(59,98,114,.18)')
    rect(34,0,29,74,'rgba(182,197,195,.08)')
    rect(0,67,126,7,'#374342')
   })
  })
  const mat=new k.T.MeshStandardMaterial({map:tex,roughness:.584,emissiveMap:tex,emissive:0x474039})
  const val={mat,cells};extraMaps.set(key,val);return val
 }
 // Faces are built directly into material streams to keep hundreds of small
 // reveals, grilles, cornices and windows out of the scene graph.
 function panels(k,lod,localAtlas){
  const T=k.T,m=lod===2?null:atlas(k),extra=lod===0?(localAtlas||uptownAtlas(k)):null
  const batches=[],colors=new Map()
  let X=0,Z=0,c=1,s=0
  function orient(e){X=e.x;Z=e.z;c=e.c;s=e.s}
  function batch(mat){
   const q={mat,pos:[],uv:[],color:[],idx:[]};batches.push(q);return q
  }
  const brick=batch(m?.wall),plate=batch(m?.paint),trim=batch(null),poster=batch(extra?.mat)
  function quad(q,col,u,v,U,V,a,b,d,e,f,g,h,i,j,l,n,o){
   const base=q.pos.length/3
   q.pos.push(X+a*c+d*s,b,Z-a*s+d*c,X+e*c+g*s,f,Z-e*s+g*c,X+h*c+j*s,i,Z-h*s+j*c,X+l*c+o*s,n,Z-l*s+o*c)
   q.uv.push(u,v,U,v,U,V,u,V)
   if(q===brick||q===trim){
    if(!colors.has(col))colors.set(col,new T.Color(col))
    const {r,g,b}=colors.get(col)
    for(let t=0;t<4;t++)q.color.push(r,g,b)
   }
   q.idx.push(base,base+1,base+2,base,base+2,base+3)
  }
  function rect(q,col,x,y,z,w,h,uv){
   const L=x-w/2,R=x+w/2,B=y-h/2,T=y+h/2
   quad(q,col,...uv,L,B,z,R,B,z,R,T,z,L,T,z)
  }
  const blank=[0,0,1,1]
  const panel=(x,y,z,w,h,col)=>rect(trim,col,x,y,z,w,h,blank)
  const label=(id,x,y,z,w,h)=>rect(plate,0,x,y,z,w,h,m.cells[id])
  const sign=(id,x,y,z,w,h)=>rect(poster,0,x,y,z,w,h,extra.cells[id])
  const wall=(w,a,b,col)=>{if(b>a)rect(brick,col,0,.5*(a+b),0,w,b-a,[0,a/3.09,w/3.08,b/3.09])}
  function cap(x,y,z,w,h,d,col,mode=0){
   const L=x-w/2,R=x+w/2,B=y-h/2,T=y+h/2
   panel(x,y,z,w,h,col)
   if(mode!==1){
    quad(trim,col,0,0,1,1,L,T,z,R,T,z,R,T,z-d,L,T,z-d)
    quad(trim,col,0,0,1,1,L,B,z-d,R,B,z-d,R,B,z,L,B,z)
   }
   if(mode!==2){
    quad(trim,col,0,0,1,1,L,B,z-d,L,B,z,L,T,z,L,T,z-d)
    quad(trim,col,0,0,1,1,R,B,z,R,B,z-d,R,T,z-d,R,T,z)
   }
  }
  function flush(){
   for(const q of batches){
    if(!q.idx.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3))
    if(q.color.length)g.setAttribute('color',new T.Float32BufferAttribute(q.color,3))
    if(q.mat)g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2))
    g.setIndex(q.idx);g.computeVertexNormals();g.computeBoundingSphere()
    if(!q.mat){
     // Plain vertex colour, kept separate from the kit's mitred unit boxes.
     k.shared.inwoodStone??=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
    }
    const mesh=new T.Mesh(g,q.mat||k.shared.inwoodStone)
    mesh.name='Inwood · '+(q===plate?'windows':q===brick?'masonry':q===poster?'shopfronts':'trim')
    mesh.matrixAutoUpdate=false;mesh.castShadow=true;mesh.receiveShadow=true;k.parent.add(mesh)
   }
  }
  return {m,orient,brick,trim,quad,wall,sign,panel,cap,label,flush}
 }

 function townhouse(k,p,row,b,lod,shop){
  const [id,cm,f,year,num,kind]=row
  const {T,box,group}=k,{orient,wall,quad,cap,label,panel,sign,trim}=p
  const {pts,edges,primary,x,z}=b
  const ground=(a,b)=>k.height?.(a,b)||0
  const near=lod===0,far=lod>1,eco=k.eco||p.terrace&&!shop
  const historic=id===churchId,station=id===postId,gate=id===archId
  const school=kind[0]==='W',library=id===1091659,modern=year>1995||library||id===1091724
  const deco=!modern&&(year>=(p.terrace?1928:1930)&&year<=1954||[1064965,1064954,1064922,1064993,1064953].includes(id))
  const tint=deco?warmStone[id%8]:upperPaint[id%8]
  const col=historic?0x98938a:station?0x9c573b:library?0xd7cab4:modern?0xbaaea0:p.terrace&&deco?[0xd4b18a,0xc3916c,0xd2ae80,0xb8845e,0xa66b48][id%5]:tint
  const accent=deco?0xdec29a:modern?0x343b3f:id%3===1?0xc1aa92:0xc7b5a1
  let y0=historic?ground(-2944,-17310):station?ground(-3002.3,-16990.5):ground(x,z)
  // The upper edge of a low shop on a steep avenue can be several
  // metres above its lot centre. Leave room for the uphill store door.
  if(p.terrace&&cm<600)for(const t of pts)y0=max(y0,ground(...t)-cm*.01+(id===1085666?.92:2.873))
  const top=y0+(historic?14.32:cm*.01),roof=top+.028
  const story=historic?1:max(1,min(f,Math.floor((top-y0)/2.55)))
  const retail=/^[KS]|^[CD]7$/.test(kind)&&!historic&&!station&&!library&&!gate
  const belt=min(top-.45,y0+(story<2?cm*.01-.233:library?7.1:retail?4.22:3.827))
  const fy=(top-belt-.2)/max(1,story-1)
  const major=id===1064993||school||id===1064965||id===1064954||id===1065082
  // Only small roof plant on long uninterrupted plates. Test the actual
  // outline so a courtyard cannot sprout a chimney in mid air.
  const path=pts.map(([a,b])=>new T.Vector2(a,b)),tri=T.ShapeUtils.triangulateShape(path,[])
  let radius=0,mx=0,mz=0
  for(const [a,b,c] of tri){
   const P=pts[a],Q=pts[b],U=pts[c],i=trim.pos.length/3
   const area=abs((P[0]-Q[0])*(P[1]-U[1])-(P[1]-Q[1])*(P[0]-U[0]))
   if(area>radius){radius=area;mx=(P[0]+Q[0]+U[0])/3;mz=(P[1]+Q[1]+U[1])/3}
   trim.pos.push(P[0],roof,P[1],U[0],roof,U[1],Q[0],roof,Q[1])
   trim.idx.push(i,i+1,i+2)
   const shade=modern?.253:id%3===2?.146:.102
   for(let j=0;j<3;j++)trim.color.push(shade,shade*.966,shade*.941)
  }
  if(!far&&!historic&&radius>16){
   const h=.84+id%5*.288,w=radius>54?2.35:1.24
   box(mx,top+h/2,mz,w,h,w*1.31,modern?slate:col,primary?.ry||0)
   box(mx,top+h,mz,w+.11,.128,w*1.31+.117,tar,primary?.ry||0)
   if(near&&!eco){
    box(mx-.208,top+h+.17,mz,.57,.315,.52,steel)
    for(let s of S)box(mx+s*.302,top+h+.322,mz-.254,.102,.24,.142,tar)
   }
  }
  for(const e of edges){
   const {w,ry}=e,mid=ground(e.x,e.z),floor=min(mid,top-.913)
   const base=min(mid,...S.map(s=>ground(...here(e,s*w/2,0))))-.67
   orient(e)
   if(far){panel(0,(top+base)/2,0,w,top-base,col);continue}
   const direct=e.public&&w>3.21,main=e===primary
   const storefront=retail&&(main||e.tags?.length||w>12&&direct&&id%3===0)
   const Hfloor=story===1?top:Math.max(floor+2.79,belt)
   if(shop&&main&&near){
    wall(w,shop.y+shop.h,top,col);wall(w,base,shop.y-.013,col)
    for(let side of S){
     const a=side<0?-w/2:shop.offset+shop.w/2,b=side<0?shop.offset-shop.w/2:w/2
     if(b-a>.02)panel((a+b)/2,shop.y+shop.h/2-.007,0,b-a,shop.h+.014,col)
    }
   }else wall(w,base,top,col)
   if(w<1.16||historic||station)continue
   if(!direct){
    if(w<4.7||story<2||!near&&w<12||p.terrace&&k.eco&&w<8)continue
    const n=min(11,Math.floor(w/3.54))
    for(let j=0;j<n;j++){
     if((j+id)%4===0)continue
     for(let f=0;f<story-1;f++)label('w'+((j*11+f+id)%8),(j+.5)*w/n-w*.5,belt+(f+.55)*fy,.034,.973,min(1.646,fy*.57))
    }
    continue
   }
   const under=min(Hfloor-floor,4.49)
   if(near&&w>5)cap(0,roof-.084,.152,w-.052,.238,.219,accent,2)
   else panel(0,top-.142,.038,w,.231,accent)
   if(!storefront&&(!library||!main)&&!gate){
    if(under>1.21)panel(0,(base+floor+.477)*.5,.033,w-.07,floor+.477-base,basalt)
    if(near&&under>2.464){
     cap(0,floor+.509,.088,w-.081,.101,.092,accent,2)
     if(!modern)for(let j=0;j<4;j++)panel(0,floor+.92+j*.617,.042,w-.158,.021,0x804933)
    }
   }
   if(story>1&&near)cap(0,belt-.083,.129,w-.036,.16,.151,accent,2)
   const n=max(1,min(23,round(w/(deco?2.574:modern?2.803:2.901)))),pitch=w/n
   const paired=deco&&(major||id%3===1)
   const span=min(pitch*.84,library?2.34:deco?1.65:modern?1.73:1.344)
   const reveals=near&&!eco&&w>5&&story<10
   const which=Math.floor((n-1)*.5)
   for(let j=0;j<n;j++){
    const u=(j+.5)*pitch-w/2,step=(paired&&n>=4&&j%2===0&&j+1<n)?.265:paired&&j%2===1?-.265:0
    const X=u+step
    if(story>1&&(modern||deco)&&(j===0||j===n-1||j%3===1)&&top>belt+1){
     const side=j===0?-1:j===n-1?1:-1,t=u+side*(pitch/2-.222)
     const height=top-belt+(j===0||j===n-1?.49:.12)
     if(near){
      cap(t,belt+height/2,.126,.301,height,.148,modern?accent:col,1)
      if(!modern){
       panel(t,belt+height/2,.138,.093,height-.12,accent)
       cap(t,belt+height-.111,.218,.402,.153,.229,accent)
       if(major||!eco)sign('deco'+id%4,t,belt+height-.568,.169,.293,.512)
      }
     }else panel(t,belt+height/2,.044,.287,height,accent)
    }
    const lo=storefront||library&&main||main&&j===which?0:-1
    for(let t=lo;t<story-1;t++){
     const h=t===-1?under:fy,Y=t===-1?floor+.558*h:belt+(t+.521)*h
     if(h<1.56||Y>top-.446)continue
     const ww=t<0?min(span,1.376):span,hh=min(h*(modern?.718:deco?.573:.561),modern?2.81:2.096)
     const sill=Y-hh/2,idle=(id+j*13+t*29)%8
     label('w'+abs(idle),X,Y,.074,ww,hh)
     if(near){
      if(reveals||major)panel(X,Y+hh/2+.017,.108,ww+.079,.077,modern?accent:basalt)
      if(p.terrace&&k.eco&&t<=1)panel(X,sill-.018,.151,ww+.13,.114,accent)
      else if(reveals||major||t<=1)cap(X,sill-.018,.163,ww+.13,.114,.165,accent,2)
      if(reveals&&(t<1||major))for(let a of S)panel(X+a*ww/2,Y,.105,.061,hh,accent)
      if(paired||modern)panel(X,Y,.121,.048,hh,basalt)
      if(!modern&&!eco&&(id+j*11+t*23)%13===0){
       cap(X,sill+.207,.366,.737,.367,.297,silver)
       for(let i=-2;i<=2;i++)panel(X,sill+.207+i*.05,.371,.523,.019,basalt)
      }
     }
    }
   }
   if(library&&main){
    panel(0,y0+3.485,.11,w,6.85,night)
    for(let j=0;j<7;j++){
     const X=(j-3)*w/7
     if(near)sign(j===1?'door0':'stack'+j%6,X,floor+1.788,.153,w/7-.144,3.112)
     else label('d'+(j%4),X,floor+1.768,.153,w/7-.144,3.111)
     label('w'+(j+2)%8,X,floor+5.057,.153,w/7-.144,2.881)
     if(near){
      cap(X-w/14,floor+3.42,.381,.162,6.921,.391,accent,1)
      panel(X,floor+1.77,.173,.054,3.24,basalt)
      cap(X,floor+.127,.249,w/7-.051,.27,.273,slate,2)
     }
    }
    if(near){
     cap(0,floor+3.449,.62,w,.441,.631,0x231e1b)
     sign('NEW YORK PUBLIC LIBRARY',0,floor+3.45,.631,6.14,.416)
     sign('INWOOD LIBRARY',-.27*w,floor+2.88,.198,3.214,.45)
     group(e.x,floor,e.z,e.ry,()=>{box(-.29*w,2.601,.526,3.471,.139,1.01,steel)})
    }
   }else if(storefront){
    const ids=e.tags?.length?e.tags:null
    const units=ids?.length||min(7,max(1,round(w/6.7)))
    for(let t=0;t<units;t++){
     const step=w/units,X=(t+.5)*step-w/2,N=ids?.[t]
     const open=shop&&main&&near&&abs(X-shop.offset)<.2
     const Y=open?shop.y:ground(...here(e,X,.25))
     const h=min(4.09,Hfloor-Y-.146)
     if(step<.85||h<1.85)continue
     const head=open?shop.h:min(3.21,h-.578)
     const fascia=max(.366,h-head),tone=[pine,navy,wine,iron,teal,black,0x934128][(id+t)%7]
     if(near){
      cap(X,Y+head+fascia/2,.304,step-.04,fascia,.309,tone)
      if(N!==undefined)sign((p.names||shopNames)[N],X,Y+head+fascia/2,.312,step-.158,fascia*.921)
      else label([5,6,7,11,12,14,15,17,18,20,21,22,23,25,26][(id+t)%15],X,Y+head+fascia/2,.312,step-.143,fascia*.895)
      cap(X,Y+head-.06,.43,step-.053,.081,.442,black,2)
     }else panel(X,Y+head+fascia/2,.08,step-.127,fascia,tone)
     if(open)continue
     label('d'+((id+t)%8),X,Y+head*.51,.118,step-.205,head*.892)
     if(!near)continue
     cap(X,Y+.193,.167,step-.059,.402,.187,basalt)
     const parts=max(2,round(step/1.633))
     for(let j=0;j<=parts;j++)cap(X+(j/parts-.5)*(step-.13),Y+head*.498,.195,.083,head,.209,j===0?steel:black,1)
     const pos=X-step*.5+step/parts*.55
     cap(pos,Y+1.219,.209,min(step/parts-.032,1.28),2.492,.152,iron)
     sign('door'+(id+t)%4,pos,Y+1.228,.225,min(step/parts-.117,1.16),2.401)
     if(step>3.1)label('p'+((id+2*t)%10),X+.267*step,Y+1.454,.228,.708,.697)
     if(step>5.7&&id%3===2&&!eco)group(e.x,0,e.z,ry,()=>{
      box(X,Y+head-.311,.621,step-.172,.085,1.141,tone,0,.352)
      box(X,Y+head-.558,1.137,step-.171,.18,.062,tone)
     })
    }
   }else if(main&&w>3.33&&under>=2.328){
    const u=(which+.5)*pitch-w/2,h=min(2.76,under-.23)
    panel(u,floor+h/2,.089,2.194,h,black)
    if(near){
     sign('door'+id%4,u,floor+h/2,.104,1.902,h-.083)
     const sides=deco?3:1
     for(let j=0;j<sides;j++)for(let v of S)cap(u+v*(1.03+.132*j),floor+h/2,.322-j*.081,.143,h+.122,.34-j*.081,accent)
     cap(u,floor+h+.116,.369,2.35+(deco?.481:0),.244,.38,accent)
     if(deco)for(let j=-2;j<=2;j++)sign('deco'+id%4,u+j*.387,floor+h+.12,.383,.369,.226)
     if(school&&w>8)sign('SCHOOL',u,floor+h+.123,.402,2.083,.237)
    }
   }
   if(near&&main&&!modern&&!deco&&!school&&!eco&&story>=4&&story<=7&&w>10&&id%3!==0){
    const u=(id%2?-.205:.205)*w,r=2.384,tone=id%3===1?iron:0x794639
    for(let j=0;j<story-1;j++){
     const y=belt+fy*(j+.183)
     cap(u,y,1.032,r,.073,1.016,tone)
     for(let k=0;k<13;k++)panel(u+(k/12-.5)*r,y+.51,1.045,.031,1.05,tone)
     for(let h of [.24,1.013])panel(u,y+h,1.054,r+.01,.043,tone)
     if(j<story-2)group(e.x,y,e.z,ry,()=>{
      const sign=j%2?1:-1
      for(let z of [.38,.839])box(u,fy/2,z,.064,hypot(1.872,fy),.068,tone,0,0,sign*atan2(1.872,fy))
      for(let v=0;v<9;v++)box(u+sign*(.927-v*.232),fy*v/8,.609,.194,.034,.49,tone)
     })
    }
   }
  }
  if(!far){
   if(historic)shepherd(k,p,b,top,near)
   if(station)postOffice(k,p,b,top,near)
   if(gate)seamanArch(k,p,b,top,near)
   if(shop&&near)(p.interior||interior)(k,p,shop)
  }
 }

 function shepherd(k,p,b,top,near){
  const {box:B,group:G,rod:R,plane:P}=k
  const e=b.edges.find(e=>e.ry>.978&&e.ry<1.07&&e.w>12&&abs(e.x+2944)<5)
  if(!e)return
  const y=top-14.32
  function arch(x,spring,z,r,stroke,col,n=17){
   for(let i=0;i<n;i++){
    const a=PI*(i+.5)/n
    B(x+cos(a)*r,spring+sin(a)*r,z,r*PI/n+.031,stroke,.154,col,0,0,a-PI*.5)
   }
  }
  function apse(x,base,z,w,h){
   const r=w/2,Y=base+h-r
   B(x,(base+Y)/2,z,w,Y-base,.134,night)
   for(let i=0;i<9;i++){
    const f=(i-4)/4.5,ht=r*Math.sqrt(1-f*f)
    B(x+f*r,Y+ht/2,z,w/9+.009,ht,.114,night)
   }
   if(!near)return
   arch(x,Y,z+.103,r+.061,.161,cream,16)
   for(const s of S)B(x+s*(r+.061),(Y+base)/2,z+.101,.161,Y-base,.174,cream)
   for(let t=-2;t<=2;t++){
    const ht=Y-base+.932*r*Math.sqrt(1-(t*.314)**2)
    B(x+t*w*.161,base+ht*.5,z+.087,w*.102,ht,.024,[0x303553,0x852d24,0x395363,0xad7939,0x374d56][t+2])
    B(x+t*w*.161,base+ht*.54,z+.111,w*.041,ht*.761,.019,t%2?0x587e9e:0x9e6131)
   }
   for(let j=1;j<=5;j++)B(x,base+j*(Y-base)/5,z+.137,w,.039,.042,iron)
   B(x,base-.07,z+.081,w+.483,.154,.309,stone)
  }
  G(e.x,y,e.z,e.ry,()=>{
   // Central nave along the lot, with lower tiled shoulders above the aisles.
   const pitch=atan2(5.21,7.29)
   for(const s of S){
    B(3.635*s,16.917,-19.092,9.082,.207,39.072,roofTile,0,0,-s*pitch)
    B(8.192*s,14.651,-18.966,2.062,.184,38.296,roofTile,0,0,-s*.291)
    R(0,19.51,.475,s*7.393,14.27,.475,.197,cream,7)
    if(near)for(let j=0;j<38;j++){
     const t=j/37
     R(s*t*7.29,19.674-5.207*t,.281,s*t*7.29,19.674-5.207*t,-38.451,.047,0xc26940,4)
    }
   }
   R(0,19.61,.37,0,19.61,-38.541,.147,roofTile,7)
   B(0,20.094,.091,.163,1.653,.174,stone);B(0,20.372,.092,1.111,.147,.165,stone)
   if(near)P(0,7.412,.022,e.w,14.123,p.m.field)
   for(let j=0;j<18;j++){
    const width=14.439*(1-j/18)
    B(0,14.357+j*.279,-.062,width,.282,.184,0x989583)
   }
   for(let j=-1;j<2;j++)apse(j*3.404,6.003,.208,1.883,j?6.198:7.771)
   for(const s of S)for(const d of [1.704,5.21]){
    for(let j=0;j<3;j++){
     const h=d>4?4.5:4.838
     B(s*d,h*(j+.5),.26-j*.061,.915-j*.116,h+.008,.658-j*.121,0x988878)
     B(s*d,h*(j+1),.267-j*.061,1.062-j*.106,.157,.729-j*.119,cream)
    }
   }
   B(0,2.394,.594,11.121,4.63,1.089,0x867a6f)
   B(0,4.754,.662,11.648,.314,1.476,cream)
   B(0,5.054,.71,11.887,.332,1.654,roofTile,-.001,.219)
   for(let j=-1;j<=1;j++){
    const x=j*3.41
    B(x,1.62,1.164,2.691,2.975,.133,black)
    arch(x,2.839,1.277,1.271,.274,stone,near?17:9)
    for(const s of S){
     B(x+s*1.271,1.479,1.276,.271,2.726,.241,cream)
     B(x+s*.513,1.594,1.269,.987,2.311,.111,0x44271c)
     if(near){
      for(let t=0;t<3;t++)B(x+s*.512,.849+t*.711,1.342,.744,.563,.066,0x5f3522)
      B(x+s*.092,1.445,1.395,.041,.36,.034,bronze)
     }
    }
   }
   const feet=here(e,0,1.466)
   const lo=min(-.281,(k.height?.(...feet)||0)-y-.232)
   for(let j=0;j<3;j++)B(0,(lo+.354-j*.111)/2,1.24+j*.217,11.343,.354-j*.111-lo,.338,0x968978)
   if(near){
    R(0,15.525,.18,0,17.182,.18,.152,cream);R(-.548,16.607,.18,.548,16.607,.18,.147,cream)
    B(0,4.407,1.162,3.874,.354,.08,0x47413e)
    p.orient(e);p.sign('GOOD SHEPHERD',0,y+4.408,1.21,3.764,.31)
    for(let i=0;i<34;i++)B(-5.51+.334*i,4.591,1.326,.128,.127,.088,ivory)
   }
  })

  for(let f of b.edges){
   if(f===e||f.w<12)continue
   G(f.x,y,f.z,f.ry,()=>{
    const n=max(2,round(f.w/4.09))
    if(near)P(0,7.072,.019,f.w,14.428,p.m.field)
    for(let i=0;i<n;i++){
     const a=(i+.5-n*.5)*f.w/n
     apse(a,4.075,.172,1.375,5.448)
     B(a-f.w/(n*2)+.151,6.623,.231,.473,13.831,.472,0x907f70)
    }
    B(0,13.986,.232,f.w,.244,.474,cream)
   })
  }
 }
 function postOffice(k,p,b,top,near){
  const {box:B,group:G,rod:R}=k
  for(let f of b.edges){
   if(!f.public||f.w<5)continue
   const front=f.w>17&&f.w<26
   const n=front?5:2*Math.floor(f.w/7)+1,step=f.w/n
   const y=top-6.922
   G(f.x,y,f.z,f.ry,()=>{
    B(0,.441,.08,f.w,.874,.189,stone)
    B(0,6.102,.118,f.w,.177,.247,cream)
    B(0,6.931,.181,f.w+.029,.223,.377,stone)
    B(0,5.59,.138,f.w,.417,.202,ivory)
    for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*step
     if(front&&i===(n-1)/2){
      B(x,2.403,.177,3.412,4.767,.331,stone)
      B(x,2.198,.359,2.477,3.876,.211,night)
      B(x,4.815,.243,3.864,.184,.572,ivory)
      for(const s of S){
       B(x+s*1.428,2.338,.348,.319,4.632,.477,ivory)
       B(x+s*.495,1.878,.49,.939,2.88,.081,bronze)
       B(x+s*.495,2.004,.538,.766,2.185,.031,night)
       B(x+s*.119,1.683,.576,.047,.397,.028,silver)
      }
     for(let j=0;j<3;j++)B(x,-.038+j*.085,.96-j*.244,3.53,.344+j*.166,.498,slate)
      continue
     }
     B(x,2.931,.028,2.064,3.674,.115,night)
     B(x,1.076,.112,2.439,.227,.253,cream)
     B(x,4.855,.082,2.229,.219,.207,stone)
     if(!near)continue
     for(let j=-2;j<=2;j++)B(x+.492*j,2.942,.131,.056,3.646,.055,ash)
     for(let j=-3;j<=3;j++)B(x,2.927+.522*j,.14,2.016,.054,.067,ash)
     B(x,4.899,.174,.271,.412,.079,ivory)
     for(let j=0;j<7;j++)B(x-1.224+j*.406,5.967,.171,.137,.142,.136,0xc9b397)
    }
    if(front&&near){
     p.orient(f)
     B(0,5.416,.173,8.44,.579,.22,0x3a3833)
     p.sign('UNITED STATES POST OFFICE',0,y+5.431,.292,8.348,.505)
     p.sign('INWOOD STATION',0,y+3.82,.516,2.163,.318)
     R(-7.629,4.823,.182,-7.629,7.156,1.542,.037,bronze)
     for(let j=0;j<7;j++)B(-7.072,7.101-j*.098,1.487,1.055,.097,.017,j%2?ivory:red)
     B(-7.373,6.965,1.499,.456,.357,.024,navy)
    }
   })
  }

 }
 function seamanArch(k,p,b,top,near){
  // The stone arch survives behind the infilled garage storefronts.
  const A=1.357,x=-2740.278,z=-17744.272,Y=k.height?.(x,z)||0,{box:B,group:G}=k
  G(x,Y,z,A,()=>{
   for(const s of S){
    B(s*3.281,3.991,-2.637,2.61,7.984,5.976,ash)
    B(s*3.283,.7,-2.527,2.776,1.472,6.161,stone)
    B(s*3.283,5.832,-2.613,2.94,.328,6.314,cream)
    if(near)for(let i=1;i<=12;i++)B(s*3.28,.738*i,.365,2.583,.039,.034,stone)
   }
   B(0,9.051,-2.638,9.114,2.124,5.993,ash)
   B(0,9.681,-2.639,9.766,.344,6.435,cream)
   B(0,10.158,-2.639,9.281,.651,6.105,stone)
   B(0,10.552,-2.639,9.664,.172,6.446,ivory)
   for(let i=0;i<21;i++){
    const a=PI*(i+.5)/21
    B(2.168*cos(a),5.809+2.168*sin(a),-2.581,.355,.513,6.115,i%2?cream:stone,0,0,a-PI*.5)
    const x=1.975*cos(a),h=8.065-5.809-1.94*sin(a)
    B(x,8.065-h*.5,-2.748,.309,h,5.774,ash)
   }
   if(near){
    B(0,8.045,.481,.498,.637,.253,ivory)
    for(let j=0;j<18;j++)B(-4.215+j*.497,9.433,.421,.235,.201,.334,cream)
   }
  })
 }

 function interior(k,p,r){
  const {box:B,group:G,rod:R}=k,{sign,orient,m}=p
  const cafe=+r.id===1064994,d=r.depth,w=r.w,a=w/2,h=r.h,L=k.rng(+r.id),fine=!k.eco
  const cabinet=cafe?brown:teal,timber=cafe?0xb57942:0xddd5c0,lamp=m.light
  const compact=new k.T.IcosahedronGeometry(1,0),M=new k.T.Matrix4()
  function pebble(x,y,z,w,h,d,col){
   M.makeScale(w,h,d).setPosition(x,y,z);k.add(compact,col,M)
  }
  function vessel(x,y,z,material,scale=1){
   R(x,y,z,x,y+.121*scale,z,.049*scale,material,7)
   R(x,y+.114*scale,z,x,y+.132*scale,z,.053*scale,ivory,7)
   R(x,y+.132*scale,z,x,y+.134*scale,z,.04*scale,0x41210e,7)
  }
  function fern(x,y,z,s){
   R(x,y,z,x,y+.273*s,z,.153*s,tan,8)
   R(x,y+.261*s,z,x,y+.298*s,z,.171*s,0x934826,9)
   for(let i=0;i<11;i++){
    const t=i*2.371,v=s*(.456+.494*L()),a=x+cos(t)*s*.254,b=z+sin(t)*s*.256
    R(x,y+.266*s,z,a,y+v,b,.007*s,green,3)
    pebble(a,y+v,b,.126*s,.209*s,.066*s,[0x3f681e,0x72933b,0x486e35][i%3])
   }
  }
  G(r.x,r.y,r.z,r.ry,()=>{
   B(0,-.079,-d/2,w+.04,.155,d+.141,cafe?brown:slate)
   B(0,-.063,.103,1.581,.124,.224,steel)
   if(cafe){
    B(0,-.408,.306,1.701,.533,.439,slate)
    B(0,-.461,.654,1.731,.374,.287,stone)
    B(0,-.548,.928,1.754,.235,.273,slate)
    for(let s of S)B(s*.795,-.228,.244,.115,.546,.543,bronze)
   }else B(0,-.264,.351,1.717,.212,.281,slate)
   if(cafe){
    for(let i=0;i<35;i++)B(-a+(i+.5)*w/35,-.014,-d/2,w/35-.008,.027,d-.02,[0x946c48,0xb68b60,0x987051,0xab804f][i%4])
   }else{
    for(let i=0;i<13;i++)for(let j=0;j<16;j++)B(-a+(i+.5)*w/13,-.017,-d*(j+.5)/16,w/13-.005,.033,d/16-.005,(i+j)%2?0x443b36:0xd3d0c3)
   }
   B(0,h-.029,-d/2,w,.075,d+.08,cafe?0x38312a:cream)
   B(0,1.52,-d,w,3.43,.154,cafe?0x935536:ivory)
   for(let s of S){
    B(s*(a-.05),1.554,-d/2,.106,3.31,d,cafe?0xb88666:ivory)
    B(s*(a-.115),1.843,-d/2,.055,.139,d-.17,cabinet)
    const X=s*(a+.738)*.5,W=a-.745
    B(X,.258,.021,W,.52,.179,cabinet)
    B(X,1.676,.011,W,2.324,.034,m.glass)
    for(let j=0;j<=3;j++)B(s*(.749+(a-.788)*j/3),1.683,.055,.091,3.051,.168,bronze)
    for(let ht of [.498,2.513,2.978])B(X,ht,.067,W,.098,.171,cafe?iron:ivory)
    B(s*.73,1.241,.158,.112,2.571,.258,black)
    B(s*.656,1.241,.112,.038,2.427,.167,gold)
    B(s*.675,1.071,.28,.042,.512,.038,steel)
    B(s*.693,1.31,.21,.082,.041,.151,steel)
   }
   B(0,2.856,.047,1.445,.537,.163,cabinet)
   B(0,2.626,.179,1.544,.041,.074,lamp)
   B(0,.008,-.661,1.744,.016,1.126,0x272725)
   orient(r)
   sign(cafe?'COFFEE   •   TEA':'SODA FOUNTAIN',0,r.y+2.86,.137,1.266,.267)
   const colors=[0xd07e47,0xe0c2a0,0xebe6c8,0x16484e,0xa84231,0x42799c,0x39715e,0xbee1df]
   if(cafe){
    for(let j=0;j<10;j++)B(0,3.021,-.469-j*.993,w-.084,.196,.143,brown)
    for(let s of S)for(let i=0;i<3;i++){
     const x=s*2.41,z=-1.788-i*3.069
     R(x,h-.135,z,x,2.443,z,.013,black,4)
     R(x,2.43,z,x,2.318,z,.176,0xbd7737,10)
     R(x,2.319,z,x,2.297,z,.155,lamp,10)
    }
    const counter=-2.924
    B(counter,.482,-4.649,.862,.967,6.234,brown)
    B(counter,.986,-4.649,1.031,.092,6.366,0xd6c4a9)
    B(counter,.109,-4.649,.961,.124,6.271,iron)
    for(let i=0;i<31;i++)B(counter+.444,.516,-1.617-i*.202,.051,.776,.09,0x99623d)
    // Espresso group, grinders, stacked cups and a pastry vitrine.
    B(-2.936,1.247,-5.172,.557,.444,1.146,silver)
    B(-2.914,1.368,-5.168,.591,.261,1.183,0x8a3626)
    for(let j=0;j<3;j++){
     B(-2.589,1.134,-4.818-.341*j,.218,.071,.056,black)
     vessel(-2.812,1.514,-4.888-.224*j,ivory)
    }
    for(let j=0;j<2;j++){
     let z=-5.999-.381*j
     R(-2.952,1.024,z,-2.952,1.411,z,.118,black,9)
     R(-2.952,1.411,z,-2.952,1.678,z,.139,brown,10)
    }
    B(-2.875,1.391,-2.732,.64,.698,1.728,m.glass)
    for(let j=0;j<3;j++){
     const Y=1.071+j*.252
     B(-2.851,Y,-2.732,.671,.034,1.739,steel)
     for(let l=0;l<6;l++)pebble(-2.723,Y+.085,-2.035-l*.272,.131,.069,.107,l%2?ochre:tan)
    }
    for(let j=0;j<4;j++){
     let z=-2.539-1.941*j
     B(3.438,.796,z,1.436,.094,.933,timber)
     B(3.438,.384,z,.124,.731,.13,iron)
     B(3.438,.045,z,.764,.091,.756,black)
     vessel(3.237,.853,z,ivory)
     for(let s of S){
      B(3.522,.482,z+s*.686,.493,.078,.478,brown)
      B(3.522,.721,z+s*.898,.48,.601,.061,timber)
      for(let t of S)B(3.522+.17*t,.247,z+s*.671,.05,.483,.239,black)
     }
    }
    B(0,.092,-9.983,4.656,.191,.928,timber)
    R(1.097,.179,-9.756,1.097,1.64,-9.756,.016,black)
    R(1.097,1.64,-9.756,.853,1.571,-9.822,.049,iron)
    B(0,1.986,-d+.113,4.511,1.096,.107,iron)
    sign('EAST AFRICA',0,r.y+1.986,-d+.174,4.455,1.042)
    for(let j=0;j<2;j++){
     const e={x:r.x-a*r.c,z:r.z+a*r.s,c:-r.s,s:r.c}
     orient(e)
     sign('list'+j,4.245+j*1.444,r.y+2.141,.132,1.229,1.391)
    }
    for(let z of [-1.003,-8.905])fern(-3.881,0,z,1.64)
    fern(3.927,0,-.936,1.448)
    if(fine)for(let i=0;i<4;i++)fern(4.116,.837,-2.541-i*1.941,.556)
   }else{
    // A long soda counter, red swivel stools and a back-wall dispensary.
    for(let i=0;i<7;i++){
     const z=-.844-i*1.164
     B(0,3.056,z,w-.12,.064,.036,0x777771)
     for(let s of S)B(s*1.679,3.018,z,.417,.071,.541,lamp)
    }
    B(-2.185,.531,-4.266,.694,1.051,5.884,teal)
    B(-2.185,1.086,-4.266,.881,.092,6.136,cream)
    B(-2.185,.959,-4.266,.761,.061,5.922,steel)
    R(-1.697,.218,-1.392,-1.697,.218,-7.172,.023,silver)
    for(let j=0;j<6;j++){
     let z=-1.802-.921*j
     R(-1.476,.021,z,-1.476,.741,z,.062,steel)
     R(-1.476,.031,z,-1.476,.118,z,.187,silver)
     R(-1.476,.677,z,-1.476,.745,z,.222,steel,10)
     R(-1.476,.733,z,-1.476,.859,z,.221,red,12)
     if(j%2===1)vessel(-2.151,1.155,z,0xf4eae0,1.441)
    }
    for(let j=0;j<3;j++){
     R(-2.281,1.129,-5.625-.214*j,-2.281,1.568,-5.625-.214*j,.048,silver,7)
     R(-2.281,1.561,-5.625-.214*j,-2.061,1.521,-5.625-.214*j,.033,brown,6)
    }
    B(0,.552,-8.282,w-.273,1.102,.612,teal)
    B(0,1.121,-8.282,w-.145,.115,.764,cream)
    sign('PRESCRIPTIONS',0,r.y+2.558,-d+.122,3.683,.528)
    for(let i=0;i<4;i++){
     const z=-1.569-i*1.667
     B(2.982,1.39,z,.712,2.731,1.601,0xdcd3bd)
     B(2.113,.506,z,1.284,1.019,1.459,ivory)
     for(let j=0;j<6;j++){
      B(2.529,1.041+j*.273,z,.45,.041,1.623,steel)
      for(let n=0;n<(fine?10:6);n++){
       const ht=.143+.092*L()
       B(2.442,1.071+ht*.5+j*.273,z-.71+n*(fine?.155:.269),.153,ht,fine?.128:.215,colors[Math.floor(L()*8)])
      }
     }
    }
    const e={x:r.x-a*r.c,z:r.z+a*r.s,c:-r.s,s:r.c}
    orient(e)
    sign('list2',3.76,r.y+1.981,.121,1.335,1.768)
    for(let j=0;j<7;j++){
     const z=-1.741-j*.802
     B(-3.259,1.033,z,.342,1.931,.784,silver)
     for(let i=0;i<3;i++)B(-3.022,1.012+i*.228,z,.181,.18,.666,colors[(j+i)%8])
    }
   }
  })


  compact.dispose()
 }
 function addCell([key,lon,lat,w,depth,h,rows]){
  const bins=rows.map(q=>String(q[0]))
  const special=rows.some(q=>storeIds.includes(q[0]))
  const stores=new Map(),shapes=new Map()
  let anchor
  function init(k,b){
   anchor=b
   if(!special)return
   for(const row of rows)if(storeIds.includes(row[0])&&b.members[row[0]]){
    const data=fit(b.members[row[0]],row),r=store(k,data,row[0])
    if(r){stores.set(row[0],r);shapes.set(row[0],data)}
   }
  }
  function block(u,v){
   const x=anchor.x+u,z=anchor.z+v
   for(const p of stores.values()){
    const a=(x-p.x)*p.c-(z-p.z)*p.s,b=(x-p.x)*p.s+(z-p.z)*p.c
    if(abs(a)<p.w/2&&b>=-p.depth&&b<.34){
     if(abs(a)>p.w/2-.257||b<-p.depth+.257||b>-.22&&abs(a)>.54)return true
     if(p.walls.some(([x,z,X,Z])=>a>x-.174&&a<X+.174&&b>z-.174&&b<Z+.174))return true
     continue
    }
    if(CityGeo.contains(p.shape,x,z))return true
   }
   return false
  }
  function walk(u,v){
   const x=anchor.x+u,z=anchor.z+v
   for(const p of stores.values()){
    const a=(x-p.x)*p.c-(z-p.z)*p.s,b=(x-p.x)*p.s+(z-p.z)*p.c
    if(abs(a)<.857&&b>=.201){
     if(p.id==='1064994'&&b<1.062)return p.y-(b>.793?.43:b>.516?.274:.142)
     if(p.id==='1064995'&&b<.49)return p.y-.158
    }
    if(abs(a)<p.w/2&&b>=-p.depth&&b<.201)return p.y
   }
   return null
  }
  function make(k,b,lod){
   const p=panels(k,lod)
   for(const row of rows){
    const id=row[0]
    const poly=b.members[id]
    if(!poly?.length)continue
    const data=shapes.get(id)||fit(poly,row)
    if(data.pts.length<3)continue
    townhouse(k,p,row,data,lod,stores.get(id))
   }
   p.flush()
  }
  window.Landmarks['inwoodNorth'+key]={lon,lat,w,depth,h,north:32.595113819782924,bins,absoluteY:true,build:make,init,
    ...(special?{ignoreBins:storeIds.map(String),walk,block}:{})}
 }
 for(const cell of ledger)addCell(cell)
 // Shared at build time by neighboring Hudson Heights and Fort George.
 window.InwoodMasonry={fit,here,panels,townhouse}
 // Former Broadway entrance of the Isham estate. The open interval
 // follows the measured edge of the 3.65 m Parks path. Keep the ginkgo
 // and the sidewalk clear of new stonework.
 function ishamEntrance(k,b,lod){
  if(lod===2)return
  const {group,box:B,rod:R}=k,near=lod===0
  const e={x:b.x,z:b.z,c:cos(b.ry),s:sin(b.ry)},base=(u,v)=>(k.height?.(...here(e,u,v))||0)-.08
  const p=near?panels(k,0):null
  const coal=0x30352f,marble=[0xb3a894,0xbab4a3,0xb8ab99,0x988f83,0x918d80,0xb5b2a6],random=k.rng(17373)
  const pick=()=>marble[floor(random()*marble.length)]
  p?.orient(e)
  group(e.x,0,e.z,b.ry,()=>{
   for(const side of S){
    const x=side*2.341,y=base(x,-.63)
    B(x,y+.461,-.641,.774,1.479,.813,0x665e50)
    if(near){
     for(let j=0;j<7;j++){
      const h=y-.167+j*.216
      B(x,h,-.641,j%2?.811:.824,.211,.846,pick())
      B(x+.208*side,h,-.191,.392,.193,.072,pick())
      B(x-.204*side,h,-.205,.414,.196,.054,pick())
     }
     B(x,y+1.234,-.627,.868,.123,.883,0xa99d8e)
    }
    B(x,y+1.352,-.621,.968,.167,.954,stone)
    B(x,y+1.461,-.621,.847,.101,.824,ash)
    if(side>0){
     B(x,y+.613,-.089,.448,1.131,.338,0x874832)
     B(x,y+1.167,-.082,.337,.102,.32,0x915135)
     if(near)p.sign('mile',x,y+.696,.088,.431,.773)
    }
    const n=side>0?13:2,unit=side>0?.793:.585
    for(let j=0;j<n;j++){
     const u=side*(2.768+unit*(j+.5)),v=-.651-j*(side>0?.04:.01),h=base(u,v)
     B(u,h+.139,v,unit+.012,1.012,.449,0x756e61)
     if(near){
      for(let i=0;i<4;i++){
       const d=h-.071+i*.196,L=(.29+random()*.44)*unit
       B(u+(L-unit)*.5,d,v+.214,L-.012,.188,.139,pick())
       B(u+L*.5,d,v+.208,unit-L-.008,.189,.139,pick())
      }
      for(let i=0;i<4;i++)B(u+unit*((i+.5)/4-.5),h+1.022,v,.028,.734,.028,coal)
     }
     B(u,h+.694,v,unit-.003,.124,.582,pick())
     for(let ht of [.823,1.296])B(u,h+ht,v,unit+.031,.042,.061,coal)
    }
   }
   if(!near)return
   const x=4.435,y=base(x,-.627)
   for(const side of S){
    B(x+side*.679,y+1.329,-.645,.079,1.627,.101,pine)
    R(x+side*.679,y+2.114,-.645,x+side*.679,y+2.202,-.645,.072,pine,7)
   }
   B(x,y+1.735,-.514,1.681,.769,.099,pine)
   B(x,y+1.735,-.452,1.612,.719,.041,ivory)
   p.sign('gate',x,y+1.735,-.425,1.577,.683)
   for(let j=0;j<32;j++){
    const u=2.883+9.18*random(),v=-1.539-.729*random(),y=base(u,v)
    for(let i=0;i<(k.eco?3:6);i++)B(u+.176*random(),y+.147,v+.226*random(),.094,.254+.253*random(),.117,i%2?0x4c5c2b:0x4e692e,random()*PI,random()-.5,random()-.5)
   }
  })
  p?.flush()
 }
 const boundary=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]]
 window.Landmarks.ishamGate={
  lon:-73.91918317583448,lat:40.86840619019789,north:32.595113819782924-.914*180/PI,w:32,depth:7,h:2.5,
  bins:[],absoluteY:true,build:ishamEntrance,label:'Isham Park',
  walls:[boundary(-4.08,-1.11,-1.886,-.086),boundary(1.883,-1.13,2.802,.098),boundary(2.802,-1.419,13.117,-.301)]
 }
})()
