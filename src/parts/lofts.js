// SoHo secondary streets. Architecture varies with LPC material, use and
// dates. See research/lofts.md for the limits of the block-level survey.
;(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const mix=(a,b,f)=>a+(b-a)*f
 function seedMix(f,j,seed){
   let v=(seed^Math.imul(f+73,0x42319365)^Math.imul(j+397,0x73152759))>>>0
   v=Math.imul(v^(v>>>16),0x7feb352d)
   return v^(v>>>15)
 }
 const names=['A T E L I E R','B O O K S','CASA','M A I S O N','C O F F E E','G A L L E R Y','PERFUMERIE','STUDIO','Loft','C H A N E L','OBJECTS','G U C C I','DELI','edition','ARCHIVE','FINE ART','FANELLI','CAFE','Sam Edelman','splendid','JUDD','NO PARKING','N E W   Y O R K','OPEN','1','2','3','4','5','6','7','8','9','0','RECEIVING','D E S I G N','G A L E R I E','apothecary','BOOKSHOP','S O H O','LEATHER','studio','ANTIQUES','OFFICE','PROVISIONS','home','S H O E S','CAFFÈ','Workshop','S I L K','S U P P L Y','FRAGRANCE','LIGHTING','flower market','M E N S W E A R','collective','optical','MODERN','D E N I M','E D I T','TEXTILES','S A L O N','C A S H M E R E','DOWNTOWN']
 const finishes=['cream','white','iron','slate','limestone','sandstone','redbrick','sootbrick','buffbrick','redbrick','charcoal','concrete']
 const walls=['#d9cbb0','#e2e0d7','#565959','#495461','#d2bfaa','#c69c7d','#995748','#674139','#bd9572','#995748','#272a2c','#9f988b']
 const display=[0x303639,0x303437,0xb69c7d,0xe4d3ba,0x383032,0xd6b697,0x282225,0x765548,0x482825,0x46464c]
 const suits=[0xcdb6a1,0xe6e2d9,0x1d1e20,0x5c514c,0x252735,0x88786e,0x644136,0x343944]
 const panels=[[0xaba7a2,0x7b2d26,0x342920],[0x82422d,0x353033,0xbfa16d],[0x313327,0xb5a892,0x604833],[0x1d2120,0x373c37,0x9a6841],[0x874638,0xceb187,0x0a1825]]
 const cache=new WeakMap()
 function set(k){
   const shared=k.shared||k
   if(cache.has(shared))return cache.get(shared)
   const T=k.T, rand=k.rng(7121997)
   const trim=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:.074})
   const glow=new T.MeshBasicMaterial({vertexColors:true})
   const fonts=[]
   const letters=k.tex(1536,1024,c=>{
     c.textAlign='center';c.textBaseline='middle'
     for(let i=0;i<64;i++){
       const x=i%4*384,y=(i>>2)*64,text=names[i]
       let book=i>=24&&i<=33
       c.font=book?'bold 52px Georgia':i===16||i===17?'bold 52px Arial':i===18||i===13?'italic 48px Georgia':i%3===2?'bold 43px Arial':'46px Georgia'
       let width=Math.min(373,Math.ceil(c.measureText(text).width)+6)
       fonts[i]=[(x+192-width*.5)/1536,1-(y+62)/1024,(x+192+width*.5)/1536,1-(y+2)/1024,width/60]
       c.fillStyle='#fff'
       c.fillText(text,x+192,y+34,width-4)
     }
   })
   const ink=new T.MeshBasicMaterial({map:letters,vertexColors:true,alphaTest:.32})
   const tile=k.tex(1024,1536,(c)=>{
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     function grad(x,y,w,h,s,e){
       const g=c.createLinearGradient(0,y,0,y+h)
       g.addColorStop(0,s);g.addColorStop(1,e);rect(x,y,w,h,g)
     }
     for(let id=0;id<16;id++){
       const isShop=id>=12,brick=id>=6&&id<10,wall=walls[id]||['#26302b','#5d4e3d','#3a3334','#353539'][id%4]
       const margin=isShop?15:brick?56:id<4?24:36,ww=256-margin*2
       c.save();c.translate(256*(id%4),384*(id>>2))
       c.beginPath();c.rect(0,0,256,384);c.clip()
       rect(0,0,256,384,wall)
       if(brick){
         for(let y=0;y<384;y+=6)for(let x=y%12?-10:0;x<256;x+=20){
           c.globalAlpha=rand()*.29;rect(x,y,19,5,rand()<.4?'#dec4a9':'#2f1615')
         }
         c.globalAlpha=1
       }
       const top=isShop?65:46,bottom=isShop?366:318
       rect(margin-4,top-7,ww+8,bottom-top+14,'#161811')
       grad(margin,top,ww,bottom-top,'#162325','#545258')
       for(let x=margin;x<256-margin;x+=ww*.25)rect(x,top,ww*.25,300,'rgba(15,9,3,'+rand()*.4+')')
       if(isShop){
         rect(margin,top,ww,298,'#211c174f')
         for(let i=0;i<4;i++){
           let x=margin+ww*(i+.5)/4
           rect(x-3,top+30,7,5,'#ffe8aa');grad(x-19,top+34,39,100,'#ffb76777','#ffae5900')
           rect(x-19,187+rand()*40,38,96,'#a9896a75')
         }
         rect(margin+5,bottom-65,ww-10,62,'#765f5057')
         rect(margin,bottom-14,ww,14,'#b18f7654')
       }else{
         grad(margin,top,ww,76,'#151918a7','#3b331e00')
         rect(margin-10,bottom+8,ww+20,10,'#706153')
         for(let x of [1,245]){
           rect(x,0,9,384,'#231c1536');rect(x+3,0,2,384,'#fffbee36')
         }
       }
       const rib=id===0||id===1?'#b5aea0':'#211f1a'
       for(let x of [margin,126,256-margin-4])rect(x,top,5,bottom-top,rib)
       rect(margin,top+(isShop?70:121),ww,5,rib)
       rect(margin-10,top-12,ww+20,9,'#ccba9c83')
       grad(0,0,256,50,'#0f111496','#181b1a00')
       if(id<6||isShop){rect(0,1,256,4,'#fff1c94c');rect(0,376,256,8,'#100f0f75')}
       c.restore()
     }
   })
   const far=new T.MeshStandardMaterial({map:tile,roughness:.79})
   // The packed +32 row offset selects one of sixteen window types.
   // All distant frontages share the same four vertices per storey band.
   far.customProgramCacheKey=()=> 'SoHo loft tiled distant v4'
   far.onBeforeCompile=s=>{
     k.night?.emission(s)
     const vary='varying vec2 loftFace;\n'
     s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n loftFace=vec2((modelMatrix*vec4(position,1.)).y,floor(fract(dot(position,normal)*.037+.91)*29.));')
     s.fragmentShader=vary+s.fragmentShader.replace('#include <map_fragment>',`
       float key=floor((vMapUv.y+.01)/32.);
       vec2 s0=vec2(vMapUv.x,vMapUv.y-key*32.);
       vec2 bay=floor(s0);
       vec2 pos=fract(s0);
       vec2 coord=(vec2(mod(key,4.),3.-floor(key/4.))+.009+.982*pos)*.25;
       vec3 tileColor=textureGrad(map,coord,dFdx(vMapUv)*.2455,dFdy(vMapUv)*.2455).rgb;
       // Front and rear elevations use the same atlas. Each street wall
       // has its own blinds and reflected floor phase, stable as it moves.
       vec3 N=normalize(vNormal);
       vec3 view=normalize(vViewPosition);
       vec2 qBay=bay+loftFace.y*.347;
       float jitter=fract(dot(fract((qBay+.2)*vec2(.737,.561)),qBay.yx+.384));
       float m=key>11.? .11:key<4.? .13:key<6.? .16:.24;
       vec2 aa=clamp(fwidth(s0),vec2(.002),vec2(.65));
       vec2 inside=.5-abs(pos-.5)-vec2(m,.176);
       vec2 mask=smoothstep(-aa*.45,aa*.45,inside);
       float weight=mask.x*mask.y*(1.-smoothstep(.22,.59,max(aa.x,aa.y)));
       if(weight>.001){
          float viewY=(loftFace.x-cameraPosition.y)*inversesqrt(max(dot(vViewPosition,vViewPosition),.01));
          float glance=1.-clamp(abs(dot(N,view)),0.,1.);
          float lifted=smoothstep(-.19,.47,viewY);
          float floorLight=fract(jitter*17.73);
          float blind=smoothstep(.682,.746,jitter)*smoothstep(-aa.y,aa.y,pos.y-.828+floorLight*.592);
          vec3 room=mix(tileColor*(.63+.87*floorLight),vec3(.198,.163,.119),.70*blind);
          vec3 light=mix(vec3(.058,.052,.048),vec3(.137,.205,.288),lifted);
          light*=.84+.22*jitter;
          tileColor=mix(tileColor,mix(room,light,.08+.53*glance*glance+.2*lifted),weight);
       }
       diffuseColor.rgb*=tileColor;
   `).replace('#include <opaque_fragment>',`
       #ifdef CITY_INTERIOR
         vec2 footprint=fwidth(s0);
         float blend=smoothstep(.218,.841,max(footprint.x,footprint.y));
         float opening=mix(mask.x*mask.y,(1.-2.*m)*.648,blend);
         vec3 room=nxTenancy(s0,loftFace.y*29.+key,.108,footprint);
         if(key>=12.)room=nxCycle.x*(.54*nxDisplay(tileColor,key+loftFace.y,.17)+vec3(.063,.042,.026));
         outgoingLight+=room*(.491+.223*jitter*(1.-blend))*opening;
       #endif
       #include <opaque_fragment>
   `)}
   glow.userData.noShadow=ink.userData.noShadow=true
   const out={trim,glow,ink,far,fonts}
   cache.set(shared,out)
   return out
 }
 // Group profile strips by material. Gradient vertex colours under reveals
 // stand in for the occlusion under ledges even outside shadow-map coverage.
 function pen(k,assets){
   const {T}=k,groups=new Map(),co=new T.Color()
   function batch(mat){
     let g=groups.get(mat)
     if(!g)groups.set(mat,g={p:[],uv:[],c:[],i:[]})
     return g
   }
   function q(a,b,c,d,m,u=0,v=0,U=1,V=1,t=1,B=1){
     const vc=typeof m==='number',mat=vc?assets.trim:m, g=batch(mat),n=g.p.length/3
     g.p.push(...a,...b,...c,...d);g.uv.push(u,v,U,v,U,V,u,V)
     if(mat.vertexColors){
       co.set(vc?m:t)
       const r=co.r,j=co.g,z=co.b
       g.c.push(r,j,z,r,j,z,r*B,j*B,z*B,r*B,j*B,z*B)
     }
     g.i.push(n,n+1,n+2,n,n+2,n+3)
   }
   function face(x,y,z,w,h,m,B=1){
     const a=x-w*.5,b=a+w,d=y+h
     q([a,y,z],[b,y,z],[b,d,z],[a,d,z],m,0,0,w,h,1,B)
   }
   function tile(x,y,z,w,h,id,n,r){
     const a=x-w*.5,b=a+w,d=y+h
     q([a,y,z],[b,y,z],[b,d,z],[a,d,z],assets.far,.0001,id*32+.0001,n-.0001,id*32+r-.0001)
   }
   function sign(i,x,y,z,h,max,m,theta=0){
     const [u,v,U,V,ratio]=assets.fonts[i],w=Math.min(max,h*ratio)
     const dx=Math.cos(theta)*w*.5,dz=-Math.sin(theta)*w*.5
     q([x-dx,y-h*.5,z-dz],[x+dx,y-h*.5,z+dz],[x+dx,y+h*.5,z+dz],[x-dx,y+h*.5,z-dz],assets.ink,u,v,U,V,m)
   }
   function block(x,y,z,w,h,d,m,planes=15,B=1){
     let a=x-w*.5,b=x+w*.5,c=y+h,e=z-d
     face(x,y,z,w,h,m,B)
     if(planes&1)q([a,y,e],[a,y,z],[a,c,z],[a,c,e],m,0,0,d,h)
     if(planes&2)q([b,y,z],[b,y,e],[b,c,e],[b,c,z],m,0,0,d,h)
     if(planes&4)q([a,y,e],[b,y,e],[b,y,z],[a,y,z],m,0,0,w,d)
     if(planes&8)q([a,c,z],[b,c,z],[b,c,e],[a,c,e],m,0,0,w,d)
     if(planes&16)q([b,y,e],[a,y,e],[a,c,e],[b,c,e],m,0,0,w,h)
   }
   function flush(){
     for(const [m,{p,c,uv,i}] of groups){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
       g.setIndex(i);g.computeVertexNormals();k.add(g,m)
     }
   }
   return {q,face,block,tile,sign,flush}
 }
 function survey(k,b){
   const w=Math.max(.55,b.w-.018),h=Math.max(1.6,b.h),seed=Number(b.seed)||Number(b.id)||Math.round(151*b.x+87*b.z)
   const rng=k.rng(seed^Math.imul(seed,368957)),pick=a=>a[Math.floor(rng()*a.length)]
   const mat=b.mat||'',style=b.style||'',date=parseInt(b.date)||0,addr=b.address||''
   const judd=String(b.id)==='1007585'||/^101 Spring\b/i.test(addr),apple=String(b.id)==='1007985'
   const fanelli=String(b.id)==='1007611'||/^94 Prince\b/i.test(addr),sam=String(b.id)==='1007622'
   const early=date>0&&date<1855||/Federal|Greek Revival/i.test(style)
   const modern=!judd&&(date>1950||/Glass|Concrete|Aluminum/i.test(mat))
   const foundry=!modern&&(/cast.iron|^iron/i.test(mat)||judd)
   const brick=early||/brick/i.test(mat)||apple
   const id=judd?2:apple?6:modern?pick([10,11,4]):foundry?pick([0,0,1,1,2,3]):brick?pick([6,7,8,9,9]):pick([4,5,11])
   const rich=/Romanesque|French|Italianate|Renaissance/i.test(style)
   const arch=apple||!early&&!modern&&!judd&&(rich||rng()<(foundry?.43:.32))
   const gh=Math.min(4.65,h-.04),upper=h-gh
   const rows=upper<1.86?0:judd?4:clamp(Math.round((+b.floors>1)?b.floors-1:(upper-.45)/(early?3.12:modern?3.62:4.22)),Math.ceil((upper-.45)/6.4),Math.max(1,Math.floor((upper-.35)/2.63)))
   const cols=clamp(Math.round(w/(apple?3.82:modern?3.1:early?2.34:foundry?2.58:2.61)),1,30)
   const ground=clamp(Math.round(w/(apple?3.82:early?2.4:2.85)),1,24)
   const corn=Math.min(upper*.12,modern?.26:rich?.89:.68)
   const metal=judd?0x4a4f4a:pick([0x22292c,0x32322f,0x433b35,0x333737,0x413732])
   const cap=foundry?parseInt(walls[id].slice(1),16):pick([0x866756,0xc4b294,0xc1b29f,0xac9276,0x685b51])
   const paint=judd?0x444c46:fanelli?0x4a2721:apple?0x25272a:pick([0x284438,0x1a2226,0x524336,0x353839,0x222223,0x4a3a2a,0x202628,0x29303b,0x423638])
   const escape=sam||(!modern&&!judd&&!apple&&rows>=2&&w>5.7&&rng()<(foundry?.17:.32))
   return {w,h,rng,pick,judd,apple,fanelli,sam,early,modern,foundry,brick,id,arch,gh,upper,rows,cols,ground,corn,cap,metal,paint,escape,seed}
 }
 function upperFloors(k,p,L,lod){
   const {w,h,rng,pick,judd,apple,early,modern,foundry,brick,id,arch,gh,upper,rows,cols,corn,cap,metal}=L
   if(upper<.045)return
   const {q,face,tile,block}=p,wall=k.finish(finishes[id]),glass=k.finish('glass')
   const cw=w/cols,rh=(upper-corn)/Math.max(1,rows),rb=brick&&!apple?.52:early?.5:foundry?.79:modern?.86:.68
   const opening=Math.min(cw-.13,cw*rb),pier=cw-opening,small=cols*rows<=45,excess=cols*rows>108
   const backing=foundry?-.172:modern?-.09:-.253
   if(!rows){block(0,gh,.002,w,upper,.487,wall,7);return}
   // Keep the same number of windows, floors and crown across all levels.
   if(lod>0){
     const detail=lod===1&&rows*cols<64
     if(!detail)tile(0,gh,-.031,w,upper-corn,id,cols,rows)
     else{
       // A thin reflective sheet carries the same view of the opposite
       // street as the close model. Build only the principal divisions.
       q([-w/2,gh,-.132],[w/2,gh,-.132],[w/2,gh+upper-corn,-.132],[-w/2,gh+upper-corn,-.132],
         glass,-cols,-rows,0,0)
       const sash=foundry&&id<=1?cap:metal
       for(let f=0;f<rows;f++){
         const low=gh+rh*f,base=low+rh*(brick&&!apple?.18:judd?.08:.136)
         const head=low+rh-(modern?.22:early?.49:Math.min(.53,rh*.133))
         face(0,low,-.011,w,base-low,wall)
         face(0,head,-.011,w,low+rh-head,wall)
         face(0,base-.092,.052,w,.11,cap)
         face(0,base+(head-base)*(modern?.71:.5),-.022,w,.071,sash)
         for(let j=0;j<cols;j++)if((seedMix(f,j,L.seed)&15)<3&&!judd){
           const drop=(head-base)*(.25+.074*((j+f)%4))
           face((j+.5-cols*.5)*cw,head-drop,-.11,opening-.02,drop,0x958d81,.44)
         }
       }
       if(opening>1.65||modern||judd)for(let j=0;j<cols;j++)
         face((j+.5-cols*.5)*cw,gh,-.048,.061,upper-corn,sash)
     }
     if(lod===1){
       for(let j=0;j<=cols;j++){
         const zw=j===0||j===cols?pier*.5:pier
         let x=(j-cols*.5)*cw+(j===0?pier*.25:j===cols?-pier*.25:0)
         block(x,gh,.043,zw,upper-corn,.106,wall,3)
       }
       for(let f=1;f<rows;f++)block(0,gh+f*rh-.07,.138,w,.138,.172,cap,4)
     }
     block(0,h-corn,.238,w,corn,.723,cap,7)
     if(lod===1){
       block(0,h-.18,.486,w,.18,.32,wall,7)
       if(!modern&&w<30){
         const n=Math.floor(w*.99)
         for(let j=0;j<n;j++)face(w*((j+.5)/n-.5),h-corn*.92,.271,.169,corn*.65,cap,.53)
       }
     }
     return
   }
   const shape=arch?Math.min(.67,opening*.29,rh*.174):0
   const split=judd||modern||opening>1.7||rng()<.38
   const sash=foundry&&id<=1&&rng()<.51?0xd4cabc:metal
   for(let j=0;j<=cols;j++){
     let edge=j===0||j===cols,pw=edge?pier*.5:pier
     let x=(j-cols*.5)*cw+(j===0?pier*.25:j===cols?-pier*.25:0)
     block(x,gh,0,pw,upper-corn,.48,wall,3)
     if(foundry||apple||!brick&&rng()<.42){
       // Recesses on the iron shafts read in both sun and sky light.
       block(x,gh+.05,.058,pw*.79,upper-corn-.05,.062,cap,3)
       if(!modern&&small){
         block(x,gh+.05,.10,pw*.39,upper-corn-.05,.05,wall,3)
         face(x,gh+.05,.105,pw*.235,upper-corn-.05,cap,.81)
       }
       if(!modern)for(let f=0;f<rows;f++){
         let y=gh+f*rh
         block(x,y+.051,.137,pw*.95,.245,.145,cap,3)
         block(x,y+rh-.53,.145,pw*.98,.139,.152,cap,7,.66)
         if(small)block(x,y+rh-.405,.19,pw,.054,.192,wall,7)
       }
     }
   }
   let airPosition=Math.floor(cols*rng())
   for(let f=0;f<rows;f++){
     const y=gh+rh*f,level=y+rh,baseH=rh*(brick&&!apple?.18:judd?.08:.136)
     const top=level-(modern?.22:early?.49:Math.min(.53,rh*.133))
     const base=y+baseH,bh=top-base,slats=rng()
     if(!brick||apple){
       block(0,level-.24,.116,w,.222,.18,cap,4,.61)
       if(!modern)block(0,level-.24,.179,w,.055,.09,cap,4)
       if(foundry&&f<rows-1)block(0,level-.047,.238,w,.062,.124,wall,4)
     }else if(f===0&&rows>3||f===rows-2)block(0,level-.235,.109,w,.145,.159,cap,4)
     // Continuous glass slab across each row with genuine recesses in front.
     const span=(w-pier*.528)*.5
     q([-span,base-.008,backing],[span,base-.008,backing],[span,top+.011,backing],[-span,top+.011,backing],
       glass,-cols,-1,0,0)
     for(let j=0;j<cols;j++){
       const cx=(j+.5-cols*.5)*cw,left=cx-opening*.5
       block(cx,y,0,opening+.002,baseH,.465,wall,8)
       const useArch=shape>0&&(foundry||f===0||f===rows-1||apple),rise=useArch?shape:0
       if(useArch){
         let n=small?8:excess?3:5,x0=left,y0=top-rise
         for(let i=1;i<=n;i++){
           const t=2*i/n-1,x1=left+i*opening/n,y1=top-rise+rise*Math.sqrt(Math.max(0,1-t*t))
           q([x0,y0,0],[x1,y1,0],[x1,level,0],[x0,level,0],wall)
           q([x0,y0,backing-.02],[x1,y1,backing-.02],[x1,y1,0],[x0,y0,0],cap)
           if(!excess){
             q([x0,y0,.079],[x1,y1,.079],[x1,y1+.146,.079],[x0,y0+.146,.079],cap,0,0,1,1,1,.73)
             q([x0,y0,0],[x1,y1,0],[x1,y1,.079],[x0,y0,.079],cap)
           }
           x0=x1;y0=y1
         }
         if(!excess)block(cx,top-.044,.122,Math.min(.225,opening*.15),.26,.142,cap,7)
       }else block(cx,top,0,opening+.002,level-top,.456,wall,4)
       if(!excess){
         block(cx,base-.09,.105,opening+Math.min(pier*.38,.24),.116,.205,cap,7)
         // Keep the stone underside 8 mm clear of the brick soffit directly behind it.
         if(!useArch&&brick)block(cx,top,.106,opening+Math.min(.286,pier*.49),.21,.098,cap,7,.83)
       }
       // Glazing bars are proud of the glass, with occasional partly lowered blinds.
       let bar=base+bh*(modern?.71:judd?.5:.493)
       if(split)block(cx,base,backing+.063,.054,bh,.06,sash,excess?0:3)
       if(!modern||f===0)block(cx,bar,backing+.071,opening,.066,.067,sash,excess?0:4)
       if(!excess&&!judd&&(slats<.22||rng()<.16)){
         const drop=bh*(.28+.32*rng())
         face(cx,top-drop,backing+.018,opening-.02,drop,pick([0x948f81,0x776f66,0x98958e,0x777772]),.42)
         face(cx,top-drop,backing+.023,opening-.02,.037,0xbdb7aa)
       }
       if(!modern&&!judd&&j===airPosition&&rng()<.33&&opening>1.03){
         let x=cx+opening*.19
         block(x,base+.04,.286,.675,.382,.505,0xb5b0a2,7)
         face(x,base+.076,.29,.59,.29,0x46494a)
         for(let a=0;a<7;a++)face(x,base+.09+a*.039,.298,.58,.021,0x99998f)
       }
     }
   }
   const over=modern?.242:judd?.416:.542
   block(0,h-corn,.074,w,corn,.561,wall,15)
   if(!modern){
     block(0,h-corn+.012,.174,w,.105,.201,cap,7)
     if(corn>.49){
       const count=Math.max(1,Math.floor(w/(brick?.49:.605)))
       for(let j=0;j<count;j++){
         let x=((j+.5)/count-.5)*w
         block(x,h-corn*.76,over*.65,.131,corn*.47,over*.66,cap,7,.71)
         if(small)block(x,h-corn*.52,over*.83,.185,corn*.19,over*.81,cap,7)
       }
     }
   }
   block(0,h-.221,over*.89,w,.129,over,cap,7,.78)
   block(0,h-.099,over,w,.126,over+.12,wall,15)
   block(0,h+.018,over+.02,w,.039,over+.3,metal,15)
 }
 // Geometry for display rooms is shallow by design. A second, oblique view
 // down the block must still see sides, a threshold, ceiling and actual goods.
 function shops(k,b,p,L,lod,A){
   const {w,h,gh,ground:g,seed,paint,judd,apple,sam,fanelli,modern,cap,metal,cols,rows}=L
   let rng=k.rng(seed^5031437)
   const pick=a=>a[Math.floor(rng()*a.length)]
   const {q,face,tile,block,sign}=p
   const bay=w/g,gs=gh/4.65,iron=k.finish('iron'),glass=k.finish('shopglass')
   const tiny=gs<.68||bay<1.74,front=/Prince|Spring|Broome|Grand/i.test(b.street||'')||Math.abs(Math.sin(b.ry||0))<.5
   const gucci=String(b.id)==='1007308'&&!front||/^63 Wooster\b/i.test(b.address)
   const chanel=!front&&(/120 Wooster\b/i.test(b.address)||/Wooster/i.test(b.street)&&b.num===120)
   const post=apple&&front,coffee=fanelli&&front
   const split=judd||apple||gucci||chanel||fanelli?1:sam?2:Math.max(1,Math.round(g/(rng()*1.45+3.5)))
   const tileId=12+Math.floor(rng()*4),jaw=.68*gs,head=gh-jaw,stile=Math.min(bay*.21,modern?.195:.302)
   const bold=pick([0xbe9c67,0xa09178,0xd3b887,0xbbbbad]),body=pick([0xede2d6,0xd4b395,0xd7c1a1,0xcbb297]),dark=0x161716
   function warm(x,y,z,w,h,C,factor){
     const left=x-w*.5,right=left+w
     q([left,y,z],[right,y,z],[right,y+h,z],[left,y+h,z],A.glow,0,0,1,1,C,factor)
   }
   function spot(x,low,z,width,height,color){
     const spans=[0,.11,.26,.49,.72,.86,1],ints=[.32,.49,.74,.98,.74,.49,.32],C=new k.T.Color(color)
     for(let ix=1;ix<spans.length;ix++){
       const left=x+(spans[ix-1]-.5)*width,right=x+(spans[ix]-.5)*width
       q([left,low+height,z],[left,low,z],[right,low,z],[right,low+height,z],A.glow,0,0,1,1,C.clone().multiplyScalar(ints[ix-1]),ints[ix]/ints[ix-1])
     }
   }
  
   if(lod>0){
     // Cross-street rows sit 26 mm forward of the lot line. A 35 mm
     // recess puts the distant shop exactly on the adjoining display's
     // 9 mm return. Keep this face just ahead of the corner instead.
     tile(0,0,b.cross?-.019:-.035,w,gh,tileId,g,1)
     block(0,head,.15,w,jaw,.252,paint,4)
     if(lod===1)for(let i=0;i<=g;i++)block((w-stile)*(i/g-.5),0,.07,stile,head,.21,paint,3)
   }else{
     // Bulkhead, crown, transom. The shade gradient beneath the cap is
     // important in the streets with no direct sun.
     block(0,head,.125,w,jaw,.64,paint,15,.62)
     block(0,gh-.089*gs,.324,w,.106*gs,.584,cap,15)
     block(0,gh-.166*gs,.227,w,.081*gs,.28,paint,7)
     block(0,head,.195,w,.072*gs,.132,paint,7)
     face(0,head+.075*gs,.128,w,.021*gs,bold)
     face(0,gh-.23*gs,.127,w,.021*gs,dark)
     block(0,0,.023,w,.044*gs,3.972,0x958578,8)
     block(0,head-.081,-.119,w,.091,3.88,0x8c7963,4)
     for(let j=0;j<=g;j++){
       const x=(j/g-.5)*(w-stile),edge=j===g||j===0
       const post=judd?iron:modern?paint:edge||j%2===0?paint:metal
       block(x,0,b.cross?.092:.104,stile,head,.49,post,3)
       if(!tiny){
         block(x,.485*gs,.151,stile*.53,head-.812*gs,.052,post,3)
         block(x,0,.207,stile,.443*gs,.355,post,11)
         block(x,.431*gs,.233,stile,.061*gs,.397,post,11)
         block(x,head-.237*gs,.203,stile,.225*gs,.24,post,7)
         block(x,head-.286*gs,.233,stile,.061*gs,.193,post,7)
         if(j===0||j===g)face(x,.026,.218,stile*.79,.082*gs,dark)
       }
     }
   }
   const flags=new Set(),types=[0,1,2,3,4,5,6,7,8,10,13,14,15,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63]
   for(let t=0;t<split;t++){
     rng=k.rng(seedMix(t,11,seed))
     const start=Math.round(t*g/split),end=Math.round((t+1)*g/split),n=end-start
     if(n<1)continue
     let number=pick(types)
     if(flags.has(number))number=pick(types)
     flags.add(number)
     const doc=apple||judd||fanelli||gucci||chanel||sam
     const type=gucci?11:chanel?9:coffee?16:sam&&front?18+t:judd?20:apple?22:number
     const cafe=[4,12,16,44,47].includes(type)
     const gallery=[5,7,10,15,20,35,36,43,52,57].includes(type)
     const books=[1,14,38].includes(type), fragrance=[6,37,51].includes(type)
     const home=[2,42,45,60].includes(type),service=!doc&&!front&&rng()<.225&&n>=3
    
     const cx=(.5*(start+end)-g*.5)*bay,sw=bay*n
     if(!service&&!doc&&lod<2){
       const lamps=Math.max(1,Math.ceil(sw/5.27))
       const bulb=cafe?0xffaf64:gallery?0xf1eddc:books?0xffd395:0xffddbd
       for(let i=0;i<lamps;i++)k.night?.light(cx+sw*((i+.5)/lamps-.5),2.53,.282,bulb,.713,'store')
     }
     const entrance=start+(coffee?0:rng()<.44?Math.floor(n/2):rng()<.5?0:n-1)
     const idPlate=Number(b.num)>0&&Number(b.num)<9999&&b.address&&/\d/.test(b.address)
     const bg=gallery?0xc8bdad:apple?0xe9e0d9:cafe?0x614434:pick(display)
     const canopy=coffee||(!doc&&!service&&!tiny&&rng()<.195)
     const branded=gucci||chanel||sam&&front||coffee||!doc&&!service&&rng()<.69
     const doubleDoor=bay>2.36
     if(canopy&&lod<2){
       let half=sw*.5-.076,Z=1.246,Y=head+.148*gs,C=pick([0x242629,0x2b3a2f,0xc3b59d,0x403836,0x182735])
       if(coffee)C=0x692f2c
       q([cx-half,Y-.46,Z],[cx+half,Y-.46,Z],[cx+half,Y,.138],[cx-half,Y,.138],C)
       q([cx-half,Y,.138],[cx+half,Y,.138],[cx+half,Y-.46,Z],[cx-half,Y-.46,Z],C)
       block(cx,Y-.761,Z+.014,2*half,.302,.035,C,31)
       face(cx,Y-.736,Z+.038,2*half,.025,bold)
       if(lod===0)for(let side of [-1,1])k.rod(cx+side*half,Y,.118,cx+side*half,Y-.459,Z,.019,metal,5)
     }
     if(branded&&lod<2){
       const labelH=canopy?.209:.305,dist=canopy?1.31:.165
       sign(type,cx,canopy?head-.458:head+jaw*.436,dist,labelH*gs,sw*.72,coffee?0xff7057:0xe6ddcb)
       if(coffee){
         block(cx,gh+.083,.356,Math.min(sw-.08,4.7),1.093,.284,0x2f2c28,15)
         sign(16,cx,gh+.79,.382,.59,sw-.23,0xfe4931)
         sign(17,cx,gh+.291,.389,.338,sw-.23,0xffd1a5)
       }
     }
     if(lod>0)continue
     // Entrance jambs separate neighbouring tenancies. Side panels extend
     // to the façade edge, keeping corners tidy when viewed from a crossing.
     const roomD=Math.max(.69,Math.min(3.91,(+b.depth||15)*.44,sw*.45))
     const rear=-roomD
     face(cx,.035,rear,sw,head,bg,.61)
     // The jamb's two side faces extend 252 mm into these returns.
     // Set the ends slightly inboard so the paints never share a plane.
     for(let side of [-1,1])block(cx+side*(sw*.5-.046),0,-.134,.06,head,roomD-.08,bg,3)
     const rich=sw<21&&g<=9&&cols*rows<64
     for(let j=start;j<end;j++){
       const x=(j+.5-g*.5)*(bay-stile),width=bay-stile*(1/g+1)
       if(width<=.1)continue
       const door=j===entrance&&!tiny,roll=service&&j===start+(entrance===start?n-1:0)
       const a=x-width*.5,pan=.224*gs,bar=2.89*gs
       if(roll){
         block(x,.048,.017,width,head-.048,.163,0x646766,3)
         for(let n=.062;n<head;n+=.092)face(x,n,.028,width,.017,0x313437)
         block(x,1.4,.057,.57,.194,.062,0xb4966e,15)
         sign(21,x,1.497,.066,.122,.53,0x662416)
         continue
       }
       const doorDepth=door?-.235:-.084
       if(!tiny&&rich){
         const wallTint=gallery?0xcfb8a8:apple?0xa6998c:cafe||books?0x73533d:home?0x968574:0x967253
         spot(x,.17,rear+.006,width*.89,Math.min(head-.385,3.07),wallTint)
         warm(x,2.98*gs,rear+.014,width*.825,.019,0xffdf9d,1)
       }
       face(x,.056,doorDepth,width+.022,head-.08,glass)
       block(x,bar,.016,width,.096*gs,door?.257:.155,paint,15)
       face(x,bar+.012,.019,width,.015*gs,bold)
       if(door){
         const count=doubleDoor?2:1
         for(let d=0;d<count;d++){
           const dw=width/count,midx=a+(d+.5)*dw,signSide=d===1?-1:1
           block(midx,.042,-.155,dw,.286*gs,.093,paint,15)
           face(midx,.064,-.143,dw-.026,.079*gs,bold)
           for(let side of [-1,1])block(midx+side*(dw/2-.043),.05,-.136,.083,bar-.055,.116,paint,3)
           const pull=midx+signSide*(dw/2-.142)
           block(pull,.833*gs,-.021,.042,.676*gs,.045,bold,31)
           for(let y of [.884,1.45])block(pull,y*gs,-.036,.035,.032,.128,bold,7)
           if(d===count-1){
             sign(23,midx,1.678*gs,-.191,.089*gs,.31,0xffebc4)
             for(let l=0;l<4;l++)face(midx,(1.59-.034*l)*gs,-.19,.123+.064*rng(),.011,0xcdc1ad)
           }
         }
         if(idPlate&&t===0){
           const num=String(b.num)
           block(x,bar+.133,-.155,.714,.368,.124,paint,15)
           for(let i=0;i<num.length;i++)if(/\d/.test(num[i]))sign(24+(+num[i]+9)%10,x+(i+.5-num.length*.5)*.142,bar+.323,-.142,.26,.153,bold)
         }
         block(x,0,.127,width,.053,.495,0x8c8070,15)
         if(rich){
           const sideX=a+.077
           block(sideX,1.02,-.023,.121,.248,.168,bold,3)
           for(let y of [1.07,1.124,1.178])face(sideX,y,-.008,.068,.022,dark)
         }
       }else{
         block(x,.033,.044,width,pan,.342,paint,15)
         block(x,.024+pan,.069,width,.064,.34,paint,15)
         for(const X of [a+.035,a+width-.035])block(X,.035,.006,.067,head-.04,.162,paint,3)
         if(!modern&&width>2.08)block(x,bar+.088,.025,.051,Math.max(.05,head-bar-.088),.147,paint,3)
         // Display lighting and furniture are varied by tenancy. The nearest
         // components live at least 0.3m behind the storefront glazing.
         const depth=Math.min(1.4,roomD*.45),z=-depth
         if(books||fragrance||cafe){
           const shelves=rich?4:3
           for(let row=0;row<shelves;row++){
             const low=.745+row*.424
             block(x,low,rear+.52,width*.87,.043,.491,0x977257,15)
             warm(x,low+.048,rear+.409,width*.84,.349,books?0x65442a:0x91623c,2.52)
             warm(x,low+.398,rear+.437,width*.86,.013,0xffebb8,1)
             for(let i=0;i<(rich?8:5);i++){
               let extra=books?.203:.002,pw=(books?.061:.093)+rng()*.048
               let px=x+(i-(rich?3.5:2))*width*(rich?.096:.15)
               let tall=.1+extra+.071*rng()
               face(px,low+.041,rear+.421,pw,tall,pick(suits))
               if(!books)face(px,low+.041+tall,rear+.421,pw*.49,.036,bold)
               if(rich)face(px,low+.05+.38*tall,rear+.428,pw*.69,.038,0xe2d9c7)
             }
           }
           block(x,.07,z+.084,width*.89,.831,.503,bg,15)
           if(rich){
             for(let i=-3;i<=3;i++)face(x+width*.119*i,.152,z+.091,.018,.702,metal)
             face(x,.778,z+.096,width*.89,.018,bold)
           }
           block(x,.898,z+.105,width*.91,.064,.529,0xb7a193,15)
           for(let i=-1;i<=1;i++)block(x+width*i*.24,.97,z,.12,.13+.105*rng(),.118,pick(suits),11)
         }else if(gallery||home){
           const art=pick(panels),size=Math.min(1.37,width*.66),ay=1.82
           block(x,ay-size*.5,rear+.16,size,size,.115,art[0],15)
           face(x,ay-size*.39,rear+.17,size*.42,size*.71,art[1])
           face(x-.07,ay+.086,rear+.189,.76*size,.223*size,art[2])
           block(x+.21,.086,z+.1,size*.45,.819,.53,home?0x5e4133:0xd3c7b1,15)
           block(x+.21,.905,z,size*.19,.318,.189,art[1],15)
           if(rich)k.sphere(x+.21,1.27,z-.089,.166,.16,.152,art[2])
         }else if(apple){
           block(x,.046,z,width*.73,.86,.622,0xbf905e,15)
           for(let i=-1;i<=1;i++){
             block(x+i*.593,.915,z,.381,.022,.216,0x969894,15)
             block(x+i*.593,.931,z-.201,.383,.251,.029,dark,15)
           }
         }else{
           // Individual pieces hang in front of a second rack, with
           // stitched edge, shoulder lines, highlights and neck openings.
           const barH=2.25,back=rear+.28
           block(x,barH,back,width*.88,.045,.049,bold,15)
           for(let i=-3;i<=3;i++){
             const gx=x+i*width*.119
             face(gx,2.059,back,.019,.19,bold)
             const drop=.61+.537*rng()
             face(gx,2.084-drop,back,width*.109,drop,pick(suits),.65)
           }
           const count=width>1.73&&rich&&j%3===1?2:1
           for(let i=0;i<count;i++){
             const px=x+((i+.5)/count-.5)*width*.69,zi=z-.11*i
             const C=pick(suits),lower=pick(suits),tall=.73+.209*rng()
             block(px,.046,zi+.157,.637,.324,.509,body,15,.69)
             block(px,.37,zi+.149,.451,.045,.391,metal,15)
             block(px,.39,zi-.098,.031,1.652,.032,metal,3)
             const hem=1.921-tall
             for(let index=0;index<6;index++){
               const left=px+(index-3)*.068,right=left+.068
               const up=.05-.023*Math.abs(index-3),upR=.05-.023*Math.abs(index-2)
               const f=index%2
               q([left,hem+up*.26,zi-f*.06],[right,hem+upR*.26,zi-(1-f)*.06],
                 [right,1.921+upR,zi-.029],[left,1.921+up,zi-.029],C,0,0,1,1,1,.82)
             }
             block(px,1.928,zi-.054,.115,.152,.13,0x9f724e,15)
             for(let side of [-1,1]){
               let xo=px+side*.159,xe=px+side*.243
               q([xo-.057,1.92,zi-.034],[xe-.056,1.313,zi-.001],[xe+.056,1.313,zi-.001],[xo+.057,1.92,zi-.034],C)
               const lx=px+side*.071,fx=px+side*.082
               q([fx-.056,.518,zi-.046],[fx+.056,.518,zi-.046],[lx+.072,1.271,zi-.062],[lx-.072,1.271,zi-.062],lower)
               block(fx,.422,zi+.025,.118,.098,.205,dark,15)
             }
             face(px,hem+.029,zi+.009,.012,tall-.051,0x604d46)
           }
         }
       }
       if(!tiny){
         const d=door?rear+.24:-Math.min(1.07,roomD*.56)
         block(x,3.345*gs,d,.201,.133,.183,metal,15)
         q([x-.082,3.344*gs,d-.175],[x+.082,3.344*gs,d-.175],[x+.082,3.344*gs,d],[x-.082,3.344*gs,d],A.glow,0,0,1,1,0xffd597)
         block(x,3.464*gs,d-.054,.026,.49*gs,.025,metal,3)
       }
     }
     if(!tiny&&!canopy&&branded&&sw>4&&rng()<.42){
       for(let s of [-1,1]){
         let x=cx+s*sw*.26
         k.rod(x,gh-.114,.15,x,gh+.237,.603,.019,metal,5)
         k.rod(x,gh+.237,.603,x,gh+.124,.732,.02,metal,5)
         block(x,gh+.034,.829,.213,.094,.207,paint,31)
         q([x-.082,gh+.031,.643],[x+.082,gh+.031,.643],[x+.082,gh+.031,.818],[x-.082,gh+.031,.818],A.glow,0,0,1,1,0xffd89b)
       }
     }
   }
 }
 function escape(k,p,L,lod){
   if(lod===2||!L.escape)return
   const {w,rows,cols,gh,upper,corn,seed,early}=L
   const {face,block,q}=p,rh=(upper-corn)/rows,cw=w/cols
   const levels=Math.min(rows,9),stairWidth=Math.min(4.83,w-.83)
   const center=clamp((((seed>>>1)%cols)+.5-cols/2)*cw,-w*.5+stairWidth*.5+.11,w*.5-stairWidth*.5-.11)
   const metal=early?0x4e3831:0x272423,rich=lod===0&&rows*cols<60
   for(let i=0;i<levels;i++){
     let y=gh+i*rh+.09,run=stairWidth*.66,slope=i%2?-1:1
     block(center,y,1.22,stairWidth,.094,1.32,metal,31)
     block(center,y+1.064,1.229,stairWidth,.046,.048,metal,lod===0?31:0)
     if(lod===0){
       for(let s of [-1,1]){
         const x=center+s*(stairWidth*.5-.04)
         block(x,y+.066,1.219,.052,1.01,.051,metal,31)
         block(x,y+1.064,1.22,.049,.046,1.28,metal,31)
         k.rod(x,y-.569,.011,x,y,1.046,.034,metal,5)
       }
       const bars=rich?32:21
       for(let j=1;j<bars;j++)face(center+(j/bars-.5)*stairWidth,y+.091,1.221,.022,.98,metal)
     }else for(let j=-2;j<=2;j++)face(center+j*stairWidth*.24,y+.091,1.221,.043,.98,metal)
     if(i<levels-1){
       const x1=center-slope*run*.5,x2=center+slope*run*.5
       for(let z of (lod===0?[.373,1.071]:[1.07])){
         const corners=[[x1,y,z],[x1+.128,y,z],[x2+.128,y+rh,z],[x2,y+rh,z]]
         q(...corners,metal)
         if(lod===0){
           const low=[x1,y+.84,z],high=[x2,y+rh+.84,z]
           q(low,[x1+.044,y+.84,z],[x2+.044,y+rh+.84,z],high,metal)
         }
       }
       if(rich)for(let j=1;j<15;j++){
         let x=mix(x1,x2,j/15),sy=y+.06+rh*j/15
         q([x-.123,sy,.374],[x+.123,sy,.374],[x+.123,sy,1.07],[x-.123,sy,1.07],metal)
         face(x,sy,1.073,.021,.824,metal)
       }
     }
   }
 }
 window.parts.lofts=function(k,b,lod=0){
   if(!b||!(b.w>.55&&b.h>1.6))return
   const fit=b.zone==='soho'&&window.SohoRooms?.get(String(b.id))
   if(fit?.whole)return
   if(b.zone==='soho'&&b.id==='1079877'&&window.Landmarks?.grandWest?.broadwayFront)return
   lod=Math.max(0,Math.min(2,lod|0))
   const L=survey(k,b),A=set(k),p=pen(k,A)
   if(fit?.bayCount)L.cols=fit.bayCount(b)
   k.front(b,()=>{
     if(b.id==='1007712'&&window.parts.wooster?.(k,b,lod,p,A)){p.flush();return}
     upperFloors(k,p,L,lod)
     if(!fit)shops(k,b,p,L,lod,A)
     escape(k,p,L,lod)
     p.flush()
   })
 }
 // The Greene survey also models the returns of many corner buildings.
 // Collect the actual slab rectangles in the street kit frame. Never
 // install two tanks, two membranes or conflicting parapets on one corner.
 const queues=new WeakMap()
 function roof(k,b,y,front,back,over){
   const assets=k.shared?.cityAssets
   if(!assets?.roofs?.tile||!assets.roof||!k.roofTones)return false
   const a=k.frame().elements,w=b.w-.008-over,d=back-front
   if(Math.abs(a[0]*a[8])>.00001||w<.1||d<.1||b.streetH&&b.streetH<b.h-.02)return false
   const u=-(b.end||0)*over*.5,v=-(back+front)*.5
   const x=a[12]+a[0]*u+a[8]*v,z=a[14]+a[2]*u+a[10]*v
   const dx=(Math.abs(a[0])*w+Math.abs(a[8])*d)*.5,dz=(Math.abs(a[2])*w+Math.abs(a[10])*d)*.5
   const entries=queues.get(k)||[]
   if(!entries.length)queues.set(k,entries)
   entries.push({b,y,slab:[x-dx,z-dz,x+dx,z+dz],area:w*d})
   return !b.roofFinish
 }
 function cut(plates,[l,a,r,b]){
   const result=[]
   for(const rect of plates){
     const [x,z,u,v]=rect
     if(r<=x||l>=u||b<=z||a>=v){result.push(rect);continue}
     // Cut down the shorter axis last to retain a large clear work area.
     if(u-x>v-z){
       if(a-z>.001)result.push([x,z,u,a])
       if(v-b>.001)result.push([x,b,u,v])
       if(l-x>.001)result.push([x,Math.max(a,z),l,Math.min(b,v)])
       if(u-r>.001)result.push([r,Math.max(a,z),u,Math.min(b,v)])
     }else{
       if(l-x>.001)result.push([x,z,l,v])
       if(u-r>.001)result.push([r,z,u,v])
       if(a-z>.001)result.push([Math.max(l,x),z,Math.min(r,u),a])
       if(v-b>.001)result.push([Math.max(l,x),b,Math.min(r,u),v])
     }
   }
   return result
 }
 // A rear sash belongs on an open court or above a lower annex. Find
 // the clear runs in the mass plan instead of tiling through party walls.
 function courts(k,entries){
   const P=[],U=[],I=[],T=k.T
   for(const {b,slab,nearby} of entries){
     const [l,a,r,d]=slab,theta=b.ry??-b.side*Math.PI/2
     const nx=-Math.round(Math.sin(theta)),nz=-Math.round(Math.cos(theta))
     const x=(l+r+nx*(r-l))*.5,z=(a+d+nz*(d-a))*.5
     const width=(nx?d-a:r-l)-.523,high=b.h-.71
     if(width<3.9||high<7.32)continue
     const N=Math.max(2,Math.round(width/2.83)),W=width/N
     const F=clamp(Math.round(b.floors>1?b.floors-1:(high-4.65)/3.61),1,Math.floor((high-4.65)/2.59))
     const H=(high-4.65)/F
     const seed=(+b.id||b.seed||0)&255
     const type=/Concrete|Aluminum|Glass/i.test(b.mat)?11:[6,7,8,9,7,8][seed%6]
     const base=new Uint8Array(N)
     for(const o of nearby){
       const q=o.slab
       const near=(nx>0?q[0]-x:nx<0?x-q[2]:nz>0?q[1]-z:z-q[3])
       if(near>3.2)continue
       const far=nx>0?q[2]-x:nx<0?x-q[0]:nz>0?q[3]-z:z-q[1]
       if(far<.001)continue
       const s=(q[0]-x)*nz-(q[1]-z)*nx,t=(q[2]-x)*nz-(q[3]-z)*nx
       const L=Math.max(0,Math.floor((Math.min(s,t)+width*.5+.07)/W))
       const R=Math.min(N,Math.ceil((Math.max(s,t)+width*.5-.07)/W))
       const lo=clamp(Math.ceil((o.y-4.42)/H),0,F)
       for(let j=L;j<R;j++)base[j]=Math.max(lo,base[j])
     }
     for(let j=0,t;j<N;j=t){
       t=j+1
       while(t<N&&base[t]===base[j])t++
       if(base[j]>=F)continue
       const n=P.length/3,low=4.65+base[j]*H
       const left=(j-N*.5)*W,right=(t-N*.5)*W
       const X=x+nx*.033,Z=z+nz*.033,L=X+nz*left,A=Z-nx*left,R=X+nz*right,B=Z-nx*right
       P.push(L,low,A,R,low,B,R,high,B,L,high,A)
       const v=type*32
       U.push(j+.001,v+base[j]+.001,t-.001,v+base[j]+.001,t-.001,v+F-.001,j+.001,v+F-.001)
       I.push(n,n+1,n+2,n,n+2,n+3)
     }
   }
   if(!I.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setIndex(I);g.computeVertexNormals()
   const mesh=new T.Mesh(g,set(k).far)
   mesh.name='SoHo · back courts'
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;k.parent.add(mesh)
 }
 // Rear roof service zones on the original Greene lots. All coordinates
 // are local to the actual coping, keeping the ironwork and tank envelopes
 // clear. These are interpretive plant and light-well layouts.
 const services={
   33:[[-4,23,6],[4,19,-3.6]],37:[[2.6,17,-4.3]],38:[[-7,16,4.8]],
   41:[[-2.6,19.8,7]],42:[[3.7,22,-3.8]],45:[[.4,21,5]],
   46:[[-3.8,19,-5.2],[4.36,22,6.2]],47:[[2.4,22,4.6]],51:[[-1,23,-4]],
   52:[[.54,17,3.8]],53:[[-.6,19,6]],57:[[-8.6,20,-5],[6.3,24,9.1],[1,24,9.1]],
   58:[[3.2,20,5.8]],62:[[-3.3,22,-4.7]],65:[[.24,18,5]],
   66:[[-.7,18,4.7]],67:[[.88,20,-3.7]],69:[[-2.6,18.3,-4.1]],
   70:[[.44,20,5.67]],72:[[-3,22.5,4.17]],73:[[2.3,18.1,5.4]],75:[[-1.27,19.3,-3.71]],
   77:[[-.84,17,6.2]],78:[[1.07,18.2,4]],79:[[.78,19,-3.63]],
   80:[[-3.84,20,6],[3.18,18,-3.68]],81:[[-.7,18.4,4.91]],83:[[2.66,23,-4.6]]
 }
 function serviceDeck(k,b,y){
   if(!services[b.num]||b.zone==='north'||b.zone==='soho')return
   const saved=k.noChunk
   k.noChunk=true
   try{k.front(b,()=>{
     if(b.num===72){
       // The two existing penthouse setbacks at 72 end 6.326 m over
       // the main slab in iron.js. Keep the fan bank on the rear half.
       const h=b.h+6.326
       k.box(1,h+.045,-15.8,9.5,.090,3.1,0x51504d)
       k.box(-.47,h+.42,-15.54,6.16,.51,.73,0x928e87)
       for(let j=0;j<2;j++){
         const x=1.49+j*2.11
         k.box(x,h+.678,-15.67,1.86,1.184,1.895,0xb4b9b8)
         k.box(x,h+.733,-14.711,1.605,.72,.081,0x4e5051)
         k.rod(x,h+1.258,-15.67,x,h+1.318,-15.67,.694,0x353736,12)
         k.rod(x,h+1.308,-15.67,x,h+1.386,-15.67,.181,0xb5b3af,8)
         for(let i=0;i<3;i++)k.box(x,h+1.34,-15.67,1.51,.028,.051,0x878680,i*Math.PI/3)
       }
     }
     for(let [x,z,length] of services[b.num]){
       const glazed=length>0,D=Math.abs(length),W=glazed?1.93:2.74
       if(z+D*.5>b.depth-.5||Math.abs(x)+W*.5>b.w*.5-.48)continue
       const box=(a,h,c,w,Y,d,color)=>k.box(x+a,y+h,-z+c,w,Y,d,color)
       box(0,.035,0,W+.344,.068,D+.372,0x4e4d48)
       if(glazed){
         box(0,.207,0,W,.319,D,0x8b867f)
         box(0,.412,0,W-.162,.116,D-.175,b.num%3?0x526873:0x879091)
         box(0,.487,0,.054,.061,D-.1,0xb7b7ad)
         const n=Math.ceil(D/1.28)
         for(let j=0;j<=n;j++)box(0,.478,(j/n-.5)*(D-.176),W-.08,.061,.078,0xaaa69e)
       }else{
         const H=2.31+b.num%4*.141
         box(0,H*.5,0,W,H,D,b.num%2?0x8a5847:0x9b9992)
         box(0,H+.05,0,W+.183,.158,D+.189,0x686766)
         box(0,H+.132,0,W-.224,.053,D-.23,0xafafa9)
         box(.46,1.045,D*.5,.986,2.068,.057,0x45423e)
         box(.46,2.12,D*.5+.068,1.112,.098,.247,0x96958f)
         box(-.626,1.653,D*.5,.586,.471,.082,0x343434)
         for(let j=0;j<4;j++)box(-.626,1.49+j*.104,D*.5+.049,.56,.026,.056,0x9b9b98)
         box(.745,H+.316,-.916,.533,.382,.626,0x999997)
       }
     }
   })}finally{k.noChunk=saved}
 }
 roof.finish=function(k){
   const entries=queues.get(k)
   if(!entries)return
   queues.delete(k)
   const {T,shared:{cityAssets:assets}}=k
   const color=new T.Color(),P=[],C=[],I=[],U=[],plant=[],used=new Set()
   // Preserve surveyed northern copings and skylights. Prefer the wider
   // half of a split address for registered tank and terrace placement.
   entries.sort((a,b)=>Number(!!b.b.roofFinish)-Number(!!a.b.roofFinish)||b.area-a.area)
   const sweep=entries.map((o,i)=>{o.index=i;o.nearby=[];return o}).sort((a,b)=>a.slab[1]-b.slab[1])
   for(let i=0;i<sweep.length;i++){
     const p=sweep[i],[x,z,u,v]=p.slab
     for(let j=i+1;j<sweep.length;j++){
       const n=sweep[j],q=n.slab
       if(q[1]-v>3.2)break
       if(q[0]-u>3.2||x-q[2]>3.2)continue
       p.nearby.push(n);n.nearby.push(p)
     }
   }
   courts(k,entries)
   for(const {b} of entries)if(b.zone!=='soho')used.add(b.id)
   for(let j=0;j<entries.length;j++){
     const {b,y,slab}=entries[j]
     if(b.roofFinish)continue
     let clear=[slab]
     for(const o of entries[j].nearby){
       const q=o.slab
       if(o.y<y||o.y===y&&o.index>j||
          q[2]<=slab[0]||q[0]>=slab[2]||q[3]<=slab[1]||q[1]>=slab[3])continue
       clear=cut(clear,q)
     }
     const area=([x,z,u,v])=>(u-x)*(v-z)
     clear.sort((a,b)=>area(b)-area(a))
     if(!clear.length)continue
     const seed=(+b.id||b.seed||j)&65535
     k.roofTones.get(color,b.id,seed)
     const edge=(x,z,u,v)=>{
       const n=P.length/3
       P.push(x,b.h,z,u,b.h,v,u,y,v,x,y,z)
       U.push(x,z,u,v,u,v,x,z)
       for(let i=0;i<4;i++)C.push(.136,.127,.119)
       I.push(n,n+1,n+2,n,n+2,n+3)
     }
     for(const [x,z,u,v] of clear){
       const n=P.length/3
       // Same metre-space UVs as the city plates, independent of frontage.
       P.push(x,y,v,u,y,v,u,y,z,x,y,z)
       U.push(x,v,u,v,u,z,x,z)
       for(let i=0;i<4;i++)C.push(color.r,color.g,color.b)
       I.push(n,n+1,n+2,n,n+2,n+3)
       // Flash only the true external edges, never the internal cuts.
       if(v===slab[3])edge(x,v,u,v)
       if(u===slab[2])edge(u,v,u,z)
       if(z===slab[1])edge(u,z,x,z)
       if(x===slab[0])edge(x,z,x,v)
     }
     if(b.zone!=='soho'){
       if(k.phases)k.phases(()=>serviceDeck(k,b,y))
       else serviceDeck(k,b,y)
       continue
     }
     const [x0,z0,x1,z1]=clear[0]
     if(Math.min(x1-x0,z1-z0)<2.38)continue
     const shape=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]
     const year=parseInt(b.date)||1900
     const type=year<1855?1:year>=1960?4:/iron/i.test(b.mat)||b.h>13&&b.h<32?3:0
     // Negative layout seeds keep a second visible wing from claiming
     // the same Health/DOB record or repeating its exact equipment.
     const id=used.has(b.id)?-(j+1):+b.id
     used.add(b.id)
     plant.push({x0,x1,z0,z1,base:0,h:y,year,type,shape,roof:shape,holes:[],id})
   }
   if(!I.length)return
   const plate=new T.BufferGeometry()
   plate.setAttribute('position',new T.Float32BufferAttribute(P,3))
   plate.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   plate.setAttribute('color',new T.Float32BufferAttribute(C,3))
   plate.setIndex(I);plate.computeVertexNormals()
   const deck=new T.Mesh(plate,assets.roof)
   deck.name='SoHo · loft membranes'
   deck.matrixAutoUpdate=false;deck.receiveShadow=true;k.parent.add(deck)
   // Keep plant in spatial batches, independent of the disposable
   // ornament rows. The existing city equipment atlas is shared.
   plant.sort((a,b)=>a.z0-b.z0)
   const size=Math.max(1,Math.ceil(plant.length/6)),zones=[]
   for(let i=0;i<plant.length;i+=size){
     const batch=new T.Group()
     batch.name='SoHo · rooftop equipment'
     const row=plant.slice(i,i+size)
     const fitPlant=()=>assets.roofs.tile(row,batch,k.eco?1:0)
     if(k.phases)k.phases(fitPlant)
     else fitPlant()
     zones.push([batch,row[0].z0,Math.max(...row.map(p=>p.z1))])
     k.parent.add(batch)
   }
   // At street height the adjoining lofts hide distant equipment. Leave
   // the membranes and nearer silhouettes present at every eye level.
   // A detached build page is one level below the graded district.
   const district=k.district||k.parent
   if(k.eye&&k.animate)k.animate(()=>{
     const {x,z}=k.eye,y=k.eye.y-district.position.y
     const reach=(k.eco?108:146)+Math.max(0,y-3)*21
     for(const [o,near,far] of zones)
       o.visible=y>28||Math.max(Math.abs(x)-203,near-z,z-far)<reach
   })
 }
 window.parts.lofts.roof=roof
})()

