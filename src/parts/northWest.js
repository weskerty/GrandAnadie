// Greene between Spring and Prince, on the Wooster side.
// Fabric history and choices are recorded in research/northWest.md.
;(()=>{
  const assets=new WeakMap()
  const TAU=Math.PI*2,base=4.65
  function setup(k){
    const {T}=k,rng=k.rng(491081)
    // Twelve different rooms share one draw. The room is set behind the
    // front sheet so its contents disappear at grazing angles.
    const tileW=168,tileH=248
    const map=k.tex(4*tileW,3*tileH,(c)=>{
      const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      for(let i=0;i<12;i++){
        c.save()
        c.translate((i%4)*tileW,Math.floor(i/4)*tileH)
        c.beginPath();c.rect(0,0,tileW,tileH);c.clip()
        const g=c.createLinearGradient(0,0,168,248)
        g.addColorStop(0,'#0b0b09')
        g.addColorStop(.37,i%2?'#3b2e24':'#24211f')
        g.addColorStop(1,'#070706')
        fill(g,0,0,168,248)
        const offset=12+Math.floor(rng()*60)
        fill('#594d37',offset,62,87,94)
        fill('#272327',offset,100,87,4)
        for(let j=1;j<3;j++)fill('#16161b',offset+29*j,62,4,94)
        if(i%3===0){
          fill('#59472c',78,14,2,63)
          fill('#d4a054',65,77,28,7)
          fill('#fff0cd',67,84,24,4)
          fill('#372c24',14,143,150,26)
        }
        if(i%3===1||i>9){
          for(let x=0;x<168;x++){
            if(i!==10&&x>23+i*2&&x<145-i*3)continue
            let u=Math.round(99+Math.sin(.503*x)*18+Math.sin(x*.28)*19+rng()*7)
            fill('rgb('+u+','+Math.round(u*.96)+','+Math.round(u*.86)+')',x,0,1,248)
          }
        }
        let depth=[0,28,42,5,18,8,2,31,48,6,0,34][i]
        if(i===5||i===11){
          fill('#a69980',0,0,168,depth*5)
        }else for(let y=0;y<depth;y++){
          let p=110+Math.round(15*rng())
          fill('rgb('+p+','+(p-6)+','+(p-17)+')',0,y*5,168,4)
          fill('#504c44',0,y*5+4,168,1)
        }
        if(depth>0)fill('#615e55',0,depth*5,168,3)
        // Personal traces in the occupied lofts. One lighted bureau,
        // a small bookcase or a plant behind the recessed lower sash.
        if(i%4===0){
          fill('#402e23',8,114,53,91)
          for(let r=0;r<4;r++){
             fill('#19191b',12,117+r*21,45,18)
             for(let j=0;j<9;j++){
                let h=7+rng()*10
                fill(['#8c5a3b','#846746','#544d41','#4f635e'][Math.floor(4*rng())],13+j*5,135+r*21-h,4,h)
             }
          }
        }else if(i%3===0){
          fill('#644334',113,173,21,18)
          for(let q=0;q<15;q++){
            let x=rng()*50-25
            c.save();c.translate(124,173);c.rotate(x*.044);fill('#465443',0,-56+q*2,1,56-q*2)
            c.beginPath();c.ellipse(0,-56+q*2,5,12,0,0,TAU);c.fillStyle=q%2?'#3b543b':'#607555';c.fill();c.restore()
          }
        }
        for(let j=0;j<430;j++)fill(rng()>.5?'#ffffff0b':'#00000014',rng()*168,rng()*248,1,1)
        const v=c.createLinearGradient(0,0,0,248)
        v.addColorStop(0,'#07080ba1');v.addColorStop(.45,'#0709080f');v.addColorStop(1,'#00000063')
        fill(v,0,0,168,248)
        c.restore()
      }
    })
    const room=new T.MeshStandardMaterial({map,roughness:.85,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.174})
    room.userData.noShadow=true
    const planes=Array.from({length:12},(_,i)=>{
      const g=new T.PlaneGeometry(),t=g.attributes.uv
      for(let j=0;j<t.count;j++){
        t.setXY(j,((i%4)+.02+.96*t.getX(j))/4,(2-Math.floor(i/4)+.02+.96*t.getY(j))/3)
      }
      return g
    })
    // One cast floral boss reused at several scales. A raised lip and
    // folded petals give progressively smaller lights within the circle.
    const body=[],tex=[],index=[]
    const n=16
    for(let j=1;j<=4;j++)for(let i=0;i<n;i++){
      const r=[.016,.26,.41,.83+(i%2)*.17,1][j],z=[.43,.37,.18,.39-(i%2)*.29,0][j]
      let x=r*Math.cos(i*TAU/n),y=r*Math.sin(i*TAU/n)
      body.push(x,y,z);tex.push(x*.5+.5,y*.5+.5)
      let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
      if(j===1&&i>0&&i<n-1)index.push(0,i,i+1)
      if(j>1)index.push(a-n,a,b,b,b-n,a-n)
    }
    const boss=new T.BufferGeometry()
    boss.setAttribute('position',new T.Float32BufferAttribute(body,3))
    boss.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    boss.setIndex(index);boss.computeVertexNormals()
    // A shallow convex button. The recessed back would sit in solid steel.
    const rivet=new T.ConeGeometry(1,1,6,1,true).rotateX(Math.PI/2).translate(0,0,.5)
    const casting=window.parts.hardware.profiles(k)
    const backed=casting(0,1,2,3,4),horizontal=casting(2,3,4),vertical=casting(0,1,4)
    const a={room,planes,boss,rivet,backed,horizontal,vertical}
    assets.set(k,a)
    return a
  }

  function build(k,b,isReturn=false){
    if(![87,91,93,101,107,109,111,113,115].includes(+b.num)||b.side!==-1)return
    const id=+b.num,W=b.w
    b.hardwareLevels=[]
    b.streetH=b.h
    if(b.h<=base)return
    const spring=id<91, einstein=id>=93&&id<=99, depot=id===101||id===103,
          steel=id>=107&&id<113,toplitz=id===113
    const {box,plane,rod,finish:F,T}=k,rnd=k.rng((isReturn?520000:500000)+id)
    const front=isReturn?((bb,f)=>k.group(bb.x,0,bb.z,bb.ry,f)):k.front
    const white=F('white'),cream=F('cream'),sand=F('sandstone'),stone=F('limestone')
    const red=F('redbrick'),brick=F('sootbrick'),black=F('charcoal'),iron=F('iron')
    const blue=F('slate'),glass=F('glass'),shimmer=F('shopglass')
    if(id===115){
      // Single-storey modern retail roof. No false upper storeys.
      front(b,()=>{
        box(0,(base+b.h)/2,-.162,W,b.h-base,.631,iron)
        box(0,b.h-.036,.112,W,.072,.211,black)
      })
      if(!isReturn&&b.returnWidth)build(k,{...b,x:b.x-b.returnWidth/2,z:b.z-W/2,ry:Math.PI,w:b.returnWidth},true)
      return
    }
    if(id===91){
      // Recessed contemporary retail portal, single storey.
      front(b,()=>{
        const A=b.h-base
        box(0,base+A/2,-.242,W,A,.476,white)
        box(0,base+.168,.012,W,.332,.157,iron)
        box(0,base+.055,.114,W,.104,.112,black)
        box(0,b.h-.071,.035,W,.135,.19,white)
        for(let j=1;j<4;j++) box(W*(j/4-.5),base+A/2,.003,.018,A-.11,.018,stone)
        for(let s of [-1,1]) box(s*(W/2-.124),base+A/2,.091,.24,A,.291,white)
      })
      return
    }
    const bayN=isReturn?3:spring?9:einstein?13:depot?10:3
    const upper=einstein?5:4,cap=spring?.98:einstein?1.22:depot?1.11:steel?.68:.92
    const tall=einstein?6.45:depot||steel?7.1:0
    const H=b.streetH=b.h-tall
    const end=H-cap,dz=(end-base)/upper
    const margin=spring?.99:toplitz?.642:.502,axis=j=>(j/bayN-.5)*(W-margin)
    const step=(W-margin)/bayN
    const wall=spring||toplitz?red:steel?iron:einstein?white:cream
    const metal=spring?iron:steel?blue:toplitz?black:einstein?white:cream
    const sash=depot?k.mat(0x622f26,.59,.12):spring?black:einstein?k.mat(0x374a45,.58,.22):steel?black:iron
    const a=assets.get(k)||setup(k)
    const placement=new T.Matrix4()
    const matrix=(x,y,z,w,h,d)=>placement.makeScale(w,h,d).setPosition(x,y,z)
    const flower=(x,y,z,r,m)=>k.add(a.boss,m,matrix(x,y,z,r,r,r*1.25))
    const rivet=(x,y,z)=>k.add(a.rivet,iron,matrix(x,y,z,.027,.027,.022))
    const fascia=(y,h,z,m=wall,x=0,w=W,back=-.469)=>k.add(a.backed,m,matrix(x,y,(z+back)/2,w,h,z-back),w,h)
    const band=(y,h,z,m=metal,w=W,x=0)=>fascia(y,h,z,m,x,w,-.095)
    const incised=(x,y,z,w,h,m,lw=.032)=>{
      for(let sign of [-1,1]){
        k.add(a.backed,m,matrix(x+sign*(w-lw)/2,y,z,lw,h,.034),lw,h)
        k.add(a.horizontal,m,matrix(x,y+sign*(h-lw)/2,z,w-2*lw,lw,.034),w,lw)
      }
    }
    const bracket=(x,y,z,w,h,m)=>{
      box(x,y,z,w,h,.219,m)
      box(x,y+h*.34,z+.089,w*1.08,h*.23,.279,m)
      box(x,y-h*.39,z+.046,w*.93,h*.19,.202,m)
      box(x,y,z+.133,w*.86,h*.79,.111,m,0,-.48)
    }
    // Raked profile over the Romanesque corner shop. Separate curved
    // lower reveal and a raised brick eyebrow above each paired light.
    const arcade=(x,top,w,back)=>{
      const p=[],v=[]
      function quad(A,B,C,D){
        for(let t of [A,B,C,C,D,A]){p.push(...t);v.push(t[0],t[1]+t[2])}
      }
      const slices=14,r=w/2
      for(let l=0;l<slices;l++){
        const u=Math.PI*(l/slices-.5),s=u+Math.PI/slices
        const X=x+Math.sin(u)*r,Y=top+r*(Math.cos(u)-1)
        const U=x+Math.sin(s)*r,V=top+r*(Math.cos(s)-1)
        quad([X,Y,.029],[U,V,.029],[U,top+.223,.029],[X,top+.223,.029])
        quad([X,Y,back],[U,V,back],[U,V,.113],[X,Y,.113])
        quad([X,Y,.113],[U,V,.113],[U,V+.134,.113],[X,Y+.134,.113])
        quad([X,Y+.134,.113],[U,V+.134,.113],[U,V+.134,.029],[X,Y+.134,.029])
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(v,2))
      g.computeVertexNormals();k.add(g,red)
    }
    function windowBay(j,f,lip,head,L,R){
      const x=(L+R)/2,w=R-L,mid=(lip+head)/2,h=head-lip
      const flank=depot&&(j%5===0||j%5===4)
      const recess=flank?-.132:steel?-.119:spring?-.239:-.201
      const reveal=rnd()<.49
      if(reveal){
        const num=Math.floor(rnd()*12)
        k.add(a.planes[num],a.room,matrix(x,mid,-.443,w+.012,h+.016,1))
      }
      plane(x,mid,recess,w+.017,h+.014,reveal?shimmer:glass)
      if(toplitz&&f===upper-1)arcade(x,head,w,recess+.005)
      const thickness=steel?.061:.084,face=recess+.086
      for(let side of [-1,1]){
        k.add(a.vertical,sash,matrix(x+side*(w-thickness)/2,mid,face,thickness,h,.152),thickness,h)
        k.add(a.horizontal,sash,matrix(x,mid+side*(h-thickness)/2,face,w,thickness,.16),w,thickness)
      }
      const bar=lip+h*(steel?.732:spring?.5:.502)
      k.add(a.horizontal,sash,matrix(x,bar,face+.009,w,.094,.148),w,.094)
      if(steel||spring||depot||toplitz||einstein&&f<3)
        k.add(a.vertical,sash,matrix(x,mid,face-.016,steel?.052:.043,h,.067),.052,h)
      if(steel){
        box(x,lip+.391,face,w,.058,.083,sash)
        box(x,head-.316,face,w,.041,.072,sash)
      }else if(toplitz&&f<3||depot&&f===0){
        box(x,head-.54,face,w,.066,.103,sash)
      }
      // Recess beneath the meeting rail. A few sash locks are only
      // discernible at the lower windows when looking up from nearby.
      if(f<2){
        box(x,bar-.044,face+.052,w-.05,.019,.063,steel?black:0x3c302a)
        if(!steel)for(let t of [-.165,.165])box(x+w*t,bar+.027,face+.086,.068,.027,.036,0x7c6c56)
      }
      if(spring){
        box(x,lip-.081,.036,w+.19,.164,.229,stone)
        box(x,head+.119,-.018,w+.166,.254,.201,stone)
        box(x,head+.271,.003,w+.271,.059,.221,sand)
      }else if(toplitz){
        box(x,lip-.062,.013,w+.06,.128,.265,stone)
        if(f<3){
          box(x,head+.106,.049,w+.194,.202,.182,iron)
          for(const t of [-1,0,1]) flower(x+t*w*.389,head+.103,.15,.081,stone)
        }
      }else if(einstein&&f===0){
        // Closely spaced cast slots in front of the false balcony panels.
        box(x,lip-.261,.059,w-.089,.465,.114,stone)
        for(let m=0;m<8;m++){
          const u=x+(m-3.5)*(w-.151)/8
          box(u,lip-.261,.139,.093,.428,.079,white)
          box(u,lip-.26,.183,.104,.106,.032,white,0,0,Math.PI/4)
        }
        box(x,lip-.061,.135,w+.057,.103,.169,white)
      }
      if(flank){
        box(x,head+.17,.093,w+.064,.337,.262,cream)
        box(x,lip-.141,.083,w+.086,.281,.239,cream)
      }
    }
    // A single cast volute cylinder on each side of a capital. The
    // projections give the mouldings legible silhouettes from below.
    const keyAt=j=>einstein?[0,1,4,5,9,13].includes(j):depot?j%5<2||j%5===4:false
    const width=j=>spring?(j%3===0?.97:.589):steel?(j===0||j===3?.298:.213):
      toplitz?(j===0||j===3?.51:.215):keyAt(j)?.477:.318
    function pier(j,f,lip,head){
      const x=axis(j),h=head-lip,y=(lip+head)/2,w=width(j)
      const L=j===0?-W/2:x-w/2,R=j===bayN?W/2:x+w/2
      const key=keyAt(j)
      const endPiece=j===0||j===bayN
      const front=depot&&key?.125:spring&&j%3===0?.125:steel?-.092:0
      const finish=toplitz&&!endPiece?black:wall
      fascia(y,h+.004,front,finish,(L+R)/2,R-L)
      if(spring){
        box(x,head-.115,front+.013,w+.041,.231,.073,stone)
        box(x,lip+.056,front+.015,w+.04,.116,.073,sand)
        if(j%3===0){
          box(x,y,front+.009,w-.115,h-.37,.048,red)
          box(x,y,front+.046,w-.238,h-.58,.038,red)
        }
      }else if(toplitz){
        box(x,y,.047,w-.04,h,.114,finish)
        if(!endPiece){
          box(x,head-.066,.114,w+.091,.188,.143,stone)
          box(x,lip+.066,.101,w+.061,.164,.14,stone)
        }else{
          for(const v of [lip+.25,head-.196]){
            box((L+R)/2,v,.073,R-L-.017,.137,.106,brick)
            box((L+R)/2,v+.11,.08,R-L-.01,.078,.116,stone)
          }
        }
      }else if(steel){
        box(x,y,.006,.097,h,.249,iron)
        box(x,y,.143,w*.95,h,.073,blue)
        box(x,y,.177,w*.57,h,.027,iron)
        if(f<2)for(let t=1;t<9;t++)rivet(x,lip+h*t/9,.191)
        // Dark edge of rolled angles and oxidised washers at the splice.
        plane(x+.039,y,.191,.007,h-.417,0x342e29)
        if(f<2)for(let v of [lip+.176,head-.148])
          plane(x,v,.208,w*.88,.012,0x443a33)
        for(const sy of [lip+.155,head-.157]){
          box(x,sy,.168,w+.023,.313,.083,iron)
          for(const su of [-.2,.2])for(const v of [-.084,.084]){
            rivet(x+w*su,sy+v,.209)
          }
        }
      }else{
        const z=front+.046
        if(key){
          // Broad end pilasters distinguish the Fernbach end bays.
          box(x,y,z,w-.036,h,.176,wall)
          incised(x,y,z+.092,w-.118,h-.492,metal,.042)
          box(x,y,z+.099,.04,h-.728,.031,metal)
          for(let s of [-1,1])box(x,y+s*(h/2-.401),z+.126,.095,.095,.043,metal,0,0,Math.PI/4)
        }else{
          rod(x,lip+.127,.05,x,head-.146,.05,.131,wall,10)
          rod(x,lip+.122,.05,x,lip+.172,.05,.169,metal,10)
          rod(x,head-.25,.05,x,head-.204,.05,.161,metal,10)
        }
        const width=w+.035
        box(x,lip+.071,z+.023,width,.14,.309,metal)
        box(x,head-.151,z+.026,width,.216,.274,metal)
        box(x,head-.021,z+.013,width+.09,.077,.404,metal)
        if(depot){
          for(let i=-1;i<=1;i++){
            box(x+i*w*.293,head-.139,z+.181,w*.153,.155,.058,metal,0,0,-i*.355)
          }
          if(key)flower(x,head+.155,z+.09,.108,cream)
        }else{
          for(let s of [-1,1]){
            rod(x+s*width*.395,head-.116,z+.094,x+s*width*.395,head-.116,z+.245,.079,metal,9)
            rod(x+s*width*.395,head-.116,z+.244,x+s*width*.395,head-.116,z+.261,.035,stone,7)
          }
        }
        if(einstein&&key&&f===0){
          for(let t of [-1,1])flower(x,head-.434+t*.134,z+.157,.075,cream)
        }
        if(einstein&&key&&(f===0||f===2))bracket(x,head+.236,.177,w-.09,.414,metal)
      }
      return [L,R]
    }
    function story(f){
      const y=base+dz*f
      const lo=einstein&&f===0?.726:steel?.291:spring?.461:.39
      const hi=steel?.368:spring?.574:.44
      const lip=y+lo,head=y+dz-hi
      b.hardwareLevels.push(lip-.055)
      fascia(y+lo/2,lo,.009,wall)
      fascia(head+hi/2,hi,.013,wall)
      const spans=[]
      for(let i=0;i<=bayN;i++)spans.push(pier(i,f,lip,head))
      for(let i=0;i<bayN;i++)windowBay(i,f,lip,head,spans[i][1],spans[i+1][0])
      if(steel){
        band(head+.076,.149,.225,iron)
        band(head+.196,.079,.17,blue)
        band(y+(f===0?.068:.014),.12,.181,blue)
        band(y+.211,.102,.229,iron)
        for(let j=0;j<=bayN;j++){
          const splice=f===0?y+.267:y-.063
          box(axis(j),splice,.196,width(j)+.134,.529,.115,blue)
          for(let s of [-1,1])for(let v of [-1,0,1]){
            let x=axis(j)+.109*s,h=splice+.168*v
            rivet(x,h,.254)
          }
        }
      }else if(spring||toplitz){
        if(spring&&f===0){
          band(base+.093,.164,.314,iron)
          band(base+.191,.052,.373,black)
          for(let i=0;i<=bayN;i++)box(axis(i),base+.225,.126,.236,.224,.252,iron)
        }
        band(lip-.168,.074,.115,stone)
        band(head+.191,.075,.133,spring?stone:brick)
        if(spring)band(head+.319,.048,.107,sand)
      }else{
        band(lip-.071,.114,.17)
        band(head+.37,.099,.239)
        band(head+.289,.068,.206)
        band(y+.063,.122,.158)
        if(f===0)band(base+.069,.121,.367)
        for(let j=0;j<bayN;j++){
          if(einstein&&(f===0||f===4)){
            const m=f===0?8:6
            for(let i=0;i<m;i++)box(axis(j+(i+.5)/m),y+.118,.179,.106,.14,.143,metal)
          }else if(depot&&f===0){
            for(let i=0;i<6;i++)flower(axis(j+(i+.5)/6),y+.216,.12,.069,cream)
          }
        }
      }
    }
    function crown(){
      const m=toplitz?sand:metal
      fascia(H-cap*.5,cap,.039,spring?iron:wall)
      band(H-.061,.119,.472,m)
      band(H-.169,.106,.391,m)
      band(H-.267,.09,.32,m)
      band(end+.065,.122,.189,m)
      if(steel){
        band(H-.406,.124,.203,blue)
        for(let j=0;j<=bayN;j++)box(axis(j),H-.411,.164,width(j),.405,.226,blue)
        return
      }
      for(let j=0;j<=bayN;j++){
        const x=axis(j)
        if(toplitz&&j<bayN){
          for(let i=0;i<6;i++){
            const u=axis(j+(i+.5)/6)
            for(let h=0;h<3;h++)box(u,H-.37-h*.142,.127-.031*h,.187,.153,.208,red)
          }
        }else if(einstein||depot){
          const big=keyAt(j)
          bracket(x,H-(big?.579:.481),.184,big?.232:.151,big?.681:.486,m)
          if(big){
            box(x,H-.858,.173,.316,.289,.246,m)
            incised(x,H-.858,.309,.253,.246,m)
          }
          if(depot&&j<bayN){
            for(let i=0;i<3;i++)flower(axis(j+(i+.5)/3),H-.625,.048,.162,m)
          }
        }else if(spring){
          bracket(x,H-.506,.184,.217,.456,m)
          for(let z=-1;z<=1;z++)box(x+z*.056,H-.486,.352,.031,.316,.042,m,0,-.48)
          if(j<bayN)incised(axis(j+.5),H-.586,.058,step-.55,.387,m,.063)
        }
      }
    }
    function attic(){
      if(!tall)return
      // Projecting railing, two-storey attic and recessed windows on the
      // shared roof mass. Recess is measured from the Greene wall line.
      const width=W-1.2
      const count=Math.max(2,Math.round(width/1.37))
      k.group(0,H,-4,0,()=>{
        fascia(tall/2,tall,-.167,iron,0,width)
        for(let f=0;f<2;f++){
          const y=tall*(f+.5)/2
          band(tall*(f+1)/2-.184,.347,.077,blue,width)
          for(let j=0;j<count;j++){
            const span=width/count,x=(j+.5-count*.5)*span
            plane(x,y,-.115,span-.055,tall/2-.742,glass)
            box(x-span*.5+.026,y,-.028,.055,tall/2,.211,black)
          }
        }
        for(let i=0;i<=count;i++)box((i/count-.5)*width,.55,2.343,.041,1.1,.038,iron)
        for(let y of [.129,1.071]) box(0,y,2.343,width,.035,.042,iron)
      })
    }
    front(b,()=>{
      for(let f=0;f<upper;f++)story(f)
      crown();attic()
    })
    if(spring&&!isReturn&&b.returnWidth){
      // Continue both ends of belts and eaves round the corner. Leaving
      // the two projections square-cut produces notches at street level.
      k.group(b.x,0,b.z+W/2,0,()=>{
        const corner=(y,h,q,m)=>box(q*.5,y,q*.5,q,h,q,m)
        corner(H-.061,.119,.472,metal)
        corner(H-.169,.106,.391,metal)
        corner(H-.267,.09,.32,metal)
        corner(end+.065,.122,.189,metal)
        corner(base+.093,.164,.314,iron)
        corner(base+.191,.052,.373,black)
        for(let f=0;f<upper;f++){
          const y=base+f*dz,lip=y+.461,head=y+dz-.574
          corner((lip+head)/2,head-lip,.125,red)
          corner(lip-.168,.074,.115,stone)
          corner(head+.191,.075,.133,stone)
          corner(head+.319,.048,.107,sand)
        }
      })
      build(k,{...b,x:b.x-b.returnWidth/2,z:b.z+W/2,ry:0,w:b.returnWidth},true)
    }
  }
  window.parts.northWest=build
})()
