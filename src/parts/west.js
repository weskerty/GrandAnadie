// Greene Street, west side. Storeys and bay counts follow LPC LP-0768
// (1973), printed pp. 97-99, plus 470 Broome on pp. 61-62. Paired arches
// also follow the elevation study in LPC-19-39379 (65 Greene).
// Glazing, shadows of occupied rooms, paint and surface wear are interpretations.
window.parts.west=function(k){
 const {T,box,rod,finish:F}=k
 const sheet=new T.PlaneGeometry()
 const plane=(x,y,z,w,h,material)=>k.add(sheet,material,new T.Matrix4().makeScale(w,h,1).setPosition(x,y,z))
 // number: bay count, upper floors, attic entablature, width of pier, wall, trim
 const forms={
   55:[10,4,1,.95,'limestone','limestone'],
   57:[9,5,.85,.83,'redbrick','sandstone'],
   65:[3,4,1.35,.42,'white','white'], 67:[3,4,1.35,.42,'white','white'],
   69:[5,4,1.10,.41,'cream','cream'], 73:[5,4,1.10,.41,'slate','slate'],
   75:[3,4,1.1,.46,'cream','cream'],77:[3,4,1.1,.45,'white','cream'],
   79:[3,3,.82,1.17,'redbrick','limestone'],
   81:[3,4,1.1,.43,'cream','limestone'],83:[6,2,.8,.62,'redbrick','charcoal']
 }
 const glass=F('glass'),ink=F('charcoal')
 const reflected=F('shopglass')||glass
 const random=k.rng(1876)
 function print(w,h,fn,lit=.0){
   const map=k.tex(w,h,fn),m=new T.MeshStandardMaterial({map,roughness:.84,emissive:0xffffff,emissiveMap:map,emissiveIntensity:lit})
   m.userData.noShadow=true
   return m
 }
 // Backgrounds are set behind a clear pane, the reveal and sash in front of it.
 function paintRoom(ctx,i,w=160,h=256){
   let sky=ctx.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#100f0d');sky.addColorStop(.42,i%2?'#47352a':'#272822');sky.addColorStop(1,'#11131a')
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
   if(i<5){
     let x=10+random()*95
     ctx.fillStyle='#8e7b67';ctx.fillRect(x,102,46,81)
     ctx.fillStyle='#342f27';ctx.fillRect(x+20,102,4,81);ctx.fillRect(x,138,46,3)
     ctx.fillStyle='#262625';ctx.fillRect(0,193,w,63)
     if(i===3){ctx.fillStyle='#f5db95';ctx.fillRect(15,78,62,5)}
   }
   if(i%2===0){
     for(let x=0;x<160;x++)if(x<42||x>119||i===6){
       let v=Math.round(116+Math.cos(x*.54)*18+Math.cos(x*.18)*12+random()*6)
       ctx.fillStyle='rgb('+v+','+(v-6)+','+(v-18)+')';ctx.fillRect(x,0,1,h)
     }
   }
   let n=[1,26,32,9,43,52,0][i]
   for(let y=0;y<n;y++){
     const v=Math.round((i===4?76:132)+7*random())
     ctx.fillStyle='rgb('+v+','+(v-4)+','+(v-11)+')';ctx.fillRect(0,y*5,w,4)
     ctx.fillStyle='#4d4a42';ctx.fillRect(0,y*5+4,w,1)
   }
   if(n>0){ctx.fillStyle='#747164';ctx.fillRect(0,n*5,w,3)}
   const shade=ctx.createLinearGradient(0,0,0,256)
   shade.addColorStop(0,'#0009');shade.addColorStop(.45,'#0000');shade.addColorStop(1,'#0004')
   ctx.fillStyle=shade;ctx.fillRect(0,0,160,256)
 }
 const atlas=print(640,512,ctx=>{
   for(let i=0;i<7;i++){
     ctx.save()
     ctx.translate(160*(i%4),256*(i>>2))
     ctx.beginPath();ctx.rect(0,0,160,256);ctx.clip()
     paintRoom(ctx,i);ctx.restore()
   }
 },.23)
 const rooms=Array.from({length:7},(_,i)=>{
   const g=sheet.clone(),a=g.attributes.uv
   for(let j=0;j<a.count;j++){
     a.setXY(j,(160*(i%4)+3+154*a.getX(j))/640,(256*(1-(i>>2))+3+250*a.getY(j))/512)
   }
   return g
 })
 const shaft=print(256,80,ctx=>{
   ctx.fillStyle='#802d27';ctx.fillRect(0,0,256,80)
   ctx.fillStyle='#ddd4c8';ctx.font='bold 36px Arial';ctx.fillText('SHAFTWAY',22,53)
   ctx.strokeStyle='#ddd4c8';ctx.lineWidth=2;ctx.strokeRect(5,5,246,70)
 },.3)
 const vents=print(256,100,ctx=>{
   ctx.fillStyle='#a19d93';ctx.fillRect(0,0,256,100)
   ctx.fillStyle='#2e302e'
   for(let a=0;a<10;a++)for(let x=0;x<3;x++)ctx.fillRect(11+80*x,10+a*8,73,5)
 })
 // Extrados and soffit are genuine curved profiles. Custom quads avoid overlapping
 // planar strips at the spring line, where the shadow of the arch is conspicuous.
 function arch(x,top,w,rise,mat,twin){
   const p=[],uv=[]
   function quad(a,b,c,d){
     for(let point of [a,b,c,a,c,d]){
       p.push(...point);uv.push(point[0],point[1]+point[2])
     }
   }
   const n=twin?14:9
   const shape=t=>rise*(1-Math.sqrt(Math.max(0,1-t*t)))
   for(let i=0;i<n;i++){
     const a=Math.sin(Math.PI*(i/n-.5)),b=Math.sin(Math.PI*((i+1)/n-.5))
     const A=x+w*.5*a,B=x+w*.5*b,h=top-shape(a),j=top-shape(b)
     const f=.024,u=.093,v=.114
     quad([A,h,f],[B,j,f],[B,top+.2,f],[A,top+.2,f])
     quad([A,h,-.235],[B,j,-.235],[B,j,u],[A,h,u])
     quad([A,h,u],[B,j,u],[B,j+v,u],[A,h+v,u])
     quad([A,h+v,u],[B,j+v,u],[B,j+v,f],[A,h+v,f])
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals();k.add(g,mat)
   box(x,top+.029,.088,twin?.18:.14,.263,.114,mat)
 }
 for(const b of k.buildings){
   if(!forms[b.num])continue
   const draw=()=>k.front(b,()=>{
     const n=b.num,[bays,levels,crown,post,wall,trim]=forms[n],W=b.w,H=b.h
     const twin=n===65||n===67,pair=n===69||n===73
     const iron=twin||pair||n===75||n===77||n===81
     const pier=F(wall),edge=F(trim),frame=n===65||n===67||n===77?F('cream'):ink
     const topMetal=n===57?F('sandstone'):n===79?k.mat(0x20453b,.62,.16):n===77?ink:edge
     const base=4.65,target=H-crown,fh=(target-base)/levels
     const left=n===65?.31:n===67?0:.1,right=n===67?.31:n===65?0:.1
     const d=(W-left-right)/bays,axis=j=>-W*.5+left+j*d
     const span=d-post,lintel=n===57?.63:n===79?.74:n===83?.5:iron?.4:.59
     const relay=(h,t,front,mat=topMetal)=>box(0,h,-.235+front*.5,W,t,.47+front,mat)
     const ridge=(h,t,front,depth,mat=edge)=>box(0,h,front-depth*.5,W,t,depth,mat)
     const centers=Array.from({length:bays},(_,i)=>axis(i+.5))
     const rand=k.rng(48600+n)
     // Shadowed underside of the storefront fascia.
     ridge(base+.046,.092,.29,.56,ink)
     ridge(base+.132,.094,.33,.51,edge)
     for(let f=0;f<levels;f++){
       const sill=base+fh*f,lip=sill+.41,head=sill+fh-lintel
       const mid=(lip+head)/2,tall=head-lip
       const arc=twin?.465:pair?.28:n===81?.38:n===77?.24:n===55?.255:0
       relay(sill+.205,.41,.006,pier)
       relay(head+lintel*.5,lintel+.002,.002,pier)
       if(n===55){
         const R=axis(2)+post/2
         for(const [y,t] of [[sill+.205,.41],[head+lintel/2,lintel]]){
           box((R+W/2)/2,y,.002,W/2-R,t,.017,F('buffbrick'))
         }
       }
       if(iron){
         ridge(sill+.25,.118,.135,.25)
         ridge(sill+.385,.073,.174,.22)
         ridge(head+.252,.102,.135,.26)
         ridge(head+.332,.061,.232,.26)
         ridge(head+.396,.06,.191,.27)
       }else if(n!==79){
         ridge(sill+.358,.115,.118,.24)
         ridge(head+.07,.137,.083,.22)
         if(n===57&&(f===1||f===3)){
           ridge(sill+.206,.177,.235,.39)
           ridge(sill+.339,.082,.31,.376)
           ridge(sill+.101,.045,.187,.221)
         }
         if(n===57||n===55){
           ridge(head+.195,.06,.113,.165)
           ridge(sill+.185,.061,.091,.125)
         }
       }
       for(let j=0;j<=bays;j++){
         const x=axis(j),L=j===0?-W/2:x-post/2,R=j===bays?W/2:x+post/2
         box((L+R)*.5,mid,-.234,R-L,tall+.003,.468,n===55&&j>2?F('buffbrick'):pier)
         if(!iron){
           if(n===57){
             const w=Math.min(.41,R-L-.012),cx=(L+R)*.5
             box(cx,mid,.055,w,tall,.164,pier)
             box(cx,head-.131,.112,w+.078,.26,.139,edge)
             box(cx,lip+.074,.114,w+.05,.146,.143,edge)
             box(cx,mid,.143,.084,.084,.04,edge,0,0,Math.PI/4)
           }else if(n===55){
             if(j===0||j===2||j===bays){
               for(let row=0;row<9;row++){
                 box((L+R)/2,lip+tall*(row+.5)/9,.055,(R-L)*(row%2?.86:.98),tall/9-.017,.151,pier)
               }
             }else if(j===1){
               box((L+R)/2,mid,.053,(R-L)*.63,tall,.116,pier)
               box((L+R)/2,head-.098,.083,(R-L)*.86,.198,.171,edge)
               box((L+R)/2,lip+.108,.083,(R-L)*.83,.216,.171,edge)
             }
           }
           continue
         }
         if(j===0&&n===67)continue
         if(twin&&(j===0&&n===65||j===bays&&n===67)){
           const cx=(L+R)/2
           for(let z=0;z<7;z++)box(cx,lip+(z+.5)*tall/7,.082,R-L-.025,tall/7-.014,z%2?.167:.204,edge)
           box(cx,sill+.24,.176,R-L,.3,.196,edge)
           box(cx,sill+.24,.29,.165,.165,.049,edge,0,0,Math.PI/4)
           continue
         }
         // Slender iron shafts and flared capitals, including rectangular
         // necking on the Snook/Fernbach pair.
         const cx=Math.max(L+.13,Math.min(R-.13,x))
         const w=(n===75?.32:n===77?.24:.282)
         if(n===77||n===75){
           box(cx,mid,.042,w,tall,.239,pier)
           box(cx,mid,.167,w*.68,tall-.4,.032,edge)
         }else rod(cx,lip+.11,.058,cx,head-.19,.058,w/2,pier,10)
         box(cx,lip+.086,.07,w+.078,.172,.32,edge)
         box(cx,lip+.193,.061,w+.035,.052,.299,edge)
         box(cx,head-.199,.057,w+.032,.223,.317,pier)
         box(cx,head-.096,.066,w+.113,.093,.375,edge)
         box(cx,head+.003,.076,w+.163,.085,.404,edge)
         if(twin||pair&&f<=1)for(let s=-1;s<=1;s++)box(cx+s*.103,head-.213,.224,.038,.13,.044,edge)
       }
       centers.forEach((x,j)=>{
         // Glass is set back 23 cm. Sash, stops, blinds and the stone
         // sill all sit on separate depth planes.
         const hotel=rand()<.46
         const pane=hotel?reflected:glass
         if(hotel)k.add(rooms[Math.floor(rand()*rooms.length)],atlas,new T.Matrix4().makeScale(span+.032,tall+.02,1).setPosition(x,mid,-.436))
         plane(x,mid,-.236,span+.017,tall+.012,pane)
         for(const side of [-1,1]){
           box(x+side*(span/2-.04),mid,-.175,.085,tall,.154,frame)
           if(n===55||n===79)box(x+side*(span/2+.04),mid,.031,.092,tall,.108,edge)
         }
         const bar=lip+tall*(.474+.012*(f%2))
         box(x,bar,-.151,span,.088,.136,frame)
         box(x,lip+.039,-.135,span,.093,.18,frame)
         if(n!==79)box(x,mid,-.178,.061,tall,.094,frame)
         if(n===57||n===83||n===75){
           const upper=head-.585
           box(x,upper,-.161,span,.064,.135,frame)
         }
         if(arc>0)arch(x,head,span,arc,pier,twin)
         else box(x,head-.042,-.153,span,.086,.175,frame)
         if(n===79||n===55||n===57){
           box(x,lip-.059,.043,span+.22,.117,.263,edge)
           box(x,head+.091,.043,span+.225,.185,.21,edge)
           if(n===57){
             box(x,head+.236,.076,span+.13,.125,.152,edge)
             box(x,head+.443,.037,span*.81,.18,.094,pier)
             box(x,head+.438,.095,.136,.136,.04,edge,0,0,Math.PI/4)
           }
         }
         if(iron&&n!==75)box(x,sill+.123,.043,span-.188,.144,.11,pier)
         if((n===65||n===75)&&j===0)plane(x,lip+.38,-.075,.59,.186,shaft)
         if((n===55||n===57||n===79||n===81)&&rand()<.09){
           box(x,lip+.21,.055,.745,.406,.62,0x95948c)
           plane(x,lip+.225,.372,.698,.32,vents)
           for(let s of [-1,1])rod(x+s*.265,lip-.265,.065,x+s*.265,lip+.015,.327,.023,ink,5)
         }
       })
     }
     // Roof entablatures. No. 73 lost its original cast cornice.
     relay(target+crown*.5,crown,n===73?.065:.027,n===73?F('redbrick'):topMetal)
     if(n===73){
       ridge(H-.087,.172,.174,.36,F('concrete'))
       return
     }
     ridge(target+.064,.11,.276,.33,topMetal)
     ridge(H-.364,.148,.239,.34,topMetal)
     ridge(H-.202,.193,.456,.587,topMetal)
     ridge(H-.078,.084,.556,.683,topMetal)
     ridge(H-.021,.042,.572,.719,ink)
     for(const x of centers){
       if(twin){
         plane(x,target+.511,.031,span-.035,.482,glass)
         box(x,target+.511,.07,.077,.493,.093,edge)
         box(x,target+.247,.11,span+.118,.074,.19,edge)
       }else{
         box(x,target+crown*.31,.063,span-.191,.174,.133,topMetal)
       }
     }
     if(n!==65&&n!==83&&n!==55){
       const cnt=bays*(n===57?6:5)
       for(let j=0;j<cnt;j++)box(W*((j+.5)/cnt-.5),H-.337,.256,.124,.139,.228,topMetal)
     }
     for(let j=0;j<=bays;j++){
       if(j>0&&j<bays&&(n===65||n===79||n===83||n===55))continue
       if(n===65&&j===bays||n===67&&j===0)continue
       const cx=j===0?-W*.5+.215:j===bays?W*.5-.215:axis(j)
       const brackets=twin&&(j===0||j===bays)?[-.097,.097]:[0]
       for(const t of brackets){
         box(cx+t,H-.564,.156,.179,.55,.355,topMetal)
         box(cx+t,H-.442,.269,.192,.149,.332,topMetal)
         box(cx+t,H-.653,.23,.142,.382,.192,topMetal,0,-.45)
         box(cx+t,H-.849,.122,.191,.079,.272,topMetal)
       }
     }
   })
   if(k.phases)k.phases(draw)
   else draw()
 }

 // Thomas's main elevation on Broome is the all-stone face. The side
 // elevation returns to brick two bays round the corner on Greene.
 k.westBroome=()=>{
   const b=k.buildings.find(o=>o.num===55),W=b.depth,H=b.h
   const wall=F('limestone'),metal=F('cream'),shop=F('iron')
   const floor=(H-1-4.65)/4,d=(W-.41)/6,axis=j=>(j-3)*d
   k.group(-7.7-W/2,0,0,0,()=>{
     const cornice=(y,h,out,m=wall)=>box(0,y,out*.5,W+Math.min(.052,(out-.274)*.133),h,out,m)
     for(let i=0;i<=6;i++){
       const x=axis(i),outside=i===0||i===6
       box(x,2.3,.063,.375,4.6,.574,shop)
       rod(x,.55,.301,x,3.79,.301,.167,shop,12)
       box(x,.313,.318,.416,.61,.39,shop)
       for(const [y,w,h] of [[.64,.451,.112],[3.58,.371,.095],[3.746,.449,.24],[3.924,.482,.081]]){
         box(x,y,.35,w,h,w,shop)
       }
       for(let j=-1;j<=1;j++)box(x+j*.134,3.744,.581,.056,.19,.08,shop)
       if(i===6)continue
       const p=axis(i+.5),span=d-.346
       plane(p,2.1,.028,span,4.2,glass)
       box(p,.236,.097,span,.463,.19,shop)
       box(p,3.201,.105,span,.127,.19,shop)
       box(p,1.912,.136,.075,3.81,.114,shop)
       if(i===2||i===3){
         box(p,.091,.187,span,.18,.379,ink)
         for(const u of [-1,1]){
           box(p+u*(span*.25),.262,.206,span*.451,.218,.051,ink)
           rod(p+u*.108,1.022,.23,p+u*.108,1.572,.23,.023,metal)
         }
       }
     }
     cornice(4.315,.685,.527,shop)
     cornice(4.099,.078,.609,metal)
     cornice(4.614,.122,.697,metal)
     for(let i=0;i<48;i++)box((i-23.5)*W/48,4.474,.588,.112,.162,.148,metal)
     for(let f=0;f<4;f++){
       const y=4.65+floor*f,head=y+floor-.54,lip=y+.44,mid=(head+lip)/2
       cornice(y+.22,.44,.274)
       cornice(head+.27,.54,.268)
       cornice(y+.368,.119,.424)
       cornice(head+.433,.146,.453)
       cornice(head+.333,.073,.39)
       for(let j=0;j<=6;j++){
         const x=axis(j),w=d-.739,l=j===0?-W/2:x-.3695,r=j===6?W/2:x+.3695
         box((l+r)/2,mid,.132,r-l,head-lip,.264,wall)
         if(j===0||j===6){
           for(let a=0;a<9;a++)box((l+r)/2,lip+(a+.5)*(head-lip)/9,.277,(r-l)*(a%2?.942:.81),(head-lip)/9-.017,.146,wall)
         }else{
           box(x,mid,.279,.436,head-lip,.148,wall)
           box(x,head-.092,.344,.582,.176,.175,wall)
           box(x,lip+.093,.342,.525,.182,.173,wall)
         }
         if(j===6)continue
         const p=axis(j+.5)
         plane(p,mid,.013,w+.001,head-lip+.001,glass)
         box(p,mid,.068,w,.083,.078,ink)
         box(p,mid,.068,.066,head-lip,.078,ink)
         for(const side of [-1,1]){
           box(p+side*(w/2-.041),mid,.066,.085,head-lip,.082,ink)
           box(p+side*.552,head+.247,.354,.146,.177,.191,wall)
         }
         k.group(p,head,.265,0,()=>arch(0,0,w,.21,wall,false))
       }
     }
     cornice(H-.511,1.02,.284,metal)
     cornice(H-.91,.156,.412,metal)
     cornice(H-.27,.215,.619,metal)
     cornice(H-.093,.154,.776,metal)
     for(let i=0;i<25;i++){
       const x=(i-12)*(W-.461)/24
       box(x,H-.519,.37,.168,.33,.316,metal)
       box(x,H-.57,.434,.139,.419,.181,metal,0,-.658)
     }
     // Broad pediment spanning the central bays.
     const length=W*.412
     for(let j=0;j<32;j++){
       let x=(j+.5-16)*length/16,h=.99*(1-Math.abs(x)/length)
       box(x,H+h*.5,.19,length/16,h,.38,metal)
     }
     for(const sign of [-1,1])box(length*.5*sign,H+.515,.264,Math.hypot(length,1)+.115,.169,.675,metal,0,0,-Math.atan(1/length)*sign)
   })
 }
}
