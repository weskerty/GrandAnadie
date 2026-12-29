// 130–136 Prince Street. Both records belong to the same BIN. See
// research/prince-corner.md for dates, photographs and the camera fit.
;(()=>{
 'use strict'
 const tau=Math.PI*2,cache=new WeakMap()
 function materials(k){
   if(cache.has(k))return cache.get(k)
   const {T}=k,r=k.rng(13012024)
   // Sun-bleached canvas. Three bands share one texture and material
   // for the slope, hanging valance and projecting blade sign.
   const cloth=k.tex(768,384,(c,w,h)=>{
     const gradient=(y,H,stops)=>{
       const g=c.createLinearGradient(0,y,0,y+H)
       stops.forEach((s,j)=>g.addColorStop(j/(stops.length-1),s))
       c.fillStyle=g;c.fillRect(0,y,w,H)
     }
     gradient(0,174,['#c8861a','#ebb332','#f2bc32','#f7c144','#dd8415'])
     gradient(174,82,['#b87515','#e8ab26','#e6a530','#bd7419'])
     for(let i=0;i<106;i++){
       const x=w*r(),wave=c.createLinearGradient(x-5,0,x+7,0)
       wave.addColorStop(0,'rgba(225,160,69,0)')
       wave.addColorStop(.43,'rgba(134,85,31,.049)')
       wave.addColorStop(.57,'rgba(255,237,162,.074)')
       wave.addColorStop(1,'rgba(255,249,185,0)')
       c.fillStyle=wave;c.fillRect(x-5,0,12,256)
     }
     for(let i=0;i<8300;i++){
       c.fillStyle=r()<.55?'rgba(121,68,27,.091)':'rgba(252,251,187,.156)'
       c.fillRect(r()*w,r()*256,r()*2.9+.6,r()+.35)
     }
     c.fillStyle='rgba(91,56,23,.31)'
     for(let i=1;i<6;i++){c.fillRect(i*w/6,0,1.1,254)}
     c.fillRect(0,246,w,1.6)
     c.fillStyle='#fff5dc'
     c.textAlign='center';c.textBaseline='middle'
     c.save()
     c.translate(w*.5,217)
     c.scale(.83,1.6)
     c.font='bold 26px "Segoe Script",cursive'
     c.fillText('Manuela',0,0)
     c.restore()
     c.fillStyle='#f4eadf';c.fillRect(0,256,w,128)
     c.fillStyle='#242527';c.font='bold 32px "Segoe Script",cursive'
     c.fillText('Manuela',126,320,211)
     c.fillStyle='#26322f';c.fillRect(264,256,144,128)
     c.font='italic 16px Georgia';c.fillStyle='#ecdcbc'
     c.fillText('Manuela',335,284)
     c.font='10px Georgia'
     c.fillText('L U N C H',335,306);c.fillText('D I N N E R',335,337)
     for(let i=0;i<6;i++)c.fillRect(290,315+(i%3)*4+(i>2?31:0),69+12*r(),1.2)
     c.fillStyle='#302e2a';c.fillRect(416,256,352,128)
     c.fillStyle='#d6af77';c.font='54px Georgia';c.fillText('130',593,320)
   })
   const fabric=new T.MeshStandardMaterial({map:cloth,emissiveMap:cloth,emissive:0xc1b391,
     side:T.DoubleSide,roughness:.96})
   fabric.name='Manuela · canvas and enamel'
   // A distant back bar behind the real display depth. Draw individual
   // brass rails, stems and bottles. The nearest furniture is geometry.
   const bar=k.tex(512,256,(c,w,h)=>{
     const rect=(x,y,a,b,s)=>{c.fillStyle=s;c.fillRect(x,y,a,b)}
     rect(0,0,w,h,'#432720')
     for(let i=0;i<95;i++)rect(i*5.5,0,1,256,'#38231c')
     for(let i=0;i<3;i++){
       const Y=61*i+79
       for(let x=7;x<496;x+=7+9*r()){
         const H=13+24*r(),W=4+4*r()
         const color=['#89391b','#65412a','#b18145','#282622','#674e2b','#53472c'][Math.floor(6*r())]
         rect(x,Y-H,W,H,color);rect(x+.34*W,Y-H-8,W*.32,8,color)
         rect(x,Y-H*.71,W,H*.39,r()<.49?'#917c59':'#bdad8e')
         rect(x+.65,Y-H,.95,H*.75,'rgba(255,223,181,.48)')
       }
       rect(0,Y,w,8,'#312019');rect(0,Y-1,w,1.8,'#cea260')
       rect(0,Y+6,w,2,'#f1b054')
     }
     for(let i=0;i<4;i++){
       const x=59+i*129
       rect(x-60,0,6,256,'#241b19')
       const glow=c.createRadialGradient(x,33,0,x,33,116)
       glow.addColorStop(0,'rgba(255,195,100,.58)')
       glow.addColorStop(.54,'rgba(246,132,39,.19)')
       glow.addColorStop(1,'rgba(232,136,64,0)')
       c.fillStyle=glow;c.fillRect(x-116,0,232,h)
     }
   })
   const room=new T.MeshBasicMaterial({map:bar})
   room.userData.noShadow=true
   room.name='Manuela · back bar'
   const contact=new T.MeshBasicMaterial({map:k.tex(72,72,c=>{
     const g=c.createRadialGradient(36,36,3,36,36,36)
     g.addColorStop(0,'rgba(25,12,8,.87)')
     g.addColorStop(.499,'rgba(29,17,11,.73)')
     g.addColorStop(1,'rgba(21,15,9,0)')
     c.fillStyle=g;c.fillRect(0,0,72,72)
   }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   contact.userData.noShadow=true
   const set={fabric,room,contact}
   cache.set(k,set);return set
 }
 window.parts.wooster=function wooster(k,b,lod,p,A){
   if(!p||String(b.id)!=='1007712')return false
   const {T}=k,{fabric,room,contact}=materials(k),wooster=b.street==='Wooster Street'
   const detail=lod===0,close=detail&&!k.eco
   const {q,face,block}=p,{rod,box}=k
   const {w,h}=b,d=wooster?-1:1,corner=-d*w*.5
   // U starts at the common street corner. The Prince return is
   // advanced 26 mm by sideBlocks, matched here at every cornice.
   const X=u=>corner+d*u
   const endZ=z=>-z-(wooster?.026:0)
   const corn=(a,e,y,z,H,D,m,sides=15,gain=1)=>{
     const u=a===0?endZ(z):a
     const mask=a===0?sides&(wooster?13:14):sides
     block(X((u+e)/2),y,z,e-u,H,D,m,mask,gain)
   }
   const strip=(a,e,y,z,H,m)=>face(X((a+e)/2),y,z,e-a,H,m)
   const glow=(x,y,z,W,H,color,exposure=1)=>{
     const l=x-W*.5,r=x+W*.5
     q([l,y,z],[r,y,z],[r,y+H,z],[l,y+H,z],A.glow,0,0,1,1,color,exposure)
   }
   const panel=(x,y,z,W,H,m,u,v,r,s)=>{
     const l=x-W*.5,b=x+W*.5
     q([l,y,z],[b,y,z],[b,y+H,z],[l,y+H,z],m,u,v,r,s)
   }
   const inset=(u,y,z,R,color)=>{
     const x=X(u)
     q([x-R,y,z],[x,y-R*1.37,z],[x+R,y,z],[x,y+R*1.37,z],color)
   }
   const pale=k.finish('plaster'),brick=k.finish('buffbrick')
   const glass=k.finish('glass'),clear=k.finish('shopglass')
   const green=0x385956,soot=0x211e1b,rim=0x45362c,brass=0xb38b4c
   const carmine=0x65291c
   const rng=k.rng(wooster?128:130),span=wooster?(w-.024)/4:7.34,count=wooster?4:1
   const left=wooster?w-.024:span,top=4.46
   const cap=20.46
   // The 1989 extension wraps around the corner. Three courses of
   // deep paired steel sashes lead to a clerestory of smaller lights.
   function tower(){
     const heights=[4.49,8.42,12.35,16.55,20.46]
     for(let f=0;f<4;f++){
       const base=heights[f],end=heights[f+1],lo=base+(f===3?.332:.247),hi=end-(f===3?1.12:f===2?1.268:1.003)
       const clerestory=f===3
       const zone=clerestory?.052:.018,lip=clerestory?.162:.119
       corn(0,left,base,zone,lo-base,.458,pale,8)
       corn(0,left,hi,zone,end-hi,.46,pale,4)
       corn(0,left,lo-.056,lip,.058,.207,0xa19180,12,.78)
       if(detail){
         corn(0,left,hi-.022,zone+.053,.065,.122,0xb6aa93,4,.712)
         corn(0,left,end-.177,zone+.006,.013,.024,0x776958,4)
         for(let j=0;j<=count;j++){
           const u=j===0?.72:j===count?left-.72:j*span
           for(const v of [-.19,.19])strip(u+v-.007,u+v+.007,hi+.075,zone+.01,end-hi-.27,0xa49784)
         }
       }
       if(f>=2){
         corn(0,left,end-.212,lip+.032,.208,.27,pale,12,.744)
         corn(0,left,end-.064,lip+.119,.074,.274,0x9e8c7c,12,.845)
         for(let j=0;j<=count;j++)inset(j===0?.395:j===count?left-.411:j*span,end-.608,zone+.013,.156,0x333535)
       }
       for(let j=0;j<=count;j++){
         const e=j*span
         const a=j===0?0:e-(j===count?.72:.42),s=j===count?left:e+(j===0?.72:.42)
         corn(a,s,lo,zone,hi-lo,.453,pale,3)
         if(j===count)break
         const stop=(j+1)*span-(j===count-1?.72:.42)
         const cx=X(.5*(s+stop)),W=stop-s,H=hi-lo
         const x0=cx-W/2,n=clerestory?9:4,rows=clerestory?3:2
         const lit=detail&&f<2
         face(cx,lo-.006,-.166,W+.019,H+.012,lit?clear:glass)
         if(lit){
           glow(cx,lo,-.444,W+.018,H,0x524438,.33)
           for(let pane=0;pane<4;pane++){
             const x=x0+(pane+.5)*W/4,t=.16+.57*rng()
             const lowered=j<1&&f===0?1:pane===3||t>.54
             if(lowered){
               const nH=H*(j===0?(.29+.19*t):t)
               block(x,hi-nH,-.229,W/4-.041,nH,.042,0xa8b3a9,4,.637)
               face(x,hi-nH,-.207,W/4-.06,.035,green)
             }
             if((pane+j+f)%3===1){
               glow(x,lo+.756,-.364,.482,.038,0xffdc9b,.843)
               glow(x-.19,lo+.522,-.36,.073,.108,0xfff2bf)
             }
           }
         }
         const all=detail||!clerestory
         const spacing=all?n:4
         for(let c=0;c<=spacing;c++){
           const x=x0+c*W/spacing,wide=clerestory?.043:c===1||c===3?.156:.083
           if(detail){
             block(x,lo,-.052,wide,H,.154,green,3)
             if(wide>.12){
               block(x,lo,.011,wide*.71,H,.081,0x9b9186,3)
               face(x-.039,lo,.014,.012,H,0x71685e)
             }
           }else face(x,lo,-.067,wide,H,green)
         }
         for(let r=0;r<=rows;r++){
           let y=lo+(r===1&&!clerestory?.468:r/rows)*H
           face(cx,y-.027,-.086,W,.056,green)
         }
       }
     }
     // The existing roof height includes a service penthouse. Recess
     // its metal skin and place the open vents behind projecting blades.
     const service=h-cap+.007
     corn(0,left,cap,-.349,service,.127,k.finish('zinc'),3)
     corn(0,left,h-.137,-.245,.142,.194,0x6a6861,12)
     for(let j=0;j<count;j++){
       const c=(j+.5)*span
       strip(c-1.35,c+1.35,cap+.638,-.311,1.069,0x222827)
       if(detail){
         for(let l=0;l<9;l++)strip(c-1.35,c+1.35,cap+.644+l*.119,-.298,.039,0x656967)
         for(const t of [-3,-2,-1.4,1.4,2,3])strip(c+t,c+t+.027,cap,-.306,service-.143,0x484e4f)
       }
     }
   }
   function shade(x,W,i){
     // Three folding arms pull the canvas over a narrow fascia tube.
     const l=x-W/2,r=x+W/2
     const a=.117,F=1.397,y=3.314,b=2.674,hem=b-.235
     const n=detail?12:1
     for(let j=0;j<n;j++){
       const u=j/n,v=(j+1)/n
       const U=.005+.99*u,V=.005+.99*v
       const L=l+u*W,R=l+v*W
       const dl=detail&&j%2?.009:0,dr=detail&&(j+1)%2?.009:0
       q([L,b,F],[R,b,F],[R,y+dr,a],[L,y+dl,a],fabric,U,.56,V,.986)
       q([L,hem-dl,F+.008],[R,hem-dr,F+.008],[R,b,F],[L,b,F],fabric,U,.343,V,.531)
     }
     if(!detail)return
     block(x,y,.123,W+.067,.084,.17,soot,12)
     rod(l,b,F-.027,r,b,F-.027,.024,0x49322a,7)
     for(const v of [l+.056,x,r-.056]){
       rod(v,y-.176,.047,v,b+.019,F-.057,.016,0x4c3e31,6)
       rod(v,y-.413,.045,v,y-.41,.701,.014,0x685843,6)
     }
     if(!wooster&&i===0){
       // Square projecting enamel plaque on a pair of pins. Its two
       // faces are oppositely oriented and readable from both streets.
       const u=l+.095,Y=2.42,z=.626,R=.238
       block(u,Y-R,z+R,.085,2*R,2*R,soot,31)
       for(const d of [-1,1]){
         const t=u+.045*d
         q([t,Y-R,z+d*R],[t,Y-R,z-d*R],[t,Y+R,z-d*R],[t,Y+R,z+d*R],fabric,
              .013,.024,.314,.314)
       }
       for(const t of [-.161,.161])rod(u,Y+t,.081,u,Y+t,z,.027,soot)
     }
   }
   function backdrop(x,w,i){
     const z=-1.253,l=x-.5*w
     if(wooster&&i===1){
       panel(x,.633,z,w,2.166,room,.02,.01,.977,.989)
       for(let j=0;j<3;j++){
         const y=1.083+j*.513
         block(x,y,-1.154,w,.031,.136,rim,12)
         glow(x,y+.021,-1.149,w,.008,0xe2bb81)
       }
       return
     }
     const side=wooster?1:-1
     const c=x+side*.315*w
     // Slim glazed cabinet at one side. The remaining windows look
     // into different parts of the dining room, rather than one decal.
     glow(x,.618,z,w,2.486,i===2?0xaa7652:0x713d23,.442)
     glow(c,.715,z+.007,w*.272,2.054,0x4a3026,.356)
     for(let j=0;j<4;j++){
       const v=c+side*w*.066*(j-1.5)
       face(v,.742,z+.051,.024,2.021,0x483128)
     }
     const mural=x-side*.136*w,U=.418*w
     block(mural,1.136,-1.147,U,1.211,.081,0x432b1a)
     glow(mural,1.196,-1.139,U-.109,1.075,i===2?0xdba772:0x8a6036,.559)
     for(let j=0;j<13;j++){
       const t=j/13,dx=U*(t-.461),height=.235+rng()*.611
       const y=1.301+.035*Math.sin(22*t)
       glow(mural+dx,y,-1.13,.034+U*.022,height,
         (i===2?[0x5b402f,0x67412a,0x966635,0xbf8944]:[0x543625,0xa27534,0x8a5e20])[j%(i===2?4:3)],.575)
     }
     if(wooster&&i===0){
       // Small amber blown-glass accents on a branching brass fixture.
       const x0=l+.549*w
       rod(x0,.997,-.771,x0,1.357,-.771,.024,brass,8)
       block(x0,1.013,-.669,.192,.061,.188,0x393127)
       for(let j=0;j<7;j++){
         const c=x0+(rng()-.5)*1.166,Y=1.555+rng()*.547,Z=-.653-.21*rng()
         rod(x0,1.336,-.771,c,Y,Z,.013,brass,5)
         const r=.069+.058*rng()
         for(let t=0;t<11;t++){
           const a=t*tau/11,b=(t+1)*tau/11
           const P=(p,s)=>[c+Math.cos(p)*r*s,Y+Math.sin(p)*r*s,Z+(1-s)*.064]
           q(P(a,1),P(b,1),P(b,.007),P(a,.007),A.glow,0,0,1,1,
             [0xde8f34,0x8d9a35,0xe26719,0xc29f26][j%4],1.42)
         }
       }
     }
     glow(x,2.891,z+.128,w,.129,0x653922,.237)
     for(let j=0;j<4;j++)glow(l+w*(j+.5)/4,2.899,z+.139,.149,.017,0xf9c474)
   }
   // Tall display windows continue around to Prince. Render the bar,
   // menus, cafe curtains, pendant lamps and trim at separate depths.
   function dining(x,W,i){
     const l=x-W*.5,r=x+W*.5
     const door=i===0,entry=door?1.252:0
     const width=W-entry,centre=x-.5*entry,panes=3
     const dining=wooster&&i<3||!wooster
     if(dining)shade(x,W+.096,i)
     if(!detail){
       face(x,.086,-.085,W,3.291,glass)
       face(x,.052,.003,W,.557,soot)
       for(let j=1;j<4;j++)face(l+j*W/4,.15,.004,.088,3.17,rim)
       return
     }
     block(x,.011,.127,W,.09,1.693,0x695449,8)
     block(x,3.211,.102,W,.181,1.702,soot,4)
     for(const end of [l,r])block(end,.087,.017,.085,3.21,1.598,0x271e1b,3)
     // Both shell returns overlap behind this corner. The shallower
     // of the two starts at a depth of 1.35 m.
     glow(x,.097,-1.299,W,3.13,dining?0x643218:0x37332e,.59)
     if(dining){
       backdrop(centre,width,i)
       k.night?.light(centre,2.09,.092,0xffaa68,.844,'store')
       // Thin warm room lights sit away from the backing. Each one
       // has a black stem, reflector, bright filament and brass lip.
       const lamps=i===0?3:i===1?4:2
       for(let j=0;j<lamps;j++){
         const u=l+width*((j+.5)/lamps),Y=1.957+rng()*.406,z=-.659-.382*rng()
         face(u,Y,z-.014,.016,3.184-Y,soot)
         const a=.115+.048*rng()
         q([u-a,Y,z],[u+a,Y,z],[u+.055,Y+.149,z],[u-.055,Y+.149,z],A.glow,0,0,1,1,0xe5943e,.367)
         glow(u,Y-.019,z+.002,a*2,.021,0xffde85)
         glow(u,Y-.075,z+.008,.072,.058,0xffedb7,1.46)
         if(close){
           block(u,Y+.118,z+.049,.088,.042,.12,brass)
           for(let j=1;j<=3;j++)face(u+(j-2)*.057,Y,z+.004,.008,.133,0x654c2e)
         }
       }
       block(centre,.534,-.506,width-.1,.461,.426,carmine,12)
       block(centre,.953,-.473,width-.062,.06,.559,0x905234,12)
       glow(centre,.956,-.469,width-.069,.013,0xc78a52)
       for(let j=0;j<7;j++){
         const v=l+width*(.07+.143*j)
         block(v,.459,-.349,.374,.419,.137,j%3===0?0xad8d63:0x5b3925,15)
         if(close){
           const Y=1.019+.042*rng(),z=-.761-.216*rng()
           block(v,1.012,z,.081,Y-.927,.084,brass,11)
           glow(v,Y+.059,z+.009,.039,.035,0xffda9f,1.27)
           glow(v+.066,Y,z-.034,.038,.121,0xbd805c)
         }
       }
     }
     face(centre,.556,-.123,width,2.688,clear)
     block(centre,.076,.039,width,.481,.18,soot,8,.746)
     block(centre,.517,.062,width,.044,.224,0x5c4536,12)
     for(let j=0;j<=panes;j++){
       const c=l+width*j/panes
       const gauge=j===0||j===panes?.1:.062
       block(c,.083,.024,gauge,3.176,.187,soot,3)
       face(c-.019,.098,.028,.013,3.146,0x715447)
       if(j===panes)break
       const v=c+.5*width/panes,span=width/panes-.116
       for(let line=0;line<3;line++)face(v,.19+.138*line,.042,span,.012,0x94724f)
       if(!dining||j===2&&wooster)continue
       const len=wooster?.438:.601
       glow(v,.571,-.268,span,len,wooster?0xaf6c31:0xbd9971,.571)
       if(close){
         for(let o=1;o<15;o++)glow(v+(o/15-.5)*span,.586,-.257,.022,len-.029,0x865433,.595)
       }
       block(v,.551+len,-.225,span+.048,.022,.044,brass,12)
     }
     if(door){
       const c=r-entry*.5
       face(c,.138,-.211,entry-.07,2.433,clear)
       face(c,2.579,-.158,entry-.055,.653,clear)
       for(const d of [-1,1])block(c+d*(entry*.5-.082),.118,-.021,.115,3.194,.237,soot)
       block(c,.108,-.028,entry-.11,.509,.209,soot,8)
       block(c,2.42,-.018,entry-.126,.168,.182,soot,12)
       for(let z=.281;z<.574;z+=.132)face(c,z,-.024,entry-.275,.011,brass)
       const t=c-.414
       rod(t,.817,.092,t,1.343,.092,.021,brass)
       for(const y of [.844,1.316])rod(t,y,.105,t,y,-.057,.016,brass)
     }
   }
   function ground(){
     corn(0,left,3.351,.056,top-3.351,.444,pale,4)
     corn(0,left,top-.165,.172,.195,.35,pale,12,.764)
     corn(0,left,top+.031,.179,.021,.243,0x917d65,12)
     corn(0,left,3.617,.059,.012,.026,0x978874,4)
     for(let j=0;j<=count;j++){
       const e=j*span,a=j===0?0:e-(j===count?.787:.347),s=j===count?left:e+(j===0?.787:.347)
       const x=X((a+s)/2)
       corn(a,s,.008,.094,.689,.458,0x554d49,8,.611)
       corn(a,s,.697,.073,2.654,.451,pale,3)
       corn(a,s,.667,.102,.041,.43,0x65584e,12)
       inset(j===0?.394:j===count?left-.394:e,3.952,.063,.161,0x282624)
       if(detail){
         for(let f=0;f<3;f++){
           const x1=x+.215*(f-1)
           face(x1,.732,.076,.037,2.424,0xa69080,.82)
           face(x1+.013,.738,.078,.009,2.392,0xc5b3a4)
         }
         strip(e===0?.93:e-.015,e===0?.944:e-.003,3.368,.065,.903,0x968570)
       }
       if(j<count){
         const stop=(j+1)*span-(j===count-1?.787:.347)
         dining(X((s+stop)*.5),stop-s,j)
       }
     }
   }
   // The older garage west of the extension has honey-brown brick,
   // square-paned steel windows and narrower openings at both ends.
   function garage(){
     const a=span,e=w-.03,W=e-a,cw=W/11,wall=17.404
     const edge=.009,base=4.486,rise=4.067
     corn(a,e,base,-.318,wall-base,.141,brick,3)
     for(let row=0;row<3;row++){
       const y=base+row*rise,low=y+.503,high=y+3.34
       corn(a,e,y,edge,low-y,.434,brick,8)
       corn(a,e,high,edge,y+rise-high,.434,brick,4)
       let next=a
       for(let j=0;j<11;j++){
         const narrow=j<3||j>=8
         const centre=a+(j+.5)*cw,n=narrow?4:5,W=cw*(narrow?.479:.833)
         const x=X(centre),height=high-low
         corn(next,centre-W*.5,low,edge,height,.446,brick,3)
         next=centre+W*.5
         face(x,low,-.162,W+.026,height+.016,glass)
         block(x,low-.055,.086,W+.131,.071,.27,0x564e45,12)
         const v=detail?n:2
         for(let i=0;i<=v;i++)face(x+(i/v-.5)*W,low,-.112,.033,height,0x2b3c3a)
         for(let i=0;i<=(detail?6:2);i++)face(x,low+height*i/(detail?6:2)-.013,-.108,W,.029,0x2b3c3a)
         if(close&&rng()<.32)block(x,high,.067,W+.145,.119,.119,0x937b5f,12,.816)
       }
       corn(next,e,low,edge,high-low,.425,brick,3)
     }
     corn(a,e,base+3*rise,.009,wall-base-3*rise,.44,brick)
     corn(a,e,wall-.047,.091,.092,.17,0xc4b398,12)
     corn(a,e,wall+.045,-.381,h-wall-.039,.068,k.finish('zinc'))
     corn(a,e,h-.156,-.242,.155,.209,0x786f61,12)
     corn(a,e,wall+.449,-.253,.114,.122,0x978673,12)
     for(let j=0;j<8;j++){
       const x=X(a+(j+.5)*W/8)
       if(j===1||j===6){
         block(x,wall-.025,.013,W/8-.098,1.42,.45,brick,11)
         block(x,wall+1.336,.101,W/8,.098,.516,0xc7b89f)
       }else{
         face(x,wall+.678,-.227,W/8-.237,2.36,glass)
         face(x,wall+.688,-.213,.073,2.37,0x454648)
         if(detail){
           face(x-W/16,wall+.176,-.215,.044,h-wall-.357,0x474844)
           if(j===7)face(x+W/16,wall+.176,-.215,.044,h-wall-.357,0x474844)
         }
       }
     }
     corn(a,e,.0,-1.241,base,.061,0x393530,3)
     corn(a,e,3.586,.028,base-3.586,.458,brick,4)
     corn(a,e,3.616,.054,.168,.188,0x9b8668,12,.744)
     corn(a,e,4.379,.091,.113,.226,0xbdae9a,12,.779)
     let previous=a
     for(let j=0;j<8;j++){
       const c=a+W*(j+.5)/8,door=j<3||j===5
       const w=W/8*(j===0?.43:door?.786:.91),x=X(c)
       corn(previous,c-w*.5,0,.011,3.586,.443,brick,3)
       previous=c+w*.5
       if(detail){
         glow(x,.213,-1.157,w,3.297,j===1?0x7c5336:0x49382a,.327)
         face(x,.134,-.123,w,3.464,j===0?soot:clear)
         for(const d of [-1,1])block(x+d*(w*.5-.05),.014,-.049,.094,3.57,.19,green,3)
         if(j>0){
           block(x,2.682,-.05,w,.136,.19,green,12)
           if(door){
             block(x,0,-.046,.086,2.698,.175,green,3)
             for(const d of [-1,1])rod(x+.126*d,.803,-.033,x+.126*d,1.283,-.033,.021,brass)
           }else{
             block(x,.083,-.057,w,.48,.187,soot,8)
             block(x,.318,-.496,w-.174,.53,.321,0x8b7656)
             for(let j=0;j<5;j++)block(x+(.188*j-.376)*w,.845,-.577,.181,.296+rng()*.316,.239,j%2?0x6b5748:0x9a938a)
             for(let j=0;j<3;j++){
               const x1=x+(j-1)*w*.264,Y=1.484+.259*rng()
               face(x1,Y,-.773,.018,2.647-Y,soot)
               glow(x1,Y,-.768,.111,.206,0xe6c390,.617)
             }
           }
         }
         if(j===1)panel(x,2.817,-.037,1.231,.493,fabric,.559,.024,.984,.314)
       }else face(x,.037,-.134,w,3.566,glass)
     }
     corn(previous,e,0,.011,3.586,.414,brick,3)
   }
   function terrace(){
     // Far faces are assembled only once. The near faces can be evicted
     // and rebuilt, so never append collision circles in the near pass.
     function obstacle(x,z,r){
       if(lod!==2)return
       const m=k.frame().elements
       k.block(m[0]*x+m[8]*z+m[12],m[2]*x+m[10]*z+m[14],r)
     }
     // Keep both handles and the walking line under the awning clear.
     const pots=wooster?[
       [.484,.416,.294,.772,1.398,0xbfae89],[1.026,.439,.211,.416,.401,0x746148],
       [.107,.802,.184,.361,.396,0x908868],[-.325,.392,.229,.607,.847,0x5d4b40],
       [7.284,.384,.206,.431,.496,0x88684c]
     ]:[
       [.173,.443,.232,.546,.526,0xb4815d],[.685,.377,.206,.415,.612,0xb89b7e],
       [6.969,.406,.247,.499,.636,0x8b795b]
     ]
     for(let i=0;i<pots.length;i++){
       const [u,z,R,H,leaf,tone]=pots[i],x=X(u)
       obstacle(x,z,R*.883)
       if(!detail)continue
       const extent=1.56*R
       q([x-extent,.007,z-extent],[x-extent,.007,z+extent],[x+extent,.007,z+extent],[x+extent,.007,z-extent],contact)
       const a=new T.Color(tone),n=close?17:9,at=(t,r,y)=>[x+R*r*Math.cos(t),H*y,z+R*r*Math.sin(t)]
       const profile=[[.72,.003],[.766,.065],[.674,.133],[.695,.234],[.913,.768],[.945,.92],[1,.937],[.995,1],[.89,.991],[.867,.942],[.001,.942]]
       for(let j=0;j<n;j++){
         const A=tau*j/n,B=tau*(j+1)/n
         const weather=.69+.255*rng()
         for(let t=1;t<profile.length;t++){
           const [r,Y]=profile[t-1],[s,V]=profile[t]
           const m=t===profile.length-1?0x433428:
             a.clone().multiplyScalar(weather*(t===1?.543:t===8?1.23:1)*(.953+.12*Math.sin(t*.79+j*7.1))).getHex()
           q(at(B,r,Y),at(A,r,Y),at(A,s,V),at(B,s,V),m,0,0,1,1,1,t===3?.734:1.088)
         }
       }
       // Bent stems and a mix of matte bay, lime and wine-red leaves.
       // Use one indexed batch shared with the facade profiles.
       const sprigs=leaf>1?19:10,kind=leaf>1?[0xa7ac47,0x849139,0x659638]:
         i%3===1?[0x4b6837,0x78503a,0x934036]:[0x517443,0x38542e,0x7b8936]
       const Y=H*.948
       for(let j=0;j<sprigs;j++){
         const ang=2.3999*j+u
         const width=R*(.746+.703*rng())
         const height=leaf*(.523+.522*rng())
         const dx=width*Math.cos(ang),dz=width*Math.sin(ang)
         const x1=x+dx,z1=z+dz,y1=Y+height
         if(j%2===0||close)rod(x,Y,z,x1,y1,z1,.007+.003*rng(),0x54482b,4)
         const petals=close?12:6
         for(let p=0;p<petals;p++){
           const t=.357+.669*(p/petals)
           const a=ang+2.4*p,spread=.093+.173*rng(),size=spread*(.195+.112*rng())
           const tail=[x+t*dx,Y+height*t,z+t*dz],L=Math.cos(a),S=Math.sin(a)
           const tip=[tail[0]+spread*L,tail[1]+spread*(rng()*1.372-.36),tail[2]+spread*S]
           const side=d=>[(tail[0]+tip[0])*.5+d*S*size,(tail[1]+tip[1])*.5+.031,(tail[2]+tip[2])*.5-d*L*size]
           const m=kind[p%kind.length]
           q(tail,side(1),tip,side(-1),m,0,0,1,1,1,1.63)
           q(tail,side(-1),tip,side(1),m,0,0,1,1,1,1.19)
         }
       }
     }
     if(!wooster){
       const x=X(6.624),z=1.104,c=0xcc872f
       obstacle(x,z,.248)
       if(!detail)return
       const l=x-.268,r=x+.268
       for(const d of [l,r]){
         for(const s of [1,-1])rod(d,.017,z+s*.236,d,1.008,z,.022,c,6)
       }
       box(x,.986,z,.586,.052,.072,c)
       box(x,.195,z+.189,.553,.045,.044,c)
       q([l,.219,z+.184],[r,.219,z+.184],[r,.976,z+.012],[l,.976,z+.012],fabric,.354,.021,.52,.318)
       q([r,.219,z-.184],[l,.219,z-.184],[l,.976,z-.012],[r,.976,z-.012],0x333734)
     }
   }
   tower();ground();terrace()
   if(!wooster)garage()
   return true
 }
})()
