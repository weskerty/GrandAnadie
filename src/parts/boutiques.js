// Spring–Prince and Grand–Broome at sidewalk level. See research/retail.md.
// A record describes a front from pavement left to right as viewed from Greene.
// Each tenant owns a run of structural bays, with a door index within the run.
;(function(){
 const shops={
  33:['pale','white',[8,3,33,'Acne Studios','fashion','pane']],
  37:['olive','iron',[5,2,39,'ZIMMERMANN','fashion','blade']],
  41:['olive','iron',[5,2,41,'VERONICA BEARD','fashion','canvas']],
  38:['olive','sandstone',[5,2,40,'','art','plain'],[6,3,38,'FJÄLLRÄVEN','sport','blade']],
  42:['plum','cream',[3,1,44,'','art','plain'],[3,1,42,'NUDE PROJECT','fashion','pane']],
  45:['shell','cream',[3,1,45,'STAUD','fashion','lintel']],
  46:['slate','cream',[3,1,50,'','art','plain'],[3,1,46,'Artemide','home','blade']],
  47:['carbon','redbrick',[6,3,47,'Theory','fashion','pane']],
  51:['carbon','redbrick',[4,2,51,'FRAME','fashion','lintel']],
  52:['slate','redbrick',[3,1,52,'','art','plain']],
  53:['walnut','cream',[4,1,53,'A.L.C.','fashion','pane']],
  54:['olive','cream',[5,2,54,'SAVOIR','home','canvas'],[4,1,54,'','home','plain']],
  55:['carbon','limestone',[5,2,55,'ISABEL MARANT','fashion','pane']],
  87:['walnut','limestone',[4,2,87,'','art','plain'],[5,2,89,'ETRO','fashion','lintel']],
  90:['slate','redbrick',[4,2,90,'','home','plain'],[5,2,121,'Bang & Olufsen','home','blade']],
  91:['red','white',[3,1,91,'Eric Emanuel','sport','pane']],
  92:['carbon','slate',[2,0,94,'GIVENCHY','fashion','lintel'],[2,0,92,'Kujten','fashion','pane']],
  93:['pale','cream',[4,2,93,'Chloé','fashion','canvas'],[3,1,95,'Herno','sport','pane'],[3,1,97,'TIFFANY & CO.','watches','teal'],[3,1,99,'FENDI','fashion','lintel']],
  96:['pale','cream',[3,1,96,'BURBERRY','fashion','pane']],
  98:['carbon','iron',[3,1,98,'alice + olivia','fashion','blade']],
  100:['walnut','limestone',[3,1,100,'MCM','fashion','lintel']],
  101:['olive','limestone',[4,2,101,'BOTTEGA VENETA','fashion','pane'],[6,2,105,'DIOR','fashion','canvas']],
  102:['pale','cream',[3,1,102,'Cartier','watches','twin']],
  103:['pale','cream',[5,2,105,'DIOR','fashion','canvas']],
  104:['carbon','limestone',[1,0,110,'SOHO BLDG','art','lobby'],[3,1,110,'BALENCIAGA','fashion','recessed'],[1,0,104,'','art','lobby']],
  107:['slate','cream',[3,1,107,'DIOR','fashion','pane']],
  109:['pale','cream',[3,1,109,'DIOR','salon','lintel']],
  111:['carbon','limestone',[3,1,111,'VERSACE','fashion','blade']],
  112:['pale','white',[5,2,112,'STELLA McCARTNEY','fashion','pane']],
  113:['carbon','redbrick',[3,1,113,'AG','fashion','blade']],
  114:['pale','cream',[5,2,116,'LOUIS VUITTON','fashion','lintel']],
  118:['pale','cream',[5,2,118,'LOUIS VUITTON','fashion','lintel']],
  115:['chalk','white',[4,2,121,'GROWN BRILLIANCE','watches','lintel'],[4,2,110,'CAMPER','shoes','folds']],
  122:['carbon','redbrick',[3,1,122,'LV²','fashion','pane']]
 }
 const color={pale:0xeee7db,putty:0x928b81,shell:0xd2c8b8,claret:0x622131,carbon:0x262624,slate:0x364146,olive:0x243936,plum:0x443437,walnut:0x563e2f,red:0x8b332c,chalk:0xf0f0ea}
 const roman=new Set(['Chloé','Herno','ETRO','DIOR','TIFFANY & CO.','SOHO BLDG','BOTTEGA VENETA','GROWN BRILLIANCE','SAVOIR'])
 const punctuation={'Cartier':'italic 600 87px "Palatino Linotype", Georgia','Kujten':'italic 84px Georgia','Eric Emanuel':'bold italic 77px Arial','LV²':'bold 86px Georgia','LV':'italic 88px Georgia','alice + olivia':'bold 78px Georgia','Chloé':'bold 88px "Times New Roman"'}
 function styleFor(b){
   if(b.retail)return b.retail
   if(shops[b.num])return shops[b.num]
   const tone=['olive','putty','walnut','slate','carbon'][Math.abs(b.num)%5]||'carbon'
   const count=Math.max(1,Math.round(b.w/2.67))
   return [tone,/brick/i.test(b.mat)?'redbrick':'cream',[count,Math.floor(count*.5),b.num,'','art','plain']]
 }
 // Keep tiny address and entrance decals on one sheet with the fascia text.
 function makeSignage(k,fronts){
   const T=k.T,uv=new Map(),ids=new Set(),titles=new Set()
   for(const [,info] of fronts)for(const [, ,id,s] of info.slice(2)){ids.add(id);if(s)titles.add(s)}
   for(const [b] of fronts)if([115,122,87,90].includes(b.num)&&b.returnWidth)ids.add(({115:110,122:108,87:127,90:121})[b.num])
   if(fronts.some(([b])=>b.num===114))titles.add('LV')
   const W=1536,H=Math.ceil(titles.size/2)*112+Math.ceil(ids.size/12)*114+156
   const north=fronts.some(([b])=>b.zone==='north')
   const mapW=north?1408:W,mapH=Math.ceil(H*mapW/W)
   let c
   const map=k.tex(mapW,mapH,ctx=>{c=ctx})
   {
     c.scale(mapW/W,mapH/H)
     c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
     let i=0
     function nameplate(name){
       const x=i%2*768+384,y=Math.floor(i/2)*112+56
       c.font=punctuation[name]||(roman.has(name)?'normal 84px Georgia':name==='Theory'?'normal 80px Arial':'600 78px Arial')
       c.letterSpacing=name===name.toUpperCase()?'7px':'0px'
       const raw=c.measureText(name).width+28,width=Math.min(734,raw)
       c.fillText(name,x,y+3,width-15)
       uv.set(name,[x-width/2,y-51,width,102,raw/102])
       i++
     }
     function addresses(){
     const top=Math.ceil(titles.size/2)*112
     i=0;c.letterSpacing='0px'
     for(const id of ids){
       const x=i%12*128+64,y=top+Math.floor(i/12)*114+57
       c.font='bold 65px Georgia'
       c.fillText(String(id),x,y,112)
       uv.set(id,[x-60,y-48,120,96,1.25])
       i++
     }
     c.letterSpacing='2px';c.font='bold 31px Arial'
     c.fillText('S O H O',185,H-125);c.fillRect(53,H-101,264,2)
     c.font='24px Arial';c.fillText('MON – SAT   11 – 7',185,H-72);c.fillText('SUN   12 – 6',185,H-29)
     uv.set('hours',[20,H-151,330,146,2.26])
     c.font='600 50px Arial';c.fillText('PULL',498,H-70)
     uv.set('pull',[401,H-110,194,80,2.42])
     c.font='bold 60px Arial';c.fillText('SPRINKLER',985,H-90);c.font='33px Arial';c.fillText('FIRE DEPT. CONNECTION',985,H-36)
     uv.set('fire',[731,H-139,508,136,3.73])
     }
     if(k.phases)k.phases(...Array.from(titles,name=>()=>nameplate(name)),addresses)
     else{titles.forEach(nameplate);addresses()}
   }
   map.anisotropy=8
   const inks={}
   return (msg,x,y,z,h,limit,c=0xfff4e2,ry=0)=>{
     if(!uv.has(msg))return
     // The blade, valance and opening hours use the same paint within
     // this block. Keep the dark bronze inscription at 102 distinct.
     if(north&&c!==0x574938)c=c>=0x808080?0xfff4e2:0x211d19
     if(!inks[c]){
       const m=inks[c]=new T.MeshStandardMaterial({map,color:c,emissive:c,emissiveMap:map,emissiveIntensity:.32,roughness:.51,alphaTest:.3})
       m.userData.noShadow=true
     }
     const [u,v,w,l,r]=uv.get(msg)
     const p=new T.PlaneGeometry(Math.min(limit,h*r),Math.min(h,limit/r*1.24))
     const a=p.attributes.uv
     for(let i=0;i<4;i++)a.setXY(i,(u+w*a.getX(i))/W,1-(v+l*(1-a.getY(i)))/H)
     p.rotateY(ry);p.translate(x,y,z);k.add(p,inks[c])
   }
 }
 function build(k,list=k.buildings){
   const {T,front,box,rod,plane,mat,finish:f}=k
   const specs=list.map(b=>[b,styleFor(b)])
   const label=makeSignage(k,specs)
   const iron=f('iron'),glass=f('shopglass'),bed=f('concrete'),bronze=mat(0xc19a63,.31,.62),nickel=mat(0xb7c1bf,.27,.7)
   const seal=0x131414,flush=0x383838,white=0xfff9ef,black=0x1f1c19
   const lit=new T.MeshStandardMaterial({color:0xffedd3,emissive:0xffddb2,emissiveIntensity:1.48})
   lit.userData.noShadow=true
   const windows=k.shopWindows||(k.shopWindows=new Map())
   // Capital and base are separate so adjacent historic fronts can share an order.
   function fluted(x,paint){
      rod(x,.44,.074,x,3.684,.074,.135,paint,12)
      for(const [y,d,r] of [[.49,.061,.184],[.566,.062,.156],[3.47,.05,.158],[3.68,.149,.212],[3.775,.046,.246]]){
         rod(x,y-d/2,.074,x,y+d/2,.074,r,paint,12)
      }
      for(let i=-4;i<=4;i++){
         const a=i*.389,s=Math.sin(a),c=Math.cos(a)
         rod(x+s*.121,3.48,.075+c*.121,x+s*.215,3.714,.075+c*.215,.03,paint,5)
         box(x+s*.135,2.05,.074+c*.135,.013,2.728,.015,paint,a)
      }
   }
   function cabane(x,w,p,tone,title){
      const sail=tone==='claret'?0x7d202a:tone==='pale'?0xeae2d2:tone==='shell'?0x434235:0x1d2527
      const inverse=tone==='pale'?black:white
      box(x,3.675,.706,w,.038,1.48,sail,0,.472)
      box(x,3.207,1.349,w,.315,.044,sail)
      box(x,3.059,1.372,w,.016,.011,inverse)
      let n=Math.ceil(w/1.21)
      for(let j=0;j<=n;j++){
        const u=x+(j/n-.5)*(w-.032)
        box(u,3.681,.712,.021,.052,1.473,sail,0,.472)
        rod(u,3.905,.083,u,3.308,1.348,.015,iron)
        if(j===0||j===n)rod(u,3.178,.145,u,3.308,1.33,.022,iron)
      }
      label(title,x,3.218,1.377,title==='Cartier'?.149:.236,w*.75,inverse)
   }
   function hanging(title,x,paint,ink){
     rod(x,3.94,.034,x,3.94,.977,.019,iron)
     rod(x,4.286,.19,x,3.94,.626,.015,iron)
     for(const z of [.368,.822])rod(x,3.94,z,x,3.74,z,.013,iron)
     box(x,3.514,.595,.082,.483,.746,paint)
     for(const s of [-1,1])label(title,x+s*.044,3.52,.595,.117,.667,ink,s*Math.PI/2)
   }

   // One display sheet for the Spring–Prince row. Artwork is original,
   // fitted inside the existing glass and behind the live display props.
   let art
   function buildArt(){
     if(art)return art
     const canvas=k.tex(576,576,c=>{
       c.scale(.75,.75)
       const r=k.rng(142071)
       function rectangle(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
       function line(color,width,x,y,u,v){c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
       function disc(color,x,y,rad){c.fillStyle=color;c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fill()}
       for(let j=0;j<9;j++){
         c.save();c.translate(j%3*256,Math.floor(j/3)*256)
         c.beginPath();c.rect(0,0,256,256);c.clip()
         rectangle(['#65151d','#ba9b79','#b66f33','#ded6c6','#424034','#c58a34','#203843','#766757','#363533'][j],0,0,256,256)
         if(j===0){
           const g=c.createRadialGradient(126,106,9,131,111,154)
           g.addColorStop(0,'#fff4cd');g.addColorStop(.47,'#ce9947');g.addColorStop(.77,'#812324');g.addColorStop(1,'#280c15')
           rectangle(g,0,0,256,256)
           for(let l=0;l<62;l++){
             c.save();c.translate(128,116);c.rotate(l*Math.PI/31)
             line(l%2?'#6613197c':'#fee0a5ab',1.34,0,36,0,135);c.restore()
           }
           for(let w of [45,48,84,91,96]){
              c.beginPath();c.arc(128,116,w,0,Math.PI*2);c.lineWidth=1.49;c.strokeStyle='#f6cf79';c.stroke()
           }
           disc('#982329',128,116,34);disc('#ae873f',128,116,30);disc('#56121b',128,116,28)
         }
         if(j===1){
           for(let q=0;q<2;q++){
             for(let l=27;l<256;l+=124){
               rectangle('#362b288c',l,0,19,256)
               rectangle('#faf2de9e',l+23,0,13,256)
               rectangle('#1c1c1e9a',l+39,0,8,256)
               rectangle('#762722b2',l+88,0,3,256)
             }
             c.translate(256,0);c.rotate(Math.PI*.5)
           }
         }
         if(j===2){
           for(let l=0;l<8;l++){
             rectangle('#9b552b',0,32*l,256,1.14)
             for(let t=0;t<13;t++)line('#fcaf654f',.73,t*22,32*l,22*t+24,32*l+31)
           }
           for(let y of [0,78,162,239]){
             rectangle('#42221a',0,y,256,14)
             rectangle('#ffe2ab',0,y+2,256,1)
             for(let x=7;x<256;x+=17)disc('#e3b469',x,y+7,1.54)
           }
           for(let x of [35,203]){
              rectangle('#522819',x,0,16,256);rectangle('#fcba67',x+2,0,1,256)
              for(let y of [7,85,169,246])rectangle('#e9c481',x-2,y-6,20,15)
           }
         }
         if(j===3){
           for(let s of [-1,1])for(let x=-256;x<570;x+=29){
             line('#8d8175',1.28,x,0,x+s*256,256)
             line('#fff8de',1.27,x+2,0,x+s*256+2,256)
           }
           for(let j=0;j<17;j++)for(let x=j%2?14.5:0;x<266;x+=29)disc('#8d8069',x,j*14.5,1.86)
         }
         if(j===4||j===5||j===6){
           for(let l=0;l<31;l++){
             c.beginPath()
             c.arc(j===6?195:32,j===4?22:199,42+l*7.84,0,Math.PI*2)
             c.strokeStyle=l%6===0?'#f4d49b':'#e5c28f75'
             c.lineWidth=l%6===0?3.21:.81;c.stroke()
             if(j===6)disc('#efffff',18+r()*218,18+r()*218,.87+r()*1.71)
           }
         }
         if(j===7){
            for(let x=0;x<256;x++){
               rectangle('rgba(240,236,201,'+(.14+.134*Math.sin(x*.449)+r()*.04)+')',x,0,1,256)
            }
         }
         if(j===8){
            for(let i=0;i<8;i++)for(let l=0;l<18;l++){
               const x=8+14*l,y=9+i*15
               disc('#121514',x,y,5.99);disc('#455159',x,y-.8,4.72)
               disc('#bfcac9',x-1.25,y-1.85,2.421)
            }
            for(let i=0;i<7;i++)for(let l=0;l<9;l++){
               const x=l*15+4,y=139+i*17
               line('#191918',3,x+2,y+2,x+10,y+9);line('#a7a9a6',2.5,x,y,x+8,y+7)
            }
            rectangle('#997a50',146,128,110,128)
            rectangle('#201c19',156,146,90,37)
            for(let i=0;i<3;i++)for(let l=0;l<3;l++){
               const x=173+29*l,y=198+i*22
               disc('#2d2b28',x,y,8.74);disc('#cdc8b2',x-1,y-.27,6.4)
            }
            disc('#6daecc',207,164,13)
         }
         if(j!==8){
           const vignette=c.createRadialGradient(124,67,15,128,106,203)
           vignette.addColorStop(0,'#fff4c974');vignette.addColorStop(.61,'#6741220d');vignette.addColorStop(1,'#241410a9')
           rectangle(vignette,0,0,256,256)
         }
         c.restore()
       }
     })
     const sheet=new T.MeshStandardMaterial({map:canvas,emissiveMap:canvas,emissive:0xffe4bd,emissiveIntensity:.284,roughness:.537,metalness:.167})
     sheet.userData.noShadow=true
     const tiles=Array.from({length:11},(_,j)=>{
        let x=j%3*256,y=Math.floor(j/3)*256,w=256,h=256
        if(j===8)h=125
        if(j===9){x=512;y=644;w=139;h=123}
        if(j===10){x=658;y=640;w=110;h=128}
        const g=new T.PlaneGeometry(),uv=g.attributes.uv
        for(let i=0;i<4;i++)uv.setXY(i,(x+2+(w-4)*uv.getX(i))/768,1-(y+2+(h-4)*(1-uv.getY(i)))/768)
        return g
     })
     const M=new T.Matrix4(),scale=new T.Vector3()
     return art=(j,x,y,z,w,h,angle=0)=>k.add(tiles[j],sheet,M.makeRotationX(angle).scale(scale.set(w,h,1)).setPosition(x,y,z))
   }
   const campaigns=new Map([['Cartier',0],['BURBERRY',1],['LOUIS VUITTON',2],['DIOR',3],['ETRO',4],['FENDI',5],['GROWN BRILLIANCE',6],['MCM',7]])
   function campaign(n,name,x,w,i,j,sill,top){
     if(!campaigns.has(name)||w<.91)return
     const style=campaigns.get(name)
     if(style!==0&&style!==2&&style!==6&&i%2!==0)return
     const wide=Math.min(w-.148,2.584),H=top-sill-.093
     const y=sill+.037+H*.5,z=-1.868
     const frame=style===0||style===2?bronze:style===6?nickel:0x93816a
     const patch=buildArt()
     box(x,y,z-.05,wide,H,.089,frame)
     patch(style,x,y,z,wide-.051,H-.052)
     for(const s of [-1,1]){
        const X=x+s*(wide/2-.053)
        box(X,y,z+.031,.036,H-.064,.058,frame)
        box(X-s*.032,y,z+.048,.019,H-.128,.022,lit)
        if(style===0||style===6){
           // Narrow bevel on the recessed jewelry case. Sales plinths
           // and the watches themselves are installed by interiors.js.
           box(x+s*(wide/2-.118),1.361,-.608,.016,.639,.016,frame)
           box(x+s*(wide/2-.118),1.667,-.853,.011,.019,.49,frame)
        }
     }
     if(style===0||style===6){
       for(const z of [-.603,-1.113])box(x,1.677,z,wide-.213,.023,.037,frame)
       box(x,1.138,-.671,wide-.16,.039,.042,frame)
       for(let i=-2;i<=2;i++)box(x+i*wide*.147,1.117,-.625,.061,.023,.027,lit)
     }
     if(style===2){
       for(let j=0;j<3;j++)for(let s of [-1,1])
          box(x+s*wide*.347,sill+.275+j*H*.326,z+.036,.096,.157,.047,bronze)
     }
   }
   function display(x,w,yBase,top,paint,type,model,sg){
     const sill=[33,91,92,104,115].includes(model)?.10:yBase
     const h=top-sill
     plane(x,sill+h*.5,-.041,w,h,glass)
     box(x,sill*.5,-.112,w,sill,.332,paint)
     box(x,.045,.052,w,.092,.048,seal)
     if(sill>.12){
       box(x,sill-.027,.058,w,.056,.125,paint)
       if(sill>.33){
         box(x,sill*.54,.055,w-.172,sill-.181,.036,seal)
         box(x,sill*.54,.083,w-.216,sill-.211,.032,paint)
       }
     }
     for(let s of [-1,1]){
       box(x+s*(w/2-.019),top*.5,-.048,.04,top,.13,paint)
       box(x+s*(w/2-.043),sill+h*.5,-.024,.009,h,.046,seal)
     }
     if(type==='watches'&&sg==='teal'){
       for(const s of [-1,1])box(x+s*(w/2-.074),sill+h*.5,-.103,.066,h,.106,0x75c9c4)
       box(x,sill+.025,-.098,w,.05,.07,0x75c9c4)
     }
     if(model===115&&sg==='folds'){
       const n=Math.max(3,Math.ceil(w/.215))
       for(let i=0;i<n;i++){
         const X=x+(i+.5-n/2)*w/n
         box(X,1.685,-.195,.034,2.99,.28,0xba2428,-.42)
         for(let j=0;j<6;j++)box(X,.352+j*.482,-.217,w/n,.018,.253,0xebe1d7)
       }
     }
   }
   function entrance(x,w,top,paint,knob,digits,variant,fancy,letter){
     // Returns, sill, seal and threshold sit at separate depths below a
     // glazed transom. A narrow opening uses a single offset-pull leaf.
     const count=w<1.775?1:2
     const leaf=Math.min((w-.109)/count,1.06),apron=leaf*count
     const hdr=Math.min(2.806,top-.31),h=hdr-.128
     box(x,.047,-.062,w,.097,.809,bed)
     box(x,.107,-.255,apron,.023,.212,knob)
     box(x,.106,.064,apron*.96,.02,.364,seal)
     box(x,top-.035,-.182,w,.064,.41,paint)
     box(x,hdr-.005,-.241,w,.107,.193,paint)
     plane(x,(hdr+top)/2,-.32,w-.08,top-hdr,glass)
     const chk=(w-apron)/2
     for(let s of [-1,1]){
       box(x+s*(w/2-.027),top/2,-.169,.055,top,.386,paint)
       if(chk>.075)plane(x+s*(w/2-chk*.5),.106+h/2,-.318,chk,h,glass)
       box(x+s*apron/2,.107+h/2,-.274,.062,h,.121,paint)
     }
     for(let i=0;i<count;i++){
       const p=x+(i-(count-1)/2)*leaf,s=i===1?1:-1
       const foot=fancy?.256:.151
       plane(p,.123+h/2,-.317,leaf-.035,h,glass)
       for(let dir of [-1,1])box(p+dir*(leaf/2-.033),.107+h/2,-.276,.061,h,.097,paint)
       box(p,.102+foot/2,-.272,leaf,foot,.114,paint)
       box(p,.177,-.209,leaf-.048,.113,.015,knob)
       box(p,hdr-.078,-.269,leaf,.082,.126,paint)
       if(fancy)for(const yy of [.102+foot,hdr-.118])box(p,yy,-.254,leaf,.019,.128,knob)
       const hx=p-s*(leaf/2-.136),lo=variant?.673:.842,hi=variant?1.78:1.458
       rod(hx,lo,-.127,hx,hi,-.127,.018,knob)
       for(const y of [lo+.058,hi-.058])rod(hx,y,-.123,hx+s*.086,y,-.29,.015,knob)
       if(i===count-1){
          label('hours',p,1.555,-.304,.137,leaf*.54)
          label('pull',hx,1.9,-.307,.039,.108)
       }
     }
     if(top-hdr>.32){
        const cy=(hdr+top)/2
        box(x,cy,-.298,.399,.245,.047,paint)
        label(digits,x,cy,-.268,.214,.324,letter)
     }
     if(w>1.31){
       const sx=x+w/2-.086
       box(sx,1.39,.033,.143,.25,.056,iron)
       box(sx,1.422,.067,.108,.146,.019,seal)
       for(let r=0;r<3;r++)box(sx,1.398+r*.028,.079,.073,.011,.011,knob)
       rod(sx,1.309,.064,sx,1.309,.083,.019,knob)
     }
   }
   function fire(x){
     box(x,1.145,.224,.38,.119,.018,0x9a2019)
     label('fire',x,1.146,.235,.108,.334)
     rod(x,.72,.136,x,.72,.324,.104,iron)
     for(let s of [-1,1]){
       rod(x,.72,.297,x+s*.11,.697,.411,.062,0xb33d33)
       rod(x+s*.1,.697,.379,x+s*.125,.697,.436,.069,bronze)
       rod(x+s*.127,.697,.436,x+s*.129,.697,.446,.048,seal)
     }
   }
   function scroll(x,w,m){
     box(x,3.943,.128,w+.24,.125,.282,m)
     box(x,4.042,.247,w+.3,.09,.173,m)
     for(const s of [-1,1]){
       const X=x+s*(w/2+.065)
       for(let i=0;i<7;i++)box(X,3.604+i*.044,.112+i*.016,.194,.061,.119+i*.033,m)
       rod(X-.106,3.83,.28,X+.106,3.83,.28,.085,m,12)
       rod(X-.111,3.83,.28,X+.111,3.83,.28,.048,bronze,10)
     }
   }
   // Distinct appointments at the entrances documented in LPC 2025.
   function cartierDoor(x,w){
     const oak=0x44291f,relief=0x583729
     box(x,2.024,-.128,w,4.062,.158,oak)
     for(const s of [-1,1]){
       const u=x+s*.365
       box(u,1.148,-.014,.711,2.29,.105,relief)
       for(const [h,y] of [[.535,.379],[1.311,1.429]]){
         box(u,y,.043,.542,h,.04,oak)
         box(u,y,.077,.488,h-.045,.038,relief)
       }
       box(x+s*(w/2-.043),2.002,-.047,.084,4,.107,oak)
     }
     box(x,2.323,-.002,w,.091,.155,oak)
     // Brass escutcheons, recessed transom and iron vault-light threshold.
     const patch=buildArt(),dark=0x251814
     for(const s of [-1,1]){
       const u=x+.365*s
       box(u,2.354,.098,.734,.061,.173,relief)
       box(u,2.415,.052,.728,.025,.123,dark)
       for(let yy of [.153,.66,1.981])box(u,yy,.111,.499,.013,.042,bronze)
       box(x+s*.095,1.293,.098,.069,.778,.036,bronze)
       rod(x+s*.101,1.027,.158,x+s*.101,1.538,.158,.018,bronze,6)
       for(let t of [1.04,1.523])box(x+s*.1,t,.127,.039,.034,.083,bronze)
       box(x+s*(w*.5-.137),3.211,.041,.081,1.31,.139,relief)
       box(u,3.234,-.031,.663,1.124,.062,relief)
       box(u,3.234,.014,.577,1.032,.056,oak)
       for(let yy of [2.65,3.828])box(u,yy,.061,.731,.043,.158,relief)
     }
     box(x,.052,.203,w+.096,.104,.563,0x302e2b)
     for(let i=0;i<3;i++)patch(9,x+(i-1)*(w-.01)/3,.108,.207,(w-.069)/3,.501,-Math.PI/2)
     box(x,.072,.489,w+.081,.068,.029,0x6d675d)
     box(x,2.544,.023,1.472,.18,.12,relief)
     label(102,x,2.548,.089,.224,.481,white)
   }
   function stoop(b,x,w){
     const basalt=0x29282a,paint=0xddd8c9
     for(let j=0;j<4;j++){
       const h=.145*(j+1),z=.867-.243*j
       box(x,h*.5,z,w+.18,h,.246,basalt)
       box(x,h-.022,z+.124,w+.195,.046,.044,0x403d3b)
       const tile=buildArt()
       for(let i=-1;i<=1;i++)tile(8,x+i*(w+.119)/3,h+.004,z,(w+.084)/3,.204,-Math.PI/2)
     }
     for(const s of [-1,1]){
       const X=x+s*(w/2+.021)
       rod(X,.52,.098,X,1.418,.098,.018,paint)
       rod(X,.099,.877,X,.979,.877,.019,paint)
       rod(X,1.419,.088,X,.976,.88,.023,paint)
       rod(X,1.418,.1,X,1.418,-.082,.022,paint)
       rod(X,1.143,.101,X,.69,.875,.013,paint)
       // Deliberately avoid locating obstacles in the path between steps and pots.
       k.block(b.x-.824,b.z+X,.186)
     }
     for(let j=1;j<6;j++)k.block(b.x-.78,b.z+x-w*.5+w*j/6,.213)
   }
   function roussHead(x,w,address,labelText){
      // Segmental lintel over the two outer doorways. A shallow prism fills
      // the spandrel and receives the relief bricks above the metal insert.
      const face=f('redbrick')
      box(x,4.115,-.202,w+.001,1.069,.325,face)
      box(x,4.378,.007,w,.461,.15,face)
      box(x,3.427,-.088,w+.09,.482,.212,0x3e3938)
      box(x,3.689,.028,w+.165,.074,.247,iron)
      box(x,3.186,.023,w+.118,.078,.224,iron)
      if(labelText)label(labelText,x,3.453,.026,.258,w*.868,white)
      else label(address,x,3.45,.029,.242,w*.77,white)
      const curve=new T.Shape()
      curve.moveTo(-w/2,3.724);curve.quadraticCurveTo(0,4.125,w/2,3.724);curve.closePath()
      const mesh=new T.ShapeGeometry(curve,12);mesh.translate(x,0,.117);k.add(mesh,0xc4bcb0)
      const n=23
      for(let i=0;i<n;i++){
         const u=(i+.5)/n-.5,t=3.908-u*u*.794
         box(x+u*w,t+.228,.034,w/n-.009,.454,.111,face,0,0,-u*.46)
      }
   }
   // Printed canvas on diagonal wall mounts. Both sides of the projecting
   // banner read correctly. A slight belly and turned hems catch sidelight.
   function flag(x,style){
     const lv=style==='LV',z0=.64,z1=2.044,y=5.76,h=1.469
     const fabric=lv?0x872433:0xf4efe4,trim=lv?0xecdacf:0x272521
     box(x,5.28,.207,.134,.536,.132,iron)
     rod(x,5.109,.21,x,y,1.081,.036,nickel)
     rod(x,5.38,.242,x,y,.68,.031,nickel)
     rod(x,y,z0-.091,x,y,z1+.085,.031,nickel)
     for(const z of [z0+.089,z1-.089])rod(x,y+.024,z,x,y-.151,z,.016,bronze)
     const fx=u=>x+.027*Math.sin(7*u)+.035*u
     const sheet=new T.PlaneGeometry(1,1,13,6)
     const pos=sheet.attributes.position,tex=sheet.attributes.uv
     for(let i=0;i<pos.count;i++){
       const u=tex.getX(i),v=1-tex.getY(i)
       pos.setXYZ(i,fx(u)*v+x*(1-v),y-.122-v*(h+.023*Math.sin(9*u)),z0+(z1-z0)*u)
     }
     sheet.computeVertexNormals()
     k.add(sheet,fabric)
     sheet.setIndex(Array.from(sheet.index.array).reverse())
     sheet.computeVertexNormals()
     k.add(sheet,fabric)
     for(let i=0;i<13;i++){
       const u=i/13,v=(i+1)/13
       rod(fx(u),y-h-.122-.023*Math.sin(9*u),z0+(z1-z0)*u,fx(v),y-h-.122-.023*Math.sin(9*v),z0+(z1-z0)*v,.011,trim,5)
     }
     for(const s of [-1,1])label(style,x+s*.045+.008,y-h/2-.122,1.342,lv?1.057:.42,1.171,trim,Math.PI*s/2)
   }
   function create(b,[tone,pier,...spans]){
     const n=b.num,south55=n===55&&b.z>10,cropped=south55?2.1:0
     const count=spans.reduce((sum,s)=>sum+s[0],0),width=b.w-cropped,start=-b.w/2,pitch=width/count
     const paint=color[tone]||tone,capital=f(pier),hardware=['olive','walnut','claret','putty'].includes(tone)?bronze:nickel
     const fancy=[37,42,45,46,54,55,93,96,98,100,102,112,114].includes(n)
     const rouss=n===104&&count===5,short=n===115||b.h<4.65
     const H=Math.min(4.65,b.h||4.65),sill=short?.125:fancy?.357:n%3===2?.167:.274
     const fascia=short?3.755:rouss?4.524:n===91?3.88:4.02
     const ink=['pale','chalk','shell'].includes(tone)?black:white
     const bays=[],J=[],E=[]
     if(n===114){flag(-width*.301,'LV');flag(width*.455,'LV')}
     if(n===109)flag(-width*.39,'DIOR')
     const trims=new Set([0,count])
     let offset=0
     // J contains daylight openings, E the seam between each pair. Here the
     // Rouss Building narrows the two end bays and thickens the brick piers.
     for(let i=0;i<count;i++){
       let x=start+pitch*(i+.5),w=pitch-(fancy?.33:.293)
       if(rouss){
         x=[-.36,-.168,0,.168,.36][i]*width
         w=(i===0||i===4?.106:.101)*width
       }else if(n===92&&count===4){
         x=[-.425,-.182,.065,.321][i]*width
         w=[.15,.336,.158,.354][i]*width-.274
       }
       J.push({x,w})
     }
     for(let i=0;i<=count;i++){
       const a=i>0?J[i-1].x+.5*J[i-1].w:start
       const v=i<count?J[i].x-.5*J[i].w:start+width
       E.push({x:(a+v)/2,w:v-a,a,v})
     }
     if(rouss){
       box(0,4.572,-.201,width,.158,.292,f('redbrick'))
     }else{
       box(-cropped/2,(H+fascia)/2,-.162,width-.014,H-fascia,.58,paint)
       box(-cropped/2,H-.071,-.066,width,.142,.651,capital)
       box(-cropped/2,fascia+.035,.124,width,.068,.151,paint)
       box(-cropped/2,H-.159,.187,width,.039,.172,paint)
       box(-cropped/2,H-.205,.141,width,.038,.064,seal)
     }
     if(short&&n!==115)box(-cropped/2,H+.066,-.22,width,.132,.924,f('slate'))
     for(const [len,entry,address,name,type,mode] of spans){
       const L=E[offset].x,R=E[offset+len].x,span=R-L,cx=(R+L)/2
       const pe=mode==='teal'?0x305652:paint
       const etched=mode==='teal'?white:ink
       trims.add(offset)
       if(name&&['lintel','blade','teal','lobby','folds'].includes(mode)){
         const h=Math.min(.339,H-fascia-.269)
         if(mode==='teal'||mode==='folds')box(cx,(H+fascia)/2-.056,.129,span,H-fascia-.224,.046,mode==='teal'?0x416762:0xb3212c)
         if(!rouss)label(name,cx,(H+fascia)/2-.061,.164,h,span*.73,mode==='folds'?white:etched)
       }
       if(mode==='twin')label(name,cx,4.259,.162,.317,2.24,0x574938)
       if(name&&mode==='canvas')cabane(cx,span-.42,pe,tone,name)
       if(name&&mode==='blade')hanging(name,L+.179,pe,etched)
       let displayLabelled=false
       for(let i=0;i<len;i++){
         const index=offset+i,{x,w}=J[index],door=i===entry
         const top=rouss||[33,91,92,115].includes(n)?fascia:3.25
         bays.push({x,w,door,type,brand:name})
         if(top<fascia&&!(door&&[102,114,118].includes(n))){
           plane(x,(top+fascia)/2,-.057,w,fascia-top,glass)
           box(x,top,-.026,w,.086,.146,pe)
           box(x,top-.044,.047,w,.024,.049,pe)
           const ribs=fancy?3:1
           for(let a=1;a<=ribs;a++)box(x+(a/(ribs+1)-.5)*w,(top+fascia)*.5,-.016,.026,fascia-top,.089,pe)
         }
         if(door){
           if(n===102)cartierDoor(x,w)
           else if(n===114||n===118){
             stoop(b,x,w)
             k.group(0,.466,0,0,()=>entrance(x,w,top-.466,pe,hardware,address,n%2,fancy,etched))
             box(x,3.584,-.071,w-.091,.699,.079,0x6a4937)
             label(address,x,3.584,.013,.233,.425,white)
           }else{
             entrance(x,w,top,pe,hardware,address,n%2,fancy,etched)
             if(n===96||n===93&&address===95){
               box(x,.073,.319,w+.17,.146,.682,0x595958)
               box(x,.132,.646,w+.187,.039,.086,0x737373)
             }
           }
           if(n===45)scroll(x,w,capital)
         }else{
           display(x,w,sill,top,pe,type,n,mode)
           if(n>=87&&type!=='salon')campaign(n,name,x,w,i,index,sill,top)
           if(n===114||n===118){
             box(x,.254,.061,w,.508,.173,pe)
             box(x,.482,.157,w,.055,.084,capital)
             for(let j=0;j<5;j++)box(x,.123+.069*j,.151,w-.103,.021,.023,iron)
           }
           if(n===102){
             box(x,.077,.359,w+.092,.154,.611,0x393736)
             box(x,.174,.169,w+.072,.191,.277,0x272728)
             for(let j=0;j<3;j++){
                const u=x+(j-1)*(w+.015)/3
                buildArt()(8,u,.159,.479,(w-.017)/3,.322,-Math.PI/2)
                buildArt()(8,u,.274,.176,(w-.029)/3,.223,-Math.PI/2)
             }
             cabane(x,w+.043,pe,tone,name)
             box(x,.236,.066,w,.472,.267,0x222022)
             box(x,.511,.074,w,.082,.295,capital)
           }
           if(name&&mode==='pane'&&!displayLabelled){
             label(name,x,2.447,-.036,.282,w*.755,white)
             displayLabelled=true
           }
         }
         if(rouss){
           const lobby=mode==='lobby'
           if(lobby)roussHead(x,w,address,name)
           else{
             box(x,4.524,-.117,w,.23,.318,pe)
             box(x,3.943,-.216,w,.529,.233,pe)
             if(door)label(name,x,3.92,-.087,.229,w*.736,white)
             box(x,3.666,-.11,w,.021,.115,lit)
           }
         }
       }
       offset+=len
     }
     for(let j=0;j<=count;j++){
       const edge=j===0||j===count,major=trims.has(j),{x,w}=E[j],broad=w>.8
       const m=major||fancy||broad?capital:paint
       if(broad&&rouss){
          const red=f('redbrick')
          box(x,2.32,-.217,w,4.642,.312,red)
          for(let r=1;r<=8;r++)box(x,4.65-r*.501+.23,.007,w,.461,.15,red)
          box(x,.366,-.033,w,.732,.282,bed)
          box(x,.709,.093,w,.068,.106,capital)
          if(j===1)fire(x)
          continue
       }
       const flutes=!edge&&(n===42||n===46||n===37||n===54)
       const D=major?.156:.12,ext=edge?.0:.035
       box(x,fascia*.5,-.158,w+.009,fascia,.366,m)
       if(flutes)fluted(x,capital)
       else if(broad){
         box(x,fascia*.5,.04,w,fascia,.244,f('redbrick'))
         for(const s of [-1,1])box(x+s*(w/2-.051),fascia*.5,.126,.094,fascia,.129,capital)
       }else{
         box(x,fascia*.5,.047,w*.847,fascia,D,m)
         if(fancy)box(x,2.038,.051+D*.5,w*.61,3.172,.039,m)
       }
       const plinth=flutes?.484:broad?.66:.357
       box(x,plinth*.5,-.047,w+ext,plinth,.485,major?bed:m)
       box(x,.062,-.052,w+ext*2,.125,.53,bed)
       box(x,plinth,.099,w+ext*2,.054,.247,m)
       if(!rouss&&!short){
         box(x,fascia-.11,.049,w+ext,.217,.332,m)
         box(x,fascia-.211,.081,w+ext*2,.051,.294,m)
       }
       if((n===54||n===93)&&j===2)fire(x)
       if(n>=87&&j>0&&j<count&&!broad){
          const darkIron=n===98||n===100||n===114||n===118
          const face=.047+D*.5+(fancy?.024:0)
          if(darkIron){
            const x0=x-w*.221,x1=x+w*.221
            for(let X of [x0,x1])box(X,2.033,face+.014,.018,3.152,.061,m)
            for(let yy of [.518,3.549,3.633]){
               box(x,yy,face+.038,w*.932,.033,.125,m)
               box(x,yy-.028,face+.031,w*.86,.019,.106,0x73685e)
            }
          }
          if(J[j-1]&&bays[j-1]?.door&&!(n===93&&j===2)){
             box(x,1.316,face+.032,.104,.179,.068,0x302e2e)
             buildArt()(10,x,1.316,face+.072,.094,.166)
          }
       }
     }
     windows.set(n,{type:spans[0][4],bays,glassBottom:sill})
   }
   // Build one shop-window display case inside each cross-street return.
   // The model's local +Z is toward the sidewalk, independent of block side.
   function returnShop(b){
     const n=b.num,W=b.returnWidth
     if(!W||![115,122,87,90].includes(n))return
     const spring=n<100,camper=n===115,leather=n===122,sound=n===90
     const id=camper?110:leather?108:sound?121:127,sign=camper?'CAMPER':leather?'LV²':sound?'Bang & Olufsen':'ETRO'
     const count=leather?5:3,pitch=W/count,depth=camper?1.07:2.16
     const p=camper?0xf1eee8:leather?0x262321:sound?0x383a3a:0x624130
     const pier=camper?f('white'):leather?f('redbrick'):f('limestone'),title=camper?0xbb222b:p
     const head=camper?3.755:4.02,bright=0xe5ddd0,wall=camper?0x8d181e:sound?0xb3a292:leather?0x755944:0xd4bea2
     const X=b.x+b.side*W/2,Z=b.z+b.w/2*(spring?1:-1)
     k.group(X,0,Z,spring?0:Math.PI,()=>{
       box(0,2.245,-depth+.029,W,4.49,.058,wall)
       box(0,.037,-depth/2,W,.069,depth,bed)
       box(0,4.183,-depth/2,W,.088,depth,pier)
       for(const s of [-1,1]){
         box(s*(W/2-.056),2.17,-depth/2,.112,4.34,depth,pier)
         box(s*(W/2-.128),1.776,.02,.076,3.55,.205,p)
       }
       box(0,(head+4.65)/2,-.118,W,4.65-head,.524,title)
       box(0,4.581,-.046,W,.138,.612,pier)
       box(0,head+.046,.141,W,.092,.127,title)
       label(sign,0,(head+4.65)/2-.038,.152,leather?.371:.286,W*.71,white)
       for(let i=0;i<=count;i++){
         const edge=i===0||i===count,jamb=camper?.13:.291
         const x=pitch*i-W/2+(i===0?.091:i===count?-.091:0)
         box(x,head/2,-.023,edge?.164:jamb,head,.296,pier)
         box(x,.204,.032,edge?.182:jamb+.04,.408,.248,pier)
         box(x,head-.109,.064,edge?.182:jamb+.044,.217,.231,pier)
       }
       for(let j=0;j<count;j++){
         const w=pitch-(camper?.129:.284),x=pitch*(j+.5)-W/2,h=camper?head:3.222
         if(!camper){
           plane(x,(head+h)*.5,-.061,w,head-h,glass)
           box(x,h,.016,w,.073,.145,p)
           box(x,3.614,-.021,.036,.799,.077,p)
         }
         if(j===(count-1)/2){
           entrance(x,w,h,p,camper?nickel:bronze,id,1,!camper,camper?black:white)
           box(x,1.636,-depth+.071,w*.679,3.132,.063,0x352f29)
           box(x,2.998,-depth+.116,w*.664,.022,.027,lit)
           continue
         }
         display(x,w,camper?.12:.26,h,p,'home',n,'')
         const D=camper?.605:.835
         box(x,.332,-D,w-.27,.246,camper?.492:.931,bright)
         box(x,.208,-D,w-.348,.061,.419,iron)
         box(x,3.031,-D,w-.26,.079,.195,iron)
         box(x,2.985,-D,w-.33,.028,.16,lit)
         if(camper){
           for(let a=0;a<5;a++){
             const y=.778+a*.421
             box(x,y,-D,w-.33,.034,.361,bright)
             for(let l=-1;l<=1;l++){
               const color=[0x131717,0x7d241e,0xbb843e,0xd8caab,0x5e6654][(a+2*j+l+6)%5],xc=x+l*.41
               box(xc,y+.038,-D,.29,.032,.106,0xefeae1,.461)
               box(xc-.055,y+.094,-D+.027,.162,.104,.104,color,.461)
               box(xc+.052,y+.076,-D-.025,.14,.061,.104,color,.461)
             }
           }
         }else if(sound){
           // Floor-standing speakers with ring feet, horns and grille mesh.
           for(const s of [-1,1]){
             const u=x+s*.473,H=s===1?1.57:1.233
             rod(u,.453,-D,u,.514,-D,.269,iron,16)
             rod(u,.509,-D,u,.723,-D,.03,nickel)
             rod(u,.708,-D,u,H+.519,-D,.181,s===1?0x52453b:0x252522,16)
             rod(u,H+.519,-D,u,H+.542,-D,.185,bronze,16)
             rod(u,H+.526,-D,u,H+.635,-D,.119,iron,16)
             rod(u,H+.639,-D,u,H+.657,-D,.181,nickel,16)
           }
         }else{
           // Vary the proportions of the display plinths and handbag cases.
           for(let q=-1;q<=1;q++){
             const xc=x+q*.622,y=(q===0?1.12:q===1?.776:.584)+.461
             box(xc,(y+.459)/2,-D,.487,y-.459,.443,leather?0xb08b5c:0xc69e79)
             box(xc,y,-D,.515,.047,.461,bright)
             box(xc,y+.167,-D,.354,.261,.142,[0x783427,0x26221d,0x574122][q+1])
             box(xc,y+.193,-D+.068,.353,.056,.018,bronze)
             for(let s of [-1,1])rod(xc+.082*s,y+.298,-D,xc+.056*s,y+.391,-D,.012,iron)
             rod(xc-.057,y+.39,-D,xc+.057,y+.39,-D,.013,iron)
           }
         }
       }
     })
   }

   for(const [building,spec] of specs){
     const bay=()=>{front(building,()=>create(building,spec));returnShop(building)}
     if(k.phases)k.phases(bay)
     else bay()
   }
 }
 window.parts.boutiques=build
})()

