// Columbus Circle · Manhattan. Dimensions and visual evidence in research/columbus.md
;(()=>{
 const {sin,cos,abs,PI,atan2,hypot,max,min}=Math,tau=PI*2,Q=PI*.5
 const site={lon:-73.981893961,lat:40.7680760705,north:29}
 const portals=[0,1.92,3.89,tau],side=[-1,1],cx=58,cz=-54,turn=atan2(-cx,-cz)
 const marble=0xe6e1d5,brown=0x88644e,bronze=0x4e554a,patina=0x577668,iron=0x313739,shade=0x605957,rail=0xb4b8ad
 function circle(x,z,r,n=18){return Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),z+r*sin(i*tau/n)])}
 const walls=[circle(0,0,4.29,8).map(([x,z])=>[x*cos(PI/8)-z*sin(PI/8),z*cos(PI/8)+x*sin(PI/8)]),
   [[-4.06,-3.5],[4.06,-3.5],[4.06,3.5],[-4.06,3.5]].map(([x,z])=>[cx+x*cos(turn)+z*sin(turn),cz-x*sin(turn)+z*cos(turn)]),
   circle(cx+5.34*sin(turn),cz+5.34*cos(turn),3.16)]
 // OLIN's back-to-back seating and island outline, checked against
 // NYC OTI Orthos 2024. Tuck each basin in at the entry returns.
 function bankRadius(t,L,U){
   const u=max(0,1-min(t-L,U-t)/.165)
   return 14.55+3.48*u*u*u
 }
 function curvedWall(a,b,r,R){
   let outer=[],inner=[]
   for(let i=0;i<=40;i++){
     let t=a+(b-a)*i/40,base=r===0?bankRadius(t,a,b):r
     outer.push([R*cos(t),R*sin(t)]);inner.unshift([base*cos(t),base*sin(t)])
   }
   walls.push(outer.concat(inner))
 }
 for(let j=0;j<3;j++){
   const a=portals[j],b=portals[j+1]
   curvedWall(a+.49,b-.49,12.33,13.37)
   curvedWall(a+.261,b-.261,0,26.24)
   curvedWall(a+.201,b-.201,26.22,27.42)
   curvedWall(a+.178,b-.178,27.42,30.85)
 }
 function walk(x,z){
   const r=hypot(x,z)
   if(r<33.04)return .088
   if(x>0&&z<0&&r>59.23&&r<90.4&&atan2(-z,x)>.331&&atan2(-z,x)<1.174)return .097
   return null
 }
 const stoneColors={
   'rose':[0xb49386,1.8],
   'cap':[0xc6b5aa,1.8],
   'blue':[0x727578,1.8],
   'limestone':[0xd2c7af,1.59],
   'gardenSoil':[0x4e3f2e,1.23],
   'white':[0xe2d9c5,1.8],
   'gate':[0xd6b598,4.82,'tile'],
   'shops-stone':[0xbdb9af,3.7,'tile'],
   'wall':[0xd7c9b5,4.8,'tile'],
   'ceramic':[0xf0ede4,4.1,'ceramic']
 }
 function toolkit(k,lod){
   const {T,box,group,rod,plane,sphere}=k,near=lod===0,far=lod>=2,rng=k.rng(18921012)
   const state=k.shared.columbus ||= {}
   const cache=(name,fn)=>state[name]??(state[name]=fn())
   const step=k.phases||((...tasks)=>{for(const fn of tasks)fn()})
   const M=()=>new T.Matrix4(),V=(...p)=>new T.Vector3(...p)
   function mesh(p,u,i,m){
     let g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i)
     k.add(g,m)
   }
   function arc(a,b,r,y,R,Y,m,n){
     n=n||max(2,Math.ceil((b-a)*(near?29:far?5:12)))
     const p=[],u=[],f=[],l=hypot(y-Y,r-R)
     for(let j=0;j<=n;j++){
       let t=a+(b-a)*j/n,v=(t-a)*(r+R)*.5,q=j*2
       p.push(cos(t)*r,y,sin(t)*r,cos(t)*R,Y,sin(t)*R)
       if(m?.userData?.localWater)u.push(cos(t)*r,sin(t)*r,cos(t)*R,sin(t)*R)
       else u.push(v,0,v,l)
       if(j)f.push(q-2,q,q-1,q-1,q,q+1)
     }
     mesh(p,u,f,m)
   }
   function band(a,b,r,R,y,Y,m,n){
     arc(a,b,r,y,r,Y,m,n);arc(a,b,r,Y,R,Y,m,n);arc(a,b,R,Y,R,y,m,n)
     if(b-a<tau-.001)for(let t of [a,b]){
       const sign=t===a?1:-1
       plane((r+R)*.5*cos(t),(y+Y)*.5,(r+R)*.5*sin(t),R-r,Y-y,m,(sign===1?PI:0)-t)
     }
   }
   const ring=(r,R,y,m,n)=>arc(0,tau,r,y,R,y,m,n)
   // One texture per bond and scale. Siblings with different tint can
   // share its pixels. Prepare only the grids needed by this landmark.
   function warm(...names){
     if(near&&k.isStaging?.())for(const id of names){
       const [,sz,type]=stoneColors[id]
       step(function grainBase(){grain(sz,type,true)})
     }
   }
   function grain(sz,type='grit',staged=false){
     const key='grain'+type+sz
     if(state[key])return state[key]
     const rnd=k.rng(19221),px=type==='tile'||type==='ceramic'?384:256
     // Keep the grain pass on the CPU. Reading a GPU canvas back here
     // would stall the street renderer while the circle streams in.
     const canvas=document.createElement('canvas'),w=px,h=px
     canvas.width=w;canvas.height=h
     const c=canvas.getContext('2d',{willReadFrequently:true})
     c.fillStyle='#eeeeee';c.fillRect(0,0,w,h)
     const grid=(nx,ny,d,stagger)=>{
       c.fillStyle='#686360';c.fillRect(0,0,w,h)
       for(let i=0;i<ny;i++)for(let j=-1;j<nx;j++){
         let x=(j+(stagger&&i%2?.5:0))*w/nx,y=i*h/ny,l=type==='ceramic'?225+rnd()*25|0:205+rnd()*40|0
         c.fillStyle='rgb('+l+','+(l-3)+','+(l-5)+')';c.fillRect(x+d,y+d,w/nx-d*1.4,h/ny-d*1.35)
         c.fillStyle='#fff8';c.fillRect(x+d,y+d,w/nx-d*1.4,1)
       }
     }
     if(type==='tile'){
       grid(4,8,1.2,true)
       if(sz===stoneColors.gate[1]){
         // Granite on the fan at Merchants’ Gate. Cool feldspar chips,
         // softened returns and a few short scuffs inside the 4.82 m
         // repeat. Other tile surfaces keep the original bond.
         for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
           const x=(j+(i%2?.5:0))*w/4,y=i*h/8
           c.fillStyle=rnd()<.22?'#77819532':rnd()<.37?'#ab917429':'#c4cbd941'
           c.fillRect(x+2,y+2,w/4-2,h/8-2)
           c.fillStyle='#a38d74ae'
           c.fillRect(x+w/4-1,y+2,1,h/8-2)
           c.fillRect(x+2,y+h/8-1,w/4-3,1)
           for(let a=0;a<4;a++){
             const n=rnd()
             c.fillStyle=rnd()<.5?'#654e3f3b':'#f6f3e368'
             c.fillRect(x+1+n*91,y+1,1+3*rnd(),2.5*rnd())
             c.fillRect(x+1,y+2+n*42,2.1*rnd(),1+4*rnd())
           }
           if(rnd()<.35){
             c.save();c.translate(x+18+45*rnd(),y+12+21*rnd());c.rotate(.19+2.13*rnd())
             c.fillStyle='#69544520'
             c.fillRect(-7,0,15,1.3);c.fillRect(-4,1.8,10,.9)
             c.restore()
           }
         }
       }
     }
     if(type==='ceramic')grid(5,14,1.25,false)
     if(type==='wood')grid(3,28,2.5,false)
     for(let i=0;i<750;i++){
       c.fillStyle=rnd()<.43?'#534a4207':'#c4c3c009'
       c.fillRect(rnd()*w,rnd()*w,rnd()*24,rnd()*17)
     }
     let I=c.getImageData(0,0,w,h),d=I.data
     function tone(start,end){
       for(let i=start;i<end;i+=4){
         let q=(rnd()-.5)*(type==='grit'?74:40)-(rnd()<.075?rnd()*67:0)
         for(let j=0;j<3;j++)d[i+j]+=q
       }
     }
     function publish(){
       return cache(key,()=>{
         c.putImageData(I,0,0)
         const tex=new T.CanvasTexture(canvas)
         tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
         return tex
       })
     }
     if(!staged){tone(0,d.length);return publish()}
     for(let i=0;i<d.length;i+=65536)step(function stoneGrain(){
       tone(i,Math.min(d.length,i+65536))
     })
     step(publish)
   }
   function stone(id){
     const [col,sz,type='grit']=stoneColors[id]
     if(!near)return col
     return cache(id,()=>{
       const map=grain(sz,type)
       map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/sz,1/sz)
       return new T.MeshStandardMaterial({color:col,map,roughness:type==='ceramic'?.33:.74,bumpMap:map,bumpScale:.026})
     })
   }
   function sign(key,x,y,z,w,h,text,ink,bg,font='Georgia',angle=0){
     if(!near)return
     const atlas=cache('inscriptions',()=>{
       const map=k.tex(1024,1024,()=>{})
       return {map,count:0,m:new T.MeshStandardMaterial({map,alphaTest:.24,roughness:.67})}
     })
     const g=cache('sign'+key,()=>{
         const id=atlas.count++,x=id%2*512,y=Math.floor(id/2)*144,W=504,H=136
         const c=atlas.map.image.getContext('2d')
         c.save();c.translate(x+4,y+4)
         if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
         c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
         const roll=key==='maineRoll',dedication=key==='maine'||key==='maineRear'
         if(roll){
           // Turn the last slot along its long axis. Uneven, broken
           // incisions suggest the three columns of a roll of honour
           // at street scale without inventing names for the lost crew.
           const rnd=k.rng(34779)
           c.translate(0,H);c.rotate(-Q)
           for(let i=0;i<44;i++)for(let j=0;j<3;j++){
             const start=2+j*45,y=3+11.4*i
             let pos=start
             for(let t=0;t<3;t++){
               const w=5+rnd()*(t===1?11:6)
               c.fillStyle='#ecdec8';c.fillRect(pos,y+1,w,5)
               c.fillStyle=rnd()<.5?'#95826c':'#897865';c.fillRect(pos,y,w,4.7)
               pos+=w+2
             }
           }
           c.globalCompositeOperation='destination-out'
           c.fillStyle='#000'
           for(let i=0;i<90;i++)c.fillRect(i*1.507,0,.47,W)
         }else{
           const lines=text.split('|')
           const size=H/(lines.length+.3)
           const cut=/^(column|ins|maine)/.test(key)
           // The material reads a landscape atlas slot onto a taller,
           // narrow marble panel. Compensate in the lettering alone.
           const scale=dedication?3.23:1,limit=dedication?478/scale:500
           if(dedication){c.translate(252,0);c.scale(scale,1);c.translate(-252,0)}
           c.font=(cut?'500 ':'bold ')+size*(cut?.71:.77)+'px '+font
           for(let j=0;j<lines.length;j++){
             const y=H*.504+(j-lines.length*.5+.5)*size
             if(cut){c.fillStyle='#fff4e194';c.fillText(lines[j],252.7,y+1.8,limit)}
             c.fillStyle=ink;c.fillText(lines[j],252,y,limit)
           }
         }
         c.restore();atlas.map.needsUpdate=true
         const g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv')
         for(let n=0;n<4;n++){
            const s=uv.getX(n),t=1-uv.getY(n)
            uv.setXY(n,(x+4+(roll?t:s)*W)/1024,1-(y+4+(roll?1-s:t)*H)/1024)
         }
         return g
     })
     k.add(g,atlas.m,M().makeRotationY(angle).setPosition(x,y,z))
   }
   // Closed orientable footprint. Winding is normalized so outward normals also
   // agree with the facade detail callbacks (local positive Z is toward street).
   function hull(poly,y,Y,m,roof,each){
     const q=poly.slice(),A=q.reduce((v,[x,z],i)=>v+x*q[(i+1)%q.length][1]-z*q[(i+1)%q.length][0],0)
     if(A>0)q.reverse()
     let p=[],u=[],f=[],s=0
     function face(j){
       const [x,z]=q[j],[X,Z]=q[(j+1)%q.length],w=hypot(X-x,Z-z),id=p.length/3
       if(each?.omit?.(x,z,X,Z)){
         group((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>each(w,x,z,X,Z,s))
         s+=w;return
       }
       p.push(x,y,z,X,y,Z,x,Y,z,X,Y,Z);u.push(s,y,s+w,y,s,Y,s+w,Y)
       f.push(id,id+1,id+2,id+1,id+3,id+2)
       if(each)group((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>each(w,x,z,X,Z,s))
       s+=w
     }
     function finish(){
       mesh(p,u,f,m)
       mesh(q.flatMap(([x,z])=>[x,Y,z]),q.flat(),T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]).flat().reverse(),roof)
     }
     // Each podium edge owns its shop returns or a walkable atrium.
     if(each?.phased){
       for(let j=0;j<q.length;j++)step(function podiumSide(){face(j)})
       step(finish)
     }else{
       for(let j=0;j<q.length;j++)face(j)
       finish()
     }
   }
   function egg(x,y,z,a,b,c,m,rx=0,rz=0){
     const ball=cache('oval',()=>new T.SphereGeometry(1,near?8:6,near?5:4))
     k.add(ball,m,M().makeRotationFromEuler(new T.Euler(rx,0,rz)).scale(V(a,b,c)).setPosition(x,y,z))
   }
   // Elliptical courses can lean, taper and flute independently, for cloth folds.
   function loft(rows,m,folds=0,N=near?(folds?32:10):6){
     let p=[],u=[],f=[]
     for(let j=0;j<rows.length;j++){
       let [y,r,d=r,x=0,z=0]=rows[j]
       for(let i=0;i<=N;i++){
         const t=tau*i/N,v=1+folds*(.7*sin(t*8+y*.62)+.3*cos(t*4-y)),n=p.length/3
         p.push(x+v*r*cos(t),y,z+v*d*sin(t));u.push(3*i/N,y)
         if(j&&i)f.push(n-N-2,n-1,n,n-N-2,n,n-N-1)
       }
     }
     mesh(p,u,f,m)
   }
   function figure(x,y,z,h,m,mode,yaw=0){
     const sailor=mode==='sailor',hero=mode==='victory',boy=mode==='boy'
     group(x,y,z,yaw,()=>{
       function bulb(X,Y,Z,a,b,c,t=0,v=0){egg(h*X,h*Y,h*Z,h*a,h*b,h*c,m,t,v)}
       function limb(a,b,r){
         const [x,y,z]=a,[X,Y,Z]=b
         let vec=V(X-x,Y-y,Z-z),ll=vec.length()
         const rot=new T.Quaternion().setFromUnitVectors(V(0,1,0),vec.normalize())
         let g=cache('limb',()=>new T.SphereGeometry(1,near?7:5,near?5:3))
         k.add(g,m,M().compose(V(x+X,y+Y,z+Z).multiplyScalar(h*.5),rot,V(h*r,h*(ll*.61),h*r*.95)))
       }
       if(far){rod(0,0,0,0,h,0,h*.117,m,6);return}
       let rows=boy?[[.378,.086,.063],[.46,.093,.09],[.6,.07,.054],[.734,.115,.075],[.812,.06,.047]]:[
         [.016,.142,.105,.025,-.027],[sailor?.245:.14,.15,.096,.021,-.019],
         [.435,.143,.086,.017],[.5,.112,.083],[.593,.087,.069,-.014],[.714,.13,.084,-.01],
         [.765,.128,.077],[.815,.057,.05,0,.007],[.84,.03,.031,0,.01]]
       loft(rows.map(a=>a.map(v=>v*h)),m,near?.113:0)
       bulb(.004,.829,.01,.04,.058,.039)
       bulb(-.003,.908,.02,.059,.076,.061,.17)
       if(!near)return
       bulb(-.003,.934,.002,.072,.064,.069)
       bulb(0,.902,.078,.014,.021,.016,.26)
       bulb(.002,.869,.056,.038,.023,.029)
       if(sailor)bulb(-.006,.975,.009,.094,.031,.081,-.1,.18)
       for(let d of side){
         bulb(.07*d,.043,.047*d+.035,.046,.041,.087)
         const knee=[.063*d,.27,.062*d+.017]
         limb([.065*d,.056,.047*d],knee,.046)
         limb(knee,[.057*d,.471,0],.063)
         bulb(.052*d,.898,-.01,.026,.062,.039,.16)
         let a=[d*.109,.741,0],b=[d*.171,.577,.068],c=[d*.088,.589,.153]
         if(sailor){
           b=[d*.145,.59,.12];c=[-d*.104,d>0?.669:.707,.112]
         }else if((hero&&d<0)||boy){
           b=[d*.217,.851,.106];c=[d*.255,1.027,.14]
         }else if(mode==='angel'){
           b=[d*.158,.622,.081];c=[d*.087+.046,.444,.187]
         }
         limb(a,b,.043);limb(b,c,.032);bulb(...c,.03,.041,.031)
         bulb(...a,.052,.054,.056)
         if(!boy){
           bulb(.104*d,.611,-.048,.059,.174,.071,.13,.114*d)
           bulb(.12*d,.383,-.095,.045,.233,.068,.166,.023*d)
         }
       }
     })
   }
   return {T,box,group,rod,plane,sphere,near,far,rng,state,step,warm,cache,M,V,mesh,arc,band,ring,stone,sign,hull,egg,loft,figure}
 }
 function navigator(k,u,material){
   const c=carving(k,u,false,material),{tube,loft,ell,cord}=c
   // The marble navigator folds both arms over the chest. A heavy
   // cloak falls back from his shoulders, one shoe rests forward.
   loft([[0,.013,-.259,.531,.519],[.042,.492,-.293,.511,.437],
     [.107,1.376,-.269,.458,.354],[.104,2.251,-.231,.503,.374],
     [.053,2.771,-.244,.59,.289],[.029,3.053,-.157,.522,.209]],
     19,7,.842)
   for(let d of side){
     const leg=d>.1?.265:-.226
     tube([[.194*d,1.786,.031,.192],[d*.247,1.203,.162+.166*d,.184],
      [.256*d,.94,.092+leg,.133],[d*.211,.717,.126+.21*d,.14],
      [.242*d,.192,.139+.201*d,.088]],.916,9)
     ell(.248*d,.123,.318+.215*d,.124,.104,.236,.694)
     for(let j=0;j<4;j++)tube([[d*(.156+j*.146),.064,-.156,.094],
         [d*(.301+j*.125),1.067,-.127,.108],[d*(.249+j*.095),2.121,-.12,.095],
         [d*(.341+j*.088),2.926,-.061,.068]],.786+.045*j,6)
   }
   loft([[.041,1.438,.035,.456,.287],[0,1.975,.026,.434,.293],
     [.087,2.321,.04,.368,.288],[.036,2.697,.061,.462,.315],
     [.029,2.962,.074,.548,.303],[.037,3.091,.021,.426,.212],
     [.019,3.247,.028,.146,.132]],19,6)
   loft([[.039,2.223,.03,.423,.344],[.033,2.309,.036,.422,.341]],16,0,.67)
   for(let d of side){
     tube([[.379*d,2.932,.092,.166],[.519*d,2.833,.163,.179],
       [.582*d,2.599,.327,.169],[.539*d,2.436,.452,.162],
       [.261*d,2.498-.077*d,.581,.146],[-.237*d,2.647-.068*d,.488,.093]],.947,9)
     ell(-.248*d,2.673-.068*d,.512,.147,.111,.075)
     for(let j=0;j<4;j++)cord([[-.274*d,2.623+.037*j-.068*d,.564],[-.43*d,2.652+.032*j-.077*d,.463]],.021,.93)
     tube([[.072*d,2.702,.357,.042],[.305*d,2.937,.311,.093],[.236*d,3.119,.146,.042]],1)
   }
   carvedHead(c,.03,3.432,.083,1.369,-.349)
   loft([[-.03,3.49,.056,.358,.33],[-.031,3.553,.061,.38,.354],
     [-.081,3.714,-.026,.364,.277],[-.068,3.831,-.064,.241,.224],
     [-.029,3.889,-.033,.036,.034]],13,4,.912)
   c.finish()
 }
 function globeKeeper(k,u,material){
   const c=carving(k,u,false,material),{tube,ell,loft,cord}=c
   // The winged Genius leans over the globe, resting one hand on its
   // top. Rows of tapering feathers step back towards the pedestal.
   loft([[-.24,.02,-.012,.304,.299],[-.237,.721,.027,.224,.211],
      [-.285,1.425,.019,.316,.23],[-.297,1.789,.006,.301,.214],
      [-.166,2.12,.079,.237,.202],[-.052,2.393,.184,.335,.249],
      [.027,2.574,.222,.371,.243],[.113,2.703,.286,.157,.134]],18,5)
   for(let d of side){
     for(let j=0;j<8;j++){
       const a=j/7
       tube([[d*.178,2.019,-.081,.116],[d*(.49+.201*a),2.212+.332*a,-.144,.173],
         [d*(.79+.247*a),2.463+.296*a,-.196,.141],
         [d*(1.01+.367*a),2.611+.568*a,-.276,.067],
         [d*(1.13+.294*a),2.651+.811*a,-.213,.007]],.741+.034*j,7)
       tube([[d*.217,2.132,-.039,.098],[d*.682,2.178+.321*a,-.017,.089],
         [d*(1.068+.099*a),2.354+.551*a,-.091,.028]],.868,6)
     }
     const x=d>0?.389:-.154
     tube([[d*.302,2.518,.198,.124],[d*.418,2.228,.395,.135],
       [d*.398,1.979,.537,.091],[x,1.581,.739,.096],[x,1.388,.651,.059]],.97,8)
     ell(x,1.379,.585,.104,.069,.174)
     for(let i=0;i<4;i++)cord([[x-.075+.039*i,1.389,.644],[x-.076+.038*i,1.329,.816]],.024)
     for(let j=0;j<4;j++)tube([[-.215+d*(.161+.086*j),.037,.071,.059],[-.249+d*.241,.831,.109,.063],
       [-.251+d*(.156+.074*j),1.586,.119,.077],[-.089+d*.253,2.073,.072,.029]],.837+j*.038,6)
   }
   carvedHead(c,.116,2.836,.386,1.115,.387)
   c.finish()
 }
 function shipTrim(k,u,y,order){
   const {rod,box,egg,mesh}=u
   const trim=0x46574d,rail=0x869078,shade=0x293e39
   for(const d of side){
     for(let j=0;j<5;j++){
       const h=y-.259+j*.128
       const w=.221+j*.032
       const z=1.339+j*.096
       rod(d*w,h,.783,d*(w+.034),h+.026,1.189,.019,trim,5)
       rod(d*(w+.034),h+.026,1.189,d*.08,h+.049,z,.019,j===4?rail:trim,5)
     }
     for(let j=0;j<4;j++){
       const z=.849+j*.226,x=(.344-.026*j)*d
       rod(x,y+.398,z,x,y+.578,z,.021,trim,5)
       if(j)rod(x+.026*d,y+.578,z-.226,x,y+.578,z,.024,rail,5)
       egg(x+.051*d,y+.282,z,.043,.044,.048,j%2?trim:shade)
     }
     // Bronze sheathing returns under the prow and meets the cutwater.
     const p=[],q=[],f=[]
     for(let j=0;j<=6;j++){
       const h=j/6
       p.push((.227+.158*h)*d,y-.183+.498*h,1.179,.062*d,y-.174+.531*h,1.451+.367*h)
       q.push(0,h,1,h);const i=j*2
       if(j)f.push(i-2,i,i-1,i-1,i,i+1)
     }
     mesh(p,q,d>0?f:f.reverse(),order%2?patina:trim)
   }
   box(0,y+.447,1.577,.214,.113,.295,trim)
   rod(0,y+.402,1.125,0,y+.812,1.09,.033,rail)
   rod(-.217,y+.724,1.086,.217,y+.724,1.086,.026,trim)
 }
 function monument(k,u){
   const {T,box,group,rod,near,far,stone,sign,hull,egg,loft,figure}=u
   function litSurface(surface,key){
     if(!k.night)return surface
     return u.cache('column-'+key+(near?'-near':''),()=>{
       const material=surface.isMaterial?surface.clone():new T.MeshStandardMaterial({color:surface,roughness:.758})
       return k.night.wash(material,'circle-statue',`
         float h=nxStone.y;
         float keyB=dot(normalize(nxNormal),vec3(.624,-.317,.714));
         float shape=.125+.917*max(.0,keyB)+.476*max(.0,-keyB);
         float base=.45/(1.+.084*abs(h-1.86));
         float shaft=.691/(1.+.195*abs(h-8.61));
         float capital=.85/(1.+.196*abs(h-20.33));
         vec3 light=mix(vec3(1.,.812,.576)*max(base,shaft),vec3(.957,.926,.868)*capital,smoothstep(15.,19.6,h));
         nxLamp=shape*light*diffuseColor.rgb;
       `)
     })
   }
   const granite=litSurface(stone('rose'),'rose'),light=litSurface(stone('cap'),'cap')
   const carved=litSurface(marble,'statues')
   const sculpture=near&&litSurface(u.cache('columnMarble',()=>new T.MeshStandardMaterial({
      vertexColors:true,roughness:.779
   })),'relief')
   if(near)for(let s of side)for(let d of side)k.night?.light(s*3.213,1.524,d*3.213,0xffd59a,.854,'wash')
   const slab=(y,Y,w,d,m)=>box(0,(y+Y)/2,0,w,Y-y,d,m)
   const disc=(y,Y,r,m)=>rod(0,y,0,0,Y,0,r,m,near?40:far?8:18)
   for(let i=0;i<(far?1:4);i++)hull(circle(0,0,4.29-.38*i,8).map(([x,z])=>[x*cos(PI/8)-z*sin(PI/8),z*cos(PI/8)+x*sin(PI/8)]),.088+i*.167,far?.756:.255+i*.167,granite,light)
   hull([[-2.55,-1.66],[-1.66,-2.565],[1.66,-2.565],[2.55,-1.66],[2.55,1.66],[1.66,2.565],[-1.66,2.565],[-2.55,1.66]],.754,1.06,granite,light)
   slab(1.06,2.23,4.58,4.67,granite)
   slab(2.23,2.47,4.88,4.94,light)
   slab(2.47,2.94,4.41,4.5,granite)
   slab(2.94,3.36,3.97,4.16,light)
   slab(3.36,7.52,2.67,2.73,granite)
   slab(7.52,7.91,3,3,light)
   u.step(function monumentBase(){
     if(near){
       for(let y of [1.11,2.26,2.49,2.96,3.38,7.41])slab(y,y+.071,y<1?5.16:y<2.2?4.68:y<2.93?4.93:y<3?4.53:y<4?3.08:2.84,y<1?5.17:y<2.2?4.75:y<2.93?5.01:y<3?4.63:y<4?3.09:2.88,light)
       for(let j=0;j<4;j++)group(0,0,0,j*Q,()=>{
         if(j%2===0){
           // Two distinct bronze panels described in the NRHP nomination.
           // Low-relief impressions of the landing (south) and fleet (north).
           const relief=0x31403a,cast=0x506051
           box(0,1.64,2.349,2.46,.719,.057,relief)
           for(let d of side){
             box(0,1.64+d*.412,2.369,2.671,.109,.079,light)
             box(d*1.28,1.64,2.376,.111,.816,.08,light)
             box(0,1.64+d*.358,2.387,2.49,.026,.043,shade)
             box(d*1.224,1.64,2.382,.023,.692,.035,shade)
             box(0,1.64+d*.338,2.388,2.426,.023,.018,bronze)
           }
           const reliefEgg=(x,y,z,w,h,d,m,r=0)=>egg(x,y,z,w,h,d,m,0,r)
           if(j===0){
             const rand=k.rng(1892)
             for(let n=0;n<16;n++){
               const x=n===0?.035:-1.15+2.25*n/16+.076*rand()
               const H=n===0?.499:n===8?.241:.23+.19*rand()
               const z=2.386+(n===0?.032:rand()*.019)
               const tint=n%3?cast:bronze,y=n?1.384+.054*rand():1.389
               reliefEgg(x,y+H*.88,z,.036,.049,.04,tint)
               reliefEgg(x+.009,y+H*.917,z-.003,.05,.034,.039,bronze)
               reliefEgg(x,y+H*.577,z,.058,H*.284,.049,tint,(rand()-.5)*.391)
               for(let v of side){
                 box(x+.031*v,y+H*.177,z,.032,H*.377,.036,bronze,0,0,.16*v)
                 box(x+.067*v,y+H*.627,z+.018,.031,H*.34,.029,tint,0,0,v*(rand()-.15))
               }
             }
             box(-.449,1.67,2.44,.016,.618,.023,cast,0,0,.104)
             for(let n=0;n<9;n++)box(-.469-n*.041,1.895,2.441+.011*sin(n),.044,.105+n*.006,.021,cast)
             for(let n=0;n<26;n++)reliefEgg(-1.127+n*.089,1.389,2.391,.079,.023+.033*rand(),.031,n%3?bronze:cast,.349*sin(n))
           }else{
             for(let i=-1;i<=1;i++){
               group(i*.738,1.462,2.393,0,()=>{
                 for(let d of [-.2,0,.2]){
                   box(d,.225,0,.014,.462,.042,patina)
                   reliefEgg(d,.256,.036,.091,.103,.037,cast,.164)
                   box(d,.379,.019,.122,.072,.033,patina)
                   box(d,.467,.006,.111,.032,.021,cast)
                 }
                 for(let n=0;n<4;n++)box(0,n*.028,.03,.431+n*.067,.022,.045,patina)
                 for(let d of side)box(d*.112,.258,.067,.009,.412,.013,bronze,0,0,.533*d)
               })
             }
             for(let i=0;i<24;i++)box(i*.096-1.12,1.394+.016*sin(i*3.1),2.387,.105,.024,.026,patina,0,0,.181*cos(i*.774))
           }
         }else{
           const english=j===1
           sign('column-a'+j,0,6.588,1.356,2.227,.556,english?'TO CHRISTOPHER COLUMBUS|THE ITALIANS RESIDENT IN AMERICA':'A CRISTOFORO COLOMBO|GLI ITALIANI RESIDENTI IN AMERICA','#513e32')
           sign('column-b'+j,0,5.696,1.356,1.941,.736,english?'SCOFFED AT BEFORE|DURING THE VOYAGE MENACED|AFTER IT CHAINED':'DERISO PRIMA|MINACCIATO DURANTE IL VIAGGIO|INCATENATO DOPO','#5d4a3b')
           sign('column-c'+j,0,4.81,1.356,2.283,.593,english?'TO THE WORLD HE GAVE A WORLD|•':'AL MONDO DIEDE UN MONDO|•','#584436')
           sign('ins'+j,0,1.65,2.311,3.118,.542,english?'OCTOBER XII   MDCCCXCII|LAND!   LAND!':'XII OTTOBRE   MDCCCXCII|TERRA!   TERRA!','#685041')
         }
         box(0,7.96,1.43,2.94,.126,.11,bronze)
         for(let n=-6;n<=6;n++)egg(n*.224,8.084,1.421,.105,.146,.071,patina)
       })
     }
   })
   u.step(function monumentCourses(){
     if(near){
       // Recesses, tooled nosings and expansion joints break the long
       // highlights along the monument's squared and octagonal courses.
       for(let face=0;face<8;face++){
         group(0,0,0,face*PI/4,()=>{
           for(let i=0;i<4;i++){
             const r=(4.29-.38*i)*cos(PI/8),w=2*(4.29-.38*i)*sin(PI/8)
             const y=.255+i*.167
             box(0,y-.038,r+.004,w,.012,.009,shade)
             box(0,y-.014,r+.006,w,.025,.021,light)
             for(let x of [-.276,0,.276]){
               box(x*w,y-.089,r+.003,.009,.138,.008,0x72615a)
               box(x*w,y+.0018,r-.154,.01,.0036,.306,0x846f65)
             }
           }
         })
       }
       for(let j=0;j<4;j++)group(0,0,0,j*Q,()=>{
         const d=j%2?2.29:2.335,w=j%2?4.665:4.575
         box(0,1.139,d+.022,w+.053,.025,.055,shade)
         box(0,2.188,d+.021,w+.054,.042,.083,shade)
         for(let v of side){
            const x=v*(w*.5-.198)
            box(x,1.658,d+.024,.394,.98,.093,light)
            box(x,1.648,d+.067,.256,.849,.066,granite)
            box(x,2.115,d+.077,.444,.098,.168,light)
            box(x,1.203,d+.072,.432,.102,.166,light)
         }
         for(let [y,w,z,b] of [[.986,3.36,2.57,.034],[1.045,3.56,2.438,.03],[2.267,5.023,2.49,.028],[2.433,5.051,2.51,.012],[2.612,4.628,2.263,.045],[2.852,4.532,2.27,.029],[3.621,2.761,1.372,.024],[7.291,2.763,1.373,.022]]){
           box(0,y,z,w,b,.061,0x957e72)
         }
       })
     }
   })
   u.step(function column(){
     disc(7.91,8.27,1.253,bronze)
     disc(8.27,8.62,1.085,light)
     loft([[8.62,.869],[17.82,.659]],granite,0,near?48:far?10:20)
     disc(17.82,18.09,.86,bronze);disc(18.09,18.36,1.016,patina)
     disc(18.36,18.61,1.092,bronze);disc(18.61,18.934,1.179,light)
     disc(18.934,19.28,.872,carved)
     if(near)group(0,19.28,0,0,()=>navigator(k,u,sculpture))
     else figure(0,19.28,0,3.888,carved,'sailor')
   })
   if(far)return
   u.step(function globe(){
     if(near)group(0,3.36,1.739,0,()=>globeKeeper(k,u,sculpture))
     else figure(0,3.36,1.739,3.15,carved,'angel')
     if(near)k.add(new T.SphereGeometry(.683,32,22),carved,new T.Matrix4().makeTranslation(.291,4.112,2.174))
     else egg(.291,4.112,2.174,.683,.683,.683,carved)
     box(.269,3.222,2.052,1.078,.337,.892,light)
     egg(.291,3.471,2.17,.404,.163,.414,carved)
     if(near){
       for(let i=-2;i<=2;i++){
         let equator=new T.TorusGeometry(Math.sqrt(.683**2-(i*.191)**2),.011,4,32)
         k.add(equator,0xb2a897,new T.Matrix4().makeRotationX(Q).setPosition(.291,4.112+i*.191,2.174))
       }
       for(let j=0;j<5;j++){
         const meridian=new T.TorusGeometry(.683,.011,4,32)
         k.add(meridian,0xb2a897,new T.Matrix4().makeRotationY(j*PI/5).setPosition(.291,4.112,2.174))
       }
     }
   })
   u.step(function bronzes(){
     for(let d of side){
       egg(.09*d,5.104,-1.684,.28,.66,.353,bronze)
       egg(.342*d,5.73,-1.756,.153,.25,.245,patina)
       if(near)for(let j=0;j<9;j++){
         const l=.58+.031*j
         egg(d*(.487+j*.074),5.41+j*.044,-1.525,.121,l*.91,.124,j%2?patina:bronze,0,-d*(.781+.034*j))
       }
       group(0,0,0,Q*d,()=>{
         for(let i=0;i<3;i++){
           let y=10.53+2.69*i
           loft([[y-.51,.116,.17,0,.774],[y-.28,.318,.422,0,.954],[y+.18,.411,.549,0,1.113],[y+.38,.362,.596,0,1.165],[y+.44,.37,.604,0,1.184],[y+.447,0,0,0,1.184]],patina)
           rod(0,y-.111,1.472,0,y+.82,1.857,.068,bronze)
           if(near)shipTrim(k,u,y,i)
           if(near)for(let s of side){
             for(let j=0;j<4;j++)egg(.364*s,y+.206,.869+j*.179,.041,.077,.073,bronze)
             rod(.339*s,y+.387,.812,.311*s,y+.398,1.523,.045,bronze)
           }
         }
       })
       if(near)group(0,0,0,d>0?PI:0,()=>{
         rod(0,12.88,.79,0,15.82,.79,.052,bronze)
         rod(-.48,15.05,.77,.48,15.05,.77,.058,bronze)
         for(let s of side)rod(0,12.88,.79,.598*s,13.423,.7,.067,bronze)
       })
     }
     if(near){
       for(let i=0;i<32;i++)egg(.991*cos(i*tau/32),18.244,.991*sin(i*tau/32),.093,.129,.093,patina)
       for(let y of [8.7,17.616])disc(y,y+.101,y<10?.897:.737,bronze)
       sign('name',0,9.386,.917,1.11,.391,'CRISTOFORO|COLOMBO','#39372e')
     }
   })
 }
 // WET / Claire Kahn Tuttle, WaterShapes, April 2006. 33 staggered jets
 // per basin. The 38 mm core sheds spray down the arc as the flow breaks.
 // One batched strip and droplet shader, driven by the city clock only.
 function cascades(k,b,u,L,U){
   const {T,cache,near}=u
   const spray=cache('jets',()=>{
      const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
      m.forceSinglePass=true
      m.userData.noShadow=true
      m.name='Columbus Circle · terrace jets'
      m.customProgramCacheKey=()=>'cascade-columbus'
      m.onBeforeCompile=sh=>{
        sh.uniforms.flowTime=k.time
        sh.uniforms.rotateSite={value:new T.Vector2(cos(b.ry),sin(b.ry))}
        sh.vertexShader='uniform float flowTime; uniform vec2 rotateSite; varying vec4 jetUV;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
           vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
           float t=flowTime;
           if(color.z>8.){
             float f=fract(color.r+t*(.982+color.g*1.36));
             float radius=(.024+.097*color.r)*(1.-.59*f);
             float h=f*(1.-f)*4.*(.1+.422*color.g);
             float shift=6.283*color.r+7.42*color.g;
             transformed+=vec3(cos(shift),0.,sin(shift))*f*(.18+.43*color.r);
             transformed.y+=h;
             transformed+=(right*uv.x+up*(uv.y*1.45))*radius;
             jetUV=vec4(uv,11.,f);
           }else{
             float q=uv.x,a=color.x,H=color.y,dr=color.z;
             vec2 v=mat2(rotateSite.x,-rotateSite.y,rotateSite.y,rotateSite.x)*vec2(cos(a),sin(a));
             float pressure=.97+.147*sin(1.082*t+4.*a)+.069*cos(a*11.-.953*t);
             float arch=q*(1.-q)*4.;
             float speed=dr< -4.? .829:1.107;
             float streak=q-t*speed;
             float roughness=q*(.49+.51*q);
             float lag=streak*25.77+a*48.;
             float shimmer=sin(lag)+.46*sin(2.37*lag)+.25*sin(3.173*lag);
             vec3 axis=vec3(v.x*dr,4.*H*pressure*(1.-2.*q),v.y*dr);
             vec3 perp=cross(cameraPosition-position,axis);
             transformed.y+=(pressure-1.)*H*arch+shimmer*.039*roughness;
             transformed.xz+=vec2(v.y,-v.x)*sin(lag*.91)*(.065*roughness);
             float w=(.036+.11*roughness+.043*arch)*(1.+.193*shimmer);
             float dist=length(cameraPosition-position);
             transformed+=perp/max(.001,length(perp))*uv.y*max(w,min(.112,dist*.004));
             jetUV=vec4(q,uv.y,a,streak);
           }
        `)
        sh.fragmentShader='varying vec4 jetUV;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
          float a=jetUV.z,t=jetUV.x,v=jetUV.y,flow=jetUV.w;
          if(a>8.){
             float d=dot(jetUV.xy,jetUV.xy);
             float w=1.-smoothstep(.0,.97,d);
             float spec=1.-smoothstep(.0,.125,d);
             diffuseColor=vec4(.931,.966,1.,(.341*w+.462*spec)*(1.-flow));
          }else{
             float q=flow*46.9+a*161.;
             float pulse=sin(q+v*1.6)+.59*sin(2.51*q+v*4.3);
             float droplets=sin(q*.74-v*19.1)*sin(q*3.61+v*32.1);
             float ripple=sin(q*1.41+v*9.41)+.6*cos(q*2.93-v*11.4);
             float x=abs(v+.09*pulse+.19*ripple*t);
             float taper=.62-.41*t;
             float stream=1.-smoothstep(taper*.26,taper,x);
             float beads=smoothstep(.01,.83,droplets+.51*ripple);
             float rim=(1.-smoothstep(.071,1.,x))*beads;
             float broken=smoothstep(-.43,.47,pulse+2.31-2.54*t);
             float glint=smoothstep(.052,.95,ripple+.51*pulse);
             vec3 body=mix(vec3(.37,.469,.522),vec3(1.84,1.96,2.15),.58*glint+.42*beads);
             float opacity=(.761*stream+.139*(1.-x)+.51*rim)*(.23+.77*broken);
             diffuseColor=vec4(body,clamp(opacity,.0,.95));
          }
        `)
      }
      return m
   })
   const rng=k.rng(9437),p=[],uv=[],attrs=[],idx=[]
   const n=near?33:17,N=near?(k.eco?17:27):9
   for(let i=0;i<n;i++){
     const c=L+(U-L)*(i+1)/(n+1),C=cos(c),S=sin(c),outer=i%2
     const r=outer?24.19:22.14,h=outer?.758:.524
     const reach=(outer?19.58:19.26)+.128*sin(c*21.)
     const arch=(outer?1.765:1.064)+.178*cos(i*.348)+rng()*.152
     const x=reach*C,z=reach*S
     for(let j=0;j<=N;j++){
        const t=j/N,d=r+t*(reach-r),y=h+(.277-h)*t+4*t*(1-t)*arch
        const id=p.length/3
        for(let v of side){p.push(C*d,y,S*d);uv.push(t,v);attrs.push(c,arch,reach-r)}
        if(j)idx.push(id-2,id-1,id,id,id-1,id+1)
     }
     const count=near?(k.eco?9:17):0
     for(let j=0;j<count;j++){
       const id=p.length/3,spin=rng()*tau,span=.272*rng(),phase=rng(),rise=rng()
       for(let u of side)for(let v of side){
          p.push(x+span*cos(spin),.273,z+span*sin(spin));uv.push(u,v);attrs.push(phase,rise,10)
       }
       idx.push(id,id+1,id+3,id,id+3,id+2)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(attrs,3))
   g.setIndex(idx)
   k.add(g,spray)
   g.dispose()
 }
 // OLIN's bench is broad enough to sit back-to-back. Each curved run
 // has timber battens across its width, rounded ends and discrete feet.
 function bench(k,u,start,end){
   const {T,near,cache,box,group,arc,band}=u
   const r=12.8475,w=.4415
   if(!near){
     band(start,end,r-w,r+w,.433,.542,0x957451)
     for(let t=start+.038;t<end-.014;t+=.127)
       group(r*cos(t),0,r*sin(t),Q-t,()=>box(0,.26,0,.123,.36,.49,iron))
     return
   }
   const wood=cache('teak',()=>{
      const rng=k.rng(520)
      const map=k.tex(512,256,c=>{
        c.fillStyle='#a8805e';c.fillRect(0,0,512,256)
        for(let i=0;i<1950;i++){
          c.fillStyle=rng()<.5?'#5d3d2d29':'#d9bca034'
          c.fillRect(rng()*512,rng()*256,rng()*1.78+.5,rng()*89+6)
        }
        for(let i=0;i<14;i++){
          c.beginPath()
          c.fillStyle='#55372261'
          c.ellipse(rng()*512,rng()*256,rng()*1.78+.5,rng()*8,0,0,tau)
          c.fill()
        }
      })
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
      map.repeat.set(.902,.963)
      return new T.MeshStandardMaterial({map,roughness:.596,bumpMap:map,bumpScale:.011})
   })
   const under=0x353127,foot=0x575854,cap=0x805b45
   const a=start+.033,b=end-.033
   const n=Math.ceil((b-a)*r/.092),dt=(b-a)/n
   const grain=cache('batten',()=>{
      const g=new T.BoxGeometry(1,1,1)
      return g
   })
   const M=new T.Matrix4(),scale=new T.Vector3(),uv=grain.attributes.uv
   for(let i=0;i<n;i++){
     let t=a+(i+.5)*dt,x=cos(t),z=sin(t)
     const w=dt*r-.006
     // Offset the UV island of every batten, without separate materials.
     for(let j=0;j<24;j++)uv.setXY(j,.09971*i+(j&1)*w,.313*i+(j&2)*.438)
     M.makeRotationY(Q-t).scale(scale.set(w,.074,.864)).setPosition(r*x,.505,r*z)
     k.add(grain,wood,M)
   }
   for(let t of [a,b]){
     const start=t===a?PI-t:-t
     group(r*cos(t),0,r*sin(t),start,()=>{
       band(0,PI,.001,.439,.457,.54,wood,16)
       band(0,PI,.002,.316,.418,.458,under,12)
       arc(0,PI,.441,.511,.416,.541,cap,16)
       for(let z of [.078,.176,.273,.359]){
         let x=Math.sqrt(.427*.427-z*z)
         box(0,.541,z,2*x,.003,.005,under)
       }
     })
   }
   band(a,b,r-.386,r+.386,.435,.467,under)
   band(a,b,r-.221,r+.221,.386,.438,foot)
   for(let d of side){
      const z=r+.427*d
      arc(a,b,z,.536,z+.018*d,.512,cap)
      arc(a,b,z+.018*d,.512,z+.011*d,.478,cap)
   }
   const count=Math.round((b-a)*r/1.68)
   for(let i=0;i<=count;i++){
      const t=a+.004+(b-a-.008)*i/count
      group(r*cos(t),0,r*sin(t),Q-t,()=>{
        box(0,.107,0,.158,.047,.396,foot)
        box(0,.273,0,.119,.311,.288,iron)
        box(0,.401,0,.139,.059,.547,foot)
        for(let d of side){
          box(.0,.259,d*.193,.106,.297,.056,foot,0,.37*d)
          box(0,.126,d*.124,.179,.022,.092,rail)
        }
      })
   }
   arc(a,b,r-.31,.0899,r+.307,.0899,0x625d54)
   for(let v of [r-.364,r+.364])arc(a,b,v,.09,v+.043,.09,0x716b61)
 }
 function poolEdge(u,lo,hi,edge,light,water){
   const {mesh,near}=u
   const n=near?84:29
   const rows=[],idx=[]
   for(let j=0;j<=n;j++){
     const t=lo+(hi-lo)*j/n,inner=bankRadius(t,lo,hi)
     rows.push([cos(t),sin(t),inner])
     if(j)idx.push(j*2-2,j*2,j*2-1,j*2-1,j*2,j*2+1)
   }
   function strip(x,y,X,Y,m,end){
      const p=[],uv=[]
      for(let j=0;j<=n;j++){
        const [c,s,r]=rows[j],u=r+x,v=end||r+X
        p.push(u*c,y,u*s,v*c,Y,v*s)
        if(m===water)uv.push(u*c,u*s,v*c,v*s)
        else uv.push(j/n*(hi-lo)*16,0,j/n*(hi-lo)*16,hypot(Y-y,v-u))
      }
      mesh(p,uv,idx,m)
   }
   strip(0,.087,0,.192,edge)
   strip(0,.192,.023,.207,light)
   strip(.023,.207,.366,.207,light)
   strip(.366,.207,.384,.187,light)
   strip(.384,.187,.384,.107,edge)
   strip(.386,.12,.41,.12,iron)
   strip(.404,.116,.438,.121,water,18.576)
   strip(.433,.129,.465,.13,0x262a29)
   if(!near)return
   for(let j=2;j<n-2;j+=4){
     const p=[]
     for(let t of [lo+(hi-lo)*j/n,lo+(hi-lo)*j/n+.00056]){
       const r=bankRadius(t,lo,hi)
       for(let q of [r+.021,r+.365])p.push(q*cos(t),.2087,q*sin(t))
     }
     mesh(p,[0,0,0,1,1,0,1,1],[0,2,1,1,2,3],shade)
   }
 }
 function walkMaterial(k,T,tex){
   const m=new T.MeshStandardMaterial({map:tex,color:0xd8d5d1,roughness:.718,bumpMap:tex,bumpScale:.011})
   m.customProgramCacheKey=()=> 'circle · apron stone 1'
   m.onBeforeCompile=s=>{
     s.uniforms.apronAxis={value:new T.Vector2(...CityGeo.project(site.lon,site.lat))}
     s.vertexShader='uniform vec2 apronAxis;varying vec2 apr;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 q=(modelMatrix*vec4(position,1.)).xz-apronAxis;
        apr=mat2(.998032,.062705,-.062705,.998032)*q;
     `)
     s.fragmentShader='varying vec2 apr;\n'+s.fragmentShader
       .replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         float radius=length(apr);
         float a=atan(apr.y,apr.x);if(a<0.)a+=6.2831853;
         vec2 ends=a<1.92?vec2(.266,1.654):a<3.89?vec2(2.186,3.624):vec2(4.156,6.017185);
         float tip=min(a-ends.x,ends.y-a);
         float returnCurve=1.-clamp(tip/.165,0.,1.);
         float edge=14.55+3.48*returnCurve*returnCurve*returnCurve;
         vec2 bank=vec2(min(tip*radius,0.),radius-clamp(radius,edge,25.42));
         float wetness=clamp(1.-length(bank)*.951,0.,1.);
         float wet=wetness*(.547+.136*sin(apr.y*14.82-apr.x*4.55)+.218*sin(apr.x*28.15+apr.y*11.721));
         float lap=abs(radius-12.82);
         float below=(1.-smoothstep(.05,1.23,lap))*smoothstep(.155,.286,tip);
         float h=sin(apr.x*2.29+apr.y*1.761)+.814*sin(apr.x*3.237-apr.y*.61);
         diffuseColor.rgb*=1.-.51*wet-.342*below+.027*h;
         roughnessFactor=max(.236,roughnessFactor-.531*wet);
       `)
   }
   return m
 }
 function hardscape(k,u){
   const {T,cache,near,far,ring,arc,stone}=u
   const edge=stone('blue'),light=stone('limestone')
   if(!near)ring(.001,32.8,.088,0x928e85)
   arc(0,tau,32.8,.088,32.8,-.13,edge)
   if(far)return
   if(near){
     let paving=u.state.circlePavers
     if(!paving){
       let seed=9813
       function rnd(){return (seed=1664525*seed+1013904223>>>0)/4294967296}
       const map=window.document.createElement('canvas')
       map.width=map.height=512
       const c=map.getContext('2d',{willReadFrequently:true})
       c.fillStyle='#504d4b';c.fillRect(0,0,512,512)
       for(let i=0;i<8;i++)for(let j=-1;j<5;j++){
          const x=j*102.4+(i%2)*51.2,y=i*64,l=137+rnd()*31|0
          c.fillStyle='rgb('+l+','+(l-1)+','+(l-3)+')';c.fillRect(x+.91,y+.84,101.48,63.06)
          c.fillStyle='#dfd6c58f';c.fillRect(x+1.09,y+1.1,100.81,.62)
          c.fillStyle='#dddcd538';c.fillRect(x+1.05,y+1.1,.64,62.1)
          for(let n=0;n<29;n++){
             c.fillStyle='#30292110';c.fillRect(x+2+rnd()*98,y+1+rnd()*60,1+rnd()*1.2,.3+rnd()*3.1)
          }
       }
       for(let i=0;i<810;i++){
         const x=rnd()*512,y=rnd()*512
         c.fillStyle=i%2?'#59483a0a':'#f9fbff0b'
         c.beginPath();c.ellipse(x,y,1+rnd()*12,1+rnd()*21,rnd()*PI,0,tau);c.fill()
       }
       // Inlaid grit, dark spots and short scuffs collect in the pores
       // of the light pavers. Offset row seams in the circular courses.
       for(let j=0;j<196;j++){
          const x=rnd()*512,y=rnd()*512,s=.54+rnd()*1.64
          c.fillStyle=j%3?'#28241f34':'#3a393138'
          c.beginPath();c.ellipse(x,y,s*.7,s*1.13,rnd()*PI,0,tau);c.fill()
          c.fillStyle='#f6e6cd55';c.fillRect(x,y+s*.68,.86,.68)
       }
       for(let j=0;j<32;j++){
          const x=rnd()*512,y=rnd()*512
          c.save();c.translate(x,y);c.rotate(rnd()*PI*2)
          for(let f=0;f<5;f++){
            c.fillStyle='#443d3216'
            c.fillRect(rnd()*3.2,rnd()*3.8,.3+rnd(),.9+7*rnd())
          }
          c.restore()
       }
       // One continuous random sequence. Yield between passes over
       // the ImageData, then publish only the complete surface.
       const img=c.getImageData(0,0,512,512),d=img.data
       for(let start=0;start<512;start+=32)u.step(function paverGrain(){
         for(let i=start*2048;i<(start+32)*2048;i+=4){
           const a=(rnd()+rnd()-1)*42-(rnd()<.11?rnd()*42:0)
           d[i]+=a;d[i+1]+=a;d[i+2]+=a
         }
       })
       u.step(function paverFinish(){
         c.putImageData(img,0,0)
         const tex=new T.CanvasTexture(map)
         tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
         tex.colorSpace=T.SRGBColorSpace
         paving=u.state.circlePavers=walkMaterial(k,T,tex)
       })
     }
     u.step(function courses(){
       // Blocks follow complete courses, so the seams close at the east walk.
       for(let i=4;i<48;i+=2){
         const r=i*32.8/48,R=(i+2)*32.8/48,N=Math.round((r+R)*PI/5.27)
         let p=[],uv=[],idx=[]
         for(let j=0;j<=144;j++){
            const c=cos(tau*j/144),s=sin(tau*j/144),id=2*j
            p.push(r*c,.088,r*s,R*c,.088,R*s)
            uv.push(j*N/144,i/8,j*N/144,(i+2)/8)
            if(j)idx.push(id-2,id,id-1,id-1,id,id+1)
         }
         u.mesh(p,uv,idx,paving)
       }
     })
     u.step(function coping(){
       for(let [r,w] of [[5.12,.116],[5.32,.033],[11.69,.065],[11.79,.031],[13.88,.05],[31.61,.104],[32.4,.186]]){
          ring(r-.012,r+w+.012,.092,0x645e56)
          ring(r,r+w,.095,light)
       }
       // Recessed slots on either side of the seating, and shallow drain
       // joints at the portal. Layer their shadows into the stone reveals.
       for(let j=0;j<3;j++){
         const A=portals[j]+.496,B=portals[j+1]-.496
         arc(A,B,12.12,.092,12.305,.092,0x363633)
         for(let t=0;t<8;t++)arc(A,B,12.121+t*.023,.095,12.134+t*.023,.095,0x706e68)
         const n=Math.round((B-A)*10)
         for(let i=0;i<=n;i++){
           const a=A+(B-A)*i/n
           arc(a-.001,a+.001,12.115,.099,12.31,.099,0x857f74,1)
         }
       }
     })
   }
 }
 function islandLamp(k,u,x,z,t){
   const {rod,loft,egg,group,box}=u
   const rim=0x797773,post=0x2e3433,lens=0xece5d4,lip=0x484d48
   group(x,0,z,-t,()=>{
     loft([[.09,.161],[.149,.156],[.161,.128],[.445,.111],[.473,.089],
        [.503,.067],[2.84,.054],[4.14,.048],[4.246,.058]],post,0,12)
     rod(0,.092,0,0,.152,0,.178,lip,12)
     rod(0,.432,0,0,.468,0,.117,rim,12)
     for(let j of side)for(let e of side)
        rod(j*.107,.139,e*.097,j*.107,.166,e*.097,.014,rim,5)
     // An access hatch, brushed collar and individual cut-off baffles.
     box(-.113,.289,0,.024,.196,.099,lip)
     box(-.126,.337,0,.009,.011,.023,rim)
     rod(0,3.813,0,0,3.903,0,.064,lip)
     rod(0,4.062,0,0,4.182,0,.068,rim)
     rod(0,4.174,0,0,4.293,0,.205,lens,14)
     for(let i=0;i<4;i++)rod(0,4.181+.03*i,0,0,4.19+.03*i,0,.215,lip,16)
     loft([[4.282,.253],[4.325,.253],[4.431,.179],[4.462,.066],[4.474,.002]],post,0,16)
     k.night?.light(0,4.145,0,0xffe3b8,.638,'globe')
   })
 }
 function fountain(k,u,site){
   const {T,cache,near,far,mesh,arc,band,ring,box,rod,egg,group,stone,rng}=u
   const edge=stone('blue'),ivory=stone('cap')
   const plaza=far?null:window.PlazaWater(k,site,'columbus')
   u.step(function paving(){hardscape(k,u)})
   if(far)return
   // OLIN's concentric bands of planting, compressed to the surveyed
   // strip outside the seat wall. DDC's buckeyes are the upper layer.
   // https://www.nyc.gov/assets/ddc/downloads/publications/about-ddc/agency-book-2012.pdf
   const planted=k.world?.motion?.t?.planted,grove=[]
   const flowers=near&&window.CityBotanical(k,{name:'Columbus borders',seed:413}),treeRng=k.rng(8803)
   // A folded inner whorl at each buckeye fork. The blade silhouettes
   // and branches beyond it still belong to the street-tree renderer.
   function leafWhorls(){
     const leaf=cache('buckeye',()=>new T.MeshLambertMaterial({
       side:T.DoubleSide,alphaTest:.374,emissive:0x0c1606,map:k.tex(192,192,c=>{
         const r=k.rng(252)
         for(let j=0;j<129;j++){
           const a=2.39996*j,d=(66+14*r())*Math.sqrt(r())
           const x=96+d*cos(a),y=96+d*sin(a),g=68+r()*68+d*.231
           for(let i=0;i<6;i++){
             const t=a+i*.87,l=4+3*r(),v=Math.floor(g*(.84+r()*.33))
             c.fillStyle='rgb('+Math.round(v*.7)+','+v+','+Math.round(v*.39)+')'
             c.beginPath();c.ellipse(x+l*cos(t),y+l*sin(t),l,2.2+r()*1.26,t,0,tau);c.fill()
           }
         }
       })
     }))
     const {limbs}=window.CityCrownLayout(T,1,k.eco)
     const pos=[],uv=[],idx=[]
     for(const [path] of limbs){
       if(path.length<(k.eco?3:5))continue
       for(const p of [path[Math.floor(path.length/2)],path[path.length-1]]){
         const a=Math.atan2(p.z,p.x),d=1.49-.071*(p.y-5)
         for(const tilt of [-.37,1.03]){
           const base=pos.length/3
           for(const [u,v] of [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){
             const X=d*(u*cos(a)-v*sin(a)*sin(tilt)),Z=d*(u*sin(a)+v*cos(a)*sin(tilt))
             pos.push(p.x+X,p.y+v*d*cos(tilt)+(u?0:.357),p.z+Z)
             uv.push((u+1)*.5,(v+1)*.5)
           }
           for(let j=0;j<4;j++)idx.push(base,base+j+1,base+1+(j+1)%4)
         }
       }
     }
     const g=new T.BufferGeometry(),matrix=new T.Matrix4(),s=new T.Vector3()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
     for(const [x,y,z,h,r,,,yaw] of grove)
       k.add(g,leaf,matrix.makeRotationY(yaw).scale(s.set(r/4.11,h/9.02,r/4.11)).setPosition(x,y,z))
   }
   function planting(a,b){
     const count=6
     for(let i=0;i<count;i++){
       const t=a+.248+(b-a-.496)*(i+.5)/count
       const r=28.72+.235*sin(53.71*t)
       const x=r*cos(t),z=r*sin(t),cluster=.5+.5*sin(2.17*t-.3)
       grove.push([x,.454,z,9.86+1.842*cluster+2.19*treeRng(),4.87+.651*cluster+treeRng()*.721,
          .351+treeRng()*.081,68,treeRng()*tau])
     }
     if(!flowers)return
     // Lower groundcover inside, airy seedheads in the gravel,
     // and drifts of red, rose and silver along the traffic edge.
     const tones=[0xc33c38,0xd95648,0xf5e9d8,0xb64a4c,0xe6ad9a,0xf1e5c8]
     for(let row=0;row<4;row++){
       const r=[27.97,28.71,29.54,30.246][row]
       const n=Math.ceil(r*(b-a-.416)/[.766,.893,.746,.469][row])
       for(let i=0;i<n;i++){
         const t=a+.205+(b-a-.41)*(i+.5+.173*(rng()-.5))/n
         if(row===1&&abs((t-a-.248)*count/(b-a-.496)%1-.5)<.083)continue
         const d=r+.077*sin(i*.57)+.05*(rng()-.5)
         const x=d*cos(t),z=d*sin(t),f=.5+.5*sin(4*t+i*.247)
         // Only resolve individual blades at the rim of these deep
         // beds. The interior stalks are hidden behind the cascade.
         const detail={phase:-8+2.76*rng()}
         if(row===0)flowers.add('laurel',x,.454,z,1.025+.066*rng(),.807+.181*f+.082*rng(),0,detail)
         if(row===1)flowers.add('laurel',x,.454,z,1.178,.91+.264*f,0,detail)
         if(row===2)flowers.add('grass',x,.454,z,.951,.54+.489*f+.11*rng(),0xc5c77d,detail)
         if(row===3)flowers.add('annual',x,.454,z,.574,.381+.16*rng(),tones[Math.floor(i/13)%6],detail)
       }
     }
   }
   for(let j=0;j<3;j++){
     const a=portals[j],b=portals[j+1],L=a+.266,U=b-.266
     u.step(function seating(){bench(k,u,a+.494,b-.494)})
     u.step(function basin(){
       poolEdge(u,L,U,edge,ivory,plaza.water)
       for(let t=0;t<3;t++){
         const r=18.53+2.31*t,y=.254+.234*t
         band(L,U,r,r+2.31,.086,y,edge)
         arc(L,U,r,y+.014,r+2.31,y+.014,plaza.water)
         arc(L,U,r-.022,t?y-.222:.118,r-.014,y+.015,plaza.water)
       }
       band(L,U,25.46,26.24,.08,.911,edge)
       band(a+.2,b-.2,26.22,27.42,.08,1.056,ivory)
       band(a+.178,b-.178,27.42,30.62,.08,.454,stone('gardenSoil'))
       band(a+.178,b-.178,30.59,30.85,.08,.563,edge)
       for(const t of [a+.178,b-.178]){
         // Return the coping at the pedestrian entrances.
         box(29.012*cos(t),.321,29.012*sin(t),3.17,.485,.165,edge,-t)
       }
     })
     u.step(function borders(){planting(a,b)})
     u.step(function mist(){cascades(k,site,u,L,U)})
     if(!near)continue
     u.step(function nozzles(){
       for(let t of [L,U]){
         group(0,0,0,Q-t,()=>{
           for(let i=0;i<3;i++)box(0,.197+i*.112,19.685+2.31*i,.29,.261+i*.224,2.31,edge)
         })
       }
       for(let t of [18.413,20.765,23.076])arc(L,U,t,.119+(t-18.413)*.101,t+.091,.119+(t-18.413)*.101,iron)
       for(let i=0;i<33;i++){
         const t=L+(U-L)*(i+1)/34
         const r=i%2?24.19:22.14,h=i%2?.758:.524,C=cos(t),S=sin(t)
         rod(C*r,h-.034,S*r,C*r,h,S*r,.094,0x423e38,8)
         rod(C*r,h,S*r,C*(r-.039),h+.048,S*(r-.039),.04,0x887651,7)
       }
       for(let t of [a+.227,b-.227]){
         const x=16.83*cos(t),z=16.83*sin(t)
         islandLamp(k,u,x,z,t)
       }
     })
   }
   if(planted)u.step(function buckeyes(){planted(grove,{name:'Columbus Circle'})},leafWhorls)
   if(flowers)u.step(function flowerBeds(){flowers.flush()})
 }
 // Pier carving and gilded group. Work directly in the monument frame:
 // +z faces the Circle, with each figure shaded against its own relief.
 function carving(k,u,gold=false,stone=null){
   const {T}=u
   const p=[],q=[],f=[]
   const add=(x,y,z,a)=>{p.push(x,y,z);q.push(a)}
   function loft(rows,n=10,waves=0,pigment=1,mode=0,turn=0){
     const C=cos(turn),S=sin(turn)
     for(let i=0;i<rows.length;i++){
       const [x,y,z,w,d=w]=rows[i]
       for(let j=0;j<n;j++){
         const a=tau*j/n,rad=cos(a),v=sin(a)
         const flute=waves?sin(a*waves+.91*y+.43*x)+.44*sin(a*(waves+1)+2.47*z):0
         const ridge=1+flute*.107
         // The projecting nose rises from a recessed orbital band.
         const shape=mode&&v>0?1+.102*cos(rad*6.7):1
         const X=w*ridge*rad,Z=d*v*ridge*shape
         add(x+C*X+S*Z,y,z+C*Z-S*X,pigment*(1+flute*.182))
         if(i)join(n,j)
       }
     }
   }
   function join(n,j){
     const b=q.length-1,c=j===n-1?b+1-n:b+1
     f.push(b-n,b,c,c,c-n,b-n)
   }
   function ell(x,y,z,w,h,d,shade=1,n=8,lean=0){
     const rows=[]
     for(let j=0;j<=5;j++){
       const a=PI*(j*.198-.495),v=sin(a),r=cos(a)
       rows.push([x,y+h*v,z+lean*v,w*r,d*r])
     }
     loft(rows,n,0,shade)
   }
   // Ring sections normal to the centreline give a continuous skin
   // across shoulders, bent knees, the three horse necks and the reins.
   const U=new T.Vector3(),V=new T.Vector3(),D=new T.Vector3()
   const front=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0)
   function tube(rows,tone=1,n=7){
     for(let i=0;i<rows.length;i++){
       const [x,y,z,r,d=r]=rows[i],a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)]
       D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
       if(!i||abs(U.dot(D))>.975)U.crossVectors(D,abs(D.z)<.87?front:up).normalize()
       V.crossVectors(U,D).normalize()
       U.crossVectors(D,V).normalize()
       for(let j=0;j<n;j++){
         const A=tau*j/n,c=cos(A)*r,s=sin(A)*d
         add(x+c*U.x+s*V.x,y+c*U.y+s*V.y,z+c*U.z+s*V.z,tone)
         if(i)join(n,j)
       }
     }
   }
   function cord(pts,r,t=.85,n=5){tube(pts.map(row=>[...row,r]),t,n)}
   // A tapered relief with a raised fold. Reuse the sculpture’s existing
   // colour and AO batch for feathers, the acanthus and cloth seams.
   function flare(rows,tone=1,facing=front){
     const N=Array.isArray(facing)?frontDir.set(...facing).normalize():facing
     for(let j=0;j<rows.length;j++){
       const [x,y,z,r,h=r*.547]=rows[j],a=rows[max(0,j-1)],b=rows[min(j+1,rows.length-1)]
       D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
       U.crossVectors(D,N).normalize()
       const base=q.length
       add(x-r*U.x,y-r*U.y,z-r*U.z,tone*.837)
       add(x+h*N.x,y+h*N.y,z+h*N.z,tone*1.074)
       add(x+r*U.x,y+r*U.y,z+r*U.z,tone*.921)
       if(j)for(let i=0;i<2;i++){
          const u=base+i
          f.push(u-3,u-2,u,u,u-2,u+1)
       }
     }
   }
   const frontDir=new T.Vector3()
   // Build folded cloth as one ruled surface. The ribs run from
   // shoulder or knee to a continuous rolled hem instead of standing
   // proud as separate rods. Rows go from the upper attachment down.
   function folds(rows,n,harmonics,tone,mirror=false){
     for(let j=0;j<rows.length;j++){
       const [x,y,z,X,Y,Z,rise,sag,roll,phase=0]=rows[j]
       for(let i=0;i<=n;i++){
         const u=i/n,arch=sin(u*PI),a=harmonics*tau*u+.23*j+phase
         const ridge=sin(a)+.31*sin(a*2.177)
         const q=arch*rise+roll*ridge
         add(x+(X-x)*u,y+(Y-y)*u-sag*arch-.24*roll*ridge,
            z+(Z-z)*u+q,tone*(.947+ridge*.159+.053*arch))
         if(i&&j){
           const d=p.length/3-1,b=d-n-1
           if(mirror)f.push(b-1,b,d-1,b,d,d-1)
           else f.push(b-1,d-1,b,b,d-1,d)
         }
       }
     }
   }
   function finish(){
     const g=new T.BufferGeometry(),values=new Float32Array(p.length)
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f)
     g.computeVertexNormals()
     const normal=g.attributes.normal.array
     // Screen the projecting surfaces against their neighbours. Dark
     // recesses are baked once, and use no texture or run-time AO.
     const h=new Float32Array(168*168).fill(-20)
     let X=0,Y=0
     for(let i=0;i<p.length;i+=3){X+=p[i];Y+=p[i+1]}
     X/=q.length;Y/=q.length
     const sample=(x,y)=>min(164,max(3,84+Math.round((x-X)*29)))+168*min(164,max(3,84+Math.round((y-Y)*29)))
     for(let i=0;i<p.length;i+=3){
       const index=sample(p[i],p[i+1])
       h[index]=max(h[index],p[i+2])
     }
     const ring=[-1,1,-168,168,-169,169,-167,167,3,-3,504,-504]
     for(let i=0;i<p.length;i+=3){
       const j=sample(p[i],p[i+1]),z=p[i+2]
       let a=0
       for(let s of ring)a+=min(1,max(0,(h[j+s]-z)*7))
       const t=q[i/3]*(1-.049*a)*(.926+.089*normal[i+1]+.04*sin(p[i]*32-p[i+1]*26))
       values[i]=t*(gold?1.207:.633)
       values[i+1]=t*(gold?.623:.578)
       values[i+2]=t*(gold?.106:.495)
     }
     g.setAttribute('color',new T.BufferAttribute(values,3))
     const material=gold?u.cache('maineGilt',()=>new T.MeshStandardMaterial({
       vertexColors:true,metalness:.51,roughness:.266,emissive:0x2f1c00
     })):stone||k.pigments
     k.add(g,material)
   }
   return {loft,ell,tube,cord,flare,folds,finish}
 }
 function carvedHead(c,x,y,z,s,turn=0,helm=false,closed=false){
   const C=cos(turn),S=sin(turn),face=[S,0,C]
   const pt=(X,Y,Z,w,d=w)=>[x+s*(X*C+Z*S),y+s*Y,z+s*(Z*C-X*S),w*s,d*s]
   const line=(rows,t=1,n=5)=>c.tube(rows.map(v=>pt(...v)),t,n)
   const plane=(rows,t=1)=>c.flare(rows.map(v=>pt(...v)),t,face)
   const round=(rows,n,t=1)=>c.loft(rows.map(v=>pt(...v)),n,0,t,0,turn)
   // Every section shares the sitter’s turn, including the jaw and
   // brow. Cheek and chin planes converge toward the lower lip.
   round([[0,-.217,.077,.029,.047],[0,-.192,.06,.079,.115],[0,-.148,.019,.119,.149],
     [0,-.093,-.004,.141,.178],[0,-.035,-.012,.16,.182],[0,.021,-.023,.169,.173],
     [0,.063,-.015,.172,.187],[0,.149,-.019,.141,.177],
     [0,.203,-.024,.109,.134],[0,.232,-.055,.022,.043]],14)
   for(let d of side){
     line([[.15*d,-.073,-.007,.016],[.173*d,-.013,-.025,.035],
       [.17*d,.042,-.022,.019],[.148*d,.049,.008,.009]],.857)
     // Undercut lid, upper arch and the narrower reflected lower rim.
     if(closed)line([[.021*d,.014,.164,.008],[.06*d,.002,.156,.012],
        [.097*d,.002,.138,.011],[.118*d,.009,.115,.006]],.805,4)
     else{
       plane([[.019*d,.016,.151,.006],[.064*d,.01,.153,.018],[.116*d,.011,.115,.007]],.49)
       line([[.024*d,.019,.161,.009],[.059*d,.028,.159,.011],
          [.096*d,.018,.137,.01],[.121*d,.009,.114,.005]],.937,4)
     }
     line([[.021*d,.059,.17,.014],[.078*d,.064,.159,.021],[.143*d,.03,.09,.012]],1.014)
     plane([[.054*d,-.002,.149,.009],[.087*d,-.025,.142,.025],[.117*d,-.06,.107,.006]],.992)
     plane([[.022*d,-.059,.192,.015],[.041*d,-.06,.179,.01],[.047*d,-.067,.161,.006]],.863)
   }
   line([[0,.062,.162,.02],[0,-.002,.187,.014],[0,-.041,.211,.028],[0,-.061,.192,.02]],1.049,7)
   line([[-.053,-.101,.166,.004],[0,-.104,.178,.01],[.054,-.099,.165,.004]],.604,4)
   plane([[-.046,-.112,.166,.005],[0,-.117,.173,.012],[.053,-.109,.165,.005]],1.03)
   plane([[-.059,-.173,.152,.009],[0,-.173,.174,.024],[.06,-.173,.15,.007]],.982)
   if(helm){
     round([[0,.039,-.037,.184,.229],[0,.121,-.058,.192,.212],
       [0,.212,-.059,.135,.168],[0,.273,-.083,.015,.035]],12,.956)
     line([[-.188,.04,.048,.025],[0,.069,.232,.036],[.188,.039,.038,.027]],1.16)
     line([[0,.225,.094,.046],[0,.321,.013,.056],[0,.286,-.224,.055],[0,.09,-.371,.009]],1.04)
     for(let d of side)plane([[.168*d,.051,.061,.032],[.194*d,-.021,.096,.028],
       [.164*d,-.107,.122,.021],[.138*d,-.129,.126,.008]],.96)
   }else{
     round([[0,-.164,-.163,.094,.041],[0,.04,-.108,.196,.155],[0,.165,-.087,.167,.205],
       [0,.232,-.067,.119,.129],[0,.244,-.069,.019,.022]],11,.767)
     for(let i=0;i<9;i++){
       const a=PI*i/8,d=cos(a),t=sin(a)
       line([[.164*d,.044+.088*t,.178*t,.025],[.189*d,.099+.111*t,.133*t,.047],
          [.173*d,.081+.151*t,-.13,.062],[.106*d,-.13+.079*t,-.192,.023]],
          i%2?.92:.806,5)
     }
   }
 }
 function maineGroup(k,u,role){
   // The central standing woman sits above the water. The smaller
   // figure on the bow spreads both arms across the waterfall. To
   // either side, the larger figures sit behind raised knees.
   const c=carving(k,u),{loft,ell,tube,cord}=c
   const woman=role==='peace',child=role==='prow',man=role==='courage'
   const s=man?-1:1
   if(child){
     // The small Victory on the prow reaches toward a pair of leaves.
     // The now absent metal wreaths leave the carved hands open.
     loft([[0,.692,-.061,.162,.139],[0,.841,-.048,.181,.126],[.011,1.056,-.056,.147,.121],
       [0,1.198,-.025,.162,.148],[0,1.317,.021,.201,.136],[0,1.399,.03,.197,.101],
       [.003,1.465,.055,.073,.091],[.004,1.514,.073,.061,.068]],14,4)
     loft([[0,.529,.043,.213,.198],[0,.688,.031,.242,.207],[0,.799,-.004,.214,.181],
       [0,.964,-.014,.158,.182],[0,1.094,-.024,.163,.153],[0,1.331,.013,.217,.17]],22,6,.899)
     loft([[0,.735,-.002,.246,.201],[0,.777,-.004,.247,.2]],18,6,1.045)
     c.folds([[-.163,1.359,.126,.202,1.391,.087,.087,.069,.017],
       [-.142,1.172,.061,.166,1.282,.11,.149,.084,.019],
       [-.116,.986,.127,.153,1.123,.102,.118,.046,.016],
       [-.181,.786,.078,.156,.861,.129,.116,.073,.027],
       [-.224,.499,.144,.18,.651,.141,.111,.032,.033]],21,5,.979)
     cord([[-.19,1.398,.042],[-.068,1.268,.178],[.129,1.119,.149],[.16,1.031,.071]],.036,.908)
     for(let d of side){
       const high=d>0
       tube([[.079*d,.729,-.039,.102],[.106*d,.589,.074,.122],
          [.136*d,high?.436:.332,high?.163:-.076,.088],[.119*d,.248,.11*d,.079],[.119*d,.089,.081*d,.051]],.921,9)
       ell(.119*d,.056,.039+.093*d,.078,.052,.149,.921)
       // The narrow elbows, open hand and splayed tips continue the
       // same line. Shorten the little finger and offset each thumb.
       tube([[.151*d,1.341,.036,.087],[.255*d,1.341,.041,.101],[.379*d,1.379,.072,.079],
         [.482*d,1.421,.091,.064],[.566*d,1.485,.118,.071],[.696*d,1.582,.115,.046],
         [.755*d,1.641,.098,.053,.035],[.781*d,1.663,.102,.047,.028]],1.018,8)
       for(let i=0;i<4;i++){
         const e=(i-1.5)*.022,t=1.745-.013*abs(i-1)
         tube([[.768*d,1.653,.107+e,.018],[.812*d,1.703,.112+e,.016],
           [(.847-.008*i)*d,t,.133+e,.011]],.891+i*.033,4)
       }
       cord([[.741*d,1.62,.121],[.728*d,1.671,.149],[.753*d,1.704,.141]],.019,.961,5)
     }
     carvedHead(c,.002,1.606,.064,.782,-.187)
   }else if(woman){
     loft([[0,.018,.248,.627,.38],[.033,.625,.148,.548,.503],[.068,.865,.082,.421,.413],
       [.083,1.218,.002,.316,.25],[.064,1.458,.037,.272,.21],[.039,1.731,.063,.369,.236],
       [.01,1.914,.053,.419,.207],[0,2.026,.081,.143,.123],[0,2.189,.075,.116,.11]],24,8)
     for(let d of side){
       // Peace stretches her arms over the two seated groups. The
       // mantle hangs from each elbow, leaving daylight at the wrists.
       tube([[.274*d,1.884,.049,.162],[.449*d,1.872,.058,.147],
         [.614*d,1.818,.146,.128],[.791*d,1.769,.199,.094],
         [.913*d,1.764,.237,.106],[1.122*d,1.766,.31,.078],
         [1.217*d,1.748,.345,.058],[1.324*d,1.733,.395,.081,.044]],1.022,10)
       for(let j=0;j<4;j++){
         const a=(j-1.4)*.031
         tube([[1.292*d,1.734,.387+a,.021],[1.39*d,1.718,.399+a,.019],
           [(1.463-.018*abs(j-1))*d,1.668+.008*j,.399+a,.013]],.97,4)
       }
       cord([[1.247*d,1.748,.386],[1.285*d,1.7,.47],[1.33*d,1.679,.47]],.027,.993)
       c.folds([[.134*d,1.93,.263,.613*d,1.89,.206,.024,.091,.036],
         [.293*d,1.836,.176,.765*d,1.79,.209,.137,.251,.057],
         [.32*d,1.621,.128,.806*d,1.733,.036,.106,.462,.039],
         [.291*d,1.345,.117,.779*d,1.468,-.032,.189,.471,.037],
         [.296*d,.972,.074,.683*d,1.255,-.166,.246,.447,.036],
         [.397*d,.699,.053,.552*d,1.076,-.267,.133,.194,.019]],18,4,.943,d<0)
       c.folds([[.048,1.61,.271,.295*d,1.519,.193,.023,.033,.017],
         [.027,1.322,.294,.364*d,1.287,.082,.076,.087,.027],
         [.003,.929,.52,.46*d,.793,.097,.125,.106,.038],
         [-.017,.633,.623,.537*d,.433,.246,.173,.133,.047],
         [.076,.162,.628,.628*d,.061,.264,.2,.049,.051]],15,4,.967,d<0)
       tube([[.142*d,2.078,.024,.068],[.243*d,1.993,.154,.079],[.467*d,1.894,.212,.071],
         [.577*d,1.759,.191,.047]],.942,6)
     }
     for(let j=0;j<4;j++){
       const v=j*.079
       c.flare([[-.348,1.936-v,.172,.016],[-.112,1.785-v,.302,.04],
         [.069,1.766-v,.322,.036],[.229,1.791-v,.286,.03],[.347,1.953-v,.177,.016]],.963)
     }
     carvedHead(c,0,2.316,.096,1.111,-.206)
   }else{
     loft([[0,.21,.184,.436,.364],[0,.571,.129,.452,.433],[.04*s,.786,.042,.35,.28],
       [.076*s,.983,.166,.308,.256],[.018*s,1.299,.248,.429,.306],
       [0,1.464,.207,.472,.241],[-.146*s,1.581,.267,.164,.178],
       [-.157*s,1.726,.351,.118,.112]],15,man?0:6)
     for(let d of side){
       const ox=d*(s===d?.343:.235),knee=.738+.186*(d===s?1:0)
       tube([[d*.172,.431,.129,.265],[d*.277,.642,.558,.237],[ox,knee,.788,.198],
          [ox+.1*s,knee-.257,.827,.145],[ox+.127*s,.232,.765,.129],[ox+.13*s,.076,.791,.088]],.92,10)
       ell(ox+.127*s,.066,.882,.14,.097,.241)
       // Marble cloak draped across the bent knee. Raise the outer leg
       // into the support under the hand and gather the hem at the foot.
       c.folds([[d*.237-.184,.796,.372,d*.237+.184,.788,.367,.169,.057,.014],
         [ox-.189,knee+.128,.772,ox+.207,knee+.139,.776,.093,.032,.022],
         [ox-.194,knee-.019,.892,ox+.207,knee-.025,.879,.128,.083,.027],
         [ox+.079*s-.206,knee-.26,.859,ox+.079*s+.181,knee-.247,.883,.117,.118,.024],
         [ox+.107*s-.205,.213,.821,ox+.097*s+.179,.264,.832,.131,.072,.031],
         [ox+.111*s-.226,.112,.823,ox+.107*s+.209,.136,.863,.13,.036,.019]],17,4,.971)
       c.flare([[ox+.13*s-.117,.134,.993,.016],[ox+.129*s,.154,1.017,.026],
          [ox+.13*s+.112,.128,.978,.017]],.952)
       for(let j=0;j<3;j++){
         const x=ox+.127*s-.08+j*.059
         c.flare([[x,.126,1.056,.026],[x,.077,1.112,.029],[x,.031,1.089,.013]],.922)
       }
       const outside=s===d
       const x=man?(outside?-.382:.126):(outside?.274:-.217)
       const y=man?(outside?1.009:1.192):(outside?.917:1.252)
       tube([[.364*d,1.39,.21,.161],[.491*d,1.262,.335,.165],[.558*d,1.053,.553,.115],
          [.419*d,1.019,.694,.131],[x,y,.797,.087]],.982,9)
       tube([[x,y,.785,.083],[x-.01*s,y-.017,.836,.102,.069],
         [x-.077*s,y-.029,.898,.077,.042]],1.024,8)
       for(let j=0;j<4;j++)tube([[x-.056*s,y-.063+.03*j,.864,.022],
         [x-.11*s,y-.094+.034*j,.885,.021],[x-.153*s,y-.088+.033*j,.863,.012]],.955,5)
       c.flare([[x+.041*s,y+.014,.842,.023],[x-.014*s,y+.056,.917,.033],
         [x-.066*s,y+.052,.924,.011]],.972)
     }
     if(man){
       tube([[-.462,.027,.892,.04],[-.396,.813,.829,.059],[-.34,1.217,.804,.04]],.861)
       cord([[-.579,.731,.871],[-.193,.731,.862]],.046)
       for(let j=0;j<5;j++)
          tube([[-.336,1.365-.079*j,.409,.039],[.018,1.381-.084*j,.565,.065],[.39,1.524,.29,.04]],.916,6)
     }else{
       // A small, bowed head and folded arm in Fortitude’s embrace.
       tube([[-.111,1.194,.569,.127],[.047,1.087,.663,.153],[.181,.952,.731,.193],
         [.358,.816,.767,.107]],.864,9)
       carvedHead(c,-.107,1.341,.672,.677,.782)
       tube([[-.051,1.177,.651,.076],[-.012,1.156,.813,.067],[.043,1.192,.853,.057],
         [.026,1.311,.801,.051]],.97,7)
       ell(.01,1.351,.793,.048,.068,.044,.936,6)
       c.folds([[-.17,1.187,.784,.116,1.235,.708,.064,.143,.017],
          [-.134,1.054,.741,.231,1.113,.788,.144,.1,.021],
          [-.116,.957,.702,.419,.977,.714,.227,.133,.027],
          [-.071,.809,.759,.394,.861,.778,.108,.046,.018]],15,4,.957)
     }
     carvedHead(c,-.164*s,1.838,.397,1.167,-s*.418,man)
   }
   c.finish()
 }
 function chariot(k,u){
   const c=carving(k,u,true),{ell,tube,loft,cord}=c
   // A weathered gilded bronze cast with three rising hippocampi.
   // The middle horse is lower, the outer pair rear and turn away.
   loft([[0,.142,-.59,.924,.703],[0,.63,-.56,1.258,.969],
     [0,1.063,-.51,1.022,.896],[0,1.267,-.544,.841,.641]],14,4,.82)
   loft([[0,1.013,-.614,.684,.437],[-.093,1.572,-.533,.537,.482],
     [.097,1.951,-.271,.438,.337],[.146,2.384,-.041,.362,.25],[.051,2.631,.089,.306,.244],
     [0,2.894,.157,.447,.281],[0,3.028,.158,.468,.233],[0,3.188,.182,.148,.167],
     [0,3.378,.216,.123,.141]],25,9)
   carvedHead(c,0,3.503,.205,1.26,-.119)
   // Columbia’s hand closes around the stalks below the tilted wreath.
   tube([[-.293,2.956,.193,.159],[-.491,3.111,.159,.166],[-.583,3.433,.162,.118],
      [-.643,3.596,.189,.131],[-.714,3.826,.31,.072],[-.73,3.918,.345,.093]],1)
   const points=24,stem=t=>[-.795+.286*cos(t),4.178+.263*sin(t),.324+.094*cos(t)]
   cord(Array.from({length:points+1},(_,i)=>stem(i*tau/points)),.025,.877)
   for(const d of side){
     for(let j=0;j<(k.eco?9:14);j++){
       const a=(j+.36)*(k.eco?.298:.197),t=d*a-Q
       const [x,y,z]=stem(t)
       const v=.107*d
       c.flare([[x,y,z,.012],[x-v*sin(t)+.038*cos(t),y+v*cos(t)+.041*sin(t),z+.022,.041],
         [x-v*1.296*sin(t)+.114*cos(t),y+v*1.296*cos(t)+.111*sin(t),z+.014,.004]],1.072)
     }
     for(let j=0;j<7;j++){
       const t=j*.041
       c.flare([[d*.108,3.128,.336,.061],[d*(.214+t),2.98,.354-t*.219,.104],
          [d*(.487+t),2.646,.019-t*.36,.123],[d*(.844+t),2.223,-.509-t,.147],
          [d*(1.017+t),2.096-t*2,-.943-t,.043]],.763+j*.051)
     }
     // Fluting returns over the high shell rim, visible in profile.
     for(let j=d<0?0:1;j<9;j++){
       const a=j*.274,X=d*sin(a),Z=cos(a)
       c.flare([[X*.756,.268,Z*.554-.644,.035],[X*1.172,.656,Z*.912-.579,.145],
          [X*1.116,1.089,Z*.943-.594,.149],[X*.888,1.231,Z*.778-.63,.019]],
          .992,[X,.142,Z])
     }
   }
   for(let j=0;j<4;j++)cord([[-.792+j*.041,3.9,.304],[-.785+j*.04,3.95,.363],
      [-.781+j*.039,3.917,.399]],.024,.933)
   tube([[.294,2.996,.128,.183],[.61,2.867,.342,.153],[.753,2.643,.532,.108],
      [.666,2.588,.694,.122],[.514,2.611,.892,.091]],.934)
   ell(.487,2.583,.919,.112,.146,.117)
   for(let i=0;i<6;i++){
     const t=i*tau/6,x=.076*cos(t),z=.068*sin(t)
     cord([[.269+x,2.097,.917+z],[.483+x,2.578,.924+z],[.752+x,3.228,.91+z]],.046,.894)
   }
   for(let y of [2.216,2.966,3.109]){
     const x=.483+(y-2.578)*.422
     tube([[x-.011,y-.028,.919,.128],[x+.012,y+.023,.919,.128]],1.074,9)
   }
   c.flare([[.709,3.14,.924,.071],[.956,3.149,.92,.174],[1.063,3.119,.914,.203]],.946)
   function horse(t){
     // The pair turn outwards. Offset the lower middle head and the
     // forelegs to retain distinct silhouettes from below the cornice.
     const x=1.251*t,a=t?t*.917:-.334,C=cos(a),S=sin(a)
     const u=x*1.112,h=t?2.173:1.874,w=t?1.456:1.846
     const pt=(X,Y,Z,r,d=r)=>[u+X*C+Z*S,h+Y,w+Z*C-X*S,r,d]
     const line=(rows,v=1,n=6)=>tube(rows.map(row=>pt(...row)),v,n)
     const relief=(rows,v=1,b=0)=>c.flare(rows.map(row=>pt(...row)),v,[sin(a+b),.046,cos(a+b)])
     const neck=[
       [x*.534,.245,-1.264,.117,.154],[x*.711,.509,-.812,.385,.317],[x*.887,.645,-.31,.469,.418],
       [x,.731,.202,.503,.497],[x,1.064,.729,.474,.557],[x*.972,h-.684,w-.434,.374,.476],
       pt(0,-.294,-.223,.348,.381),pt(0,-.012,-.116,.298,.336),pt(0,.104,.07,.238,.27)]
     tube(neck,1,13)
     // Poll, jowl, widening muzzle, tucked chin and an undercut mouth.
     line([[0,.061,-.113,.226,.25],[0,.029,.123,.272,.289],[0,-.033,.308,.223,.248],
       [0,-.161,.476,.153,.175],[0,-.317,.684,.163,.178],[0,-.371,.787,.19,.128],
       [0,-.408,.878,.159,.091],[0,-.435,.915,.038,.023]],1.026,12)
     line([[0,-.156,.069,.176],[0,-.287,.214,.152],[0,-.415,.493,.102],
       [0,-.478,.686,.136],[0,-.515,.781,.086],[0,-.516,.811,.029]],.854,8)
     for(let d of side){
       line([[.151*d,.203,.013,.094],[.217*d,.353,-.051,.073,.051],
         [.202*d,.543,-.124,.014,.013]],.96,7)
       relief([[.167*d,.238,.061,.023],[.228*d,.338,.002,.036],[.207*d,.473,-.069,.006]],.466)
       // Cheekbone and orbit. The inset rim catches the gold above
       // the darker eye, nostril and open mouth.
       line([[.092*d,-.219,.014,.036],[.201*d,-.176,.136,.109],[.194*d,-.047,.319,.051]],.971,7)
       relief([[.164*d,-.273,.17,.044],[.232*d,-.109,.303,.064],[.181*d,-.108,.419,.023]],1.072,d*.819)
       relief([[.199*d,.048,.338,.01],[.196*d,.011,.365,.038],[.162*d,-.032,.416,.008]],.277,d*.81)
       line([[.221*d,.057,.271,.021],[.201*d,.071,.349,.038],[.153*d,.038,.43,.013]],1.17)
       relief([[.097*d,-.279,.832,.019],[.144*d,-.312,.856,.049],[.162*d,-.367,.829,.021]],.294,d*.692)
       line([[.11*d,-.271,.809,.011],[.151*d,-.284,.822,.027],[.183*d,-.342,.808,.026],
         [.172*d,-.39,.785,.009]],1.12,5)
       line([[.152*d,-.317,.493,.021],[.145*d,-.399,.666,.018],[.147*d,-.471,.817,.016]],.465,4)
       line([[.25*d,.123,.153,.027],[.253*d,-.117,.206,.027],[.142*d,-.412,.56,.025]],.792,5)
       line([[.171*d,-.412,.573,.038],[.16*d,-.318,.607,.023],[.091*d,-.215,.678,.025],[0,-.2,.693,.027]],1.085,5)
       if(!k.eco)line([[.172*d,-.41,.519,.02],[.183*d,-.369,.56,.023],
         [.182*d,-.418,.614,.025],[.158*d,-.463,.574,.02],[.172*d,-.41,.519,.017]],1.17,5)
       for(let j=0;j<4;j++){
         const e=.066*j
         relief([[.051*d,.206,.009,.022],[d*(.104+e*.33),.318,.116,.064],
           [d*(.147-e*.174),.194,.224,.067],[d*(.139-e*.506),.108,.321,.013]],.819+.07*j)
       }
     }
     // A crest of windblown locks along the neck follows its changing
     // centreline. The tips bend down into the curl of the shell.
     for(let j=0;j<8;j++){
       const p=j/7,q=.071*sin(j*4.31),b=u*(.916+.086*p),y=h-.991+1.134*p,z=w-.502+.363*p
       tube([[b,y-.097,z,.118],[b+.115*t,y+.102,z-.195,.136],
         [b+.188*t+q,y+.128,z-.428,.123],[b+.275*t,y+.031+q,z-.632,.076],
         [b+.411*t,y-.029,z-.834,.008]],.852+.147*sin(j*.933),6)
       if(!k.eco&&t)c.flare([[b+.119*t,y-.062,z,.033],[b+.285*t,y+.122,z-.371,.088],
         [b+.449*t,y+.19,z-.612,.012]],1.07,[t,.224,.442])
     }
     for(let d of side){
       const lift=t?d*t:-d,Y=.941+.211*lift,Z=t?1.972:2.183
       const A=x+.254*d,B=x*1.142+.317*d,F=x*1.131+.409*d
       tube([[A,1.29,.473,.158],[A,.999,.868,.241],[A,.735,1.178,.174],
         [B,Y-.058,Z-.227,.114],[B,Y,Z,.157],[B+.074*d,Y-.071,Z+.074,.133],
         [F,Y-.354,Z+.119,.084],[F,Y-.436,Z+.062,.103],[F,Y-.47,Z+.019,.092]],.975,8)
       tube([[F,Y-.428,Z+.055,.091],[F,Y-.491,Z+.004,.13],
         [F+.039*d,Y-.623,Z-.124,.144],[F+.052*d,Y-.631,Z-.144,.044]],.693,7)
       const p=pt(.182*d,-.409,.557,0)
       if(!t||d===-t)cord([[.49,2.602,.924],[x*.436+.073*d,1.887,1.128],
         [x+.341*d,1.724,1.627],p.slice(0,3)],.022,.74)
     }
   }
   for(let t of [-1,0,1])horse(t)
   c.finish()
 }
 // Justice receives War from the viewer’s left. History records it
 // at right. No speculative replacement of the lost scales or sword.
 function parkSide(k,u,d){
   const c=carving(k,u),{loft,tube,cord,ell,folds,flare}=c
   const war=d<0,centre=!d,n=k.eco?15:22
   if(centre){
     loft([[0,.006,-.045,.563,.391],[.046,.223,-.041,.504,.381],
       [.051,.803,.024,.404,.334],[.067,1.312,.005,.367,.293],[.071,1.521,-.026,.371,.244],
       [.016,1.883,-.027,.306,.231],[.003,2.21,.006,.422,.302],[0,2.389,.022,.414,.234],
       [0,2.463,.037,.26,.187],[0,2.521,.04,.138,.134],[0,2.716,.056,.144,.147]],n,6)
     for(let s of side){
       const high=s>0,x=high?.934:-.859,y=high?2.923:2.417
       tube([[.307*s,2.373,.037,.16],[.487*s,2.318,.095,.165],[.736*s,high?2.416:2.2,.251,.126],
         [.804*s,high?2.507:2.19,.272,.093],[.855*s,high?2.648:2.267,.342,.101],
         [x,y-.112,.393,.063],[x,y-.027,.412,.079,.046]],.994,9)
       for(let j=0;j<4;j++){
         const v=x+(j-1.5)*.031
         tube([[v,y-.049,.413,.023],[v-.012,y+.012,.439,.019],
           [v-.021,y+.082-.019*abs(j-1),.434,.012]],.939,4)
       }
       cord([[x-.039*s,y-.055,.432],[x-.076*s,y-.003,.473],[x-.086*s,y+.026,.45]],.023,.968)
       folds([[.255*s,2.442,.159,.47*s,2.389,.222,.089,.034,.027],
         [.327*s,2.356,.198,.681*s,high?2.391:2.246,.342,.118,.105,.036],
         [.383*s,2.091,.097,.757*s,2.206,.237,.157,.193,.054],
         [.322*s,1.691,.069,.634*s,1.791,.137,.103,.191,.049],
         [.381*s,1.429,.017,.534*s,1.141,.011,.106,.086,.036],
         [.436*s,.652,.019,.58*s,.124,-.115,.114,.048,.033]],n,4,.937,s<0)
       ell(.221*s,.079,.234,.137,.069,.174,.949,6)
     }
     folds([[-.322,2.389,.178,.316,2.46,.202,.146,.135,.036],
       [-.414,2.164,.147,.384,2.308,.184,.235,.196,.027],
       [-.285,1.864,.166,.328,2.066,.173,.154,.181,.022],
       [-.307,1.62,.133,.361,1.677,.089,.112,.179,.035],
       [-.347,1.303,.136,.396,1.352,.079,.179,.089,.052],
       [-.397,.79,.119,.387,.771,.155,.204,.063,.068],
       [-.482,.123,.195,.421,.117,.239,.173,.038,.051]],n+3,6,1.042)
     carvedHead(c,.004,2.816,.089,1.362,-.208,false,true)
   }else{
     const shift=war?.138:-.067
     loft([[0,.003,-.061,.481,.343],[0,.102,-.047,.456,.341],[-.013,.528,-.045,.416,.28],
       [.024,1.031,-.015,.342,.258],[.028,1.193,.019,.321,.237],[.038,1.49,.021,.246,.196],
       [shift,1.781,.064,.337,.261],[shift,1.909,.066,.372,.226],
       [shift,2.036,.102,.252,.149],[shift,2.179,.129,.118,.114]],n,war?3:6,.974)
     for(let s of side){
       const foot=s*.191-.027
       ell(foot,.063,.205,.129,.063,.223,.929,6)
       if(war)tube([[foot,.059,.213,.091],[foot,.386,.166,.129],[foot+.04,.627,.228,.14],
         [foot+.023,.824,.119,.172],[foot,1.135,.056,.171]],.917,8)
       const x=war?(s>0?.442:-.402):(s>0?.152:-.197)
       const y=war?(s>0?2.152:1.235):(s>0?1.69:1.358)
       tube([[shift+.279*s,1.889,.104,.137],[shift+.397*s,1.811,.124,.146],
         [shift+.429*s,1.552,.217,.115],[shift+.424*s,1.495,.316,.101],
         [(shift+.423*s+x)/2,(1.477+y)/2,.406,.11],[x,y,.471,.07]],1.019,8)
       const reach=war&&s>0
       tube([[x,y,.464,.064],[x-.028*s,y+.016,.489,.091,.063],
         [x-.039*s,y+(reach?.111:.033),.51,.067,.047]],.961,7)
       for(let i=0;i<4;i++){
         const t=(i-1.5)*.028
         if(reach)cord([[x-.024+t,y+.078,.509],[x-.051+t,y+.176-.016*abs(i-1),.486]],.017,.936,4)
         else cord([[x-.051*s,y+.03+t,.523],[x-.145*s,y+.046+t,.478]],.019,.931,4)
       }
     }
     if(war){
       for(let j=0;j<3;j++){
         const y=1.589-.078*j
         loft([[.068,y-.054,.043,.278,.216],[.074,y+.006,.042,.284,.229]],15,0,.897+j*.046)
       }
       folds([[-.215,1.458,.172,.348,1.47,.099,.106,.125,.029],
         [-.309,1.004,.083,.362,1.15,.189,.24,.139,.031],
         [-.457,.648,.068,.369,.836,.2,.193,.057,.043]],n,5,1.013)
       for(let j=0;j<5;j++){
         const x=j*.102-.133
         flare([[x,1.394,.251,.041],[x-.055,1.166,.314,.047],[x-.101,.865,.317,.063]],.903)
       }
     }else{
       folds([[-.381,1.941,.062,.188,2.013,.192,.134,.207,.017],
         [-.364,1.651,.129,.333,1.607,.151,.201,.106,.032],
         [-.382,1.181,.057,.371,1.419,.081,.217,.199,.052],
         [-.392,.763,.078,.382,.831,.106,.211,.088,.033],
         [-.443,.102,.195,.428,.123,.16,.151,.027,.046]],n,5,.984)
       folds([[-.174,1.734,.418,.21,1.636,.465,.04,0,.002],
         [-.197,1.36,.483,.142,1.299,.412,.05,.012,.002]],7,1,1.071)
       for(const y of [1.348,1.736])cord([[-.217,y,.443],[.211,y-.076,.453]],.042,1.041,7)
       cord([[.148,1.753,.487],[-.029,1.574,.549]],.014,.681)
     }
     carvedHead(c,shift,2.304,.163,1.133,war?.571:-.481,war)
   }
   c.finish()
 }
 function ocean(k,u,d){
   // Atlantic and Pacific, reclined across the side plinths. Keep the
   // stone continuous under the calves and at the supporting elbow.
   const c=carving(k,u),{loft,ell,tube,cord}=c
   loft([[.004,.011,.047,2.741,.69],[-.146,.137,.055,2.602,.662],
     [-.268,.331,.042,2.336,.518],[-.371,.531,.024,1.812,.322]],17,5,.762)
   tube([[1.141,.238,.002,.152],[.53,.354,.002,.336],[.013,.513,.121,.453],
     [-.389,.637,.213,.348],[-.905,.911,.249,.35],[-1.203,1.259,.234,.422],
     [-1.391,1.446,.221,.227],[-1.307,1.58,.291,.156]],.952,13)
   for(let s of side){
     const knee=s>0?.669:.942,z=.187+.244*s
     tube([[.021,.451,z,.332],[.387,.581,z+.024,.317],[1.031,knee-.047,z+.04,.244],
      [1.241,knee,z+.054,.188],[1.598,knee-.154,z+.069,.171],
      [2.026,.219,z+.09,.109],[2.219,.183,z+.122,.096]],1,9)
     tube([[2.119,.194,z+.107,.09],[2.281,.213,z+.139,.104],[2.487,.304,z+.227,.121],
        [2.548,.319,z+.262,.043]],.97,8)
   }
   // One folded cloth across both knees. The supporting arm and
   // gathered hem are allowed to silhouette against the stone base.
   c.folds([[-.217,.461,.569,.254,.718,.624,.039,.052,.026],
     [-.082,.281,.599,.459,.693,.711,.138,.13,.037],
     [.117,.157,.461,.69,.759,.636,.167,.143,.047],
     [.413,.114,.373,.876,.752,.619,.162,.058,.044],
     [.569,.059,.223,1.089,.741,.667,.112,.067,.048]],19,4,.953)
   for(let i=0;i<4;i++){
     const x=.299+.142*i
     c.flare([[x,.623,.761,.051],[x+.11,.811,.536,.084],
      [x+.094,.888,.179,.077],[x+.062,.784,-.045,.017]],.931,[0,1,.237])
   }
   tube([[-1.268,1.282,.479,.211],[-1.519,1.109,.559,.198],[-1.754,.705,.506,.145],
     [-1.907,.55,.518,.138],[-2.25,.546,.507,.125],[-2.45,.466,.528,.096]],1)
   ell(-2.493,.459,.543,.144,.082,.134)
   tube([[-.981,1.238,.049,.157],[-.557,1.043,.218,.167],[-.283,.884,.508,.139],
     [-.095,.786,.641,.122],[.292,.806,.654,.113],[.466,.768,.564,.076]],.956)
   ell(.482,.741,.544,.166,.072,.133)
   for(let i=0;i<3;i++)cord([[.483,.74,.621+i*.021],[.613,.685+i*.043,.526]],.033)
   c.folds([[-1.471,1.423,.432,-.584,1.207,.344,.194,.121,.027],
     [-1.525,1.288,.416,-.592,1.006,.419,.178,.198,.037],
     [-1.364,1.088,.491,-.518,.881,.483,.211,.168,.037],
     [-1.292,.941,.54,-.443,.836,.549,.166,.121,.017]],16,4,.945)
   carvedHead(c,-1.287,1.702,.303,1.42,.511)
   // The elder Pacific faces west and the youthful Atlantic faces east.
   if(d<0)for(let j=-3;j<=3;j++){
     const x=-1.167+j*.064
     tube([[x,1.607,.434,.064],[x+.037,1.449,.598,.052],
       [x+.096,1.336+.029*abs(j),.647,.012]],.795,5)
   }
   c.finish()
 }
 function waveSeat(k,u){
   const c=carving(k,u),{loft,tube,ell,cord}=c
   // A continuous, broad support behind the upper fall and under
   // the feet of Peace. The carved shell overlaps the seat pad.
   loft([[0,1.648,3.3,1.079,.902],[0,1.776,3.273,1.151,.984],
     [0,2.417,3.112,.847,1.181],[0,2.653,3.182,.978,.912],
     [0,2.814,3.117,.845,.93]],16,0,.879)
   for(let d of side){
     for(let i=0;i<5;i++){
        const x=d*(.35+.132*i)
        tube([[x*.783,2.32,4.153,.092],[x,2.531,3.947,.114],
          [x*1.112,2.771,3.863,.109],[x*1.066,2.97,3.731,.051]],.957-.022*i,6)
     }
     // Prow knee and rails running down to the cutwater.
     tube([[d*.161,.531,5.844,.074],[d*.211,.907,6.143,.126],
       [d*.347,1.425,6.239,.148],[d*.381,1.618,6.413,.141],
       [d*.233,1.786,6.623,.047]],.87)
     // Pearl ring and uncoiling scale ornament on each cheek.
     const coil=[],n=k.eco?16:26
     for(let j=0;j<=n;j++){
       const t=j/n,a=t*8.97-2.86,r=.321-.29*t
       coil.push([d*(.319+.038*sin(PI*t)),1.517+r*cos(a),6.426+r*sin(a),.061-.033*t])
     }
     tube(coil,.959,k.eco?5:7)
     ell(.322*d,1.55,6.439,.078,.084,.083,.992,6)
     if(!k.eco)for(let j=4;j<14;j++){
       const [x,y,z,r]=coil[j],[u,v,w]=coil[j+1]
       c.flare([[x+r*.73*d,y,z,.014],[.5*(x+u)+r*.966*d,.5*(y+v),.5*(z+w),.048,.019],
         [u+r*.801*d,v,w,.001]],.989,[d,0,0])
     }
     // Rose bosses and paired laurel leaves crossing the sloping side.
     const N=[.842*d,0,.539]
     function relief(t,y,r=.048){
       return [d*(.21+1.254*t+.842*r),y,6.389-1.96*t+.539*r]
     }
     const swag=t=>1.518-.319*sin(t*PI)
     const b=k.eco?9:16
     cord(Array.from({length:b+1},(_,j)=>relief(.131+.76*j/b,swag(j/b),.035)),.038,.756)
     for(let j=0;j<b;j++)for(const s of side){
       const t=j/b,a=.131+.76*t,y=swag(t),v=t<.501?1:-1
       c.flare([[...relief(a,y,.054),.01],
         [...relief(a+.039*v,y+.06*s,.069),.046,.037],
         [...relief(a+.069*v,y+.116*s,.053),.002]],s<0?.841:.994,N)
     }
     for(let t of [.131,.891]){
       const [x,y,z]=relief(t,1.518,.061)
       ell(x,y,z,.074,.078,.079,.908,6)
       for(let j=0;j<7;j++){
         const a=j*tau/7
         c.flare([[x,y,z,.021],[...relief(t+.041*cos(a),y+.091*sin(a),.096),.052,.029],
           [...relief(t+.064*cos(a),y+.152*sin(a),.023),.011]],1.042,N)
       }
     }
     // Dolphin on each quarter below the shelf. The forehead curves
     // into a narrow beak and the split tail turns back into the stone.
     tube([[1.193*d,1.778,4.335,.073],[1.439*d,1.694,4.568,.134],
       [1.48*d,1.531,4.697,.156],[1.403*d,1.326,4.849,.177],[1.298*d,1.208,5.052,.207],
       [1.246*d,1.211,5.201,.186],[1.201*d,1.163,5.309,.112],[1.149*d,1.098,5.467,.053],
       [1.143*d,1.082,5.509,.009]],.933,k.eco?7:10)
     c.flare([[1.331*d,1.302,4.864,.091],[1.479*d,1.144,4.849,.097],
       [1.384*d,.922,4.731,.009]],.88,N)
     for(let s of side)c.flare([[1.433*d,1.711,4.437,.034],[d*(1.38+.117*s),1.788,4.484,.133],
       [d*(1.34+.33*s),1.92,4.481,.01]],1.015,[0,.326,1])
     ell(1.337*d,1.254,5.323,.036,.027,.036,.462,5)
     c.flare([[1.437*d,1.24,5.128,.027],[1.376*d,1.311,5.257,.051],
       [1.308*d,1.279,5.344,.011]],1.066,N)
   }
   loft([[0,.508,5.735,.091,.063],[0,.947,6.195,.196,.19],
     [0,1.37,6.273,.267,.259],[0,1.738,6.469,.391,.242],[0,1.878,6.403,.341,.206]],13,4,.934)
   // Rostrum rising from the cutwater and the curved eagle figurehead.
   tube([[0,.653,6.237,.108,.154],[0,.778,6.512,.221,.127],[0,.823,6.823,.191,.108],
     [0,.847,6.957,.096,.078],[0,.914,7.058,.007,.015]],.81,10)
   tube([[0,1.024,6.413,.119],[0,1.238,6.622,.166],[0,1.42,6.702,.222,.213],
     [-.016,1.636,6.808,.177],[-.053,1.693,6.928,.151],[-.073,1.687,7.005,.081]],1.006,12)
   tube([[-.058,1.685,6.964,.098],[-.095,1.682,7.067,.087],[-.121,1.635,7.147,.069],
     [-.136,1.579,7.164,.038],[-.138,1.532,7.136,.008]],.817,8)
   for(let d of side){
     const N=[.892*d,0,.454]
     ell(-.051+.139*d,1.682,6.936+.029*d,.037,.032,.047,.366,6)
     c.flare([[-.021+d*.106,1.727,6.784,.018],[-.046+d*.132,1.729,6.935,.044],
       [-.063+d*.069,1.704,7.029,.017]],1.135,N)
     for(let j=0;j<6;j++){
       const t=j/5
       c.flare([[d*(.081+.091*t),1.596-.103*t,6.88-.157*t,.029],
         [d*(.091+.157*t),1.389-.103*t,6.915-.197*t,.068,.034],
         [d*(.03+.286*t),1.094+.195*t,6.612-.171*t,.006]],1.016-.039*j,[.427*d,0,.856])
       c.flare([[.036*d,1.71,6.648,.027],[d*(.127+.171*t),1.765,6.686-.082*t,.064],
         [d*(.176+.381*t),1.958-.139*t,6.551-.464*t,.088],
         [d*(.184+.427*t),2.028-.23*t,6.432-.467*t,.006]],1.015-.043*j,[.322*d,.173,.845])
     }
   }
   c.finish()
 }
 function maineWater(k,u){
   return u.cache('maineSheet',()=>{
     const m=new u.T.MeshBasicMaterial({color:0xffffff,side:u.T.DoubleSide,transparent:true,opacity:.79,depthWrite:false})
     m.forceSinglePass=true
     m.userData.noShadow=true
     m.customProgramCacheKey=()=> 'Maine · falling sheets 1'
     m.onBeforeCompile=s=>{
       s.uniforms.usTime=k.time||{value:0}
       s.vertexShader='varying vec2 spill;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         spill=uv;
       `)
       s.fragmentShader='varying vec2 spill; uniform float usTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         float u=spill.x,v=spill.y;
         float phase=u*67.38+.624*sin(u*35.2+v*.462);
         float l=sin(phase)*.45+.26*sin(phase*2.314-u*.915);
         float wave=.5+.46*sin(phase+v*19.1+usTime*11.475+.81*l);
         float glint=clamp((wave-.59)*2.11,0.,1.);
         float foam=(1.-smoothstep(.067,.258,v))+.44*smoothstep(.881,1.,v);
         float strand=.5+.45*sin(316.7*u+.43*sin(6.75*v-2.5*usTime)+.87*l);
         vec3 flow=mix(vec3(.036,.102,.117),vec3(.773,.864,.847),clamp(.29+.083*l+.21*glint+.24*foam+.26*strand,0.,1.));
         float alpha=clamp(.28+.081*l+.337*foam+.19*glint+.27*strand,.082,.961);
         if(v< -1.8){
           vec2 p=vec2(abs(u)-1.991,v+5.76);
           float dist=length(vec2(max(abs(p.x)-.38,0.),p.y));
           float ripple=sin(44.6*dist-usTime*4.281+1.73*l);
           float highlight=pow(max(0.,ripple),5.);
           float spume=1.-smoothstep(.056,.524,dist);
           flow=mix(vec3(.063,.114,.112),vec3(.265,.4,.473),.5+.266*l+.195*ripple);
           flow+=vec3(.193,.209,.224)*highlight+vec3(.336,.413,.442)*spume*(.733+.36*l);
           alpha=.716;
         }
         #ifdef CITY_INTERIOR
           flow=nxOutside(flow);
         #endif
         outgoingLight=flow;
         diffuseColor.a=alpha;
         #include <opaque_fragment>
       `)
       k.night?.emission(s)
     }
     return m
   })
 }
 function maineBasin(k,u,lime,soot){
   const {arc,band,rod,mesh,box,near,group,hull,egg}=u
   const aged=0xab967b
   group(0,0,5.34,0,()=>{
     band(-.628,PI+.628,2.799,3.127,.083,.182,soot)
     band(-.628,PI+.628,2.812,3.069,.173,.708,lime)
     band(-.628,PI+.628,2.766,3.11,.708,.756,aged)
     band(-.628,PI+.628,2.784,3.065,.756,.813,0x887d6c)
     band(-.628,PI+.628,2.719,3.19,.813,.928,lime)
     arc(-.628,PI+.628,.012,.611,2.81,.611,k.mat(0x356068,.217,.169))
     if(near){
       const p=[],q=[],f=[]
       for(let i=0;i<=42;i++){
         const t=-.628+(PI+1.256)*i/42,j=2*i
         for(let r of [.011,2.811]){
           p.push(r*cos(t),.633,r*sin(t))
           q.push(r*cos(t),r*sin(t)-5.89)
         }
         if(i)f.push(j-2,j,j-1,j-1,j,j+1)
       }
       mesh(p,q,f,maineWater(k,u))
     }
     const stern=[[-2.429,-2.583],[2.429,-2.583],[2.34,-1.297],[1.464,-.911],[.21,1.049],[-.21,1.049],[-1.464,-.911],[-2.34,-1.297]]
     hull(stern,.328,1.651,lime,0xb6a789)
     hull(stern.map(([x,z])=>[1.035*x,1.011*z+.091]),1.651,1.727,aged,lime)
     hull(stern.map(([x,z])=>[1.061*x,1.021*z+.121]),1.727,1.881,lime,marble)
     box(0,1.937,.788,.472,.112,.713,lime)
     for(let d of side){
       // A pair of lower spouts on the quarter, below the figure groups.
       box(d*1.997,1.709,-1.44,1.324,.311,1.419,aged)
       box(d*1.997,1.916,-1.421,1.411,.164,1.595,lime)
       box(d*1.991,1.537,-.679,1.178,.141,.43,0x89785e)
       box(d*1.991,1.477,-.564,1.099,.086,.327,0x534638)
       if(!near)continue
       // Follow four separate parabolas off the mouths. A ribbed edge
       // spills faster at the centre. The lower lips meet the pool while
       // the upper pair stop against the first shelf under Peace.
       const water=maineWater(k,u)
       function curtain(x,z,y,w,dz,foot,offset){
         const p=[],uv=[],f=[],n=k.eco?6:9,cols=k.eco?7:12
         const seed=x*7.385
         for(let j=0;j<=n;j++){
           const t=j/n,v=.071*t+.929*t*t,Y=y-(y-foot)*v
           for(let i=0;i<=cols;i++){
             const l=i/cols-.5,h=sin(i*4.372+seed),s=.994-.257*l*l+.045*h
             const a=p.length/3
             p.push(x+w*l*(1+.105*v)+.014*v*h,Y,z+dz*t*s+.014*sin(i*1.137+4.711*t+seed))
             uv.push(offset+l*w+.022*h,1-v)
             if(i&&j&&!(j>n*.69&&i===cols-2&&h<-.16))f.push(a-cols-2,a-1,a-cols-1,a-cols-1,a-1,a)
           }
         }
         // Small detached threads make the edge less planar. Short
         // crests run a few centimetres back out from the strike line.
         const count=k.eco?5:10
         for(let i=0;i<count;i++){
           const s=i%2?1:-1,t=i/(count-1),b=sin(i*5.193+x),a=cos(i*3.41+x)
           const u=offset+.092*i
           function strip(X,Y,Z,h,v,j){
             const q=p.length/3
             p.push(X-h,Y,Z,X+h,Y,Z)
             uv.push(u-h,v,u+h,v)
             if(j)f.push(q-2,q-1,q,q,q-1,q+1)
           }
           const X=x+w*(t-.5),Z=z+dz*(.95+.049*b)
           if(foot<1){
             for(let j=0;j<=5;j++){
               const r=j/5
               strip(X+.083*a*r,foot+.013+(.067+.041*a)*sin(PI*r),
                 Z+(.152+.081*b)*r,.007+.048*(1-r),.093*r,j)
             }
           }
           if(i>=4)continue
           for(let j=0;j<=n;j++){
             const r=j/n,v=.12*r+.88*r*r
             strip(x+s*(.418*w+.13*r*(.757+.231*a)),y-(y-foot)*v,
               z+dz*r*(1.05+.156*b),.004+.012*(1-r),1-v,j)
           }
         }
         mesh(p,uv,f,water)
       }
       box(.35*d,2.364,-1.202,.717,.113,.207,aged)
       box(.35*d,2.397,-1.088,.701,.043,.046,0x716957)
       box(1.991*d,1.548,-.412,1.046,.043,.087,0x5e5344)
       curtain(1.991*d,-.392,1.558,.932,.541,.619,1.373*d)
       curtain(.36*d,-1.075,2.409,.68,.261,1.874,2.944*d)
     }
     if(near){
       // Dark contact at the waterline, a wet shadow under the rim,
       // a bevel catching the sky and staggered mineral runs at joints.
       const a=-.628,b=PI+.628
       arc(a,b,2.801,.617,2.8,.666,0x6b7664,88)
       arc(a,b,3.076,.711,3.074,.664,0xa5947f,96)
       arc(a,b,3.194,.921,3.202,.872,0xdacdb7,96)
       arc(a,b,3.203,.872,3.183,.842,aged,96)
       const p=[],uv=[],f=[]
       for(let j=0;j<21;j++){
         const t=-.588+j*(PI+1.176)/20
         for(const s of side){
           const h=.034+.093*(.5+.5*cos(j*9.438+s)),y=.621+.049*sin(j*5.41)
           for(let m=0;m<=4;m++){
             const v=t+s*(.002+.0029*m),q=p.length/3
             p.push(3.075*cos(v),.678,3.075*sin(v),3.075*cos(v),y-h*(1-.169*m),3.075*sin(v))
             uv.push(0,1,0,0)
             if(m){
               if(s>0)f.push(q-2,q,q-1,q-1,q,q+1)
               else f.push(q-2,q-1,q,q-1,q+1,q)
             }
           }
         }
       }
       mesh(p,uv,f,0xb9ac96)
       // Narrow discoloured granite where the apron meets the stone.
       // Follow the actual sill radius instead of drawing a flat blob.
       arc(a,b,3.107,.108,3.201,.108,0x82786b,90)
       arc(a,b,3.201,.106,3.286,.106,0xb09a83,90)
       const rnd=k.rng(5881)
       // A few curled leaf tips collect at the toe and lamp bases.
       for(const color of [0x8e7142,0xbb8b49,0x82764e]){
         const p=[],uv=[],f=[],n=k.eco?8:17
         for(let j=0;j<n;j++){
           const t=a+.082+(b-a-.164)*rnd(),r=3.239+.638*rnd()**3
           const lamp=j%3===0,d=j%2?-1:1
           const x=lamp?d*(5.371+.57*rnd()):r*cos(t),z=lamp?-.079+.219*rnd():r*sin(t)
           const h=.11+.007*rnd(),a0=rnd()*tau,c=cos(a0),s=sin(a0),v=p.length/3
           const w=.017+.021*rnd(),l=.031+.032*rnd()
           function tip(U,V,Y){p.push(x+c*U+s*V,Y,z+c*V-s*U);uv.push(U,V)}
           tip(0,-l,h+.003);tip(-w,0,.109);tip(0,l,h+.012);tip(w,0,.109);tip(0,.31*l,h+.01)
           for(let i=0;i<4;i++)f.push(v+i,v+(i+1)%4,v+4)
         }
         mesh(p,uv,f,color)
       }
       for(let i=0;i<21;i++){
         const a=-.588+i*(PI+1.176)/20,c=cos(a),s=sin(a)
         rod(c*3.069,.174,s*3.069,c*3.069,.707,s*3.069,.006,0x958773,5)
         rod(c*2.721,.929,s*2.721,c*3.19,.929,s*3.19,.006,0x91816d,5)
       }
     }
   })
 }
 function maineLamps(k,u){
   const {group,rod,egg,loft,box,near}=u
   const iron=0x252a26,cast=0x383a31,mount=0x464739,bowl=0xe7dbb9
   for(let d of side)group(d*5.647,0,4.957,d*.11,()=>{
     // Cast footing, ribbed taper, tieback and a broad bell. The lamp
     // stems stay outside both the basin and the fountain approach.
     box(0,.148,0,.562,.115,.537,0x786e61)
     loft([[.207,.238],[.291,.237],[.328,.203],[.422,.185],[.887,.153],
       [.937,.175],[.993,.171],[1.104,.088],[3.962,.059],[4.047,.083],[4.166,.057]],iron,0,near?12:7)
     rod(0,4.121,0,0,4.603,0,.042,iron)
     const out=-d
     let px=0,py=4.435
     for(let j=1;j<=11;j++){
       const v=j/11,x=out*(.012+1.125*v),y=4.44+.359*sin(v*PI)-.031*v
       rod(px,py,0,x,y,0,.038,iron,6);px=x;py=y
     }
     if(near){
       for(let j=0;j<10;j++){
         const t=tau*j/10
         rod(.181*cos(t),.467,.181*sin(t),.151*cos(t),.902,.151*sin(t),.017,cast,5)
       }
       for(const y of [.38,.986,1.119,3.263,3.868,4.162,4.451])
         rod(0,y-.031,0,0,y+.047,0,y<1?.202:y<2?.134:.089,mount)
       let x=0,y=3.386
       for(let j=1;j<=18;j++){
         const t=j*.305,r=.146+.263*j/18
         const X=out*(.444-.444*cos(t)),Y=4.043+r*sin(t+.123)
         rod(x,y,0,X,Y,0,.021,cast,5);x=X;y=Y
       }
       rod(0,3.501,0,.881*out,4.656,0,.025,iron,6)
       rod(0,4.488,0,-.186*out,4.426,0,.036,iron,6)
       egg(0,4.68,0,.072,.131,.072,cast)
     }
     group(out*1.137,0,0,0,()=>{
       loft([[4.059,.243],[4.122,.247],[4.213,.145],[4.233,.097],[4.361,.066],[4.461,.035]],cast,0,12)
       egg(0,4.018,0,.174,.142,.174,bowl)
       k.night?.light(0,4.017,0,0xffe2b4,1.104,'globe')
     })
   })
 }
 function maineDetail(k,u,lime){
   const {rod,box,egg,sign,group}=u
   const ash=0x968879,dry=0xbaa98f,shadow=0x7a715f,bronze=0x4b594e
   for(const d of side)group(0,0,0,d===1?0:PI,()=>{
     // Buttress caps, return bands, the fine vertical side lists and
     // individual dentils laid against the underside of the cornice.
     for(const i of side){
       box(i*2.183,8.577,2.155,.499,7.32,.166,lime)
       for(let j=0;j<6;j++)box(2.182*i+(j-2.5)*.074,8.46,2.238,.034,6.248,.026,ash)
       box(i*2.183,5.21,2.235,.622,.4,.187,dry)
       box(i*2.183,11.91,2.261,.667,.523,.201,lime)
       for(const y of [5.401,11.658,11.722,12.109]){
         box(i*2.183,y,2.344,.68,.039,.091,y===11.722?shadow:dry)
       }
     }
     // The high relief alternates tridents and little shells. A
     // cabled moulding beneath casts a broken shadow across the cap.
     function frieze(z,w){
       const c=carving(k,u),n=k.eco?11:15
       for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5)
         if(j%2){
           for(let m=-2;m<=2;m++){
             c.flare([[x+.012*m,12.531,z,.01],[x+.035*m,12.648,z,.047,.059],
               [x+.053*m,12.776-.023*abs(m),z,.022]],.933)
           }
         }else{
           c.flare([[x,12.501,z,.041],[x,12.735,z,.029,.081],
             [x,12.809,z,.058,.063],[x,12.843,z,.004]],1.054)
           for(let m of side)c.flare([[x,12.579,z,.026],[x+.087*m,12.657,z,.037,.068],
             [x+.091*m,12.763,z,.031,.048],[x+.104*m,12.815,z,.002]],.989)
         }
       }
       c.finish()
     }
     frieze(2.389,5.537)
     group(0,0,0,Q,()=>frieze(2.804,4.686))
     box(0,12.126,2.231,5.136,.097,.201,ash)
     if(!k.eco){
       const p=[],uv=[],f=[]
       for(let j=-23;j<=23;j++){
         const x=j*.106,q=p.length/3
         p.push(x-.072,12.084,2.331,x+.002,12.084,2.344,
           x+.068,12.167,2.338,x,12.167,2.342)
         uv.push(0,0,.08,0,.08,.09,0,.09);f.push(q,q+1,q+3,q+3,q+1,q+2)
       }
       u.mesh(p,uv,f,0xdbccb1)
     }
     for(const [y,w,z] of [[1.396,7.887,3.285],[1.574,7.125,3.149],[4.639,5.626,2.57],[4.954,5.534,2.511],
       [5.135,4.918,2.192],[12.191,5.235,2.298],[12.401,5.471,2.382],[12.873,5.941,2.548],[13.161,5.519,2.428]]){
       box(0,y,z,w,.056,.098,ash)
       box(0,y+.057,z+.006,w+.017,.071,.091,lime)
     }
     for(let y=5.771;y<11.533;y+=.913)box(0,y,2.144,3.866,.012,.018,0xb9ac95)
     // The dedications face in opposite directions. Both date lines
     // are included, as in the City's original art catalogue.
     if(d>0)sign('maine',0,8.697,2.169,3.625,4.426,
       'TO|THE VALIANT SEAMEN|WHO PERISHED IN THE|MAINE|BY FATE UNWARNED|IN DEATH UNAFRAID|MDCCCXCVIII|MCMXII','#806e5c')
     else{
       sign('maineRear',0,8.697,2.169,3.625,4.426,
         'TO|THE FREEMEN|WHO DIED IN THE|WAR WITH SPAIN|THAT OTHERS|MIGHT BE FREE|MDCCCXCVIII|MCMXII','#806e5c')
       // A small Keck tablet at reading height on the park side,
       // with the round shield at the right and sloping mast at left.
       box(0,1.038,3.287,.461,.345,.041,bronze)
       box(0,1.038,3.309,.432,.319,.014,0x637265)
       for(let i of side){
         rod(i*.216,.873,3.321,i*.216,1.202,3.321,.009,0x978861,5)
         rod(-.211,1.038+i*.159,3.321,.211,1.038+i*.159,3.321,.009,0x978861,5)
       }
       egg(.098,1.021,3.324,.079,.079,.016,bronze)
       egg(.131,1.138,3.324,.028,.031,.012,0x96855e)
       rod(.123,1.112,3.332,-.034,1.096,3.332,.011,0x908568,5)
       rod(-.18,.983,3.324,.023,.948,3.324,.014,bronze,5)
       rod(-.066,.962,3.324,-.086,1.083,3.324,.006,bronze,5)
     }
     sign('maineRoll',2.493,8.525,0,3.572,5.961,'','#8f8069',null,'Georgia',Q)
   })
 }
 function maineSurface(k,u){
   const base=u.stone('white')
   if(!u.near)return base
   return u.cache('maineAshlar',()=>{
     const surface=base.clone()
     surface.color.setHex(0xcfc3ad)
     surface.customProgramCacheKey=()=> 'USS Maine · aged limestone 1'
     surface.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 ashPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         ashPosition=position;
       `)
       s.fragmentShader='varying vec3 ashPosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 p=ashPosition;
         float s=p.x*.724+p.z*.689,t=p.y*.759;
         float mottled=.5+.5*sin(7.9*s+sin(3.41*t)*1.813+sin(21.6*s-t)*.387);
         float grain=.44+.27*sin(s*28.45+t*.66)+.31*sin(s*51.81-t*.318);
         float wash=smoothstep(.33,.943,mottled*grain);
         vec3 lime=mix(vec3(1.),vec3(.731,.722,.648),wash);
         outgoingLight*=lime*(.968+.048*grain);
         #include <opaque_fragment>
       `)
     }
     return surface
   })
 }
 // Each ray, band and adjoining field has a common edge and a common
 // walk height. There is no sub-millimetre overlap at the intersections.
 function maineApron(k,u,L,U,lime){
   const fields=[[],[],[]],inlay=[[],[],[]],groove=[[],[],[]],seed=k.rng(69757)
   const radii=[60.3,63.53,68.21,73.25,78.97,85.72,89.31]
   function patch(batch,a,b,r,R,n=1){
     const [p,uv,f]=batch,blocks=batch===fields
     const width=(b-a)*(r+R)*.5,depth=R-r
     const W=blocks?max(1,Math.round(width/1.205))*1.205:width
     const H=blocks?max(1,Math.round(depth/.6025))*.6025:depth
     const x=blocks?(seed()*4|0)*1.205:0,y=blocks?(seed()*8|0)*.6025:0
     for(let i=0;i<=n;i++){
       const t=a+(b-a)*i/n,c=cos(t),s=sin(t),j=p.length/3
       p.push(r*c,.097,r*s,R*c,.097,R*s)
       uv.push(x+W*i/n,y,x+W*i/n,y+H)
       if(i)f.push(j-2,j,j-1,j-1,j,j+1)
     }
   }
   const ray=i=>L+(U-L)*i/16
   for(let i=0;i<16;i++){
     const a=ray(i)+.0012,b=ray(i+1)-.0012
     let r=59.23
     for(const R of radii){
       patch(fields,a,b,r,R,2)
       patch(groove,a,b,R,R+.047,2)
       patch(inlay,a,b,R+.047,R+.278,2)
       r=R+.278
     }
     patch(fields,a,b,r,90.4,2)
   }
   for(let i=0;i<=16;i++){
     const a=max(L,ray(i)-.0012),b=min(U,ray(i)+.0012)
     patch(groove,a,a+.000419,59.23,90.4)
     patch(inlay,a+.000419,b,59.23,90.4)
   }
   u.mesh(...fields,u.stone('gate'))
   u.mesh(...inlay,lime)
   u.mesh(...groove,0xa59584)
 }
 function maine(k,u){
   const {box,rod,egg,stone,arc,group,sign,figure,near,far}=u
   const lime=maineSurface(k,u),soot=stone('blue'),gold=k.mat(0xe4b146,.31,.38)
   if(!far){
     const L=-1.174,U=-.331
     if(!near)arc(L,U,59.23,.097,90.4,.097,stone('gate'))
     if(near){
       maineApron(k,u,L,U,lime)
       for(let a of [L+.04,U-.04]){
         let d=a<L+.2?-1:1
         group(0,0,0,Q-a,()=>{
           for(let n=0;n<7;n++){
             let z=62.71+3.73*n
             box(0,.317,z,1.12,.44,3.687,soot)
             box(0,.564,z,1.19,.09,3.716,lime)
           }
           box(0,.85,64.25,1.84,1.51,2.34,soot)
           box(0,1.696,64.25,1.95,.182,2.52,lime)
           sign('merch',0,1.175,63.057,1.671,.523,'MERCHANTS’|GATE','#eee4ca',null,'Georgia',PI)
           for(let n=0;n<5;n++){
             let z=65.86+5.3*n
             box(0,1.09,z,.27,.95,.251,iron)
             if(n<4)for(let y of [.95,1.5])rod(0,y,z,0,y,z+5.33,.041,iron)
             for(let i=1;i<19&&n<4;i++)box(0,1.093,z+i*.279,.03,.866,.03,iron)
           }
           for(let z of [64.25,77.6,86.2]){
             const x=-d*1.41
             rod(x,.084,z,x,4.265,z,.071,iron)
             rod(x,.09,z,x,.73,z,.18,bronze)
             rod(x,4.1,z,x,4.28,z,.211,bronze)
             egg(x,4.58,z,.247,.385,.247,0xffebbe)
             k.night?.light(x,4.58,z,0xffe1b1,1.077,'globe')
             egg(x,4.892,z,.289,.112,.289,bronze)
             rod(x,4.92,z,x,5.138,z,.041,iron)
           }
         })
       }
     }
   }
   group(cx,0,cz,turn,()=>{
     const core=(w,d,y,Y,m,z=0)=>box(0,(y+Y)/2,z,w,Y-y,d,m)
     u.step(function plinth(){
       core(8.12,6.99,.083,.608,soot)
       core(7.86,6.55,.608,1.47,lime)
       core(7.05,6.23,1.47,1.806,lime)
       core(5.27,4.94,1.806,4.63,lime)
       core(5.59,5.03,4.63,4.924,lime)
       core(4.95,4.28,4.924,12.21,lime)
       core(5.36,4.48,12.21,12.43,marble)
       core(5.61,4.78,12.43,12.88,lime)
       core(5.89,4.99,12.88,13.06,marble)
       core(5.32,4.59,13.06,13.31,lime)
       if(near){
         for(let d of side){
           box(3.622*d,1.554,0,.492,.192,5.57,lime)
           box(3.637*d,1.671,0,.547,.074,5.604,0xb8a78c)
           box(3.656*d,1.753,0,.667,.097,5.734,lime)
         }
         // A shallow, continuous footing supports all three groups.
         box(0,1.715,-3.072,3.947,.121,.514,lime)
         box(0,1.797,-3.085,4.054,.072,.591,marble)
       }else if(!far){
          figure(0,1.82,-3.12,3.19,marble,'victory',PI)
          figure(0,1.917,6.097,1.822,lime,'boy')
       }
     })
     if(!far)u.step(function reflectingPool(){maineBasin(k,u,lime,soot)},function lamps(){maineLamps(k,u)})
     if(near)u.step(
       function shoulders(){waveSeat(k,u)},
       function peace(){group(0,2.703,3.15,0,()=>maineGroup(k,u,'peace'))},
       function prow(){group(0,1.987,6.089,0,()=>maineGroup(k,u,'prow'))},
       function courage(){group(-1.616,1.914,3.261,-.062,()=>maineGroup(k,u,'courage'))},
       function fortitude(){group(1.616,1.914,3.261,.071,()=>maineGroup(k,u,'fortitude'))},
       function justice(){group(0,1.826,-2.854,PI,()=>parkSide(k,u,0))},
       function war(){group(1.353,1.826,-2.859,PI+.151,()=>parkSide(k,u,-1))},
       function history(){group(-1.357,1.826,-2.859,PI-.146,()=>parkSide(k,u,1))},
       function engraving(){maineDetail(k,u,lime)}
     )
     if(!far)for(const d of side)u.step(function figures(){
       if(!near)figure(1.028*d,1.964,3.452,3.084,lime,'sailor',d*.297)
       if(!near)figure(1.077*d,1.513,-2.85,2.77,marble,'angel',PI+d*.56)
       group(3.259*d,1.79,0,Q*d,()=>{
         if(near){ocean(k,u,d);return}
         egg(.439,.417,.12,1.238,.426,.574,lime)
         egg(-.515,.867,.313,.473,.839,.414,marble,0,.516)
         egg(-.934,1.605,.361,.243,.323,.253,marble)
         for(let s of side){
           rod(-.656,.99,.22,.311*s,.569,.681,.159,marble)
           rod(.3,.48,.4,1.358,.747,.43+s*.223,.253,lime)
           rod(1.358,.747,.43+s*.223,2.139,.172,.411+s*.22,.176,lime)
         }
       })
     })
     u.step(function gilding(){
       if(near){group(0,13.141,.172,0,()=>chariot(k,u));return}
       core(2.63,2.8,13.31,13.68,gold,-.501)
       figure(0,13.66,.156,3.54,gold,'victory')
       if(!far)for(let s of [-1,0,1])group(s*1.232,13.193,.311,s*.394,()=>{
          egg(0,.582,.31,.505,.457,1.236,gold,-.285)
          egg(0,1.091,1.051,.428,.941,.448,gold,.407)
          egg(0,1.756,1.577,.316,.356,.57,gold,.289)
       })
     })
   })
 }
 // Two site-specific concession carts just inside Merchants’ Gate.
 // Both sit on the level 97 mm apron clear of the four approach paths.
 // Local gate positions are (-10.557, 3.656) and (11.438, 4.034).
 window.CircleStalls=[
   [-1289.1326,-5198.4038,-.30235,0,97,16],
   [-1273.4249,-5183.0028,-1.29735,1,97,35]
 ]
 window.Landmarks||={}
 // Across the fan of Merchants’ Gate. Let visitors keep to the
 // open channel between each concession and the lamp by the basin.
 const gateWalks=[
   [[-2.27,18.644],[-3.19,15.472],[-5.907,10.341],[-7.842,6.076],
      [-7.916,2.667],[-8.951,-.84],[-13.386,-6.814]],
   [[2.211,18.222],[4.411,13.367],[6.331,9.885],[8.253,6.378],
      [8.711,3.937],[8.458,.927],[9.144,-2.049],[11.886,-7.622]]
 ].map(row=>row.map(([x,z])=>[cx+x*cos(turn)+z*sin(turn),cz-x*sin(turn)+z*cos(turn)]))
 window.Landmarks.columbus={...site,phased:true,phaseMid:true,w:162,depth:162,h:24,walls,walk,gateWalks,
   build(k,b,lod=0){
     const u=toolkit(k,lod)
     u.warm('blue','limestone','gardenSoil','gate')
     k.group(b.x,0,b.z,b.ry,()=>u.step(
       function plaza(){fountain(k,u,b)},
       function column(){monument(k,u)},
       function maineMemorial(){maine(k,u)},
       function inscriptions(){
         const map=u.state.inscriptions?.map
         if(u.near&&map)k.prepare?.queueTexture?.(map)
       }
     ))
   }
 }
 // Small survey footprint at the upland edge of Merchants’ Gate.
 window.Landmarks.merchantsGate={...site,phased:true,w:98,depth:184,h:5,bins:['1090981'],
   build(k,b,lod=0){
     const u=toolkit(k,lod),{T,box,group,rod,egg,sign,near,far,stone}=u
     const green=0x1c543d,light=0x386753,glass=k.mat(0x314946,.19,.28)
     u.warm('blue')
     k.group(b.x,0,b.z,b.ry,()=>u.step(function gate(){
       const plinth=stone('blue')
       group(38.18,0,-84.04,-.507,()=>{
         box(0,.004,0,10.19,.139,8.31,plinth)
         box(0,1.714,0,8.21,3.354,6.52,green)
         box(0,3.373,0,8.88,.26,7.16,iron)
         box(0,3.49,0,8.52,.114,6.92,light)
         if(far)return
         for(let i=0;i<4;i++)group(0,0,0,i*Q,()=>{
           const w=i%2?6.52:8.21,z=i%2?4.105:3.26
           box(0,1.82,z+.013,w-.56,1.78,.032,glass)
           box(0,2.93,z+.576,w+.1,.104,1.44,green,0,.41)
           box(0,2.588,z+1.203,w+.1,.185,.114,light)
           box(0,.938,z+.202,w-.22,.127,.492,iron)
           if(!near)return
           for(let j=-3;j<=3;j++){
             let x=j*(w-.42)/6
             box(x,1.518,z+.071,.113,2.934,.126,light)
             box(x,.509,z+.114,.113,.679,.125,green)
             if(j!==3)for(let l=0;l<3;l++)box(x+(l+1)*(w-.42)/24,.514,z+.045,.029,.669,.077,iron)
             if(j<3){
               box(x+(w-.42)/12,2.414,z+.04,(w-.42)/6,.044,.042,light)
               if((j+i)%3===0){
                 box(x+(w-.42)/12,1.784,z+.05,.65,.992,.039,rail)
                 box(x+(w-.42)/12,1.814,z+.077,.55,.8,.027,0x668267)
                 box(x+(w-.42)/12,1.722,z+.097,.34,.246,.021,0xc6ccbe)
               }
             }
           }
           sign('park',0,2.579,z+1.277,w*.582,.236,'CENTRAL PARK   •   INFORMATION','#f5f3df','#28523b','Arial')
         })
         if(near)for(let d of side)for(let n=0;n<2;n++){
           let x=(5.31+n*3.1)*d
           group(x,0,5.86,.07*d,()=>{
             for(let s of side){
               rod(s,.08,-.186,s,.961,-.294,.037,iron)
               rod(s,.08,.203,s,.484,.209,.041,iron)
               rod(s,.454,-.228,s,.454,.207,.041,iron)
             }
             for(let j=0;j<4;j++)box(0,.477,j*.113-.144,2.61,.061,.096,green)
             for(let j=0;j<3;j++)box(0,.659+j*.137,-.203-j*.017,2.61,.117,.055,light,0,-.123)
           })
         }
       })
     }))
   }
 }
 // The towers see the same filtered sky as the camera. At the podium
 // project into the interval between the monument and the 27 m tree
 // ring. Refine against the cached depth once. Keep the interior and
 // the original skyline through uncovered areas and from the galleries.
 function circleGlass(k,s){
   if(k.eco)return
   if(k.viewGlass){
     s.uniforms.dbCenter={value:new k.T.Vector2(...CityGeo.project(site.lon,site.lat))}
     s.fragmentShader=`
       uniform vec2 dbCenter;
       vec3 circleVista(vec3 at,vec3 N,vec3 ray,vec3 image){
         vec2 toHub=dbCenter-at.xz;
         float reach=dot(toHub,N.xz);
         float cosine=dot(N,ray);
         float range=length(at-cameraPosition);
         if(viewStrength<=.001||range>142.||cosine<.136||reach<9.||
            reach>94.||ray.y<-.136||ray.y>.64||abs(N.y)>.21)return image;
         vec3 slope=ray/cosine;
         vec3 tint=vec3(.698,.793,.861);
         vec3 fallback=image/tint;
         float estimate=reach-13.25*smoothstep(24.,49.,reach)*(1.-smoothstep(.21,.475,ray.y));
         vec3 opposite=viewReflect(at,N,slope,estimate,fallback);
         float mask=(1.-smoothstep(92.,142.,range))*smoothstep(.136,.31,cosine);
         mask*=smoothstep(-.136,-.023,ray.y)*(1.-smoothstep(.39,.64,ray.y));
         mask*=1.-smoothstep(84.,94.,reach);
         return mix(image,tint*opposite,.89*mask);
       }
     `+s.fragmentShader
     k.viewGlass.bind(s)
   }
   k.skyProbe?.(s)
 }
 // View-dependent window glass with an analytic skyline, slab edges,
 // grouped offices, louvered mechanical bands and recessed vision lights.
 function facade(k,u,code){
   const {T,cache}=u
   return cache('skin'+code,()=>{
     const mall=code===1,base=new T.MeshStandardMaterial({color:mall?0x41535a:0x263a45,metalness:.27,roughness:.184})
     base.onBeforeCompile=s=>{
       const vars='varying vec2 panel;\nflat varying float dbLot;\n'
       s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         dbLot=floor(dot(position.xz,normal.xz)*1.83+.5);
         panel=uv;`)
       s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 q=(panel+vec2(0.,${mall?'.31':'0.'}))/vec2(${mall?'1.658,6.35':'1.534,3.764'});
         vec2 cell=floor(q),p=fract(q),e=abs(p-.5);
         float a=fract(sin(dot(cell,vec2(37.333,11.145)))*363.12);
         float office=fract(sin(dot(floor(q*vec2(.29,.72)),vec2(17.139,5.111)))*367.433);
         vec3 d=normalize(vViewPosition);
         vec3 R=inverseTransformDirection(reflect(-d,normal),viewMatrix);
         R.y+=.002*(a-.5)+.012*(e.y-.28)*(.48+a);
         R.x+=.009*e.x*(office-.65);
         float theta=atan(R.z,R.x),band=floor(theta*17.778);
         float seed=fract(sin(band*27.112)*43.041);
         float v=R.y+.006*cos(R.z*183.)-seed*.009;
         float hedge=sin(R.x*78.)+.61*sin(R.z*173.);
         float g=sin(R.z*7.+v*12.)+.73*cos(R.x*11.+v*22.)+.27*sin(v*37.+R.z*30.);
         vec3 sky=mix(vec3(.334,.505,.724),vec3(.044,.147,.281),smoothstep(.08,.89,v));
         sky=mix(sky,vec3(.721,.769,.801),.186*smoothstep(.25,1.78,g));
         #ifdef NY_SKY_AVAILABLE
           if(R.y>.024&&nySkyGain>.0){
             vec3 field=nySky(R,sky,2.61);
             field=mix(field,vec3(dot(field,vec3(.22,.65,.13))),.381);
             sky=mix(sky,field*vec3(.641,.702,.757),.576);
           }
         #endif
         float edge=.063+.42*seed*seed+.14*smoothstep(.2,.56,R.x);
         float windows=.063*step(.74,fract(theta*114.))+.081*step(.77,fract(v*34.));
         vec3 bldg=mix(vec3(.043,.073,.083),vec3(.221,.195,.162),seed*.7)+windows;
         bldg=mix(vec3(.022,.052,.037)+.027*hedge,bldg,smoothstep(.034,.073,v+.016*hedge));
         vec3 reflected=mix(bldg,sky,smoothstep(edge-.003,edge+.003,v));
         #ifdef CITY_INTERIOR
           reflected=nxOutside(reflected);
         #endif
         #ifdef CITY_VIEW_GLASS
           vec3 N=normal*mat3(viewMatrix);
           vec2 bow=(p-.5)*(1.-4.*e.yx*e.yx);
           vec3 ray=R+vec3(N.z*bow.x,bow.y,-N.x*bow.x)*.017;
           reflected=circleVista(cameraPosition-vViewPosition*mat3(viewMatrix),N,ray,reflected);
         #endif
         reflected*=.813+.089*office+.106*a;
         vec2 aa=min(fwidth(q)*.49,vec2(.145));
         vec2 rim=smoothstep(vec2(.469,.471)-aa,vec2(.496,.497)+aa,e);
         float sill=smoothstep(.367-aa.y,.374+aa.y,e.y);
         float blind=step(.59,office)*smoothstep(.62-.54*a,.68-.54*a,p.y);
         float tile=clamp(.92-(d.y*.88),.28,.98);
         float strip=1.-smoothstep(.012,.037+aa.y,abs(fract(p.y+.206*d.y*tile)-.628));
         vec3 interior=mix(vec3(.019,.027,.036),vec3(.137,.124,.096),blind);
         interior+=vec3(.21,.178,.132)*strip*step(.63,a);
         float corner=mix(.096,.36,smoothstep(.82,.991,a));
         vec3 glint=mix(reflected,interior,corner);
         ${mall?`
         // Shadow returns and warm light in the curved retail ribbon.
         float rail=min(abs(p.y-.534),abs(p.y-.211));
         float transit=1.-smoothstep(.005,.012+aa.y,rail);
         float bay=fract(sin(dot(floor(q*vec2(.333,1.)),vec2(89.43,193.64)))*104.21);
         float reveal=smoothstep(.209,.343,p.y)*(1.-smoothstep(.726,.856,p.y));
         glint*=vec3(.661,.738,.812)*(.668+.203*reveal+.128*bay);
         glint+=vec3(.312,.207,.09)*strip*(.293+.61*office);
         glint=mix(glint,vec3(.044,.052,.063),.628*transit);
         `:`
         // Paired vertical fins and the brushed equipment louvers below
         // the crowns, kept angular even in the long-distance mesh.
         float fin=1.-smoothstep(.012,.03+aa.x,abs(fract(q.x*.25)-.5));
         if(panel.y>194. && panel.y<222.)glint+=vec3(.127,.148,.156)*fin;
         float core=max(1.-smoothstep(.88,1.06,abs(panel.y-104.13)),1.-smoothstep(.5,1.68,abs(panel.y-193.16)));
         glint=mix(glint,vec3(.054,.073,.081)+.026*sin(panel.y*25.),core*.88);
         `}
         glint*=1.-sill*.204;
         vec3 sash=mix(vec3(.034,.052,.058),vec3(.276,.306,.332),step(.49,p.x)*.42);
         #ifdef CITY_INTERIOR
           if(nxCycle.x>.0||nxCycle.y>.0){
             sash=nxOutside(sash);
             // Retail below the office slabs, quieter residential tiers
             // above. Keep the mechanical joints dark and light the fins.
             vec3 bulb=nxTenancy(q,dbLot,${mall?'.697':'1.-.96*step(105.21,panel.y)'},fwidth(q));
             vec3 light=bulb*(.831-.294*blind+.427*strip)*(1.-.803*sill);
             ${mall?`
             float crown=step(221.4,panel.y);
             light=mix(light+nxRetail.x*vec3(.196,.115,.054),vec3(.053,.134,.213)*(.513+.82*strip),crown);
             `:`
             light*=1.-core;
             if(panel.y>194.)light+=fin*vec3(.036,.082,.116)*smoothstep(194.,221.,panel.y);
             `}
             glint=mix(glint,reflected*.913+light,nxCycle.y);
           }
         #endif
         outgoingLight=mix(outgoingLight*.277+glint*${mall?'.559':'.609'},sash,max(rim.x,rim.y)*.81);
         #include <opaque_fragment>`)
       circleGlass(k,s)
       k.night?.emission(s)
     }
     base.customProgramCacheKey=()=> 'columbus-glass-'+code+'-'+!!k.viewGlass
     return base
   })
 }
 const base=[[-77.62,-57.52],[-164.59,-57.54],[-164.7,70],[-15.69,70.07],[-15.69,66.62],[-24.99,65.44],[-23.66,61.73],[-29.17,59.35],[-32.71,57.48],[-36.16,55.41],[-39.45,53.12],[-42.61,50.62],[-45.58,47.96],[-48.42,45.1],[-51.06,42.11],[-54.68,37.28],[-56.82,33.91],[-59.69,28.63],[-61.31,24.95],[-62.68,21.2],[-63.85,17.34],[-64.72,13.44],[-69.32,13.37],[-68.9,-13.28],[-64.72,-13.23],[-60.17,-27.28]]
 const rise=[[[-160.46,-12.98],[-98.85,-12.96],[-95.89,-19.4],[-80.07,-52.67],[-151.43,-52.67],[-151.44,-44.82],[-160.44,-44.82]],[[-160.47,13.23],[-160.51,44.86],[-157.55,44.85],[-157.55,54.36],[-60.85,54.4],[-91.37,17.93],[-96.7,13.24]]]
 const towers=[[[-157.12,-44.81],[-140.06,-12.97],[-112.03,-12.96],[-130.25,-48.34],[-151.44,-48.35],[-151.44,-44.82]],[[-123.17,13.24],[-106.1,45.09],[-100.28,45.09],[-98.66,48.25],[-72.87,49.05],[-91.37,17.93],[-96.7,13.24]]]
 const crowns=[[[-157.12,-44.81],[-140.06,-12.97],[-112.03,-12.96],[-130.69,-44.8]],[[-123.17,13.24],[-106.1,45.09],[-78.03,45.1],[-96.7,13.24]]]
 // 10 Columbus Circle, BIN 1026318. Frames through a 26 by 45 m cable
 // net of 2.14 x 1.22 m panels, per schlaich bergermann partner.
 // https://www.sbp.de/en/project/time-warner-center/
 // Exterior and roof volumes follow the surveyed hull and stepped tiers.
 // Interior adjacencies follow the Shops directory and architectural
 // photographs. Shop depths, display contents and fittings are inferred.
 // https://www.theshopsatcolumbuscircle.com/directory-and-map/
 const shopHeading=atan2(26.65,.42),cs=cos(shopHeading),ss=sin(shopHeading)
 const lobby=.422,gallery=6.422,riseStart=10.61,riseEnd=21.31
 const doorway=(u)=>min(abs(u-3.5),abs(u+3.5),abs(u-10.58),abs(u+10.58),abs(u))<1.021
 function shoe(x,z){
   const q=x+69.11,p=z-.045
   return [cs*q-ss*p,-ss*q-cs*p]
 }
 function ramp(d){return lobby+6*max(0,min(1,(d-riseStart)/(riseEnd-riseStart)))}
 function galleryFront(x){return 21.55+.0056*x*x}
 function shopsWalk(x,z,eye){
   if(x> -59||x< -98.7||abs(z)>15.1)return
   const [u,d]=shoe(x,z),r=abs(u)
   if(r>13.29||d< -9.48||d>28.61)return
   if(d< -3.54)return .107+(lobby-.107)*(d+9.48)/5.94
   if(d>=riseStart&&d<riseEnd&&abs(r-9.54)<1.34)return ramp(d)
   if(d>=riseEnd&&eye>gallery-.76&&(d>=galleryFront(u)||abs(r-9.54)<1.39))return gallery
   return lobby
 }
 function shopsBlock(x,z,eye){
   if(x> -15||x< -165||z< -58||z>71)return false
   const [u,d]=shoe(x,z),r=abs(u)
   if(r>13.32||d< -9.48||d>28.6)return CityGeo.contains(base,x,z)
   if(d< -1.02){
     if(r>13.07&&d> -4.64)return true
     return r>1.6&&abs(d+6.33)<.31&&abs(u-2.76*Math.round(u/2.76))<.317&&r<11.46
   }
   if(abs(d)<.64)return !doorway(u)
   if(d<0)return false
   if(r>11.426&&d>1.11&&d<14.66||r>12.63||d>28.27)return true
   const gap=abs(r-9.54)
   if(d>=riseStart-.67&&d<=riseEnd+1.114){
     if(gap>.936&&gap<1.69)return true
     if(d>riseStart+.023&&d<riseEnd+.117&&gap<.119)return true
     if(gap<.936)return false
   }
   if(eye>gallery-.51&&d>=riseEnd)return d<galleryFront(u)+.25||d>26.865||r>11.438
   if(d>20.026&&r<7.54)return true
   if(d>=riseEnd&&r>7.3)return true
   if(d>7.33&&d<16.39&&abs(r-4.28)<1.461)return true
   return false
 }
 function atriumMaterials(k,u){
   const {T,cache}=u
   return cache('shopMaterials',()=>{
     const lamp=new T.MeshBasicMaterial({color:0xffefc7})
     lamp.userData.noShadow=true
     const milk=new T.MeshStandardMaterial({color:0xc9dadd,metalness:.18,emissive:0x65655b,roughness:.317})
     const glass=new T.MeshBasicMaterial({color:0xbecfda,transparent:true,opacity:.175,depthWrite:false,side:T.DoubleSide})
     glass.forceSinglePass=true;glass.userData.noShadow=true
     glass.customProgramCacheKey=()=>'db-sky-'+!!k.viewGlass
     glass.onBeforeCompile=sh=>{
       sh.vertexShader='varying vec3 wind; varying vec3 obs;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         wind=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
         obs=mat3(modelMatrix)*normal;
       `)
       sh.fragmentShader='varying vec3 wind; varying vec3 obs;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
         vec3 V=normalize(wind),R=reflect(V,normalize(obs));
         float v=atan(R.x,R.z),b=floor(29.*v);
         float h=.05+.43*pow(fract(sin(1.545*b)*432.7),1.5);
         float low=smoothstep(.12,.14,R.y);
         float p=sin(R.x*9.83)*sin(R.y*17.6)+.4*sin(R.x*22.-R.y*16.9);
         vec3 sky=mix(vec3(.401,.57,.747),vec3(.918,.927,.941),smoothstep(.16,.7,p));
         float rail=step(.886,fract(132.*v))*.43+step(.873,fract(R.y*41.6))*.42;
         vec3 scene=mix(vec3(.066,.101,.071),vec3(.166,.195,.213)+rail*.232,low);
         #ifdef NY_SKY_AVAILABLE
           if(R.y>.024&&nySkyGain>.0)sky=mix(sky,nySky(R,sky,1.86)*vec3(.818,.903,.975),.535);
         #endif
         scene=mix(scene,sky,smoothstep(h-.001,h+.004,R.y));
         #ifdef CITY_INTERIOR
           scene=nxOutside(scene);
         #endif
         #ifdef CITY_VIEW_GLASS
           vec3 N=faceforward(normalize(obs),V,obs);
           scene=circleVista(wind+cameraPosition,N,R,scene);
         #endif
         float f=1.-abs(dot(normalize(obs),V));
         diffuseColor=vec4(scene,.136+.438*f*f);
       `)
       circleGlass(k,sh)
       k.night?.emission(sh)
     }
     const floor=new T.MeshStandardMaterial({color:0xe2d4c3,roughness:.198,metalness:.07,emissive:0x403a35})
     floor.customProgramCacheKey=()=>'db-marble'
     floor.onBeforeCompile=sh=>{
       sh.vertexShader='varying vec2 q;varying vec3 dir;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          q=uv; dir=position-cameraPosition;
       `)
       sh.fragmentShader='varying vec2 q;varying vec3 dir;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 tile=abs(fract(q/1.219)-.5),d=fwidth(q)*.56;
          float j=max(smoothstep(.493-d.x,.5+d.x,tile.x),smoothstep(.493-d.y,.5+d.y,tile.y));
          float angle=1.61779;
          vec3 v=normalize(dir);
          vec2 R=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v.xz;
          vec2 pos=q+vec2(0.,13.86);
          vec2 reach=(vec2(12.8,13.86)-pos*sign(R))/max(abs(R),vec2(.0001));
          float t=min(reach.x,reach.y);
          float height=max(0.,t*-v.y),x=pos.x+R.x*t,y=pos.y+R.y*t;
          float s=reach.y<reach.x?x:y;
          float frames=smoothstep(.026,.109,abs(fract(s*.347)-.5));
          float shadow=smoothstep(.16,.47,abs(fract(s*.1144)-.5));
          vec3 reflection=mix(vec3(.162,.148,.134),vec3(.656,.542,.396),frames*shadow);
          if(reach.y<reach.x&&y>0.)reflection=vec3(.369,.484,.515)+.212*frames;
          #ifdef CITY_INTERIOR
            if(reach.y<reach.x&&y>0.)reflection=nxOutside(reflection)+vec3(.238,.149,.069)*frames*nxCycle.x;
          #endif
          float strips=1.-smoothstep(.0,.06,abs(fract(height/5.981)-.29));
          float stone=sin(4.*q.y+2.*q.x+sin(3.2*q.x+1.49*q.y))+.35*sin(q.y*23.+q.x*8.);
          float light=exp(-.17*max(0.,height));
          float ao=1.-.44*exp(-3.*abs(abs(q.x)-11.767))-.32*exp(-3.*abs(q.y+20.3));
          vec3 result=mix(outgoingLight+.07*light,reflection+.29*strips,.16+.34*pow(max(0.,1.+v.y),3.))*ao;
          outgoingLight=result*(1.-j*.198+.024*stone);
          #include <opaque_fragment>
       `)
       k.night?.emission(sh)
       k.night?.ground(sh)
     }
     const atlas=k.tex(1536,1024,()=>{}),posters=new T.MeshBasicMaterial({map:atlas,alphaTest:.134})
     posters.userData.noShadow=true
     const lettering={}
     function word(text,x,y,z,w,h,ink='#f3f1eb',fill='#18232b',font='Georgia',angle=0,tilt=0){
       let geom=lettering[text]
       if(!geom){
         const i=Object.keys(lettering).length
         if(i>=32)throw Error('Columbus sign atlas full')
         const U=(i%4)*384,V=(i>>2)*128,c=atlas.image.getContext('2d')
         c.save()
         c.translate(U+3,V+3)
         if(fill){c.fillStyle=fill;c.fillRect(0,0,378,122)}
         c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
         const lines=text.split('|')
         for(let j=0;j<lines.length;j++){
           c.font=(font==='Arial'?'600 ':'')+(lines.length===1?81:48)+'px '+font
           c.fillText(lines[j],189,61+(j-(lines.length-1)/2)*53,351)
         }
         c.restore()
         atlas.needsUpdate=true
         geom=lettering[text]=new T.PlaneGeometry(1,1)
         const a=geom.attributes.uv
         for(let j=0;j<4;j++)a.setXY(j,(U+3+a.getX(j)*378)/1536,1-(V+3+(1-a.getY(j))*122)/1024)
       }
       k.add(geom,posters,new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,angle,0,'YXZ')).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
     }
     return {glass,lamp,milk,floor,word,atlas}
   })
 }
 function shopsLobby(k,u,w){
   const {T,box,group,rod,plane,egg,near,mesh,stone,cache}=u
   const dark=0x24292a,trim=0x7a8180,brass=0xab865a,silver=0xccc9c2,claret=0x622b21,black=0x1d2020
   const limestone=stone('shops-stone')
   if(!near){
      box(0,22, -9,27,44,1,0x464c4f)
      box(0,5.4,2.1,w,.364,4.2,0x8b8880)
      for(let i=-5;i<=5;i++)box(i*2.14,22,0,.072,45,.07,silver)
      for(let i=0;i<24;i++)box(0,5.5+i*1.63,0,w,.067,.084,trim)
      return
   }
   const {glass,lamp,milk,floor,word}=atriumMaterials(k,u)
   const warm=cache('retail-warm',()=>new T.MeshStandardMaterial({color:0xf0dbb4,emissive:0x694124,roughness:.54}))
   const floorTile=(x,z,width,length,y)=>{
     const l=x-width/2,r=x+width/2,a=z-length/2,b=z+length/2
     mesh([l,y,a,r,y,a,r,y,b,l,y,b],[l,a,r,a,r,b,l,b],[0,2,1,0,3,2],floor)
   }
   const runner=(x,z,y,a,b)=>box(x,y,z,a,.011,b,0x464a46)
   u.step(function canopy(){
     // Thin inclined apron between the sidewalk and level stone vestibule.
     mesh([-13.27,.107,9.48,13.27,.107,9.48,13.27,lobby,3.54,-13.27,lobby,3.54],[-13.27,9.48,13.27,9.48,13.27,3.54,-13.27,3.54],[0,1,2,0,2,3],limestone)
     box(0,.059,1.768,26.58,.726,3.543,limestone)
     for(const s of side){
       mesh([13.26*s,.107,9.48,13.26*s,lobby,3.54,13.26*s,-.12,3.54,13.26*s,-.12,9.48],[0,0,6,0,6,.6,0,.6],s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],limestone)

     }
     for(let i=-4;i<=4;i++){
        if(!i)continue
        const x=i*2.76
        rod(x,.21,6.33,x,1.03,6.33,.163,trim,12)
        rod(x,1.021,6.33,x,1.063,6.33,.165,silver,12)
        rod(x,.291,6.33,x,.339,6.33,.182,dark,12)
     }
     // Vestibule and steel header. Open center door and four clear passages.
     box(0,3.673,-.07,w,.259,.31,trim)
     for(let i=-2;i<=2;i++)k.night?.light(i*5.069,3.52,1.583,0xffdeb2,1.328,'wash')
     box(0,5.484,-.085,w,.304,.333,trim)
     plane(0,4.581,-.079,w,1.591,glass)
     for(let j=-6;j<=6;j++){
        const q=j*2.14
        box(q,4.6,.026,.097,1.921,.211,silver)
     }
     for(let j of [-1,1]){
       for(let x of [1.181,2.203,4.804,5.375,8.765,9.248,11.929,12.928]){
         box(j*x,2.025,0,.11,3.417,.299,trim)
         box(j*x,2.015,.165,.064,3.316,.047,silver)
       }
       for(let x of [1.651,5.115,7.07,9.039,12.44]){
         const a=x===7.07?3.331:x===5.115||x===9.039?.464:.969
         plane(j*x,1.985,-.016,a,3.114,glass)
         box(j*x,.509,.028,a,.17,.142,dark)
         box(j*x,1.542,.044,a,.068,.117,silver)
       }
       for(let x of [3.5,10.58])for(let d of side){
          group(j*x+d*1.211,0,0,-d*Q,()=>{
            box(.584*d,1.971,0,1.112,3.12,.061,glass)
            for(let y of [.516,3.45])box(.584*d,y,.004,1.16,.103,.116,trim)
            box(1.131*d,1.981,0,.088,3.111,.102,trim)
            box(.951*d,1.565,.116,.056,.842,.064,brass)
          })
       }
       word('10  COLUMBUS|CIRCLE',j*7.04,2.493,.124,1.84,.64)
       for(let i=0;i<5;i++)box(7.078*j,1.56+i*.11,.117,.91,.015,.02,silver)
     }
     // Laminated canopy, twelve bays and articulated glass clamps above.
     for(let i=-6;i<=6;i++){
        box(i*2.14,5.483,2.12,.116,.193,4.55,dark)
        box(i*2.14,5.399,2.12,.214,.054,4.55,silver)
     }
     for(let j=0;j<=4;j++){
       box(0,5.546,.068+1.061*j,25.827,.104,.115,trim)
       if(j<4)box(0,5.573,.601+j*1.061,25.714,.069,.99,milk)
     }
     box(0,5.576,4.401,25.931,.164,.126,trim)
     for(let i=-4;i<=4;i++)box(i*2.927,5.776,4.345,.074,.454,.081,trim)
     word('D E U T S C H E   B A N K    C E N T E R',0,6.153,4.416,26.43,1.22,'#dedcd7',null,'Arial')
   })
   u.step(function cableNet(){
     // Lobby cable net. Fixed rear truss and acoustic window above the soffit.
     plane(0,25.661,-.064,26.276,39.86,glass)
     for(let j=-6;j<=6;j++){
       const x=j*2.14
       box(x,25.75,-.192,.039,40.811,.038,dark)
       box(x,25.75,-.153,.026,40.708,.03,rail)
       for(let i=0;i<32;i++){
          const y=6.185+i*1.223
          box(x,y,-.153,.112,.124,.156,silver)
          if(i<10)box(x,y,-.048,.056,.061,.063,shade)
       }
     }
     for(let i=0;i<32;i++)box(0,6.185+i*1.223,-.139,26.52,.034,.041,trim)
     for(let s of side)box(13.042*s,23,-.221,.491,46,.596,trim)
     box(0,43.78,-.537,26.54,4.562,.49,0xb5c6cf)
     for(let i=-6;i<=6;i++){
        box(i*2.139,43.77,-.195,.109,4.54,.128,rail)
        if(i<6)box(i*2.139+1.07,43.87,-.234,.097,4.681,.088,trim,0,0,i%2?.456:-.456)
     }
   })
   u.step(function hall(){
     // A clean, walkable hall below the Jazz at Lincoln Center volume.
     floorTile(0,-14.514,26.595,29.034,lobby)
     box(0,lobby-.41,-14.508,26.57,.814,29.03,dark)
     box(0,lobby+.013,-1.217,25.638,.019,2.412,0x272b30)
     for(let s of side){
       const x=s*6.098
       word('THE SHOPS|AT COLUMBUS CIRCLE',x,lobby+.029,-1.286,4.191,.975,'#b0aa97',null,'Georgia',0,-Q)
       runner(x,-10.461,lobby+.0061,.315,15.97)
       runner(12.107*s,-11.845,lobby+.0061,.638,18.762)
       runner(s*9.3,-20.012,lobby+.0061,5.643,.375)
       for(let j=0;j<6;j++)box(9.126*s,lobby+.006,-4.2-j*2.456,5.386,.009,.189,marble)
       box(6.11*s,lobby+.007,-2.61,12.176,.011,.287,0x3a554a)
     }
     for(let i=0;i<15;i++){
        const x=(i-7)*.779
        mesh([x-.38,lobby+.008,-18.04,x+.38,lobby+.008,-18.04,x+.38,lobby+.008,-17.282],[0,0,0,1,1,1],[0,2,1],i%2?0x346053:0x456359)
     }
     box(0,14.393,-28.697,26.67,28.445,.431,dark)
     for(const s of side)box(s*13.183,15.167,-14.46,.38,31,28.975,0x473d39)
   })
   // Present a smaller version of the twin glazed kiosks at the actual
   // basement opening. The grocery level is not part of this walk.
   for(let s of side)group(s*4.28,0,-11.862,0,()=>u.step(function kiosk(){
      const p=0x572720
      box(0,.634,0,2.442,.426,7.652,claret)
      box(0,1.291,0,.483,1.55,6.125,p)
      for(let d of side){
        rod(0,.436,d*3.161,0,3.084,d*3.161,1.209,claret,16)
        rod(0,3.063,d*3.161,0,3.284,d*3.161,1.249,trim,16)
        word(s<0?'MONICA RICH|KOSANN':'LA MAISON|DU CHOCOLAT',0,2.33,d*4.381,1.372,.473,'#f9e9cb',null,'Arial',d>0?0:PI)
        plane(1.174*d,1.914,0,5.018,2.274,glass,d*Q)
        box(d*1.18,2.984,0,.112,.047,4.419,lamp)
        k.night?.light(d*1.591,2.847,0,0xffdfa8,.944,'wash')
        box(d*1.124,.802,0,.166,.084,4.643,brass)
        rod(0,2.73,d*3.161,0,2.778,d*3.161,1.223,brass,16)
        rod(0,.527,d*3.161,0,.66,d*3.161,1.237,dark,16)
      }
      box(0,3.166,0,2.481,.235,6.361,trim)
      box(0,3.297,0,2.444,.063,6.211,milk)
      // Ribbed bronze caps frame the frosted glass roofs.
      for(let d of side)box(d*1.173,3.331,0,.061,.059,6.272,brass)
      for(let z=-3;z<=3;z++)box(0,3.332,z,2.483,.051,.043,silver)
      for(let i=-2;i<=2;i++){
        box(0,1.959,i,2.435,2.23,.039,brass)
        if(i===2)continue
        for(let j=0;j<3;j++){
           const y=.969+j*.668
           box(0,y,i+.493,2.216,.044,.968,silver)
           box(0,y+.568,i+.493,1.824,.052,.801,lamp)
           for(let d of side)for(let n=0;n<3;n++){
             const z=i+.212+n*.269,h=.174+.087*cos(i*j+n)
             box(d*.79,y+.024+.5*h,z,.359,h,.227,[0xe0d4bf,0x693f32,0xb19561,0x824932][(i+j+n+4)%4])
             if(!k.eco){
               box(d*.79,y+.038+h,z,.369,.026,.228,n===1?trim:brass)
               if(s<0&&n===1){
                  box(d*.898,y+h+.114,z,.169,.146,.147,0x4c4141,0,0,d*.217)
                  rod(d*.943,y+h+.116,z,d*.979,y+h+.116,z,.047,brass,8)
               }
               if(s>0||n!==1)box(d*.79,y+.041+h*.5,z,.377,h+.051,.029,n===0?silver:0x8e6c4b)
             }
           }
        }
      }
   }))
   function display(span,name,i,clothing){
      const length=span-.134
      box(0,2.681,-1.213,length,5.316,.265,i%2?0x4d3d32:0x362d2a)
      box(0,.266,-.598,length,.492,1.22,black)
      box(0,4.824,-.59,length,.87,1.272,i%3?0x473731:0x242726)
      box(0,4.33,-.411,length,.085,.43,lamp)
      box(0,.646,-.942,length,.058,.166,lamp)
      box(0,4.184,-.084,length,.032,.164,brass)
      box(0,.554,-.642,length,.093,1.35,brass)
      word(name,0,4.839,.092,min(length*.86,6.75),.686,'#fffde7',null,'Arial')
      plane(0,2.448,.044,length,3.756,glass)
      const count=Math.floor(length/1.69),step=length/count
      for(let n=0;n<count;n++){
         const x=step*(n+.5-count*.5)
         box(x-step*.5,2.44,.058,.046,3.765,.051,trim)
         if(i<2){
           box(x,2.481,-1.017,step-.112,3.491,.114,(n+i)%3?warm:0x75645a)
           box(x,3.764,-.93,step-.104,.038,.164,brass)
           box(x,3.639,-.858,step-.127,.083,.123,milk)
         }
         if(i<2&&clothing){
           box(x,.757,-.536,1.239,.338,.756,0xcdbca6)
           const cloth=[0x34505b,0xaa7148,0xe7c594,0xa76e66,0x9a9e96,0x494249][(i*2+n+6)%6]
           if(n%3===0){
              for(let y of [1.14,1.969,2.751]){
                box(x,y,-.66,step*.83,.059,.636,brass)
                for(let d of side)box(x+d*.289,y+.167,-.59,.375,.281,.324,d<0?claret:cloth)
              }
           }else{
              for(let d of side){
                box(x+d*.114,1.364,-.52,.141,.879,.16,dark)
                box(x+d*.114,.981,-.46,.154,.109,.294,black)
                box(x+d*.312,2.116,-.51,.106,.588,.12,cloth,0,0,d*.218)
              }
              box(x,2.093,-.518,.509,.715,.242,cloth)
              box(x,2.353,-.38,.121,.195,.043,0xe5ded1)
              box(x,2.094,-.379,.03,.554,.021,brass)
              egg(x,2.608,-.518,.108,.161,.124,silver)
           }
         }else{
           const palette=[0x805844,0xddb776,0xd0c4b0,0x616278,0xd08a6b,0x32424d]
           box(x,2.406,-.825,step*.79,3.262,.1,i===2?warm:palette[(n+i)%6])
           box(x,1.394,-.622,step*.719,.158,.811,dark)
           box(x,1.849,-.596,.662,.829,.419,palette[(n+i+1)%6])
           box(x,3.817,-.472,.356,.075,.28,lamp)
         }
      }
   }
   for(let i=0;i<4;i++)u.step(function retailLevel(){
      const y=lobby+i*6
      for(let s of side){
         const name=(s<0?['alo','EILEEN FISHER','H&M','PER SE']:['BOSS','HUGO BOSS','J.CREW','MASA'])[i]
         group(s*11.739,y,-7.15,-s*Q,()=>display(13.37,name,i,true))
         box(12.045*s,y+5.651,-7.151,1.78,.632,13.744,milk)
         box(11.18*s,y+5.339,-7.151,.158,.113,13.794,trim)
         box(12.694*s,y+4.187,-14.617,.72,8.371,.947,limestone)
         for(let n=0;n<6;n++)box(12.36*s,y+5.911,-1.72-n*2.254,.881,.096,.058,trim)
         if(i>0){
           box(11.361*s,y+.454,-7.24,.095,1.043,13.44,glass)
           box(11.362*s,y+.984,-7.24,.088,.064,13.56,silver)
           box(12.62*s,y+2.53,-20.95,.57,5.35,11.78,0x4d4440)
           for(let j=0;j<5;j++){
             const z=-16.21-2.62*j
             box(12.22*s,y+2.5,z,.219,4.221,2.413,j%2?0x795441:0x673c2f)
             box(12.004*s,y+4.641,z,.351,.154,2.415,warm)
             box(12.081*s,y+2.672,z-1.07,.109,4.006,.052,brass)
             if(j%2){
               box(12.059*s,y+2.592,z,.189,2.522,1.328,black)
               box(11.927*s,y+2.605,z,.086,2.367,1.174,milk)
               word(j===1?'10  COLUMBUS|CIRCLE':'JAZZ AT|LINCOLN CENTER',11.821*s,y+2.661,z,1.082,.632,'#322022',null,'Arial',-s*Q)
             }
           }
           box(12.251*s,y+5.452,-20.889,.843,.603,12.315,milk)
           box(11.884*s,y+5.093,-20.889,.235,.072,12.315,lamp)
         }else{
           box(12.84*s,2.989,-21.062,.446,5.38,12.73,limestone)
           box(12.591*s,2.23,-18.107,.146,3.618,3.8,black)
           word('JAZZ AT|LINCOLN CENTER',12.469*s,2.511,-18.128,3.164,.978,'#ffe4be',null,'Arial',-s*Q)
         }
      }
   })
   // Two of the angled steel flights beside the piano nobile. Grooved
   // treads and handrails follow the same profile as both walk surfaces.
   for(const s of side)group(9.54*s,0,0,0,()=>u.step(function escalator(){
      const run=riseEnd-riseStart,L=hypot(run,6),angle=atan2(6,run),z=-(riseEnd+riseStart)/2
      box(0,2.982,z,2.708,.613,L+.122,dark,0,angle)
      for(let j=0;j<34;j++){
         const d=riseStart+(j+.5)*run/34,y=ramp(d)
         box(0,y-.11,-d,2.242,.207,run/34+.006,0x676a68)
         box(0,y-.009,-d+.116,2.228,.019,.045,0xbb9c5f)
         if(!k.eco)for(let v of [-.099,-.029,.047])box(0,y-.003,-d+v,2.218,.009,.019,0x353636)
      }
      for(let x of [-1.186,0,1.186]){
        box(x,3.824,z,.062,.968,L-.322,glass,0,angle)
        box(x,3.492,z,.177,.331,L,trim,0,angle)
        box(x,4.452,z,.111,.081,L,dark,0,angle)
        for(let d of [riseStart,riseEnd]){
          const y=ramp(d)
          box(x,y+.489,-d,.116,1.026,.112,trim)
          box(x,y+.971,-d,.133,.121,.373,black)
          const sign=d===riseEnd?-1:1
          for(let j=0;j<5;j++){
            const t=PI*j/5,T=t+PI/5
            rod(x,y+.714+.256*cos(t),-d+sign*(.17+.236*sin(t)),
                x,y+.714+.256*cos(T),-d+sign*(.17+.236*sin(T)),.059,black,6)
          }
        }
      }
      box(0,6.132,-21.85,2.707,.571,1.236,milk)
      for(let end of [false,true]){
         const y=end?gallery:lobby,z=end?-21.713:-10.082
         box(0,y+.025,z,2.299,.039,.934,trim)
         for(let x of [-.981,-.174,.174,.981]){
           box(x,y+.052,z,.076,.023,.911,brass)
           box(x,y+.066,z+(end?-.422:.422),.084,.021,.075,end===(x>0)?0x677564:0x97372d)
         }
      }
      for(let d of side)box(1.255*d,6.92,-21.81,.086,1.121,.91,trim)
      group(0,0,-21.292,0,()=>{
        box(0,2.033,0,2.452,4,.309,dark)
        word(s>0?'2     ↑':'↑     2',0,3.19,.202,1.481,.796)
      })
   }))
   u.step(function retailShelves(){
     // Williams Sonoma's pale portal, two sides of retail and small
     // illuminated products below curving stacked gallery fascia.
     box(0,3.034,-21.437,14.818,5.35,.812,marble)
     box(0,2.79,-20.979,10.2,4.128,.122,claret)
     box(0,2.681,-20.898,9.826,3.854,.109,0x684638)
     word('WILLIAMS–SONOMA',0,5.202,-20.981,8.42,.643,'#251e17',null,'Georgia')
     for(let i=-4;i<=4;i++){
       const x=1.059*i
       box(x,2.686,-20.78,.055,3.882,.073,brass)
       if(abs(i)<2)continue
       for(let j=0;j<4;j++){
         const y=1.16+.786*j
         box(x,y,-20.63,.921,.054,.39,j===3?lamp:silver)
         for(let d of side){
           const t=x+.203*d
           rod(t,y,-20.604,t,y+.238,-20.605,.168,j%2?bronze:0xd7ba96,8)
           box(t,y+.235,-20.604,.361,.046,.336,rail)
         }
       }
     }
     plane(0,2.638,-20.367,9.776,3.947,glass)
     box(0,1.821,-20.422,3.41,2.786,.173,0x413638)
     box(0,3.248,-20.272,3.457,.105,.141,trim)
     box(0,.573,-20.274,3.445,.281,.153,dark)
     for(let s of side){
        box(s*.172,1.724,-20.184,.033,.857,.121,brass)
        box(s*.756,2.452,-20.287,.535,.486,.028,marble)
        word('KITCHEN  |  HOME',s*.756,2.451,-20.258,.498,.323,'#433932',null,'Arial')
     }
     for(let x of [-1.63,0,1.63])box(x,1.856,-20.211,.055,2.847,.051,brass)
     for(let s of side){
        box(s*5.86,2.129,-20.944,1.164,2.964,.178,dark)
        box(s*5.86,2.129,-20.842,.963,2.672,.045,milk)
        word('KITCHEN  |  HOME',s*5.86,2.167,-20.806,.876,.722,'#433932',null,'Arial')
        box(s*11.97,12.136,-24.949,.676,23.264,.861,limestone)
     }
     floorTile(0,-25.262,25.46,6.276,gallery)
     for(let s of side){
        for(let x of [7.65,11.65]){
          const w=x<9?.84:1.481
          box(x*s,6.086,-21.945,w,.641,.974,milk)
          box(x*s,6.931,-21.443,w,1.042,.066,glass)
          box(x*s,7.473,-21.447,w,.058,.113,brass)
        }
     }
   })
   for(let i=0;i<3;i++)u.step(function galleryLevel(){
     const y=gallery+6.01*i
     if(i>0)box(0,y-.27,-25.27,25.552,.535,6.29,trim)
     else box(0,y-.334,-25.27,25.597,.664,6.29,trim)
     group(-5.979,y,-26.889,0,()=>display(11.86,i===0?'H&M':i===1?'BOSS':'THE RESTAURANT COLLECTION',i+1,true))
     group(5.979,y,-26.889,0,()=>display(11.86,i===0?'J.CREW':i===1?'HUGO BOSS':'JAZZ AT LINCOLN CENTER',i+1,true))
     for(let j=-9;j<=9;j++){
       const x=j*1.334,a=galleryFront(x),theta=atan2(.0112*x,1),pass=i===0&&abs(abs(j)-7)<1.1
       if(!pass){
         box(x,y-.316,-a-.502,1.351,.626,1.487,milk,theta)
         box(x,y-.646,-a+.113,1.359,.057,.315,trim,theta)
         box(x,y+.509,-a+.216,1.338,1.046,.051,glass,theta)
         box(x,y+1.051,-a+.209,1.342,.051,.093,brass,theta)
         box(x-.638,y+.494,-a+.216,.05,1.074,.061,silver,theta)
       }
       box(x,y-.692,-a-.23,.144,.057,.132,lamp)
     }
   })
   u.step(function upperHall(){
     // Access slots through the parapet widened to align with both flights.
     word('THE SHOPS    AT    COLUMBUS CIRCLE',0,6.107,-21.214,13.615,.636,'#fcf3dd','#1d3a4b','Georgia')
     // Sloping acoustic partition behind the upper cable wall.
     box(0,24.815,-15.047,26.51,.38,26.719,0xd3cabe)
     box(0,34.16,-5.344,25.853,18.291,.203,0x607485,.0,.0698)
     box(0,44.104,-5.476,26.714,2.042,.493,trim)
     for(let j=0;j<8;j++)box(0,25.587+j*2.371,-4.571-(25.587+j*2.371-25.6)*.07,25.7,.077,.11,rail)
     for(let i=-6;i<=6;i++){
       box(2.14*i,34.153,-5.16,.075,18.39,.091,dark,0,-.0698)
       for(let j=0;j<10;j++){
         const x=2.021*i,z=-1.503-j*1.96
         box(x,24.589,z,1.921,.103,1.783,j<4?milk:0xcec2ae)
         if(j%2)box(x,24.49,z,.167,.13,.167,lamp)
       }
     }
     for(let i=-17;i<=17;i++){
        const x=.713*i,z=-19.62-.009*x*x
        box(x,24.14,z,.68,.229,3.479,warm)
        box(x,24.26,z+1.801,.726,.319,.133,silver)
     }
   })
 }
 function retailFront(k,u,span,width,x,z,id,n,limestone){
   const {T,box,group,rod,plane,cache}=u,{lamp,milk,word,glass}=atriumMaterials(k,u)
   const dark=0x242a2b,silver=0xbcc1be,brass=0xaa8b5d
   const name=z< -21?'BOSS':z< -10?'HUGO BOSS':z<20?'alo':z<30?'J.P. MORGAN':z<43?'SWAROVSKI':z<54?'STUART WEITZMAN':'BOGGI MILANO'
   // Each unit has an external stone return, a display backing with
   // products, and a second specular pane outside the display line.
   const rand=k.rng(7341+Math.floor(abs(x*1721+z*69))+id)
   box(0,.235,.28,width,.626,.681,dark)
   box(0,.62,.332,width-.135,.141,.654,limestone)
   box(0,4.811,.357,width,.652,.786,0x252a2d)
   box(0,4.508,.385,width,.064,.771,silver)
   box(0,4.466,.563,width-.48,.035,.176,lamp)
   k.night?.light(0,4.383,1.462,0xffd3a7,1.131,'wash')
   box(0,5.442,.241,width,.421,.526,0x485256)
   if(n===1?Math.floor(abs(z)*.259)%2===0:id%3===0)
      word(name,0,4.811,.756,width-.586,.653,'#f3e9d3',null,'Arial')
   const backed=rand()>.18,colours=[0x7b5140,0x4d3329,0x56514b,0xac8771,0x392e30,0x313539],col=colours[Math.floor(rand()*6)]
   if(backed){
      box(0,2.557,.096,width-.153,3.768,.146,col)
     // Keep people and objects to either side of the steel centre mullion.
     const armature=0xded6c8
     const mannequin=(t,cloth,pose)=>{
       const d=pose===1?1:-1,jacket=pose===1?cloth:0x363d47,base=pose===1?0x443d39:cloth
       box(t,.92,.437,.752,.471,.482,pose===1?dark:limestone)
       box(t,1.16,.432,.784,.027,.512,brass)
       group(t,1.173,.419,.19*d,()=>{
         for(let f of side){
           const x=f*.091,Z=f*d*.029
           box(x,.047,Z+.046,.093,.082,.221,0x322d29,f*.131)
           u.loft([[.07,.067,.072,x,Z],[.418,.071,.082,x*.891,Z+.018],[.825,.093,.114,x*.815,Z*.49]],base,0,7)
         }
         u.loft([[.735,.187,.142],[1.041,.149,.102],[1.301,.203,.132],[1.369,.202,.113],[1.416,.093,.084],[1.426,.01]],jacket,.042,10)
         // Contrasting shirt at the break of a lapel and an open collar.
         box(0,1.292,.119,.132,.243,.021,armature)
         for(let f of side){
           box(.066*f,1.275,.137,.063,.281,.021,jacket,0,0,-.39*f)
           const reach=f===d
           u.loft([[reach?.941:.724,.043,.044,f*(reach?.209:.252),reach?.096:.033],
             [1.036,.067,.061,f*(reach?.282:.244),.024],[1.312,.066,.079,f*.178],
             [1.362,.037,.047,f*.156]],jacket,0,6)
           if(reach)u.egg(.179*f,.956,.113,.064,.039,.046,armature,.2,.46*f)
           else box(.252*f,.678,.033,.071,.134,.071,armature,0,.12)
         }
         u.loft([[1.39,.079,.067],[1.516,.057,.072],[1.54,.09,.098],[1.655,.096,.107],[1.713,.051,.052],[1.724,.006]],armature,0,8)
       })
     }
     const crystals=(t,y,j)=>{
       group(t,y,.431,(j%3-1)*.206,()=>{
         const velvet=j%2?0x244242:0xe5dfd4
         u.loft([[0,.125,.077],[.076,.131,.087],[.219,.19,.092],[.253,.086,.065],[.336,.073,.058],[.347,.002]],velvet,0,8)
         for(let d of side)rod(d*.116,.242,.073,0,.103,.094,.008,brass,4)
         box(0,.098,.1,.052,.052,.022,milk,0,0,PI*.25)
       })
     }
     const shoe=(t,y,j)=>{
       const leather=colours[(3+j)%6]
       group(t,y,.451,j%2?.54:-.37,()=>{
         box(-.088,.062,0,.021,.124,.019,leather)
         box(-.016,.077,0,.161,.021,.071,leather,0,0,-.655)
         box(-.074,.147,0,.081,.059,.084,leather)
         u.loft([[.004,.074,.053,.089],[.042,.069,.05,.081],[.072,.026,.037,.04],[.076,.006,.012,.033]],leather,0,7)
       })
     }
     const step=(width-.351)*.5
     for(let d of side){
       const h=.926+.113*rand(),t=d*step*.494
       box(t,4.103,.244,.361,.101,.147,lamp)
       if(name==='J.P. MORGAN'){
         box(t,2.344,.218,step-.373,2.926,.092,0x242f3c)
         box(t,1.454,.431,.86,1.516,.397,dark)
         box(t,1.984,.634,.576,.324,.039,silver)
         box(t,1.984,.656,.541,.297,.014,0x1b3e75)
         box(t-.069,1.983,.665,.317,.054,.014,milk)
         box(t,1.71,.64,.756,.072,.089,0x80878a)
         box(t-.091,1.763,.637,.172,.036,.091,silver)
         box(t+.288,1.788,.638,.094,.047,.062,0x649367)
         box(t,1.479,.638,.428,.059,.039,0x111315)
       }else if(name==='SWAROVSKI'||name==='STUART WEITZMAN'){
         for(let j=0;j<4;j++){
           const y=h+.718*j
           box(t,y,.413,step-.426,.032,.497,brass)
           box(t,y-.025,.607,step-.463,.02,.046,milk)
           box(t,y+.052,.421,.598,.08,.335,silver)
           if(name==='SWAROVSKI')crystals(t,y+.09,j+d)
           else for(let f of side)shoe(t+f*.144,y+.093,j)
         }
       }else if(d===1&&rand()>.52){
         // Folded stock on a floating metal shelf.
         for(let j=0;j<3;j++){
           const y=h+.613*j
           box(t,y,.412,step-.419,.032,.504,brass)
           for(let f of side)for(let b=0;b<3;b++)box(t+f*.24,y+.051+.067*b,.421,.424,.069,.362,colours[(j+3+f+b)%6],.018*b*f)
         }
       }else mannequin(t,colours[Math.floor(rand()*6)],d)
     }
   }
   plane(0,2.606,.711,width-.139,3.971,glass)
   for(let d of side){
      box(d*(width*.5-.082),2.672,.342,.122,4.14,.716,0x30363d)
      box(d*(width*.5-.082),2.648,.719,.074,4.026,.053,silver)
   }
   box(0,2.602,.746,.052,3.812,.048,0x5c6364)
   // Large chamfered limestone sections carry the upper storefronts.
   for(let h of [6.04,12.39,18.74,25.09,31.44,37.79]){
     box(0,h+.258,.508,width,.058,.438,0x6c6b68)
     box(0,h-.571,.461,width,.072,.141,0x5e6264)
     box(0,h-.669,.531,width,.098,.251,0x909293)
     box(0,h-.704,.253,width-.127,.082,.141,0x292f37)
     if(h>6.12){
       const a=h-3.53
       for(let d of [-1,0,1]){
         box(d*(width-.722)*.333,a,.081,.056,5.22,.109,0x384149)
         box(d*(width-.722)*.333+.017,a,.147,.018,5.21,.014,silver)
       }
       box(0,a+.571,.101,width-.122,.073,.127,silver)
       box(0,a-1.495,.066,width-.332,.072,.113,0x596571)
       if(h<25)box(0,h-1.211,.045,width-.766,.077,.042,rand()>.4?milk:0x51514d)
     }
   }
   box(0,44.61,.438,width,.191,1.533,silver)
   box(0,44.38,.641,width,.344,1.296,0x374142)
   box(0,43.317,.432,width,.098,.941,brass)
   for(let s of [-.351,0,.351]){
     box(s*width,41.11,.096,.064,5.593,.13,dark)
     box(s*width,44.115,.61,.088,.356,1.534,0x7a8180)
   }
   box(0,40.683,.11,width,.066,.127,silver)
 }
 window.Landmarks.deutscheBankCenter={phased:true,phaseMid:true,atrium:true,walk:shopsWalk,block:shopsBlock,ignoreBins:['1026318'],...site,w:323,depth:146,h:230.2,bins:['1026318'],
   build(k,b,lod=0){
     const u=toolkit(k,lod),{near,far,box,hull,stone,sign,group,rod,egg}=u
     const blue=facade(k,u,0),glass=facade(k,u,1)
     const zinc=0x8a969a,steel=0x56616a
     u.warm('wall','shops-stone')
     k.group(b.x,0,b.z,b.ry,()=>u.step(function complex(){
       const limestone=stone('wall')
       const podium=(w,x,z,X,Z)=>{
         if(far)return
         const atrium=x< -68&&x> -70&&w>25
         const front=x> -90&&X> -90&&Math.abs(Z-z)>.5&&z<66&&Z<66
         const N=Math.max(1,Math.round(w/(front?4.95:7.4)))
         if(atrium){shopsLobby(k,u,w);return}
         if(abs(Z-z)<.108&&abs(z)<14&&w>4&&w<4.8){
           // Side returns of the entrance bay, above the laminated canopy.
           box(0,22.821,.105,w,46.341,.291,limestone)
           if(near){
             const {word,milk,lamp}=atriumMaterials(k,u)
             box(0,.478,.318,w,.642,.294,iron)
             box(0,2.814,.325,w-.718,3.651,.263,0x252d35)
             box(0,2.81,.47,w-.886,3.464,.083,milk)
             const promo=z>0?'DINE   •   SHOP|COLUMBUS CIRCLE':'JAZZ AT|LINCOLN CENTER'
             word(promo,0,3.673,.536,w-.921,1.231,'#fff4d8','#511e22','Arial')
             for(let i=0;i<4;i++)box(0,2.824-.452*i,.534,w-1.183,.279,.043,i?0xc99961:0x682e21)
             box(0,4.752,.481,w-.638,.095,.413,lamp)
             for(let y=5.5;y<45;y+=3.16)box(0,y,.275,w,.093,.097,iron)
           }
           return
         }
         const thick=front?.84:.38
         for(let y of [6.04,12.39,18.74,25.09,31.44,37.79,45.36]){
           box(0,y,.222,w+.018,y>44?1.494:1.252,.561,limestone)
           if(near&&front)box(0,y-.715,.13,w+.034,.099,.412,steel)
         }
         for(let n=0;n<N;n++){
           const q=w*(.5-n/N)
           box(q,18.62,.206,thick,39.381,.586,limestone)
           if(near&&front){
             box(q,2.465,.481,.623,6.122,.731,zinc)
             box(q,2.854,.865,.141,5.464,.088,rail)
             if(x> -65&&X> -65&&w>3.84)
               group(q-w/(2*N),0,0,0,()=>retailFront(k,u,w,w/N,x,z,n,N,limestone))
           }
         }
       }
       podium.omit=(x,z,X,Z)=>!far&&x< -68&&x> -70&&abs(Z-z)>25
       podium.phased=!far&&k.isStaging?.()
       hull(base,-1.2,46.17,glass,steel,podium)
       u.step(function upperPodium(){
         hull([[-158,-51],[-82,-51],[-97,-13],[-97,13],[-47,66],[-157,66]],46.17,58.32,blue,steel)
         if(near){
           const map=k.shared.columbus.shopMaterials?.atlas
           if(map)k.prepare?.queueTexture?.(map)
         }
       })
       const flutes=(y,Y)=>(w)=>{
         if(far)return
         let n=Math.ceil(w/6.21)
         for(let i=0;i<n;i++)box(w*(i/n-.5),(y+Y)/2,.029,.139,Y-y,.226,steel)
         box(0,Y-.32,.041,w,.64,.241,steel)
         if(near&&Y<195)for(let H=y+7.54;H<Y-1;H+=7.54)box(0,H,.048,w,.086,.126,zinc)
         if(Y>200){
           const n=Math.max(2,Math.round(w/4.623))
           for(let i=0;i<n;i++){
             const x=w*(i/n-.5)
             box(x,(y+Y)/2,.22,.226,Y-y,.571,0x9aa6af)
             if(near||Y>225)box(x+.051,(y+Y)/2,.519,.079,Y-y,.038,0xc7ccd2)
           }
           if(Y>225)for(let i=0;i<6;i++)box(0,y+.633+i*1.37,.18,w,.121,.286,0x506073)
         }else if(w>18){
           for(let sign of side)box(sign*(w*.5-.132),(y+Y)/2,.105,.267,Y-y,.252,zinc)
           box(0,Y-1.26,.124,w,.28,.34,zinc)
           box(0,Y-1.513,.168,w,.214,.324,iron)
         }
       }
       for(let j=0;j<2;j++)u.step(function tower(){
         hull(rise[j],58.29,105.21,blue,zinc,flutes(58.29,105.21))
         hull(towers[j],105.21,194.7,blue,steel,flutes(105.21,194.7))
         hull(crowns[j],194.7,221.5,blue,steel,flutes(194.7,221.5))
         let points=[],c=crowns[j]
         for(let i=0;i<c.length;i++){
           const [x,z]=c[i],[X,Z]=c[(i+1)%4]
           points.push(c[i])
           if(i%2===0&&!far)for(let n=1;n<6;n++){
             let t=n/6
             points.push([x+t*(X-x)-1.22,z+t*(Z-z)+1.25],[x+t*(X-x),z+t*(Z-z)])
           }
         }
         hull(points,221.5,230.2,glass,steel,flutes(221.5,230.2))
         if(near){
           for(let i=0;i<6;i++){
             let x=-145+6*(i%3),z=j?23+17*(i>>1):-(19+17*(i>>1))
             if(abs(z)>50)continue
             box(x,106.57,z,4.21,2.711,5.334,zinc)
             for(let d of side)rod(x,107.95,z+d*1.17,x,108.38,z+d*1.17,.973,iron,16)
           }
         }
       })
     }))
   }
 }
 // Two Columbus Circle. The street face is an arc about 66 metres
 // from the column. Its narrow glazed ribbons cut across the ceramic,
 // then turn up the face. The ground floor has a clear curtain wall.
 function madCeramic(k,u){
   return u.cache('madRainscreen',()=>{
     const m=new u.T.MeshStandardMaterial({color:0xeee9de,roughness:.355,metalness:.118})
     m.customProgramCacheKey=()=> 'MAD · fired terracotta 1'
     m.onBeforeCompile=s=>{
       s.vertexShader='varying vec2 firedUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\nfiredUV=uv;')
       s.fragmentShader='varying vec2 firedUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         // 6 by 30 inch hand-glazed units. Keep the long joints quiet
         // once their spacing is smaller than a pixel at a flyover.
         vec2 p=firedUV/vec2(.762,.1524);
         vec2 d=max(fwidth(p),vec2(.0001));
         vec2 a=abs(fract(p)-.5);
         vec2 seam=smoothstep(vec2(.495,.476)-d*.51,vec2(.496,.479)+d*.51,a);
         vec2 taper=1.-smoothstep(vec2(.34),vec2(.95),d);
         vec2 seams=seam*taper;
         vec2 lot=floor(p);
         float f=fract(dot(fract(lot*vec2(.4197,.6393)),vec2(21.73,3.436)));
         float view=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
         float wave=.52+.48*sin(8.71*view+.22*p.x+.13*sin(.21*p.y));
         vec3 hue=mix(vec3(.884,.959,1.016),vec3(1.03,.968,.848),wave);
         hue=mix(hue,vec3(.874,1.013,.997),smoothstep(.12,.84,view)*.49);
         float glow=1.+(f-.5)*.121*taper.x*taper.y+.052*(.4-a.y)*taper.y;
         outgoingLight*=hue*glow*(1.-.617*max(seams.x,seams.y));
         #include <opaque_fragment>
       `)
     }
     return m
   })
 }
 function madLettering(k,u){
   const {T,V,M,cache}=u
   return cache('madLetters',()=>{
     const labels={}
     const atlas=k.tex(1024,512,c=>{
       function panel(id,x,y,w,h,bg,fn){
         labels[id]=[x,y,w,h]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
         c.textAlign='center';c.textBaseline='middle'
         fn(w,h);c.restore()
       }
       function text(s,x,y,size,width,ink='#fff',font='600'){
         c.fillStyle=ink;c.font=font+' '+size+'px Arial';c.fillText(s,x,y,width)
       }
       panel('canopy',2,2,1020,74,null,(w,h)=>text('MUSEUM OF ARTS AND DESIGN',w/2,h/2+1,68,1000,'#f2f0e9','500'))
       panel('store',2,81,525,86,null,()=>text('THE STORE AT MAD',263,43,55,517))
       panel('admission',535,81,485,86,null,()=>text('Tickets     Information',241,43,46,478,'#1f2122'))
       // Original graphic studies for temporary poster cases.
       panel('weave',2,173,197,337,'#a53e23',()=>{
          for(let i=0;i<26;i++){
             c.strokeStyle=['#f0b75e','#381f23','#f4e5c6','#7e2724'][i%4]
             c.lineWidth=6;c.beginPath()
             c.moveTo(-24,175-i*7);c.bezierCurveTo(51,33+i*3,187,266-i*7,226,115+i*4);c.stroke()
          }
          text('MAD',93,260,72,157);text('ARTS  AND  DESIGN',95,305,16,166)
       })
       panel('clay',206,173,197,337,'#1a343e',()=>{
          for(let i=1;i<37;i++){
             c.fillStyle=i%4?'#e6bd8b':'#b75e2d'
             const w=47+26*Math.sin(.24*i-.74)+9*Math.cos(.33*i)
             c.beginPath();c.ellipse(97+Math.sin(.12*i)*12,36+i*4,w,22,0,0,tau);c.fill()
          }
          text('CLAY',82,238,58,131,'#eedcba')
          text('MAD',53,302,25,83,'#eedcba')
       })
       panel('directory',410,173,197,337,'#e6e3db',()=>{
          text('MAD',85,54,62,123,'#181a1d')
          c.textAlign='left'
          for(const [i,l] of ['Galleries','Shop','Restaurant','Visitor information','Membership'].entries()){
            c.fillStyle='#656462';c.fillRect(22,100+43*i,156,1)
            text(l,23,121+43*i,17,145,'#212324','500')
          }
       })
       panel('optics',614,173,197,337,'#e9d7d8',()=>{
          for(let i=0;i<16;i++){
            c.fillStyle=i%2?'#331d35':'#d24d51'
            c.beginPath();c.ellipse(92,140,164-8*i,103-5*i,.58-.058*i,0,tau);c.fill()
          }
          text('DESIGN',86,289,38,153,'#241729')
          text('MAD',40,315,17,52,'#241729')
       })
       panel('hours',818,173,198,337,'#151d1e',()=>{
         text('2',60,59,92,72)
         text('COLUMBUS CIRCLE',98,126,15,170)
         text('MUSEUM',65,176,19,115)
         text('OF ARTS',60,198,19,115)
         text('AND DESIGN',81,220,19,149)
         c.fillStyle='#e5e2d8';c.fillRect(21,244,156,2)
         text('WELCOME',68,268,16,140)
         text('ENTRANCE',68,290,16,140)
       })
     })
     const print=new T.MeshBasicMaterial({map:atlas,alphaTest:.21})
     print.userData.noShadow=true
     const geometry={}
     function title(id,x,y,z,w,h,angle=0){
       let g=geometry[id]
       if(!g){
         const [px,py,pw,ph]=labels[id]
         g=geometry[id]=new T.PlaneGeometry(1,1)
         const uv=g.attributes.uv
         for(let i=0;i<uv.count;i++)uv.setXY(i,(px+1+uv.getX(i)*(pw-2))/1024,1-(py+1+(1-uv.getY(i))*(ph-2))/512)
       }
       k.add(g,print,M().makeRotationY(angle).scale(V(w,h,1)).setPosition(x,y,z))
     }
     k.prepare?.queueTexture?.(atlas)
     return title
   })
 }
 const mad=[[15.53,64.22],[15.5,76.48],[45.11,76.58],[36.3,55.34]]
 window.Landmarks.mad={...site,phased:true,phaseMid:true,w:96,depth:159,h:49,bins:['1024910'],
   build(k,b,lod=0){
     const u=toolkit(k,lod)
     const {near,far,box,hull,egg,rod,group,mesh,step,loft}=u
     const R=66.14,a=atan2(...mad[3]),z=atan2(...mad[0]),axis=.5*(a+z)
     const half=.5*(a-z)*R,W=2*half
     const count=near?28:far?5:14
     const black=0x25292b,seal=0x161c20,alloy=0xa7b0b0,edge=0xd9dcda
     const tile=far?0xe1ded2:madCeramic(k,u),vision=facade(k,u,1)
     const point=(s,y,d=0)=>{
       const A=axis-s/R,t=.5+s/W
       const r=hypot(...mad[3])*(1-t)+hypot(...mad[0])*t-d
       return [r*sin(A),y,r*cos(A)]
     }
     const at=(s,d,draw)=>{
       const [x,,Z]=point(s,0,d)
       group(x,0,Z,axis-s/R-PI,draw)
     }
     const plan=mad.slice()
     for(let i=1;i<count;i++){
       const [x,,Z]=point(i*W/count-half,0)
       plan.push([x,Z])
     }
     const front=(x,z,X,Z)=>z<64.5&&Z<64.5
     // Periodic angle sampling maintains identical seams along the
     // arc across storeys, even where the material changes at a slot.
     function panel(left,right,lo,hi,d,m,n=1){
       const p=[],q=[],f=[]
       for(let i=0;i<=n;i++){
          const x=left+(right-left)*i/n,j=2*i
          p.push(...point(x,lo,d),...point(x,hi,d))
          q.push(x+half,lo,x+half,hi)
          if(i)f.push(j-2,j,j-1,j-1,j,j+1)
       }
       mesh(p,q,f,m)
     }
     function trim(left,right,y,h,d,thick,m){
       const n=Math.max(1,Math.ceil((right-left)/(near?1.26:3.12)))
       for(let i=0;i<n;i++){
         const width=(right-left)/n
         at(left+width*(i+.5),d,()=>box(0,y,0,width*(1-d/R)+.001,h,thick,m))
       }
     }
     function slab(y,d,D,m,down=false){
       const p=[],q=[],f=[]
       for(let i=0;i<=count;i++){
          const s=i*W/count-half,j=2*i
          p.push(...point(s,y,d),...point(s,y,D));q.push(s,d,s,D)
          if(i)f.push(j-2,j-1,j,j-1,j+1,j)
       }
       mesh(p,q,down?f.reverse():f,m)
     }
     function gallery(){
       // Slits approximately two feet wide turn around gallery floors.
       // Cut the wall into cells to seat the glazing inside the reveal.
       const left=-4.47,right=4.91,s=.313
       const cuts=[
         [-half,left+s,11.72,12.346],
         [left-s,left+s,11.72,28.53],
         [-half,right+s,18.82,19.446],
         [right-s,right+s,4.42,39.32],
         [left-s,half,27.904,28.53],
         [right-s,half,34.187,34.813]
       ]
       const samples=[-half,half],ys=[4.42,39.32]
       for(const [x,X,y,Y] of cuts){samples.push(x,X);ys.push(y,Y)}
       for(let i=1;i<count;i++)samples.push(i*W/count-half)
       const sort=a=>[...new Set(a)].sort((v,w)=>v-w)
       const U=sort(samples),Y=sort(ys)
       const cut=(x,y)=>cuts.some(([l,r,b,t])=>x>l&&x<r&&y>b&&y<t)
       for(let i=1;i<U.length;i++)for(let j=1;j<Y.length;j++){
         const l=U[i-1],r=U[i],bot=Y[j-1],top=Y[j]
         const x=(l+r)*.5,y=(bot+top)*.5
         const slit=cut(x,y)
         panel(l,r,bot,top,slit?-.134:0,slit?vision:tile)
         if(!slit)continue
         for(const h of [bot,top]){
           if(cut(x,h+(h===bot?-.001:.001)))continue
           at(x,-.052,()=>box(0,h,0,r-l+.002,.031,.185,0x59636b))
         }
         for(const A of [l,r]){
           if(cut(A+(A===l?-.001:.001),y))continue
           at(A,-.057,()=>box(0,y,0,.032,top-bot,.17,0x525d66))
         }
         if(near&&top-bot>1.62)for(let h=bot+1.21;h<top-.2;h+=1.225)
           at(x,-.094,()=>box(0,h,0,r-l,.019,.058,alloy))
       }
       if(near)for(const [l,r,bot,top] of cuts)if(r-l>1.5)
          for(let v=l+1.249;v<r-.2;v+=1.264)at(v,-.106,()=>box(0,(bot+top)*.5,0,.026,top-bot,.067,alloy))
     }
     function envelope(){
       const lower=(w,x,z,X,Z)=>{
         if(far||front(x,z,X,Z))return
         const count=max(2,Math.round(w/3.07))
         for(let i=0;i<=count;i++){
           const s=i*w/count-w*.5
           box(s,2.164,.042,.058,4.341,.119,alloy)
           if(near&&i<count)box(s+w/count*.5,2.158,.027,.029,4.316,.076,seal)
         }
         for(const y of [.121,4.225])box(0,y,.039,w,.149,.143,0x8b9192)
       }
       lower.omit=front
       hull(plan,-1,4.42,vision,far?iron:seal,lower)
       const sidewall=(w,x,z,X,Z)=>{
         if(far||front(x,z,X,Z))return
         const slots=z<70?[-.038,.278]:Z<70?[-.273,.101]:[-.341,.177]
         for(const s of slots){
           box(w*s,21.866,.046,.617,34.892,.128,vision)
           if(near)for(let y=5.82;y<39;y+=1.775)
             box(w*s,y,.123,.604,.022,.048,alloy)
         }
         const e=z<70?1:-1
         for(const y of [11.995,19.133,28.217])
           box((.251+slots[0]*.5)*w*e,y,.076,w*(.5-slots[0]),.607,.127,vision)
       }
       sidewall.omit=front
       hull(plan,4.42,39.32,tile,marble,sidewall)
       // A thin glazed restaurant level below the rooftop service tower.
       hull(plan,39.32,43.7,vision,marble,w=>{
         box(0,43.472,.079,w,.448,.181,0xeee8dc)
         if(near)for(let i=.036;i<w;i+=1.26)box(i-w*.5,41.311,.074,.071,3.918,.16,alloy)
       })
       hull([[16.92,65.41],[16.86,74.99],[42.48,74.98],[35.18,57.48],[25.46,62.69]],43.7,48.5,tile,0x757979)
       if(far){
         panel(-half,half,-1,4.42,0,vision,count)
         panel(-half,half,4.42,39.32,0,tile,count)
       }
     }
     let glass,lamp,milk,title
     function wallCase(){
       ;({glass,lamp,milk}=atriumMaterials(k,u))
       if(near)title=madLettering(k,u)
       // Reveal a shallow gallery behind the structural glass. The
       // outside remains on the surveyed building edge at all heights.
       slab(.019,-5.712,-.017,0x9a9185)
       slab(4.119,-5.712,-.017,0xc5b8a3,true)
       panel(-half,half,-.428,.017,-.03,black,count)
       panel(-half,half,4.111,4.424,-.007,0x272b2b,count)
       panel(-half,half,.016,4.112,-5.562,0x776d5e,count)
       for(const side of [-1,1]){
         at(side*half,-2.71,()=>box(0,2.04,0,.095,4.184,5.73,0x574d46))
         const a=side<0?-half:2.247,h=side<0?-2.247:half
         panel(a,h,.056,4.138,-.018,glass,count/2)
         trim(a,h,.092,.161,.002,.17,0x656966)
         trim(a,h,4.068,.094,.011,.161,black)
         if(near){
           trim(a,h,.184,.033,.07,.044,alloy)
           trim(a,h,4.184,.031,.043,.072,0x656b66)
           trim(a,h,4.343,.027,.046,.098,alloy)
         }
         const n=near?7:5
         for(let j=0;j<=n;j++)at(a+(h-a)*j/n,0,()=>{
           box(0,2.107,0,.029,3.938,.057,seal)
           box(.014,2.107,-.102,.032,3.938,.153,alloy)
           if(near){
             box(-.018,2.107,.031,.024,3.938,.016,0x8e9598)
             for(let y of [.391,1.973,3.848]){
               box(0,y,.057,.112,.071,.042,0x929a9e)
               for(const i of [-1,1])box(.036*i,y,.082,.014,.014,.01,edge)
             }
           }
         })
       }
     }
     function colonnade(){
       // Stone's original column heads are circular in elevation, with
       // flat faces and a radiused rim. Their stems neck into the disc.
       const pitch=W/8,height=3.313,r=1.12
       const n=near?24:12
       const column=(x,turn)=>at(x,-.733,()=>{
         box(0,1.154,0,.503,2.382,.536,0xb5ad9e)
         box(0,.151,0,.553,.291,.592,0x999188)
         const p=[],q=[],f=[]
         for(let i=0;i<=n;i++){
           const t=i*tau/n,X=r*cos(t),Y=r*sin(t),j=i*4
           p.push(0,height,.274,X,height+Y,.274,X*1.021,height+Y*1.021,.248,X*1.021,height+Y*1.021,-.27)
           q.push(0,0,X,Y,X+.025,Y,X+.542,Y)
           if(i)f.push(j-4,j-3,j+1,j-3,j-2,j+1,j+1,j-2,j+2,j-2,j-1,j+2,j+2,j-1,j+3)
         }
         mesh(p,q,f,0xc5baaa)
         if(near){
           const dark=turn?0xa09584:0x9d9487
           for(const s of [-1,1])box(s*.234,1.188,.273,.017,2.071,.017,dark)
           for(const y of [.356,1.411])box(0,y,.277,.479,.012,.014,dark)
           box(0,.288,.288,.563,.023,.033,0x887f74)
         }
       })
       for(let i=0;i<8;i++)column((i-3.5)*pitch,i%2)
     }
     function entrance(){
       at(0,0,()=>{
         // Glazed vestibule, pair of doors and fixed sidelights.
         const gasket=0x3e4446
         box(0,.036,-.816,4.571,.069,1.75,0x494b4c)
         box(0,.086,-.702,3.886,.028,1.34,seal)
         box(0,.067,-.016,4.54,.083,.122,alloy)
         box(0,2.27,-.117,4.538,3.896,.028,glass)
         for(const s of side){
           const x=s*.712
           box(s*2.24,2.067,-.139,.097,4.16,.225,0x798384)
           box(s*1.435,1.623,-.105,.083,3.21,.106,gasket)
           box(s*.022,1.623,-.077,.041,3.21,.079,0x9d9e94)
           for(const y of [.162,2.946])box(x,y,-.069,1.378,.132,.088,alloy)
           for(let y of [.541,1.446])box(s*.176,y,-.029,.052,.047,.211,alloy)
           rod(s*.176,.47,.089,s*.176,1.546,.089,.028,edge)
           if(near){
             box(s*.708,1.016,-.173,1.283,.054,.054,alloy)
             for(let i=0;i<4;i++)
               box(s*1.387,.438+i*.761,-.065,.059,.095,.083,edge)
             box(s*1.431,3.373,-.098,.028,.651,.092,black)
             box(s*1.821,1.594,-.055,.404,.672,.048,black)
             title('hours',s*1.821,1.594,-.023,.375,.646)
           }
         }
         box(0,3.081,-.132,4.516,.157,.269,0x878e8c)
         box(0,3.011,.018,.39,.061,.073,black)
         // A single black steel canopy, tangent to the centre of the arc.
         box(0,3.706,.948,9.064,.433,2.325,seal)
         box(0,3.716,2.142,9.147,.465,.113,0x222625)
         box(0,3.958,.929,9.179,.038,2.512,0x515552)
         if(near){
           title('canopy',0,3.717,2.208,7.883,.473)
           for(const s of side)box(4.549*s,3.708,.945,.067,.46,2.371,black)
           box(0,3.469,.962,8.932,.06,2.144,0x565955)
           for(let i=-8;i<=8;i++)
             box(i*.491,3.434,.933,.016,.015,2.046,seal)
           for(let i=-3;i<=3;i++){
             box(i*1.182,3.425,1.572,.176,.032,.174,black)
             box(i*1.182,3.4,1.572,.11,.016,.117,lamp)
           }
         }
       })
     }
     function lobby(){
       const brass=0xc59b61,walnut=0x845b43
       // Warm rear gallery, ticket counter and the return vestibule.
       at(0,-4.055,()=>{
         box(0,1.891,-1.371,6.864,3.781,.102,milk)
         box(-.204,1.091,.239,5.418,.151,.92,0xbda783)
         box(-.204,.545,.222,5.189,1.01,.794,0xaa9071)
         box(-.204,.227,.649,5.07,.069,.03,lamp)
         for(const s of side){
           box(s*1.084,1.344,.079,.071,.289,.211,seal)
           box(s*1.084,1.527,.174,.396,.238,.042,black)
           box(s*1.084,1.532,.198,.336,.201,.015,0x8a9fab)
         }
         if(near){
           for(let i=-17;i<=15;i++)box(i*.155,.714,.635,.03,.661,.053,walnut)
           title('admission',.22,2.337,-1.301,2.916,.439)
         }
       })
       for(const s of side){
         // Broad clerestory header inside the entrance.
         at(2.48*s,-1.974,()=>{
            box(0,1.608,0,.148,3.398,2.242,glass)
            for(const z of [-1.132,1.089])box(0,1.608,z,.115,3.398,.083,alloy)
            box(0,3.303,0,.196,.186,2.407,black)
         })
       }
       if(!near)return
       for(let i=-7;i<=7;i++)at(i*1.415,-3.038,()=>{
          box(0,4.011,0,.076,.127,4.021,0x6c6255)
          for(let j of [-1,0,1]){
            box(0,3.89,j*1.759,.153,.145,.209,black)
            box(0,3.801,j*1.759+.062,.118,.061,.136,lamp)
          }
       })
       const art=[0xba623b,0x5c8c92,0xe3ae66,0xae3c44,0x2e5448,0x684069,0xc6a083]
       // Shelving and an assortment of original turned vessels behind
       // the visible craft shop glass. They share the main solid pass.
       at(-6.821,-4.885,()=>{
         box(0,1.87,-.52,6.778,3.726,.074,milk)
         box(0,3.273,.037,6.671,.669,.258,black)
         title('store',0,3.297,.177,4.377,.558)
         for(let j=0;j<4;j++){
           const y=.241+.647*j
           box(0,y,0,6.411,.057,.811,walnut)
           box(0,y-.071,.302,6.148,.026,.084,lamp)
           for(let n=0;n<11;n++){
             if((3*n+j)%8===3)continue
             const x=(n-5)*.542+.09*sin(n*7.55)
             const h=.225+.198*(.5+.5*sin(14*j+8*n)),r=.125+.067*sin(3.21*n+.51*j)
             const m=art[(n*5+j)%7]
             if((n+j)%2===0){
               box(x,y+h*.5+.041,.164,.193,h,.277,m)
               box(x+.141,y+.146,.176,.065,.228,.231,brass)
             }else egg(x,y+h*.44+.023,.207,r,h*.51,r,m)
           }
         }
         for(let n=-2;n<=2;n++)box(n*1.435,1.515,.167,.064,3.028,.598,0x544336)
       })
       for(let i=0;i<3;i++)at(-8.582+i*2.845,-1.658,()=>{
         // Each silhouette is a radial profile with a glazed flared lip.
         const h=i===1?.571:.892
         box(0,h*.5,0,.941,h,.977,0x5a4137)
         box(0,h+.025,0,1.028,.049,1.035,brass)
         group(0,h+.048,0,0,()=>loft([
           [0,.166],[.109,.193],[.354,.286],[.498,.248],[.686,.102],[.773,.16],
           [.782,.124],[.758,.098],[.65,.063],[.64,.01]
         ],art[i],.16,16))
       })
       const poster=(s,id,h,d,w)=>at(s,d,()=>{
         box(0,h,0,w+.094,w*1.697+.094,.1,black)
         box(0,h,.063,w+.042,w*1.697+.042,.034,edge)
         title(id,0,h,.089,w,w*1.697)
       })
       poster(2.847,'directory',1.561,-.368,.867)
       poster(5.64,'weave',1.73,-.761,1.368)
       poster(8.494,'optics',1.776,-1,1.439)
       poster(-2.829,'clay',1.76,-.683,1.327)
       // Bookstore stands behind the poster cases, visible on the bias.
       for(let j=0;j<3;j++)at(4.52+j*2.365,-3.992,()=>{
          box(0,.697,0,1.82,1.354,.859,walnut)
          box(0,1.391,0,1.911,.042,.946,brass)
          for(let i=0;i<13;i++){
            const h=.214+.133*(.5+.5*sin(i*4.442))
            box((i-6)*.106,1.41+h*.5,.077,.091,h,.242,art[(i*4+j)%7])
          }
       })
     }
     k.group(b.x,0,b.z,b.ry,()=>{
       step(envelope)
       if(!far)step(gallery,wallCase,colonnade,entrance,lobby)
     })
   }
 }
})()
