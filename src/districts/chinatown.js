'use strict'
// Pell Street and the crook of Doyers. Street-level geometry is attached to arcs
// of the original building ring (NYC BIN, roof in metres, storeys, brick, fronts).
;(()=>{
const oldRed=0x904433, pearl=0xceae87, soot=0x342e2a, iron=0x282c29, jade=0x31604d,
      terra=0x914035, ivory=0xd1c3a6, ochre=0xba8863, stone=0xb8a797
// Each front runs from vertex A to B, followed by window count, shop keys from
// left to right as seen on the street, and optional fire escape finish.
const row=[
 [1001785,17.14,5,pearl,[2,4,3,'36'],[4,5,7,'40 40a',jade]],
 [1001784,12.73,3,0x89654a,[2,3,3,'34']],
 [1001783,15.15,4,0xb8ac9a,[1,2,7,'30 32',iron]],
 [1001782,13.83,4,0xb5a796,[1,3,7,'28 26',iron]],
 [1001781,12.48,3,0xa06952,[2,3,3,'24']],
 [1001780,20.24,6,oldRed,[2,3,8,'22 20',iron]],
 [1001779,17.29,5,0x9b5141,[1,2,3,'18',iron]],
 [1001778,18.17,4,0xcc996c,[3,4,3,'16',0x4d8569]],
 [1001777,16.60,5,0x905139,[5,7,7,'14 12',iron]],
 [1001776,17.21,5,0xb28165,[1,3,4,'10',jade]],
 [1001818,21.02,6,0xa44d39,[11,12,3,'37',jade],[12,15,5,'35m 33m',jade]],
 [1079240,18.29,5,0x975844,[0,1,4,'39',iron]],
 [1001695,19.56,6,0xc2a788,[2,4,4,'38',iron],[4,6,7,'33 35',iron]],
 [1083326,21.06,6,0xc4a987,[4,5,3,'34m']],
 [1001696,14.34,4,oldRed,[7,0,5,'29 31',terra]],
 [1001697,17.97,5,0xa95540,[6,0,4,'25',0x712f25]],
 [1001698,14.23,5,0xad5733,[8,0,3,'23']],
 [1001699,14.78,5,0x894432,[6,0,3,'21']],
 [1077442,14.90,5,0xa33e32,[3,5,3,'19'],[5,0,4,'19d wall',jade]],
 [1077441,15.83,5,0x9e4135,[0,2,2,'19b']],
 [1001713,17.16,5,0xd2b48b,[4,7,4,'ting 18b 18a',iron],[7,0,3,'tingP']],
 [1001714,15.54,5,0xad7755,[4,0,4,'15',jade]],
 [1082460,16.73,5,oldRed,[3,0,4,'11',iron]],
 [1001715,12.64,4,0x9c563e,[8,0,4,'9',iron]],
 [1001716,15.95,4,0xd1b598,[2,3,13,'3 5 7',jade],[3,0,3,'bow']],
 [1001700,10.56,3,0xc4775c,[3,4,4,'17d'],[4,5,3,'15d']],
 [1001701,8.48,2,0xc39b72,[0,2,5,'nom']],
 [1001702,16.35,4,0xbda17d,[7,0,3,'9d',0x19212d]],
 [1088322,18.59,5,0xb36a4a,[16,0,5,'5d 7d',iron]],
 [1001703,16.76,5,0xa36050,[3,4,5,'3d',iron]],
 [1001725,12.57,4,0xb96241,[5,0,5,'1d']],
 [1001712,8.59,2,0xcdb691,[5,6,2,'16d 16a']],
 [1001711,7.35,2,0xd1b384,[6,7,6,'10d 14d']],
 [1001710,4.28,1,0xc6b392,[7,9,0,'usps'],[11,12,0,'postal']]
]
// Paint schedule of individual shopfronts. Store names mix eras, see research notes.
const paint={
 r:['#99241d','#ffdd83'],b:['#17394e','#f8eacc'],w:['#e1d9c7','#8b2524'],
 y:['#e8ad38','#352516'],k:['#202321','#eee4cb'],g:['#144035','#ffd675'],
 m:['#752033','#fff2d8'],o:['#c84522','#fff4c7'],v:['#e4dece','#174833']
}
const shops={
 '36':['劉氏國際','LIU’S INTERNATIONAL','w'],
 '40':['華埠眼鏡','CHINATOWN OPTICAL','b','華埠眼鏡'],
 '40a':['眼鏡中心','OPTICAL','w'],
 '34':['海鮮酒家','MRS. FISH','r','海鮮酒家'],
 '32':['妍髮集','ROSE SPA','w','妍髮集'],
 '30':['港式茶餐廳','HONG KONG CAFE','b'],
 '28':['喜運來大酒樓','HOUSE OF JOY','r','喜運來'],
 '26':['美心咖啡茶餐廳','Mee Sum Cafe','v','美心咖啡'],
 '24':['佛有緣素食館','VEGETARIAN DIM SUM HOUSE','g','佛有緣'],
 '22':['髮型設計','RAIL COLOR STUDIO','w','髮型設計'],
 '20':['美髮美容中心','Amy’s Hair Design','w'],
 '18':['三和理髮店','SUN WAH BARBER SHOP','k','三和理髮'],
 '16':['海鮮酒家','PEARL SEAFOOD RESTAURANT','b','海鮮酒家'],
 '14':['美容纖體','LEE LEE BEAUTY','m'],
 '12':['','12 PELL','k'],
 '10':['十號飯店','TEN PELL RESTAURANT','r','十號飯店'],
 '37':['五豐健康','Golden Health','g'],
 '35m':['美的','MEI DICK','w'],
 '33m':['寧陽會館','HOY SUN NING YUNG','r','寧陽會館'],
 '39':['中洲城','CHUNG CHOU CITY','o'],
 '38':['東方之珠','PEARL OF THE ORIENT','k','東方之珠'],
 '34m':['禮品中心','GIFTS  •  SOUVENIRS','w'],
 '35':['花店','CHINATOWN FLOWERS','m'],
 '33':['美美','MAY MAY','r'],
 '31':['李氏保險','LEE INSURANCE','w'],
 '29':['家鄉味','HOMETOWN TASTE','o','家鄉味'],
 '25':['錦 江 飯 店','Joe’s Ginger','y','錦江飯店'],
 '23':['餐廳','KOBMA RESTAURANT','b'],
 '21':['中華第一浸信教會','THE FIRST CHINESE BAPTIST CHURCH','k'],
 '19':['嘉 麗 髮 型 屋','KELLY  SALON','w'],
 '19d':['嘉 麗 髮 型 屋','KELLY  SALON','w'],
 '19b':['美容美髮','BEAUTY SALON','m'],
 'ting':['','TING’S  GIFT  SHOP','r'],
 'tingP':['','18   DOYERS  STREET','r'],
 '18a':['香港理髮店','HONG KONG BARBER SHOP','w'],
 '18b':['印尼餐廳','SANUR  RESTAURANT','g'],
 '15':['協勝公會','HIP SING ASSOCIATION','g','協勝公會'],
 '11':['快可立','QUICKLY','o','快可立'],
 '9':['鹿鳴春','JOE’S  SHANGHAI','k','鹿鳴春'],
 '7':['手拉麵','HAND PULLED NOODLES','r'],
 '5':['髮型設計','HAIR STUDIO','w'],
 '3':['旅遊公司','TRAVEL SERVICES','b'],
 'bow':['','BOWERY','k'],
 '17d':['職業介紹所','TINA EMPLOYMENT AGENCY','g'],
 '15d':['新中華職業','New China Employment','y'],
 nom:['司公餅製華南室茶華南','Nom Wah Tea Parlor','r'],
 '9d':['','C H E M I S T','k'],
 '5d':['時裝','COCO FASHION','w'],
 '7d':['越南餐館','VIETNAM RESTAURANT','g'],
 '3d':['台灣排骨大王','EXCELLENT PORK CHOP HOUSE','r','台灣排骨'],
 '1d':['味道手拉麵','TASTY HAND-PULLED NOODLES','y'],
 '16d':['美容中心','TOY APPLE BEAUTY','m'],
 '16a':['理髮店','BARBER SHOP','b'],
 '10d':['協記美容','HIP KEE BEAUTY','g'],
 '14d':['越南餐館','DOYERS VIETNAM','r'],
 usps:['','UNITED STATES POST OFFICE','b'],
 postal:['','CHINATOWN   •   10013','b'],
 hip:['會 公 勝 協','','g'],
 salon:['莎 玲　美容纖體中心','BEAUTY  SALON    •    11  DOYERS  ST','m'],
 chapel:['紀念堂','','v','紀念堂'],
 glow:['室茶華南','','r'],
 open:['','OPEN','r'],
 pell:['披露街','PELL  ST','g'],doy:['宰也街','DOYERS  ST','g']
}

// Shared by Pell, Doyers, Mott and Bayard. A single write-only page of
// small format signs, woven shades, menus and enamel door numbers.
function stationer(k){
 const T=k.T,r=k.rng(14719),pages={}
 const page=k.tex(1024,1024,(c,W,H)=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const type=(s,x,y,size,w,col,font='Arial',weight='bold')=>{
     c.font=weight+' '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
   }
   const tile=(id,x,y,w,h,fn)=>{
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     pages[id]=[x+2,y+2,w-4,h-4];fn();c.restore()
   }
   rect(0,0,W,H,'#2a2623')
   for(let n=1;n<=96;n++)tile(n,(n-1)%16*64,((n-1)>>4)*42,64,42,()=>{
      rect(4,3,56,36,'#c8b797');rect(5,4,54,34,'#151c22')
      type(n,32,22,32,52,'#f8e6cb','Georgia')
   })
   const menus=[
     ['DIM SUM','Shrimp dumplings','Pork siu mai','Rice rolls','Turnip cakes','Sesame balls'],
     ['BARBECUE','Roast duck','Soy sauce chicken','Roast pork','Spare ribs','Congee'],
     ['TEA HOUSE','Oolong','Jasmine','Pu-erh','Green tea','Black tea'],
     ['BAKERY','Egg tarts','Pineapple buns','Steamed buns','Mooncakes','Almond cookies'],
     ['HAIR SALON','Cut & style','Blow dry','Highlights','Color','Walk-ins welcome'],
     ['NOODLES','Wonton soup','Rice noodles','Dumplings','Chow fun','Fried rice'],
     ['TEA PARLOR','Dim sum','Steamed buns','Rice rolls','House tea','Mooncakes'],
     ['MOTT STREET','New York','Chinatown','Souvenirs','Gifts','Postcards']
   ]
   for(let [i,[title,...lines]] of menus.entries())tile('m'+i,(i%4)*256,256+(i>>2)*256,256,256,()=>{
     const dark=i===2||i===4||i===6,ink=dark?'#fee8b9':'#33241f'
     rect(0,0,256,256,dark?'#162724':'#f3e5c6')
     c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(6,6,244,244)
     rect(10,10,236,46,['#9e221a','#961320','#214134','#764127','#934645','#a42219','#8d2023','#26385c'][i])
     type(title,128,35,33,218,'#fcde97','Georgia')
     for(let [j,line] of lines.entries()){
       if(j)rect(29,58+j*36,198,1,'#a88c65')
       type(line,128,77+j*36,21,221,ink,'Georgia',j===4?'italic':'bold')
     }
   })
   // A whole circumference fits on each strip. The roundels narrow in U
   // so their proportions read correctly on a curved silk shade.
   const palette=['#e31d16','#f6dc31','#128a86','#cd3151','#ec4817','#775381','#9ad673','#c51d20']
   for(let [j,col] of palette.entries())tile('silk'+j,128*j,768,128,128,()=>{
     rect(0,0,128,128,col)
     const g=c.createLinearGradient(0,0,0,128)
      g.addColorStop(0,'#2d1705b2');g.addColorStop(.19,'#5a0b001f')
      g.addColorStop(.47,'#ffa9332b');g.addColorStop(.63,'#ffbf641b');g.addColorStop(1,'#230400b9')
     rect(0,0,128,128,g)
      for(let u=0;u<128;u+=16){
         rect(u,0,.96,128,'#410f0854');rect(u+1,0,.73,128,'#ffdc9757')
      }
      for(let u=0;u<128;u+=32){
         const off=16
          if(j===1||j===6){
             if(u===32&&j===1){
                c.save();c.translate(u+off,56);c.scale(.385,1)
                type('龍',0,2,36,43,'#38220dd3','"Microsoft YaHei",SimSun,serif')
                c.restore()
             }
          }else if((j===0||j===7)&&u%64===0){
            c.save();c.translate(u+off,64);c.scale(.40,1)
            c.strokeStyle='#ffd476cb';c.lineWidth=1.4
            c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.stroke()
            type(j===7?'春':'福',0,2,35,40,'#ffe7a2','"Microsoft YaHei",SimSun,serif')
            c.restore()
         }else{
            c.save();c.translate(u+off,49+((j+u/32)%2)*29);c.scale(.42,1)
            for(let n=0;n<5;n++){
               c.rotate(Math.PI*.4);c.fillStyle=n%2?'#ffedacb8':'#ffc358b5'
               c.beginPath();c.ellipse(0,6,3.3,6.3,0,0,Math.PI*2);c.fill()
            }
            c.restore()
         }
      }
      for(let v=15;v<116;v+=5){
        rect(0,v,128,1.26,'#3c0c003f');rect(0,v+1.3,128,.79,'#ffe7a84e')
     }
      for(let v of [0,109]){
         rect(0,v,128,19,'#4a3020')
         rect(0,v===0?16:109,128,4,'#dda947')
         rect(0,v===0?19:109,128,1.5,'#fff0bf')
      }
   })
   for(let [j,[a,b]] of [['MOTT STREET','CHINATOWN'],['OPEN','WELCOME'],['BAYARD STREET','NEW YORK'],['Nom Wah','Tea Parlor']].entries())tile('plaque'+j,j*256,896,256,128,()=>{
      rect(0,0,256,128,['#213524','#181721','#223033','#4d1718'][j])
      c.strokeStyle=j===1?'#f3624d':'#d6a357';c.lineWidth=3;c.strokeRect(7,7,242,114)
      type(a,128,49,48,218,'#ffcf77','Georgia',j===3?'bold italic':'bold')
      type(b,128,94,24,223,'#fae3b2','Georgia')
   })
   c.fillStyle='#2d130f2a'
   for(let n=0;n<2200;n++)c.fillRect(W*r(),H*r(),1.1,1.1)
 })
 page.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0x775e49,roughness:.64})
 const paper=new T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0xffd599,emissiveIntensity:.359,roughness:.83})
 paper.name='Mott and Pell · lit silk'
 k.night?.tint(paper,'lantern',.54)
 const profile=[[0,-1],[.392,-.926],[.856,-.572],[1,0],[.856,.572],[.392,.926],[0,1]].map(([u,v])=>new T.Vector2(u,v))
 const lanterns=Array.from({length:8},(_,j)=>{
    const g=new T.LatheGeometry(profile,k.eco?6:8),uv=g.attributes.uv
    // Each run of six quads ends in triangles at the sealed brass caps.
    g.setIndex(new T.BufferAttribute(g.index.array.filter((_,i)=>i%36>=3&&i%36<33),1))
    for(let i=0;i<uv.count;i++)uv.setXY(i,(j*128+3+uv.getX(i)*122)/1024,(131+uv.getY(i)*122)/1024)
    return g
 })
 return {pages,mat,paper,lanterns}
}
// A second scale of damp streaking, repaired courses and mortar shadows.
// Reuse the existing brick texture and sample entirely in facade coordinates.
function tenement(k,skin){
 const {brick,glass,lettering}=skin
 brick.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 uv=vMapUv;
     float wash=texture2D(map,uv*vec2(.33,.064)+vec2(.118,.561)).g;
     float seam=texture2D(map,uv*vec2(1.56,.092)+vec2(.27,.31)).r;
     float air=1.-smoothstep(19.,106.,length(vViewPosition));
     float patinaAmount=clamp(.57*wash+.37*seam,.29,.94);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.596,.62,.655)+patinaAmount*vec3(.562,.525,.48),air);
     float lime=1.-smoothstep(.01,.059,abs(fract(uv.y*32.)-.026));
     diffuseColor.rgb+=air*lime*.028;
   `)
 }
 brick.customProgramCacheKey=()=> 'Chinatown masonry 2'
 // A single pane can straddle several world-grid cells. For the window
 // schedule each of its corners carries the same bay, storey and address.
 glass.vertexColors=!!k.night?.emission
 glass.name='Pell and Mott · window bays'
 glass.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   k.night?.emission?.(s)
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','').replace('#include <opaque_fragment>',`
     vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec3 pos=cameraPosition-vViewPosition*mat3(viewMatrix);
     vec2 facade=vec2((dir.x-dir.z)*2.1+(pos.x-pos.z)*.127,dir.y*5.+pos.y*.302);
     float sky=smoothstep(.51,.64,dir.y);
     vec2 reveals=abs(fract(facade)-.5);
     float glint=(1.-smoothstep(.23,.28,reveals.x))*(1.-smoothstep(.26,.32,reveals.y));
     float window=.56+.44*step(.22,fract(facade.y*2.));
     vec3 tint=mix(vec3(.087,.079,.073)*(1.-.56*glint*window),vec3(.197,.248,.296),sky);
     float fres=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     #ifdef CITY_LOCAL_GLASS
       vec3 faceDir=inverseTransformDirection(normal,viewMatrix);
       float facing=1.-fres;
       if(facing>.194){
          vec2 tanWall=vec2(faceDir.z,-faceDir.x);
          vec2 slope=vec2(dot(dir.xz,tanWall),dir.y)/facing;
          vec3 ref=mirrorVista(pos,faceDir,slope,tint,vec3(.391,.529,.702),.766);
          tint=mix(tint,ref,smoothstep(.194,.343,facing));
       }
     #endif
     #if defined(CITY_INTERIOR) && defined(USE_COLOR)
       tint=nxOutside(tint);
       vec2 coord=vMapUv*vec2(4.,6.);
       vec2 size=fwidth(coord);
       if(nxCycle.x>0.){
          vec3 tenant=floor(vColor.rgb+.5);
          vec3 room=diffuseColor.rgb;
          vec3 lit=vMapUv.y>.666667
             ? nxInterior(room,fract(coord),tenant.xy,tenant.z,.0,size,fres)
             : nxDisplay(room,tenant.z,.19);
          outgoingLight=mix(outgoingLight,lit,nxCycle.x);
       }
     #endif
     outgoingLight=outgoingLight*(.865-.15*fres)+tint*(.21+.38*fres);
     #include <opaque_fragment>
   `)
 }
 glass.customProgramCacheKey=()=> 'Mott panel glass 5'+(k.night?'n':'')+(!k.eco&&k.roofField?.tex?'r':'')
 k.night?.tint(lettering,'sign',.94)
 lettering.map.anisotropy=4;glass.map.anisotropy=4
}
window.ChinatownCraft=function(k,skin,near){
 const {T,box:B,plane:P}=k,page=near?(k.shared.pellPaper??=stationer(k)):null
 if(skin&&!skin.relief){tenement(k,skin);skin.relief=true}
 const panel=new T.PlaneGeometry(),M=new T.Matrix4(),S=new T.Vector3()
 if(skin?.glass.vertexColors)panel.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 function label(material,rect,W,H,x,y,z,w,h,yaw){
   const uv=panel.attributes.uv,[u,v,U,V]=rect
   for(let i=0;i<4;i++)uv.setXY(i,(u+U*(i&1))/W,1-(v+V*(i>>1))/H)
   k.add(panel,material,M.makeRotationY(yaw).scale(S.set(w,h,1)).setPosition(x,y,z))
 }
 function ticket(id,x,y,z,w,h,yaw=0){label(page.mat,page.pages[id],1024,1024,x,y,z,w,h,yaw)}
 function card(id,x,y,z,w,h,yaw=0){
    const pane=typeof id==='number'
    if(pane&&panel.attributes.color){
       const e=k.frame().elements,lot=(Math.round(e[12]*7)+Math.round(e[14]*31))&1023
       const bay=Math.round(x*.638),floor=Math.round(y*.31)
       for(let i=0;i<4;i++)panel.attributes.color.setXYZ(i,bay,floor,lot)
    }
    label(pane?skin.glass:skin.lettering,pane?skin.panes[id]:skin.signs[id],pane?1024:2048,pane?1536:2048,x,y,z,w,h,yaw)
 }
 const bulbs=[0xff5928,0xffbb3e,0x5ce4ca,0xff7786,0xff803b,0xcb88f3,0xd4e865,0xff4424]
 function silk(n,x,y,z,r,tall=1){
    k.add(page.lanterns[n],page.paper,M.makeScale(r,r*tall,r).setPosition(x,y,z))
    if(r>=.147)k.night?.light(x,y,z,bulbs[n],Math.min(.31,1.2*r),'lantern')
 }
 // The supporting cable changes direction at each clip. Open-ended
 // triangular spans abut inside the dark ferrules along the cable.
 const cable=k.shared.pellCable??=new T.CylinderGeometry(1,1,1,3,1,true)
 const up=new T.Vector3(0,1,0),axis=new T.Vector3(),v=new T.Vector3(),turn=new T.Quaternion()
 function wire(a,b,r=.014){
    const h=axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length()
    if(h<.002)return
    v.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
    k.add(cable,iron,M.compose(v,turn.setFromUnitVectors(up,axis.normalize()),S.set(r,h+.009,r)))
 }
 // Sill edge accents, service downpipes, cast-iron collars and wall vents.
 function pipe(x,h,color,offset=.15){
   B(x,h*.5,offset,.082,h,.096,color)
   for(let y=.65;y<h-.5;y+=3.22)B(x,y,offset,.139,.069,.151,0x49433a)
   B(x,.224,offset+.035,.18,.161,.214,0x3f3730)
 }
 function plate(x,y,z,num){
   if(!num||num>96)return
   P(x,y,z+.031,.338,.201,0x584c40);ticket(num,x,y,z+.036,.307,.192)
 }
 // These U sections are mounted flush to the wall. Drop buried rear
 // faces and caps where the rail meets its posts.
 const shapes=k.shared.pellSections??=(()=>{
    const unit=new T.BoxGeometry()
    function section(faces){
      const g=new T.BufferGeometry()
      for(const [name,a] of Object.entries(unit.attributes)){
        const stride=4*a.itemSize,v=new Float32Array(faces.length*stride)
        faces.forEach((f,j)=>v.set(a.array.subarray(f*stride,(f+1)*stride),j*stride))
        g.setAttribute(name,new T.BufferAttribute(v,a.itemSize))
      }
      g.setIndex(new T.BufferAttribute(unit.index.array.slice(0,faces.length*6),1))
      return g
    }
    return [section([2,3,4]),section([0,1,4]),section([0,1,2,3,4])]
 })()
 const span=g=>(x,y,z,w,h,d,m)=>k.add(g,m,M.makeScale(w,h,d).setPosition(x,y,z),w,h,d)
 return {card,ticket,silk,wire,pipe,plate,rail:span(shapes[0]),post:span(shapes[1]),raised:span(shapes[2])}
}

function finishes(k){
 const {T,tex}=k,r=k.rng(29148),signs={},panes=[]
 // Keep texture generation write-only. Synchronous canvas readback stalls
 // the renderer while this district streams in at the first LOD crossing.
 const jobs=[]
 const sheet=tex(2048,2048,(c,W,H)=>{
   c.fillStyle='#171617';c.fillRect(0,0,W,H)
   function line(label,x,y,size,width,col,family='Arial',weight='bold'){
    if(!label)return
    c.fillStyle=col;c.font=weight+' '+size+'px '+family;c.textBaseline='middle';c.textAlign='center'
    c.fillText(label,x,y,width)
   }
   let i=0,j=0
   for(let [key,[han,en,palette,vertical]] of Object.entries(shops))jobs.push(function sign(){
     let [bg,fg]=paint[palette],m=key==='nom',x=i%4*384,y=Math.floor(i/4)*128;i++
     signs[key]=[x+2,y+2,380,124]
     c.save();c.translate(x,y)
     c.fillStyle=m?'#b65338':bg;c.fillRect(0,0,384,128)
     const linen=c.createLinearGradient(0,0,0,128)
     linen.addColorStop(0,'#1109064e');linen.addColorStop(.21,'#fffbe921');linen.addColorStop(.62,'#c8907101');linen.addColorStop(1,'#24171340')
     c.fillStyle=linen;c.fillRect(0,0,384,128)
     c.strokeStyle=fg;c.lineWidth=1.7
     if(!['19','19d','12','18b','ting','tingP','26','20','22','29','9d','18a','glow'].includes(key))c.strokeRect(5,5,374,118)
     if(m){
       let g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#983635');g.addColorStop(.58,'#c87742');g.addColorStop(1,'#d9ac73');c.fillStyle=g;c.fillRect(2,2,380,125)
       for(let i=0;i<135;i++){
        c.fillStyle=r()>.7?'#d8c59530':'#5c372a18';c.fillRect(r()*384,0,r()*7,128*r())
       }
       c.fillStyle='#583525a5'
       for(let n of [58,138,234,318])c.fillRect(n,0,1,128)
       line(en,196,34,51,278,'#ffcb67','Georgia','italic')
       Array.from(han).forEach((glyph,j)=>{
          c.fillStyle='#6e3427';c.fillRect(13+j*37,66,23,55);c.fillStyle='#e3ba70';c.fillRect(13+j*37,64,21.5,54)
          line(glyph,24+j*37,93,50,20,'#241b16','SimSun,serif')
       })
     }else{
       let solo=!han||!en,kelly=key==='19'||key==='19d'
       if(key==='glow'){
          c.fillStyle='#411813';c.fillRect(0,0,384,128)
          c.shadowColor='#ff6e05';c.shadowBlur=12
          line(han,192,67,96,353,'#ffd377','SimSun, serif')
       }else if(kelly){
          for(let s of [-1,1]){
             c.strokeStyle='#22436a';c.beginPath();c.ellipse(192+s*161,68,20,38,0,0,Math.PI*2);c.stroke()
             line('19',192+s*161,69,41,28,'#214470')
          }
          line(han,192,42,72,240,'#b13621','SimSun,serif')
          line(en,192,100,39,207,'#143456')
       }else if(key==='26'){
          c.fillStyle='#0b493c';c.fillRect(0,0,384,128)
          line(han,192,42,61,264,'#fce8b8','SimSun,serif')
          line(en,192,98,45,199,'#fbf3de','Georgia','italic bold')
       }else{
          const style=['9d','12','18b','20','29','25','40'].includes(key)
          line(han,192,solo?69:43,solo?87:65,Math.min(348,han.length*38),fg,'SimSun, "Microsoft YaHei", serif')
          line(en,192,solo?68:97,solo?68:38,Math.min(355,en.length*(solo?24:15)),fg,style?'Georgia,serif':'Arial',key==='20'||key==='25'?'italic bold':'bold')
       }
     }
     c.restore()
     if(vertical){
       x=1536+(j%6)*84;y=Math.floor(j/6)*500;j++
       signs[key+'V']=[x+2,y+2,80,496]
       c.fillStyle=bg;c.fillRect(x,y,84,500)
       c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(x+5,y+6,74,488)
       const gap=416/vertical.length
       Array.from(vertical).forEach((s,i)=>line(s,x+42,y+11+(i+.55)*gap,Math.min(gap*.87,72),66,fg,'SimSun, serif'))
       line(en.split(' ')[0],x+42,y+458,22,62,fg)
     }
   })
   jobs.push(function patina(){
     if(i>64||j>24)console.warn('Chinatown sign atlas capacity',i,j)
     for(let i=0;i<4200;i++){
       c.fillStyle=r()>.43?'#1b0b0642':'#fffbe333';c.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)
     }
   })
 })
 const windows=tex(1024,1536,(c,W,H)=>{
  // Painted reflections of the tenements across this short street, Venetian
  // blinds, display cases and the shadows of fluorescent tubes on shop glass.
  for(let i=0;i<24;i++)jobs.push(function panesAtDusk(){
    const x=i%4*256,y=Math.floor(i/4)*256,shop=i>=8
    panes.push([x+2,y+2,252,252])
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,256,256);c.clip()
    let g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,shop?'#48352c':'#708190')
    g.addColorStop(.55,shop?'#281f1d':'#29353b');g.addColorStop(1,'#152024')
    c.fillStyle=g;c.fillRect(0,0,256,256)
    if(shop){
     for(let k=0;k<3;k++){
       let dx=r()*80,dy=r()*43+6
       c.fillStyle='#ffebc9ad';c.fillRect(dx,dy,120,2)
       c.fillStyle='#edc58818';c.fillRect(dx-3,dy-3,126,7)
     }
     if(i===8||i===9||i===20)for(let y=92;y<256;y+=37){
       for(let x=6;x<243;x+=8+Math.floor(r()*15)){
        let h=r()*23+6,w=5+r()*14
        c.fillStyle=['#7a704a','#907148','#9e4b33','#a6a49c','#cab78c','#335543'][Math.floor(r()*6)]
        c.fillRect(x,y-h,w,h);c.fillStyle='#ddd4af77';c.fillRect(x,y-h*.7,w*.8,h*.33)
       }
       c.fillStyle='#1e1915';c.fillRect(0,y,256,7)
     }
     function circle(x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
     if(i>=10&&i<15||i===21){
       // Backlit mirrors and seats, or tungsten pendant lamps over a banquette.
       const mirror=i<12
       let dx=r()*80
       for(let j=-1;j<3;j++){
         let x=dx+125*j
         if(mirror){
           c.fillStyle='#b9936b';c.fillRect(x,39,93,113)
           c.fillStyle='#586061';c.fillRect(x+3,43,86,102)
           c.fillStyle='#ddd9c4';c.fillRect(x+15,54,58,5)
           c.fillStyle='#141114';c.fillRect(x,140,93,8)
           circle(x+38,193,46,25,'#161316')
           c.fillStyle='#2e1d1d';c.fillRect(x+8,179,65,57)
         }else{
           c.fillStyle='#776d58';c.fillRect(x,0,3,51)
           circle(x,59,19,15,'#e0863b');circle(x,64,13,9,'#f8ce81')
           c.fillStyle='#712923';c.fillRect(x,151,120,65)
           c.fillStyle='#ad7859';c.fillRect(x,150,120,6)
           circle(x,193,77,9,'#c4b193')
           c.fillStyle='#563f3b';c.fillRect(x-5,201,10,55)
           c.fillStyle='#171511';c.fillRect(x-55,190,54,66)
         }
       }
     }
     if(i===16||i===17){
       c.fillStyle=i===16?'#ac9980':'#807466';c.fillRect(0,0,256,256)
       for(let y=0;y<256;y+=8){
         c.fillStyle='#260d0a65';c.fillRect(0,y,256,2);c.fillStyle='#ffffff4d';c.fillRect(0,y+2,256,1)
       }
     }
     if(i===18||i===19){
       c.fillStyle='#1d2325';c.fillRect(0,0,256,256)
       for(let j=0;j<4;j++){
         const x=r()*256,y=r()*180
         c.fillStyle='#8a4b28';c.fillRect(x,0,3,y)
         circle(x,y,23,25,'#ae3423')
         circle(x+6,y-2,14,19,'#e84924')
         c.fillStyle='#e4a936';c.fillRect(x-8,y+24,16,5);c.fillRect(x-1,y+26,3,14)
       }
       for(let j=0;j<56;j++)circle(r()*256,253-r()*48,r()*22,r()*19,['#daae53','#ba4325','#ebcb8e','#80704c'][j%4])
     }
     if(i===22){
       c.fillStyle='#f1e4c7';c.fillRect(0,0,256,256);c.fillStyle='#a13620';c.fillRect(5,4,246,31)
       c.fillStyle='#ffe9b0';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('點心    DIM SUM',122,28)
       for(let j=0;j<9;j++){
         let x=46+j%3*80,y=65+Math.floor(j/3)*70
         circle(x,y,34,22,'#a46b42');circle(x,y,31,19,'#e3ad60')
         for(let k=0;k<11;k++)circle(x+42*r()-21,y+19*r()-9,7,5,['#ffe1a1','#f3daac','#d66234','#dca467','#8a6c42'][j%5])
         c.fillStyle='#994527';c.fillRect(x-23,y+27,46,4);c.fillRect(x-17,y+34,34,2)
       }
     }
    }else if(i%4!==1){
      let stop=35+r()*210;c.fillStyle=['#ada993','#928d7f','#645f56','#7b7469'][i%4];c.fillRect(0,0,256,stop)
      c.fillStyle='#12151447';for(let y=0;y<stop;y+=7)c.fillRect(0,y,256,2)
    }
    c.save();c.transform(1,-.08,0,1,0,0);c.fillStyle=shop?'#93abc047':'#6e585224';c.fillRect(0,0,256,256)
    if(i!==16&&i!==17&&i!==22){
      c.fillStyle='#050b1336';for(let y=15;y<300;y+=94)for(let x=-19;x<280;x+=102)c.fillRect(x,y,44,64)
      if(shop){
       c.fillStyle='#ac876629';c.fillRect(0,70,256,76)
       c.fillStyle='#48392b46';c.fillRect(0,146,256,47)
       c.fillStyle='#1416184d';for(let x=10;x<256;x+=109)c.fillRect(x,150,83,43)
       c.fillStyle='#e9e1c232';c.fillRect(0,193,256,37)
      }
    }
    c.restore()
    c.fillStyle='#1012114a';c.fillRect(0,0,256,19);c.fillRect(0,0,14,256)
    if(!shop){c.fillStyle='#1a2225';c.fillRect(0,122,256,12);c.fillStyle='#aea28c';c.fillRect(0,131,256,3)}
    if(i===11||i===14)for(let j=0;j<2;j++){
       c.fillStyle='#fcf3cd';c.fillRect(28+j*64,73,59,72)
       c.fillStyle='#993b27';c.fillRect(30+j*64,75,55,12)
       for(let u=92;u<143;u+=6)c.fillRect(34+j*64,u,40*r()+6,2)
    }
    c.restore()
  })
 })
 // A canceled generation never publishes a partially painted page.
 phase(k,...jobs,function mortar(){
   if(k.shared.pellStreet){sheet.dispose();windows.dispose();return}
   const brick=tex(512,512,(c,W,H)=>{
     const data=c.createImageData(W,H),d=data.data
     const brickTone=Array.from({length:12*32},()=>209+r()*43)
     for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++){
       const u=(x*12/W+(y&16?.5:0))%12
       const v=(y%16===0||u%1<.036?212:y%16===1?154:brickTone[(y>>4)*12+Math.floor(u)])+(r()-.51)*34
       d[i++]=v;d[i++]=v-3.1;d[i++]=v-7;d[i++]=255
     }
     c.putImageData(data,0,0)
   })
   const grid=tex(256,256,(c,W,H)=>{
     c.fillStyle='#fff';c.fillRect(0,0,W,15);c.fillRect(0,H-16,W,16);c.fillRect(0,42,W,6)
     for(let i=0;i<256;i+=32)c.fillRect(i,0,5,H)
   })
   for(let t of [brick,grid])t.wrapS=t.wrapT=T.RepeatWrapping
   const mat=(map,o)=>new T.MeshStandardMaterial({map,...o})
   k.shared.pellStreet={signs,panes,lettering:mat(sheet,{roughness:.55,emissiveMap:sheet,emissive:0x69645b}),glass:mat(windows,{roughness:.36,emissiveMap:windows,emissive:0x514b44}),brick:mat(brick,{vertexColors:true}),rail:mat(grid,{alphaTest:.45,color:0x333531,side:T.DoubleSide})}
 })
}

// Cut the exact surveyed edge, including any intermediate collinear points.
// Each shop has its own offsets for the glazing and the clear pedestrian route.
const openRooms={
 1001701:{a:0,b:2,head:2.703,offset:0,door:-.58,left:-3.237,right:4.214,depth:11.765,rise:.132,kind:'dining',num:13,street:'Doyers Street',name:'Nom Wah Tea Parlor'},
 1001702:{a:7,b:0,head:2.525,offset:0,door:.49,left:-2.868,right:5.632,depth:12.754,rise:.14,kind:'bar',num:9,street:'Doyers Street',name:'Apothéke'},
 1001713:{a:4,b:7,wrap:true,head:2.641,offset:-1/3,door:-1.524,left:-2.472,right:2.44,depth:6.448,rise:.098,kind:'shop',num:18,street:'Doyers Street',name:'Ting’s Gift Shop'},
 1001777:{a:5,b:7,head:2.596,offset:.25,door:.908,left:-.227,right:3.629,depth:10.921,rise:.126,kind:'barber',num:'12C',street:'Pell Street',name:'12 Pell'}
}
function install(k,b,site){
 const C=Math.cos(b.ry),S=Math.sin(b.ry),Y=k.height(b.x,b.z)
 const rooms=[]
 for(let [id,q] of Object.entries(openRooms)){
   const poly=b.members[id]
   if(!poly)continue
   const [x,z]=poly[q.a],[xx,zz]=poly[q.b],ry=-Math.atan2(z-zz,x-xx),c=Math.cos(ry),s=Math.sin(ry)
   const w=Math.hypot(x-xx,z-zz),X=(x+xx)*.5+c*q.offset*w,Z=(z+zz)*.5-s*q.offset*w
   const y=Y+q.rise,label=q.name
   const p={...q,id,x:X+c*q.door,z:Z-s*q.door,ry,c,s,u:q.door,label,title:label,
     y,entryY:y,base:Y,w:q.right-q.left,h:q.head,head:2.371,gap:q.num===18||q.num==='12C'?.271:.584,j:31,sign:0,seed:+id%65536,
     landmark:true,manual:true,staff:[],walls:[]}
   rooms.push({q,X,Z,c,s,poly})
   ;(k.landmarkRetail??=[]).push(p)
 }
 site.ignoreBins=Object.keys(openRooms)
 function test(u,v,block){
   const X=b.x+C*u+S*v,Z=b.z+C*v-S*u,abs=Math.abs
   for(let p of rooms){
     const {q,c,s}=p,a=X-p.X,d=Z-p.Z
     if(abs(a)>q.depth+10||abs(d)>q.depth+10)continue
     const w=c*a-s*d,h=s*a+c*d
     // The original curb triangulation leaves a shallow depression
     // before 12C. Span the gap with an actual two-stage landing.
     if(!block&&q.num==='12C'&&h>.566&&h<1.931&&w>q.left-.054&&w<q.right+.119)return .009
     if(w<q.left||w>q.right||h< -q.depth||h>.783)continue
     if(!block){
       if(h<0||h<.59&&abs(w-q.door)<.789)return q.rise
       continue
     }
     if(h>.36)continue
     if(h>-.266)return abs(w-q.door)>.566
     if(w<q.left+.228||w>q.right-.228||h< -q.depth+.244)return true
     if(q.num==='12C'){
       if(h> -1.16)return abs(w-q.door)>.435
       if(h> -4.449)return w<.767||w>2.436
       if(h> -9.548)return w>.892
       return w>1.453
     }
     if(q.num===18){
       if(h> -.589)return abs(w-q.door)>.44
       if(w< -1.833||w>1.357||h< -5.413)return true
       if(w>-.746&&w<.497&&h< -1.431&&h> -4.51)return true
       if(h> -.818&&w>-.763)return true
       if(w>.718&&h> -5.219&&h< -3.491)return true
       return w>.487&&Math.abs(h+2.377)<.386
     }
     if(q.num===9){
       if(h> -1.091)return abs(w-q.door)>.465
       if(h< -9.875||h> -1.812&&(w< -2.13||w>2.404))return true
       if(w< -1.028&&h< -2.415||w< -.619&&h< -9.182)return true
       if(h> -6.617&&h< -1.909&&w>.847)return true
       if(w>2.547&&(h> -6.807||h< -9.043&&abs(w-4.171)<.639))return true
       return false
     }
     if(q.num===13){
       if(h> -1.61)return w< -1.406||w>.359
       if(h< -1.619&&h> -9.879&&w< -1.531)return true
       if(h< -1.943&&h> -9.419&&w>1.98)return true
       if(h> -1.979&&w>2.44)return true
       if(abs(w-.441)<.882&&h< -1.865&&h> -10.966)return true
       if(abs(w-.434)<.37&&h> -1.96)return true
       return h< -10.948&&w< -1.01
     }
     return false
   }
   if(block)return rooms.some(p=>CityGeo.contains(p.poly,X,Z))
   return null
 }
 site.block=(u,v)=>test(u,v,true)
 site.walk=(u,v)=>test(u,v,false)
}
function phase(k,...steps){
 if(k.phases)k.phases(...steps)
 else for(const job of steps)job()
}

// One letterpress sheet for the old fascia, lacquer panels and illustrations.
// The tin, tesserae, menus and silhouettes are all drawn locally.
function printShop(k){
 if(k.shared.doyersInk)return
 const {T}=k,r=k.rng(117492),cells={},jobs=[]
 let c
 const page=k.tex(2048,2048,g=>{c=g})
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const text=(s,x,y,w,h,col,font='bold Arial')=>{
    c.fillStyle=col;c.font=font.replace(' ', ' '+h+'px ');c.textAlign='center';c.textBaseline='middle'
    c.fillText(s,x,y,w)
 }
 const dot=(x,y,a,b,col)=>{
   c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 const fade=(w,h,stops,across=false)=>{
   const g=c.createLinearGradient(0,0,across?w:0,across?0:h)
   for(let [p,v] of stops)g.addColorStop(p,v)
   rect(0,0,w,h,g)
 }
 const tile=(name,x,y,w,h,fn)=>{
   cells[name]=[x,y,w,h]
   jobs.push(function lithograph(){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()
   })
 }
 const dust=(w,h,n=1000)=>{
   for(let i=0;i<n;i++)rect(w*r(),h*r(),1+r()*3,r()*3.6,r()<.56?'#3d1e1257':'#fff3df45')
 }
 tile('fascia',0,0,1512,152,(w,h)=>{
   fade(w,h,[[0,'#6e3026'],[.19,'#bb5a44'],[.68,'#b35947'],[.96,'#a25542'],[1,'#7e4739']])
   for(let i=0;i<748;i++){
     const x=w*r()
     rect(x,0,r()*11,h*(.6+r()),r()>.48?'#ffddae11':'#36150910')
     if(i%5===0)rect(x,2,r()*3,r()*h,'#47281e2f')
   }
   for(let i=0;i<11;i++){
      rect(2+i*137,0,1.43,h,'#462520ac');rect(4+i*137,0,.76,h,'#ffefbeb1')
   }
   text('Nom Wah  Tea Parlor',754,47,1039,84,'#702c24','italic "Trebuchet MS",serif')
   text('Nom Wah  Tea Parlor',756,44,1039,84,'#ffdc78','italic "Trebuchet MS",serif')
   for(let [i,g] of Array.from(shops.nom[0]).entries()){
      let x=123+i*140.3
      rect(x-46,81,93,66,'#4b211d')
      rect(x-45,80,91,64,i%3?'#dfb75f':'#ebc96e')
      text(g,x,115,81,66,'#211b1b','bold "Microsoft YaHei",serif')
      for(let u of [-41,40])dot(x+u,85,1.5,1.5,'#795033')
   }
   dust(w,h,1864)
 })
 tile('neon',1512,0,536,152,(w,h)=>{
   rect(0,0,w,h,'#271310')
   c.shadowColor='#ec5f0b';c.shadowBlur=23
   text('室 茶 華 南',w/2,83,494,105,'#ff892a','bold "Microsoft YaHei",serif')
   c.shadowBlur=7;text('室 茶 華 南',w/2,83,494,105,'#fff592','normal "Microsoft YaHei",serif')
   rect(0,10,w,2,'#b0a09285');rect(0,135,w,2,'#a48a668c')
 })
 for(let j=0;j<4;j++)tile('print'+j,j*192,152,192,224,(w,h)=>{
   rect(0,0,w,h,'#eee5d4')
   if(j%2===0){
     rect(8,9,176,179,j?'#796256':'#99938d')
     for(let i=0;i<3+j;i++){
       let x=14+(i+.5)*160/(3+j),y=81+r()*26,hair=r()>.45?'#1b1a19':'#443934'
       const scale=.93-r()*.16
       c.save();c.translate(x,y);c.scale(scale,scale)
       dot(0,74,42,53,['#332c2a','#363635','#4d4942','#8f8375','#d5d1bb'][i])
       rect(-10,33,21,64,'#dfd4bc');rect(-3,36,6,61,'#302524')
       dot(0,4,22,31,hair);dot(1,8,18,22,'#c79f83')
       dot(-1,-10,20,9,hair);dot(8,6,10,18,'#e3c5a9')
       for(let u of [-6,9]){
          rect(u-6,1,11,2,'#382718')
          dot(u,6,4,2,'#f5e2bf');dot(u+1,6,2,2,'#2c1f1a')
          rect(u-3,8,10,1,'#916346')
       }
       rect(0,6,2,7,'#9a6a4b');rect(-2,13,6,1.5,'#75513b')
       rect(-4,19,14,2,'#5b3527');rect(-1,21,9,1.5,'#ead2b4')
       c.restore()
     }
     fade(w,h,[[0,'#321e11b9'],[.56,'#fffee522'],[1,'#1b0e05aa']],true)
     dust(w,h,939)
     rect(0,187,w,h,'#ede6d5')
     for(let i=0;i<32;i++)rect(9+i*5,201+r()*3,4.3,r()*6,'#48352d')
   }else{
     text(j===1?'The Daily News':'CHINATOWN',96,18,177,23,'#261d19','bold Georgia')
     rect(7,34,176,2,'#261d19')
     rect(8,45,176,73,'#b9b0a4')
     for(let i=0;i<6;i++){
       let x=8+29*i,y=51+r()*11
       rect(x,y,28,118-y,i%2?'#74685d':'#998270')
       for(let u=0;u<2;u++)for(let v=0;v<4;v++)rect(x+3+u*14,y+3+v*11,7,8,'#352f2b')
     }
     rect(9,106,115,10,'#754832');text('N O M   W A H',66,110,108,9,'#ebc491')
     for(let i=0;i<3;i++)for(let l=0;l<21;l++)rect(8+i*60,127+l*4,39+r()*16,1.6,'#493732')
   }
   dust(w,h,179)
 })
 tile('mirror',768,152,544,224,(w,h)=>{
   // Impression of the opposite window and rows of booths in the silvering.
   fade(w,h,[[0,'#ac9d87'],[.61,'#796343'],[1,'#433632']])
   rect(173,0,216,148,'#8aafb9')
   for(let x=180;x<390;x+=24)rect(x,11,2,109,'#655148')
   for(let i=0;i<5;i++){
     let x=i*115
     rect(x+12,0,10,h,'#493d30')
     rect(x+14,0,6,h,'#dbbf89')
     rect(x+56,0,1.8,49,'#3e271d')
     dot(x+56,57,10,16,'#fff9dd')
     rect(x+13,145,112,23,'#954235')
   }
   for(let i=0;i<14;i++){
      let x=24+i*38,y=113+r()*40
      dot(x,y,13,18,'#372e2c')
      dot(x,y+36,24,29,['#494541','#734738','#362f2f','#cab8aa'][i%4])
   }
   rect(0,201,w,24,'#493528')
   c.rotate(.49);rect(167,-300,79,580,'#fffcec17');rect(270,-300,33,580,'#fffcec21');rect(346,-300,27,580,'#fffcec13')
 })
 for(let i=0;i<4;i++)cells['silver'+i]=[794+128*i,152,69,224]
 tile('board',1312,152,304,224,(w,h)=>{
   rect(0,0,w,h,'#efe5cf')
   text('Nom Wah',w/2,24,198,36,'#aa2f24','italic Georgia')
   text('D I M   S U M    ·   點 心',w/2,56,212,16,'#4e342c')
   for(let [i,s] of ['蝦餃     Shrimp Dumpling','燒賣     Pork Siu Mai','叉燒包   Roast Pork Bun','蛋卷     Original Egg Roll','腸粉     Rice Rolls','春卷     Spring Roll'].entries()){
     text(s,w/2,87+20*i,271,16,'#42231e')
   }
 })
 tile('milk',1616,152,216,224,(w,h)=>{
   rect(0,0,w,h,'#301d19')
   dot(108,103,74,74,'#a53a24');dot(108,103,67,67,'#ef9861');dot(108,103,63,63,'#4c311f')
   text('南 華',108,96,104,52,'#ffe671','normal "Microsoft YaHei",serif')
   text('T E A',108,132,82,20,'#aaff9d')
 })
 tile('clock',1832,152,216,224,(w,h)=>{
   rect(0,0,w,h,'#ece1cf')
   dot(108,112,104,104,'#211916');dot(108,112,97,97,'#efe6d5')
   for(let i=1;i<=12;i++){
     const a=i*Math.PI/6
     text(String(i),108+81*Math.sin(a),112-81*Math.cos(a),29,21,'#241811')
   }
   c.translate(108,112);c.rotate(-.937);rect(-4,-51,8,57,'#332520')
   c.rotate(2.13);rect(-3,-76,5,81,'#352820')
 })
 // Small enamels, damp shadows and the folded red and cream awning.
 tile('valance',0,376,1024,136,(w,h)=>{
   rect(0,0,w,h,'#712f27')
   for(let i=0;i<18;i++){
     let x=i*w/18
     rect(x+11,0,35,h,'#ede0c3')
     for(let u of [15,39])rect(x+u,0,2,h,'#82372b')
     rect(x+24,0,2,h,'#aa60558b')
     rect(x+45,0,5,h,'#3517104f')
   }
   fade(w,h,[[0,'#341e18af'],[.3,'#fff6d111'],[.68,'#65221401'],[1,'#49190e5b']]);dust(w,h,559)
 })
 tile('letter',1024,376,256,136,(w,h)=>{
   rect(0,0,w,h,'#62221c')
   text('Nom Wah',128,42,219,44,'#f8d477','italic Georgia')
   text('T E A   P A R L O R',128,84,208,17,'#ffe794')
   text('SINCE   1920',128,113,139,13,'#f6d187')
 })
 tile('grille',1280,376,256,136,(w,h)=>{
   rect(0,0,w,h,'#72695f')
   for(let i=0;i<16;i++)rect(6,4+i*8,244,5,'#211c19')
   for(let i=0;i<13;i++)rect(7+i*20,0,2,h,'#8a8279')
 })
 tile('gingham',1536,376,256,136,(w,h)=>{
   rect(0,0,w,h,'#fff8df')
   for(let i=0;i<16;i++){
     rect(16*i,0,8,h,'#c71c18a1')
     rect(0,8.5*i,w,4.25,'#c82a23aa')
   }
 })
 tile('shutter',1792,376,256,136,(w,h)=>{
   rect(0,0,w,h,'#524842')
   for(let i=0;i<23;i++){
     rect(0,i*6,w,4.6,'#86796d')
     rect(0,i*6,w,1,'#baaa9f')
   }
   fade(w,h,[[0,'#26171199'],[.27,'#fff6df05'],[1,'#2617115d']],true)
 })
 tile('floor',0,512,512,512,(w,h)=>{
   rect(0,0,w,h,'#947d61')
   for(let j=0;j<32;j++)for(let i=0;i<32;i++){
     const x=16*i,y=16*j
     const m=(j+1)%4,n=(i+1)%4,dark=m===1&&n===0||m===0&&n===1||m===2&&n===1||m===1&&n===2
     rect(x+.82,y+.85,14.8,14.8,dark?'#38271f':r()<.38?'#ded2b5':'#eee0c0')
     rect(x+1,y+1,14,1,'#ffffe043')
   }
   dust(w,h,854)
 })
 tile('silk',512,512,512,512,(w,h)=>{
   fade(w,h,[[0,'#946537'],[.14,'#d99951'],[.44,'#ebba67'],[.73,'#f4cc82'],[1,'#986641']])
   for(let i=0;i<1655;i++)rect(w*r(),h*r(),r()*6,r()*5,r()<.48?'#36231415':'#fffad319')
   const l=c.createRadialGradient(256,318,5,256,318,248)
   l.addColorStop(0,'#fff8cd');l.addColorStop(.35,'#ffdb889a');l.addColorStop(1,'#f5c17400')
   rect(0,0,w,h,l)
 })
 tile('tin',1024,512,512,512,(w,h)=>{
   rect(0,0,w,h,'#dbceba')
   for(let j=0;j<6;j++)for(let i=0;i<6;i++){
     let x=w*(i+.5)/6,y=h*(j+.5)/6
     for(let v of [42,37,30]){
       c.strokeStyle='#9c8f7b';c.lineWidth=1.4;c.strokeRect(x-v,y-v,v*2,v*2)
       c.strokeStyle='#f4e6d4';c.strokeRect(x-v+1.4,y-v+1.4,v*2,v*2)
     }
     for(let a=0;a<8;a++){
       let u=x+16*Math.cos(Math.PI*a/4),v=y+16*Math.sin(Math.PI*a/4)
       dot(u,v,6,7,'#c1b09b');dot(u+2,v+2,6,6,'#e0d4c4')
     }
   }
 })
 tile('bottles',1536,512,512,512,(w,h)=>{
   rect(0,0,w,h,'#261c16')
   for(let j=0;j<6;j++){
     let y=82+85*j
     rect(0,y-1,w,6,'#c2945c')
     for(let x=11;x<w;x+=29+r()*13){
       let t=31+23*r(),v=['#8d3927','#a65822','#815221','#23443a','#a18342','#4b6340'][r()*6|0]
       rect(x+6,y-t-14,8,18,v);rect(x+6,y-t-14,8,4,'#be9451')
       rect(x,y-t,22,t,v);rect(x+1,y-t*.77,20,t*.54,r()<.6?'#ecd499':'#ae4232')
       rect(x+3,y-t*.63,15,3,'#513126');rect(x+3,y-t,2,t,'#ffffff7c')
     }
   }
 })
 // Behind the Chemist sign. The pharmacy case has its own illumination
 // retained behind the three-dimensional bottles, brass brackets and jars.
 tile('alembic',0,1024,416,512,(w,h)=>{
   rect(0,0,w,h,'#301e12')
   const bottle=(x,y,u,t,i)=>{
     let col=['#492513','#857336','#70472d','#b6642b','#a43014','#a5783c','#35452a'][i%7]
     const l=x-u*.5
     rect(l,y-t*.715,u,t*.71,col)
     dot(x,y-t*.701,u*.494,t*.145,col)
     rect(x-u*.18,y-t,u*.36,t*.33,col)
     rect(x-u*.254,y-t,u*.508,t*.067,i%3?'#341918':'#815239')
     rect(l+1,y-.539*t,u-2,t*.389,['#fee0ad','#8b3b16','#f4d699','#35362a'][i%4])
     rect(l+.212*u,y-.452*t,u*.596,1.56,'#4e2217')
     for(let j=0;j<3;j++)rect(l+u*.274,y-t*.331+3*j,.452*u,1,'#694930')
     rect(l+u*.141,y-t*.689,u*.103,t*.562,'#ffeed1ae')
     rect(l+u*.685,y-t*.689,u*.105,t*.691,'#dba24099')
     dot(l+u*.258,y-t*.729,u*.104,1.7,'#fff5d2e0')
   }
   for(let j=0;j<4;j++){
     const y=125+j*128
     const g=c.createLinearGradient(0,y-123,0,y)
     g.addColorStop(0,'#714324');g.addColorStop(.23,'#b77439');g.addColorStop(.69,'#f2bb65');g.addColorStop(1,'#fff3a4')
     rect(4,y-125,w-8,118,g)
     for(let x=13;x<w-12;){
       const u=13+r()*18,x0=x+u*.5
       bottle(x0,y-4,u,41+r()*66,r()*27|0)
       x+=u+3+r()*9
     }
     rect(0,y,w,10,'#2f160c');rect(0,y-6,w,5,'#fff3bb');rect(0,y+2,w,1,'#a47639')
   }
   fade(w,h,[[0,'#2f110db5'],[.16,'#64201305'],[.77,'#a6693109'],[1,'#2f110b96']],true)
   dust(w,h,303)
 })
 tile('parquet',416,1024,512,512,(w,h)=>{
    rect(0,0,w,h,'#312016')
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=128*i,y=128*j
      c.save();c.translate(x+64,y+64);c.rotate((i+j)%2*Math.PI*.5)
      for(let a=-64;a<64;a+=16){
         rect(a+.5,-64,15,127,['#5e3524','#623929','#593428','#6a412d','#583227'][r()*5|0])
         for(let u=0;u<19;u++)rect(a+15*r(),r()*116-63,.7,r()*63,r()<.51?'#c182612e':'#190c081b')
      }
      c.restore()
    }
    for(let x of [128,384])for(let y of [128,384]){
      c.save();c.translate(x,y);c.rotate(Math.PI/4)
      rect(-23,-23,46,46,'#331d10');rect(-20,-20,40,40,'#e5b376')
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);dot(9,10,7,5,'#612f17');dot(12,9,4,4,'#efd39d')
      }
      dot(0,0,6,6,'#66381e');c.restore()
    }
 })
 tile('medallion',928,1024,256,256,(w,h)=>{
   rect(0,0,w,h,'#291a13')
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     c.save();c.translate(i*128+64,j*128+64)
     for(let j=0;j<4;j++){
       rect(-63,-64,126,3,'#6a4226');rect(-52,-53,104,2,'#543721')
       dot(0,41,27,14,'#583d25');dot(0,40,26,13,'#39261a')
       dot(43,42,8,9,'#825734');dot(45,43,7,8,'#382116')
       c.rotate(Math.PI/2)
     }
     for(let a of [33,30,26,23])dot(0,0,a,a,a%2?'#86562d':'#29190e')
     for(let a=0;a<8;a++){dot(0,11,3.6,8,'#744824');c.rotate(Math.PI/4)}
     c.restore()
   }
   dust(w,h,810)
 })
 tile('quilt',928,1280,256,256,(w,h)=>{
   rect(0,0,w,h,'#82502f')
   for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){
     if((i+j)%2!==0)continue
     const x=64*i,y=64*j
     c.save();c.translate(x,y);c.rotate(Math.PI*.25)
     let l=c.createRadialGradient(0,0,4,0,0,62)
     l.addColorStop(0,'#c39768');l.addColorStop(.7,'#af8259');l.addColorStop(1,'#895431')
     rect(-44,-44,88,88,l)
     for(let v=0;v<11;v++)dot(r()*70-35,r()*66-33,1.6,3.7,'#7d562f36')
     dot(-44,-44,3,3,'#392312')
     c.restore()
   }
   dust(w,h,1240)
 })
 tile('chemist',1184,1024,224,334,(w,h)=>{
   rect(0,0,w,h,'#17171a')
   c.strokeStyle='#e0dcc4';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14)
   c.fillStyle='#fbe8c5'
   c.beginPath();c.moveTo(112,25);c.lineTo(97,53);c.lineTo(103,73)
   c.bezierCurveTo(100,171,31,150,48,210)
   c.bezierCurveTo(62,256,161,256,176,210)
   c.bezierCurveTo(193,150,124,171,121,73)
   c.lineTo(127,53);c.closePath();c.fill()
   const color=c.createRadialGradient(113,178,4,113,178,74)
   color.addColorStop(0,'#ffdc99');color.addColorStop(.63,'#f19554');color.addColorStop(1,'#cd412d')
   dot(112,193,57,51,color);dot(84,171,6,12,'#fff1c9a2')
   text('CHEMIST',112,285,183,42,'#ffe073')
   dust(w,h,218)
 })
 tile('velour',1184,1358,224,178,(w,h)=>{
   for(let i=0;i<8;i++){
     let x=i*28
     for(let [a,d,tone] of [[0,28,'#68442d'],[1,19,'#adb18b'],[6,8,'#2c241c'],[16,2,'#be9858'],[23,2,'#efe1a3']])rect(x+a,0,d,h,tone)
   }
   dust(w,h,405)
 })
 tile('lattice',1408,1024,256,256,(w,h)=>{
   rect(0,0,w,h,'#a68454')
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const x=i*64,y=j*64
     rect(x+1,y+1,62,62,'#3a5548')
     dot(x+32,y+32,25,25,'#c5ad74');dot(x+32,y+32,17,17,'#5c5c3b')
     dot(x+32,y+32,10,10,'#dcb97b')
     for(let a of [7,57])for(let b of [7,57])dot(x+a,y+b,9,9,'#dfbd88')
   }
   fade(w,h,[[0,'#1a0e0989'],[.3,'#fff9de1a'],[1,'#211711a7']])
 })
 tile('damask',1408,1280,256,256,(w,h)=>{
   rect(0,0,w,h,'#bc8e5f')
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const x=i*64+32,y=j*64+32
     c.save();c.translate(x,y)
     for(let a=0;a<4;a++){
       dot(0,13,4,12,'#3d1b0e')
       dot(0,7,1.9,5,'#ba9467')
       dot(7,9,3.3,4,'#643815')
       c.rotate(Math.PI/2)
     }
     dot(0,0,5,5,'#422506')
     c.restore()
   }
   dust(w,h,771)
 })
 tile('chapel',1664,1024,384,512,(w,h)=>{
   fade(w,h,[[0,'#211708'],[.23,'#43513e'],[1,'#2d2713']])
   for(let i=0;i<95;i++)rect(r()*w,0,r()*5,r()*h,'#dbb06e19')
   dot(w/2,227,119,132,'#181e17');dot(w/2,227,114,127,'#886931')
   dot(w/2,227,112,125,'#1e2618')
   for(let i=0;i<15;i++)for(let a of [-1,1]){
      const x=w/2+a*(39+52*Math.sin(i*.22)),y=171+i*9
      c.save();c.translate(x,y);c.rotate(-a*.79);dot(0,0,4.5,14,'#c18748');c.restore()
   }
   text('A',w/2,229,103,144,'#dfb358','italic Georgia')
   text('C H E M I S T',w/2,385,235,30,'#c4a166','bold Georgia')
   dust(w,h,1368)
 })
 // Ting’s. Patterns for the small glazed vessels, enamel charms and
 // red paper decorations are original readings of the merchandise.
 tile('wares',0,1536,512,512,(w,h)=>{
   rect(0,0,w,h,'#473022')
   const palette=['#a6281c','#526d69','#ebc469','#c0362e','#947740','#537354','#30545a','#e6c484']
   for(let j=0;j<5;j++){
     let y=99+j*102
     for(let i=0;i<9;i++){
       let x=6+i*56,u=r()*21+26,t=r()*37+39,color=palette[r()*8|0]
       if((i+j)%3===0){
         dot(x+23,y-32,21,23,color)
         dot(x+23,y-33,16,16,'#efd29a')
         dot(x+23,y-32,8,8,color)
         for(let a=0;a<8;a++)dot(x+23+12*Math.sin(a*.786),y-32+12*Math.cos(a*.786),2,2,'#823e28')
         rect(x+8,y-11,31,9,'#9c6727')
       }else if(j===1||j===4){
         for(let v=0;v<(j===1?5:4);v++){
           const z=y-15*v-16
           rect(x,z,47,14,palette[r()*8|0])
           rect(x+1,z+1,44,2,'#f7d875')
           rect(x+17,z+6,21,5,'#f3e9cb')
           rect(x+24,z+8,12,1.5,'#a65c39')
         }
       }else{
         rect(x+17,y-t,14,t*.55,color)
         rect(x+13,y-t,23,7,'#dfac50')
         dot(x+22,y-t*.336,u*.46,t*.331,color)
         dot(x+22,y-t*.358,u*.39,7,'#f8d17e')
         dot(x+14,y-t*.458,2.5,5,'#ffefb6')
         rect(x+8,y-7,31,6,color)
       }
     }
     rect(0,y-2,w,7,'#832b19')
     rect(0,y-1,w,2,'#f4be6d')
     for(let i=0;i<3;i++)rect(38+154*i,y-3,31,8,'#f6dfb7')
   }
   dust(w,h,567)
 })
 for(let j=0;j<4;j++)tile('plate'+j,512+128*j,1536,128,128,()=>{
    rect(0,0,128,128,'#362111')
    const col=['#266675','#b83326','#754632','#8b7134'][j]
    dot(64,64,60,60,'#f2dbbe')
    dot(64,64,56,56,col);dot(64,64,49,49,'#f6ebca')
    for(let c1=0;c1<24;c1++)dot(64+53*Math.sin(c1*.262),64+53*Math.cos(c1*.262),2,2,'#fff4da')
    c.save();c.translate(64,64)
    for(let i=0;i<6;i++){
       c.rotate(Math.PI/3);dot(0,21,9,22,col);dot(1,20,5,17,'#e9cc95')
       dot(-13,31,5,7,'#617941')
    }
    dot(0,0,10,10,'#e9a645');dot(0,0,5,5,col);c.restore()
 })
 tile('ting',512,1664,512,139,(w,h)=>{
   fade(w,h,[[0,'#4e180f'],[.21,'#b72b17'],[.48,'#d13822'],[1,'#a12417']])
   text('T I N G ’ S   G I F T   S H O P',256,55,477,37,'#ffe5a5')
   text('18   DOYERS   STREET',256,99,244,21,'#f6c267','bold Georgia')
   dust(w,h,627)
 })
 tile('banner',512,1803,178,245,(w,h)=>{
   rect(0,0,w,h,'#961e16')
   c.strokeStyle='#ffdb68';c.lineWidth=3;c.strokeRect(10,9,w-20,h-17)
   for(let [i,t] of ['吉','祥','如','意'].entries())text(t,88,43+i*54,74,49,'#ffe074','bold "Microsoft YaHei",serif')
   dust(w,h,139)
 })
 tile('dolls',690,1803,334,245,(w,h)=>{
   rect(0,0,w,h,'#f1dfc6')
   text('TING’S',167,47,228,40,'#7e2a19','bold Georgia')
   text('G I F T  S H O P',167,86,228,20,'#32261d')
   text('PORCELAIN    ·    JADE',167,136,241,16,'#5e362a')
   text('PAPER    •    SILK    •    INCENSE',167,161,283,16,'#6a4338')
   text('18  Doyers Street',167,211,202,20,'#a83222','italic Georgia')
   for(let i=0;i<15;i++){
     const y=14+i*15
     for(let x of [17,318])dot(x,y,4.5,4.5,'#9b3521')
   }
 })
 // 12C Pell. The oak battens and cabinet doors share a grain page.
 tile('oak',1024,1536,256,512,(w,h)=>{
   rect(0,0,w,h,'#ba8757')
   for(let i=0;i<555;i++){
     let x=r()*w,y=r()*(h+317)-317,u=r()*6,t=r()*322
     c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-u,y+t*.279,x+u,y+t*.62,x,y+t)
     c.strokeStyle=i%3===0?'#46220b32':'#ffce8741';c.lineWidth=.59+1.3*r();c.stroke()
   }
   for(let i=0;i<5;i++){
     let x=w*r(),y=h*r()
     dot(x,y,4,25,'#67412435');dot(x,y,2,14,'#472a1240')
   }
 })
 tile('penny',1280,1536,256,256,(w,h)=>{
   rect(0,0,w,h,'#736d68')
   for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      const x=(i+.5)*w/12,y=(j+.5)*h/12
      dot(x,y,10.23,10.23,r()<.23?'#e5e0d5':'#faf3e7')
      dot(x-1,y-2,8,8,'#ffffff45')
   }
 })
 tile('ash',1280,1792,256,256,(w,h)=>{
   fade(w,h,[[0,'#a99f91'],[.136,'#e6e1d8'],[.571,'#f7f3eb'],[.858,'#efede6'],[1,'#ccbbb3']])
 })
 tile('pellSign',1536,1536,512,141,(w,h)=>{
    rect(0,0,w,h,'#232628')
    text('12 Pell',256,73,314,88,'#ebe6d8','bold Georgia')
    dust(w,h,101)
 })
 tile('care',1536,1677,172,260,(w,h)=>{
    rect(0,0,w,h,'#f5f1e7')
    text('12 Pell',86,32,117,31,'#202222','bold Georgia')
    for(let [i,t] of ['CUT','BEARD','STYLE','GROOMING','APPAREL'].entries()){
      rect(18,67+i*31,134,1,'#a9a7a0')
      text(t,86,82+i*31,133,14,'#222426')
    }
    text('12C   PELL   ST',86,238,121,14,'#9f371f')
 })
 tile('looking',1708,1677,340,371,(w,h)=>{
   fade(w,h,[[0,'#5b5042'],[.16,'#b5845a'],[.22,'#d0c8ba'],[.52,'#f3e8dc'],[1,'#b0a59c']])
   for(let i=0;i<41;i++){
     rect(119+(i%11)*11,116+Math.floor(i/11)*16,9,14,'#f9f5e9')
     if(i%3===0)rect(119+(i%11)*11,116+Math.floor(i/11)*16,9,3,'#46372c')
   }
   for(let i=0;i<9;i++)rect(0,7+i*7.8,340,4.35,'#473522')
   for(let x of [43,113,183,253])rect(x,24,57,6,'#fff9e9')
   rect(0,241,w,114,'#d6c7b5')
   rect(0,248,w,24,'#796554')
   rect(82,212,174,104,'#571f25')
   rect(89,214,155,89,'#86312d')
   rect(101,212,129,5,'#c5867f')
   rect(112,197,106,61,'#651e1c')
   rect(118,201,93,49,'#893832')
   rect(0,316,w,59,'#ab895d')
   for(let x of [47,68,222,246,269]){
     let y=242+45*r()
     rect(x,y,21,331-y,'#222728')
     rect(x,y+23,21,20,'#d1c6a7')
     rect(x+5,y-13,9,14,'#302924')
   }
   c.rotate(.358);rect(133,-90,32,535,'#fdf2e029');rect(213,-120,83,563,'#ffffff11')
 })
 tile('twelve',1536,1937,172,111,(w,h)=>{
   rect(0,0,w,h,'#ebe6db');text('12C',86,49,132,66,'#222424','bold Georgia')
   text('P E L L',86,94,117,15,'#222424')
 })
 phase(k,...jobs,function mountPaper(){
   if(k.shared.doyersInk){page.dispose();return}
   const ink=new T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0x947348,roughness:.568})
   k.night?.tint(ink,'store',.57)
   const signs=new T.MeshBasicMaterial({map:page})
   const bulb=new T.MeshBasicMaterial({color:0xffefd1})
   const metal=new T.MeshStandardMaterial({color:0xbebcb3,metalness:.529,roughness:.306})
   const glass=new T.MeshStandardMaterial({color:0x96afa9,transparent:true,opacity:.14,roughness:.159,depthWrite:false,side:T.DoubleSide})
   const pad=k.tex(128,128,g=>{
     const grad=g.createRadialGradient(64,64,0,64,64,64)
     for(let [p,a] of [[0,'fa'],[.14,'b3'],[.38,'60'],[.71,'1f'],[1,'00']])grad.addColorStop(p,'#ffffff'+a)
     g.fillStyle=grad;g.fillRect(0,0,128,128)
   })
   const halo=new T.MeshBasicMaterial({map:pad,color:0xffb454,depthWrite:false,transparent:true,opacity:.57,blending:T.AdditiveBlending,side:T.DoubleSide})
   const shadow=new T.MeshBasicMaterial({map:pad,color:0x140b07,transparent:true,opacity:.70,depthWrite:false,side:T.DoubleSide})
   for(let m of [bulb,glass,halo,shadow])m.userData.noShadow=true
   k.shared.doyersInk={cells,ink,signs,bulb,glass,metal,halo,shadow}
 })
}
function printing(k){
 const {cells,ink,signs,glass,halo,shadow,metal,bulb}=k.shared.doyersInk
 const T=k.T,M=new T.Matrix4(),E=new T.Euler(),S=new T.Vector3(),page=new T.PlaneGeometry(1,1)
 function art(key,x,y,z,w,h,yaw=0,light=false,pitch=0,roll=0){
   const [u,v,W,H]=cells[key]||[0,0,2048,2048],uv=page.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(u+(j%2?W-2:2))/2048,1-(v+(j<2?2:H-2))/2048)
   k.add(page,key===-1?shadow:key===-2?halo:key===-3?glass:light?signs:ink,M.makeRotationFromEuler(E.set(pitch,yaw,roll,'YXZ')).scale(S.set(w,h,1)).setPosition(x,y,z))
 }
 const light=(x,y,z,w,h,a=0,pitch=0)=>art(-2,x,y,z,w,h,a,false,pitch)
 const shade=(x,z,w,d,y=.016)=>art(-1,x,y,z,w,d,0,false,-Math.PI/2)
 const pane=(x,y,z,w,h,a=0)=>art(-3,x,y,z,w,h,a)
 function person(x,y,z,a,role='view',seat=0,gaze=0){
   const e=k.frame?.().elements
   if(!e||k.parent===k.scene)return
   ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,Math.atan2(e[8],e[10])+a,e[13]+y,seat,seat>0&&role==='diner',gaze,['clerk','diner','vocal'].includes(role),role])
 }
 function tileRoom(name,x,z,y,w,d,n,m,tin=false){
   const dw=w/n,dd=d/m
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     art(name,x+(i+.5-n*.5)*dw,y,z+(j+.5-m*.5)*dd,dw,dd,0,false,tin?Math.PI/2:-Math.PI/2)
 }
 return {art,light,shade,pane,person,tileRoom,metal,bulb,done:()=>page.dispose()}
}

// Both sides of Mott use the same paper, tea settings and soft highlights.
window.ChinatownCraft.prepare=printShop
window.ChinatownCraft.interior=printing
// Side-street fascia, shop depths and paper notices. The two pages for
// Doyers and Pell keep the existing shared ticket and lantern sheet.
function bendPaint(k){
 if(k.shared.bendSigns)return
 const {T}=k,r=k.rng(9334221),cells={},jobs=[]
 const map=k.tex(1024,1024,c=>{
   const gold='#efd293',cream='#f3e6cc',red='#9d201f',ink='#19201e'
   const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
   function text(msg,x,y,size,col,w,font='bold Arial'){
      c.fillStyle=col;c.font=font.replace(' ',' '+size+'px ')
      c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y,w)
   }
   function tile(name,x,y,w,h,bg,fn){
     cells[name]=[x+2,y+2,w-4,h-4]
     jobs.push(function printedCard(){
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
       box(0,0,w,h,bg)
       fn(w,h)
       for(let n=0;n<w*h/316;n++)box(w*r(),h*r(),.35+3.5*r()**3,.67+1.4*r(),r()>.5?'#17171a31':'#ffdab32c')
       c.restore()
     })
   }
   const frontage=[
    ['sanur','#0c633e',gold,'印 尼 美 食','Malaysian & Indonesian Cuisine'],
    ['hong','#a83e34',cream,'新 香 港  理 髮 店','NEW HONG KONG BARBER SHOP'],
    ['toy','#e2a421',red,'玩 具 蘋 果 美 容 美 髮 院','TOY APPLE  •  BEAUTY & BARBER SALON'],
    ['tina','#167780',gold,'新 安 職 業 介 紹 所','TINA EMPLOYMENT AGENCY'],
    ['new','#e7ac27',red,'新 中 國 髮 廊','New China Beauty Salon'],
    ['fan','#e4e2d8',ink,'A N Y F A N','D O Y E R S   S T R E E T'],
    ['shave','#fcf3dc','#732534','香 港 美 容 院','HONG KONG BEAUTY SALON'],
    ['vacant','#f4f3ea','#b31c1b','店 鋪 出 租','STORE FOR RENT']
   ]
   for(const [j,[name,bg,t,han,en]] of frontage.entries())tile(name,j%2*512,Math.floor(j/2)*96,512,96,bg,()=>{
      const g=c.createLinearGradient(0,0,0,96)
      for(let [p,col]of [[0,'#3c26189e'],[.123,'#fffff13c'],[.622,'#ece5c700'],[.971,'#26190d56']])g.addColorStop(p,col)
      box(0,0,512,96,g)
      if(j===0){
         text('SanuRia',173,36,57,cream,301,'italic Georgia')
         text(han,402,36,27,t,177,'bold SimSun,serif')
         text('18 B',49,77,16,cream,52)
         text(en,270,77,19,t,298)
      }else{
         text(han,256,32,j===5?31:44,t,j===2?446:381,j===5?'normal Arial':'bold SimSun,serif')
         text(en,256,75,j===5?12:25,[2,4].includes(j)?ink:t,443,j===4?'normal Arial':'bold Arial')
      }
   })
   const plates=[
     ['take','#145336','#efeace','SanuRia','LUNCH',['Chicken satay','Beef rendang','Char kway teow','Laksa soup']],
     ['trim','#123256','#e7f5ef','理 髮','CUT & STYLE',['HAIRCUT','SHAVE','COLOR','SHAMPOO']],
     ['notice',cream,ink,'營 業','HOURS',['MON – FRI','10:00 – 8:00','SAT – SUN','10:00 – 7:00']],
     ['open','#0b1021','#f6423b','O P E N','歡 迎 光 臨',['CASH','VISA','MASTER CARD']],
     ['pay','#14306a','#eaf5ff','ATM','現 金',['24 HRS','CASH']],
     ['job',cream,red,'請 人','HELP WANTED',['RESTAURANTS','FULL TIME','PART TIME','詢問']],

   ]
   for(let [i,[name,bg,fg,han,en,lines]] of plates.entries())tile(name,i*128,384,128,192,bg,()=>{
      c.strokeStyle=fg;c.lineWidth=1.36;c.strokeRect(6,6,116,180)
      c.shadowColor=fg;c.shadowBlur=i===3?7:0
      text(han,64,35,i===4?33:25,fg,109,i?'bold SimSun,serif':'italic Georgia')
      text(en,64,69,15,fg,110)
      box(17,84,94,1,fg)
      lines.forEach((n,j)=>text(n,64,101+j*21,11,fg,109))
   })
   tile('vertical',768,384,61,192,'#174331',()=>{
      for(let [j,ch]of [...'SanuRia'].entries())text(ch,31,17+23*j,26,cream,49,'italic Georgia')
      text('18 B',31,178,9,gold,44)
   })
   tile('seal',829,384,128,128,'#811c0e',()=>{
      text('南 華',64,38,43,'#faca46',105,'bold SimSun,serif')
      text('茶 室',64,89,42,'#faca46',104,'bold SimSun,serif')
      box(13,62,102,4,'#eec455')
   })
   tile('sticker',957,384,67,88,'#f1e4cf',()=>{
      text('現金',33,24,22,'#a7171d',59,'bold SimSun,serif')
      text('CASH',33,49,16,'#401b16',54)
      text('ONLY',33,68,15,'#401b16',54)
   })
   tile('meter',957,472,67,104,'#efe9db',()=>{
      text('衛 生',34,18,13,'#27577b',53,'bold SimSun,serif')
      text('A',34,61,56,'#175792',56)
      box(7,89,54,6,'#262c32')
   })
   tile('rub',829,512,128,64,'#b42b1c',()=>{
      for(let n=0;n<452;n++){
         const u=r()*128,v=64-64*r()**3
         box(u,v,.45+6.71*r()**3,1+r()*2,r()>.3?'#521f148c':'#daba9174')
      }
      box(0,59,128,5,'#46181074')
   })
   tile('upper',0,576,512,96,'#681524',()=>{
      text('莎 莎',256,20,23,gold,116,'bold SimSun,serif')
      text('美 髮 纖 體 中 心',256,50,29,cream,237,'normal SimSun,serif')
      text('13 DOYERS ST    /    2 FL                       SA SA BEAUTY & SKIN CARE',259,78,15,cream,467)
   })
   tile('side',512,576,256,96,'#14523d',()=>{
      text('SanuRia',128,36,45,cream,223,'italic Georgia')
      text('MALAYSIAN   •   INDONESIAN',128,76,16,gold,231)
   })
   tile('staple',768,576,256,96,'#86152a',()=>{
      text('莎 莎    美 容 院',128,29,26,cream,213,'bold SimSun,serif')
      text('13 DOYERS STREET   2 FL',128,68,17,gold,227)
   })
   tile('room',0,672,512,352,'#231911',()=>{
      const g=c.createLinearGradient(0,0,0,352)
      for(let [p,col]of [[0,'#171718'],[.187,'#6e4a2b'],[.699,'#594229'],[1,'#241813']])g.addColorStop(p,col)
      box(0,0,512,352,g)
      for(let j=0;j<5;j++){
         const x=j*104
         box(x,12,101,77,'#b69056');box(x+4,16,93,69,'#35322d')
         text(['飯','湯','麵','菜','茶'][j],x+50,33,18,cream,52,'bold SimSun,serif')
         for(let n=0;n<5;n++)box(x+16,49+n*7,52+r()*20,1.37,'#dec897')
      }
      box(0,94,512,7,'#ffdc9c')
      for(let j=0;j<3;j++){
         let y=146+j*48
         box(0,y,512,6,'#281811')
         for(let x=0;x<512;x+=11+r()*11){
            const h=21+r()*12
            box(x,y-h,12,h,['#d4a565','#565639','#983d21','#82794a'][Math.floor(r()*4)])
            box(x+3,y-h-7,5,8,'#66402c')
            box(x,y-h+8,12,9,r()>.36?'#d5c898':'#88261d')
            box(x+2,y-h,1.05,h-2,'#fff3c758')
         }
         box(0,y-1,512,1.8,'#efa96c')
      }
      for(let x=0;x<512;x+=89)box(x,106,7,148,'#392c1c')
      box(0,254,512,12,'#94673e')
      for(let i=0;i<37;i++)box(i*14,267,12,83,r()>.48?'#623f2c':'#674732')
   })
   tile('salon',512,672,512,352,'#866344',()=>{
      for(let x=0;x<512;x+=26)box(x,0,1,352,'#382a1e66')
      for(let j=0;j<3;j++){
         const x=j*171
         box(x+9,50,153,163,'#44362e')
         const g=c.createLinearGradient(x+14,53,x+135,205)
         for(let [u,col]of [[0,'#818178'],[.391,'#676958'],[.457,'#8d877a'],[1,'#4b4944']])g.addColorStop(u,col)
         box(x+14,54,143,149,g)
         box(x+23,62,121,7,'#fff5cc');box(x+23,74,94,2,'#b5cccf')
         box(x+47,137,72,30,'#675341')
         box(x+71,98,7,100,'#29242156')
         for(let n=0;n<8;n++){
           const a=x+21+16*n,b=12+r()*16
           box(a,197-b,8,b,['#ddc682','#c8c7b1','#843f24','#706546'][n%4])
           box(a+2,193-b,4,6,'#222425')
         }
         box(x,209,171,12,'#251d14')
         for(let y=0;y<3;y++){
           box(x+8,224+33*y,151,31,'#60432b')
           box(x+67,231+33*y,35,3,'#c7a965')
         }
         box(x+27,25,119,8,'#f9ddaf')
      }
   })
 },true)
 phase(k,...jobs,function publishDoyers(){
   if(k.shared.bendSigns){map.dispose();return}
   map.needsUpdate=true;map.anisotropy=8
   const ink=new T.MeshStandardMaterial({map,roughness:.62,emissiveMap:map,emissive:0x706052})
   const counter=new T.MeshBasicMaterial({map,color:0xd4c4b5})
   const clear=new T.MeshBasicMaterial({color:0x9facb2,transparent:true,opacity:.187,depthWrite:false})
   const enamel=new T.MeshStandardMaterial({color:0xcdcabd,metalness:.263,roughness:.379})
   k.night?.tint(ink,'sign',.654)
   clear.userData.noShadow=true;ink.userData.noShadow=true
   k.shared.bendSigns={cells,ink,counter,clear,enamel}
 })
}

function build(k,b,lod=0){
 if(lod<2&&!k.shared.pellStreet)phase(k,function streetLettering(){finishes(k)})
 if(!lod&&!k.shared.pellPaper)phase(k,function doorMarkers(){k.shared.pellPaper??=stationer(k)})
 if(!lod&&!k.shared.bendSigns)phase(k,function storefrontPrints(){bendPaint(k)})
 phase(k,function blocks(){construct(k,b,lod)})
}
function construct(k,b,lod){
 const {T,group:G,box:B,plane:P,rod:R}=k,near=!lod,D=Math.PI/2,r=k.rng(4181)
 const skin=lod<2?k.shared.pellStreet:null
 const V=T.Vector3,roofs=k.rng(8130)
 const {card,ticket,silk,wire,pipe,plate,rail,post,raised}=window.ChinatownCraft(k,skin,near)
 // Metric labels and glazing share a renderer batch per finish.
 const sheet=near?k.shared.bendSigns:null,cardGeo=near?new T.PlaneGeometry():null
 const matrix=new T.Matrix4(),scale=new V(),tilt=new T.Euler()
 function print(key,x,y,z,w,h,yaw=0,rx=0){
    const {ink,clear,counter,cells}=sheet,uv=cardGeo.attributes.uv
    const depth=key==='room'||key==='salon',a=key&&cells[key]
    for(let j=0;j<4;j++){
       if(!a)uv.setXY(j,j%2?1:-1,1)
       else uv.setXY(j,(a[0]+j%2*a[2])/1024,1-(a[1]+(j>>1)*a[3])/1024)
    }
    const glass=k.shared.walkRetail?.glass||clear
    k.add(cardGeo,a?(depth?counter:ink):glass,matrix.makeRotationFromEuler(tilt.set(rx,yaw,0,'YXZ')).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 function foot(x,y,z,w,d){
    const {shadow}=k.shared.doyersInk
    P(x,y,z,w,d,shadow,0,-D)
 }
 function roller(x,y,z,w,h,shade){
    const n=Math.ceil(h/.059)
    B(x,y,z,w,h,.091,shade)
    for(let j=0;j<n;j++)P(x,y-h*.5+h*(j+.5)/n,z+.054,w-.025,.012,0x393332)
    for(let t of [-1,1])post(x+t*(w*.5-.027),y,z+.047,.061,h,.078,0x514d46)
    rail(x,y-h*.5,z+.058,w,.068,.109,0x615a50)
    for(let s of [-1,1])B(x+s*(w*.5-.186),y-h*.5+.063,z+.105,.093,.109,.036,0x434344)
 }
 function barber(x,y,z){
    const {bulb}=k.shared.doyersInk,M=sheet.enamel
    const red=0xd43121,blue=0x2857b6
    for(let side of [-1,1]){
       const h=y+.446*side
       B(x,h,z-.185,.092,.061,.389,iron)
       R(x,h-.086,z,x,h+.086,z,.122,M,10)
       R(x,h-.039,z,x,h+.039,z,.13,0x1a1a1b,10)
    }
    R(x,y-.397,z,x,y+.4,z,.094,bulb,10)
    // Alternating helices wrap the cylinder and follow its highlights.
    for(let j=-1;j<=2;j++){
       const tint=j%2===0?red:blue
       for(let n=0;n<12;n++){
          const u=n*Math.PI/6,t=j*.224-.311+n*.035
          if(t<-.363||t>.317)continue
          B(x+.093*Math.sin(u),y+t,z+.093*Math.cos(u),.059,.092,.013,tint,u,0,.55)
       }
    }
    R(x,y+.506,z,x,y+.587,z,.091,bulb,8)
    k.night?.light(x,y,z+.031,0xffddd6,.301,'store')
 }
 function blackboard(x,sign,lean=1){
    G(x,.018,.458,.074*lean,()=>{
       B(0,.551,.009,.487,1.038,.086,0x534134,0,-.148)
       print(sign,0,.563,.061,.436,.886,0,-.148)
       B(0,.552,-.147,.461,1.061,.038,0x67503c,0,.15)
       for(let s of [-1,1]){
          B(s*.23,.578,.02,.026,1.168,.086,0x9e764f,0,-.148)
          B(s*.23,.379,-.066,.023,.015,.227,iron)
       }
       foot(0,.012,-.056,.917,.633)
    })
 }
 function mailbox(x){
   B(x,.431,.34,.069,.887,.071,0x656461)
   B(x,.921,.317,.354,.456,.291,0x1c4796)
   B(x,.948,.476,.307,.164,.034,0x5683bc)
   B(x,1.062,.476,.271,.036,.054,0x242629)
   B(x,.737,.484,.268,.057,.051,0xe9e0c0)
   for(let i=0;i<3;i++)P(x,.899+i*.049,.504,.232,.021,0xe0d7bd)
 }
 function airBox(x,y,z,w){
    const {art}=inkKit()
    B(x,y,z,w,.424,.443,0xb6afa0)
    art('grille',x-w*.074,y,z+.231,w*.707,.362)
    B(x+w*.36,y,z+.228,.041,.389,.022,0x706656)
    B(x+w*.27,y-.054,z+.239,.03,.136,.018,iron)
    for(let s of [-1,1])pole(x+s*w*.362,y-.552,z-.182,x+s*w*.362,y-.212,z+.172,.021,0x625341)
 }
 let printed
 function inkKit(){return printed??=printing(k)}

 // The wall at Pell carries temporary art. Use an original flying
 // crane against ochre and cobalt shapes with lost paint at the base.
 function redReturn(key,w){
    const {enamel}=sheet
    B(0,1.568,.09,w,3.511,.224,0x984737)
    B(0,.081,.168,w,.204,.111,0x785143)
    if(key==='wall'){
       if(!sheet.flight){
          const map=k.tex(512,256,c=>{
             c.fillStyle='#f4cb44';c.fillRect(0,0,512,256)
             const path=(coords,col)=>{
                c.fillStyle=col;c.beginPath()
                for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
                c.closePath();c.fill()
             }
             path([0,113,131,218,293,128,512,201,512,256,0,256],'#337686')
             path([0,242,174,219,251,242,471,151,512,169,512,256,0,256],'#248ea3')
             path([48,46,145,65,231,128,178,64,317,160,188,194,132,163,176,159,91,124,145,136,49,83,128,111],'#1c2323')
             path([41,23,167,79,265,167,207,153,132,108,222,166,87,117,176,135,38,65,133,86],'#f3ede1')
             path([174,168,281,130,383,116,409,69,448,71,487,99,446,92,401,134,357,143,311,174,257,184,117,222],'#171e23')
             path([160,193,270,144,391,123,416,73,440,78,400,124,393,131,351,136,296,163,237,171],'#f6f2dd')
             path([404,73,420,59,442,64,452,78,430,74],'#9c1114')
             path([6,226,184,194,88,217,343,241,178,225,0,245],'#e7d0a4')
             const rnd=k.rng(7131)
             for(let y=0;y<256;y+=9){
                c.fillStyle='#2d1d0e48';c.fillRect(0,y,512,1.01)
                for(let x=0;x<512;x+=25)c.fillRect(x+(y%2?12:0),y,.91,9)
             }
             for(let j=0;j<2784;j++){
                const y=256*(1-rnd()**3)
                c.fillStyle=j%3?'#a55b3c69':'#26170d4b';c.fillRect(rnd()*512,y,1+rnd()*4,1+rnd()*1.7)
             }
          })
          sheet.flight=new T.MeshStandardMaterial({map,roughness:.88})
       }
       P(0,1.53,.212,w-.113,2.598,sheet.flight)
       B(0,2.891,.253,w+.021,.07,.165,0x672d28)
       return
    }
    const u=-w*.319
    roller(u,1.284,.244,1.666,2.626,0x722a1d)
    B(u,2.721,.283,1.877,.186,.384,0x702c25)
    for(let i of [-1,1])post(u+.876*i,1.293,.186,.097,2.69,.349,0x8b3024)
    B(w*.123,.846,.297,1.271,1.839,.286,0x4d4841)
    B(w*.123,1.33,.396,1.11,2.433,.139,0x88332b)
    B(w*.123,2.629,.354,1.321,.174,.436,0x672c28)
    P(w*.123,1.567,.475,.694,.772,0xbda182)
    print('notice',w*.123,1.569,.483,.606,.684)
    B(w*.213,1.174,.489,.029,.441,.071,enamel)
    B(w*.386,.417,.289,.388,.854,.353,0x343538)
    print('vacant',w*.386,.59,.479,.31,.128)
    R(w*.393,.854,.277,w*.393,.927,.277,.191,0x666762,9)
    P(-1.03,1.491,.219,.391,.651,0x8ca492)
    print('notice',-1.03,1.464,.228,.264,.41)
    for(let x of [-w*.456,w*.43]){
      R(x,.004,.537,x,.704,.537,.059,0xe3b337,8)
      R(x,.686,.537,x,.739,.537,.067,0xbd8b23,8)
      foot(x,.009,.537,.415,.463)
    }
 }
 function bendShop(key,w){
    const {art,person,bulb}=inkKit()
    const blade=sheet.enamel,black=0x20211f,milk=0xe7d3b5
    const red=0x98372e,stone=0xa49b8c
    const sanur=key==='18b',newHong=key==='18a',any=key==='19b'
    const job=key==='17d',beauty=key==='15d',toy=key==='16d'||key==='16a'
    const salon=beauty||toy||newHong
    const fascia=sanur?'sanur':newHong?'hong':any?'fan':job?'tina':beauty?'new':key==='16d'?'toy':'shave'
    const d=key==='18b'||key==='18a'?2.688:2.187
    const material=sanur?0x314632:any?0x333331:job?0x405859:beauty?0x887e68:0x574238
    // Cover the reveal up to the solid wall. Front glass is set behind
    // the roller track, with enough true depth for the barber chairs.
    B(0,2.767,-.067,w+.014,.432,.214,black)
    B(0,1.295,-d-.083,w,2.633,.147,0x463132)
    B(0,.011,-d*.5,w,.058,d+.126,0x898176)
    B(0,2.556,-d*.5,w,.087,d+.167,0xa88c6a)
    B(0,.036,.212,w,.086,.43,stone)
    B(0,-.102,.186,w,.194,.336,0x625d53)
    for(let s of [-1,1]){
       B(s*(w*.5-.036),1.328,-d*.5,.126,2.694,d+.102,0x635347)
       B(s*(w*.5-.139),1.346,.089,.214,2.718,.226,stone)
       B(s*(w*.5-.134),2.482,.187,.178,.219,.153,iron)
    }
    print(salon?'salon':'room',0,1.286,-d+.003,w-.138,2.468)
    for(let i of [-1,1]){
       B(i*w*.237,2.493,-d*.534,w*.337,.037,.057,bulb)
       B(i*w*.237,2.458,-d*.462,w*.291,.022,.027,0x736250)
    }
    const door=any||job||toy?1:-1,u=door*(w*.5-.857),mid=-door*.591
    const width=w-1.725,hw=width*.5
    for(let s of [-1,1])post(u+.578*s,1.331,.072,.085,2.646,.166,material)
    B(u,.173,.091,1.116,.207,.152,material)
    B(u,1.136,.115,1.139,.078,.081,material)
    B(u,2.219,.068,1.14,.083,.172,material)
    B(u+door*.382,1.106,.234,.041,.586,.045,blade)
    for(let y of [.867,1.303])B(u+door*.382,y,.168,.044,.029,.139,blade)
    print(null,u,1.386,.089,1.112,2.272)
    print('notice',u+.034,1.56,.124,.233,.277)
    plate(u,2.374,.081,parseInt(key))
    rail(mid,.286,.105,width,.354,.169,material)
    rail(mid,.494,.163,width,.056,.26,blade)
    let n=Math.max(2,Math.round(width/1.224))
    for(let j=1;j<n;j++)post(mid+width*(j/n-.5),1.545,.092,.048,2.107,.143,material)
    print(null,mid,1.562,.104,width,2.096)
    B(0,2.613,.133,w,.223,.352,material)
    B(0,2.518,.255,w,.053,.216,blade)
    if(sanur){
       for(let j=0;j<2;j++){
          const v=mid+hw*(j-.5)*.839
          B(v,.593,-.785,.744,.049,.528,0xcbbea8)
          B(v,.333,-.808,.094,.527,.154,iron)
          R(v,.612,-.693,v,.768,-.693,.041,red,7)
          B(v-.172,.637,-.764,.188,.023,.126,milk,.103)
          B(v+.209,.603,-1.142,.372,.456,.116,0x8f5e3f)
       }
       B(mid,.887,-1.86,width,.368,.429,0xa39e8c)
       B(mid,1.094,-1.841,width,.057,.524,0xd6d4c7)
       B(mid+.295,1.259,-1.821,.329,.264,.221,0x46342b)
       B(mid+.285,1.305,-1.706,.247,.117,.033,0x77949a)
       print('take',mid+.974,1.332,.121,.511,.688)
       print('open',mid,1.132,.139,.572,.361)
       print('meter',u,1.182,.212,.144,.21)
       blackboard(mid+.732,'take')
       if(!k.eco)person(mid-.312,.043,-2.302,.023,'clerk')
    }else if(salon||any){
       const n=Math.max(1,Math.round(width/1.381))
       for(let j=0;j<n;j++){
          const x=mid+width*((j+.5)/n-.5),t=-1.308+.104*Math.sin(j)
          const wall=any?0x5e5143:j%2?0x81251d:0x302b2b
          R(x,.067,t,x,.114,t,.237,blade,9)
          R(x,.113,t,x,.47,t,.058,blade,6)
          B(x,.5,t,.498,.107,.416,wall)
          B(x,.728,t+.195,.477,.465,.098,wall,0,.109)
          B(x,1.029,t+.212,.221,.142,.079,wall,0,.11)
          for(let t2 of [-1,1])B(x+t2*.26,.679,t,.054,.059,.376,black)
          P(x,.052,t,.848,.815,k.shared.doyersInk.shadow,0,-D)
       }
       print('trim',mid-.527,1.191,.133,.336,.497)
       if(!k.eco&&(beauty||newHong)){
          person(u,.042,-1.608,1.233,'clerk')
          if(beauty){
             const t=Math.floor(n*.5)
             person(mid+width*((t+.5)/n-.5),.042,-1.308+.104*Math.sin(t),Math.PI,'diner',.554)
          }
       }
       if(!any)barber(u-door*.523,1.727,.473)
       if(newHong||beauty){
          B(mid+.693,.693,.271,.391,.978,.236,0x1d456f)
          print('pay',mid+.693,.704,.397,.339,.839)
       }
       if(any)blackboard(mid,'trim',-1)
    }else{
       for(let i=0;i<n;i++){
          const u=mid+width*((i+.5)/n-.5)
          for(let j=0;j<3;j++)print(j===1?'job':'notice',u,.964+.369*j,.139,.291,.307)
       }
       B(mid,1.03,-.693,width,.196,.459,0x936144)
       print('job',u,1.925,.129,.389,.218)
       mailbox(mid+.681)
    }
    const stand=sanur?.837:any?.715:toy?.576:.504
    const col=sanur?0x144b34:any?0xd9d7cd:job?0x206965:beauty?0xd2983f:0x874138
    B(0,3.069,stand*.484,w,.877,stand,col)
    print(fascia,0,3.071,stand+.011,w-.046,.829)
    rail(0,3.497,stand*.55,w,.051,stand+.09,blade)
    rail(0,2.631,stand*.59,w,.041,stand+.09,iron)
    B(0,2.59,stand*.579,w-.368,.031,.057,bulb)
    for(let s of [-1,1])B(s*(w*.5-.034),3.056,stand,.049,.846,.042,0x656051)
    if(sanur){
       for(let s of [-1,1])print('side',s*(w*.5+.006),3.075,.456,.688,.719,s*D)
       const x=-w*.462,mast=w*.424
       for(let dy of [3.791,5.337])B(mast,dy,.462,.051,.036,.936,iron)
       B(mast,4.568,.922,.156,1.855,.613,col)
       for(let t of [-1,1])print('vertical',mast+t*.084,4.571,.921,.548,1.722,t*D)
       for(let j=0;j<4;j++){
          B(x,.172+j*.173,.297,.464,.169,.338,j===2?0xab815f:0xaba48e,.081*j)
          P(x,.194+j*.173,.477,.114,.061,0x683c2b)
       }
    }
    if(job){
       B(w*.394,3.896,.293,.897,.613,.192,0x754431)
       print('job',w*.394,3.896,.397,.791,.542)
    }
    if(!k.eco){
       rail(mid,2.371,.137,width,.046,.084,material)
       for(let [p,s]of [[1,.066],[-1,.129]]){
          const x=p*(w*.5-.239)
          wire([x,3.424,.011],[x,3.711,.137],.012)
          wire([x,3.711,.137],[x-.712*p,3.535,stand*.912],.013)
          B(x,.226,.213,s,.278,.098,0x555345)
       }
    }
    k.night?.shop(0,2.389,.823,w,job||toy?0xf3f8ff:0xffebbf,.64)
 }
 // The lamp has a stepped concrete shoe, a shepherd's crook in the
 // upper third and a suspended red bell. Keep the curb open beside it.
 function lamp(){
    G(3.115,0,20.227,-.035,()=>{
       const sand=0x93826e,red=0xb63421,ring=0x6f5141
       const {bulb}=inkKit()
       R(0,-.023,0,0,.18,0,.179,0x766c5d,9)
       R(0,.18,0,0,.99,0,.149,sand,10)
       R(0,.971,0,0,1.103,0,.179,0x65523f,9)
       R(0,1.101,0,0,4.967,0,.096,0xc1b198,9)
       foot(0,.012,0,.788,.713)
       for(let h of [.204,.919,1.532,2.119,3.947,4.837])
         R(0,h,0,0,h+.067,0,h<1?.151:.122,ring,10)
       B(-.173,1.367,0,.143,.324,.236,0x544e45)
       P(-.167,1.392,-.127,.081,.113,paperTone,Math.PI)
       const px=t=>[-1.842+1.842*Math.cos(t*D),4.865+1.588*Math.sin(t*D),0]
       const pts=Array.from({length:10},(_,i)=>px(i/9))
       for(let i=1;i<pts.length;i++)R(...pts[i-1],...pts[i],.066,0xb7aa97,7)
       R(-1.843,6.453,0,-2.421,6.453,0,.068,0xb7aa97,7)
       R(-2.329,6.094,0,-2.329,6.647,0,.043,ring,8)
       for(let dy of [6.268,6.488,6.569])
         R(-2.329,dy,0,-2.329,dy+.042,0,.084,0xb76c36,9)
       const a=-2.329
       const profile=[[0,.15],[.115,.108],[.161,-.054],[.231,-.163],[.339,-.192],[.398,-.183],[.373,-.239],[.197,-.223],[.133,-.173],[0,-.172]]
       const g=new T.LatheGeometry(profile.reverse().map(v=>new T.Vector2(...v)),16).translate(a,6.051,0)
       k.add(g,red)
       R(a,5.794,0,a,5.836,0,.376,0x7b4530,16)
       R(a,5.651,0,a,5.795,0,.116,bulb,10)
       R(a,5.613,0,a,5.674,0,.089,bulb,9)
       k.night?.light(a,5.697,0,0xffc470,.937,'lantern')
       wire([0,4.861,0],[.672,5.131,.243])
    })
 }
 const paperTone=0xdad4c4
 function clips(x,z,X,Z,y,sag,n=4){
    const {bulb}=inkKit()
    const pt=t=>[x+(X-x)*t,y-4*t*(1-t)*sag,z+(Z-z)*t]
    let last=pt(0)
    for(let i=0;i<n;i++){
       const at=pt((i+.5)/n)
       wire(last,at,.009)
       last=at
       const [u,h,v]=at
       R(u,h,v,u,h-.11,v,.021,iron,5)
       R(u,h-.113,v,u,h-.172,v,.038,bulb,7)
    }
    wire(last,pt(1),.009)
 }
 function pole(x,y,z,X,Y,Z,a,m){
   const l=Math.hypot(X-x,Y-y,Z-z)
   if(l>.0001)B((x+X)/2,(y+Y)/2,(z+Z)/2,a,a,l,m,Math.atan2(X-x,Z-z),-Math.asin((Y-y)/l))
 }
 function rooftop(points,h,c){
   const xmin=Math.min(...points.map(p=>p[0])),xmax=Math.max(...points.map(p=>p[0]))
   const zmin=Math.min(...points.map(p=>p[1])),zmax=Math.max(...points.map(p=>p[1]))
   function contains(x,z){
     let inside=false
     for(let i=0,j=points.length-1;i<points.length;j=i++){
       const [a,b]=points[i],[u,v]=points[j]
       if((z>b)!==(z>v)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
     }
     return inside
   }
   const used=[]
   for(let i=0;i<16&&used.length<3;i++){
     let x=xmin+(xmax-xmin)*roofs(),z=zmin+(zmax-zmin)*roofs(),radius=used.length?.94:1.52
     if(used.some(([a,b])=>Math.hypot(a-x,b-z)<3.34))continue
     if(![[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].every(([u,v])=>contains(x+u*radius,z+v*radius)))continue
     G(x,h,z,0,()=>{
       if(!used.length){
         B(0,.86,0,2.17,1.74,2.53,c)
         B(0,1.78,0,2.32,.12,2.71,0x635e53)
         P(0,.767,1.273,.86,1.535,0x534d42)
       }else if(used.length===1){
         B(0,.42,0,1.44,.8,.97,0x95938c)
         P(0,.824,0,1.15,.75,0x444340,0,-D)
         B(0,.18,.59,1.34,.19,.41,0x656964)
       }else{
         B(0,.62,0,.79,1.26,.67,c)
         B(0,1.25,0,.89,.115,.73,stone)
         B(.16,1.44,0,.25,.38,.35,terra)
       }
     })
     used.push([x,z])
   }
 }
 function shell(points,h,c,bin){
   const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-D).translate(0,h,0)
   k.add(g,[0x575452,0x676661,0x706a66,0x85827b][points.length%4])
   if(near)rooftop(points,h,c)
   const vertexColor=new T.Color(c)
   for(let i=0;i<points.length;i++){
     const [x,z]=points[i],[u,v]=points[(i+1)%points.length],l=Math.hypot(u-x,v-z)
     if(l<.004)continue
     let yaw=-Math.atan2(z-v,x-u)
     if(lod===2){P((x+u)/2,h/2-.7,(z+v)/2,l,h+1.4,c,yaw);continue}
     const shop=near&&openRooms[bin]
     const cut=near&&((bin===1001712&&i===5)||(bin===1001700&&(i===3||i===4))||(bin===1077441&&i<2))
     const low=cut?2.578:shop&&(shop.wrap?i>=shop.a:shop.a<shop.b?i>=shop.a&&i<shop.b:i>=shop.a||i<shop.b)?shop.head:-1.4
     const wall=new T.PlaneGeometry(l,h-low).rotateY(yaw).translate((x+u)/2,(h+low)/2,(z+v)/2),uv=wall.attributes.uv,col=[]
     for(let j=0;j<4;j++){
        uv.setXY(j,uv.getX(j)*l/2.59,(uv.getY(j)*(h-low)+low+1.4)/2.59)
        const tint=j<2?1.03:.74
        col.push(vertexColor.r*tint,vertexColor.g*tint,vertexColor.b*tint)
     }
     wall.setAttribute('color',new T.Float32BufferAttribute(col,3))
     k.add(wall,skin.brick)
   }
 }

 function teaParlor(w){
   const {art,light,shade,pane,person,tileRoom,metal,bulb,done}=printing(k),PI=Math.PI
   const smoke=0x3b2820,pale=0xf3e5c9,walnut=0x5b3326,silver=0xbeb4a5,yellow=0xe4aa2f,
    ox=0x67251c,vinyl=0xc33525,black=0x241c1a,clay=0xab4128,steel=0x6d6560
   const L=-3.237,U=4.214,X=(U+L)/2,W=U-L,d=11.765
   function leaves(x,y,z,h){
     R(x,y,z,x,y+.201,z,.133,clay,10)
     R(x,y+.177,z,x,y+.224,z,.147,pearl,10)
     R(x,y+.216,z,x,y+.23,z,.124,smoke,9)
     for(let i=-4;i<=4;i++){
       const a=i*Math.PI*.74,sy=h*(.56+.39*Math.cos(i*1.54)),t=sy/2
       B(x+.109*Math.sin(a),y+.219+t,z+.062*Math.cos(a),.056,sy,.021,
         [0x39502a,0x738340,0x52622b][(i+6)%3],a,.075*i,.262*Math.sin(a))
     }
   }
   function front(){
     // The opening is two folded leaves. The side wings are separate doors,
     // with contrasting kick plates and a partial pull-down shutter.
     B(0,3.209,.127,w+.021,1.123,.336,ox)
     art('fascia',0,3.201,.305,w-.013,1.097)
     B(0,3.796,.264,w+.064,.08,.326,stone)
     B(0,2.649,.171,w,.058,.393,0x472922)
     for(let x of [-5.931,-3.454,.346,3.477,5.937]){
       B(x,1.35,.145,.327,2.689,.482,yellow)
       B(x,.287,.393,.295,.281,.023,0xd89e26)
       B(x,.163,.402,.284,.037,.021,0xa96a1b)
       for(let v of [.917,1.701,2.284])P(x,v,.39,.293,.007,0xc68522)
     }
     for(let [a,b,j] of [[-5.785,-3.572,0],[1.642,3.353,1],[3.59,5.812,2]]){
       const width=b-a,u=(a+b)/2
       B(u,1.307,-.073,width+.038,2.714,.164,black)
       if(j!==1){
         if(j)card(15,u+.262,1.338,.027,width-.631,2.433)
         else roller(u+.267,1.303,.052,width-.616,1.82,0x9d4133)
         B(a+.307,1.29,.09,.558,2.47,.199,steel)
         B(u+.483,1.154,.177,.037,.402,.072,silver)
         B(u+.262,.24,.145,width-.55,.216,.093,metal)
         art('shutter',u,2.379,.205,width,.508)
         B(u,2.092,.207,width,.051,.104,silver)
         plate(u+.215,1.762,.208,j?11:15)
       }else{
         B(u,1.218,.059,width-.144,2.176,.132,0x93877b)
         B(u,1.216,.146,width-.194,2.086,.027,0x857b73)
         ticket('m4',u-.219,1.678,.177,.286,.378)
         B(u+.568,1.19,.22,.086,.237,.099,steel)
       }
       B(u,.074,.241,width,.152,.502,stone)
       for(let v of [a,b])B(v,1.28,.147,.071,2.573,.172,metal)
     }
     for(let [a,b,m] of [[-3.301,-1.348,3],[.479,1.654,1]]){
       const u=(a+b)/2,t=(b-a)/m
       B(u,.337,.086,b-a,.685,.253,walnut)
       B(u,.633,.035,b-a,.088,.411,silver)
       for(let j=0;j<m;j++){
         const x=a+t*(j+.5)
         B(x,.399,.217,t-.045,.417,.046,metal)
         B(x,.388,.244,t-.081,.367,.012,0xa9a095)
         pane(x,1.596,.184,t-.026,1.846)
       }
       for(let j=0;j<=m;j++)B(a+t*j,1.362,.21,.044,2.444,.081,metal)
       B(u,.095,.211,b-a,.15,.24,yellow)
       B(u,2.53,.123,b-a,.14,.168,steel)
     }
     for(let x of [-2.989,-2.386,-1.681,.861])leaves(x,.682,.013,x< -2.785?1.31:x>.5?.75:.454)
     B(-.58,.063,.19,1.566,.135,.793,stone)
     B(-.577,.124,.077,1.532,.027,.352,silver)
     B(-.575,2.388,.115,1.522,.52,.095,walnut)
     pane(-.578,2.366,.178,1.488,.317)
     plate(-.577,2.336,.219,13)
     for(let s of [-1,1]){
       const x=-.58+s*.747
       B(x,1.387,.183,.071,2.51,.144,metal)
       G(x,0,.182,s*(D-.049),()=>{
         B(s*.38,.199,0,.762,.144,.046,silver)
         // Open instead of mirrored opaque glass. Set the reveal behind
         // the shop window so the street remains visible from a booth.
         pane(s*.379,1.257,.028,.669,1.701)
         for(let u of [0,.728])B(s*u,1.182,.051,.043,2.063,.056,metal)
         for(let y of [.315,1.112,2.148])B(s*.367,y,.06,.69,y===.315?.187:.044,.052,metal)
         B(s*.619,1.176,.108,.029,.434,.052,steel)
       })
     }
     B(-.575,2.179,.212,1.536,.06,.123,metal)
     B(-.575,2.566,.188,1.516,.058,.162,silver)
     for(let x of [-2.33,2.588]){
       B(x,2.075,.257,1.379,.335,.046,smoke)
       art('neon',x,2.079,.285,1.356,.308,0,true)
       light(x,2.063,.321,1.827,.67)
       for(let v of [-.61,.61])B(x+v,2.376,.248,.016,.368,.019,iron)
     }
     art('letter',1.061,1.414,.211,.797,.446)
     art('board',-1.697,1.369,.244,.467,.341)
     for(let i=0;i<3;i++)ticket('m'+(i+1),-1.545-i*.145,.867,.246,.121,.168)
     for(let [a,b] of [[-3.679,.248],[.377,3.678]]){
       const x=(a+b)/2,width=b-a
       B(x,2.568,.469,width,.062,.575,ox,0,.226)
       art('valance',x,2.607,.476,width,.586,0,false,-D+.226)
       B(x,2.405,.744,width,.164,.048,ox)
       art('valance',x,2.404,.775,width,.174)
       for(let i=0;i<18;i++){
         let u=a+(i+.5)*width/18
         B(u,2.316,.773,width/31,.042,.021,ivory,0,0,.114)
       }
       for(let u of [a+.106,b-.106]){
         B(u,2.173,.333,.036,.686,.056,steel)
         pole(u,1.834,.316,u,2.479,.724,.025,steel)
         B(u,3.818,.419,.034,.043,.589,iron)
       }
       B(x,3.806,.671,width-.168,.057,.067,silver)
       B(x,3.78,.677,width-.27,.029,.049,bulb)
     }
      // Double-happiness roundel on its hinged wrought-iron bracket.
      B(3.452,2.58,.779,.061,.055,.906,black)
      pole(3.452,2.231,.363,3.452,2.581,.885,.051,black)
      R(3.452,2.499,1.071,3.452,2.616,1.071,.027,silver,7)
      R(3.386,2.232,1.071,3.518,2.232,1.071,.284,black,22)
      R(3.371,2.232,1.071,3.533,2.232,1.071,.257,ox,22)
      R(3.36,2.232,1.071,3.544,2.232,1.071,.231,pale,22)
      for(let dir of [-1,1])G(3.452+.097*dir,2.232,1.071,dir*D,()=>{
         for(let i of [-1,1]){
            const cx=i*.088
            const bar=(v,len,x=0)=>P(cx+x,v,0,len,.019,ox)
            bar(.136,.151);bar(.093,.127)
            P(cx,.131,0,.021,.105,ox)
            for(let row of [.031,-.113]){
               bar(row+.029,.146);bar(row-.029,.146)
               for(let s of [-1,1])P(cx+.062*s,row,0,.022,.056,ox)
            }
            for(let s of [-1,1])P(cx+s*.031,-.024,0,.021,.034,ox)
            bar(-.045,.174)
         }
      })
      B(4.931,3.016,.407,1.694,.691,.266,ox)
      print('staple',4.931,3.016,.551,1.648,.647)
      B(5.226,4.344,.131,.834,1.082,.23,black)
      print('notice',5.226,4.344,.253,.747,1.006)
      // The short yellow trough sits entirely on the sidewalk.
      G(-2.753,0,1.137,-.071,()=>{
         foot(0,.012,0,1.782,.774)
         for(let u of [-.554,.554])for(let v of [-.146,.146])
           B(u,.248,v,.043,.487,.043,yellow)
         B(0,.557,0,1.313,.373,.421,yellow)
         B(0,.749,0,1.254,.024,.381,smoke)
         for(let u of [-.448,0,.448]){
            R(u,.554,.205,u,.554,.219,.126,ox,14)
            R(u,.554,.223,u,.554,.231,.094,yellow,14)
            R(u,.554,.234,u,.554,.241,.074,ox,14)
            print('seal',u,.555,.246,.101,.101)
         }
         for(let i=0;i<47;i++){
            const u=i/38-.61,a=i*7.373
            const h=.148+.1*Math.cos(a*3)
            B(u,.745+h*.41,.108*Math.sin(a),.063,h,.023,
               [0x476b33,0x786f39,0x567d30,0x394827][i%4],a,.432*Math.sin(a*5),.352*Math.sin(a*2))
         }
      })
   }
   function room(){
     B(X,.038,-d/2,W,.181,d,0x776252)
     tileRoom('floor',X,-d/2,.132,W,d,4,6)
     for(let s of [-1,1]){
       const x=s<0?L:U
       B(x+s*.056,1.663,-d/2,.112,3.247,d+.04,0xd5a56a)
       B(x-s*.034,.618,-d/2,.083,.979,d,smoke)
       B(x-s*.066,1.131,-d/2,.102,.07,d,walnut)
       B(x-s*.073,.226,-d/2,.09,.172,d,black)
       B(x-s*.056,3.122,-d/2,.13,.083,d,ivory)
       for(let i=0;i<5;i++){
         const z=-d*(i+.5)/5
         art('silk',x-s*.008,2.116,z,d/5,1.969,-s*D)
         for(let u of [-.89,-.449,0,.449,.89])B(x-.078*s,.692,z+u,.019,.773,.025,walnut)
       }
     }
     B(X,1.665,-d-.053,W+.14,3.34,.122,0xdeaf70)
     B(X,.583,-d+.049,W,.898,.136,walnut)
     B(X,.235,-d+.108,W,.19,.089,black)
     B(X,3.294,-d/2,W+.03,.116,d,0xc9bead)
     tileRoom('tin',X,-d/2,3.227,W,d,4,6,true)
     B(.446,3.076,-d/2,.51,.301,d,ivory)
     for(let x of [-1.425,1.826])for(let v of [1.513,4.236,7.105,9.844]){
       B(x,3.144,-v,.231,.148,1.36,steel)
       for(let u of [-.063,.063])R(x+u,3.057,-v-.617,x+u,3.057,-v+.617,.036,bulb)
       for(let t of [-.638,.638])B(x,3.074,-v+t,.242,.135,.069,black)
       light(x,3.037,-v,.906,2.015,0,D)
       light(x,3.046,-v,.766,.581)
     }
     for(let v of [-1.527,-6.512,-11.314]){
       const x=.442
       B(x,1.582,v,.382,2.904,.373,0x9b633e)
       R(x,2.483,v,x,2.755,v,.483,metal,24)
       R(x,2.466,v,x,2.506,v,.467,black,24)
       R(x,2.472,v,x,2.5,v,.362,steel,20)
       B(x,.609,v,.423,.927,.405,smoke)
       B(x,1.083,v,.458,.059,.451,black)
       B(x,2.242,v,.445,.044,.439,metal)
       for(let j=0;j<4;j++)G(x,0,v,D*j,()=>{
         art('silver'+j,0,1.63,.201,.352,1.128,0,j%2===0)
         B(.182,1.655,.199,.024,1.152,.024,silver)
       })
       shade(x,v,.922,.97,.146)
     }
     for(let [x,u] of [[-2.276,1.652],[3.698,.854]]){
       B(x,1.232,-11.658,u,2.249,.166,smoke)
       B(x,1.052,-11.539,u-.144,1.967,.109,black)
       art('bottles',x,1.113,-11.471,u-.241,1.758)
       B(x,2.122,-11.47,u+.024,.574,.326,metal)
       art('grille',x,2.131,-11.297,u-.101,.443)
       B(x,.849,-11.218,u+.031,.075,.492,metal)
     }
     B(.717,1.508,-11.637,3.276,1.528,.138,steel)
     art('mirror',.72,1.512,-11.556,3.21,1.451)
     for(let x of [-.34,.716,1.756])B(x,1.519,-11.542,.026,1.455,.032,silver)
     art('clock',1.882,2.631,-11.688,.377,.377)
     art('milk',-.278,2.612,-11.681,.536,.541,0,true)
     light(-.277,2.616,-11.651,.864,.821)
     art('board',-2.625,2.679,-11.727,.813,.608)
     leaves(-2.941,.148,-.489,1.418)
     leaves(.931,.148,-.554,1.221)
     leaves(1.401,.148,-.349,.86)
     B(2.934,1.702,-.118,2.562,3.048,.163,0xdea95b)
     B(2.82,.602,-.233,2.753,.924,.117,smoke)
     art('bottles',2.695,1.926,-.219,1.822,1.376,PI)
     B(X,2.918,-.067,W,.658,.156,0xdd9f53)
   }
   // Three-part service counter with steel splashback, brewing urns,
   // numbered order tickets, a glass cabinet and the cage pendants.
   function service(){
     B(3.897,1.179,-6.534,.418,1.916,6.375,silver)
     B(3.067,.583,-6.115,.563,.896,6.383,0xebe2cd)
     B(3.104,1.076,-6.111,.793,.095,6.442,metal)
     for(let h of [.244,.937])B(2.775,h,-6.118,.042,.048,6.36,steel)
     for(let i=0;i<11;i++)B(2.774,.577,-3.131-i*.592,.012,.621,.011,0x9f9075)
     for(let i=0;i<5;i++){
       const z=-3.57-i*.837
       R(2.335,.135,z,2.335,.188,z,.207,metal,12)
       R(2.335,.179,z,2.335,.832,z,.059,metal,8)
       R(2.335,.792,z,2.335,.872,z,.191,metal,14)
       R(2.335,.86,z,2.335,.922,z,.181,0x22302a,14)
       R(2.335,.231,z,2.335,.276,z,.118,steel,8)
       shade(2.335,z,.671,.781,.151)
       light(2.674,1.943,z,.664,1.493,-D)
     }
     B(3.951,2.761,-5.878,.438,.844,4.201,pale)
     B(3.616,2.491,-5.871,.096,.623,4.173,silver,0,0,-.578)
     B(3.443,2.231,-5.88,.073,.122,4.21,steel)
     B(3.767,2.774,-5.873,.091,.073,4.208,steel)
     B(3.678,1.147,-5.859,.08,.121,4.379,metal)
     for(let t of [-7.968,-6.596,-5.214,-3.779])B(3.585,2.485,t,.051,.628,.033,steel,0,0,-.578)
     for(let [i,z] of [-6.094,-5.793,-5.498,-5.252].entries()){
       const h=.592-(i%2)*.192
       R(3.55,1.15,z,3.55,1.142+h,z,.116,metal,12)
       R(3.55,1.116+h,z,3.55,1.167+h,z,.121,steel,12)
       B(3.42,1.227,z,.135,.054,.049,black)
       B(3.369,1.268,z,.039,.118,.039,metal)
     }
     for(let u=0;u<2;u++)for(let i=0;i<3;i++){
       B(3.673,1.448+u*.424,-6.449-i*.407,.073,.323,.35,smoke)
       art('print'+((i*2+u)%4),3.624,1.445+u*.424,-6.449-i*.407,.315,.286,-D)
     }
     art('bottles',3.667,1.618,-4.325,1.614,1.213,-D)
     for(let z of [-3.776,-5.319,-6.867]){
       R(2.976,3.218,z,2.976,2.322,z,.009,smoke,6)
       R(2.976,2.287,z,2.976,2.353,z,.039,steel,8)
       k.sphere(2.976,2.145,z,.114,.192,.114,bulb)
       for(let a=0;a<6;a++){
         const u=.126*Math.cos(a*Math.PI/3),v=.126*Math.sin(a*Math.PI/3)
         pole(2.976,2.346,z,2.976+u,2.128,z+v,.005,walnut)
         pole(2.976,1.974,z,2.976+u,2.129,z+v,.005,walnut)
       }
       for(let y of [2.082,2.16,2.221])R(2.976,y,z,2.976,y+.006,z,.12,walnut,10)
       light(2.975,2.157,z,.732,.714,-D)
       light(2.974,2.161,z,.693,.672)
       light(2.964,1.131,z,.487,.796,0,-D)
     }
     for(let j=0;j<5;j++){
       let z=-3.029-j*.094
       R(3.148,1.129,z,3.148,1.279,z,.039,j===2?0xb7301f:0x532010,8)
       R(3.148,1.277,z,3.148,1.339,z,.018,yellow,8)
     }
     for(let [i,v] of [-3.42,-4.397,-5.998,-7.159].entries()){
       B(2.961,1.13,v,.342,.011,.249,walnut)
       art('board',2.961,1.137,v,.326,.232,D,false,-D)
       R(3.083,1.133,v-.226,3.083,1.224,v-.226,.046,pale,9)
       R(3.083,1.219,v-.226,3.083,1.227,v-.226,.038,0x86502b,9)
       if(i===0||i===2){
         for(let h=0;h<4;h++){
           const y=1.131+h*.082
           R(3.174,y,v+.239,3.174,y+.078,v+.239,.126,0xbf8049,11)
           R(3.174,y+.07,v+.239,3.174,y+.081,v+.239,.132,0xf0bc76,11)
         }
       }
     }
     for(let i=0;i<6;i++){
       const z=-5.669-i*.131
       B(3.468,2.19,z,.042,.07,.021,black)
       B(3.448,2.104,z,.014,.172,.118,pale,Math.sin(i*4)*.21)
     }
     for(let j=0;j<5;j++)B(3.658,1.216+j*.213,-4.317,.037,.018,1.603,walnut)
     for(let z of [-3.812,-6.667,-8.471]){
       shade(2.743,z,1.019,3.25,.146)
       shade(2.912,z,1.537,3.484,.153)
     }
     B(3.153,1.287,-7.728,.427,.318,.497,black)
     B(3.203,1.582,-7.724,.082,.324,.471,steel,0,0,-.19)
     art('letter',3.146,1.574,-7.724,.42,.249,-D,true,-.19)
     for(let j=0;j<3;j++){
       const y=1.323+j*.327
       B(3.755,y,-8.982,.743,.057,2.144,walnut)
       for(let i=0;i<7;i++){
         const z=-8.118-i*.266
         R(3.621,y+.029,z,3.621,y+.267,z,.102,i%3===0?0x834338:i%3===1?0xb38f4f:0x596453,9)
         R(3.621,y+.247,z,3.621,y+.283,z,.105,0xbd9151,9)
         P(3.517,y+.166,z,.119,.114,ivory,-D)
       }
     }
     for(let i=0;i<3;i++){
       B(3.269,1.632,-2.411+i*.562,.492,1.122,.457,0x50362a)
       art(i?'bottles':'board',3.014,1.637,-2.412+i*.562,.438,1.081,-D)
     }
     B(3.327,.609,-1.768,1.222,.936,2.216,walnut)
     B(3.313,1.028,-1.704,1.278,.151,2.342,ivory)
     person(3.613,.132,-7.733,-D,'clerk')
     person(2.33,.135,-4.417,D,'diner',.786)
   }
   function china(x,y,z,i){
     const white=0xfbf4dc,light=0xf9e3b7
     G(x,y,z,Math.sin(i*23)*.168,()=>{
       // Woven bamboo rim, three different fillings, a porcelain pot and
       // the yellow, red and dark soy bottles typical of a dim sum table.
       R(-.104,.002,.007,-.104,.076,.007,.131,0xc68c45,14)
       R(-.104,.012,.007,-.104,.022,.007,.134,0xeeae5c,14)
       R(-.104,.069,.007,-.104,.083,.007,.135,0xe4b974,14)
       R(-.104,.074,.007,-.104,.086,.007,.12,0x8f5727,14)
       for(let j=0;j<3;j++){
         const x=-.104+Math.sin(j*2.09)*.061,z=.007+Math.cos(j*2.09)*.056
         const color=i%2===0?light:[0xedb43f,0xf2c877,0xe09d38][j]
         R(x,.086,z,x,.121,z,.047,color,8)
         R(x,.121,z,x,.133,z,.04,i%2?0xc5752c:white,7)
         B(x,.134,z,.022,.008,.013,i%2?0xb2391f:0xe6b969,.531*j)
       }
       for(let s of [-1,1]){
         const u=s*.231
         R(.018,.004,u,.018,.018,u,.099,white,10)
         R(-.261,.003,u,-.261,.081,u,.038,white,9)
         R(-.261,.081,u,-.261,.083,u,.032,0x915826,9)
         for(let n of [.154,.172])B(n,.016,u,.009,.008,.211,ox,.13*s)
       }
       if(i%3){
         k.sphere(.227,.093,.023,.096,.092,.087,white)
         R(.227,.164,.023,.227,.193,.023,.059,white,10)
         R(.227,.19,.023,.227,.219,.023,.024,light)
         R(.27,.074,.031,.382,.147,.065,.026,white,7)
         pole(.176,.052,.024,.109,.086,.024,.022,white)
         pole(.109,.086,.024,.161,.146,.024,.022,white)
       }
       for(let j=0;j<3;j++){
         let h=.119+(j%2)*.039,u=.514-.076*j
         R(u,0,-.071,u,h,-.071,.031,[0xb73522,0x512819,white][j],7)
         R(u,h,-.071,u,h+.033,-.071,.021,[yellow,clay,silver][j],7)
       }
       shade(-.109,.027,.453,.399,.006)
     })
   }
   function booth(i){
     const v=-2.92-1.947*i
     shade(-2.39,v,2.147,2.369,.151)
     B(-2.349,.888,v,1.413,.059,.807,silver)
     B(-2.35,.914,v,1.382,.033,.794,pale)
     B(-2.267,.61,v,.142,.582,.266,steel)
     B(-2.267,.192,v,.693,.114,.349,black)
     for(let s of [-1,1]){
       B(-2.339,.362,v+s*.728,1.412,.42,.437,ox)
       B(-2.327,.568,v+s*.702,1.431,.136,.447,vinyl)
       B(-2.327,.604,v+s*.478,1.41,.024,.027,0xe96f54)
       B(-2.342,.893,v+s*.899,1.419,.728,.127,vinyl,0,s*.071)
       B(-2.351,1.233,v+s*.926,1.446,.074,.122,0xbd3224,0,s*.071)
       B(-2.342,1.261,v+s*.925,1.421,.013,.111,0xea6f4b)
       shade(-2.274,v+s*.709,1.917,.927,.144)
     }
     if(i!==3)china(-2.331,.931,v,i)
     else art('board',-2.198,.934,v,.344,.269,.21,false,-D)
     const x=L+.264
     B(L+.096,1.63,v,.186,.043,.056,walnut)
     R(x,1.638,v,x,1.827,v,.091,bulb,10)
     R(x,1.628,v,x,1.649,v,.096,metal,12)
     light(x+.063,1.724,v,1.214,1.338,D)
     light(x,1.723,v+.011,.683,.775)
     light(x,1.717,v-.014,.673,.733,PI)
     for(let j=0;j<4;j++){
       const z=v-.692+j*.452,y=1.944+.393*Math.sin(.3+j*2+i*2)
       const w=.264+.086*((i+j)%3),h=w*1.18
       if(j===1&&y<1.899)continue
       B(L+.033,y,z,.061,h,w,black)
       art('print'+((j+i)%4),L+.073,y,z,w-.035,h-.037,D)
     }
     if(i!==3)person(-2.128,.132,v-.716,.146,'diner',.503)
     if(i===0||i===2)person(-2.188,.132,v+.686,PI,'diner',.504)
   }
   function middle(i){
     const v=[-2.965,-5.033,-7.942,-9.987][i],x=.444
     B(x,.852,v,1.389,.064,.808,walnut)
     B(x,.889,v,1.367,.036,.792,pale)
     if(i>1){
       art('gingham',x,.913,v,1.374,.799,0,false,-D)
       for(let s of [-1,1])art('gingham',x,.803,v+s*.413,1.36,.22,s<0?PI:0)
     }
     B(x,.491,v,.133,.684,.166,steel)
     B(x,.177,v,.837,.083,.343,black)
     shade(x,v,1.792,1.473,.143)
     china(x,.914,v,i+1)
     for(let s of [-1,1])for(let a of [-1,1]){
       G(x+a*.379,0,v+s*.66,s>0?PI:0,()=>{
         for(let m of [-1,1]){
           pole(m*.182,.14,-.217,m*.172,.988,-.188,.026,black)
           pole(m*.18,.14,.196,m*.172,.57,.157,.024,black)
         }
         B(0,.556,0,.408,.079,.394,black)
         B(0,.601,0,.416,.063,.396,ox)
         B(0,.894,-.195,.348,.268,.047,0x962d26)
         B(0,1.042,-.191,.394,.033,.048,black)
         if(i===1&&a===1||i===2&&a===-1&&s===-1||i===3&&a===-1)person(0,.132,0,.036*a,'diner',.5)
       })
     }
   }
   phase(k,front,room,service,...[0,1,2,3].map(i=>function banquette(){booth(i)}),
     ...[0,1,2,3].map(i=>function table(){middle(i)}),done)
 }
 function chemist(w){
   const {art,light,shade,pane,person,tileRoom,metal,bulb,done}=printing(k)
   const silver=0xa9a18f,black=0x171820,steel=0x6c6560,dark=0x211310,wood=0x532d1c,bronze=0x93603a,gold=0xc3954a,linen=0xb59267,
      brass=0xddae59,wine=0x781621,pale=0xfbe5b9,oak=0x332016,teal=0x314236
   const PI=Math.PI,L=-2.868,U=2.861,z0=-12.754
   function entrance(){
     // The only projecting sign is the small two-sided Chemist blade.
     B(0,3.121,.064,w,1.311,.22,0xe4d7b8)
     B(0,3.74,.139,w,.068,.102,silver)
     for(let [a,b] of [[-3.059,-2.777],[-1.149,-.509],[1.409,1.851],[2.747,3.061]]){
       B((a+b)/2,1.452,.085,b-a,2.934,.309,0xb3a386)
     }
     for(let [a,b] of [[-3.063,-.848],[1.521,3.046]]){
       B((a+b)/2,1.847,.135,b-a,3.717,.239,0x9f8868)
       for(let j=0;j<=10;j++)B((a+b)/2,.131+j*.349,.265,b-a,.018,.041,0x302923)
       for(let i=a+.085;i<b;i+=.376)B(i,1.812,.261,.014,3.712,.039,dark)
     }
     B(-1.929,1.234,.276,1.519,2.477,.262,black)
     art('shutter',-1.93,1.23,.419,1.456,2.314)
     B(-1.929,2.458,.398,1.693,.241,.301,wood)
     B(-1.923,.109,.387,1.669,.197,.26,steel)
     B(2.324,1.228,.255,1.053,2.419,.279,0x504233)
     B(2.341,1.176,.416,.944,2.244,.074,oak)
     for(let y of [.462,1.331,1.96])B(2.35,y,.464,.826,.482,.044,wood)
     B(2.665,1.09,.532,.063,.187,.077,bronze)
     B(2.351,2.454,.285,1.117,.153,.418,0x392517)
     for(let x of [-.81,1.485]){
       B(x,1.3,.227,.159,2.642,.452,dark)
       B(x,1.282,.467,.061,2.491,.053,wood)
       B(x,1.281,.49,.039,2.527,.033,0x633c2b)
     }
     B(.335,2.536,.246,2.371,.251,.396,wood)
     B(.335,2.794,.358,2.522,.407,.506,0x413328)
     B(.337,2.598,.523,2.483,.041,.215,dark)
     B(.341,2.982,.368,2.573,.084,.543,0x5d4934)
     ticket(9,.35,2.816,.617,.268,.166)
     B(.374,.029,.274,2.273,.141,.594,stone)
     B(.354,.116,.191,2.236,.052,.438,0x6d5036)
     for(let j=0;j<4;j++)art('lattice',-.557+j*.529,.145,.209,.529,.421,0,false,-D)
     for(let s of [-1,1])G(.494+s*.77,0,.31,s*(D-.078),()=>{
       B(s*.436,1.233,0,.91,2.196,.081,wood)
       for(let y of [.549,1.142,1.811]){
         B(s*.443,y,.052,.683,.492,.051,bronze)
         B(s*.443,y,.089,.639,.449,.041,oak)
       }
       B(s*.718,1.156,.131,.049,.175,.085,gold)
     })
     B(-.519,1.228,.104,.454,2.325,.21,dark)
     art('lattice',-.527,1.221,.221,.438,2.222)
     B(.836,3.913,.546,.041,.056,1.122,bronze)
     for(let v of [.607,.982])R(.836,3.869,v,.836,3.758,v,.012,iron,6)
     B(.837,3.421,.784,.061,.683,.458,dark)
     for(let s of [-1,1])art('chemist',.837+s*.038,3.423,.784,.438,.671,s*D,true)
     B(-2.817,2.534,.351,.044,2.325,.053,0x5b5042)
     B(-2.817,1.607,.401,.16,.215,.118,0x704331)
     B(1.673,2.173,.354,.178,.201,.113,0x98231d)
     B(1.662,2.646,.385,.031,.801,.051,iron)
   }
   // Pleated, tied-back entrance curtains leave the center line open.
   function fabric(){
     for(let s of [-1,1]){
       const pos=[],uv=[],col=[],indices=[]
       for(let j=0;j<=10;j++){
         const y=.129+2.531*j/10,g=Math.sin(j*Math.PI/10)
         for(let i=0;i<=22;i++){
           const t=i/22,u=.666+.261*g+t*(.463-.163*g)
           const z=-.627+.069*Math.cos(i*1.476)-g*.124
           pos.push(.485+s*u,y,z)
           uv.push(t,j/10)
           const red=new T.Color(i<2?0xc79262:0xab1624)
           red.multiplyScalar(Math.max(.16,.71+.57*Math.cos(i*1.476)))
           col.push(red.r,red.g,red.b)
           const a=j*23+i
           if(i&&j){
             const k=s===1?[a-24,a-23,a,a-24,a,a-1]:[a-1,a,a-24,a,a-23,a-24]
             indices.push(...k,...k.reverse())
           }
         }
       }
       const drape=new T.BufferGeometry()
       drape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
       drape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       drape.setAttribute('color',new T.Float32BufferAttribute(col,3))
       drape.setIndex(indices)
       // Opposite folds share the same fabric. Retain a forward normal on
       // both sides, avoiding cancellation at the tip of each return.
       const normals=new Float32Array(pos.length)
       for(let j=2;j<pos.length;j+=3)normals[j]=1
       drape.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
       k.add(drape,k.pigments)
       B(.48+s*1.074,1.328,-.755,.381,.083,.159,bronze,0,0,-s*.169)
       R(.49+s*.931,1.311,-.657,.49+s*.931,1.034,-.653,.012,gold)
     }
   }
   function shell(){
     const w=U-L,d=-z0
     B(0,-.026,z0/2,w,.27,d,wood)
     B(4.229,-.028,-8.644,2.778,.266,4.311,wood)
     tileRoom('parquet',0,z0/2,.129,w,d,3,6)
     tileRoom('parquet',4.228,-8.638,.13,2.738,4.305,1,2)
     B(0,3.341,z0/2,w+.084,.173,d,oak)
     B(4.232,3.346,-8.634,2.774,.164,4.322,oak)
     tileRoom('medallion',0,z0/2,3.232,w,d,5,10,true)
     tileRoom('medallion',4.227,-8.638,3.233,2.739,4.302,2,3,true)
     for(let [a,b] of [[L,-.154],[1.143,U]])B((a+b)/2,1.677,-.099,b-a,3.161,.221,dark)
     B(.491,2.884,-.127,1.319,.813,.291,oak)
     B(-1.692,1.607,-.285,1.456,2.136,.269,wood)
     art('alembic',-1.691,1.608,-.436,1.368,2.058,PI,true)
     B(-1.681,2.618,-.473,1.51,.202,.384,oak)
     B(-1.683,.537,-.382,1.589,.106,.412,oak)
     for(let x of [-.976,-2.412])B(x,1.582,-.454,.093,2.124,.115,bronze)
     art('chapel',1.982,1.831,-.225,1.096,1.672,PI)
     B(0,1.635,z0,w,.127+3.215,.115,dark)
     B(L,1.667,z0/2,.131,3.236,d,0x75533c)
     B(U,1.661,-3.269,.132,3.231,6.566,wood)
     B(U,1.663,-11.755,.134,3.217,2.051,wood)
     for(let s of [-1,1]){
       for(let z=-1.164;z> -12.238;z-=2.364){
         if(s>0&&z< -6.4&&z> -11.231)continue
         const x=s*(U-.089)
         art(s===1?'quilt':'silk',x,1.826,z,2.36,2.498,-s*D)
         B(x,3.156,z,.214,.142,2.373,oak)
         B(x,2.998,z,.149,.164,2.366,wood)
         B(x,2.893,z,.151,.037,2.368,bronze)
         B(x,.502,z,.116,.755,2.363,oak)
         B(x,.867,z,.174,.061,2.372,wood)
       }
     }
     for(let z of [-1.78,-4.124,-6.423,-10.715]){
       B(-2.712,1.676,z,.153,3.064,.092,dark)
       B(-2.719,1.677,z,.189,3.06,.051,wood)
       if(z!==-10.715){
         B(2.723,1.683,z,.128,3.058,.105,oak)
         B(2.707,1.693,z,.139,3.07,.043,bronze)
       }
     }
     for(let z of [-6.51,-10.768]){
       B(4.19,1.669,z,2.907,3.235,.116,0x60472d)
       B(4.231,3.084,z,2.878,.206,.241,wood)
       B(4.265,.413,z,2.829,.581,.172,dark)
       B(2.805,1.691,z,.166,3.087,.152,oak)
       B(2.689,1.68,z,.044,3.051,.095,bronze)
     }
     B(5.634,1.657,-8.638,.121,3.225,4.309,teal)
     art('chapel',5.559,1.859,-8.611,1.847,2.489,-D)
     B(2.818,2.962,-8.604,.22,.549,4.308,wood)
     B(2.81,2.672,-8.596,.278,.073,4.299,bronze)
     for(let z of [-2.516,-4.964,-7.224,-9.462]){
       // White gauze dividers project across the left banquettes.
       R(-2.752,3.035,z,-1.536,3.035,z,.026,bronze,7)
       for(let i=0;i<8;i++){
         let x=-2.671+i*.139,h=1.489-.069*i
         B(x,3.006-h/2,z+.071*Math.cos(i*2.41),.158,h,.041,i%2?0xcfb58f:0xe1cdab,.284*Math.cos(i*2.32))
         R(x,3.074,z,x,2.951,z,.011,bronze,6)
         B(x,3.015-h,z+.071*Math.cos(i*2.41),.149,.032,.053,gold,.284*Math.cos(i*2.32))
       }
     }
   }
   function casework(){
     const z=-12.353
     B(0,1.568,-12.56,5.46,2.929,.241,oak)
     B(0,2.927,z,5.482,.197,.447,wood)
     B(0,3.021,z,5.541,.089,.469,bronze)
     B(0,2.787,z,5.483,.064,.418,brass)
     B(0,.819,z,5.537,.121,.651,bronze)
     for(let a of [-1,0,1]){
       const x=a*1.71
       art('alembic',x,1.819,-12.407,1.638,1.958,0,true)
       for(let j=0;j<=3;j++){
          const h=.87+j*.479
          B(x,h,-12.247,1.661,.072,.333,0x673921)
          B(x,h+.036,-12.069,1.653,.019,.031,brass)
          B(x,h-.038,-12.109,1.546,.016,.035,bulb)
          light(x,h+.074,-12.258,1.683,.46)
       }
       for(let i=0;i<12;i++){
          const point=t=>[x+.829*Math.cos(t*PI/12),2.397+.408*Math.sin(t*PI/12),-12.055]
          pole(...point(i),...point(i+1),.076,wood)
          const pt=t=>[x+.78*Math.cos(t*PI/12),2.383+.378*Math.sin(t*PI/12),-12.026]
          pole(...pt(i),...pt(i+1),.019,brass)
       }
       for(let i=0;i<5;i++){
          const u=x-.594+i*.291,h=.17+((i+4)%3)*.069,t=i%2===0?0x9c5522:0x6c361e
          R(u,.919,-12.083,u,.919+h,-12.083,.055,t,7)
          R(u,.919+h,-12.083,u,.992+h,-12.083,.026,t,7)
          P(u,1.003,-12.025,.075,.09,ivory)
       }
     }
     for(let x of [-2.578,-.85,.851,2.575]){
       B(x,1.664,z+.153,.098,2.384,.384,wood)
       B(x,1.64,-11.997,.041,1.456,.046,brass)
       B(x,2.352,-12.04,.157,.083,.226,bronze)
       R(x,2.41,-11.952,x,2.696,-11.952,.052,gold,8)
       k.sphere(x,2.45,-11.957,.093,.126,.068,brass)
     }
     B(.048,.618,-10.512,5.298,.957,.561,wood)
     B(.048,.23,-10.502,5.349,.211,.598,oak)
     B(.048,1.147,-10.443,5.512,.144,.751,0xb56d2a)
     B(.048,1.206,-10.434,5.582,.069,.78,bronze)
     B(.048,1.076,-10.159,5.499,.052,.159,brass)
     for(let x of [-1.228,1.26]){
       art('damask',x,.675,-10.215,2.257,.729)
       for(let i=0;i<13;i++)B(x-.964+i*.164,.654,-10.189,.051,.051,.034,bronze,0,0,.786)
       light(x,.996,-10.174,2.535,.517)
     }
     B(.049,1.049,-10.176,5.291,.018,.032,bulb)
     for(let x of [-2.455,0,2.49]){
       B(x,.659,-10.154,.213,.821,.122,oak)
       B(x,.694,-10.071,.109,.497,.064,bronze)
       B(x,.711,-10.017,.121,.121,.064,gold,0,0,.793)
     }
     shade(.051,-10.157,7.56,1.242,.144)
     for(let i=0;i<17;i++){
       let x=-2.342+i*.288,h=.122+(i%3)*.053
       if(i%4===0){
          R(x,1.245,-10.373,x,1.31,-10.373,.071,bulb,9)
          light(x,1.349,-10.365,.421,.382)
          light(x,1.248,-10.39,.63,.671,0,-D)
       }else if(i%4===1){
          R(x,1.247,-10.678,x,1.241+h,-10.678,.042,metal,9)
          R(x,1.24+h,-10.678,x,1.256+h,-10.678,.046,bronze,9)
          pole(x,1.262,-10.678,x-.092,1.54,-10.686,.011,brass)
       }else{
          const z=-10.67+Math.cos(i)*.076
          R(x,1.242,z,x,1.252+h,z,.044,i%2===0?oak:0x94602b,10)
          R(x,1.25+h,z,x,1.32+h,z,.017,wood)
          P(x,1.309,z+.047,.059,.087,pale)
       }
     }
     person(-.442,.129,-11.492,.068,'clerk')
     person(2.035,.129,-11.346,-.478,'clerk')
     person(-1.793,.129,-9.665,PI-.083,'bar')
     person(-1.077,.129,-9.583,-2.268,'bar')
   }
   function settee(v,striped,i){
     const tone=striped?0x867b55:wine,yaw=striped?D:-D
     G(striped?-2.307:2.294,.129,v,yaw,()=>{
       B(0,.168,0,1.899,.304,.678,oak)
       B(0,.444,.014,1.91,.166,.735,tone)
       B(0,.379,.373,1.87,.031,.047,gold)
       B(0,.737,-.301,1.888,.647,.158,tone,0,-.097)
       for(let j=0;j<12;j++){
         const x=-.893+j*.162,h=1.034+.194*Math.sin(j*PI/11)
         B(x,h-.089,-.329,.168,.214,.166,tone)
         B(x,h+.024,-.324,.177,.041,.157,striped?wood:gold,0,0,.309*Math.cos(j*PI/11))
         if(!striped&&j%2===0)R(x,.812,-.221,x,.812,-.182,.022,0xa5272a)
       }
       if(striped){
         art('velour',0,.53,.036,1.901,.683,0,false,-D)
         art('velour',0,.814,-.193,1.873,.519)
         for(let x of [-.717,-.228,.227,.714])B(x,.827,-.177,.019,.541,.031,wood)
       }
       for(let s of [-1,1]){
         B(s*.992,.443,0,.117,.632,.786,wood)
         B(s*.992,.781,.016,.143,.082,.813,tone)
         R(s*.992,.787,.397,s*.992,.787,.454,.074,gold,9)
       }
       shade(0,.13,2.377,1.228)
       const t=.302*Math.sin(i*3.84)
       R(t,.066,.988,t,.731,.988,.045,wood,9)
       R(t,.023,.988,t,.108,.988,.247,oak,10)
       R(t,.716,.988,t,.776,.988,.339,striped?linen:bronze,16)
       R(t,.769,.988,t,.792,.988,.351,striped?pale:0xc39768,16)
       if(striped&&i%2===1){
         const g=new T.CylinderGeometry(.345,.387,.648,14,1,true).translate(t,.429,.988)
         k.add(g,0xceb493)
         for(let j=0;j<7;j++){
           let a=j*PI*2/7
           pole(t+.343*Math.sin(a),.776,.988+.343*Math.cos(a),t+.388*Math.sin(a),.101,.988+.388*Math.cos(a),.016,0x9e8459)
         }
       }
       R(t,.793,.986,t,.861,.986,.056,bulb,9)
       light(t,.914,.986,.631,.666)
       light(t,.801,.986,.53,.652,0,-D)
       shade(t,.976,.963,.943)
       for(let s of [-1,1]){
         R(t+.189*s,.794,1.016,t+.189*s,.886,1.016,.037,s<0?bronze:0x824322)
         R(t+.189*s,.883,1.016,t+.189*s,.893,1.016,.041,gold)
       }
       B(.631,.249,1.045,.482,.442,.458,tone)
       B(.631,.428,1.045,.503,.132,.478,tone)
       B(.631,.372,1.045,.488,.028,.482,oak)
       shade(.639,1.036,.723,.748)
       if(i%2||(striped&&i===2)){
         person(-.278,0,.017,.29,'diner',.528)
         if(i!==3)person(.587,0,1.02,-2.413,'diner',.497)
       }
       B(.055,1.59,-.387,.113,.236,.099,bronze)
       pole(.049,1.53,-.382,.042,1.623,-.184,.031,wood)
       R(.046,1.62,-.165,.046,1.801,-.165,.082,bulb,9)
       R(.046,1.799,-.165,.046,1.842,-.165,.114,gold,9)
       light(.05,1.722,-.113,1.606,1.948)
       light(.044,1.731,-.092,.683,.893)
     })
   }
   function alcove(){
     B(4.171,.413,-10.197,2.383,.644,.762,wine)
     B(4.165,.979,-10.536,2.439,.771,.131,wine)
     B(4.162,1.342,-10.536,2.464,.034,.183,gold)
     R(4.195,.16,-9.404,4.195,.912,-9.404,.038,bronze)
     R(4.195,.859,-9.404,4.195,.917,-9.404,.489,0x693122)
     R(4.195,.918,-9.404,4.195,1.028,-9.404,.061,bulb)
     light(4.195,1.043,-9.404,1.178,.884)
     shade(4.168,-9.544,2.913,2.482,.147)
     person(4.428,.129,-10.176,-.314,'diner',.598)
     for(let x of [3.498,5.014]){
       R(x,3.197,-8.616,x,2.419,-8.616,.016,bronze)
       k.sphere(x,2.355,-8.616,.161,.201,.153,bulb)
       light(x,2.285,-8.62,1.022,.992,-D)
     }
   }
   function chandelier(z){
     R(0,3.226,z,0,3.107,z,.349,bronze,16)
     R(0,3.094,z,0,3.19,z,.239,gold,12)
     for(let i=0;i<8;i++){
       const a=2*PI*i/8,u=.477*Math.sin(a),v=.477*Math.cos(a),h=2.185+.16*Math.cos(i*6.94)
       pole(u*.318,3.117,z+v*.318,u,h+.121,z+v,.013,bronze)
       R(u,h+.087,z+v,u,h+.159,z+v,.042,gold,8)
       R(u,h+.015,z+v,u,h+.09,z+v,.038,bulb,8)
       k.sphere(u,h,z+v,.059,.064,.059,bulb)
       light(u,h,z+v,.441,.49)
       light(u,h,z+v,.424,.461,D)
       for(let s of [-1,1])pole(u,h-.038,z+v,u+.07*s,h-.091,z+v,.013,gold)
     }
     light(0,2.316,z,2.101,1.892)
     light(0,2.612,z,2.422,2.465,0,D)
     light(0,.14,z,2.714,2.937,0,-D)
   }
   phase(k,entrance,fabric,shell,casework,alcove,
     ...[-3.496,-5.759,-8.051].map((v,i)=>function clubSeats(){settee(v,true,i)}),
     ...[-2.846,-5.114].map((v,i)=>function settees(){settee(v,false,i+1)}),
     function pendants(){chandelier(-4.075);chandelier(-8.064)},done)
 }
 function cornerGifts(w){
   const {art,light,shade,pane,person,metal,bulb,done}=printing(k)
   const PI=Math.PI,red=0xb72b1d,brick=0x832416,tan=0xc48649,dark=0x36241b,cream=0xf2d68b,
     gold=0xe3ac3a,pewter=0x988c78,colors=[0xa33b24,0x125e5d,0xe3c076,0x668149,0x7c3833]
   const rand=k.rng(18806),depth=6.469
   function cat(x,y,z,q=1){
     G(x,y,z,0,()=>{
       const c=q===1?0xf6e9c9:gold
       k.sphere(0,.079,0,.074,.092,.074,c)
       k.sphere(0,.172,.008,.081,.067,.067,c)
       R(0,.119,0,0,.133,0,.069,red,8)
       for(let s of [-1,1]){
         B(s*.048,.229,.006,.041,.057,.034,c,0,0,.408*s)
         B(s*.049,.235,.027,.021,.029,.011,red,0,0,.424*s)
         B(s*.034,.18,.071,.026,.008,.008,dark,0,0,.217*s)
       }
       B(0,.166,.081,.016,.011,.008,red)
       R(.088,.091,.031,.093,.206,.044,.024,c,7)
       R(.088,.173,.034,.093,.184,.044,.026,red,7)
       R(0,.065,.067,0,.065,.084,.033,gold,9)
     })
   }
   function vessel(x,y,z,j){
     const c=colors[j%5]
     R(x,y,z,x,y+.046,z,.063,dark,8)
     R(x,y+.043,z,x,y+.169,z,.076,c,9)
     R(x,y+.158,z,x,y+.239,z,.041,c,7)
     R(x,y+.231,z,x,y+.256,z,.048,gold,7)
     R(x,y+.084,z,x,y+.128,z,.078,cream,9)
     P(x,y+.098,z+.077,.045,.023,0xae4b23)
   }
   function caseWindow(d,jadePanel=false){
     const n=Math.floor(d/.234)
     B(0,.312,.037,d,.633,.219,red)
     B(0,.138,.101,d,.121,.161,brick)
     B(0,.662,-.038,d+.021,.087,.499,red)
     print('rub',0,.369,.157,d-.061,.373)
     B(0,2.518,.09,d+.04,.116,.211,brick)
     pane(0,1.575,.157,d-.067,1.77)
     for(let s of [-1,1])B(s*d*.501,1.438,.043,.113,2.333,.232,red)
     for(let i=0;i<n;i++){
       let x=(i+.5-n*.5)*d/n,y=.707
       if(i===3||i===9){cat(x,y,-.056,i===3?1:2);continue}
       if(i%3===0){vessel(x,y,-.049,i);continue}
       for(let j=0;j<1+(i%4);j++){
          B(x,y+.045+j*.09,-.049,.183,.083,.146,colors[(i+j)%5])
          P(x,y+.051+j*.09,.029,.103,.029,cream)
       }
     }
     B(0,1.091,-.022,d,.045,.29,red)
     for(let n=0;n<Math.min(5,Math.floor(d/.37));n++){
       const x=-d/2+.202+n*.346
       B(x,1.256,-.097,.335,.337,.049,0x41271d)
       art('plate'+n%4,x,1.258,-.062,.328,.33)
       art('plate'+(n+1)%4,x,1.258,-.127,.312,.308,PI)
     }
     B(0,2.35,-.016,d,.058,.323,red)
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*d/n
       B(x,2.293,-.013,d/n,.136,.045,0xebd5a4)
       for(let t=0;t<4;t++)B(x+(t-1.5)*.052,2.193+rand()*.033,-.047,.008,.107,.009,0xb68c54)
     }
     if(jadePanel){
       for(let j=0;j<5;j++){
         const x=(j-2)*.399,h=1.852+.133*Math.cos(j*2.76)
         B(x,(h+2.314)/2,.022,.017,2.31-h,.017,cream)
         silk(j%2?1:0,x,h,.026,.13,1.298)
         B(x,h-.188,.031,.019,.089,.017,gold)
       }
       return
     }
     // Suspended paper dragon. Overlapping folded disks trace the two
     // curves in the corner window, with a separate face and forked whiskers.
     const a=d*.391,x=-a-.074,y=1.816
     const mark=t=>[-a+2*a*t,1.819+.134*Math.sin(10.1*t),.046]
     for(let j=0;j<31;j++){
       const t=j/31
       R(...mark(t),...mark(t+.039),j%2?.084:.096,[0xbe301a,0xd1ab61,0x2a7186,0xd7cfa3][j%4],8)
       if(j%7===0){
         let [x,y,z]=mark(t)
         B(x,(y+2.346)/2,z,.006,2.346-y,.006,0x41271d)
       }
     }
     k.sphere(x,y,.027,.144,.123,.083,red)
     for(let j of [-1,1]){
       R(x+j*.07,y+.023,.102,x+j*.069,y+.023,.117,.032,cream,9)
       R(x+j*.069,y+.023,.118,x+j*.071,y+.023,.127,.017,dark,7)
       pole(x+.025*j,y-.063,.098,x+j*.142,y-.139,.113,.011,gold)
       pole(x+.069*j,y+.07,.034,x+j*.149,y+.188,.031,.022,red)
     }
     for(let i=0;i<5;i++)B(x-.049+i*.025,y-.058,.105,.018,.034,.013,cream)
   }
   function facade(){
     // Doyers on the front edge. The case and red trim turn onto Pell
     // around the existing corner column at vertex 7 of the building.
     // The neighbouring depth bays complete the return along Doyers.
     B(0,3.092,.08,w,.987,.251,0x9e6b4c)
     B(0,2.765,.204,w+.106,.441,.382,red)
     B(0,2.547,.229,w+.156,.095,.395,brick)
     B(0,3.037,.208,w+.092,.073,.318,dark)
     B(0,3.343,.168,w+.054,.164,.281,0x9d6443)
     art('ting',0,2.77,.399,3.742,.328)
     G(.802,0,0,0,()=>caseWindow(3.011))
     for(let x of [-2.334,-.792,2.387]){
       B(x,1.286,.092,.179,2.568,.314,red)
       B(x,1.276,.259,.075,2.549,.042,brick)
       B(x,.176,.28,.168,.281,.079,brick)
     }
     B(-1.529,.021,.156,1.508,.147,.584,stone)
     B(-1.539,.084,.188,1.306,.031,.37,pewter)
     B(-1.53,2.401,.145,1.326,.224,.182,red)
     art('ting',-1.553,2.393,.246,1.147,.201)
     G(-2.224,0,.184,-D+.106,()=>{
       B(-.54,.389,.011,1.114,.622,.097,red)
       pane(-.54,1.49,.032,1.026,1.688)
       for(let u of [0,-1.068])B(u,1.222,.034,.092,2.211,.112,red)
       for(let y of [.696,2.263])B(-.527,y,.052,1.103,.091,.13,brick)
       B(-.98,1.114,.124,.043,.431,.055,0xa1712b)
       art('dolls',-.537,1.411,.106,.511,.402)
     })
     for(let x of [-2.264,2.337]){
       B(x,2.611,.455,.046,.087,.612,iron)
       silk(0,x,2.269,.657,.181,1.276)
       B(x,1.988,.657,.029,.173,.027,0xe7a638)
     }
     // A folding chair sits below the lucky-cat window, to the side of
     // the open door. The worn red kickboards turn the corner onto Pell.
     G(.425,0,.678,-.232,()=>{
        foot(0,.013,0,.87,.81)
        B(0,.462,0,.386,.034,.388,red)
        for(let s of [-1,1]){
           pole(s*.185,.011,.23,s*.185,.853,-.188,.025,red)
           pole(s*.176,.011,-.222,s*.176,.457,.16,.031,red)
           B(s*.19,.426,-.029,.043,.044,.439,brick)
        }
        B(0,.731,-.144,.391,.131,.034,red,0,-.289)
        B(0,.101,.177,.386,.027,.022,brick)
     })
     print('sticker',-.793,1.331,.298,.134,.167,.078)
     print('notice',-.301,1.486,.159,.161,.216)
     for(let u of [-2.311,-.803,2.391]){
        P(u,.196,.328,.064,.069,cream)
        B(u,.122,.298,.058,.043,.077,brick)
     }
     G(-2.491,0,-depth/2,-D,()=>{
       B(0,3.112,.102,depth,.928,.219,0x9e6745)
       B(0,2.741,.187,depth,.397,.347,red)
       B(0,2.988,.23,depth,.116,.406,brick)
       B(0,3.269,.155,depth,.067,.218,0x594538)
       art('ting',.084,2.752,.369,3.654,.292)
       B(-2.653,1.288,.086,1.104,2.612,.194,red)
       B(-2.58,1.234,.188,.895,2.318,.117,brick)
       art('banner',-2.573,1.534,.264,.442,.88)
       B(-2.204,1.074,.33,.058,.21,.059,gold)
       for(let u of [-.781,1.852])G(u,0,0,0,()=>caseWindow(2.49,u<0))
       for(let x of [-3.152,-2.131,.547,3.163]){
         B(x,1.279,.146,.174,2.647,.296,red)
         B(x,.277,.177,.204,.407,.362,brick)
       }
       for(let x of [-2.515,.553]){
         B(x,3.257,.29,.788,.441,.497,pewter)
         art('grille',x-.11,3.239,.546,.491,.33)
         B(x+.271,3.243,.544,.193,.336,.056,ivory)
       }
     })
   }
   function shelves(x,v,w,a,j){
     G(x,0,v,a,()=>{
       B(0,1.384,-.079,w+.076,2.529,.199,0x77492a)
       art('wares',0,1.512,.034,w,2.282)
       for(let i=0;i<=5;i++){
         const y=.348+.451*i
         B(0,y,.178,w+.017,.041,.376,0xb85c2a)
         B(0,y,.365,w+.052,.058,.031,red)
         for(let m=0;m<3;m++)P(-w*.315+m*w*.314,y,.383,.156,.042,ivory)
       }
       for(let s of [-1,1])B(s*w*.493,1.342,.181,.049,2.598,.411,0x774124)
       for(let i=0;i<6;i++){
         const u=(i-2.5)*.282
         const v=.233+.06*rand()
         for(let k=0;k<3;k++){
            const y=.421+.451*(i%2)+k*.087
            B(u,y,v,.223,.079,.125,colors[(i+j+k)%5])
            P(u,y,v+.066,.149,.024,cream)
         }
         if((i+j)%3===0)vessel(u,1.279,v,i+j)
       }
       if(j%2===0)cat(.236,1.744,.245,j===0?1:2)
     })
   }
   function interior(){
     B(-.002,.011,-3.264,4.979,.155,6.583,0x53625b)
     B(.001,2.996,-3.197,4.982,.168,6.676,ivory)
     B(.004,1.477,-6.405,4.975,2.856,.137,0xaa8153)
     B(2.43,1.483,-3.208,.166,2.901,6.487,0xc2955e)
     B(-2.366,1.515,-5.881,.226,2.998,1.112,red)
     for(let i=0;i<6;i++){
       B(0,2.91,-.665-i,.032,.064,6.045,dark,D)
     }
     for(let x of [-1.253,.869])for(let j=0;j<3;j++){
       let z=-1.016-2.148*j
       B(x,2.827,z,.261,.118,1.452,0x84705a)
       B(x,2.749,z,.179,.038,1.389,bulb)
       light(x,2.699,z,1.01,1.994,0,D)
       light(x,2.712,z,.914,.722)
       light(x,.112,z,1.552,1.514,0,-D)
     }
     for(let i=0;i<2;i++)shelves(-1.054+2.146*i,-6.124,2.059,0,i)
     for(let i=0;i<3;i++)shelves(2.148,-1.008-1.951*i,1.85,-D,i+2)
     B(-.113,.502,-2.947,.878,.823,2.619,red)
     B(-.109,.913,-2.947,.957,.09,2.727,cream)
     for(let j=0;j<2;j++)art('wares',-.56,.517,-2.335-j*1.24,1.211,.723,-D)
     for(let a=0;a<8;a++){
       const z=-1.813-a*.314
       for(let m=0;m<=a%3;m++){
          B(-.322,1.008+m*.091,z,.37,.086,.247,colors[(a+m)%5])
          P(-.512,1.008+m*.091,z,.151,.036,cream,-D)
       }
       if(a%3===1)G(.143,.96,z,D,()=>cat(0,0,0,a===1?1:2))
       else vessel(.158,.964,z,a)
     }
     for(let i=0;i<8;i++){
       const x=i%2===0?.818:-.438,y=2.146+rand()*.151,z=-1.127-i*.528
       B(x,(2.877+y)/2,z,.014,2.877-y,.012,gold)
       silk(i%3?0:1,x,y,z,.109,1.24)
       B(x,y-.229,z,.029,.221,.022,red)
       if(i%3===0)art('banner',x,y-.257,z+.027,.108,.239)
     }
     B(.085,.31,-.338,1.401,.455,.427,red)
     art('dolls',.055,.347,-.566,.476,.359,PI)
     B(1.223,.502,-4.417,.411,.806,1.361,red)
     B(1.215,.941,-4.402,.531,.086,1.461,cream)
     B(1.196,1.121,-4.873,.219,.279,.417,dark)
     B(1.195,1.021,-4.511,.221,.073,.226,pewter)
     person(1.564,.09,-4.473,-D,'clerk')
     person(.808,.09,-2.382,1.367,'browse')
     shade(-.212,-2.953,1.557,3.935,.107)
     shade(1.324,-4.533,1.528,1.996,.109)
     for(let x of [-1.437,.799])shade(x,-5.697,2.309,1.303,.104)
   }
   phase(k,facade,interior,done)
 }
 function grooming(w){
   const {art,light,shade,pane,person,tileRoom,metal,bulb,done}=printing(k)
   const PI=Math.PI,black=0x202326,dark=0x303335,grey=0x6e6862,white=k.mat(0xf5f2e7,.567),
    oak=0xc7925c,brass=0xad8a56,wine=0x862128,leather=0x722020,honey=0xba8050
   const X=1.701,U=1.928,d=10.921
   function shopfront(){
     B(-7.634,1.316,-.111,7.765,2.683,.092,soot)
     B(-2.017,1.383,.038,3.521,2.789,.19,black)
     B(-2.013,3.065,.111,3.526,.882,.266,0x6c4437)
     for(let j=0;j<3;j++){
       const x=-3.111+j*1.111
       card(j===1?15:10,x,j===1?1.357:1.632,.151,1.064,j===1?2.541:2.019)
       B(x-.551,1.354,.217,.065,2.649,.161,grey)
       if(j===1){
          B(x+.336,1.163,.31,.049,.462,.097,ivory)
          plate(x,2.244,.209,12)
       }else{
          B(x,.329,.169,1.071,.649,.155,grey)
          B(x,.644,.245,1.056,.034,.136,stone)
          ticket('m4',x-.133,1.441,.228,.369,.568)
       }
     }
     B(-2.016,2.706,.293,3.498,.152,.327,stone)
     B(-1.978,.114,.284,.994,.237,.573,stone)
     B(-2.013,3.161,.286,3.497,.531,.233,0x443931)
     for(let x of [-3.42,-.616])B(x,3.149,.419,.433,.393,.051,0x7b6451)
     B(X,3.007,.156,4.126,.93,.32,dark)
     art('pellSign',X,3.047,.329,4.045,.809)
     B(X,3.478,.192,4.176,.081,.359,black)
     B(X,2.574,.216,4.093,.091,.372,black)
     B(X,.013,.204,3.963,.189,.353,grey)
     B(X,-.104,1.126,3.976,.226,1.591,0x968676)
     const l=-1.447,u=-.136
     for(let x of [-2.013,l,u,.842,1.974]){
       B(X+x,1.32,.128,.073,2.456,.116,black)
       B(X+x-.016,1.301,.187,.013,2.409,.014,0x695842)
     }
     for(let [a,b] of [[-1.987,l],[u,.842],[.842,1.974]]){
       const x=X+(a+b)/2
       B(x,.295,.096,b-a,.369,.201,black)
       pane(x,1.469,.174,b-a-.026,1.977)
       B(x,.485,.186,b-a,.024,.097,grey)
     }
     B(X-.798,.059,.167,1.36,.106,.733,stone)
     B(X-.793,.115,.162,1.36,.013,.645,metal)
     B(X-.795,2.33,.115,1.278,.381,.127,black)
     art('twelve',X-.795,2.329,.204,.321,.198)
     G(X+l,0,.133,-1.46,()=>{
       for(let x of [0,-1.15])B(x,1.156,.025,.076,2.044,.083,dark)
       for(let y of [.219,1.028,2.124])B(-.572,y,.038,1.193,y===.219?.188:.071,.076,dark)
       B(-1.073,1.157,.119,.038,.473,.056,metal)
       pane(-.565,1.181,.027,1.095,1.974)
     })
     art('care',X+1.42,1.36,.183,.334,.511)
     art('pellSign',X+.421,.998,.191,.721,.207)
     for(let x of [-1.648,.087,1.569]){
       B(X+x,3.51,.398,.044,.07,.477,iron)
       R(X+x,3.53,.636,X+x,3.446,.636,.087,black,9)
       R(X+x,3.461,.636,X+x,3.438,.636,.072,bulb,9)
     }
   }
   function walls(){
     B(0,.019,-d/2,U*2,.183,d,honey)
     tileRoom('oak',0,-d/2,.116,U*2,d,6,6)
     B(.286,.113,-7.214,2.887,.013,5.656,black)
     tileRoom('penny',.288,-7.216,.123,2.772,5.557,5,10)
     for(let s of [-1,1]){
       B((U+.049)*s,1.528,-d/2,.11,2.906,d,0xdfdbd3)
       for(let j=0;j<4;j++)art('ash',s*(U-.018),1.56,-d*(j+.5)/4,d*.25,2.892,-s*D)
       B(s*(U-.041),.19,-d/2,.069,.159,d,grey)
       B(s*(U-.046),2.952,-d/2,.081,.072,d,grey)
     }
     B(0,3.026,-d/2,2*U+.168,.106,d+.311,white)
     for(let i=0;i<4;i++)art('ash',0,2.954,-d*(i+.5)/4,2*U,d/4,0,false,D)
     B(0,1.56,-d,3.924,2.91,.106,white)
     B(0,2.794,-.065,3.884,.438,.086,grey)
     B(0,2.884,-2.104,.197,.139,4.097,black)
     for(let i=0;i<6;i++){
        const z=-.487-i*.632
        R(0,2.813,z,0,2.687,z,.079,black,10)
        R(0,2.692,z,0,2.677,z,.072,bulb,10)
        light(0,2.665,z,.472,.531)
     }
     B(0,2.903,-7.119,3.793,.079,5.984,dark)
     for(let i=0;i<17;i++){
       const x=(i-8)*.209
       B(x,2.794,-7.131,.063,.155,5.958,oak)
       art('oak',x,2.708,-7.123,.064,5.922,0,false,D)
       if(i>7)B(x,1.486,-10.101,.067,2.722,.124,oak)
     }
     for(let j=0;j<3;j++){
       const z=-4.983-j*1.778
       for(let x of [-1.465,-.022,1.464]){
          B(x,2.693,z,.052,.081,.843,white)
          B(x,2.643,z,.042,.026,.84,bulb)
          light(x,2.616,z,.356,1.401,0,D)
       }
       for(let s of [-1,1]){
         B(.074+s*.782,2.543,z,.051,.044,1.136,bulb)
         B(.076,2.546,z+s*.561,1.608,.044,.056,bulb)
         B(.074+s*.776,2.696,z,.012,.301,.01,grey)
       }
       light(.069,2.511,z,1.931,.344)
     }
     art('care',-1.102,1.712,-10.906,.476,.727)
     for(let x of [-1.498,1.453]){
       B(x,.566,-3.731,.54,.14,1.345,grey)
       for(let s of [-1,1])for(let v of [-4.258,-3.214])B(x+s*.191,.328,v,.034,.443,.043,metal)
       shade(x,-3.728,.835,1.808,.144)
     }
     person(1.427,.119,-3.393,-D,'view',.509)
   }
   function display(){
     const x=-1.61
     B(x,1.338,-1.707,.527,2.421,2.503,white)
     for(let i=0;i<5;i++){
       let y=.32+i*.414
       B(x+.284,y,-1.076,.298,.057,1.086,white)
       B(x+.435,y-.039,-1.101,.032,.031,1.034,bulb)
       for(let j=0;j<2;j++){
          const z=-.848-j*.416
          const color=[0xd2c9b8,0x262322,0xb22e28,0xeee8d9,0x595451][(i+j)%5]
          G(x+.303,y+.032,z,D*.8,()=>{
            B(0,.038,0,.291,.041,.111,white)
            B(0,.071,.002,.26,.062,.106,color,0,0,.051)
            B(-.077,.111,0,.109,.075,.105,color,0,0,-.062)
            for(let a=0;a<3;a++)B(-.016+a*.021,.11-a*.006,.023,.014,.012,.079,ivory,0,0,-.127)
          })
       }
       light(x+.463,y+.042,-1.077,1.156,.271,D)
     }
     R(-1.327,1.958,-1.677,-1.327,1.958,-2.912,.022,metal)
     for(let i=0;i<8;i++){
       let z=-1.795-i*.141,x=-1.357,pig=i%3===1?0xdadbd7:0x292b2d
       B(x,1.848,z,.018,.225,.018,metal)
       for(let s of [-1,1]){
         B(x+s*.122,1.734,z,.273,.027,.026,oak,0,0,-s*.336)
         B(x+s*.231,1.577,z,.133,.223,.081,pig,0,0,s*.382)
       }
       B(x,1.361,z,.409,.656+.081*Math.sin(i),.086,pig)
       B(x,1.415,z+.043,.064,.055,.009,brass)
     }
     B(1.513,.541,-1.494,.741,.838,2.061,white)
     B(1.523,1.093,-1.411,.747,.032,1.923,metal)
     pane(1.134,.973,-1.421,1.977,.179,-D)
     B(1.545,1.381,-2.053,.521,.531,.576,white)
     art('pellSign',1.531,1.408,-1.75,.399,.115)
     for(let i=0;i<5;i++){
       R(1.377,1.113,-.68-i*.214,1.377,1.214,-.68-i*.214,.068,i%2?black:0x515a4a)
       R(1.377,1.209,-.68-i*.214,1.377,1.238,-.68-i*.214,.069,grey)
     }
     shade(1.24,-1.533,.622,2.913,.137)
     shade(-1.26,-1.615,.751,3.417,.138)
   }
   function station(i){
     const z=-5.208-i*1.77,client=i!==1
     // Tall rounded brass trim, globe ring light, basin and comb tray.
     G(1.843,0,z,-D,()=>{
       B(0,1.757,-.011,1.006,1.201,.081,brass)
       art('looking',0,1.758,.041,.956,1.147)
       for(let s of [-1,1])for(let j of [-1,1]){
         R(s*.463,1.764+j*.547,.021,s*.463,1.764+j*.547,.059,.037,brass,9)
       }
       B(0,.718,.219,1.683,.556,.529,oak)
       art('oak',0,.713,.492,1.648,.511)
       B(0,.99,.219,1.709,.087,.591,white)
       B(0,1.031,.327,.514,.079,.351,white)
       B(0,1.068,.33,.436,.017,.287,grey)
       for(let s of [-1,1]){
         B(.78*s,.31,.23,.041,.331,.545,white)
         B(.523*s,1.092,.227,.266,.023,.169,dark)
         B(.534*s,.791,.501,.487,.013,.01,grey)
         B(.28*s,.732,.503,.011,.428,.009,honey)
       }
       R(.074,1.093,.146,.074,1.244,.146,.021,metal)
       R(.074,1.223,.141,.074,1.223,.269,.021,metal)
       R(.074,1.222,.262,.074,1.178,.262,.017,metal)
       for(let j=0;j<7;j++){
         const x=-.718+j*.107+(j>2?.687:0),h=.121+(j%3)*.061
         R(x,1.043,.11,x,1.049+h,.11,.043,j%2?dark:0x394948,8)
         R(x,1.047+h,.11,x,1.081+h,.11,.025,black,7)
         P(x,1.104,.155,.046,.052,white)
       }
       for(let a=0;a<2;a++)B(-.548+a*.067,1.127,.235,.048,.024,.141,metal,.136*(a+1))
       if(i!==1){
         const ring=new T.TorusGeometry(.207,.018,5,24)
         ring.translate(-.622,1.553,.454)
         k.add(ring,bulb)
         B(-.622,1.183,.453,.029,.336,.036,black)
         light(-.622,1.541,.481,.77,.741)
       }else{
         R(-.588,1.035,.316,-.588,1.197,.316,.096,grey)
         for(let j=0;j<12;j++){
           let a=j*1.06,h=.21+.08*Math.cos(7*j)
           const x=-.588+.161*Math.cos(a),v=.313+.115*Math.sin(a)
           pole(-.588,1.165,.313,x,1.218+h,v,.011,0x465433)
           B(x,1.206+h,v,.066,.161,.024,[0x355a2b,0x4e6741,0x758841][j%3],a,.343,.938)
         }
       }
     })
     G(.028,0,z,D,()=>{
       // Footrest, pedestal and levers are separate from the leather shell.
       for(let [bottom,top,r,c] of [[.121,.158,.351,metal],[.151,.214,.298,grey],[.199,.411,.126,metal],[.386,.491,.082,dark],[.473,.563,.219,metal]]){
         R(0,bottom,0,0,top,0,r,c,16)
       }
       B(0,.601,.01,.561,.099,.573,metal)
       B(0,.679,0,.554,.129,.584,wine)
       B(0,.953,-.276,.547,.527,.117,leather,0,-.116)
       B(0,1.244,-.322,.418,.144,.104,wine,0,-.113)
       B(0,1.036,-.352,.047,.371,.042,metal,0,-.106)
       for(let s of [-1,1]){
         R(.313*s,.606,.058,.313*s,.89,-.103,.027,metal)
         B(.313*s,.617,.017,.074,.091,.473,metal)
         B(.309*s,.887,.037,.094,.106,.499,leather,0,.066)
         B(.311*s,.843,.031,.089,.033,.516,metal,0,.05)
         R(.305*s,.586,.27,.294*s,.422,.518,.029,metal)
         B(.309*s,.995,-.299,.068,.431,.077,wine,0,-.138)
         B(.307*s,1.17,-.337,.047,.029,.127,metal)
       }
       R(-.143,.344,0,-.362,.344,-.227,.014,metal)
       R(-.317,.341,-.262,-.385,.341,-.198,.023,black)
       B(0,.392,.562,.632,.05,.242,metal)
       for(let j=0;j<10;j++)B((j-4.5)*.059,.421,.554,.022,.016,.192,grey)
       shade(0,.075,1.164,1.301,.136)
       if(client)person(0,.121,-.008,.046,'view',.623)
     })
     if(client){
       // Keep the barber and client outside the shared actor clear radius
       // so both survive the visibility filter from every approach angle.
       person(-.552,.122,z+.351,D+.51,'desk')
       shade(-.522,z+.349,.643,.803,.135)
     }
   }
   phase(k,shopfront)
   G(X,0,0,0,()=>phase(k,walls,display,...[0,1,2].map(i=>function chair(){station(i)}),done))
 }
 function store(key,w){
   if(near&&key!=='wall'&&key!=='tingP'){
      const light=key==='9d'?0xff8a4a:key==='12'?0xffead0:key==='nom'?0xffaf65:0xffce89
      k.night?.light(0,2.43,.76,light,key==='nom'?1.3:.79,'store')
      if(['9d','12','ting','nom'].includes(key)){
         k.night?.light(0,2.39,-2.44,light,1.25,'store')
         k.night?.light(0,2.36,-7.08,light,1.35,'store')
      }
   }
   if(near&&['18b','18a','16d','16a','17d','15d','19b'].includes(key))return bendShop(key,w)
   if(near&&(key==='19d'||key==='wall'))return redReturn(key,w)
   if(near&&key==='12'){grooming(w);return}
   if(near&&key==='ting'){cornerGifts(w);return}
   if(near&&key==='tingP')return
   if(near&&key==='9d'){chemist(w);return}
   const tin=key.startsWith('ting'),nom=key==='nom',type=shops[key]?.[2],frame=tin?0xad3321:nom?0xf5b92e:key==='19'?0xf4c549:
       type==='g'?jade:type==='w'?0xb5afa3:0x393332
   const h=nom?2.63:2.65+r()*.26,s=nom?1.07:tin?.27:.64+r()*.25
   if(key==='wall'){
     if(near)for(let i of [-1,1]){
       B(i*w*.25,1.46,.056,w*.35,2.54,.12,0x842d20)
       B(i*w*.25,2.74,.18,w*.37,.16,.44,0xa14338)
     }
     return
   }
   if(key==='21'){church(w);return}
   if(nom&&near){teaParlor(w);return}
   const kelly=key==='19'||key==='19d'
   const offset=nom?.08:.12
   P(0,h/2,.042,w,h,soot)
   if(near){
     const count=Math.max(2,Math.round(w/1.35)),a=(w-.2)/count,door=key==='25'?Math.floor(count/2):tin?0:Math.floor(count*r())
     for(let i=0;i<count;i++){
       const x=(i+.5-count/2)*a,d=i===door,base=d?.17:.38+r()*.33
       if(d){
         B(x,.147,.237,a,.093,.48,stone)
         B(x+a*.28,1.22,.265,.032,.42,.064,ivory)
         rail(x,2.28,.174,a,.08,.12,frame)
       }else raised(x,base/2,.098,a,base,.157,frame)
       const salon=/SALON|BARBER|HAIR|BEAUTY|Hair|12 PELL/.test(shops[key][1])
       const dining=/TEA|CAFE|Cafe|HOUSE|NOODLES|RESTAURANT|SHANGHAI|SICHUAN|Ginger/.test(shops[key][1])||nom
       const closed=key==='19b'||key==='29'||key==='postal'||key==='14d'
       const variation=r(),pane=d?15:closed?(i%2?16:17):tin?(18+i%2):salon?10+i%2:dining?12+i%3:variation<.46?23:8+i%2
       card(pane,x,(base+h)/2,.084,a-.013,h-base)
       if(!d&&(key==='24'||key==='9'||key==='25')&&(i===0||i===count-1))card(22,x,1.44,.101,Math.min(.76,a-.17),.81)
       if(d&&!closed&&variation<.54)card('open',x,1.74,.124,.369,.131)
       if(!d)rail(x,base,.18,a,.085,.22,tin?frame:stone)
       if(d&&!closed){
          const addr=Number.parseInt(key)
          if(addr)plate(x,2.466,.169,addr)
          B(x,1.15,.213,a-.091,.041,.048,frame)
          P(x,.349,.131,a-.091,.194,frame)
       }
       if(!d&&(salon||dining)&&i===(door===0?1:0)){
          const u=x+.175
          raised(u,1.413,.209,.466,.638,.067,frame)
          ticket(salon?'m4':key==='26'?'m0':'m5',u,1.413,.249,.428,.595)
       }
       if(tin&&!d){
          for(let z=0;z<2;z++){
            B(x,base+.42+z*.603,.18,a,.043,.201,frame)
            for(let t=-2;t<=2;t++){
              const u=x+t*a*.164,h=.138+.098*(1+Math.sin((i+1)*t+z))
              B(u,base+.464+z*.603+h*.5,.217,.137,h,.121,[0xaf2f26,0xba9c65,0x836835,0x60231d,0x415f48][2+t])
              P(u,base+.46+z*.603+h*.537,.284,.09,.047,ivory)
            }
          }
       }
       post(x-a/2,h/2,.16,.085,h,.157,frame)
     }
     post(w/2-.1,h/2,.16,.12,h,.16,frame)
     raised(0,h+s/2,.168,w,s,.282,tin?frame:iron)
     if(kelly){
       for(let side of [-1,1])B(side*(w*.5-.117),1.359,.166,.255,2.729,.227,0xe3b43d)
       B(0,.245,.203,w,.479,.068,0xddab32)
       B(0,.047,.208,w,.112,.149,0x503931)
       if(key==='19d')for(let i=0;i<7;i++)B(w*.394,.855+i*.173,.251,.182,.054,.042,i%2?0xb22318:0xe9cf90,0,0,.395)
     }
     if(tin){
        for(let side of [-1,1]){
          B(w*.401*side,2.82,.307,.032,.628,.126,iron)
          silk(0,w*.401*side,2.39,.418,.212,1.31)
          B(w*.401*side,2.02,.419,.034,.207,.044,ochre)
        }
        B(0,h+s+.112,.168,w,.158,.434,0x973927)
     }
     if(!tin&&!kelly){
       rail(0,h-.034,.25,w,.08,.42,soot)
       if(r()>.58&&key!=='12'){
         const aw=w*.93,projection=.7+r()*.34
         B(0,h-.17,projection/2+.21,aw,.075,projection+.09,frame,0,.31)
         B(0,h-.39,projection+.17,aw,.21,.045,frame)
         if(r()>.56)for(let x=-aw/2+.1;x<aw/2;x+=.22){
           B(x,h-.171,projection/2+.21,.09,.085,projection+.08,ivory,0,.31)
           P(x,h-.39,projection+.2,.09,.2,ivory)
         }
       }
     }
   }
   card(key,0,h+s/2,near?.319:offset,w-.069,s-.026)
   if(shops[key][3]){
     const x=w*(key==='25'?-.18:.28),u=.66+r()*.35,H=2.48+r()*1.6,y=4+H/2+r()*.83
     if(near){
       for(let dy of [-1,1])B(x,y+dy*(H*.5-.12),.84,.053,.057,1.73,iron)
       B(x,y,1.64,.205,H+.1,u+.08,iron)
       B(x,y,1.65,.164,H,u+.11,stone)
     }
     for(let a of [-1,1])card(key+'V',x+.106*a,y,1.64,u,H,D*a)
   }
 }
 function church(w){
   const green=0x1c4737,sand=0x907f66,maroon=0x9d4532
   B(0,1.53,.095,w,3.06,.15,green)
   for(let j=-1;j<=1;j++){
     const x=j*w/3
     if(near){
       for(let side of [-1,1]){
        B(x+side*.414,1.36,.211,.78,2.51,.09,0x245b44)
        P(x+side*.414,1.73,.267,.654,1.42,soot)
        B(x+side*.073,.94,.301,.033,.27,.076,0xad8754)
       }
     }
   }
   for(let j of [-1.5,-.5,.5,1.5]){
     const x=j*(w-.4)/3
     B(x,1.54,.338,.36,3,.55,maroon)
     B(x,.28,.339,.418,.24,.59,0x76332b)
   }
   B(0,3.23,.33,w,.65,.62,sand)
   B(0,3.56,.36,w+.18,.13,.83,0x546144)
   for(let s of [-1,1])B(s*(w/2-.28),3.63,.36,.68,.118,.87,0x556047,0,0,s*.26)
   card('21',0,2.695,.288,1.65,.33)
   B(0,3.41,.826,.583,.86,.18,0x5a4631)
   card('chapelV',0,3.41,.922,.49,.767)
   if(near){
    for(let x=-2.75;x<2.8;x+=.34)B(x,3.06,.67,.16,.28,.08,stone)
    B(0,3.95,.36,.054,.43,.054,soot)
    B(0,4,.36,.265,.05,.054,soot)
   }
 }
 function escape(w,n,h,color,a){
   const balcony=a==='16'||a==='10'
   const width=balcony?w-.68:Math.min(4.48,w*.56),v=balcony?1.12:.87
   let step=(h-4.26)/(n-1)
   const offset=balcony?0:w*(r()-.5)*.26
   G(offset,0,0,0,()=>{
    for(let j=0;j<n-1;j++){
      const y=3.91+step*j
      B(0,y,v/2,width,.105,v,color)
      if(!near)continue
      rail(0,y+.888,v,width,.055,.062,color)
      P(0,y-.027,v+.014,width,.068,0x1c201e)
      if(balcony){
        for(let x=-width/2+.26;x<width/2;x+=.55){
          B(x,y+.44,v,.045,.81,.05,color)
          for(let side of [-1,1])B(x+side*.139,y+.45,v,.295,.04,.05,color,0,0,side*.72)
        }
        B(0,y+.189,v,width,.047,.06,color)
      }else{
        // The alpha grille sits in the reveal between the floor edge and
        // top rail. A full-height card shared the landing's front plane.
        P(0,y+.457,v-.009,width-.051,.806,skin.rail)
      }
      for(let sign of [-1,1]){
        const x=sign*width/2
        B(x,y+.46,v,.06,.91,.07,color)
        B(x,y+.888,v/2,.047,.05,v,color)
        P(x-sign*.007,y+.457,v/2,v-.051,.806,skin.rail,sign*D)
        pole(x,y-.69,0,x,y,v,.055,color)
      }
      if(j<n-2&&a!=='10'){
        const s=j%2?1:-1,dx=s*Math.min(1.29,width*.36)
        for(let z of [.33,.801])pole(-dx,y,z,dx,y+step,z,.088,color)
        pole(-dx,y+.84,.85,dx,y+step+.84,.85,.041,color)
        for(let k=1;k<12;k++){
          const p=(k/6-1)*dx,Y=y+step*k/12
          P(p,Y,.584,.227,.58,color,0,D);P(p,Y+.034,.584,.227,.58,color,0,-D)
          P(p,Y+.017,.877,.227,.034,color)
          if(k%4===0)B(p,Y+.431,.842,.027,.826,.038,color)
        }
      }
    }
   })
 }
 function upper(id,w,h,n,bays,key,color,c){
   let storey=(h-4.26)/(n-1),pitch=w/bays
   const twin=id===1001783||id===1001782,bal=key==='16',cloud=key==='34'
   const rust=id===1001818,light=rust||twin||c===pearl||id===1001695
   const trim=light?0xdfceb3:bal?jade:[0xbcad92,0x795f51,0x4e443a,0x9b7e62][r()*4|0]
   const stop=key==='nom'||key==='15'||key==='25'||key==='29'
   if(!stop){
    B(0,h-.065,.16,w+.08,.19,.45,bal?jade:trim)
    if(near){
      rail(0,h-.374,.059,w,.1,.23,soot)
      rail(0,h-.224,.17,w,.155,.41,trim)
      for(let i=0;i<bays*2;i++)raised((i+.5-bays)*pitch/2,h-.353,.216,.124,.257,.268,trim)
    }
   }
   if(twin){
    for(let s of [-1,1]){
      B(s*w*.41,h+.323,-.23,w*.156,.76,.52,stone)
      B(s*w*.41,h+.733,-.23,w*.17,.138,.68,ivory)
    }
    B(0,h+.16,-.24,w*.49,.63,.48,stone)
   }
   if(near&&rust){
     for(let s of [-1,1]){
       B(s*(w/2-.16),h/2+1.61,.068,.157,h-3.54,.163,ivory)
       B(s*(w/2-.48),h/2+1.61,.067,.048,h-3.54,.147,ivory)
     }
     B(0,h-.93,.133,w,.2,.327,ivory)
   }
   if(id===1001785&&near){
     B(0,h-.386,.173,w,.123,.972,jade,0,.41)
     for(let x=-w*.48;x<w*.5;x+=.235)B(x,h-.295,.246,.053,.08,1.04,0x436c51,0,.41)
     for(let i=0;i<bays;i++){
       const x=pitch*(i+.5-bays/2)
       B(x,h-1.26,.18,.389,.389,.102,0xad783c,0,0,D/2)
       P(x,h-1.26,.236,.234,.234,0x28554a,0,0,D/2)
     }
   }
   if(near&&id===1001713)for(let i=0;i<24;i++){
     B((i%2?.2:.32)-w/2,3.97+i*.532,.079,i%2?.4:.64,.46,.165,0xbf9e73)
   }
   if(near&&key==='nom'){
     for(let side of [-1,1]){
       B(side*2.803,h-1.131,.127,.065,1.314,.234,iron)
       B(side*2.803,h-1.131,.127,1.532,.058,.188,iron)
     }
   }
   if(near&&id===1001711){
     B(0,h-.58,.211,w,.132,.42,jade)
     for(let x=-w*.49;x<w*.5;x+=.34)B(x,h-.376,.157,.192,.34,.237,0x597961)
   }
   for(let j=0;j<n-1;j++){
    const base=3.82+storey*j
    if(near&&(light||id===1077442||bal))rail(0,base,.052,w,.092,.145,trim)
    for(let i=0;i<bays;i++){
     const x=pitch*(i+.5-bays/2),a=Math.min(1.39,pitch*(key==='nom'?.64:.54)),s=Math.min(2.48,storey*.653)
     const y=base+storey*.49
     if(bal&&j===n-2&&i===1)continue
     P(x,y,.032,a+.284,s+.28,0x42362d)
     card(r()*8|0,x,y,.061,a,s)
     if(!near)continue
     const white=key==='nom'?ivory:r()<.67?iron:0x9f988a
     for(let d of [-1,1])P(x+d*(a/2+.029),y,.094,.078,s+.059,white)
     raised(x,y-s/2-.051,.102,a+.34,.114,.28,trim)
     P(x,y-s/2-.149,.019,a+.353,.078,0x473932)
     P(x,y+.013,.096,a+.026,.038,white)
     if(id===1001780||id===1082460||id===1001779){
       for(let side of [-1,1])B(x+side*a*.312,y+s/2+.096,.118,a*.64,.144,.25,trim,0,0,-side*.122)
     }else raised(x,y+s/2+.07,.074,a+.31,.147,.17,trim)
     if(a>1.2)P(x,y,.098,.051,s,white)
     if(r()<.15&&key!=='16'){
       if(!k.eco&&(j===0||key==='nom'||id===1001700||key==='9d'))airBox(x,y-s/2+.206,.299,.664)
       else{
         raised(x,y-s/2+.18,.255,.614,.37,.581,0xbeb9a6)
         P(x,y-s/2+.18,.551,.538,.295,0x484946)
         for(let t=-2;t<=2;t++)P(x,y-s/2+.18+t*.054,.557,.552,.014,0xb3aa97)
       }
     }
    }
   }
   if(key==='nom'){
      if(near){
         B(0,h-1.04,.17,6.891,1.212,.225,0x3e2624)
         print('upper',0,h-1.04,.295,6.821,1.156)
      }else card('salon',0,h-1.17,.257,5.85,1.11)
   }
   if(bal){
     B(0,h-1.636,.55,w*.68,1.153,.182,0x72533e)
     card('hip',0,h-1.636,.647,w*.66,1.075)
   }
   if(near&&key!=='nom'&&id%3!==0)pipe(-w/2+.183,h-.395,id%2?0x60554a:0x57463d)
   if(near&&cloud){
    for(let i=-10;i<=10;i++)for(let j=0;j<6;j++){
     const y=4.03+j*1.33
     post(i*.34,y+.657,.27,.053,1.34,.053,0x78583e)
     B(i*.34+.086,y+.66+(i%2===0?.14:-.14),.27,.213,.045,.065,0x9c7449)
     post(i*.34+.17,y+.66,.27,.041,.319,.065,0x9c7449)
    }
   }
   if(color)escape(w,n,h,color,key)
 }

 // Light Up Chinatown-style strings. Lanterns are solids with narrow collars,
 // following sagged carrier wires between the opposing building lines.
 function lights(x,z,X,Z,y,count,yellow=false){
   const palette=yellow?[1,1,1,6]:[0,7,1,3,4,2]
   const sag=.52+r()*.42,pt=t=>[x+t*(X-x),y-4*t*(1-t)*sag,z+t*(Z-z)]
   let last=pt(0)
   for(let i=0;i<count;i++){
      const clip=pt((i+.5)/count),[u,h,v]=clip,radius=(yellow?.223:.182)+r()*.091
      const pick=r()*palette.length|0
      wire(last,clip);last=clip
      silk(palette[pick],u,h-radius*1.07-.051,v,radius,1.07)
      wire(clip,[u,h-.081,v],.033)
    }
   wire(last,pt(1))
 }
 function table(x,z,shade,color){
   G(x,-.14,z,-1.25+.28*r(),()=>{
     const {metal}=inkKit(),green=0x505a47,paper=0xe6dcc2
     const fire=0xad3429,top=shade?0x735644:z>40?0x8a4a28:0x955738
     const finish=z>42?green:fire
     foot(0,.012,0,1.127,1.061)
     if(!shade){
        for(let i=-2;i<3;i++)B(0,.762,i*.122,.716,.028,.108,top)
        for(let side of [-1,1]){
           pole(.279,.004,side*.185,-.248,.738,side*.185,.029,iron)
           pole(-.278,.004,side*.201,.242,.738,side*.201,.029,iron)
           B(0,.721,side*.196,.61,.048,.041,iron)
        }
     }else{
        R(0,.743,0,0,.779,0,.358,top,16)
        R(0,.027,0,0,2.68,0,.027,metal)
        R(0,.002,0,0,.055,0,.193,iron,10)
        const g=new T.CylinderGeometry(.074,1.243,.467,10,1,true).translate(0,2.477,0)
        k.add(g,color)
        const sleeve=new T.CylinderGeometry(1.243,1.243,.101,10,1,true).translate(0,2.193,0)
        k.add(sleeve,color)
        for(let i=0;i<10;i++){
           const a=i*.2*Math.PI
           const u=1.218*Math.sin(a),v=1.218*Math.cos(a)
           pole(0,2.692,0,u,2.221,v,.019,ivory)
           pole(0,2.031,0,u*.525,2.454,v*.525,.017,iron)
        }
        R(0,2.694,0,0,2.771,0,.092,iron,9)
        R(0,1.959,0,0,2.092,0,.04,iron,6)
     }
     for(let side of [-1,1]){
       foot(side*.612,.009,0,.747,.743)
       k.diningSeat?.(side*.61,0,-side*Math.PI/2,.4575,0)
       for(let i=-1;i<=1;i++)B(side*.61+.111*i,.435,0,.098,.037,.386,finish)
       for(let j=0;j<2;j++)B(side*(.765+.026*j),.706+.108*j,0,.028,.081,.383,finish,0,0,-.146*side)
       for(let z of [-.156,.156]){
         pole(side*.446,.002,z,side*.792,.845,z,.021,iron)
         pole(side*.811,.002,z,side*.431,.421,z,.024,iron)
         B(side*.61,.406,z,.358,.022,.025,iron)
       }
     }
     const u=z>37?-1:1
     for(let dx of [-.136,.167]){
        R(dx,.782,.151,dx,.851,.151,.042,paper,7)
        R(dx,.85,.151,dx,.854,.151,.037,0x562e17,7)
     }
     B(u*.157,.786,-.12,.178,.021,.116,paper,.082)
     for(let t of [-.017,.017])B(u*.149,.803,-.112+t,.19,.01,.008,0x733e26,.084)
     if(z>35){
        const d=-u*.15
        R(d,.78,-.096,d,.849,-.096,.105,0xcca765,10)
        R(d,.849,-.096,d,.856,-.096,.088,0xc38b46,10)
        for(let i=0;i<3;i++){
           const a=i*Math.PI*2/3
           const v=d+.045*Math.cos(a),w=-.096+.045*Math.sin(a)
           R(v,.854,w,v,.879,w,.031,paper,6)
           R(v,.879,w,v,.89,w,.019,paper,6)
        }
     }
     if(!shade&&z<40){
        R(-.078,.779,.049,-.078,.879,.049,.023,0x321f14,7)
        R(-.078,.867,.049,-.078,.899,.049,.018,fire,6)
        R(-.018,.782,.041,-.018,.849,.041,.021,paper,7)
     }
   })
 }
 // Joint lines and paint changes use positions on the two independently
 // surveyed curbs. Follow the kink in the street instead of wrapping a
 // square print across it. The binder and aggregate repeat at a finer scale.
 function plaza(){
   const a=[[-1.77,5],[-1.56,28],[-1.38,30],[-.34,35],[.84,40],[2.32,45.8],[2.84,46.68],[3.5,47.16],[8,48.78],[19,52.08],[22,53],[25,54.1],[28,55.78],[31,57.91],[33,59.55]]
   const b=[[2.99,5],[2.61,27],[2.69,29],[3.81,35],[5.02,40],[6.31,44.09],[6.81,44.59],[9,45.42],[15,46.98],[23,49.04],[26,50.15],[29,51.64],[32,53.89],[35,56.69]]
   if(!skin.plaza){
      const rnd=k.rng(92395)
      const map=k.tex(256,256,(ctx,w,h)=>{
         const data=ctx.createImageData(w,h),p=data.data
         for(let i=0;i<p.length;i+=4){
            const worn=rnd(),v=182+64*rnd()+worn*29
            p[i]=v;p[i+1]=v;p[i+2]=v
            p[i+3]=worn<.06?65:209+rnd()*65
         }
         ctx.putImageData(data,0,0)
         ctx.globalCompositeOperation='destination-out'
         for(let i=0;i<461;i++){
            ctx.fillStyle=i%7===0?'#040403a7':'#27262261'
            ctx.fillRect(w*rnd(),h*rnd(),1+rnd()**4*4,.79+.61*rnd())
         }
      },true)
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
      skin.plaza=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.967,transparent:true,opacity:.924,depthWrite:false})
      skin.plaza.defines={TERRAIN_DEPTH:1}
      skin.plaza.userData.localOrigin=true
   }
   const red=0xef573a,blue=0x4097d3,sun=0xf2b536,teal=0x59b7aa,pink=0xd34e6b,lime=0xc4d15c
   const bounds=[[0,0],[.092,.146,teal],[.217,.313,pink],[.445,.353,blue],[.525,.751,sun],[.849,.778,blue],[.931,.944,lime],
     [1.134,1.372,blue],[1.97,2.596,red],[2.554,2.879,teal],[3.988,3.305,pink],[5.764,4.716,sun],[7.226,6.688,teal],[8.382,7.299,red],[8.861,8.144,blue],[9.88,9.41,lime],[11.46,10.45,sun],[12.789,11.738,pink],[14,13,blue]]
   const pos=[],uv=[],rgb=[],idx=[]
   function slice(line,start,end){
      const point=t=>{
        const i=Math.min(line.length-2,Math.floor(t)),u=t-i
        const [x,z]=line[i],[X,Z]=line[i+1]
        return new T.Vector2(x+(X-x)*u,z+(Z-z)*u)
      }
      const p=[point(start)]
      for(let i=Math.floor(start)+1;i<end;i++)p.push(point(i))
      p.push(point(end))
      return p
   }
   for(let i=1;i<bounds.length;i++){
      const [start,end]=bounds[i-1],[u,v,color]=bounds[i]
      const q=slice(a,start,u).concat(slice(b,end,v).reverse())
      const faces=T.ShapeUtils.triangulateShape(q,[]),base=pos.length/3
      const tint=new T.Color(color)
      for(let {x,y:z} of q){
         pos.push(x,-.135,z);uv.push(x*.357,z*.357)
         rgb.push(tint.r,tint.g,tint.b)
      }
      for(let [x,y,z] of faces)idx.push(x+base,z+base,y+base)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,skin.plaza)
   for(let [x,z]of [[-.622,13.84],[.584,26.84],[3.664,41.63],[21.42,51.163]]){
      R(x,-.147,z,x,-.127,z,.374,0x57524b,20)
      R(x,-.126,z,x,-.12,z,.344,0x353237,20)
      R(x,-.119,z,x,-.114,z,.317,0x59554d,20)
      for(let j=-3;j<=3;j++){
         const l=.51-j*j*.016
         B(x,-.112,z+j*.068,l,.006,.017,0x3c3833)
         B(x+j*.068,-.107,z,.017,.006,l,0x3b3a34)
      }
      B(x,-.101,z,.233,.009,.123,0x686158)
      B(x,-.096,z,.174,.006,.018,0x3c3835)
   }
   for(let [x,z,ry] of [[1.44,11.551,0],[-1.272,17.838,0],[2.379,22.264,0],[2.807,28.819,.23],[.746,39.121,.236],[6.527,47.86,1.21],[27.214,51.943,.978]]){
      G(x,-.131,z,ry,()=>{
         B(0,0,0,.259,.017,.466,0x5c554e)
         for(let i=-3;i<=3;i++)B(0,.011,i*.056,.212,.008,.034,0x2e2d2a)
         B(0,.017,0,.018,.006,.42,0x635a52)
      })
   }
 }
 function streets(){
   for(let i=-60;i<37;i+=7.15)lights(i,-4.2,i+1.1,4.99,6.46+r()*.67,5)
   lights(-3.68,7.6,3.8,8.76,6.38,4,true)
   for(let j=14;j<43;j+=5.11){
     const t=Math.max(0,j-28)*.258
     const dz=j>27?1.021:-1.137
     lights(-3.991+t,j,3.932+t,j+dz,5.426+r()*.73,j<30?3:4,true)
     if(!k.eco)clips(-4.022+t,j+.726,3.824+t,j+2.813,5.873+r()*.471,.244+r()*.239)
   }
   lamp()
   for(let i=0;i<3;i++)lights(5+i*8,49.5+i*2.72,10+i*8,42.22+i*1.9,5.08,4,true)
   // A paired street sign, set far enough back to preserve the crossing.
   R(3.36,-.16,4.36,3.36,3.92,4.36,.043,0x666563)
   for(let yaw of [0,D])G(3.36,yaw?3.53:3.13,4.36,yaw,()=>{
      B(0,0,0,1.365,.394,.064,jade)
      for(let s of [-1,1])card(yaw?'doy':'pell',0,0,s*.035,1.34,.373,s<0?Math.PI:0)
   })
 }
 G(b.x,0,b.z,b.ry,()=>{
   const cs=Math.cos(b.ry),sn=Math.sin(b.ry)
   if(near)phase(k,function shopPrints(){printShop(k)})
   for(let [bin,h,n,c,...fronts] of row){
     const ring=b.members[bin]
     if(!ring)continue
     let points=ring.map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
     if(points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])points.pop()
     phase(k,function roofAndWalls(){shell(points,h,c,bin)})
     if(lod===2)continue
     for(let [start,end,bays,names,ladder] of fronts){
       const [x,z]=points[start],[u,v]=points[end],w=Math.hypot(u-x,v-z),yaw=-Math.atan2(z-v,x-u)
       G((x+u)/2,0,(z+v)/2,yaw,()=>{
         const keys=names.split(' '),slot=w/keys.length
         if(n>1)phase(k,function tenementWindows(){upper(bin,w,h,n,bays,keys[0],ladder,c)})
         for(let i=0;i<keys.length;i++)G((i+.5-keys.length/2)*slot,0,0,0,()=>phase(k,function shop(){store(keys[i],slot-.04)}))
       })
     }
   }
   if(near)phase(k,streets,plaza,...seating.map(t=>function patio(){table(...t)}),function finishBays(){printed?.done();cardGeo.dispose()})
 })
}
const seating=[[-.1,32.47,true,0xd43a29],[.65,35.28,true,0x4396ac],[1.14,37.56,false],[1.61,39.27,false],[2.62,42.54,false],[3.02,44.36,false]]
const walls=seating.map(([x,z])=>[[-.56,-.62],[.18,-.87],[.56,.62],[-.18,.87]].map(([u,v])=>[x+u,z+v]))
window.Landmarks||={}
window.Landmarks.chinatown={bins:row.map(a=>String(a[0])),lon:-73.998036675,lat:40.714832799,north:15.04425,w:173,depth:134,h:22,build,walls,phased:true,phaseMid:true,phaseFar:true,
 init(k,b){
   install(k,b,this)
   // The shopfront band starts at 2.65 m. Leave the bilingual signs and
   // double-sided blade panels above the common threshold intact.
   window.CityDoorCut?.(k,b,this,[1001783,1001784,1001782,1001780].map((id,i)=>({
     id,head:2.433,h:2.65,cutReach:.52,fascia:false,trim:[0x32271f,0x752821,0x832520,0x353c38][i]
   })))
 }
}
})()
