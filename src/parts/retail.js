// Greene Street at eye level. Historic and recent tenancies are combined here.
// Entries run from left to right as seen from the street. In particular 72
// shows the earlier Patagonia tenancy, which relocated in early 2025.
// Reference addresses: Acadia Realty 69–73, L3 Capital 72–76, NYC CB2 470
// Broome sidewalk filing, and the shop directories of the individual brands.
window.parts.retail=function(k){
 const {T,box,rod,plane,mat,finish}=k
 const shops=k.shopWindows=new Map()
 const frames={
 // paint, piers, lettering, letters on glass or fascia or projecting canopy
  55:['#263930','limestone','#fff5d8','canopy',[4,2,'Francesco','cafe'],[3,1,'','art'],[3,1,'','art']],
  56:['#2f3031','limestone','#fffbeb','fascia',[4,1,'aflalo','fashion'],[3,1,'KINHOUSE','salon'],[3,1,'','art']],
  57:['#272524','redbrick','#fffdf3','glass',[3,1,'MOOSE KNUCKLES','sport'],[3,1,'LAFAYETTE 148','fashion'],[3,1,'','art']],
  58:['#203537','white','#fff7dc','fascia',[6,2,'WATCHES OF SWITZERLAND','watches']],
  62:['#d7d2c4','cream','#282121','fascia',[6,3,'Reformation','fashion']],
  65:['#3c403d','iron','#f7f3e9','glass',[3,1,'','fashion']],
  66:['#332a26','sandstone','#faf4e8','fascia',[3,1,'SILL 66','art']],
  67:['#282b28','charcoal','#ffffff','fascia',[3,1,'Norrøna','sport']],
  68:['#52433b','sandstone','#fffdf0','glass',[4,2,'INTERIOR DEFINE','home']],
  69:['#292726','limestone','#fffdf5','fascia',[5,2,'BURTON','sport']],
  70:['#252621','charcoal','#fcf9dc','fascia',[3,1,'STONE ISLAND','sport']],
  72:['#354037','cream','#fff7df','fascia',[4,1,'OFFICINE GÉNÉRALE','fashion'],[2,0,'','art'],[4,2,'patagonia','sport']],
  73:['#221f1b','cream','#fffffd','fascia',[5,2,'AMIRI','fashion']],
  75:['#d8d2c4','limestone','#272620','canopy',[3,1,'ANINE BING','fashion']],
  77:['#32312d','iron','#fffaef','glass',[3,1,'ami','fashion']],
  78:['#b8b1a0','limestone','#222723','fascia',[3,1,'','home']],
  79:['#5e4330','limestone','#fff8f1','fascia',[3,1,'LOEWE','fashion']],
  80:['#1e1e1f','white','#fafafa','fascia',[6,3,'SAINT LAURENT','fashion']],
  81:['#24201e','iron','#fffbf3','canopy',[3,1,'GUIZIO','fashion']],
  83:['#162d45','limestone','#fffced','fascia',[6,2,'LONGINES','watches']],
  84:['#2b3031','redbrick','#f3f3ee','glass',[5,2,'BIRKENSTOCK','shoes']]
 }
 const brass=mat(0xc89a5a,.3,.71),nickel=mat(0xc5c5bf,.23,.73),joint=mat(0x141619),bronze=mat(0x52412f,.38,.45)
 const glass=finish('shopglass'),stone=finish('concrete'),iron=finish('iron')
 const fonts={Francesco:'italic 600 96px Georgia',LOEWE:'normal 96px Georgia','patagonia':'900 94px Georgia',Reformation:'normal 100px Georgia',ami:'bold 102px Arial','OFFICINE GÉNÉRALE':'bold 84px Georgia',aflalo:'normal 94px Georgia',LONGINES:'bold 85px Georgia'}
 const entries=Object.keys(frames).flatMap(num=>frames[num].slice(4).filter(v=>v[2]).map(v=>[v[2],frames[num][3]==='glass'?'#fff':frames[num][2]]))
 const ids=[...Object.keys(frames).map(Number),59,61,76],uv=new Map()
 // A single alpha atlas is shared by fascia letters, door plaques, window
 // vinyl and printed hours. Height and width are kept proportional on site.
 let c
 const atlas=k.tex(2048,2048,ctx=>{c=ctx})
 c.textAlign='center';c.textBaseline='middle'
 function label([title,color],i){
     const x=i%2*1024,y=Math.floor(i/2)*128
     c.font=fonts[title]||'600 89px Arial'
     c.fillStyle=color
     c.letterSpacing=title===title.toUpperCase()?'8px':'0px'
     let w=Math.ceil(c.measureText(title).width+25),size=Math.min(w,980)
     c.fillText(title,x+512,y+67,size)
     uv.set(title,[x+512-size/2,y+3,size,122,w/122])
 }
 function addresses(){
   c.letterSpacing='0px'
   ids.forEach((num,i)=>{
     const x=(i%12)*168,y=1420+Math.floor(i/12)*162
     c.font='bold 96px Georgia';c.fillStyle='#ffebbf'
     c.fillText(String(num),x+84,y+80)
     uv.set(num,[x+6,y+16,156,128,1.22])
   })
   c.font='600 40px Arial';c.letterSpacing='5px';c.fillStyle='#f7f4e8'
   c.fillText('OPEN DAILY',360,1790)
   c.font='32px Arial';c.letterSpacing='3px'
   c.fillText('MON — SAT    11 AM   –   7 PM',360,1860)
   c.fillText('SUNDAY    12 PM   –   6 PM',360,1915)
   c.fillRect(122,1824,476,2)
   uv.set('hours',[80,1750,560,210,2.67])
   // Six original pieces of shop stationery fit under the door numbers.
   // Keep paint inside the gutters so the next sheet cannot bleed into it.
   const print=(i,name,paper,fg,draw)=>{
     const x=676+226*i,y=1754
     c.save();c.translate(x,y)
     c.fillStyle=paper;c.fillRect(0,0,218,286)
     c.beginPath();c.rect(0,0,218,286);c.clip()
     c.fillStyle=c.strokeStyle=fg;c.letterSpacing='1px'
     draw((label,Y,size=26,font='Arial')=>{
       c.font='700 '+size+'px '+font;c.fillText(label,109,Y,194)
     })
     c.restore()
     uv.set(name,[x+4,y+4,210,278,210/278])
   }
   print(0,'boards','#1d2528','#fafaf1',title=>{
     title('BURTON',75,48)
     title('N E W   Y O R K',110,14)
     for(let j=0;j<9;j++){
       c.beginPath();c.moveTo(-1,217+j*11)
       for(let i=0;i<=6;i++)c.lineTo(40*i,183+Math.sin(i*1.4+j*.036)*24-j*i*.54+j*14)
       c.lineWidth=j===0?6:2;c.stroke()
     }
   })
   print(1,'field','#393e30','#faf2d4',title=>{
     c.lineWidth=3;c.strokeRect(19,18,180,250)
     title('STONE',103,50);title('ISLAND',150,45)
     c.fillRect(44,192,130,3)
     title('7 0   G R E E N E',224,13)
   })
   print(2,'loft','#a75839','#fff7e3',title=>{
     title('INTERIOR',113,33,'Georgia')
     title('DEFINE',148,33,'Georgia')
     title('S O H O',230,18)
   })
   print(3,'service','#aa2820','#fffcef',title=>{
     title('F.D.N.Y.',48,32);title('AUTO',113,38)
     title('SPKR',155,39);title('CONNECTION',218,20)
     c.lineWidth=4;c.strokeRect(15,15,188,256)
   })
   print(4,'fitting','#ebe5ce','#192630',title=>{
     title('BOOT',49,42);title('FITTING',91,42)
     c.fillRect(31,122,156,5)
     title('TUNE SHOP',167,21)
     title('WAX  /  REPAIR',202,21)
     title('LOWER LEVEL',252,15)
   })
   print(5,'sample','#d8c6a1','#302522',title=>{
     title('Design',64,42,'Georgia');title('Studio',108,40,'Georgia')
     c.fillRect(32,146,154,3)
     title('FABRIC SWATCHES',202,17)
     title('AVAILABLE INSIDE',228,16)
   })
 }
 if(k.phases)k.phases(...entries.map((entry,i)=>()=>label(entry,i)),addresses)
 else {entries.forEach(label);addresses()}
 atlas.anisotropy=8
 const ink=new T.MeshStandardMaterial({map:atlas,roughness:.56,alphaTest:.30,emissiveMap:atlas,emissive:0x686868})
 ink.userData.noShadow=true
 k.night?.tint(ink,'sign',.88)
 function lettering(title,x,y,z,height,limit,ry=0){
   let [u,v,w,h,ratio]=uv.get(title)
   let p=new T.PlaneGeometry(Math.min(limit,ratio*height),height)
   let coords=p.attributes.uv
   for(let i=0;i<coords.count;i++)coords.setXY(i,(u+coords.getX(i)*w)/2048,1-(v+(1-coords.getY(i))*h)/2048)
   p.rotateY(ry);p.translate(x,y,z); k.add(p,ink)
 }
 function portico(w){
   for(const f of [-.10,-.018,.018,.10]){
     const x=w*f,m=finish('cream')
     box(x,.36,.83,.485,.72,.49,m)
     box(x,4.43,.83,.52,.44,.52,m)
     rod(x,.72,.83,x,4.25,.83,.17,m,16)
     for(const [y,r,h] of [[.08,.29,.09],[.65,.245,.07],[.76,.237,.09],[.86,.202,.07],[3.92,.19,.04],[4,.21,.07],[4.12,.226,.18],[4.23,.259,.06]]){
       rod(x,y-h/2,.83,x,y+h/2,.83,r,m,12)
     }
   }
   box(0,4.48,.5,w*.2+.65,.34,1.32,finish('cream'))
   box(0,4.29,.49,w*.2+.72,.055,1.38,finish('cream'))
   box(0,.05,.4,w*.2+.62,.1,1.56,stone)
   box(0,.028,1.25,w*.2+.71,.056,.23,stone)
   for(const x of [-w*.10,-w*.018,w*.018,w*.10])k.block(7.7-.83,k.buildings.find(b=>b.num===72).z+x,.245)
 }
 function awning(cx,w,title,num,tint){
   const sail=mat(num===55?0x284238:num===75?0xe1dccc:0x242020,.91)
   // Side rods meet the leading spar directly below the fabric.
   box(cx,3.61,.67,w,.048,1.48,sail,0,.435)
   box(cx,3.145,1.332,w,.32,.043,sail)
   box(cx,2.99,1.33,w,.02,.05,tint)
   for(const s of [-1,1]){
     const x=cx+s*(w/2-.055)
     rod(x,3.84,.013,x,3.259,1.31,.025,iron)
     rod(x,3.20,.013,x,3.259,1.31,.024,iron)
     rod(x,3.14,.1,x,3.085,1.26,.012,iron)
   }
   if(title)lettering(title,cx,3.14,1.358,.225,w*.7)
 }
 // The cloth has a taut header, free lower corners and separately readable
 // faces. The hem drops towards the free end of the cantilever.
 function flag(x,y,width,id,offset){
   const l=.293+offset,h=width*1.32,r=l+width
   box(x,y,.189,.112,.326,.087,iron)
   rod(x,y,.219,x,y,r+.109,.022,iron,10)
   rod(x,y+.147,.226,x,y,.591,.012,nickel,5)
   rod(x,y,r+.077,x,y,r+.127,.038,brass,8)
   for(const z of [l+.048,r-.048])rod(x,y,z,x,y-.103,z,.011,iron,5)
   const [a,b,w,t]=uv.get(id)
   for(const side of [-1,1]){
     const positions=[],tex=[],indices=[]
     const columns=k.eco?5:9,rows=k.eco?3:5
     for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
       const u=i/columns,v=j/rows
       const swing=v*Math.sin(u*9.3+v*.72)
       positions.push(x+side*.0016+.062*swing,y-.068-h*v-u*.037*v,l+u*width-.022*swing*v)
       tex.push((a+w*(side>0?1-u:u))/2048,1-(b+t*v)/2048)
       if(!i||!j)continue
       const p=positions.length/3-1,q=p-columns-1
       if(side>0)indices.push(q-1,q,p,q-1,p,p-1)
       else indices.push(q-1,p,q,q-1,p-1,p)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
     g.setIndex(indices);g.computeVertexNormals();k.add(g,ink)
   }
 }
 function service(x){
   const y=.714
   // Flush Siamese connection, back plate, retaining chains and twin caps.
   box(x,y,.139,.211,.293,.089,iron)
   rod(x,y,.161,x,y,.264,.092,bronze,10)
   for(const s of [-1,1]){
     rod(x,y,.233,x+.084*s,y,.295,.064,brass,8)
     rod(x+.084*s,y,.284,x+.103*s,y,.34,.066,0x9e3828,8)
     rod(x+.103*s,y,.339,x+.109*s,y,.358,.053,0xc34931,8)
     box(x+.109*s,y,.361,.046,.037,.034,bronze)
     if(!k.eco){
       rod(x+.093*s,y-.045,.322,x+.06*s,y-.17,.254,.005,nickel,4)
       rod(x+.06*s,y-.17,.254,x+.046*s,y-.026,.21,.005,nickel,4)
     }
   }
   box(x,1.109,.158,.174,.22,.026,joint)
   lettering('service',x,1.109,.175,.206,.169)
   const at=new T.Vector3(x,0,.231).applyMatrix4(k.frame())
   k.block(at.x,at.z,.177)
 }
 function front(b){
  const num=b.num
  if(!frames[num])return
  const [paint,pier,letter,style,...spans]=frames[num]
  const bays=[],count=spans.reduce((sum,a)=>sum+a[0],0),step=b.w/count
  const metal=mat(paint,.48,.17),ribs=finish(pier),pull=[55,58,62,72,77,79,83].includes(num)?brass:nickel
  const king=num===72,windowShop=style==='glass',solid=pier.includes('brick')
  k.front(b,()=>{
   if(num===70)flag(step*.5,3.917,.777,'field',.058)
   if(num===69)flag(-step*.5,3.921,.872,'boards',.033)
   if(num===68)flag(.5*b.w-.278,3.963,.662,'loft',.032)
   box(0,4.255,-.176,b.w,.55,.66,metal)
   box(0,4.58,-.108,b.w,.15,.79,ribs)
   box(0,4.517,.22,b.w,.048,.27,ribs)
   box(0,4.466,.16,b.w,.034,.12,metal)
   box(0,4.027,.143,b.w,.068,.145,metal)
   box(0,3.976,.14,b.w,.029,.121,joint)
   // Recessed joints on the shop-bay lines below the cast-iron entablature.
   const split=new Set([0,count])
   let off=0
   for(let [n,door,brand,type] of spans){
    let cx=-b.w/2+(off+n*.5)*step,width=n*step
    const lamps=Math.max(1,Math.round(width/5.27))
    for(let j=0;j<lamps;j++){
      const tint=type==='sport'?0xffeac6:type==='art'?0xffe3b2:0xffce91
      k.night?.light(cx+((j+.5)/lamps-.5)*width,2.54,style==='canopy'?.941:.594,tint,.976,'store')
    }
    split.add(off)
    if(brand&&style==='fascia'){
      lettering(brand,cx,4.254,.161,num===72?.348:num===80?.292:.314,width*.69)
    }
    // Swan necks and flared shades over selected surviving iron fronts.
    if(brand&&[55,66,67,72,77].includes(num))for(const sign of [-1,1]){
      const x=cx+sign*(width/2-.67)
      rod(x,4.418,.153,x,4.418,.245,.066,metal)
      rod(x,4.418,.19,x,4.53,.402,.018,iron)
      rod(x,4.53,.402,x,4.53,.519,.018,iron)
      rod(x,4.53,.519,x,4.406,.603,.018,iron)
      const shade=new T.CylinderGeometry(.045,.141,.134,12)
      shade.translate(x,4.37,.603);k.add(shade,metal)
      rod(x,4.302,.603,x,4.29,.603,.142,iron,12)
      rod(x,4.291,.603,x,4.281,.603,.106,0xc7b897,12)
    }
    if(brand&&style==='canopy')awning(cx,width-.43,brand,num,pull)
    if(brand&&[55,58,67,72,77,81].includes(num)&&!(king&&off===0)){
      const sx=cx+width*.50-.32
      rod(sx,3.84,.10,sx,3.84,1.08,.022,bronze)
      rod(sx,4.21,.15,sx,3.84,.74,.016,bronze)
      for(const z of [.43,.90])rod(sx,3.65,z,sx,3.84,z,.011,bronze)
      box(sx,3.44,.665,.065,.46,.77,metal)
      for(const side of [-1,1])lettering(brand,sx+side*.036,3.44,.665,.116,.67,side*Math.PI*.5)
    }
    for(let i=0;i<n;i++){
     const j=off+i,x=-b.w/2+(j+.5)*step,entry=i===door||(king&&off===4)
     const W=step-.22
     bays.push({x,w:W,door:entry,brand,type})
     // Transom band, including paired panes over historic openings.
     plane(x,3.61,-.049,W,.78,glass)
     box(x,3.226,-.016,W,.099,.16,metal)
     box(x,3.177,.036,W,.032,.093,metal)
     if(!(entry&&windowShop&&brand)){
       if(![62,73,79,80].includes(num))box(x,3.609,-.01,.035,.739,.092,metal)
       if([55,58,72,77].includes(num))for(const f of [-.25,.25])box(x+f*W,3.609,-.011,.029,.739,.081,metal)
     }
     for(let sign of [-1,1]){
       const u=x+sign*(W/2-.023)
       box(u,1.999,-.048,.055,4,.16,metal)
       box(u-sign*.031,1.67,-.046,.018,2.99,.039,joint)
     }
     if(!entry){
       const base=([55,66,72,78].includes(num)?.403:.226)
       plane(x,(3.2+base)*.5,-.043,W-.044,3.2-base,glass)
       box(x,base*.5,-.214,W,base,.616,metal)
       box(x,base-.019,.04,W,.046,.203,metal)
       box(x,.06,.101,W,.12,.049,joint)
       if(base>.33){
         box(x,.206,.1,W-.18,.17,.023,joint)
         box(x,.206,.119,W-.23,.135,.023,metal)
       }
       if(brand&&windowShop&&i===(door?0:n-1))lettering(brand,x,2.454,-.031,.255,W*.79)
       if((num===69&&i===1)||(num===68&&i===3)){
         const u=x+(num===68?-.272:.268)*W
         box(u,1.317,-.128,.356,.472,.034,bronze)
         lettering(num===68?'sample':'fitting',u,1.317,-.106,.447,.339)
         for(const s of [-1,1])rod(u+.124*s,1.55,-.132,u+.124*s,3.165,-.082,.0037,iron,4)
       }
       continue
     }
     const leaf=Math.min(.99,(W-.098)/2)
     if(num===66){
       // A pair of iron-framed glass leaves held open into the room.
       const rw=.912;
       bays[bays.length-1].openWidth=1.72;
       box(x,.009,-.075,W,.018,.67,stone);
       box(x,.021,-.274,1.767,.008,.097,brass);
       box(x,3.131,-.207,W,.055,.374,metal);
       plane(x,2.90,-.31,W-.042,.439,glass);
       box(x,2.691,-.249,W,.09,.217,metal);
       box(x,2.896,-.278,.394,.277,.056,metal);
       lettering(66,x,2.894,-.243,.245,.349);
       for(const s of [-1,1]){
         box(x+s*rw,1.58,-.179,.099,3.16,.37,metal);
         box(x+s*(rw-.041),1.33,-.286,.02,2.641,.037,brass);
         for(const y of [.28,1.34,2.45])rod(x+s*rw,y-.074,-.376,x+s*rw,y+.074,-.376,.023,bronze,10);
         k.group(x+s*rw,0,-.379,-s*Math.PI/2,()=>{
           const center=-s*.445;
           for(const z of [0,Math.PI])plane(center,1.395,0,.767,2.323,glass,z);
           for(const edge of [.042,.849])box(-s*edge,1.345,0,.078,2.586,.068,metal);
           box(center,.158,0,.818,.218,.062,metal);
           box(center,2.572,0,.844,.13,.067,metal);
           for(const j of [-1,1]){
             box(center,.158,.035*j,.76,.146,.008,bronze);
             const u=-s*.802;
             rod(u,.841,j*.108,u,1.558,j*.108,.016,brass,12);
             for(const y of [.902,1.5])rod(u,y,0,u,y,.108*j,.012,brass);
           }
         });
       }
       continue
     }
     box(x,.056,-.07,W,.112,.788,stone)
     box(x,.115,-.25,leaf*2,.013,.195,nickel)
     box(x,.12,.066,leaf*1.89,.013,.394,joint)
     box(x,3.131,-.207,W,.055,.374,metal)
     plane(x,2.90,-.31,W-.042,.439,glass)
     box(x,2.691,-.249,W,.09,.217,metal)
     for(let s of [-1,1]){
       const u=x+s*(W/2-.066)
       box(u,1.608,-.185,.05,3.177,.36,metal)
       const delta=W/2-leaf
       if(delta>.12)plane(x+s*(leaf+delta/2),1.378,-.318,delta,2.56,glass)
       const edge=x+s*(leaf-.036)
       box(edge,1.392,-.291,.073,2.58,.11,metal)
       box(x+s*.036,1.392,-.291,.068,2.58,.11,metal)
       plane(x+s*leaf*.5,1.412,-.317,leaf-.07,2.427,glass)
       box(x+s*leaf*.5,.205,-.291,leaf,.193,.113,metal)
       box(x+s*leaf*.5,.178,-.226,leaf-.061,.091,.017,pull)
       box(x+s*leaf*.5,2.606,-.291,leaf,.094,.108,metal)
       const handle=x+s*.101
       rod(handle,.808,-.160,handle,1.574,-.160,.019,pull)
       for(let y of [.878,1.507])rod(x+s*.043,y,-.245,handle,y,-.16,.016,pull)
     }
     box(x,2.896,-.278,.394,.277,.056,metal)
     lettering(king&&x<0?76:num===57?57+2*(off/3):num,x,2.894,-.243,.245,.349)
     lettering('hours',x+leaf*.50,1.625,-.298,.144,leaf*.71)
     box(x+W*.5-.069,1.35,.029,.095,.235,.052,bronze)
     box(x+W*.5-.069,1.378,.057,.078,.121,.01,joint)
     rod(x+W*.5-.069,1.278,.055,x+W*.5-.069,1.278,.071,.022,brass)
     if(brand&&windowShop)lettering(brand,x,3.603,-.021,.238,W*.88)
    }
    off+=n
   }
   for(let j=0;j<=count;j++){
     const edge=j===0||j===count,f=edge||split.has(j)
     const w=edge?.239:f||solid?.374:.22
     const x=-b.w*.5+j*step+(j===0?w*.5:j===count?-w*.5:0)
     const m=solid||f||king?ribs:metal
     const deep=solid||f?.146:.091
     const half=edge?.003:.038
     box(x,2,-.113,w,4,.38,m)
     box(x,2.01,.061,w*.78,3.8,deep,m)
     box(x,2.14,.06+deep*.50,w*.43,3.207,.031,m)
     box(x,.226,-.041,w+half,.452,.46,m)
     box(x,.085,-.03,w+half*2,.17,.52,stone)
     box(x,.456,.117,w+half*2,.066,.212,m)
     box(x,3.861,.073,w+half,.217,.31,m)
     box(x,3.755,.069,w+half*2,.051,.356,m)
     if(!solid)box(x,3.939,.121,w+half*3,.079,.274,m)
     if(j===1&&[57,65,68,70,73,78,83].includes(num)||j===3&&[62,69].includes(num))service(x)
   }
   if(king)portico(b.w)
  })
  shops.set(num,{type:spans[0][3],bays,glassBottom:.3})
 }
 for(const b of k.buildings){
   if(k.phases)k.phases(()=>front(b))
   else front(b)
 }
}

