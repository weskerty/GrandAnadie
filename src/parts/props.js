// DOT nfid-uabd and qt6m-xctn, DEP 5bgh-vtsn, DSNY 8znf-7b2c, DOT 592z-n7dk.
// Distances reconciled to the snapped street grid. See PLAN and research/props.md.
window.parts.props=function(k){
 const it=window.parts.props.steps(k)
 while(!it.next().done){}
}
window.parts.props.steps=function* props(k){
 const {T,box,rod,sphere,add,group,block}=k, P=Math.PI, h=P*.5
 const iron=k.mat(0x282c2b,.51,.37),raised=0x454846,zinc=k.mat(0x92928c,.45,.45)
 const silver=0xc3c4bf,tire=0x201f1e,black=0x0d1010,gold=0xd9962b
 const mat=(hex,intensity)=>new T.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:intensity})
 const poles=[[-75,'Wooster',1],[0,'Greene',-1],[75,'Mercer',1]]
 const streets=[[-315,'Prince',-1,5.7],[-154,'Spring',1,5.7],[10,'Broome',-1,6.7],[135,'Grand',1,5.7]]
 const shadeTrees=[[-80.09,[35.36,48.16,-35,-43.5,-51,-60,-68,-76,-86,-97,-105,-165,-173,-192,-285,-292,-300]],[-69.91,[-265,-259,-253,47,65]],[-5.09,[-295]],[69.91,[-175.4]]]
 const obstacles=[]
 for(const [x,places] of shadeTrees)for(const z of places)obstacles.push([x,z,.50])
 obstacles.push(...[[30.31,-147.56],[63.08,-160.44],[13,-321.44],[26,-321.44],[17.6,-308.56]].map(a=>[...a,.50]))
 const place=(x,z,r)=>{obstacles.push([x,z,r]);block(x,z,r)}
 function locate(x,z,r,across,limit,cap=4.8){
   // Nudge fixtures only along their own curb to clear trees, bike stands and other posts.
   for(let j=0;j<=Math.ceil(cap/.14);j++)for(let s of [1,-1]){
     const d=s*j*.14,X=x+(across?d:0),Z=z+(across?0:d)
     if(limit&&(across?X:Z)<limit[0]||limit&&(across?X:Z)>limit[1])continue
     if(obstacles.every(([a,b,v])=>(X-a)**2+(Z-b)**2>(r+v+.16)**2))return [X,Z]
   }
 }
 // Contact darkening below standing metalwork where penumbra filtering
 // would otherwise soften away the footing.
 const shade=new T.MeshBasicMaterial({map:k.tex(128,128,c=>{
   const g=c.createRadialGradient(64,64,1,64,64,64)
   g.addColorStop(0,'#18110cf8');g.addColorStop(.42,'#21181096')
   g.addColorStop(.62,'#20191236');g.addColorStop(1,'#20181200')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 shade.userData.noShadow=true
 function contact(a,d=a,x=0,z=0){
   add(new T.PlaneGeometry(a,d),shade,new T.Matrix4().makeRotationX(-h).setPosition(x,.005,z))
 }
 function revolve(data,m,n=16){
   let points=[];for(let i=0;i<data.length;i+=2)points.push(new T.Vector2(data[i],data[i+1]))
   add(new T.LatheGeometry(points,n),m)
 }
 function arc(x,y,z,r,a,b,width,m,steps=12,seg=6){
   let q;for(let i=0;i<=steps;i++){
     const t=a+(b-a)*i/steps,p=[x+r*Math.cos(t),y+r*Math.sin(t),z]
     if(q)rod(...q,...p,width,m,seg);q=p
   }
 }
 function ring(x,y,z,r,width,m,n=24,s=6,rx=0){
   add(new T.TorusGeometry(r,width,s,n),m,new T.Matrix4().makeRotationX(rx).setPosition(x,y,z))
 }
 // Street plates use a shared UV atlas; all typography and reflectors drawn locally.
 const labels={}
 const rand=k.rng(128)
 // Store each panel as a closure so glyphs, wear and the panel's RNG
 // can be completed in order over several frames. The canvas is private.
 let ctx
 const tex=k.tex(2048,1536,c=>{ctx=c})
 {
   const c=ctx,panels=[]
   const text=(s,x,y,w,size,col='#f3f0df',weight=700)=>{
     c.font=weight+' '+size+'px Arial';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const panel=(...args)=>panels.push(args)
   function* drawPanel(name,x,y,w,t,color,fn){
     labels[name]=[x,y,w,t];c.save();c.translate(x,y)
     c.fillStyle=color;c.fillRect(0,0,w,t);fn()
     for(let i=0;i<w*t*.025;i++){
       if(i%1536===0)yield
       c.fillStyle=rand()<.5?'#33200f26':'#fffbef15'
       c.fillRect(rand()*w,rand()*t,rand()*2,rand()*3)
     }
     c.restore()
   }
   for(let [i,name] of ['Greene','Spring','Broome'].entries())
     panel(name,4,i*218+4,636,207,'#704331',()=>{
       if(window.CityBlades){
          c.save();c.scale(636/256,207/64)
          window.CityBlades.draw(c,name+' St','SoHo-Cast Iron');c.restore();return
       }
       c.strokeStyle='#f3f0df';c.lineWidth=4;c.strokeRect(6,6,624,195)
       text(name,263,131,477,139);text('St',562,111,92,96)
       text('SoHo – Cast Iron Historic District',318,183,589,38)
     })
   for(let i=0;i<2;i++)panel('one'+i,648,4+i*221,640,211,'#161716',()=>{
     c.strokeStyle='#eceade';c.lineWidth=5;c.strokeRect(5,5,630,201)
     c.save();if(i){c.translate(640,0);c.scale(-1,1)}
     c.beginPath();for(let a of [[24,48],[467,48],[467,16],[612,105],[467,195],[467,163],[24,163]])c.lineTo(...a)
     c.closePath();c.fillStyle='#f6f6ec';c.fill();c.restore()
     text('ONE WAY',i?375:265,143,402,104,'#151714',900)
   })
   panel('parking',1296,4,532,400,'#f8f4ee',()=>{
     const r='#ba1c25';c.strokeStyle=r;c.lineWidth=7;c.strokeRect(7,7,518,386)
     text('NO PARKING',266,99,482,92,r,900);text('MONDAY – FRIDAY',266,188,453,68,r,900)
     text('8AM – 6PM',266,277,426,92,r,900)
     c.fillStyle=r;c.fillRect(72,322,388,17)
     for(let side of [0,1]){c.save();if(side){c.translate(532,0);c.scale(-1,1)}
       c.beginPath();c.moveTo(26,330);c.lineTo(106,292);c.lineTo(106,369);c.fill();c.restore()}
     c.fillStyle='#7f7462';for(let y of [24,372]){c.beginPath();c.arc(266,y,7,0,2*P);c.fill()}
   })
   panel('box',1296,412,532,380,'#efefe6',()=>{
     c.strokeStyle='#262824';c.lineWidth=8;c.strokeRect(7,7,518,366)
     text("DON'T",266,87,360,83,'#121311',900)
     text("BLOCK",266,175,320,103,'#121311',900)
     text("THE BOX",266,263,450,96,'#121311',900)
     text("FINE + 2 POINTS",266,345,460,64,'#b02a22',900)
   })
   panel('trash',645,451,637,137,'#254d42',()=>{text('Keep New York City Clean',319,92,606,57)})
   for(let [i,name] of ['Prince','Grand','Mercer','Wooster'].entries())
     panel(name,4,661+i*218,636,207,'#704331',()=>{
       if(window.CityBlades){
          c.save();c.scale(636/256,207/64)
          window.CityBlades.draw(c,name+' St','SoHo-Cast Iron');c.restore();return
       }
       c.strokeStyle='#f3f0df';c.lineWidth=4;c.strokeRect(6,6,624,195)
       text(name,263,131,477,139);text('St',562,111,92,96)
       text('SoHo – Cast Iron Historic District',318,183,589,38)
     })
   for(const [i,l] of ['STOPPING','STANDING','PARKING'].entries())panel(l,661+i*454,1026,440,301,'#a41f29',()=>{
     c.strokeStyle='#f9efdd';c.lineWidth=5;c.strokeRect(7,7,426,287)
     text('NO '+l,220,99,406,76);text('ANYTIME',220,192,402,96)
     text('⇠──────⇢',220,265,357,74)
   })
   panel('truck',660,603,594,185,'#e8e8e1',()=>{
     c.fillStyle='#9f211e';c.fillRect(0,0,153,185);text('3',76,118,122,126)
     text('HOURS',76,164,140,42);text('COMMERCIAL VEHICLES',370,55,398,46,'#a22326')
     text('METERED PARKING',370,107,375,46,'#a22326');text('9AM–7PM  EXCEPT SUNDAY',370,161,412,34,'#242623')
   })
   panel('night',660,1337,550,182,'#b02628',()=>{
     text('NO STANDING',275,77,501,76);text('MIDNIGHT – 7AM',275,154,500,69)
   })
   panel('cycle',1220,1337,644,182,'#275348',()=>{
     text('Manhattan Bridge   →',322,119,582,68)
   })
   for(let i=0;i<6;i++)panel('tag'+i,700+i*184,804,175,206,['#edd657','#dcdace','#db7a76','#e7ddd5','#82a9b6','#e5dbcf'][i],()=>{
     text(['LOST','JAZZ','PRINT','NYC','SOHO','SALE'][i],88,61,162,64,'#1c2124',900)
     c.fillStyle='#282419';for(let j=0;j<8;j++)c.fillRect(12,80+j*11,114+rand()*36,5)
     text('•••   212   •••',88,191,140,19,'#182022')
   })
   for(const panel of panels)yield* drawPanel(...panel)
 }
 yield
 tex.anisotropy=12
 const print=new T.MeshStandardMaterial({map:tex,roughness:.48,metalness:.07,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 print.userData.noShadow=true
 function decal(name,x,y,z,w,d){
   const [u,v,a,b]=labels[name],g=new T.PlaneGeometry(w,d),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+3+(a-6)*uv.getX(i))/2048,1-(v+3+(b-6)*(1-uv.getY(i)))/1536)
   add(g,print,new T.Matrix4().makeTranslation(x,y,z))
 }
 function sign(label,x,y,z,w,d,angle,two=false){
   group(x,y,z,angle,()=>{
     box(0,0,0,w+.008,d+.008,.018,zinc)
     decal(label,0,0,.010,w,d)
     if(two)group(0,0,0,P,()=>decal(label,0,0,.010,w,d))
     else for(let s of [-1,1])box(0,d*.31*s,-.025,w*.88,.028,.032,zinc)
   })
 }
 function stickers(d){
   for(let i=0;i<4;i++)group(0,.46+i*.26+.09*rand(),0,rand()*6.28,()=>decal('tag'+Math.floor(rand()*6),0,0,d+.002,.082,.105))
 }
 function lamp(x,z,angle){
   place(x,z,.235)
   group(x,0,z,angle+h,()=>{
     contact(1.055)
     revolve([.237,0,.237,.055,.2,.077,.2,.15,.17,.18,.161,.64,.174,.649,.174,.71,.128,.765,.113,.85,.115,.9,.087,.923,.062,4.89,.082,4.93,.08,4.99,.052,5.03,.052,5.25,0,5.31],iron,20)
     for(let i=0;i<12;i++)group(0,0,0,i*P/6,()=>rod(0,.18,.16,0,.633,.153,.016,raised,6))
     for(let y of [.08,.68,.9,4.94])ring(0,y,0,y<.9?.183:y<1?.112:.078,.013,raised,18,5,h)
     for(let i=0;i<6;i++)group(0,0,0,i*P/3,()=>rod(0,.96,.085,0,4.78,.06,.009,raised,5))
     arc(-.765,5.24,0,.765,0,P,.051,iron,19,10)
     arc(-.68,5.15,0,.529,-.11,P+.11,.023,iron,19)
     ring(-.295,5.26,0,.195,.024,iron,16)
     ring(-1.19,5.26,0,.10,.021,iron,14)
     rod(-1.54,5.12,0,0,5.01,0,.034,iron)
     rod(-1.53,5.27,0,-1.53,4.98,0,.055,iron)
     sphere(-.765,6.13,0,.07,.12,.07,iron)
     group(-1.53,0,0,0,()=>{
       revolve([.32,4.72,.32,4.76,.26,4.79,.18,4.9,.168,4.975,.192,4.98,.164,5.016,.077,5.05,.073,5.12,0,5.13],iron,20)
       revolve([0,4.354,.079,4.38,.146,4.43,.205,4.54,.224,4.65,.215,4.73],matteGlobe,18)
       k.night?.light(0,4.571,0,0xffd69c,.92,'globe')
       for(let i=0;i<4;i++)group(0,0,0,i*h,()=>{rod(0,4.37,.068,0,4.563,.222,.012,iron,5);rod(0,4.56,.222,0,4.74,.231,.012,iron,5)})
       ring(0,4.576,0,.225,.012,iron,20,6,h)
       sphere(0,4.34,0,.066,.08,.066,iron)
     })
     stickers(.095)
   })
 }
 const matteGlobe=mat(0xe0ded0,.19)
 k.night?.tint(matteGlobe,'lantern',1.24)
 // Reuse the borough's signal sheet, traffic clock and hardware animation.
 // Keep a standalone fallback for builds without the city module.
 // All 12 junctions share one 88-second cycle with the circulating vehicles.
 k.signalPhase??=t=>{const u=(t%88+88)%88;return u<38?'X':u<42?'x':u<44?'-':u<82?'Z':u<86?'z':'-'}
 const sharedHeads=k.shared?.signalHeads
 const leds=sharedHeads?null:k.tex(512,512,()=>{})
 const led=sharedHeads?.material||new T.MeshBasicMaterial({map:leds,color:new T.Color(2.6,2.6,2.6)})
 led.userData.noShadow=true
 let oldPhase,oldStep
 function setHeads(t){
   const next=k.signalPhase(t)
   const u=(t%88+88)%88,left=42-u%44
   const step=left>0&&left<=14?Math.ceil(2*left):left<=0&&left> -1?-1:0
   if(next===oldPhase&&step===oldStep)return
   oldPhase=next;oldStep=step
   const c=leds.image.getContext('2d')
   c.fillStyle='#080c0d';c.fillRect(0,0,512,512)
   for(const [j,axis] of ['X','Z'].entries()){
     const go=next===axis,slow=next===axis.toLowerCase()
     const y=128+256*j
     for(let i=0;i<3;i++){
       const x=40+i*82,on=i===(go?2:slow?1:0)
       c.fillStyle=(on?['#ed2008','#ff9d0a','#0affab']:['#29110f','#241e11','#0d1f1d'])[i]
       c.beginPath();c.arc(x,y,37,0,P*2);c.fill()
       if(on){
         c.fillStyle='#fffbf788'
         for(let a=-31;a<33;a+=5)for(let b=-31;b<33;b+=5)if(a*a+b*b<1100)c.fillRect(x+a,y+b,1.4,1.4)
       }
     }
     c.save();c.translate(256,256*j);c.scale(.75,.75)
     c.lineWidth=32;c.lineCap='round';c.lineJoin='round'
     c.fillStyle=c.strokeStyle=go&&!step?'#eefff2':'#fd4614'
     if(go&&!step){
       c.beginPath();c.arc(179,54,31,0,2*P);c.fill()
       for(let p of [[[84,181],[115,132],[178,104],[182,183],[141,240],[97,291]],[[180,176],[206,225],[242,288]],[[177,103],[223,142],[234,197]]]){
         c.beginPath();for(let q of p)c.lineTo(...q);c.stroke()
       }
     }else{
       const ticks=step>0&&(go||slow)||step===-1&&axis===(u<44?'X':'Z')
       if(ticks){
         c.font='bold 154px monospace'
         c.textAlign='center';c.fillText(String(Math.ceil(step/2)),245,222,159)
         c.translate(0,69);c.scale(.54,.58)
       }
       if(!ticks||step===-1||step%2===0){
         c.fillRect(91,140,184,117);c.fillRect(117,230,135,68)
         for(let [x,y] of [[108,77],[158,45],[209,56],[258,88],[47,142]]){
           c.beginPath();c.moveTo(x,y);c.lineTo(x===47?126:x,229);c.stroke()
         }
       }
     }
     c.restore()
   }
   leds.needsUpdate=true
 }
 if(!sharedHeads){setHeads(0);k.animate(setHeads)}
 function lens(axis,i,x,y,z){
   if(sharedHeads){
     for(let j=0;j<(i===3?2:1);j++){
       const g=i===3?new T.PlaneGeometry(.211,.4):new T.CircleGeometry(.13,14)
       const [u,v,w,h]=sharedHeads.slot(axis==='X'?0:1,i+j),uv=g.attributes.uv
       for(let n=0;n<uv.count;n++)uv.setXY(n,u+uv.getX(n)*w,v+uv.getY(n)*h)
       add(g,led,new T.Matrix4().makeTranslation(x+(i===3?(j-.5)*.211:0),y,z))
     }
     return
   }
   const ped=i===3,g=ped?new T.PlaneGeometry(.422,.403):new T.CircleGeometry(.13,14),uv=g.attributes.uv
   const X=ped?384:40+82*i,Y=axis==='X'?128:384,r=ped?125:38
   for(let n=0;n<uv.count;n++)uv.setXY(n,(X+(uv.getX(n)*2-1)*r)/512,1-(Y-(uv.getY(n)*2-1)*r)/512)
   add(g,led,new T.Matrix4().makeTranslation(x,y,z))
 }
 function traffic(axis,x,y,z,angle){
   group(x,y,z,angle,()=>{
     if(sharedHeads)k.night?.signal(k.parent,k.frame(),0,0,.34,axis==='X'?0:1)
     for(let s of [-1,1])rod(0,.55*s,-.26,0,.55*s,.016,.034,iron)
     box(0,0,0,.346,1.072,.244,gold)
     box(0,0,-.13,.204,.888,.026,gold)
     for(let i=0;i<3;i++){
       let pos=.339*(1-i)
       box(0,pos,.132,.343,.328,.052,gold)
       rod(0,pos,.154,0,pos,.175,.146,black,12)
       lens(axis,i,0,pos,.18)
       const visor=new T.CylinderGeometry(.157,.157,.212,10,1,true,0,P)
       visor.rotateX(h);visor.rotateZ(h)
       add(visor,iron,new T.Matrix4().makeTranslation(0,pos,.264))
     }
   })
 }
 function corner([cx,road,dz],[cz,cross,dx,r],side,row){
   // The southwest post is set back along Prince past the curb ramp.
   // Keep the lights, sign heads, contact and collision at the same point.
   const swPrince=road==='Wooster'&&cross==='Prince'&&side===-1&&row===1
   const x=swPrince?-82.62:cx+4.94*side,z=cz+row*(r+.71),angle=-side*h,across=row<0?0:P
   const a=(cross==='Grand'?road==='Greene':road==='Mercer')?1:-1
   const marked=side*row===a
   place(x,z,.20)
   group(x,0,z,0,()=>{
     contact(.847)
     revolve([.186,0,.186,.22,.164,.27,.113,.33,.105,4.36,.094,4.47,.061,4.54,0,4.57],zinc,10)
     for(let y of [.28,3.17,4.33])ring(0,y,0,y<.3?.152:.108,.012,raised,10,4,h)
     stickers(.107)
     if(marked){
       sign(road,-.138*side,4.207,0,.61,.229,angle,true)
       sign(cross,0,3.91,-.138*row,.61,.229,across,true)
       for(const y of [4.207,3.91])ring(0,y,0,.112,.014,raised,10,4,h)
     }
     sign(side*dz>0?'one0':'one1',-.139*side,3.535,0,.914,.305,angle)
     sign(-row*dx>0?'one0':'one1',0,3.193,-row*.14,.914,.305,across)
     if(cross==='Broome'&&(marked||cx===-75&&row===-1))sign('box',.148*side,2.605,0,1.067,.762,-angle)
     if(cross==='Grand'&&cx===-75&&side===-1&&row===1)sign('cycle',-.15,2.875,0,.824,.239,-angle)
     for(let a of [across,angle]){
       group(0,0,0,a,()=>{
         const b=row*side*.4
         for(let y of [2.246,2.678])rod(0,y,.052,b,y,.119,.035,zinc,5)
         box(b,2.46,.14,.481,.456,.21,gold)
         box(b,2.46,.257,.452,.428,.044,black)
         lens(a===angle?'X':'Z',3,b,2.46,.285)
         box(b,2.694,.31,.49,.023,.27,iron)
         for(let s of [-1,1])box(b+.227*s,2.47,.315,.014,.445,.175,iron)
       })
     }
     // Far-side repeaters, suspended on the traffic side of each post.
     if(row===dz){
       rod(-side*.075,3.07,0,-side*.855,3.07,0,.042,zinc)
       rod(-side*.85,3.07,0,-side*.85,4.17,0,.042,zinc)
       traffic('Z',-side*.85,3.62,-row*.23,across)
     }
     if(side===dx){
       rod(0,3.07,0,0,3.07,-.822*row,.04,zinc)
       rod(0,3.07,-.822*row,0,4.17,-.822*row,.04,zinc)
       traffic('X',-.23*side,3.62,-.822*row,angle)
     }
     if(row<0&&side===-1){
       box(-.34,1.42,0,.56,1.23,.59,zinc)
       box(-.34,2.05,0,.636,.059,.653,raised)
       for(let i=0;i<6;i++)box(-.34,1.83-i*.031,.297,.364,.013,.03,iron)
       decal('tag2',-.33,1.54,.299,.166,.19)
     }
   })
 }
 for(let street of streets)for(let pole of poles)for(let s of [-1,1])for(let row of [-1,1]){
   yield
   corner(pole,street,s,row)
 }
 function hydrant(x,z,dir,light){
   place(x,z,.21)
   group(x,0,z,dir+.085*rand(),()=>{
     contact(.924)
     revolve([.208,0,.214,.061,.167,.085,.16,.151,.185,.169,.184,.207,.15,.213,.137,.49,.145,.604,.183,.625,.183,.661,.137,.667],iron,18)
     revolve([.178,.663,.173,.729,.147,.796,.118,.838,.057,.856,0,.874],zinc,16)
     rod(0,.858,0,0,.917,0,.055,raised,5)
     for(let j=0;j<8;j++)group(0,0,0,P*j/4,()=>{
       rod(0,.646,.162,0,.68,.162,.0145,silver,6)
       rod(0,.65,.171,0,.817,.124,.013,raised,5)
       rod(0,.20,.164,0,.227,.164,.017,raised,6)
     })
     for(let s of [0,h,-h])group(0,0,0,s,()=>{
       rod(0,.422,.101,0,.422,.209,.084,iron,12)
       rod(0,.422,.208,0,.422,.243,.097,raised,12)
       rod(0,.422,.241,0,.422,.269,.068,iron,12)
       rod(0,.422,.265,0,.422,.302,.034,zinc,5)
       if(!light)for(let n=0;n<9;n++)ring(.052+.103*n/8,.364-.065*Math.sin(n*P/8),.23-.155*n/8,.014,.0036,raised,7,3,n%2?h:0)
     })
   })
 }
 // NYC DEP hydrants projected into the street frame. A few points near
 // intersections are assigned to one of the two curbs to avoid the crosswalk.
 for(const [cx,side,zs] of [
   [0,-1,[-285.4,-117.61,-59.9,-3.5]],[0,1,[-229,46.7,97]],
   [-75,-1,[-249.9,-188.9,-66.8,84,122]],[-75,1,[-303,-171.9,-142.5,-4.5,35.2]],
   [75,-1,[-262.8,-168.8,-71.7,-2,63.8,148.5]],[75,1,[-1.6,95.9]]
 ]){
   yield
   for(const z of zs){
     const q=locate(cx+4.9*side,z,.215,false)
     if(q)hydrant(...q,-h*side,cx!==0)
   }
 }
 for(const [ix,side,xs] of [[0,-1,[-67,9.1]],[0,1,[-52.8]],[1,-1,[9.4]],[1,1,[27.6,-18.7]],[2,-1,[-84.5]],[2,1,[-61.6]],[3,-1,[-44.3,9.3]],[3,1,[51]]]){
   yield
   for(let x of xs){
     const q=locate(x,streets[ix][0]+side*(streets[ix][3]+.55),.22,true)
     if(q)hydrant(...q,side>0?P:0,true)
   }
 }
 const binGreen=k.mat(0x27463b,.64,.26)
 function litterBasket(x,z,angle){
   place(x,z,.33)
   group(x,0,z,angle,()=>{
     contact(.994)
     for(let i=0;i<20;i++)group(0,0,0,i*P/10,()=>rod(0,.048,.211,0,.87,.331,.012,binGreen,5))
     for(let y of [.04,.205,.65,.827,.876])ring(0,y,0,.206+.142*y,.018,binGreen,20,5,h)
     rod(0,.041,0,0,.83,0,.207,black,18)
     revolve([.191,.03,.31,.775,.337,.847,.303,.887,.271,.815],tire,15)
     box(0,.758,.326,.468,.123,.031,binGreen)
     decal('trash',0,.758,.343,.463,.116)
     for(let i=0;i<7;i++)box(rand()*.26-.13,.817+.018*rand(),rand()*.25-.131,.14,.061,.087,[0xc8bbab,0x877263,0x4b4856][i%3],i,.35*i)
   })
 }
 // DSNY's point records are clustered around the corners. Adapt them
 // to the actual sidewalk in the walk and reserve a through line.
 function waste(x,z,kind,angle){
   place(x,z,.317)
   group(x,0,z,angle,()=>{
     contact(.984)
     const coat=kind===2?binGreen:iron
     revolve([.23,0,.29,.084,.29,.74,.315,.803,.309,.927,.267,.97,.214,.97,.203,.821],coat,15)
     rod(0,.802,0,0,.826,0,.22,black,13)
     ring(0,.747,0,.294,.011,kind===2?0x5387ab:zinc,15,4,h)
     ring(0,.932,0,.301,.012,raised,15,4,h)
     for(let n=0;n<15;n++)group(0,0,0,n*P*2/15,()=>{
       box(0,.392,.291,.012,.615,.014,kind===1?zinc:raised)
     })
     for(const a of [0,P])group(0,0,0,a,()=>{
       box(0,.657,.306,.337,.086,.034,iron)
       decal('trash',0,.657,.324,.332,.079)
       if(kind===2){
         box(0,.46,.298,.214,.235,.018,0x305478)
         ring(0,.463,.308,.071,.0075,0xe8e5d8,14,3)
         for(let b=0;b<3;b++){
           const r=b*P*2/3
           box(.03*Math.cos(r),.464+.03*Math.sin(r),.311,.012,.058,.008,0xe4e0db,0,0,r)
         }
       }
     })
     for(let i=0;i<4;i++)box(rand()*.22-.11,.831+rand()*.05,rand()*.16-.08,.09,.03,.068,[0xc9bda4,0xa9a29d,0xddd8ca][i%3],i,.26*i)
   })
 }
 // longitudinal street, cross-street, corner east/west, north/south, type
 for(let [i,j,s,d,type] of [
   [0,3,1,-1,0],[2,2,-1,1,2],[1,2,1,-1,1],[1,3,1,1,2],
   [1,1,-1,1,0],[1,2,-1,1,1],[0,2,1,1,1],[1,1,-1,-1,1],
   [1,1,1,-1,2],[1,2,-1,-1,3],[1,3,1,-1,2],[0,2,1,-1,2],
   [1,3,-1,1,2],[0,0,1,1,2],[1,2,1,1,2],[2,2,-1,-1,2],
   [0,0,1,-1,2],[1,3,-1,-1,1],[2,3,-1,-1,1],[0,1,1,1,2],
   [2,0,-1,-1,2],[1,0,1,-1,2],[1,0,-1,1,2],[1,0,1,1,2],
   [2,0,-1,1,2],[2,1,-1,1,1],[2,1,-1,-1,1]
 ]){
   yield
   let x=poles[i][0]+s*4.94,z=streets[j][0]+d*(streets[j][3]+5.58)
   const at=locate(x,z,.374,false,undefined,2.6)
   if(!at)continue
   if(type===0)litterBasket(...at,-s*h);else waste(...at,type,-s*h)
 }


 // Single hoop New York racks with mixed commuters locked between the rims.
 function cycle(x,z,body,rot,u){
   place(x,z,.206);for(let t of [-.61,.61])place(x+t*Math.cos(rot),z-t*Math.sin(rot),.148)
   group(x,0,z,rot,()=>{
     contact(.574,.366)
     if(u){
       for(let t of [-.37,.37]){rod(t,.016,0,t,.689,0,.035,zinc);box(t,.016,0,.132,.032,.207,zinc)}
       arc(0,.689,0,.37,0,P,.035,zinc,14,8)
     }else{
     ring(0,.445,0,.39,.031,zinc,28,8)
     box(0,.037,0,.272,.074,.158,raised)
     box(0,.425,0,.148,.148,.064,zinc)
     for(let i of [-1,1])rod(.105*i,.064,0,.105*i,.09,0,.019,silver,6)
     }
     group(0,0,.126,.051,()=>{
       for(let side of [-1,1]){
         const X=side*.526
         contact(.486,.167,X)
         ring(X,.34,0,.319,.021,tire,32,6)
         ring(X,.34,0,.291,.009,silver,28,5)
         for(let j=0;j<16;j++){const a=j*P/8;rod(X,.34,j%2?.022:-.022,X+.294*Math.cos(a),.34+.294*Math.sin(a),0,.0026,zinc,3)}
         rod(X,.34,-.067,X,.34,.067,.023,raised,8)
         for(let i of [-1,1])rod(X,.34,i*.056,side<0?-.245:.366,side<0?.783:.754,i*.013,.012,body,6)
       }
       rod(-.126,.29,0,.365,.74,0,.023,body)
       rod(-.249,.794,0,.322,.842,0,.018,body)
       rod(-.126,.29,0,-.252,.815,0,.02,body)
       for(let i of [-1,1])rod(-.526,.34,.058*i,-.125,.29,.028*i,.011,body,6)
       rod(-.247,.778,0,-.28,.934,0,.017,silver)
       sphere(-.294,.951,0,.123,.034,.078,black)
       rod(.368,.713,0,.312,.898,0,.02,body)
       rod(.332,.853,0,.302,1.01,0,.017,zinc)
       rod(.302,1.01,0,.412,1.02,0,.02,zinc)
       rod(.412,1.02,-.24,.412,1.02,.24,.014,silver)
       ring(-.126,.29,.042,.085,.009,iron,18,4)
       rod(-.126,.29,-.07,-.126,.29,.07,.023,raised)
       for(let i of [-1,1]){
         rod(.412,1.02,.143*i,.412,1.02,.264*i,.022,tire)
         rod(-.126,.29,.057*i,-.159*i-.126,.29+.044*i,.057*i,.011,zinc,6)
         box(-.159*i-.126,.29+.044*i,.104*i,.068,.019,.093,tire)
         rod(-.526,.34+.034*i,.063,-.128,.29+.085*i,.063,.005,iron,4)
       }
       ring(.096,.434,-.081,.11,.013,black,16,4,h)
       box(.183,.434,-.082,.045,.039,.144,gold)
     })
   })
 }
 // Original artist-placed bikes retained in the central walk as locked bikes.
 // Measured CityRacks at 97 Greene, 101 Wooster, 138/106 Spring.
 for(let [x,z,paint,rot,u] of [
   [-4.882,-213.3,0x744737,-h,true],[-79.91,-206.7,0x375154,h,false],
   [-52.4,-147.8,0x65524a,P,true],[56.1,-147.8,0x294d65,0,true],
   [4.936,-35.69,0x884733,h,false],[-4.88,-90.22,0x3b5156,-h,false],
   [-4.905,-92.34,0x292628,h,false],[4.863,-107.8,0x5a6955,h,false],
   [4.91,-180.7,0x325366,h,false],[-4.88,56.6,0x512a1e,-h,false],[4.91,85.2,0x544843,-h,false]
 ]){
   yield
   const q=locate(x,z,.93,Math.sin(rot)===0||rot===P)
   if(q)cycle(...q,paint,rot,u)
 }
 // DOT PS-15G etc. Distances in feet along each signed block face from
 // the source intersection in nfid-uabd. Negative entries mark LP supports.
 // Extra annotations represent other combinations of posted regulations.
 function signpost(x,z,angle,label,lp,seed,hero){
   if(lp&&hero)lamp(x,z,angle)
   else if(lp){
     place(x,z,.186)
     group(x,0,z,angle+h,()=>{
       contact(.803)
       revolve([.192,0,.192,.117,.15,.181,.149,.59,.174,.667,.117,.712,.078,.86,.06,5.28,.089,5.35,0,5.4],iron,10)
       arc(-.743,5.22,0,.75,0,P,.041,iron,11,6)
       rod(-1.496,5.38,0,-1.496,5.03,0,.05,iron)
       rod(-1.49,5.16,0,0,5.07,0,.037,iron)
       ring(-.432,5.388,0,.274,.023,iron,12,4)
       ring(-1.113,5.325,0,.156,.018,iron,11,4)
       group(-1.496,0,0,0,()=>{
         revolve([.325,4.8,.325,4.86,.186,4.97,.18,5.05,.078,5.089,.062,5.17],iron,11)
         revolve([0,4.404,.121,4.439,.212,4.59,.234,4.73,.225,4.81],matteGlobe,10)
         k.night?.light(0,4.63,0,0xffd69c,.92,'globe')
         rod(0,4.36,0,0,4.45,0,.055,iron,6)
       })
     })
   }else{
     place(x,z,.064)
     group(x,0,z,angle,()=>{
       contact(.31)
       const ht=label==='truck'?2.99:2.66
       box(0,ht/2,0,.057,ht,.04,raised)
       for(let s of [-1,1])box(s*.038,ht/2,.016,.022,ht,.011,iron)
       if(hero)for(let i=0;i<29;i++)box(0,.11+i*.072,.021,.013,.014,.003,black)
       decal('tag'+(seed%6),0,.98,.023,.049,.065)
     })
   }
   group(x,0,z,angle,()=>{
     const d=lp?.122:.064
     if(label==='truck'){
       sign(label,0,2.836,d,.574,.218,0)
       sign('night',0,2.599,d,.574,.218,0)
     }else sign(label,0,2.46,d,.51,.384,0)
   })
 }
 const posts=[
   // [north-south street id, origin z, direction, east, west]
   [1,-163,-1,[155,-261,472],[-112,180,-328,-422]],
   [1,0,-1,[23,-161,-263,436],[-111,235,-389]],
   [1,126,-1,[45,-101,-186,311],[20,156,-260]],
   [0,-306,1,[34,-254,448],[-112,215,320,-416]],
   [0,-145,1,[35,214,362],[-87,-242,-384]],
   [0,20,1,[-107,159,-360],[45,-264,334]],
   [2,-306,1,[50,200,254,-340,430],[20,-114,277,-417]],
   [2,-145,1,[70,212,354,464],[-76,-202,-331,-429]],
   [2,20,1,[30,-105,230,328],[25,127,-245,332]]
 ]
 for(let [street,base,dir,east,west] of posts){
   yield
   const cx=poles[street][0],range=base<-160?[-305,-164]:base<2?[-144,-1]:[21,125]
   for(let side of [-1,1])for(let ft of side<0?west:east){
     const z=base+dir*.3048*Math.abs(ft)
     const at=locate(cx+4.83*side,z,ft<0?.245:.12,false,range)
     if(!at)continue
     const rule=street===2&&ft===-417?'STANDING':street===0&&ft===-107?'PARKING':'parking'
     signpost(...at,-side*h,rule,ft<0,Math.abs(ft),street===1)
   }
 }
 // Cross-street curb signs at each half-block, with the short corner
 // posts offset away from signal masts. Truck signs combine loading rules.
 for(let [ix,base,north,south] of [
    [0,-4.35,[14,141,188],[31,-113]],[0,70.65,[-10,118,184],[22,199]],
    [1,-70.65,[10,210],[9,-213]],[1,4.35,[31,-209],[9,80,176]],
    [2,-4.35,[8,-212],[-9,162]],[2,70.65,[7,125,213],[8,213]],
    [3,-70.65,[35,-97,189],[103,196]],[3,4.35,[46,161],[90]]
 ]){
   yield
   const [cz,,dir,r]=streets[ix],range=base<0?[-67.59,-7.41]:[7.41,67.59]
   for(const side of [-1,1])for(const ft of side<0?north:south){
     const x=base+dir*Math.abs(ft)*.3048
     const at=locate(x,cz+side*(r+.48),ft<0?.28:.135,true,range)
     if(!at)continue
     const rule=ix===3?(side<0?'truck':base<0?'STANDING':'PARKING'):ix===0&&side<0?'STOPPING':'parking'
     signpost(...at,side<0?0:P,rule,ft<0,Math.abs(ft),false)
   }
 }
}
