// The 181st Street busway, St Nicholas and Wadsworth, Washington Heights.
// Dimensions and evidence in research/heights181.md. Metres relative to the
// St Nicholas intersection, grid north 29 degrees. Elevations are absolute.
;(()=>{
 const {min,max,abs,cos,sin,PI,atan2,sqrt,hypot,round,floor}=Math,half=PI/2
 const sides=[-1,1],brick=0x934d37,sand=0xb88862,beige=0xd9c7ad,pale=0xe1dac9,red=0xb72822
 const cream=0xf1e8d4,white=0xf6f4e7,steel=0x979793,iron=0x34383a,black=0x191b1d,tin=0x53575a,bronze=0x50423a
 const tile=0xd7d0bc,shade=0x928a7e,cool=0x728381,navy=0x183c6e,green=0x1a5940,sun=0xe2942f
 const bins=['1063944','1063945','1063946','1063938','1063910','1063909','1063640','1084338','1063635','1063636',
             '1081499','1081880','1081879','1063943','1063641','1063642','1063908','1063911','1063634']
 // Roof heights from NYC Building Footprints (m), base material, roof surround.
 const specs=[
   [17.49,pale,beige],[9.94,brick,tin],[15.37,0x9f573f,beige],[17.28,pale,pale],[9.61,0x894533,beige],[5.73,0x835042,beige],
   [6.74,beige,pale],[8.48,0xc8b99f,pale],[8.13,0xa66347,beige],[8.84,0xb77555,beige],
   [26.51,0xb48558,pale],[10,0xa55d3a,beige],[7.52,sand,beige],[5.39,sand,beige],[17,sand,pale],[18.8,brick,beige],
   [17.26,brick,beige],[21.5,sand,beige],[22.79,0xb98964,pale]]
 const A=-106.57,B=29,halfW=4.87,D=8.85
 let ground=55.024
 // Shop coordinates +u south along Wadsworth, +v out to the sidewalk.
 function init(k,b){
   const p=CityGeo.rotate(A+55,B,b.ry)
   ground=(k.height?.(p[0]+b.x,p[1]+b.z)??54.91)+.118
   window.CityDoorCut?.(k,b,this,[
     {id:1063911,trim:0x392e2b},{id:1063634,trim:0xb23653},
     {id:1063642,h:4.025,trim:0x782522,cutReach:1.78,fascia:'SILVER PALACE'},
     {id:1063944,h:4.041,trim:0xb3192b,cutReach:1.89}
   ])
 }
 function walk(x,z){
   const u=z-B,v=A-x+55
   return v<=.23&&v>=-D&&abs(u)<halfW?ground:null
 }
 function block(x,z){
   const u=z-B,v=A-x+55
   if(abs(u)>1.56&&abs(u)<4.638&&v>0&&v<.943)return true
   if(v>.094||x> -28.698||z<12.406||z>42.69)return false
   if(abs(u)>halfW-.33||v< -D+.36||v>-.23&&abs(u)>1.24)return true
   if(v< -3.1&&v> -6.72&&abs(u)<.68)return true
   if(v< -1.04&&v> -4.64&&u>2.43)return true
   return v< -1&&abs(u)>3.82||v< -7.98
 }
 const shops=[
 // Identity, secondary copy, fascia, lettering, storefront family
 ['Chick-fil-A','601  •  WEST 181ST STREET',cream,0xc2162c,'eat'],
 ['Foot Locker','WASHINGTON HEIGHTS',black,white,'shoe'],
 ['MATTRESS FIRM','DORMIR BIEN  •  VIVIR BIEN',red,white,'home'],
 ['CITYMD','URGENT CARE',white,0x202328,'care'],
 ["carter’s",'O S H K O S H     B ’ G O S H',0x1989b5,white,'kid'],
 ['YES!  DENTAL','DENTISTA  •  SEGUNDO PISO',0x146088,white,'care'],
 ['target','602   •   WASHINGTON  HEIGHTS',pale,red,'big'],
 ['THE CHILDREN’S PLACE','K I D S   •   B A B Y',0x087ec7,white,'kid'],
 ['AT&T','MÓVIL   •   INTERNET',0x181e22,0x23b6ed,'tech'],
 ['SNIPES','620   WEST  181ST  STREET',0x212123,white,'shoe'],
 ['Silvia','SALÓN  DE  BELLEZA',0x501d39,0xffdbc0,'beauty'],
 ['Papi’s PIZZERIA','PIZZA  •  PASTA  •  HEROES',0xbc3028,white,'eat'],
 ['JUMPING','S P O R T S W E A R',0x252526,white,'shoe'],
 ['THE CANDY STORE','DULCES  •  LOTTO  •  BEBIDAS',0x065d8a,white,'deli'],
 ['COOLCAT','KIDS   •   JUNIORS',0x10829b,white,'kid'],
 ['TEJADA','M U E B L E S',0x24282c,white,'home'],
 ['ELITE  OPTICAL','CENTRO  ÓPTICO',0x19608e,white,'care'],
 ['LINDENWOOD','HEALTH',cream,0x234e6e,'care'],
 ['DUNKIN’','COFFEE     DONUTS     BAGELS',0xf8ece1,0xee6a16,'eat'],
 ['LA  ESQUINA','CAFÉ  DOMINICANO    •    JUGOS  NATURALES',0x134f38,0xffdf8e,'deli'],
 ['Quisqueya','BARBER  SHOP     •     PELUQUERÍA',navy,white,'beauty'],
 ['Novedades','ROPA  DE  MUJER     •     ACCESORIOS',0x7a2235,cream,'kid'],
 ['Mary Cargo','ENVÍOS  A  REPÚBLICA DOMINICANA',0x125493,white,'tech'],
 ['DESCUENTO','HOGAR  Y  COCINA     •     TODO  PARA  SU  CASA',0xcc2a2c,white,'home'],
 ['FARMACIA','RECETAS   •   ENTREGA A DOMICILIO',green,white,'care'],
 ['Fresca','FRUTAS   •   BATIDAS   •   EMPANADAS',0x9f291d,0xffdf8e,'deli'],
 ['LA ISABELA','SUPERMERCADO   •   DELI   •   CAFÉ',green,0xffebb8,'market'],
 ['JD  SPORTS','SNEAKERS    •    APPAREL',black,white,'shoe'],
 ['GOLDEN  OPTICA','LENTES  •  MONTURAS',0x373339,0xfcefcc,'care'],
 ['J & J  NEW YORK','A C C E S S O R I E S',0x182450,white,'tech'],
 ['SUBWAY','SANDWICHES  •  WRAPS',0x056342,0xfbe235,'eat'],
 ['181   LOCAL','RECARGAS    •    ACCESORIOS',0x6b2476,white,'tech'],
 ['1422','181  Street  Station   /   1',black,white,'mta'],
 ['DON  JUAN','POLLO AL HORNO   •   COMIDA CRIOLLA',0x9b2e19,0xfbd878,'eat'],
 ['CAFÉ  SANTO DOMINGO','CAFECITO   •   PAN   •   QUESO',navy,white,'eat'],
 ['181   CENTER','OFICINAS  •  ENTRADA',tin,white,'care'],
 ['WASHINGTON  HEIGHTS','PÁSELE   •   ESTAMOS ABIERTOS',navy,white,'tech'],
 ['STUDIO in the Heights','TRAINING  •  FITNESS',black,sun,'care'],
 ['ESPECIAL','PLÁTANOS    4 / $2',0xe9b636,black,'fruit'],
 ['NARANJA','FRESCA     3 / $2',0xf6d554,black,'fruit'],
 ['AGUACATE','DEL DÍA    $1.99',0xf2d737,black,'fruit'],
 ['MANGOS','MADUROS     $1.50',0xf6cc4c,black,'fruit']]
 const css=v=>'#'+v.toString(16).padStart(6,'0'),cache=new WeakMap()

 function palette(k){
   const T=k.T,key=k.shared||k
   if(cache.has(key))return cache.get(key)
   const rnd=k.rng(44138),cells={},N=2048
   const atlas=k.tex(N,N,c=>{
     const rect=(x,y,w,h,b)=>{c.fillStyle=b;c.fillRect(x,y,w,h)}
     const circle=(x,y,r,b)=>{c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
     function text(t,x,y,sz,col,w,face='Arial',wt='bold'){
       c.font=wt+' '+sz+'px '+face
       c.fillStyle=col;c.textAlign='center';c.fillText(t,x,y,w)
     }
     function cell(id,x,y,w,h,b,fn){
       c.save();c.translate(x,y);rect(0,0,w,h,b)
       c.beginPath();c.rect(1,1,w-2,h-2);c.clip();fn(w,h);c.restore()
       cells[id]=[(x+2)/N,1-(y+h-2)/N,(x+w-2)/N,1-(y+2)/N]
     }
     shops.forEach(([t,s,b,f,kind],i)=>cell(i,i%6*341,floor(i/6)*98,340,97,css(b),()=>{
       const a=[0,10,11,20,21,25].includes(i),fg=css(f),unit=kind==='fruit'
       if(i===3){
          text('CITY',130,58,55,'#25292a',134)
          text('MD',238,58,55,'#bd2535',104)
       }else if(i===32){
          text('181 Street Station',142,60,35,'white',238)
          circle(292,48,24,'#ef3831');text('1',292,61,35,'white',35)
          rect(10,8,318,4,'#ffffff');return
       }else{
          if(i===9)rect(274,26,18,18,'#ff7424')
          c.shadowOffsetX=1;c.shadowOffsetY=2;c.shadowBlur=2;c.shadowColor='#14141359'
          text(t,170,59,unit?45:a?59:51,fg,i===9?195:301,a?'Georgia':'Arial',a?'italic bold':'900')
          c.shadowColor='transparent'
       }
       text(s,170,83,unit?24:15,fg,302)
       if([19,20,22,26,33].includes(i))for(let j=0;j<3;j++)rect(12+j*106,6,105,4,['#13439e','#fff','#e73223'][j])
       for(let j=0;j<190;j++)rect(rnd()*340,rnd()*98,1.2,1.2,'#8376672b')
     }))
     // Render window recesses with glass silhouettes, blinds and air conditioners.
     for(let i=0;i<8;i++)cell('w'+i,i*256,687,255,339,'#1f2425',()=>{
        const g=c.createLinearGradient(0,0,0,320)
        g.addColorStop(0,['#607884','#3c5058','#53626c','#876954'][i%4])
        g.addColorStop(1,'#22282c')
        rect(11,13,234,314,g)
        for(let j=0;j<7;j++){
           const a=-5+j*42,h=126+64*rnd()
           rect(a,h,42,350,'#17212bb6')
           for(let f=0;f<5;f++)for(let n=0;n<3;n++)rect(a+n*13+2,h+f*32+9,7,15,'#a8c7dd17')
        }
        if(i%3===0)for(let j=0;j<2;j++){
           const x=j?187:15
           for(let n=0;n<10;n++)rect(x+5*n,17,5,302,n%2?'#9282737a':'#dbc4ab77')
        }
        if(i%3===1||i===5)for(let j=0;j<6+3*i;j++){
           rect(12,11+j*6,232,6,i===1?'#b6ab96':'#788081')
           rect(12,15+j*6,232,2,'#25272880')
        }
        rect(3,3,249,19,'#191e2066');rect(1,2,22,330,'#191d2044')
        const rim=i%2?'#706a60':'#a49e96'
        rect(8,9,7,320,rim);rect(240,9,6,320,rim);rect(12,319,230,7,rim)
        rect(12,166,230,10,'#14191d');rect(12,163,230,8,rim)
        if(i>4)rect(125,12,7,315,rim)
        if(i===2||i===4){
           rect(18,252,217,75,'#888578');rect(28,253,195,60,'#323838')
           for(let j=0;j<7;j++)rect(29,257+7*j,190,3,'#a3a399')
        }
     })
     // Recesses behind the shop windows, by merchandise type. Drawn once.
     const hues=['#edd051','#e3dfd8','#506c82','#b8432c','#7e3c38','#345064','#258b79','#ba7e39']
     ;['eat','shoe','home','care','kid','big','tech','beauty','deli','mta'].forEach((id,i)=>cell(id,i%5*409,1028+floor(i/5)*317,408,315,'#363532',()=>{
        const g=c.createLinearGradient(0,0,0,314)
        g.addColorStop(0,'#7b7568');g.addColorStop(.248,'#4d493f');g.addColorStop(.253,i===3?'#98cad3':'#252726');g.addColorStop(1,'#423b31')
        rect(0,0,409,315,g)
        for(let j=0;j<3;j++)for(let n=0;n<3;n++){
           let x=31+j*135,y=14+n*23
           rect(x,y,80-n*11,7-n,'#e2d9b9');rect(x+3,y+1,74-n*11,3,'#fffacd')
        }
        for(let j=0;j<4;j++)for(let n=0;n<3;n++)rect(j*102+7,83,93,173,'#17151619')
        if(id==='kid'||id==='shoe'){
           for(let j=0;j<6;j++){
              rect(0,94+j*27,405,4,'#aea89a')
              for(let n=0;n<10;n++){
                 const a=n*41+3,y=j*27+81
                 rect(a,y,29,11,hues[floor(8*rnd())]);rect(a,y+10,29,3,'#b9b7ae');rect(a+1,y-4,13,6,'#857463')
              }
           }
           if(id==='kid')for(let n=0;n<3;n++){
              const x=n*136+64
              rect(x-5,193,11,95,'#302f2f');circle(x,160,16,'#cebdab')
              rect(x-25,181,49,58,hues[n+1]);rect(x-35,181,70,15,hues[n+1])
           }
        }else if(['mta','care','home'].includes(id)){
           for(let n=0;n<4;n++){
              rect(101*n+3,97,92,183,i===3?'#9dbab9':'#85857b')
              rect(101*n+7,113,86,101,'#535d5b')
           }
           if(id==='mta'){rect(0,70,409,35,'#171819');text('1     Uptown  &  Downtown',199,96,22,'white',346)}
           else rect(70,184,269,79,'#c3b79f')
        }else{
           for(let j=0;j<6;j++){
              const y=109+j*26
              rect(8,y,392,4,'#6e675c')
              for(let n=0;n<30;n++){
                 rect(n*13+8,y-18,11,18,hues[floor(8*rnd())])
                 rect(n*13+8,y-12,11,6,'#d8ca9f87')
              }
           }
           if(id==='eat'||id==='deli'){
              for(let j=0;j<4;j++){
                rect(j*98+11,82,94,66,'#181b1d')
                circle(j*98+47,112,23,'#bf6b32');circle(j*98+46,110,18,'#e4b95b')
                for(let n=0;n<8;n++)rect(j*98+78,92+n*6,19,2,'#e7e4c5')
              }
              rect(0,197,405,82,'#734b32');rect(0,195,404,11,'#bfaa92')
           }
        }
        rect(0,0,408,315,'#131a2233')
        for(let j=0;j<5;j++){
           let x=j*84-3,y=47+rnd()*90
           rect(x,y,83,300,'#2033464a')
           for(let n=0;n<4;n++)rect(x+18*n+6,y+9,11,32,'#c9deea1f')
        }
        rect(1,284,404,21,'#121b2377')
     }))

     for(let i=0;i<8;i++)cell('p'+i,169*i,1664,168,242,css([red,black,navy,sun,green,red,0x3f4766,cream][i]),()=>{
        const fg=i===7?'#222324':'#f7ecda'
        text(['LIQUIDACIÓN','NEW YORK','BACHATA','¡OFERTA!','DEL CAMPO','PIDE AQUÍ','SANTO DOMINGO','HOY'][i],84,32,21,fg,147)
        rect(12,42,144,2,fg)
        if(i===2||i===6){
           for(let n=0;n<16;n++){c.strokeStyle=n%2?'#ed5758':'#edc775';c.lineWidth=3;c.beginPath();c.arc(70+n*3,120,18+n*2,1.81,7.49);c.stroke()}
        }else{
           text(['50%','181','', '$5','2 x 1','CAFÉ','','$8'][i],84,124,68,fg,141)
           text(['OFF','HEIGHTS','','OFERTA','MANGOS','CALIENTE','','EL PLATO'][i],84,158,23,fg,143)
        }
        text(['HASTA AGOTAR','WASHINGTON HEIGHTS','SÁBADO  •  EN VIVO','ESPECIAL DE HOY','DIRECTO A TU MESA','PARA LLEVAR','ENVÍOS Y RECARGAS','ARROZ • POLLO • HABICHUELAS'][i],84,198,15,fg,152)
        rect(12,211,144,2,fg);text('W  1 8 1   •   N Y C',84,232,11,fg,144)
     })
     cell('flag',1356,1664,335,224,'#f0eadb',()=>{
        for(let i=0;i<4;i++)rect((i%2)*186,floor(i/2)*130,149,94,i===0||i===3?'#102d65':'#c0292b')
        circle(167,112,21,'#294d33');circle(167,111,17,'#eee6cd')
        rect(157,101,10,23,'#183570');rect(167,101,10,23,'#b72e22')
        rect(165,101,4,23,'white');rect(157,108,20,4,'white');rect(150,92,35,6,'#123878')
        rect(154,128,28,5,'#bd3327')
        for(let i=0;i<335;i++)rect(i,0,1,224,'rgba(0,0,0,'+(.1+.09*sin(i*.066))+')')
     })
     cell('target',1696,1664,308,308,'#faf7ee',()=>{
        circle(154,154,142,'#c60d21');circle(154,154,94,'#faf8ef');circle(154,154,47,'#c60d21')
     })
     const words=['COCO','CAFÉ','ISLA','JUGO','CÍTRICO','MALTA','CASA']
     for(let i=0;i<7;i++)cell('s'+i,238*i,1912,236,128,'#201d1d',()=>{
        const n=[8,9,13,11,6,14,8][i],w=230/n
        for(let j=0;j<n;j++){
           const x=j*w+5,id=(i+floor(j/3))%7,h=67+13*sin(id*31)+7*rnd()
           const y=105-h,b=hues[id],fg=hues[(id+4)%8]
           const grad=c.createLinearGradient(x,0,x+w,0)
           grad.addColorStop(0,'#140e0eab');grad.addColorStop(.36,'#b99a8120');grad.addColorStop(.91,'#120b0899')
           if(i===2||i===3||i===5){
              rect(x+w*.31,y,w*.31,17,b)
              rect(x+w*.27,y-1,w*.379,5,'#d4bf98')
              circle(x+w*.47,y+18,w*.44,b)
              rect(x,y+17,w-1,h-17,b)
              rect(x,y+29,w-1,h*.392,fg)
              rect(x,y+34,w-1,8,'#efe4b3')
              rect(x,y+17,w-1,h-17,grad)
              rect(x+3,y+15,1.5,h-18,'#fff8e445')
           }else{
              rect(x,y,w-2,h,b);rect(x,y+3,w-2,7,fg)
              rect(x,y+13,w-2,14,'#f6edd1')
              if(i===1||i===4)circle(x+w*.44,y+42,w*.28,'#c9843e')
              else for(let n=0;n<4;n++)rect(x+3,y+32+n*5,w*.62,2,'#ded2af')
              rect(x,y,w-1,h,grad)
           }
           text(words[id],x+w*.45,y+([2,3,5].includes(i)?41:24),10,'#352115',w-4)
        }
        rect(0,104,236,9,'#a59d8f');rect(0,113,236,11,'#453c34')
        for(let j=0;j<4;j++){
           rect(19+57*j,106,27,11,'#e9cb68')
           text('$'+(1+(i+j)%7)+'.99',32+57*j,115,9,'#251d1d',24)
        }
     })
     for(let i=0;i<7;i++)cell('cool'+i,1693+(i%2)*173,1977+floor(i/2)*17,171,16,'#172d2c',()=>{
        text(['REFRESCOS','JUGOS','AGUA','BATIDAS','LECHE','QUESOS','YOGUR'][i],85,12,12,'#fdf2d0',140)
     })
   })
   const map=new T.MeshStandardMaterial({map:atlas,roughness:.64,emissiveMap:atlas,emissive:0x4e4a47})
   const masonry=k.tex(768,768,(c,w,h)=>{
      c.fillStyle='#b9b6ac';c.fillRect(0,0,w,h)
      for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
         const v=190+floor(59*rnd()),x=i*48+(j%2)*24,y=j*16
         c.fillStyle='#97958e';c.fillRect(x,y,47,15)
         c.fillStyle='rgb('+v+','+(v-4)+','+(v-8)+')';c.fillRect(x+1,y+1,46,14)
         c.fillStyle='#ffffff45';c.fillRect(x+1,y+1,46,1)
         for(let n=0;n<28;n++){
            c.fillStyle=rnd()<.55?'#3e372a24':'#ffffff2d'
            c.fillRect(x+46*rnd(),y+14*rnd(),1+rnd()*3,1)
         }
      }
      for(let n=0;n<128;n++){
         c.fillStyle='#28201808';c.fillRect(rnd()*w,rnd()*h,8+rnd()*26,28+114*rnd())
      }
   })
   masonry.wrapS=masonry.wrapT=T.RepeatWrapping
   const wall=new T.MeshStandardMaterial({map:masonry,vertexColors:true,roughness:.927,bumpMap:masonry,bumpScale:.012})
   const glass=new T.MeshStandardMaterial({color:0x607e8a,roughness:.23,metalness:.31,transparent:true,opacity:.22,depthWrite:false})
   glass.userData.noShadow=true
   const lamp=new T.MeshBasicMaterial({color:new T.Color(2,1.76,1.31)})
   const cloth=map.clone();cloth.side=T.DoubleSide
   const p={map,wall,cells,glass,lamp,cloth}
   cache.set(key,p);return p
 }
 function build(k,b,lod=0){
   const {T,box,rod,plane,group}=k,near=lod===0,far=lod===2,R=k.rng(18139)
   const mat=far?{}:palette(k),face=new T.PlaneGeometry(1,1)
   const pose=new T.Matrix4(),v3=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),eul=new T.Euler()
   const real=(u,v)=>{const p=CityGeo.rotate(u+55,v,b.ry);return [p[0]+b.x,p[1]+b.z]}
   const top=(u,v)=>k.height?.(...real(u,v))??55
   const homes=[]
   function label(id,x,y,z,w,h,ry=0,rx=0,rz=0){
     let [u,v,U,V]=mat.cells[id]
     face.attributes.uv.array.set([u,V,U,V,u,v,U,v])
     pose.compose(v3.set(x,y,z),q.setFromEuler(eul.set(rx,ry,rz,'YXZ')),scale.set(w,h,1))
     k.add(face,mat.map,pose)
   }
   function solid(i){
     const [h,paint,cornice]=specs[i]
     const poly=b.members[bins[i]]?.map(([x,z])=>{const p=CityGeo.rotate(x-b.x,z-b.z,-b.ry);return [p[0]-55,p[1]]})
     if(!poly||poly.length<3)throw Error('Missing 181st St footprint '+bins[i])
     const [x,z,X,Z]=CityGeo.bbox(poly)
     const u=(X+x)/2,v=(Z+z)/2,y=top(u,v)+h
     const low=i===5?ground+3.16:min(...poly.map(a=>top(...a)))-.79
     homes.push({y,u,v,poly,x,z,X,Z})
     const geom=new T.BufferGeometry(),p=[],uv=[],indices=[],colors=[],tint=new T.Color(paint)
     const winding=T.ShapeUtils.isClockWise(poly.map(q=>new T.Vector2(...q)))
     // Outward face in XZ is on the left of a clockwise polygon.
     if(!winding)poly.reverse()
     for(let j=0;j<poly.length;j++){
        const [a,d]=poly[j],[A,D]=poly[(j+1)%poly.length],len=hypot(A-a,D-d)
        if(len<.005)continue
        const n=p.length/3,m=i===0||i===3||i===6?6.8:3.51
        p.push(a,low,d,A,low,D,A,y,D,a,y,d)
        indices.push(n,n+1,n+2,n,n+2,n+3)
        uv.push(0,0,len/m,0,len/m,(y-low)/m,0,(y-low)/m)
        for(const v of [.75,.75,1.24,1.24])colors.push(tint.r*v,tint.g*v,tint.b*v)
        if(!far&&len>1.2){
           const yaw=atan2(d-D,A-a)
           box((a+A)*.5,y-.028,(d+D)*.5,len,.27,.286,cornice,yaw)
           if(near&&len>4)box((a+A)*.5,y-.247,(d+D)*.5,len,.135,.193,shade,yaw)
        }
     }
     const pos=(g,a,num)=>g.setAttribute(a,new T.Float32BufferAttribute(num,a==='uv'?2:3))
     pos(geom,'position',p);pos(geom,'uv',uv);pos(geom,'color',colors)
     geom.setIndex(indices);geom.computeVertexNormals()
     k.add(geom,far?paint:mat.wall)
     const roof=new T.ShapeGeometry(new T.Shape(poly.map(a=>new T.Vector2(a[0],-a[1]))))
     roof.rotateX(-half);roof.translate(0,y-.16,0)
     k.add(roof,i%2?0x6d6b64:0x99968b)
     if(far)return
     const rx=i===11?-154:u,rz=i===11?19:v
     box(rx,y+.68,rz,3.02,1.78,3.96,shade)
     box(rx,y+1.65,rz,3.33,.21,4.17,tin)
     if(!near)return
     for(let j=0;j<(X-x>22?6:3);j++){
        const a=x+3+R()*(X-x-6),d=z+3+R()*(Z-z-6)
        if(!CityGeo.contains(poly,a,d))continue
        box(a,y+.29,d,1.4,1.08,2.19,0xa39f93)
        box(a,y+.91,d,1.49,.182,2.27,steel)
        for(const s of sides)rod(a,y+.98,d+s*.48,a,y+1.06,d+s*.48,.398,tin,7)
        box(a,y+.33,d+1.099,1.214,.56,.03,tin)
     }
   }

   function flag(x,y,z,size=1){
     const p=[],uv=[],idx=[],n=12
     for(let j=0;j<=n;j++){
        const t=j/n,a=.097*sin(t*9)*t,f=.181*sin(t*11)*t
        p.push(a,.21*t,t,a,.21*t-.686+f*.18,t)
        uv.push(mat.cells.flag[0]+t*(mat.cells.flag[2]-mat.cells.flag[0]),mat.cells.flag[3],
                mat.cells.flag[0]+t*(mat.cells.flag[2]-mat.cells.flag[0]),mat.cells.flag[1])
        if(j<n)idx.push(2*j,2*j+1,2*j+2,2*j+1,2*j+3,2*j+2)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
     g.scale(size,size,size);g.translate(x,y,z)
     rod(x,y,z-.04,x,y+.228*size,z+1.09*size,.028,steel,5)
     k.add(g,mat.cloth)
   }
   function fire(x,y,f,n){
      group(x,y,.12,0,()=>{
         for(let j=0;j<n;j++){
            const a=j*f
            box(0,a,.53,4.25,.125,1.15,iron)
            box(0,a+1.01,1.07,4.27,.05,.047,iron)
            for(let t=0;t<18;t++)box(-2.066+t*.243,a+.511,1.07,.028,1,.029,iron)
            for(const s of sides){
               box(s*2.083,a+1.011,.56,.05,.06,1.09,iron)
               box(s*1.75,a-.38,.388,.064,1.17,.06,iron,0,.806)
            }
            if(j===n-1)break
            const d=j%2?1:-1
            for(let n=0;n<10;n++)box(d*(n-4.5)*.264,a+f*(n+.5)/10,.684,.292,.046,.58,iron)
            for(const t of [0,.957])rod(-d*1.32,a+t,.98,d*1.32,a+t+f,.98,.028,iron,4)
         }
      })
   }
   function upper(i,w,h,count,n,start,style){
      const f=(h-start-.527)/count,bw=w/n,res=style==='home',stone=style==='bank'
      const ww=bw*(res?.569:stone?.618:.778),wh=min(f*.67,res?1.994:2.67)
      if(near){
         box(0,h-.361,.163,w+.058,.292,.47,stone?pale:beige)
         if(res||stone)for(let j=0;j<2*n;j++)box(-w/2+(j+.5)*bw/2,h-.658,.22,.244,.323,.35,beige)
      }
      for(let j=0;j<count;j++){
         const a=start+(j+.487)*f
         if(near&&(!res||j===0))box(0,a-wh*.5-.221,.09,w,.123,.234,stone?beige:shade)
         for(let t=0;t<n;t++){
            const u=-w/2+(t+.5)*bw
            let id=(i*19+t*33+j*103)%8
            if(!res)id=(t*7+j*2+i)%9===0?1:5+(t+j*2)%3
            label('w'+id,u,a,.058,ww,wh)
            if(!near)continue
            if(stone||res){
               box(u,a+wh*.5+.071,.11,ww+.36,.198,.227,stone?pale:beige)
               box(u,a-wh*.5-.062,.145,ww+.301,.156,.335,beige)
               if(stone)for(const s of sides)box(u+s*(ww+.134)/2,a,.082,.117,wh,.184,pale)
               if(res&&id===2){
                  box(u,a-wh*.5+.22,.189,ww*.796,.423,.45,0x9e9c90)
                  box(u,a-wh*.5+.22,.429,ww*.673,.268,.046,tin)
               }
            }else{
               box(u,a-wh*.5-.067,.117,ww+.132,.13,.238,steel)
               for(const t of [-1,0,1])box(u+t*ww*.5,a,.082,.068,wh,.103,tin)
            }
         }
      }
      if(near&&res&&n>4)fire(-w*.132,start+.47,f,count)
   }
   function blade(x,y,z,id,len=2.48){
      box(x,y,z+.588,.193,len,1.116,iron)
      for(const s of sides){
         label(id,x+s*.107,y,z+.588,len-.08,.998,s*half,0,half)
         box(x,y+s*len*.326,z+.154,.113,.096,.58,steel)
      }
   }
   function awning(x,w,id){
      const bg=shops[id][2]
      group(x,0,.288,0,()=>{
         box(0,3.089,.5,w,.095,1.28,bg,0,.371)
         box(0,2.693,1.10,w,.373,.091,bg)
         if([19,25,26,33].includes(id))for(let j=.21;j<w-.2;j+=.42){
           box(j-w*.5,3.146,.52,.185,.034,1.195,cream,0,.371)
           box(j-w*.5,2.702,1.152,.185,.342,.015,cream)
         }
         for(const s of sides)rod(s*(w/2-.086),2.53,.02,s*(w/2-.086),2.9,1.058,.022,iron,5)
      })
   }
   function shop(id,w,open){
      const [,,bg,,family]=shops[id],fr=family==='mta'?iron:family==='care'?steel:family==='big'?steel:family==='eat'?bronze:black
      const head=family==='mta'?2.88:2.83
      const signH=min(1.21,.75+.035*w)
      const feature=[0,1,3,6,7,9,26].includes(id),lift=id===0&&!open ? .218 : 0
      box(0,head+.57,.179,w,1.266,.371,bg)
      const span=feature?min(w*.844,6.26):min(w*.929,6.46)
      if(!open)label(id,0,head+.61,.375,span,signH)
      const entry=max(1.136,min(w*.361,id===6?2.6:2.056))
      if(!near){
         label(family,0,1.445,.089,w,2.85);return
      }
      box(0,3.98,.184,w,.091,.495,tin)
      box(0,2.827,.238,w,.126,.558,iron)
      box(0,lift-.206,.181,w,.53,.364,shade)
      if(lift){
         box(0,.038,.765,w*.86,.169,1.59,shade)
         box(0,.153,.537,w*.86,.126,1.043,beige)
         for(const s of sides){
            const x=s*(entry*.5+.32)
            for(const a of [.43,1.35])rod(x,.103,a,x,1.065,a,.033,steel,6)
            rod(x,1.145,.27,x,.997,1.465,.048,steel,7)
         }
      }
      for(const s of sides){
         const wing=(w-entry)*.5,x=s*(w+entry)*.25
         if(wing<.28)continue
         const count=max(1,round(wing/3.86)),segment=wing/count
         for(let j=0;j<count;j++){
            let a=x+(j-(count-1)*.5)*segment
            label(family,a,1.503+lift*.5,.082,segment,2.566-lift)
            plane(a,1.511+lift*.5,.263,segment,2.573-lift,mat.glass)
            if(segment>2.41)box(a,1.536+lift*.5,.283,.051,2.553-lift,.067,fr)
            if(j)box(a-segment*.5,1.487,.272,.092,2.59,.114,fr)
         }
         box(x,.18+lift,.161,wing,.267,.323,fr)
         box(x,2.241,.271,wing,.061,.116,fr)
         box(x,.394+lift,.274,wing,.074,.135,steel)
         if(wing>1.19){
            const t=family==='eat'?(s>0?5:7):family==='care'?1:family==='deli'?(s>0?3:4):id%3
            label('p'+t,x+.181*s,1.27+lift,.311,.536,.732)
         }
         for(let a of [entry/2,w/2-.081])box(a*s,1.395,.213,.141,2.825,.36,fr)
         const xdoor=s*entry*.25,door=entry*.5
         label(family,xdoor,1.18+lift*.5,.059,door,2.294-lift)
         box(xdoor,.179+lift,.151,door,.168,.104,fr)
         box(xdoor,1.011+lift,.152,door,.092,.085,fr)
         box(xdoor,2.271,.129,door,.088,.114,fr)
         box(s*.025,1.207+lift*.5,.146,.047,2.281-lift,.164,fr)
         box(s*.122,1.061+lift,.274,.038,.612,.041,steel)
      }
      box(0,2.535,.138,entry,.421,.186,black)
      label(id,0,2.531,.247,min(entry-.091,1.56),.294)
      if(!open&&[11,13,19,20,21,22,25,29,33].includes(id)&&w>3.6)awning(0,w-.172,id)
      if(!open&&[20,22,25,33].includes(id))flag(-.332*w,4.076,.281)
      if([4,16,27].includes(id))blade(w/2-.495,5.84,.144,id,id===4?3.61:2.641)
   }
   // Each successive frontage is measured along its lot boundary. Entries are
   // kept level independently, so adjoining bays can step down a sloping street.
   function facade(i,x,z,X,Z,tenants,count=0,n=0,style='',start=4.31){
      const h=homes[i],w=hypot(X-x,Z-z),a=atan2(z-Z,X-x)
      const y=top(.5*(x+X),.5*(z+Z)),H=h.y-y
      group((x+X)/2,y,(z+Z)/2,a,()=>{
         let u=-w/2
         for(const t of tenants){
            const [id,width]=Array.isArray(t)?t:[t,w/tenants.length],c=u+width*.5
            const level=top((x+X)*.5+c*cos(a),(z+Z)*.5-c*sin(a))-y
            const open=near&&(i===0&&X-x>10||i===15&&id===21||i===17&&X-x>10&&id===25||i===18&&id===18)&&k.portals?.byBin(bins[i])
            group(c,level,.066,0,()=>shop(id,width-.044,open));u+=width
         }
         if(count)upper(i,w,H,count,n,start,style)
         if(!near)return
         box(0,start-.247,.142,w+.05,.183,.338,specs[i][2])
         if(style==='shell'){
            const m=max(2,round(w/4.6))
            for(let j=0;j<=m;j++)box(-w/2+j*w/m,(H+4.084)/2,.159,.17,H-4.041,.237,specs[i][2])
            box(0,H-.574,.147,w,.133,.256,shade)
         }
         if(i===3&&w>34){label(5,-10.19,10.42,.33,7.14,1.22);label(37,5.16,10.42,.33,9,1.33)}
         if(i===4){
           const d=w>50?24:11
           for(const x1 of (w>50?[d,-d]:[d])){
              box(x1,H-2.344,.237,3.764,3.764,.37,cream)
              label('target',x1,H-2.344,.442,3.708,3.708)
           }
         }
         if(i===0){
            for(const s of sides){
               const x=s*(w/2-.369)
               box(x,2.01,.245,.63,4.306,.423,pale)
               for(let j=0;j<18;j++)box(x,4.56+.684*j,.217,.68,.619,.31,j%2?0xd8cebe:0xd7c9ae)
               box(x,H-.559,.369,.77,.634,.288,beige)
               for(const a of [4.268,8.296,16.19])box(x,a,.302,.861,.238,.38,cream)
            }
            box(0,8.26,.179,w,.16,.32,beige)
            for(let j=1;j<n;j++){
               const x=(j/n-.5)*w
               box(x,10.18,.082,.211,11.59,.154,beige)
               for(const a of [4.49,16.02])box(x,a,.134,.372,.199,.24,pale)
               for(let l=0;l<3;l++)box(x,7.259+l*4.173,.247,.162,.162,.091,cream,0,0,PI/4)
            }
         }
         if(i===3){
            for(let j=0;j<n;j++){
               const x=((j+.5)/n-.5)*w
               box(x,H-1.083,.139,w/n-.295,.111,.194,shade)
               if(j%3===0){
                  box(x,H-4.93,.278,1.091,.581,.482,steel)
                  for(let a=0;a<5;a++)box(x,H-5.12+a*.082,.531,.878,.048,.063,tin)
               }
            }
         }
      })
   }

   // Stacked wooden crates with fruit. Tangent to the storefront, leaving the
   // central sidewalk unobstructed. Single-colour fruit use a small shared hull.
   function fruit(x,z,n,inside=false){
     const ball=new T.IcosahedronGeometry(1,0)
     group(x,0,z,0,()=>{
       box(0,.462,0,n*.711,.867,.632,0x514035)
       for(const t of [-1,1])box(0,.281+t*.109,.328,n*.704,.163,.041,0x886344)
       for(let i=0;i<n;i++){
          const a=(i-(n-1)*.5)*.711
          const id=i%4
          box(a,.961,0,.678,.213,.668,0x956a44)
          box(a,1.065,0,.612,.04,.603,0x443930)
          for(let j=0;j<5;j++)for(let t=0;t<4;t++){
             const u=a+(j-2)*.112,v=(t-1.5)*.138,w=.062+.014*R()
             const col=[[0xf2cf45,0xaca83e],[0xed951e,0xeeac36],[0x375f26,0x628037],[0xb34624,0xc77919]][id][R()<.5?0:1]
             pose.compose(v3.set(u,1.127+.044*R(),v),q.setFromEuler(eul.set(0,R()*.591,R()*.587)),scale.set(id===0?.044:w,id===2?.097:w,id===0?.113:w))
             k.add(ball,col,pose)
          }
          label(38+id,a,.911,.352,.439,.234)
       }
       if(!inside){
          for(const s of sides)box(s*(n*.35-.052),1.52,-.252,.043,2.614,.043,steel)
          box(0,2.471,-.269,n*.741,.062,.52,cream,0,.241)
       }
     })
   }
   function market(){
      const H=homes[5].y-ground
      group(A,ground,B,-half,()=>{
         box(0,-.184,-D/2,9.76,.334,D+.126,0xb19b77)
         box(0,3.191,-D/2,9.8,.21,D,0xbcb4a1)
         box(0,1.224,-D,9.84,4.114,.21,tile)
         for(const s of sides)box(s*halfW,1.171,-D/2,.224,4.201,D,tile)
         if(!near){
            label('deli',0,1.482,.028,9.789,3.05)
            label(26,0,3.457,.055,8.19,1.221);return
         }
         // Soft local occlusion on the shop floor. The outdoor sun cannot
         // reach the back of this deep bay, even at the height of summer.
         const tiles=new T.PlaneGeometry(9.52,D,38,36)
         tiles.rotateX(-half);tiles.translate(0,.002,-D/2)
         const rgb=[],vtx=tiles.attributes.position
         for(let j=0;j<vtx.count;j++){
            const u=vtx.getX(j),v=-vtx.getZ(j)
            const aisle=hypot(max(0,abs(u)-.34),max(0,abs(v-4.87)-1.688))
            const counter=hypot(max(0,abs(u-3.15)-.541),max(0,abs(v-2.77)-1.69))
            const edge=max(0,min(4.18-abs(u),8.23-v,aisle,counter))
            const light=(.59+.41*Math.exp(-v*.54))*(1-.79*Math.exp(-edge*4.56))*(.91+.09*sin(j*.51))
            rgb.push(.702*light,.623*light,.519*light)
         }
         tiles.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
         if(!mat.floor){
            const terrazzo=k.tex(512,512,c=>{
               c.fillStyle='#aaa392';c.fillRect(0,0,512,512)
               for(let i=0;i<4;i++)for(let j=0;j<4;j++){
                  c.fillStyle=['#fffdf7','#f9f8f3','#fcfaf6','#f8f6f2'][(i+3*j)%4]
                  c.fillRect(i*128+1,j*128+1,126,126)
               }
               for(let j=0;j<2900;j++){
                  c.fillStyle=j%2?'#97827060':'#73737345'
                  c.fillRect(R()*512,R()*512,R()*2.6,R()*2.6)
               }
            })
            terrazzo.wrapS=terrazzo.wrapT=T.RepeatWrapping
            terrazzo.repeat.set(3.75,3.5)
            mat.floor=new T.MeshStandardMaterial({map:terrazzo,vertexColors:true,roughness:.55})
         }
         k.add(tiles,mat.floor)
         for(let i=0;i<4;i++)for(let j=0;j<3;j++){
            let a=-3.59+i*2.38,v=-1.77-j*2.88
            box(a,3.044,v,.44,.117,1.66,steel)
            plane(a,2.98,v,.39,1.611,mat.lamp,0,half)
         }
         // Coolers behind glass and a tiled counter with display case.
         for(let j=0;j<7;j++){
            const a=(j-3)*1.29
            box(a,1.254,-8.521,1.261,2.583,.661,0x393c38)
            for(let f=0;f<4;f++)label('s'+(f+j)%7,a,.512+.489*f,-8.182,1.203,.513)
            plane(a,1.272,-8.135,1.17,2.04,mat.glass)
            box(a-.469,1.206,-8.043,.051,.829,.063,steel)
            label('cool'+j,a,2.355,-8.132,1.216,.21)
         }
         for(const s of sides){
            for(let j=0;j<4;j++){
               const a=-1.928-j*1.632
               box(s*4.459,1.128,a,.671,2.279,1.619,0x403327)
               for(let f=0;f<4;f++){
                  label('s'+(j+f)%7,s*4.091,.491+.492*f,a,1.584,.485,-s*half)
                  box(s*4.144,.241+.486*f,a,.286,.053,1.62,0x908370)
               }
            }
            if(s===1)box(0,.739,-4.87,.765,1.492,3.431,0x59412b)
            for(let j=0;j<2;j++)for(let f=0;f<3;f++){
               label('s'+(f+2*j),s*.408,.334+.413*f,-4.06-j*1.668,1.672,.393,s*half)
               box(s*.33,.115+.424*f,-4.87,.272,.048,3.46,cream)
            }
            label('p'+(s===1?4:7),0,.766,-4.87+s*1.759,.616,.936,s===1?0:PI)
         }
         // Packaged goods at eye level, with separate rims and labels.
         for(let j=0;j<17;j++)for(const s of sides){
            const a=s*.178,v=-3.36-j*.181,h=.176+.056*(j%3)
            box(a,1.51+h/2,v,.199,h,.149,[red,green,navy,0xb78a53][floor(j/4)%4])
            box(a,1.51+h,v,.207,.033,.16,0x9d967d)
            box(a,1.593,v,.202,.066,.152,cream)
            label('s'+floor(j/3),s*.285,1.519+h*.5,v,.129,h*.812,s*half)
         }
         for(let j=0;j<6;j++)for(let t=0;t<2;t++){
            const v=-2.7-j*.251
            box(2.846,1.254+t*.241,v,.219,.166,.193,[0xb99342,cream,0xb85123][j%3])
            box(2.846,1.344+t*.241,v,.214,.024,.193,0xe8d4a4)
         }
         box(3.15,.536,-2.774,1.042,1.071,3.399,0x804529)
         box(3.151,1.104,-2.774,1.111,.078,3.49,cream)
         box(3.115,1.414,-3.362,.885,.558,1.832,mat.glass)
         for(let j=0;j<3;j++)box(3.117,1.138+.246*j,-3.362,.9,.025,1.873,steel)
         box(3.07,1.249,-1.674,.473,.237,.679,black)
         box(3.056,1.487,-1.67,.066,.365,.47,iron,0,0,.161)
         label('p7',3.108,.64,-1.061,.51,.698)
         label('flag',0,2.291,-5.602,1.615,1.076)
         for(const s of sides){
            rod(s*.734,2.8,-5.601,s*.734,3.061,-5.601,.013,steel,4)
            const a=s*3.111
            box(a,.211,0,3.49,.418,.274,green)
            plane(a,1.523,.037,3.496,2.355,mat.glass)
            box(a,1.349,.058,.075,2.649,.16,steel)
            for(let x of [1.383,4.777])box(s*x,1.371,.064,.143,2.817,.245,green)
            label('p'+(s<0?2:4),s*3.529,1.772,.074,.616,.902)
            fruit(a,.491,4)
         }
         box(0,3.457,.156,9.902,1.559,.482,green)
         label(26,0,3.614,.418,7.33,1.132)
         awning(0,9.921,26)
         flag(3.96,4.176,.435,1.354)
         blade(-4.604,3.806,.246,26,1.957)
         box(0,H-.43,.14,9.815,.217,.313,beige)
      })
   }
   group(b.x,0,b.z,b.ry,()=>group(55,0,0,0,()=>{
      bins.forEach((_,i)=>solid(i))
      if(!far){
         // Continue the grocery's load-bearing block around the open bay.
         box(-90.02,ground+1.165,27.55,12.52,4.14,30.12,iron)
         box(-101.21,ground+1.165,18.284,10.38,4.14,11.55,iron)
         box(-101.21,ground+1.165,38.255,10.38,4.14,8.61,iron)
      }
      if(far)return
      // North side looking uptown. Wadsworth to St Nicholas, then toward Audubon.
      facade(3,-106.12,-11.51,-68.56,-11.84,[[3,13.57],[4,12.22],[35,4.11],[27,7.66]],3,9)
      facade(2,-68.56,-11.82,-53.04,-11.95,[2],2,4,'bank',5.26)
      facade(1,-53.04,-11.95,-30.52,-12.36,[1],1,5)
      facade(0,-30.51,-12.10,-14.57,-12.23,[0],3,5,'bank')
      facade(6,15.47,-11.89,32.15,-11.90,[13,14,29],0,0,'shell')
      facade(7,32.15,-11.90,68.74,-11.92,[30,16,15,17],0,0,'shell')
      // South side. Long stepped retail block at 600–614.
      facade(4,-15.27,12.4,-83.70,12.4,[[8,8.14],[6,12.84],[7,13.65],[21,6.27],[23,12.43],[28,6.91],[31,8.19]],1,14,'',4.46)
      facade(5,-83.70,12.4,-106.57,12.41,[[10,6.75],[9,16.12]],0,0,'shell')
      facade(9,43.55,12.36,22.99,12.27,[23,24,20],1,5)
      facade(8,22.99,12.27,15.70,12.24,[18],1,2)
      // East- and west-facing storefronts on Juan Pablo Duarte Boulevard.
      facade(0,-14.57,-12.23,-14.78,-39.41,[0,31,28],3,8,'bank')
      facade(13,-14.81,-42.28,-14.98,-64.12,[24,23],0,0,'shell')
      facade(4,-15.28,48.86,-15.27,12.4,[19,22,21,25,8],1,9)
      facade(17,-15.29,79.81,-15.28,48.86,[31,35,24,20],5,11,'home')
      // 601 W 180th faces the side street. The shop is 12.87 m along
      // its 27.20 m survey edge rather than at the St Nicholas corner.
      facade(17,-42.49,79.818,-15.29,79.814,[[35,8.41],[25,8.92],[21,9.87]],5,10,'home')
      facade(6,15.47,-42.69,15.47,-11.89,[12,11,32,29,13],0,0,'shell')
      facade(14,15.47,-48.74,15.47,-42.69,[19],3,2,'home')
      facade(15,15.46,-63.86,15.47,-48.74,[20,21],4,6,'home')
      facade(8,15.70,12.24,15.55,42.96,[18,19,24,33,20],1,7)
      facade(9,15.55,42.96,15.53,48.93,[22],1,2)
      // Follow the projecting wall of 1406, not the recessed party wall.
      facade(18,14.377,48.926,14.227,80.285,[[18,10.41],[35,6.19],[19,7.18],[22,7.58]],5,11,'home')
      if(near)group(14.343,top(14.343,58.82),58.82,-half,()=>blade(0,4.637,.207,18,2.195))
      // Wadsworth. A grocery occupies a recessed bay on the east sidewalk.
      facade(3,-106.33,-40.49,-106.12,-11.51,[22,5,3],3,8)
      facade(5,A,12.41,A,24.13,[9,34],0,0,'shell')
      facade(5,A,33.87,A,42.70,[20],0,0,'shell')
      facade(16,-106.57,42.71,-106.58,54.36,[35,19],4,4,'home')
      market()
      // West side of Wadsworth, including the setbacks of the 1920 apartment house.
      facade(10,-152.99,-11.81,-131.36,-11.45,[21,23,24],6,8,'home')
      for(const [x,z,X,Z] of [[-131.36,-11.45,-131.19,-21.45],[-131.11,-25.9,-130.95,-35.71],
         [-130.88,-39.84,-130.71,-49.58],[-130.64,-53.72,-130.46,-64.22]]){
         facade(10,x,z,X,Z,[z>-23?24:35],6,4,'home')
      }
      facade(11,-133.02,12.3,-174.82,12.19,[23,24,35,18],1,12)
      facade(11,-130.92,25.89,-130.9,14.08,[19,23],1,3)
      facade(12,-130.71,40.91,-130.75,27.82,[21,19],1,4)
      if(near){
         group(-15.27,top(-15.27,25.63),25.63,half,()=>fruit(0,.799,4))
         group(15.629,top(15.629,21.98),21.98,-half,()=>fruit(0,.799,4))
         group(-49.88,top(-49.88,12.4),12.4,PI,()=>fruit(0,.781,4))
      }
   }))
   face.dispose()
 }
 window.Landmarks ||= {}
 window.Landmarks.heights181={bins,ignoreBins:['1063909'],lon:-73.93430205195664,lat:40.849570002195094,north:29,
    absoluteY:true,w:250,depth:160,h:82,init,block,walk,build}
})()
