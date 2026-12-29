// Street-distance upper facades. Parameters and source notes in research/upper.md.
// Street geometry uses kit batches. Rear details share the tiled roof lifetime.
;(()=>{
 const cache=new WeakMap(), clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 const widths=[.777,.495,.526,.746,0,.637,0,0,.51,.65]
 const sills=[.185,.196,.172,.147,0,.224,0,0,.173,.39]
 const heads=[.86,.847,.864,.875,0,.822,0,0,.84,.78]

 // k.add reads attributes immediately. Reuse a page for every face; no growing
 // buffers per building, and no matrix allocations per lintel or embrasure.
 function page(k,material){
   const T=k.T,g=new T.BufferGeometry(),size=4096
   const v=new Float32Array(size*3),n=new Float32Array(size*3),u=new Float32Array(size*2),c=new Float32Array(size*3),idx=new Uint16Array(size*1.5)
   for(let j=0,i=0;i<size;i+=4){idx[j++]=i;idx[j++]=i+1;idx[j++]=i+2;idx[j++]=i;idx[j++]=i+2;idx[j++]=i+3}
   g.setIndex(new T.BufferAttribute(idx,1))
   for(let [name,arr,w] of [['position',v,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.BufferAttribute(arr,w))
   let i=0,phase=0
   function flush(){
     if(!i)return
     // Expose only the written prefix. The shared kit can then use its
     // contiguous affine copy, without copying the spare page capacity.
     const a=g.attributes
     a.position.count=a.normal.count=a.uv.count=a.color.count=i
     a.position.array=v.subarray(0,i*3);a.normal.array=n.subarray(0,i*3)
     a.uv.array=u.subarray(0,i*2);a.color.array=c.subarray(0,i*3)
     g.index.count=i*1.5;g.index.array=idx.subarray(0,g.index.count)
     k.add(g,material);i=0
   }
   function pt(a,x,y,z,color,s,U,V){
     let j=i*3
     v[j]=a[0];v[j+1]=a[1];v[j+2]=a[2]
     n[j]=x;n[j+1]=y;n[j+2]=z
     c[j]=color.r*s;c[j+1]=color.g*s;c[j+2]=color.b*s
     u[i*2]=U;u[i*2+1]=V;i++
   }
   function quad(a,b,d,e,col,s=1,t=s,mode=0,uv=null){
     if(i>=size)flush()
     const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],x=e[0]-a[0],y=e[1]-a[1],z=e[2]-a[2]
     let nx=Y*z-Z*y,ny=Z*x-X*z,nz=X*y-Y*x
     const l=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
     if(!Number.isFinite(l))return
     nx*=l;ny*=l;nz*=l
     const off=mode*512+256+phase+((mode===1||mode===2)?8192*(phase%16):0)
     pt(a,nx,ny,nz,col,s,uv?uv[0]:a[0]+off,uv?uv[1]:a[1])
     pt(b,nx,ny,nz,col,s,uv?uv[2]:b[0]+off,uv?uv[1]:b[1])
     pt(d,nx,ny,nz,col,t,uv?uv[2]:d[0]+off,uv?uv[3]:d[1])
     pt(e,nx,ny,nz,col,t,uv?uv[0]:e[0]+off,uv?uv[3]:e[1])
   }
   return {quad,flush,offset:x=>{phase=x}}
 }

 // The eight narrow rows are grayscale depth and light studies for repeated
 // pieces of cut stone and rolled sheet metal. One texture, no extra batches.
 function mouldings(k,phase,texture,raster){
   const t=texture(512,512,c=>{
     const gray=n=>'rgb('+n+','+n+','+n+')'
     const line=(a,b,paint,width=1)=>{
       c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=width;c.strokeStyle=gray(paint);c.stroke()
     }
     const box=(x,y,w,h,col)=>{c.fillStyle=gray(col);c.fillRect(x,y,w,h)}
     const framed=(x,y,w,h,size=3)=>{
       box(x,y,w,h,99);box(x+size,y+size,w-size,h-size,227)
       box(x+size,y+size,w-2*size,h-2*size,143)
     }
     const disc=(x,y,r,col)=>{
       c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=gray(col);c.fill()
     }
     const ledge=()=>{
       for(const [y,h,n] of [[0,7,135],[7,2,229],[9,4,183],[13,3,99],[16,1,211],[17,3,154],[50,3,225],[53,3,112],[56,3,153],[59,5,120]])box(0,y,512,h,n)
     }
     for(let i=0;i<8;i++)phase(function moulding(){
       c.save();c.translate(0,i*64);c.beginPath();c.rect(0,0,512,64);c.clip()
       box(0,0,512,64,172)
       if(i<3){
         ledge()
         if(i===1)for(let s of [0,1]){
           framed(22+s*255,24,212,21,2)
           for(let j=0;j<4;j++)framed(82+j*24+s*255,28,16,12,2)
         }
         if(i===2)for(let x=28;x<512;x+=57){
           for(let j=0;j<8;j++){
             let a=j*Math.PI/4,X=x+13*Math.cos(a),Y=34+8*Math.sin(a)
             line([x,34],[X,Y],86,6);line([x,33],[X,Y-2],211,4)
           }
           disc(x,34,6,85);disc(x,32,5,203)
         }
       }else if(i===3){
         // Drip chamfer and worn underside of a projecting stool.
         for(let [y,h,n] of [[0,8,224],[8,5,199],[13,7,156],[43,7,205],[50,3,83],[53,4,149],[57,7,106]])box(0,y,512,h,n)
       }else if(i===4){
         box(0,0,512,64,92)
         for(let x=0;x<512;x+=64){
           box(x+2,12,45,38,134);box(x+2,12,35,31,199);box(x+2,38,35,5,168)
         }
         for(let [y,h,n] of [[0,7,171],[7,5,213],[49,4,213],[53,5,158],[58,6,107]])box(0,y,512,h,n)
       }else if(i===5){
         for(let j=-4;j<=4;j++){
           const x=256+j*58
           line([x,64],[x+j*9,0],90,4);line([x+3,64],[x+3+j*9,0],208,3)
         }
         line([0,2],[512,2],208,3);line([0,60],[512,60],109,6)
       }else if(i===6){
         for(let x=39;x<508;x+=108){box(x,0,43,64,134);box(x,0,15,64,110);box(x+42,0,11,64,207)}
       }else{
         box(0,0,512,64,191);box(61,6,400,53,107)
         for(let x=70;x<446;x+=18){box(x,9,11,47,55);box(x+11,9,4,47,201)}
       }
       c.restore()
       if(i%4===3)raster(c)
     })
   })
   t.colorSpace=k.T.NoColorSpace;t.anisotropy=k.eco?1:4;t.wrapS=k.T.RepeatWrapping
   return t
 }
 function library(k,phase=fn=>fn(),texture=k.tex,raster=()=>{}){
   const T=k.T,random=k.rng(77531)
   const noise=new Uint8Array(256*256)
   for(let i=0;i<noise.length;i++)noise[i]=random()*256
   const tex=new T.DataTexture(noise,256,256,T.RedFormat)
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
   const relief=mouldings(k,phase,texture,raster)
   const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
   stone.defines={USE_UV:''}
   stone.customProgramCacheKey=()=> k.eco?'Upper: dressed masonry 3 eco':'Upper: dressed masonry 3'
   stone.onBeforeCompile=s=>{
     s.uniforms.uPore={value:tex};s.uniforms.uRelief={value:relief}
     s.fragmentShader='uniform sampler2D uPore,uRelief;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float uMode=mod(floor(vUv.x/512.),16.);
       vec2 p=vec2(mod(vUv.x,512.)-256.,vUv.y);
       float pore=texture2D(uPore,p*.46).r-.5;
       float rain=texture2D(uPore,p*vec2(.046,.0024)).r-.5;
       float drift=texture2D(uPore,p*vec2(.022,.004)).r-.5;
       float dirt=texture2D(uPore,p*vec2(.0061,.0048)).r-.5;
       diffuseColor.rgb*=1.+.22*pore+.156*drift+.198*dirt-.31*max(rain+.34*dirt,0.);
       vec3 cwPigment=diffuseColor.rgb;
       float shapeSlope=0.;
       if(uMode>2.5){
         // Canvas rows count downward. Keep the light edge of each profile up.
         vec2 shape=vec2(p.x,(10.-uMode+.057+.886*p.y)/8.);
         float profile=texture2D(uRelief,shape).r;
         ${k.eco?'':'shapeSlope=(texture2D(uRelief,shape+vec2(0.,.0029)).r-profile)*.497;'}
         diffuseColor.rgb*=.108+1.363*profile;
       }else if(uMode>.5){
         bool clay=uMode<1.5;
         vec2 pitch=clay?vec2(.206,.068):vec2(.865,.386);
         vec2 px=max(fwidth(p),vec2(.001));
         vec2 q=(p+vec2(pore*.003,pore*.002))/pitch; q.x+=mod(floor(q.y),2.)*.5;
         vec2 cell=floor(q);
         vec2 d=(.5-abs(fract(q)-.5))*pitch;
         vec2 edge=smoothstep(-px*.45,px*.45,d-(clay?.0038:.0049));
         float variation=texture2D(uPore,(cell+.5)/256.,-3.).r-.5;
         float fade=1.-smoothstep(.37,1.65,max(px.x/pitch.x,px.y/pitch.y));
         diffuseColor.rgb*=1.+variation*(clay?.63:.22)*fade;
         vec3 joint=clay?mix(diffuseColor.rgb,vec3(.237,.198,.166),.62):diffuseColor.rgb*.38;
         diffuseColor.rgb=mix(diffuseColor.rgb,joint,(1.-edge.x*edge.y)*fade);
         float lip=(1.-smoothstep(.003,.011,d.y))*fade;
         diffuseColor.rgb*=1.+lip*(.19-.48*step(.5,fract(q.y)));
         float lime=smoothstep(.43,.93,.63*drift+rain+.42*dirt);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.342,.28),lime*.143);
       }
     `)
     k.shared?.wallScans?.near(s,'upper')
   }
   // Glass uses normalized pane coordinates. Packed channels hold aperture
   // size, sash style and a deterministic apartment seed, not RGB light.
   const glass=new T.MeshBasicMaterial({vertexColors:true})
   glass.defines={USE_UV:''};glass.userData.noShadow=true
   glass.customProgramCacheKey=()=> k.eco?'Upper: sash v2 eco':k.roofField?'Upper: sash v2 local':'Upper: sash v2'
   glass.onBeforeCompile=s=>{
     const vars='varying vec3 uPos; varying vec3 uN; flat varying vec3 uSuite;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       uPos=(modelMatrix*vec4(position,1.)).xyz;
       uN=mat3(modelMatrix)*normal;
       // Decode once per vertex. Interpolating a packed style integer
       // before hashing it produces bright speckles during movement.
       uSuite=vec3(floor(uv.x*.5),color.b,floor(uv.y*.5));
       vUv.x-=2.*uSuite.x;
       vUv.y-=2.*uSuite.z;
     `)
     s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 p=vUv,sz=vColor.xy;
       float style=floor(uSuite.y),r=fract(uSuite.y);
       float paintID=floor(style/16.);
       float pale=step(8.,mod(style,16.));
       style=mod(style,8.);
       vec2 panes=style<.5?vec2(1.,2.):style<1.5?vec2(2.,2.):style<2.5?vec2(3.,4.):
            style<3.5?max(vec2(3.),floor(sz/.493+.5)):style<4.5?vec2(3.,2.):
            style<5.5?vec2(2.,1.):style<6.5?vec2(3.,3.):vec2(1.,1.);
       vec2 edge=sz*(.5-abs(p-.5));
       vec2 aa=max(fwidth(p)*sz,vec2(.001));
       float nearLight=1.-smoothstep(.034,.15,max(aa.x,aa.y));
       float seed=fract(r*73.);
       float styleSeed=uSuite.x>.5?mod(uSuite.x,128.)/128.:fract(r*29.487);
       // The lower sash rides in front of the upper sash. The open
       // strip has no sky reflection, and the rails overlap when raised.
       float lift=style<2.5&&r>.828&&r<.91?.068+.234*seed:0.;
       float sashY=p.y<.5+lift?p.y-lift:p.y;
       float openGap=1.-smoothstep(-aa.y*.5,aa.y*.5,sashY*sz.y);
       vec2 st=vec2(p.x,sashY)*panes,cell=fract(st)-.5;
       vec2 grid=(.5-abs(cell))*sz/panes;
       grid=mix(grid,vec2(9.),openGap);
       vec2 ripple=cell*(1.-3.6*cell.yx*cell.yx)*(.022+.048*seed)+
          .008*sin(floor(st)*vec2(6.1,4.7)+r*21.);
       vec3 incident=normalize(uPos-cameraPosition),N=normalize(uN),ray=reflect(incident,N);
       float angle=max(.03,dot(ray,N));
       vec3 tangent=vec3(N.z,0.,-N.x);
       vec2 slope=vec2(dot(ray,tangent),ray.y)/angle;
       // Project a synthetic block on the opposite side, with subtly uneven
       // glass, changing skyline, window lights and sky at grazing angles.
       vec2 ref=vec2(dot(uPos,tangent),uPos.y)+(slope+ripple)*19.+.16*r;
       float lot=floor(ref.x/13.);
       float tone=fract(sin(lot*43.12+dot(N.xz,vec2(9.4,5.2)))*3447.);
       float horizon=13.2+tone*22.;
       // The lightweight reflection fallback groups lights by the facing
       // lot. Floor heights and the number of openings change at party walls.
       vec2 repeatM=vec2(13./(4.+floor(tone*4.)),3.08+tone*.964);
       vec2 coord=ref/repeatM;
       vec2 opening=abs(fract(coord)-.5);
       vec2 spread=clamp(fwidth(ref)/repeatM,.006,.4);
       vec2 extent=vec2(.229+.113*tone,.292+.079*tone);
       vec2 wf=1.-smoothstep(extent-spread*.5,extent+spread*.5,opening);
       float win=wf.x*wf.y;
       float shade=fract(dot(floor(coord),vec2(.217,.415))+tone*11.);
       vec3 opposite=mix(vec3(.28,.137,.09),vec3(.57,.5,.417),tone)*(1.-(.83-.29*shade)*win);
       opposite*=1.-.24*step(.43,opening.y);
       opposite+=win*vec3(.069,.084,.107)*step(.15,fract(coord.y));
       vec3 sky=mix(vec3(.83,.94,1.08),vec3(.214,.406,.674),sqrt(max(ray.y,0.)));
       vec3 reflected=mix(opposite,sky,smoothstep(horizon-.27,horizon+.27,ref.y));
       #ifdef CITY_LOCAL_GLASS
         reflected=mirrorVista(uPos,N,slope+ripple,reflected,sky,.85);
       #endif
       float strength=(.077+pow(1.-min(angle,1.),3.)*.428)*(1.-openGap);
       vec2 room=p+slope*(.092+seed*.079)/sz;
       vec3 inside=mix(vec3(.003,.005,.007),vec3(.027,.031,.032),styleSeed);
       // An offset back wall, upper light line and ceiling. Moving past a row
       // changes the parallax of the room independently of the outer curtains.
       vec2 back=(p-.5)*sz+slope*1.51;
       float ceiling=smoothstep(.994,1.042,back.y);
       vec3 tint=mix(vec3(.83,.746,.618),vec3(.565,.696,.754),styleSeed);
       inside+=tint*(.009+.012*ceiling)*(.5+.5*smoothstep(-.52,1.11,back.y));
       #ifdef CW_FINITE_ROOM
         vec3 suite=cwRoom((p-.5)*sz,slope,sz*.5,aa,vec2(seed,styleSeed),false);
         inside=mix(inside,suite,.928);
       #endif
       // Reveal, ceiling line and shade box remain behind the glazing.
       float returnX=smoothstep(.42,.51,abs(room.x-.5));
       inside+=tint*.029*returnX;
       inside+=vec3(.052,.05,.041)*step(.98,room.y);
       #ifdef CW_FINITE_ROOM
         inside=cwFurnish(inside,(p-.5)*sz,slope,sz,aa,vec2(seed,styleSeed),step(128.,mod(uSuite.x,256.)));
       #endif
       if(r>.909){
          vec2 lamp=back-vec2(seed*1.6-.8,1.18);
         inside+=vec3(.073,.041,.018)*(.39+.61*ceiling);
         inside+=vec3(.22,.102,.042)/(1.+4.*dot(lamp,lamp));
         inside+=vec3(.69,.492,.212)*(1.-smoothstep(.017,.049+aa.y,abs(lamp.y)))*
            (1.-smoothstep(.231,.263+aa.x,abs(lamp.x)))*nearLight;
       }
       if(lift>0.){
         // Looking through the raised sash, glimpses of a second wall,
         // a counter and the face of a partly lit bookcase.
         float sillHeight=back.y+.49;
         float spine=fract(back.x*10.+seed*7.);
         float books=step(-.33,sillHeight)*step(sillHeight,-.02+.12*spine);
         inside+=mix(vec3(.113,.059,.039),vec3(.056,.093,.108),spine)*books*
           (1.-smoothstep(.019,.063,aa.x));
         inside+=vec3(.193,.115,.063)*(1.-smoothstep(.021,.049,abs(sillHeight+.337)));
       }
       // Objects close to the glass remain visible from the pavement.
       if(r>.241&&r<.413){
         vec2 pot=(room-vec2(.234+.483*seed,.027))*sz;
         float planter=step(abs(pot.x),.087+pot.y*.18)*step(0.,pot.y)*step(pot.y,.197);
         inside=mix(inside,vec3(.149,.058,.028),planter);
         float leaf=length((pot-vec2(.0,.28))*vec2(1.29,.78));
         float fringe=.101+.068*abs(sin(pot.x*65.+pot.y*32.));
         inside=mix(inside,vec3(.023,.051,.014),1.-smoothstep(fringe-aa.x,fringe+aa.x,leaf));
       }
       if(paintID>4.5){
         // A white frit on the outer face. Filter both axes independently
         // to keep the line screen stable as the camera crosses the street.
         vec2 m=p*sz;
         vec2 density=vec2(11.7,18.4);
         vec2 lines=abs(fract(m*density)-.5);
         vec2 weight=1.-smoothstep(vec2(.16),vec2(.74),aa*density);
         vec2 fibre=mix(vec2(.484,.374),1.-smoothstep(vec2(.1),vec2(.35),lines),weight);
         float broad=smoothstep(.317,.68,fract(m.x*.867+.02));
         float diffusion=.452+.294*fibre.x+.117*fibre.y+.084*broad;
         float wash=1.-smoothstep(.136,2.07,abs(m.y-sz.y*.876));
         inside=mix(inside*.65,vec3(.429,.449,.466)*(.88+.172*wash),diffusion);
         strength=.129+.492*strength;
       }else if(paintID>3.5){
         // Warm damask from behind leaded panes at the fashion salon.
         // Filter the weave and narrow seams before the window recedes.
         vec2 m=(p-.5)*sz+.048*slope;
         float fade=1.-smoothstep(.021,.091,max(aa.x,aa.y));
         float fold=cos(m.x*36.4);
         vec2 t=abs(fract((m+.011*fold)*vec2(3.28,2.92))-.5);
         float braid=1.-smoothstep(.03,.098,abs(t.x+t.y-.519));
         float bud=1.-smoothstep(.102,.162,length(t*vec2(1.,.79)));
         float warm=1.-smoothstep(.06,1.66,abs(m.y-.744));
         float lamp=1.-smoothstep(.04,.73,abs(m.y-1.42));
         inside=mix(vec3(.273,.176,.071),vec3(.617,.435,.227),.36+warm*.51);
         inside*=.84+.213*lamp+fade*(.104*fold+.16*braid-.14*bud);
         inside*=.672+.295*smoothstep(.0,.37,min(edge.x,edge.y));
         strength=.13+.29*strength;
       }
       // Condensation and ageing soften the highlights on older panes.
       float warmth=fract(r*43.62);
       vec3 filtered=mix(reflected,vec3(dot(reflected,vec3(.256,.664,.08))),.091+.136*warmth);
       filtered*=mix(vec3(.897,1.,.989),vec3(1.104,.984,.868),warmth);
       #ifdef CITY_INTERIOR
         float packedID=max(0.,uSuite.z-1.);
         float address=uSuite.z>.5?mod(packedID,1024.):floor(512.*r);
         float slot=floor(packedID/1024.);
         vec2 unitCell=vec2(floor(uSuite.x/256.)+mod(slot,128.),floor(slot/128.));
         if(unitCell.y>=48.)unitCell.y-=64.;
         inside=nxInterior(inside,p,unitCell,address,.0,aa/sz,strength);
         filtered=nxOutside(filtered);
       #endif
       vec3 pane=inside*(1.-.31*openGap)+filtered*strength*(.615+.814*seed);
       float bevel=1.-smoothstep(.051,.142,min(edge.x,edge.y));
       pane*=1.-.31*bevel-.19*(1.-smoothstep(.0,.137,edge.y));
       float line=style==3.||style==2.?.0125:.021;
       vec2 stopD=min(grid-line,edge-(style==3.?.044:.062));
       if(style<2.5)stopD.y=min(stopD.y,abs(sashY-.5)*sz.y-.037);
       vec2 bars=1.-smoothstep(-aa*.5,aa*.5,stopD);
       float bar=max(bars.x,bars.y);
       float fillet=min(stopD.x,stopD.y);
       float gum=1.-smoothstep(.004,.018+aa.x*.32,max(0.,fillet));
       pane*=1.-.41*gum*nearLight;
       float ao=clamp(min(edge.x,edge.y)*8.,0.,1.);
       vec3 metal=paintID==1.?vec3(.081,.043,.024):paintID==2.?vec3(.021,.062,.051):
          paintID==3.?vec3(.148,.155,.153):vec3(.038,.036,.032);
       vec3 frame=mix(metal,vec3(.444,.421,.386),pale);
       frame*=.69+.25*step(.5,fract(sashY*panes.y))+.29*smoothstep(.023,.031,edge.y);
       frame*=.57+1.17*max(0.,dot(N,normalize(vec3(-.395,1.18,.84))));
       float bead=1.-smoothstep(.003,.016+aa.y*.32,abs(fillet+.008));
       frame+=(vec3(.074,.073,.066)+frame*.26)*bead*nearLight;
       #ifdef CITY_INTERIOR
         frame=nxOutside(frame)+inside*.027*nxCycle.x;
       #endif
       diffuseColor.rgb=mix(pane,frame,bar)*mix(.38,1.,ao);
     `)
     window.CityWindowRoom?.(k,s)
     window.CityLocalGlass?.(k,s,true)
     k.night?.emission(s)
   }
   // Six packed cutouts share one depth-tested batch. The two narrow return
   // faces of an air conditioner use the masonry atlas's slotted grille.
   const atlas=texture(768,512,c=>{
     phase(function metalwork(){
       c.fillStyle=c.strokeStyle='#fff'; c.lineWidth=3
       for(let j=0;j<2;j++){
         c.save();c.translate(j*256,0)
         for(let i=0;i<=8;i++)c.fillRect(i*31+2,4,i%4?4:5,248)
         for(let y of [4,40,217,246])c.fillRect(3,y,250,y===4?9:5)
         if(j)for(let i=0;i<8;i++){
           c.beginPath(); c.ellipse(19+i*31,129,13,70,0,0,7); c.stroke()
           c.beginPath(); c.arc(19+i*31,26,12,0,7); c.stroke()
         }
         c.restore()
       }
       for(let i=0;i<18;i++)c.fillRect(4,260+i*14,248,4)
       for(let i=0;i<7;i++)c.fillRect(4+i*40,260,5,248)
       // Painted aluminium shell and folded louvers. Darken the coil behind
       // the fan, with a dirt line under each strut and rain at the lower lip.
       // The fan is seen at steep angles above street level. Fit two
      // terracotta dies into the spare rows of the same 768 × 512 page.
      c.save();c.translate(0,257);c.scale(1,.557);c.translate(0,-257)
      c.fillStyle='#e9e4d9';c.fillRect(257,257,254,254)
       c.fillStyle='#666663';c.fillRect(266,268,236,227)
       c.fillStyle='#363735'
       c.beginPath();c.ellipse(383,378,58,96,0,0,Math.PI*2);c.fill()
       for(let i=0;i<24;i++){
         const y=270+i*9.2
         c.fillStyle='#aeaaa1';c.fillRect(268,y,232,5.3)
         c.fillStyle='#eee9df';c.fillRect(268,y,232,2.5)
       }
       for(let i=0;i<5;i++){
         const x=268+i*57
         c.fillStyle='#514b41';c.fillRect(x,268,5,227)
         c.fillStyle='#c5c4bc';c.fillRect(x+1,268,3,226)
         c.fillStyle='#5d5954';c.fillRect(x+1,261,3,4);c.fillRect(x+1,499,3,4)
       }
       c.fillStyle='#78634d';c.fillRect(260,505,247,3)
      c.restore()
      for(let i=0;i<2;i++){
        c.save();c.translate(258+i*127,404)
        c.fillStyle='#bfbfbf';c.fillRect(0,0,125,106)
        function frame(x,y,w,h,a){
          c.fillStyle='#797979';c.fillRect(x,y,w,h)
          c.fillStyle='#fbfbfb';c.fillRect(x+a,y+a,w-a,h-a)
          c.fillStyle='#c9c9c9';c.fillRect(x+a,y+a,w-2*a,h-2*a)
        }
        function dot(x,y,r,a){
          c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
        }
        frame(4,4,117,98,4);frame(11,11,103,84,2)
        if(i){
          // Laurel festoon suspended from a pair of square bosses.
          for(let j=0;j<2;j++){
            c.strokeStyle=j?'#f5f5f5':'#696969';c.lineWidth=7
            c.beginPath();c.moveTo(18,28-j*4)
            c.bezierCurveTo(34,80-j*4,91,80-j*4,106,28-j*4);c.stroke()
          }
          for(let j=0;j<19;j++){
            let a=(j/18-.5)*2.56,x=62+42*Math.sin(a),y=23+46*Math.cos(a)
            c.fillStyle=j%2?'#8f8f8f':'#dcdcdc'
            c.beginPath();c.ellipse(x,y,2.7,7.2,1-a,0,2*Math.PI);c.fill()
          }
          for(const x of [18,106]){dot(x,29,9,'#686868');dot(x,26,7,'#efefef')}
          for(let s of [-1,1])for(let j=0;j<4;j++){
            const x=62+s*(1+j*6),h=17+9*j
            c.fillStyle='#888';c.beginPath();c.ellipse(x,h+5,3,8,-s*.61,0,7);c.fill()
            c.fillStyle='#eee';c.beginPath();c.ellipse(x,h+3,2,7,-s*.61,0,7);c.fill()
          }
        }else{
          for(const x of [19,98])for(let y=21;y<93;y+=11)frame(x,y,8,8,2)
          for(let j=0;j<12;j++){
            const a=j*Math.PI/6,x=62+22*Math.sin(a),y=53+22*Math.cos(a)
            c.fillStyle='#626262';c.beginPath();c.ellipse(x,y+4,5.6,14,-a,0,7);c.fill()
            c.fillStyle=j%2?'#eee':'#fefefe';c.beginPath();c.ellipse(x,y,5.1,12,-a,0,7);c.fill()
            c.fillStyle='#adadad';c.beginPath();c.ellipse(x,y,1.9,11,-a,0,7);c.fill()
          }
          dot(62,53,13,'#888');dot(62,50,10,'#eee');dot(62,49,5,'#fff')
        }
        c.restore()
      }
       raster(c)
     })
     for(let j=0;j<2;j++)phase(function windowBox(){
       c.save();c.translate(512,j*256);c.beginPath();c.rect(3,4,250,246);c.clip()
       for(let i=0;i<38;i++){
         const x=24+random()*208,y=24+random()*104,lean=random()*42-21
         c.strokeStyle='#586331';c.beginPath();c.moveTo(x,253);c.lineTo(x+lean,y);c.stroke()
         for(let leaf=0;leaf<10;leaf++){
            let t=leaf/10
            c.beginPath();c.fillStyle=['#5d7040','#354e2a','#293922','#748449','#79944e'][Math.floor(random()*5)]
            c.ellipse(x+lean*t+(leaf%2?1:-1)*9,245+t*(y-245),8+random()*6,12+random()*9,leaf%2?.74:-.74,0,7);c.fill()
         }
         if(j&&i%3===0)for(let t=0;t<5;t++){
           const a=t*Math.PI*.4
           c.beginPath();c.fillStyle=i%2?'#ca493b':'#e78b8b'
           c.arc(x+lean+8*Math.cos(a),y+8*Math.sin(a),7,0,7);c.fill()
         }
       }
       c.restore()
       raster(c)
     })
     // Worn lead paint and oxidized edges on the older ironwork. Preserve
     // the cutout alpha, including through mipmapped views from the street.
     for(let start=0;start<3900;start+=975)phase(function ironPatina(){
       if(!start){c.save();c.globalCompositeOperation='source-atop'}
       for(let i=start;i<start+975;i++){
         const x=random()*511,y=random()*508
         c.fillStyle=i%3===0?'#914f30ad':'#23232964'
         c.fillRect(x,y,.7+random()*6,1+random()*(x>256&&y>256?8:4))
       }
       raster(c)
     })
     phase(function rustEdges(){
       for(let j=0;j<2;j++)for(let i=0;i<=8;i++){
         const x=j*256+i*31+2
         c.fillStyle='#493e38a6';c.fillRect(x,4,1.36,248)
         c.fillStyle='#aa6c41c9';c.fillRect(x,243-random()*11,4,16)
         c.fillStyle='#301d12a0';c.fillRect(x-3,215,9,4)
       }
       c.restore()
       // Solid stock uses the two-sided railing shader instead of a second
       // reversed copy of the braces, stringers and individual treads.
       c.fillStyle='#fff';c.fillRect(252,252,8,8)
       raster(c)
     })
   })
   const metal=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.72,side:T.DoubleSide,alphaTest:.32})
   stone.name='Upper / masonry & cornice'
   glass.name='Upper / sash, room & street reflection'
   metal.name='Upper / filigree and grating'
   stone.addEventListener('dispose',()=>{tex.dispose();relief.dispose()})
   metal.addEventListener('dispose',()=>atlas.dispose())
   return {stone,glass,metal,relief}
 }
 // A survey front, an apartment return and an idle painter may request
 // the same pair. Publish complete sheets before exposing any writers.
 function materials(k,staged=false){
   const key=k.shared||k
   let m=cache.get(key)
   if(m)return m
   if(!k.sharedSheets){
     m=library(k)
     cache.set(key,m)
     return m
   }
   return k.sharedSheets('upperFacade',library,()=>{
     m=k.shared.upperFacade
     if(!cache.has(key)){
       cache.set(key,m)
       k.prepare?.queueTexture?.(m.relief)
     }
     return m
   },staged)
 }
 const writers=new WeakMap()
 function pages(k){
   if(writers.has(k))return writers.get(k)
   const m=materials(k)
   const ps=[page(k,m.stone),page(k,m.glass),page(k,m.metal)]
   writers.set(k,ps);return ps
 }
 const tiles=[0,1,2,3,4,5].map(i=>{
   const x=([0,1,0,1,2,2][i])/3,y=(i<2||i===4)?.5:0
   return [x+.005,i===3?.227:y+.011,x+.328,y+.49]
 })
 const patera=[.34,.007,.495,.207],swag=[.504,.007,.661,.207]
 const unit=[0,0,1,1]
 const solid=[1/3,.5,1/3,.5]

 // Recesses for long apartment elevations and open light courts use the
 // exact window grid of the city shader. Leave the actual glass visible,
 // even high above the last fully modeled street-level opening.
 function apartments(k,b,limit,back=false){
   const {type,w,h,ground,seed,variant,front}=b
   const levels=b.floors-1,pitch=(h-ground)/levels,n=CityBays(type,w,seed,front)
   if(!levels||pitch<2||pitch>5.4||n<1||w/n<1.39)return 0
   const bw=w/n,win=bw*widths[type],post=type===5
   const L=-w*.5,R=w*.5,hue=new k.T.Color(CityPalette[variant]??0x8a725e)
   const sill=hue.clone().lerp(new k.T.Color([0xbfb5a2,0xada99d,0xcfbfaa][seed%3]),post?.54:.77)
   const cold=new k.T.Color([0xe3dcd0,0xf0ece3,0xc5c2be,0xbfc1ba][seed%4])
   const iron=new k.T.Color([0x55423b,0x454849,0x423a34,0x624942][seed%4])
   const batch=back||pages(k)[2]
   let count=0
   function face(a,b,c,d,col,s=1,t=s,tile=solid){
     batch.quad(a,b,c,d,col,s,t,0,tile);count++
   }
   function flat(l,r,y,Y,z,col,s=.8,t=1,tile=solid){
     face([l,y,z],[r,y,z],[r,Y,z],[l,Y,z],col,s,t,tile)
   }
   function floor(l,r,y,d,z,col,s=.6,t=1,tile=solid){
     face([l,y,d],[r,y,d],[r,y,z],[l,y,z],col,s,t,tile)
   }
   function returnAt(x,y,Y,d,z,col,s=.52,t=.86,tile=solid){
     face([x,y,d],[x,y,z],[x,Y,z],[x,Y,d],col,s,t,tile)
   }
   function vent(x,y,W,H,d,compact){
     const a=x-W*.5,c=x+W*.5
     flat(a,c,y,y+H,d,cold,1,1.16,tiles[3])
     if(compact){
       floor(a,c,y,.005,d,cold,.53,.93);return
     }
     returnAt(a,y,y+H,.005,d,cold)
     returnAt(c,y,y+H,d,.005,cold)
     floor(a,c,y,.005,d,cold)
     floor(a,c,y+H,d,.005,cold,.81,1.05)
   }
   function landing(x,y,f){
     const l=x-1.67,r=x+1.67,z=1.01,Y=y+.954
     const tile=tiles[seed%6===0?1:0]
     const side=f%2?1:-1
     floor(l,r,y,.011,z,iron,.8,.95,tiles[2])
     flat(l,r,y-.116,y,z,iron,.58,1.05)
     for(let i=0;i<3;i++)flat(l+i*1.113,l+(i+1)*1.113,y,Y,z,iron,.75,1.09,tile)
     flat(l,r,Y-.003,Y+.033,z+.014,iron)
     for(let a of [l,r]){
       returnAt(a,y,Y,0,z,iron,.7,1,tile)
       face([a,y-.75,.01],[a,y-.113,z],[a,y-.053,z],[a,y-.669,.01],iron)
     }
     if(f===levels-1)return
     const A=x+side*1.17,B=x-side*1.17
     for(let d of [.24,.806]){
       face([A,y,d],[B,y+pitch,d],[B,y+pitch+.106,d],[A,y+.106,d],iron)
       face([A,y+.106,d],[B,y+pitch+.106,d],[B,y+pitch+.86,d],[A,y+.86,d],iron,.55,1,tiles[0])
     }
     face([A,y,.24],[B,y+pitch,.24],[B,y+pitch,.806],[A,y,.806],iron,.81,1,tiles[2])
   }
   function terrace(x,y){
     const a=x-bw*.472,c=x+bw*.472,d=1.136
     floor(a,c,y,.004,d,sill,.63,.84)
     flat(a,c,y-.175,y,d,sill,.73,1.13)
     floor(a,c,y-.175,.004,d,hue,.47,.75)
     for(let u of [a,c]){
       returnAt(u,y-.175,y,.006,d,sill)
       returnAt(u,y,y+1.067,.053,d,iron,.82,1.11,tiles[0])
     }
     flat(a,x,y,y+1.067,d,iron,.89,1.1,tiles[0])
     flat(x,c,y,y+1.067,d,iron,.89,1.1,tiles[0])
     flat(a,c,y+1.052,y+1.096,d+.014,iron)
   }
   // The base, shaft and crown of a prewar apartment block are distinct.
   // The shop lintel stops at the first sill. Deep stone surrounds, pierced
   // iron balconies and paired raised bays continue the facade above it.
   // Fit complete horizontal runs in the metal page's remaining allowance.
   function plinth(){
     const hotel=+b.id===1024904,moderne=b.year>=1926||(seed>>3)%7===0&&!hotel
     const formal=hotel||b.year<1925&&seed%4!==3
     const B=ground+sills[type]*pitch,H=ground+heads[type]*pitch
     const z=formal?.243:.189,a=Math.min(.179,(bw-win)*.224),sh=H+Math.min(.246,pitch*.068)
     const chalk=sill.clone().lerp(cold,hotel?.41:formal?.21:.076)
     const warm=hue.clone().lerp(sill,.514),ash=iron.clone().lerp(sill,.068)
     const cap=Math.min(limit,count+n*(hotel?28:21)+29)
     const enough=cost=>count+cost<=cap
     const leaves=tiles[4+seed%2]
     if(!enough(8*n+6))return
     const rise=pitch-H+ground
     // The lower return falls in shadow beneath the belt. The sun catches
     // the small rolled lip, even at a very oblique walking angle.
     function belt(y,depth,col){
       floor(L,R,y,.006,depth,col,.31,.72)
       flat(L,R,y,y+.118,depth,col,.68,1.04)
       floor(L,R,y+.118,depth,.002,col,1.16,.81)
       flat(L,R,y+.019,y+.071,depth+.019,col,.45,.95)
       for(let x of [L,R])returnAt(x,y,y+.118,depth,.002,col)
     }
     belt(sh+.025,z+.124,chalk)
     for(let j=0;j<n;j++){
       const x=L+(j+.5)*bw,l=x-win*.5,r=x+win*.5
       for(let sign of [-1,1]){
         const u=x+sign*(win*.5+.084)
         flat(Math.min(u,u+sign*a),Math.max(u,u+sign*a),B-.108,H,z-.044,chalk,.69,1.013)
         returnAt(u,B-.108,H,.083,z-.044,chalk,.51,.83)
       }
       const span=a+.098
       floor(l-span,r+span,H,.122,z,chalk,.39,.85)
       flat(l-span,r+span,H,sh,z,chalk,.87,1.07)
       flat(l-span,r+span,B-.139,B-.047,z+.033,chalk,.71,1.19)
       floor(l-span,r+span,B-.139,.012,z+.033,chalk,.23,.76)
     }
     const grouping=n<8?2:moderne?3:2
     const width=Math.min(.379,(bw-win)*.36)
     const cols=Math.floor(n*.5/grouping)+1
     if(enough(cols*2*6))for(let i=0;i<cols;i++)for(let s of [-1,1]){
       const x=s*(R-(i?i*grouping*bw:width*.5+.052))
       if(s<0&&x>-.001)continue
       const a=x-width*.5,d=x+width*.5,y=B-.149
       flat(a,d,y,sh,z+.039,warm,.79,.94)
       returnAt(a,y,sh,.011,z+.039,warm,.47,.79)
       returnAt(d,y,sh,z+.039,.011,warm,.48,.77)
       flat(a-.029,d+.029,H-.194,sh-.042,z+.068,chalk,1.32,1.54,moderne?patera:swag)
       flat(a-.044,d+.044,H-.247,H-.194,z+.079,chalk,.57,1.19)
       flat(a-.037,d+.037,y+.044,y+.164,z+.072,chalk,.79,1.08)
     }
     // Individual stones above each opening, with the centre key pushed
     // forward. Long fronts have a single, continuous masonry belt.
     if(enough(3*n))for(let j=0;j<n;j++){
       const x=L+(j+.5)*bw
       const w=moderne?.193:.14
       face([x-w*.69,H-.063,z+.066],[x+w*.69,H-.063,z+.066],
          [x+w,sh+.02,z+.066],[x-w,sh+.02,z+.066],chalk,1.33,1.58,patera)
       floor(x-w*.69,x+w*.69,H-.063,.105,z+.066,chalk,.34,.92)
       flat(x-win*.5-a,x+win*.5+a,sh-.053,sh-.007,z+.013,chalk,.62,1.29)
     }
     if(rise>.281&&enough(2*n))for(let j=0;j<n;j++){
       const x=L+(j+.5)*bw,F=H+pitch,span=win*.5+a
       flat(x-span,x+span,F,F+.221,.201,chalk,1.43,1.7,formal?swag:patera)
       floor(x-span,x+span,F,.012,.201,chalk,.33,.83)
     }
     // Pairs of shallow French balconies break up the repetitive sash
     // grid without crossing the first-floor business sign or door lintel.
     const left=n>8?1:0,right=n-1-left
     const selected=j=>j===left||j===right||(n>7&&j===Math.floor(n*.5))||
        (n>=10&&formal&&(j===left+1||j===right-1))
     const sprigs=hotel||seed%3!==2
     if(formal&&enough(n>=10?69:n>7?42:28))for(let j=left;j<=right;j++){
       if(!selected(j))continue
       const x=L+(j+.5)*bw,A=win*.5+.254
       const y=B+pitch-.137,d=.819,t=y+.946,u=x-A,v=x+A
       // The floor plate runs under the window sill and every air unit.
       floor(u,v,y-.127,.011,d,chalk,.31,.76)
       flat(u,v,y-.127,y,d,chalk,.76,1.19)
       floor(u,v,y,d,.011,chalk,.97,.73)
       for(let x of [u,v]){
         returnAt(x,y-.127,y,.012,d,chalk,.63,1.11)
         returnAt(x,y,t,.051,d,ash,.76,1,tiles[1])
       }
       flat(u,v,y,t,d,ash,.91,1.42,tiles[1])
       flat(u-.016,v+.016,t-.011,t+.041,d+.028,ash,.64,1.53)
       for(let x of [u+.136,v-.136])
         face([x,y-.454,.021],[x,y-.226,d-.144],[x,y-.127,d-.144],[x,y-.127,.021],chalk,.49,.75)
       if(sprigs&&(j*23+seed)%5!==1){
         const x=j%2?u+.427:v-.427
         flat(x-.38,x+.38,y+.031,y+.246,d-.152,ash,.68,1.01)
         flat(x-.411,x+.411,y+.206,y+.709,d-.187,cold,1.11,1.26,leaves)
       }
     }
     if(enough(6)&&formal)belt(sh+pitch+.031,.337,chalk)
     if(!b.skipCrown&&enough(6))belt(h-pitch-.194,.391,sill)
   }
   function emit(){
     const upper=ground<.01,top=!b.skipCrown&&limit>8
     if(top){
       flat(L,R,h-.167,h+.02,.14,sill,.65,1.25)
       floor(L,R,h-.167,0,.14,hue,.29,.71)
       floor(L,R,h+.02,.14,0,sill)
     }
     // Vertical housings on blank fire walls never introduce openings.
     if(front===0||back&&w>5.38&&seed%2){
       const x=L+(front===0?w*(.19+.113*(seed%5)):.181)
       const size=front===0?.194:.056,d=front===0?.237:.14
       const c=front===0?hue:iron
       flat(x-size,x+size,.023,h-.147,d,c,.59,1.04)
       returnAt(x-size,.023,h-.147,0,d,c)
       returnAt(x+size,.023,h-.147,d,0,c)
       for(let y=ground+.371;y<h-.53&&count<limit-6;y+=pitch*1.5)
         flat(x-size-.026,x+size+.026,y,y+.071,d+.023,iron)
       if(front===0||upper){
         flat(x-size-.05,x+size+.05,h-.184,h+.23,d+.031,sill)
         floor(x-size-.05,x+size+.05,h+.23,d+.031,0,sill)
       }
       if(front===0){batch.flush();return}
     }
     const flight=back&&b.flight&&limit>levels*21
     const center=(n%2&&n>2?bw*.5:0)
     if(flight)for(let f=0;f<levels;f++)landing(center,ground+pitch*(f+.082),f)
     const open=post&&!back&&!k.eco&&seed%4===1&&n>4&&levels>=5&&
         b.year>=1950&&limit-count>14*levels+2.6*n*levels
     const column=open?(seed%3===0?1:n-2):-1
     if(open)for(let f=0;f<levels;f++)terrace(L+(column+.5)*bw,ground+pitch*f+.138)
     const panes=levels*n,quality=(limit-count)/panes
     const span=quality>12&&!k.eco,bevel=quality>5.2&&!span
     const interval=quality>2.2?1:Math.ceil(3.4/Math.max(.1,quality))
     const cooling=post&&pitch*sills[type]>.572
     // Limit the number of fully modeled shafts instead of stopping
     // halfway up the elevation when the face budget runs out.
     for(let f=0;f<levels&&count<limit-9;f++){
       const low=ground+f*pitch,B=low+sills[type]*pitch,H=low+heads[type]*pitch
       for(let j=0;j<n&&count<limit-9;j++){
         const x=L+(j+.5)*bw,l=x-win*.5,r=x+win*.5
         const exposed=(!flight||Math.abs(x-center)>1.68)&&j!==column
         if(interval>1&&(j+seed)%interval!==0)continue
         flat(l-.127,r+.127,B-.113,B,.145,sill)
         floor(l-.127,r+.127,B-.113,.004,.145,sill,.41,.81)
         if(quality>6.25)floor(l-.127,r+.127,B,.145,.005,sill,.84,1.16)
         if(bevel){
           face([l-.087,B,.115],[l,B,.004],[l,H,.004],[l-.087,H,.115],sill,.61,.89)
           face([r,B,.004],[r+.087,B,.115],[r+.087,H,.115],[r,H,.004],sill,.61,.89)
         }else if(span){
           returnAt(l,B,H,.104,0,hue,.56,.83)
           returnAt(r,B,H,0,.104,hue,.56,.83)
           flat(l-.061,l,B,H,.104,sill,.78,.92)
           flat(r,r+.061,B,H,.104,sill,.78,.92)
           floor(l,r,H,.004,.104,hue,.37,.71)
           flat(l-.09,r+.09,H,H+.107,.104,sill,.72,1.01)
         }
         if(!exposed||count>limit-6||win<.881)continue
         const shaft=(j*5+seed)%7
         const pattern=(f*17+j*29+seed)%37
         if(cooling&&shaft<(quality>7?4:3)&&pattern<35&&quality>3.05){
           vent(x,low+.102*pitch-.154,.832,.308,.094,!span)
         }else if(!post&&pattern<6&&!k.eco&&quality>4.08){
           vent(x,B,.594,.342,.359)
         }
       }
     }
     if(!back&&!upper&&!post&&!k.eco&&front===2&&n>2&&levels>3&&pitch>2.814&&win>.786)plinth()
     batch.flush()
   }
   if(back)emit()
   else k.front(b,emit)
   return count
 }

 // A single bounded scratch page for the rear elevations. Avoid temporary
 // per-tile JS arrays and a second transformation by kit.add. The roof
 // already has the same tile lifetime and owns the resulting geometry.
 const rearLimit=1750,returnsCache=new WeakMap()
 function returnPage(k){
   const T=k.T,n=rearLimit*4
   const P=new Float32Array(n*3),N=new Int8Array(n*3),U=new Uint16Array(n*2)
   const C=new Uint8Array(n*3),I=new Uint16Array(n*1.5)
   for(let i=0,j=0;i<n;i+=4){I[j++]=i;I[j++]=i+1;I[j++]=i+2;I[j++]=i;I[j++]=i+2;I[j++]=i+3}
   let count=0,F,R,x,y,z
   function set(b){F=b.nx;R=b.nz;x=b.x;y=b.base;z=b.z}
   function write(p,nx,ny,nz,c,w,u,v){
     const j=count*3,i=count*2
     P[j]=x+R*p[0]+F*p[2];P[j+1]=y+p[1];P[j+2]=z-F*p[0]+R*p[2]
     N[j]=nx;N[j+1]=ny;N[j+2]=nz
     C[j]=Math.min(255,c.r*w);C[j+1]=Math.min(255,c.g*w);C[j+2]=Math.min(255,c.b*w)
     U[i]=u;U[i+1]=v;count++
   }
   function quad(a,b,d,e,c,s,t,mode,tile){
     if(count>=n)return
     const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=e[0]-a[0],q=e[1]-a[1],r=e[2]-a[2]
     const ax=v*r-w*q,ay=w*p-u*r,az=u*q-v*p
     const m=127/Math.sqrt(ax*ax+ay*ay+az*az)
     if(!Number.isFinite(m))return
     const nx=(R*ax+F*az)*m,ny=ay*m,nz=(R*az-F*ax)*m
     const left=tile[0]*65535,top=tile[3]*65535,right=tile[2]*65535,bottom=tile[1]*65535
     write(a,nx,ny,nz,c,s*255,left,bottom);write(b,nx,ny,nz,c,s*255,right,bottom)
     write(d,nx,ny,nz,c,t*255,right,top);write(e,nx,ny,nz,c,t*255,left,top)
   }
   function mesh(){
     if(!count)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(P.slice(0,count*3),3))
     g.setAttribute('normal',new T.BufferAttribute(N.slice(0,count*3),3,true))
     g.setAttribute('uv',new T.BufferAttribute(U.slice(0,count*2),2,true))
     g.setAttribute('color',new T.BufferAttribute(C.slice(0,count*3),3,true))
     g.setIndex(new T.BufferAttribute(I.slice(0,count*1.5),1))
     const o=new T.Mesh(g,materials(k).metal)
     o.name='Residential courts'
     o.receiveShadow=true;o.castShadow=false;o.matrixAutoUpdate=false
     count=0
     return o
   }
   return {set,quad,mesh,flush(){},reset(){count=0}}
 }
 // Geometry labels are already attached to each footprint's wall mesh.
 // Read them once at the near roof LOD, including setback floors. Never
 // retain a reference to the streamed tile, stair or roof objects.
 window.CityApartmentReturns=function(k,lots,root){
   if(k.eco||!root?.children)return
   const attrs=root.children.find(o=>o.geometry?.attributes.profile&&o.geometry.attributes.style)?.geometry.attributes
   if(!attrs)return
   const {style:s,profile:v,normal:N,position:P}=attrs
   const candidates=[]
   for(let i=0;i<P.count;i+=4){
     const front=s.getZ(i),type=v.getX(i),w=v.getY(i),floors=v.getW(i),ground=s.getW(i)
     if(front===2||w<4.37||w>65||floors<3||![1,2,5].includes(type))continue
     const seed=s.getX(i),variant=Math.round(s.getY(i)),h=v.getZ(i)
     const x=(P.getX(i)+P.getX(i+1))*.5,z=(P.getZ(i)+P.getZ(i+1))*.5
     const hash=(seed+Math.abs(Math.floor(x*17+z*31)))%79
     if(front===0&&(hash>13||w<9||ground<.01))continue
     const nx=N.getX(i),nz=N.getZ(i),base=P.getY(i+2)-h
     const flight=front===1&&ground>2.5&&w>5.03&&floors<=7&&type!==5&&(type===1||hash<36)
     const priority=(front?70:84)+(flight?31:0)+Math.min(15,w)+hash*.47+(type===5?21:0)
     candidates.push({x,z,nx,nz,h,w,base,floors,ground,type,seed,variant,front,flight,priority})
   }
   if(!candidates.length)return
   candidates.sort((a,b)=>b.priority-a.priority)
   const stairs=new Set()
   let budget=rearLimit
   if(!returnsCache.has(k))returnsCache.set(k,returnPage(k))
   const batch=returnsCache.get(k)
   batch.reset()
   for(let b of candidates){
     if(budget<60)break
     const {x,z,nx,nz}=b
     const blocked=(d,u=0)=>{
       const X=x+nx*d+nz*u,Z=z+nz*d-nx*u
       for(let lot of lots)if(lot.base+lot.h>b.base+2.81&&X>lot.x0&&X<lot.x1&&Z>lot.z0&&Z<lot.z1&&CityGeo.contains(lot.shape,X,Z))return true
       return false
     }
     if(blocked(.26))continue
     b.flight=b.flight&&stairs.size<4&&!stairs.has(b.seed)&&!blocked(1.45)&&!blocked(1.23,2.4)&&!blocked(1.23,-2.4)
     if(b.flight)stairs.add(b.seed)
     const quota=Math.min(budget,b.flight?185:b.type===5?190:112)
     batch.set(b)
     budget-=apartments(k,b,quota,batch)
   }
   return batch.mesh()
 }

 // At 210 Central Park South the two dark office rows give way to
 // four long glass balconies per apartment floor. The angled ends form
 // three triangular notches, visible both from the curb and from above.
 function parkApartments(k,b){
   const {w,h,ground:g,seed}=b,W=w*.5-.017
   const [,glass,metal]=pages(k),C=n=>new k.T.Color(n)
   const ink=C(0x292b34),rail=C(0xb9bcbb),deck=C(0x979894),pale=C(0xe1e2db)
   const guard=k.shared?.walkRetail?.glass,face=guard?page(k,guard):null
   const base=.606,split=g+6.066,levels=20,pitch=(h-split)/levels
   const points=[-W,-W*.409,-.039,W*.679,W]
   function flat(x,X,y,Y,z,c,lo=.84,hi=1){
     metal.quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],c,lo,hi,0,solid)
   }
   function pane(x,X,y,Y,j,f){
     const code=Math.imul((seed+j*137+f*31)^0x27a214,0x45d9f3b)>>>0
     const u=2*(129+code%127),v=2*(1+(seed&1023)+1024*(j+128*f))
     const data={r:X-x,g:Y-y,b:61.011+(code%957)*.001}
     const z=base+.053
     glass.quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],data,1,1,0,[u,v,u+1,v+1])
   }
   function balcony(L,R,y,j,f){
     const floor=y+.132,top=floor+1.047
     const corners=[[L,.766],[L+.411,1.847],[R-.411,1.847],[R,.766]]
     for(let i=0;i<3;i++){
        const [l,z]=corners[i],[r,t]=corners[i+1]
        const q=(Y,Z,d=.0)=>[[l,Y,z+d],[r,Y,t+d],[r,Z,t+d],[l,Z,z+d]]
        metal.quad([l,y,base],[r,y,base],[r,y,t],[l,y,z],deck,.51,.71,0,solid)
        metal.quad(...q(y,floor),rail,.47,.827,0,solid)
        if(!k.eco)metal.quad([l,floor,z],[r,floor,t],[r,floor,base],[l,floor,base],deck,.75,.72,0,solid)
        if(face)face.quad(...q(floor,top,-.034),pale,1,1,0,[-1,y,1,top])
        else metal.quad(...q(floor,top,-.034),deck,.69,.957,0,solid)
        metal.quad(...q(top-.054,top+.026,.014),rail,.71,1.31,0,solid)
     }
     if(!k.eco||f<5){
       const L0=L+.406,n=Math.max(3,Math.round((R-L-.812)/1.428))
       for(let i=0;i<=n;i++){
          const m=L0+(R-L-.812)*i/n
          flat(m-.021,m+.021,floor,top-.038,1.863,rail,.67,1.09)
       }
     }
     if(!k.eco&&(j+6*f)%7===1){
       const x=L+(R-L)*.267
       flat(x-.229,x+.229,floor,floor+.329,1.237,ink)
       metal.quad([x-.491,floor+.221,1.22],[x+.491,floor+.221,1.22],
         [x+.567,floor+1.34,1.297],[x-.567,floor+1.34,1.297],pale,.93,1.14,0,tiles[4+f%2])
     }
   }
   k.front(b,()=>{
     const Y=g-.197
     flat(-W,W,Y,h,base,ink)
     metal.quad([-W,Y,.009],[W,Y,.009],[W,Y,base],[-W,Y,base],ink,.66,.79,0,solid)
     for(let side of [-1,1]){
       const x=side*W
       metal.quad([x,Y,.014],[x,Y,base],[x,h,base],[x,h,.014],ink,.84,.938,0,solid)
     }
     for(let j=0;j<6;j++)for(let f=0;f<2;f++){
       const m=(j-2.5)*W/3,half=W*.139,y=g+.69+f*3.009,Y=y+1.626
       flat(m-half-.037,m+half+.037,y-.039,Y+.027,base+.026,rail)
       pane(m-half,m,y,Y,2*j,f)
       pane(m,m+half,y,Y,2*j+1,f)
       flat(m-half-.046,m+half+.046,y-.053,y+.015,base+.114,pale)
     }
     for(let f=0;f<levels;f++){
       const y=split+pitch*f
       let index=0
       for(let j=0;j<4;j++){
         const L=points[j]+.013,R=points[j+1]-.013
         const n=[3,2,4,2][j],dx=(R-L-.128)/n
         for(let i=0;i<n;i++){
           const x=L+.064+i*dx
           pane(x,x+dx,y+.137,y+pitch-.119,index++,f+2)
         }
         balcony(L,R,y,j,f)
       }
     }
     flat(-W,W,h-.128,h+.043,base+.098,deck)
     glass.flush();metal.flush();face?.flush()
   })
 }
 window.CityUpper=function(k,b){
   const {type,w,h,year,variant,seed,front=2}=b
   if(+b.id===1024919&&front===2&&!b.upperOnly&&w>29.97&&h>58&&b.ground>3)return parkApartments(k,b)
   const report=window.CityStyle?.verified?.(b.id,w,front,b.ry)
   const match=report?.levels&&(report.tier?Math.abs(h-report.tier)<.06:b.ground>0)
   const g=match&&report.drop?-report.drop:b.ground
   if(!widths[type]||front<1||w<1.12||w>230||h-g<1.92||b.floors<2)return
   const floors=match?report.levels:Math.max(1,Math.round(b.floors)-1),fh=(h-g)/floors
   if(fh<1.82||fh>10.5)return
   const salon=window.CityUpper.isSalon(b)
   const bays=salon?3:report?.n||window.CityBays?.(type,w,seed,front)||Math.max(1,Math.round(w/2.4))
   // A single style of glazing all the way up postwar towers. Avoid the
   // abrupt change of window type at a fixed floor of a long building.
   if(type===5&&floors*bays>46||type===1&&floors>=9&&floors*bays>76){
     apartments(k,b,k.eco?374:1270);return
   }
   const rear=front===1,eco=k.eco,upper=!!b.upperOnly,cap=rear?34:upper?(eco?28:44):eco?48:76
   // Depth from glass to brick matches the distant shader's analytic reveal.
   const retail=type===1&&!report&&!b.upperOnly&&front===2&&/^K[124569]$/.test(b.kind||'')&&g>2&&w>4
   const bw=w/bays,W=w/2,Z=salon?.376:.026
   let ww=clamp(bw*(salon?.744:retail?.716:report?.ratio||widths[type]),.16,bw-.044)
   const D=Z+(type===8?.36:type===0||type===3?.187:.2)
   const count=Math.min(floors,Math.max(1,Math.floor(cap/bays)),14),end=g+count*fh
   const budget=bays*count,rich=!rear&&!eco&&budget<=(upper?16:26)&&bays<=10,mid=!rear&&budget<=(eco?32:46)&&bays<=16
   if(bays>cap)return
   const [wall,glass,iron]=pages(k),q=wall.quad,cut=iron.quad
   wall.offset(seed%103)
   const color=hex=>new k.T.Color(hex)
   const column=b.column||0,storey=b.storey||0
   const rng=k.rng(Math.imul(195237,seed+1))
   const style=b.style||'',vintage=seed%5,doc=window.CityStyle?.lookup(b.id)
   // Match the original building, even if it is now apartments or a store.
   // The grouping seed belongs to the commission, the prop seed to the lot.
   const kind=doc?.kind||0,ward=doc?.area||0,design=doc?.suite?doc.motif:seed
   const loft=type===3||kind===4||kind===5,tenement=kind===2||type===1&&kind===0&&!retail
   const row=kind===1||type===2&&kind===0,post=type===5,monument=type===8
   const cast=report?.badger||/cast.iron/i.test(b.mat)||loft&&doc?.trim===7&&!/brick/i.test(b.mat)
   const brown=/Brownstone/i.test(b.mat)||variant>=24&&variant<28
   const brick=variant<16&&!cast&&!brown
   const federal=/Federal|Georgian|Greek Revival/i.test(style)
   const plain=doc?.altered&&!report||federal
   const historic=tenement&&(!year||year<1931)&&!federal
   const grec=/neo.grec/i.test(style)
   const ornate=!plain&&(/Italianate|Beaux|Renaissance|Romanesque|Queen Anne|Second Empire|neo-Grec/i.test(style)||historic&&vintage!==0)
   const round=/Romanesque|Arched|Gothic/i.test(style),pointed=/Gothic/i.test(style)
   const early=year>0&&year<1890
   const french=/Beaux|Second Empire|French/i.test(style)
   const brickAttic=report?.attic&&floors===1&&!b.skipCrown
   const stone=color(brickAttic?0x9d5845:window.CityPalette?.[variant]??0xa56b52)
   // Renovations, repainting and weather vary along a common commission.
   // Do not drift the original building's palette when its roof steps back.
   if(doc?.suite&&!post)stone.multiplyScalar(.933+(seed%13)*.011)
   // The three central Thom & Wilson houses and Schneider & Herter tenement
   // have elevation-specific detail schedules in the LPC reports.
   const west89=[1034064,1034032,1034033].includes(+b.id)&&w>5.35&&w<7.1
   const east7=+b.id===1006268&&w>7&&w<8.2
   const kurtzer=[1005855,1005856].includes(+b.id)&&w>7.28&&w<7.55
   const trimTone=window.CityStyle?.trim?.(b.id,doc,variant)
   const trim=report?.factory?color(0xab9480):retail?color([0xc6b49f,0x968574,0xe4ceac][seed%3]):trimTone&&!cast?color(trimTone):brown?stone.clone().multiplyScalar(grec?1.51:1.34):federal?color(0xdacdb7):
     loft||variant>=16?stone.clone().multiplyScalar(1.122):color(post?0xb8af9e:
       variant<8?[0x926958,0xb09b84,0xd4c9b7,0xbd9b7a,0xaa775b][vintage]:
       [0x9a7055,0xb29e83,0xe1d5bb,0xd8c2a9,0x90624a][vintage])
   const band=report?.worth?trim:report?.arc===2?color(0x895948):
     (doc?.cornice||east7||(brown||brick||loft)&&design%7<5)?color([0x54483d,0x394445,0x3e5148,0x58443b,0x736459,0x323a3a][design%6]):trim
   const rim=band.clone().multiplyScalar(.48)
   const shutters=rich&&federal&&row&&design%5===1&&bw>1.92
   const forest=color(0x2c3834)
   const mode=cast||/Stucco|Concrete/i.test(b.mat)?0:brick||brickAttic?1:2
   const rail=color([0x383839,0x434442,0x374340,0x714d3d,0x443e3a][seed%5])
   const scuff=rail.clone().lerp(color(0xa57b58),.248)
   const ac=color([0xd7d1c4,0xc6c6c2,0xdedbcf][seed%3])
   const pane=retail?year<1938?4:5:type===0||kind===5?3:loft?[4,6,1,4][design%4]:federal?2:post?[5,1,4,5][seed%4]:
     doc?.suite?early&&ward===2?2:0:
     type===9?5:monument?6:early&&seed%4===2?2:seed%3===2?1:0
   const pale=federal||((tenement||row||post)&&rng()<.42)||loft&&rng()<.21
   const enamel=retail?1:post?3:cast?0:tenement&&design%5===1?2:brown&&design%3!==0||design%7===0?1:0
   const sash=report?.sash??(pane+((doc?.suite?federal||design%3===0:pale)?8:0)+16*enamel)
   const casing=color(sash%16>=8?0xccc5b9:[0x3a3836,0x5a402c,0x294d41,0x777977][enamel])
   const escape=!rear&&count===floors&&w>4.3&&floors>=2&&floors<9&&fh<5.8&&
     (report?report.escape:kurtzer||tenement&&vintage<4||loft&&vintage===0||type===0&&vintage===2)
   const evacW=Math.min(w-.66,Math.max(3.22,bw*1.79),5.45)
   const evacX=report?.factory?(bays===5?0:-bw*.5):
     bays>2?clamp(((bays%2?seed%2-.5:0)+(bays>4?seed%3-1:0))*bw,-W+evacW*.5+.17,W-evacW*.5-.17):0
   const old=tenement||row||loft||monument||retail||type===0&&early
   const arcade=mid&&!plain&&!grec&&(row||loft||monument||type===0||round||historic&&vintage===3)
   const ext=Math.min(.162,(bw-ww)*.36)
   const relief=rich&&!upper&&!plain&&!!doc&&fh>2.69&&ext>.086
   const bayHouse=(relief||west89&&mid&&!upper)&&row&&!escape&&ward===3&&bays>=3&&bays<=6&&ww>.84&&count>1&&
     (west89||/Romanesque|Queen Anne|Renaissance/i.test(style)&&design%3!==0)
   const bayIndex=bayHouse?(west89?Math.floor(bays/2):design%2?0:bays-1):-1
   const bayFloors=west89?1:Math.min(count-1,2+(design%2))
   const fourLights=west89&&mid&&count===floors&&!b.skipCrown&&(upper||count>=3)
   const balconies=post&&!rear&&seed%4<=1&&bw>2.1&&w>6
   const guards=rich&&!escape&&!upper&&!plain&&!bayHouse&&old&&w>4&&ww>1.01&&bw-ww>.306&&
     (french||row&&ornate&&(doc?.iron||design%3===0)||historic&&vintage===4&&seed%3===0)
   const actualTop=count===floors&&!b.skipCrown
   const hood=grec?4:federal||historic&&vintage===0?8:ornate&&(doc?.terra||design%3===1)?5:ornate?4:3
   const dim=trim.clone().multiplyScalar(.673), planter=color(seed%2?0x755548:0x484b3c)

   // Winding is outward facing. Shade values approximate ambient occlusion
   // at shoulders, under cornices and at the dark backs of window reveals.
   function rect(L,B,R,H,z,c,s=1,t=s,m=0){
     q([L,B,z],[R,B,z],[R,H,z],[L,H,z],c,s,t,m)
   }
   function side(x,B,H,a,b,c,s=1,t=s){
     q([x,B,a],[x,B,b],[x,H,b],[x,H,a],c,s,t)
   }
   function shelf(l,r,y,z0,z1,c,s=1,t=s){
     q([l,y,z0],[r,y,z0],[r,y,z1],[l,y,z1],c,s,t)
   }
   function carved(l,y,r,H,z,c,shape,times=1,s=.91,t=1.05){
     const u=shape*512+256
     q([l,y,z],[r,y,z],[r,H,z],[l,H,z],c,s,t,0,[u,0,u+times,1])
   }
   function block(x,y,w,h,z,c,d=D-.003,returns=true,shape=0,repeat=1){
     const l=x-w*.5,r=x+w*.5
     if(shape)carved(l,y,r,y+h,z,c,shape,repeat)
     else rect(l,y,r,y+h,z,c,.91,1.05)
     shelf(l,r,y,d,z,c,.45,.87)
     if(returns){side(l,y,y+h,d,z,c,.78);side(r,y,y+h,z,d,c,.78)}
   }
   function sashUnit(x,B,H,spec,j=0,f=0,width=ww){
     const l=x-width*.5,r=x+width*.5
     const group=Math.floor((column+j)/(row?3:post?4:2))
     let key=Math.imul(seed+group*119+(storey+f)*701,747796405)
     key=Math.imul(key^(key>>>16),1597334677)
     const u=2*(1+(key>>>1)%127+(post||year>1952?128:0)+256*column)
     // Use the same building, bay and floor as the procedural wall,
     // without a new attribute. Decode in the vertex shader before UV
     // interpolation so a near/far transition cannot switch on a room.
     // A physical sash is limited to 14 levels near the street. Leave
     // room for setbacks below 25 m and downhill basement windows.
     const v=2*(1+(seed&1023)+1024*(j+128*((storey+f)&63)))
     glass.quad([l,B,Z],[r,B,Z],[r,H,Z],[l,H,Z],{r:width,g:H-B,b:spec},1,1,0,[u,v,u+1,v+1])
   }
   function herbs(x,y,z,w){
     const a=x-.5*w,b=x+.5*w,h=Math.min(.47,w*.474)
     block(x,y,w,.168,z,planter,z-.274)
     rect(a,y+.127,b,y+.172,z+.009,planter,1.215)
     const B=y+.148,H=B+h,tile=tiles[4+seed%2]
     cut([a,B,z-.098],[b,B,z-.116],[b+.077,H,z-.183],[a-.077,H,z-.103],trim,1.06,1.66,0,tile)
     cut([b,B,z-.217],[a,B,z-.219],[a,H,z-.04],[b,H,z-.072],trim,1.17,1.57,0,tile)
   }
   // A raised arch ring, faceted intrados and a central projecting voussoir.
   // Span is sampled over the actual aperture; no sky gaps in the shoulders.
   function arch(x,B,H,H1,rise,n){
     let y=H-rise,l=x-ww*.5
     const z=D+.047
     for(let i=1;i<=n;i++){
       const r=x-ww*.5+ww*i/n,v=2*i/n-1
       const Y=H-rise*(1-Math.sqrt(Math.max(0,1-(pointed?Math.abs(v):report?.arc===4&&rise<.24?v**8:v*v))))
       const key=i===(n+1)*.5,top=key?.196:.134
       q([l,y,D],[r,Y,D],[r,H1,D],[l,H1,D],stone,.76,.99,mode)
       q([l,y,Z],[r,Y,Z],[r,Y,z],[l,y,z],trim,.31,.88)
       const u=3*512+256
       q([l,y,z],[r,Y,z],[r,Y+top,z],[l,y+top,z],trim,key?1.18:i%2?.85:.974,1.064,
         0,report?[u,0,u+1,1]:null)
       if(key&&rich&&report?.arc!==4){
         const X=x+ww*.043
         q([2*x-X,H-.041,z+.043],[X,H-.041,z+.043],[X+.039,H+.219,z+.043],[2*x-X-.039,H+.219,z+.043],trim,.84,1.17)
         shelf(2*x-X,X,H-.041,D,z+.043,trim,.53,.77)
       }
       y=Y;l=r
     }
   }
   // A projecting three-light oriel. Real angled glazing changes the reflection
   // direction as the observer walks past. The stone breast wraps the returns.
   function oriel(x,f,B,H,low,high){
     const a=west89?W-.55:ww*.5+ext*.75,d=a*(west89?.38:.55)
     const F=D+(west89?.86:.56),base=f===0?low+.164:low,top=f===bayFloors-1?high-.035:high
     const edge=[[x-a,D],[x-d,F],[x+d,F],[x+a,D]]
     for(let i=0;i<3;i++){
       const [l,z]=edge[i],[r,t]=edge[i+1]
       const length=Math.hypot(t-z,r-l),dx=(r-l)/length,dz=(t-z)/length
       const p=(u,y,s=0)=>[l+dx*u-dz*s,y,z+dz*u+dx*s]
       function run(start,stop,y,Y,c,s=0,shade=.88,light=1.08){
         q(p(start,y,s),p(stop,y,s),p(stop,Y,s),p(start,Y,s),c,shade,light)
       }
       const frame=west89?.112:.057
       glass.quad(p(0,B),p(length,B),p(length,H),p(0,H),{r:length,g:H-B,b:sash+.012+rng()*.975},1,1,0,unit)
       run(0,length,base,B,trim);run(0,length,H,top,trim)
       run(0,frame,B,H,trim,.026);run(length-frame,length,B,H,trim,.026)
       for(let y of [B-.089,top-.105]){
         const u=[l,y,z],v=[r,y,t],u1=[l,y,z+.095],v1=[r,y,t+.095]
         q(u,v,v1,u1,dim,.6,.91)
         q(u1,v1,[r,y+.085,t+.095],[l,y+.085,z+.095],trim,.9,1.13)
       }
       if((i===1||west89)&&B-base>.246){
         run(frame,length-frame,base+.039,B-.113,dim,.008)
         run(frame+.027,length-frame-.027,base+.064,B-.148,trim,.014,.89,.81)
       }
     }
     if(f===0)q([x-a,base,D],[x+a,base,D],[x+d,base,F],[x-d,base,F],trim,.44,.92)
     if(f===bayFloors-1)q([x-d,top,F],[x+d,top,F],[x+a,top,D],[x-a,top,D],trim,.88,1.01)
     if(f===0)for(let j of [-1,1]){
       const l=x+j*d-.079,r=l+.158
       q([l,base-.366,D],[r,base-.366,D],[r,base,F-.032],[l,base,F-.032],trim,.59,1.04)
       block(x+j*d,base-.114,.207,.114,F-.003,trim,D,true,3)
     }
   }
   function pediment(x,H,high){
     const foot=H+.269,tip=Math.min(high-.073,foot+.198),z=D+.131,a=ww*.5+ext
     if(tip-foot<.065)return
     // Sloping crown with continuous drip, shadowed soffit and stone tympanum.
     for(let s of [-1,1]){
       const l=s===-1?x-a:x,r=s===-1?x:x+a,L=s===-1?foot:tip,R=s===-1?tip:foot
       q([l,foot-.03,z],[r,foot-.03,z],[r,R,z],[l,L,z],trim,.67,.95)
       q([l,L,D],[r,R,D],[r,R,z+.084],[l,L,z+.084],dim,.49,.91)
       q([l,L,z+.084],[r,R,z+.084],[r,R+.058,z+.084],[l,L+.058,z+.084],trim,.86,1.15)
     }
   }
   // A shallow round pediment with a recessed fluted shell. The two
   // matching Kurtzer & Rohl tenements have these on floors two and five.
   function shell(x,H,high){
     const a=ww*.5+ext,y=H+.205,height=Math.min(high-y-.068,.304)
     if(height<.068)return
     const z=D+.121
     for(let i=0;i<8;i++){
       const u=Math.PI*i/8,v=Math.PI*(i+1)/8
       const l=x-a*Math.cos(u),r=x-a*Math.cos(v)
       const lo=y+height*Math.sin(u),hi=y+height*Math.sin(v)
       q([x-.009,y-.025,z],[x+.009,y-.025,z],[r,hi,z],[l,lo,z],trim,.55,i%2?.86:1.26)
       q([l,lo,z+.073],[r,hi,z+.073],[r,hi+.056,z+.073],[l,lo+.056,z+.073],trim,.82,1.29)
     }
     block(x,y-.065,.143,height+.157,z+.097,trim,z,false,9)
   }
   function chamber(x,j,f,B,H,low,high,arched,detail,good,busy){
     const l=x-.5*ww,r=x+.5*ww
     if(j===bayIndex&&f<bayFloors){
       rect(l,low,r,high,D,stone,1,1,mode)
       oriel(x,f,B,H,low,high);return
     }
     const rise=!arched?0:report?Math.min(.47*ww,(H-B)*.33)*(report.arc===1||report.badger&&f===count-1?1:report.arc===2?.36:.15):
       Math.min(.42*ww,(H-B)*.30)*(monument||east7||cast?.96:loft?.75:round?.86:.44)
     // Furnish this window independently of the amount of ornament
     // built before it. Sash opening and physical rail use this same ID.
     let sample=Math.imul((column+j+1)^Math.imul(storey+f+1,0x9e3779b9),0x5bd1e995)^seed
     sample=Math.imul(sample^(sample>>>15),0x85ebca6b)
     const r0=((sample^(sample>>>13))>>>0)/4294967296
     if(report?.hotel||report?.factory){
       const lights=report.hotel?2:3,pitch=ww/lights
       for(let i=0;i<lights;i++){
         const a=l+i*pitch,b=a+pitch
         sashUnit((a+b)*.5,B,H,sash+.02+.953*rng(),j,f,pitch)
         if(i){
           const bottom=H-(arched?rise*.099:0),width=report.hotel?.236:.091
           if(report.hotel){
             order(a,B,width,bottom-B-.023,true)
             block(a,bottom-.174,.365,.139,D+.14,trim,D,true,3)
           }else block(a,B,width,bottom-B,.136,rail,Z)
         }
       }
       if(report.hotel||!arched)block(x,H-.094,ww,.094,D-.027,rail,Z)
     }else sashUnit(x,B,H,sash+.012+r0*.975,j,f)
     side(l,B,H-rise,D,Z,stone,.63,.29)
     side(r,B,H-rise,Z,D,stone,.63,.29)
     if(arched)arch(x,B,H,high,rise,rich?(report?.arc===1?9:7):5)
     else{
       shelf(l,r,H,Z,D,stone,.32,.67)
       rect(l,H,r,high,D,stone,.87,actualTop&&f===count-1?.53:.992,mode)
     }
     rect(l,low,r,B,D,stone,.99,.69,mode)
     // Window stool closes the lower edge behind the projecting drip.
     shelf(l,r,B,D,Z,trim,.92,.35)
     if(good&&!report&&!rear&&!retail&&f<2&&ww>.723){
       // The stops are forward of the glass. Sloped cheeks catch light as
       // the view moves past, even on narrow six-over-six double hungs.
       const cheek=pane===3?.039:.056,top=H-rise,d=Z+.046
       q([l,B,d],[l+cheek,B,Z+.003],[l+cheek,top,Z+.003],[l,top,d],casing,.61,1.08)
       q([r-cheek,B,Z+.003],[r,B,d],[r,top,d],[r-cheek,top,Z+.003],casing,.68,1.18)
       if(pane<=2){
         const rnd=.012+r0*.975
         const lift=rnd>.828&&rnd<.91?.068+.234*(rnd*73%1):0
         const y=B+(H-B)*(.5+lift)-.033
         rect(l,y,r,y+.066,d+.007,casing,.73,1.18)
         shelf(l,r,y,Z,d+.007,casing,.51,.86)
       }
     }
     if(detail){
       if(report&&rich&&!report.factory){
         for(let a of [l-ext*.44,r+ext*.44]){
           carved(a-ext*.44,B,a+ext*.44,H-rise,D+.071,trim,9)
           if(arched)block(a,H-rise-.086,ext*1.43,.109,D+.133,trim,D,true,3)
           if(!cast)block(a,B-.291,ext,.191,D+.108,trim,D,false,9)
         }
         if(report.pediment&&j===1&&f<2)pediment(x,H,high)
         if(report.badger&&f===1&&(j===1||j===2))shell(x,H,high)
         if(report.worth===41&&f===0){
           // Turned stone balusters under the second-storey sills.
           const s=low+.154,t=B-.14,z=D+.111
           for(let i=0;i<7;i++){
             const u=l+ww*(i+.5)/7
             carved(u-.056,s,u+.056,t,z,trim,9)
             rect(u-.076,s+.056,u+.076,s+.1,z+.012,trim,.57,1.21)
           }
         }
       }
       const broad=old&&ornate&&fh>=2.576,bed=broad?.144:.109
       const returns=good&&(!busy||f===0)
       block(x,B-bed,ww+ext*1.65,bed,D+(post?.071:broad?.163:.131),trim,D-.004,returns,6)
       if(good&&(grec||row||broad&&f===0)){
         const w=ww+ext*1.43
         rect(x-w/2,B-bed-.049,x+w/2,B-bed,D+.067,dim,.48,.796)
       }
       if(!arched&&!post&&type!==9){
         const h=broad?.205:old?.173:.111
         block(x,H,ww+ext*1.81,h,D+.097,trim,D,returns,hood)
         if(good&&(row||ornate||monument)&&!plain){
           block(x,H+h-.009,ww+2*ext,.074,D+.178,trim,D+.07,false)
           if(kurtzer&&(f===0||f===count-1))shell(x,H,high)
           else if(relief&&f<count-1){
             if(grec){
               const z=D+.114
               for(let u of [l-ext*.46,r+ext*.46]){
                 block(u,H-.162,.111,.333,z+.016,trim,D+.041,false,9)
                 block(u,H+.081,.153,.092,z+.036,trim,D+.091,false)
               }
               q([x-.166,H+.09,z],[x,H+.012,z],[x+.166,H+.09,z],[x,H+.168,z],dim,.63,1.17)
             }else if(east7?f===2:ornate&&f===0&&(row||tenement)&&design%3!==2){
               pediment(x,H,high)
             }
           }
           if(!loft){
             const n=Math.min(ext,.116)
             for(let a of [l-n*.5,r+n*.5])carved(a-n*.5,B,a+n*.5,H,D+.053,trim,9,1,.71,1.077)
             if(grec||brown&&rich){
               // Returns of the moulded stone surround seen from below.
               side(l,B,H,D+.053,D,dim,.76,.42)
               side(r,B,H,D,D+.053,dim,.76,.42)
             }
           }
         }
       }
     }
     if(!eco&&!rear&&!report&&!upper&&detail&&ww>.921&&fh>2.76&&ext>.096&&f<2&&!arched){
       if(retail){
         // Trade rooms above a department store have tall casements
         // rather than domestic sash stops and condenser baskets.
         const top=H-.049,lowRail=B+.081,middle=(B+H)*.5
         for(let s of [-1,1]){
           const a=x+s*(ww*.5+.046)
           carved(a-.065,B,a+.065,H,D+.059,trim,9,1,.71,1.17)
           if(pane===4&&f===0){
             const u=x+s*ww/6
             rect(u-.019,lowRail,u+.019,top,Z+.052,casing,.87,1.38)
             side(u-.019,lowRail,top,Z,Z+.052,casing,.46,.81)
             side(u+.019,lowRail,top,Z+.052,Z,casing,.51,.85)
           }
         }
         if(pane===4)block(x,middle-.043,ww,.086,Z+.063,casing,Z,false)
         block(x,H+.174,ww+2*ext,.076,D+.174,trim,D+.076,good,6)
         if(f===1&&B-low>.531){
            const a=ww*.5+.084,t=B-.174
            carved(x-a,t-.29,x+a,t,D+.079,dim,4,1,.65,1.26)
            shelf(x-a,x+a,t-.29,D,D+.079,dim,.37,.73)
         }
       }else if(tenement&&!plain&&!doc&&year<1940&&count>2&&f<count-1&&!busy){
         // A projecting terracotta hood with two corbels and a keystone.
         // Limit the return pieces to faces that can be seen from below.
         const cap=H+(ornate?.269:.179)
         if(good&&high-cap>.137){
           if(!ornate)block(x,cap,ww+2*ext,.076,D+.19,trim,D,false,6)
           for(const u of [l-.033,r+.033]){
             const y=cap-.188,z=D+.143
             carved(u-.072,y,u+.072,cap,z,trim,9)
             shelf(u-.072,u+.072,y,D+.077,z,trim,.39,.78)
           }
           if(vintage===0||vintage===2){
             block(x,H-.048,.181,cap-H+.055,D+.218,trim,D+.088,false,9)
           }else if(f===0&&seed%3===1)pediment(x,H,high)
         }
         if(f===1&&B-low>.624&&seed%5!==4){
           const t=B-.178,y=t-.272,d=D+.081
           if(escape)cut([l,y,d],[r,y,d],[r,t,d],[l,t,d],trim,1.23,1.55,0,swag)
           else carved(l,y,r,t,d,trim,5,1,.67,1.17)
           shelf(l,r,y,D,d,trim,.46,.75)
         }
       }
     }
     if(shutters){
       const width=(bw-ww)*.43
       for(let s of [-1,1]){
         const a=x+s*(.5*(ww+width)+.023)
         block(a,B,width,H-B,D+.065,forest)
         for(let i=0;i<2;i++){
           const v=B+(H-B)*.5*i
           rect(a-width*.376,v+.071,a+width*.376,v+(H-B)*.5-.071,D+.072,forest,1.1,.55)
         }
       }
     }
     if(good&&!arched&&!post&&!plain&&(grec||row||tenement&&ornate)&&budget<=16&&fh>2.65){
       for(let a of [l,r])block(a,B-.283,.121,.141,D+.097,trim,D-.006,false)
       if(!grec&&!federal)block(x,H-.038,.166,.238,D+.123,trim)
     }
     if(!report&&!busy&&detail&&ww>.81&&(post||row||tenement||loft)&&r0<(post?.29:tenement?.245:loft?.09:.132)){
       const dx=x+(j%2?1:-1)*Math.min(.23,ww*.5-.374)
       const z=D+.305,a=dx-.319,b=dx+.319
       block(dx,B,.638,.381,z,ac,Z,false)
       shelf(a,b,B+.381,z,Z,ac)
       for(let t of [a,b]){
         const L=t===a?Z:z,R=t===a?z:Z,u=10*512+256
         q([t,B,L],[t,B,R],[t,B+.381,R],[t,B+.381,L],ac,.74,.972,0,[u,0,u+1,1])
       }
       cut([dx-.309,B+.016,z+.009],[dx+.309,B+.016,z+.009],[dx+.309,B+.36,z+.009],[dx-.309,B+.36,z+.009],ac,1,1,0,tiles[3])
       if(good){
         block(dx,B-.044,.665,.046,z-.029,rail,Z,false)
         rect(l,B,a,B+.371,Z+.023,ac,.69,.872)
         rect(b,B,r,B+.371,Z+.023,ac,.67,.869)
       }
     }else if(!busy&&rich&&ww>.83&&(row||tenement)&&r0>.343&&r0<.417){
       herbs(x,B,D+.179,Math.min(ww-.071,1.031))
     }
   }

   // Four upper trade floors at 11 East 57th. The measured plate is
   // retained. Three broad windows, gilt mullions, illuminated woven
   // screens and carved aprons replace the inferred walk-up and ladder.
   function salonFront(){
     const limestone=color(0xc6c2b7),ash=color(0x80796b)
     const bronze=color(0x493f32),leaf=color(0xc4a474),white=color(0xe0d8c9)
     const cornice=D+.158
     side(-W,g-.05,end,.008,D,limestone)
     side(W,g-.05,end,D,.008,limestone)
     for(let j=0;j<=bays;j++){
       const x=j*bw-W,l=Math.max(-W,x-(bw-ww)*.5),r=Math.min(W,x+(bw-ww)*.5)
       rect(l,g,r,end,D,limestone,.98,.84,2)
       const u=(l+r)*.5
       if(j>0&&j<bays){
          const width=r-l-.213
          rect(u-width*.5,g+.63,u+width*.5,end-.493,D+.043,limestone,.84,.94,2)
          for(const s of [-1,1])carved(u+s*width*.5-.068,g+.63,u+s*width*.5+.068,end-.493,D+.089,ash,9)
          for(let f=1;f<count;f++){
            const y=g+f*fh
            block(u,y-.253,.539,.457,D+.108,limestone,D+.029,!eco,5)
            if(!eco)cut([u-.19,y-.21,D+.118],[u+.19,y-.21,D+.118],[u+.19,y+.16,D+.118],[u-.19,y+.16,D+.118],white,1.63,1.76,0,patera)
          }
       }
     }
     for(let f=0;f<count;f++)for(let j=0;j<bays;j++){
       const x=(j+.5)*bw-W,l=x-.5*ww,r=x+.5*ww
       const low=g+f*fh,high=low+fh
       const B=low+(f===0?.914:.689),H=high-(f===count-1?.836:.523)
       rect(l,low,r,B,D,limestone,1,.61,2)
       rect(l,H,r,high,D,limestone,.68,.91,2)
       side(l,B,H,D,Z,limestone,.64,.46)
       side(r,B,H,Z,D,limestone,.59,.48)
       shelf(l,r,H,Z,D,ash,.37,.69)
       shelf(l,r,B,D,Z,limestone,.97,.46)
       sashUnit(x,B,H,71.111+.036*j+.029*f,j,f)
       const pitch=ww/3
       for(let i=0;i<4;i++){
         const u=l+i*pitch
         block(u,B,.082,H-B,Z+.114,bronze,Z,false)
         if(!eco)rect(u-.018,B,u+.018,H,Z+.119,leaf,.72,1.22)
       }
       block(x,H-.726,ww,.087,Z+.135,bronze,Z,false)
       if(!eco)rect(l,H-.686,r,H-.667,Z+.142,leaf)
       for(const u of [l-.05,r+.05])carved(u-.071,B,u+.071,H,D+.048,limestone,9)
       block(x,B-.147,ww+.332,.147,D+.139,white,D,true,6)
       block(x,H,ww+.254,.213,D+.109,limestone,D,true,8)
       if(f>0){
          block(x,low-.236,ww+.12,.58,D+.036,ash,D,false,4)
          const n=eco?3:5
          for(let i=0;i<n;i++){
            const a=l+(i+.033)*ww/n,b=l+(i+.967)*ww/n
            cut([a,low-.179,D+.049],[b,low-.179,D+.049],
                [b,low+.287,D+.049],[a,low+.287,D+.049],limestone,1.12,1.57,0,i===(n>>1)?patera:swag)
          }
       }
     }
     block(0,g-.05,w,.421,D+.045,limestone,D,true,4,3)
     block(0,g+.371,w,.159,cornice,white,D,true,7,5)
     block(0,g+.53,w,.096,cornice+.066,white,D,true,6)
     block(0,end-.451,w,.263,cornice+.014,white,D,true,7,6)
     block(0,end-.18,w,.253,cornice+.146,limestone,D,true,3)
     shelf(-W,W,end+.073,cornice+.146,.012,limestone)
   }

   // Continuous cast shafts and pilaster faces at inter-bay piers.
   function order(x,y,w,h,capital){
     const bevel=Math.min(.045,w*.24)
     const l=x-w*.5,r=x+w*.5,z=D+.126
     carved(l+bevel,y,r-bevel,y+h,z,trim,9,1,.86,.97)
     q([l,y,D],[l+bevel,y,z],[l+bevel,y+h,z],[l,y+h,D],trim,.78,.9)
     q([r-bevel,y,z],[r,y,D],[r,y+h,D],[r-bevel,y+h,z],trim,.78,.9)
     if(capital&&rich&&loft&&budget<21){
       // Sunken fields on the painted cast-iron shafts.
       rect(l+bevel+.022,y+.31,r-bevel-.022,y+h-.301,z+.005,trim,.85,.68)
     }
     if(capital){
       // The continuous base course already closes this side of the
       // jamb. Continue from its outer lip and leave no coincident cap.
       const foot=y===g?(loft?.337:D+.076):D-.003
       block(x,y,w*1.32,.23,z+.042,trim,foot)
       block(x,y+h-.18,w*1.42,.18,z+.048,trim)
       block(x,y+h-.24,w*1.16,.06,z+.031,trim)
     }
   }

   function balcony(x,y,width,projection,ornamental,landing,f=0){
     const L=x-width*.5,R=x+width*.5,z=projection,H=y+(landing?.96:1.065),C=landing?rail:trim
     block(x,y-.127,width,.127,z,C,landing?z-.059:D)
     if(!landing){
       shelf(L,R,y,z,D,C)
       if(!eco&&width>1.8&&((Math.round(y*9)+seed)%4===0))herbs(x+width*.199,y,z-.131,.736)
     }
     if(landing){
       const steps=Math.max(2,Math.round(width))
       for(let i=0;i<steps;i++){
         let a=L+width*i/steps,d=L+width*(i+1)/steps
         const gap=!eco&&f>0&&(f%2?i>=steps*.5-.51:i<Math.ceil(steps*.5))
         if(gap){
           // A stair cannot terminate underneath an unbroken steel deck.
           cut([a,y,D],[d,y,D],[d,y,.473],[a,y,.473],rail,.63,.89,0,tiles[2])
           cut([a,y,1.052],[d,y,1.052],[d,y,z],[a,y,z],rail,.84,1,0,tiles[2])
         }else cut([a,y,D],[d,y,D],[d,y,z],[a,y,z],rail,.67,1,0,tiles[2])
       }
       if(!eco){
         shelf(L,R,y,z,z-.087,scuff,.86,1.17)
         rect(L,y-.126,R,y-.099,z+.007,scuff,.72,1.02)
         rect(L,y-.03,R,y+.008,z+.006,rail,.63,1.11)
       }
     }
     const tile=tiles[ornamental?1:0]
     for(const a of [L,R]){
       cut([a,y,D],[a,y,z],[a,H,z],[a,H,D],rail,1,1,0,tile)
       if(landing){
         side(a,y-.116,y,a===L?D:z,a===L?z:D,rail,.69,.91)
         const u=a===L?L+.18:R-.18
         const foot=y-.69
         cut([u,foot,D],[u,y-.133,z-.076],[u,y-.073,z-.076],[u,foot+.074,D],rail,1,1,0,solid)
         if(!eco){
           const l=u-.041,r=u+.041
           cut([l,foot+.029,D],[r,foot+.029,D],[r,y-.078,z-.078],[l,y-.078,z-.078],scuff,.6,1,0,solid)
           rect(u-.076,foot-.061,u+.076,foot+.146,D+.027,rail)
           cut([a-.027,H-.011,D],[a+.027,H-.011,D],[a+.027,H-.011,z],[a-.027,H-.011,z],scuff,1,1,0,solid)
         }
       }
     }
     const n=Math.round(width/.994)
     for(let i=0;i<n;i++){
       let a=L+width*i/n,d=L+width*(i+1)/n
       cut([a,y,z],[d,y,z],[d,H,z],[a,H,z],rail,1,1,0,tile)
       if(landing&&!eco&&(i%2===0||i===n-1)){
         cut([a-.019,y,z+.012],[a+.019,y,z+.012],[a+.019,H,z+.012],[a-.019,H,z+.012],rail,.67,1,0,solid)
         flatJoint(a,y,z)
       }
     }
     block(x,H-.032,width,.041,z+.014,rail,z-.03,false)
     if(landing&&!eco)shelf(L,R,H+.009,z+.016,z-.042,scuff,.92,1.14)
     if(rich){
       for(let a of [L,R])rect(a-.019,y,a+.019,H,z+.011,rail,.74,1.19)
     }
   }
   function flatJoint(a,y,z){
     rect(a-.039,y-.059,a+.039,y+.115,z+.019,scuff,.69,1.13)
     rect(a-.013,y+.049,a+.013,y+.076,z+.026,rail)
   }
   function guard(x,B){
     // Shallow iron balconettes at selected tall parlor windows.
     const l=x-ww*.5-.106,r=x+ww*.5+.106,z=D+.289,H=B+.781
     block(x,B-.104,r-l+.085,.104,z,dim,D,true,6)
     for(let a of [l,r])cut([a,B,D],[a,B,z],[a,H,z],[a,H,D],rail,1,1,0,tiles[0])
     for(let i of [-1,1]){
       const a=i<0?l:x,b=i<0?x:r
       cut([a,B,z],[b,B,z],[b,H,z],[a,H,z],rail,1,1,0,tiles[1])
     }
     block(x,H-.022,r-l+.043,.037,z+.028,rail,z-.037,false)
   }
   function stairs(f,y,width,x){
     // Folded switchback stairs and the handrail above the front stringer.
     const s=f%2?1:-1,l=x-s*(width*.5-.41),r=x+s*(width*.5-.41)
     for(let z of [.49,1.04]){
       for(let a of [0,.743]){
         const h=a?.038:.095
         const c=[l,y+a,z],d=[r,y+fh+a,z],e=[r,y+fh+a+h,z],b=[l,y+a+h,z]
         cut(c,d,e,b,rail,1,1,0,solid)
       }
     }
     const n=Math.max(9,Math.round(fh/.241))
     for(let i=1;i<n;i++){
       const X=l+(r-l)*i/n,Y=y+fh*i/n
       const t=Math.abs(r-l)/n*.529
       cut([X-t,Y,.49],[X+t,Y,.49],[X+t,Y,1.04],[X-t,Y,1.04],rail,.57,.95,0,solid)
       if(!eco)cut([X-s*t,Y-.036,.49],[X-s*t,Y-.036,1.04],[X-s*t,Y,1.04],[X-s*t,Y,.49],scuff,.72,1,0,solid)
       if(i%4===0)rect(X-.021,Y,X+.021,Y+.757,1.063,rail)
     }
   }
   function ladder(y){
     // Stowed above the walk. Rectangular bar stock stands proud of the
     // grating and returns to the platform, out of the way of the stairs.
     const x=evacX+(seed%2?1:-1)*(.5*evacW-.456),z=1.322
     const n=Math.min(13,Math.floor((fh+.118)/.277))
     for(let a of [x-.223,x+.223]){
       block(a,y-.146,.033,n*.277,z,rail,z-.038)
       for(let h of [y,y+.852])shelf(a-.026,a+.026,h,1.223,z,rail)
     }
     for(let i=0;i<n;i++)rect(x-.213,y+.277*i,x+.213,y+.277*i+.026,z-.007,rail)
   }
   function roofLadder(y){
     const x=evacX+(seed%2?1:-1)*(evacW*.5-.398),z=.914,Y=h+.706
     for(let a of [x-.234,x+.234]){
       cut([a-.019,y,z],[a+.019,y,z],[a+.019,Y,z],[a-.019,Y,z],rail,.68,1.19,0,solid)
       cut([a,y,z-.034],[a,y,z],[a,Y,z],[a,Y,z-.034],rail,.62,.92,0,solid)
       cut([a,Y-.044,z],[a,Y-.044,-.186],[a,Y,-.186],[a,Y,z],rail,1,1,0,solid)
       cut([a-.019,h,-.186],[a+.019,h,-.186],[a+.019,Y,-.186],[a-.019,Y,-.186],scuff,1,1,0,solid)
     }
     for(let v=y+.241;v<h+.21;v+=.281)
       cut([x-.221,v,z-.014],[x+.221,v,z-.014],[x+.221,v+.027,z-.014],[x-.221,v+.027,z-.014],scuff,.63,1.04,0,solid)
   }
   // LPC LP-1712, 115-117 Chambers. The arcade at grade belongs to the
   // separate shop layer. The upper portico remains inside its own frontage.
   function savingsHall(){
     const start=g+.198,ent=h-2.09,mid=ent-1.774,wide=W*.493,z=.561
     const buff=color(0xdbcdb7),shadow=color(0x88796b),bronze=color(0x514139)
     function pane(x,y,width,top,spec){
       const left=x-width*.5,right=x+width*.5
       glass.quad([left,y,Z],[right,y,Z],[right,top,Z],[left,top,Z],
         {r:width,g:top-y,b:spec},1,1,0,unit)
       shelf(left,right,y,D,Z,trim,.96,.47)
       shelf(left,right,top,Z,D,dim,.24,.79)
       side(left,y,top,D,Z,dim);side(right,y,top,Z,D,dim)
     }
     block(0,g,w,start-g,.633,buff,0,true,6)
     pane(0,start,wide*2,ent,3.379)
     for(let i=-2;i<=2;i++)block(i*wide/2.5,start,.078,ent-start,.139,bronze,Z)
     block(0,start+(ent-start)*.568,wide*2,.117,.177,bronze,Z)
     for(let s of [-1,1]){
       const axis=s*(wide+(W-wide)*.5),p=s*(wide-.599)
       const L=axis-(W-wide)*.5,R=L+W-wide
       rect(L,start,R,mid,z,buff,1,.83,2)
       for(let j of [-1,1]){
         const x=axis+j*.565
         // Raised paired lights over the masonry field.
         const a=x-.479,b=x+.479,bottom=start+.43,t=mid-.196
         glass.quad([a,bottom,z+.015],[b,bottom,z+.015],[b,t,z+.015],[a,t,z+.015],
           {r:.958,g:t-bottom,b:2.581+j*.094},1,1,0,unit)
         for(let u of [a,b])block(u,bottom,.106,t-bottom,z+.131,buff,z)
       }
       block(axis,start+.23,2.492,.207,z+.193,buff,z,true,6)
       block(axis,mid-.196,2.392,.162,z+.163,buff,z,true,3)
       rect(L,mid,R,ent,z,buff,.94,.78,2)
       side(L,g,ent,0,z,buff);side(R,g,ent,z,0,buff)
       const center=mid+.86
       for(let j=0;j<16;j++){
         const at=(i,r,d)=>[axis+Math.cos(i*Math.PI/8)*r,center+Math.sin(i*Math.PI/8)*r,z+d]
         q(at(j,.53,.143),at(j,.665,.051),at(j+1,.665,.051),at(j+1,.53,.143),trim,.96,1.162)
         q(at(j,.416,.056),at(j,.531,.142),at(j+1,.531,.142),at(j+1,.416,.056),dim,.87,1.104)
       }
       carved(axis-.294,center-.294,axis+.294,center+.294,z+.066,trim,5)
       // Tapered column under the architrave. Projecting capital and torus.
       const a=start+.326,b=ent-.418
       for(let i=0;i<8;i++){
         const pt=(i,y,r)=>[p-r*Math.cos(i*Math.PI/8),y,.338+r*Math.sin(i*Math.PI/8)]
         q(pt(i,a,.356),pt(i+1,a,.356),pt(i+1,b,.309),pt(i,b,.309),buff,.975,.78)
       }
       block(p,start,.901,.229,.777,buff,D,true,6)
       block(p,start+.215,.818,.111,.746,buff,D,true,3)
       block(p,b,.756,.197,.746,buff,D,true,3)
       block(p,b+.197,.953,.221,.826,buff,D,true,6)
     }
     block(0,ent,w,.241,.841,buff,0,true,3)
     block(0,ent+.241,w,.546,.719,buff,0,true)
     block(0,ent+.787,w,.219,.927,buff,0,true,7,17)
     block(0,ent+1.006,w,.151,1.054,buff,0,true,3)
     block(0,ent+1.157,w,.746,.414,buff,0,true)
     block(0,h-.187,w,.187,.652,buff,0,true,6)
     for(let s of [-1,1]){
       const l=s<0?-W:0,r=s<0?0:W,y=h+(s<0?.023:.84),t=h+(s<0?.84:.023)
       q([l,h,.446],[r,h,.446],[r,t,.446],[l,y,.446],buff,.698,1.056)
       q([r,h,.02],[l,h,.02],[l,y,.02],[r,t,.02],buff,.811,1.03)
       q([l,y,.02],[r,t,.02],[r,t,.751],[l,y,.751],shadow,.579,.843)
       q([l,y,.751],[r,t,.751],[r,t+.125,.751],[l,y+.125,.751],buff,.84,1.19)
       q([l,y+.125,.751],[r,t+.125,.751],[r,t+.125,.02],[l,y+.125,.02],buff,1.01,.87)
     }
   }
   function crown(){
     // Stepped corona, drip and rhythmic console brackets.
    const classic=old&&!rear&&bays<=29,lip=classic?(federal?.472:loft?.752:.641):Math.max(.329,D+.123)
     if(classic&&federal){
       block(0,h-.211,w,.185,D+.107,trim,D,true,7,Math.max(2,Math.round(w/1.09)))
     }else if(classic){
       const fascia=D+.114,n=report?.worth===41?5:Math.min(eco?13:22,Math.max(3,Math.round(w/(rich?.678:1.21))))
       const d=Math.min(.557,Math.max(.275,(1-heads[type])*fh-.036))
       block(0,h-d,w,.072,fascia+.061,rim)
       block(0,h-d+.069,w,d-.068,fascia,band,D,false,ornate?5:3,Math.max(1,bays))
       carved(-W,h-.162,W,h-.046,fascia+.005,trim,7,Math.max(1,Math.round(w/1.32)),.761,.984)
       for(let j=0;j<n;j++){
         const x=report?.worth===41?j*(w-.39)/(n-1)-W+.195:(j+.5)*w/n-W
         const edge=j===0||j===n-1,t=edge?.198:.136
         block(x,h-d+.088,t,d-.099,lip-.077,band,fascia-.006,true,9)
         if(rich&&(edge||ornate&&budget<19)){
           let tip=lip-.074
           // Sloping modillion soffit and the molding at its foot.
           q([x-t*.5,h-d,fascia],[x+t*.5,h-d,fascia],
             [x+t*.5,h-d+.092,tip],[x-t*.5,h-d+.092,tip],band,.5,.917)
           block(x,h-d+.016,t+.027,.074,lip-.179,band,fascia-.019,false)
           block(x,h-.141,t+.049,.068,lip-.025,trim,lip-.14,false)
         }
       }
       if(rich&&ornate&&!report?.worth){
         for(let s of [-1,1]){
            const x=(W-.118)*s
            block(x,h-d-.052,.213,d+.094,lip+.013,band,D,true,9)
            block(x,h-d-.087,.231,.059,lip-.038,dim,D,false)
         }
       }
     }
     block(0,h-.025,w,.091,lip,band,D,true,3)
     block(0,h+.064,w,.068,lip+.048,classic?band:trim)
     shelf(-W,W,h+.132,lip+.048,0,band)
   }
   k.front(b,()=>{
     if(salon){salonFront();wall.flush();glass.flush();iron.flush();return}
     if(report?.bank&&!upper&&h-g>5.3){
       savingsHall();wall.flush();glass.flush();return
     }
     side(-W,g,end,0,D,stone);side(W,g,end,D,0,stone)
     shelf(-W,W,g,0,D,trim)
     for(let j=0;j<=bays;j++){
       const x=j*bw-W,a=Math.max(-W,x-(bw-ww)*.5),b=Math.min(W,x+(bw-ww)*.5)
       rect(a,report?.badger?g+fh:g,b,fourLights?end-fh:end,D,stone,1,actualTop?.862:.984,mode)
       if(kurtzer&&j>0&&j<bays&&rich){
         const y=end-fh
         for(let s of [-1,1])order(x+s*.12,y+.103,.163,fh-.386,true)
         for(let f=1;f<count;f++)carved(x-.176,g+fh*f-.16,x+.176,g+fh*f+.193,D+.069,trim,5)
       }else if(!rear&&j>0&&j<bays&&(bays<23||j%3===0)&&(loft&&(!brick||cast)||monument||type===0&&j%2===0)){
         const t=Math.min((b-a)*.57,loft?.32:.55)
         if(loft&&cast&&mid&&!eco&&budget>26){
           order(x,g,t,end-g,false)
           for(let f=0;f<count;f++){
             const y=g+fh*f
             block(x,y+fh-.208,t*1.48,.202,D+.177,trim,D+.071,false,5)
             block(x,y+.107,t*1.34,.204,D+.173,trim,D+.074,false,3)
           }
         }else if(loft&&rich&&(cast||budget<25)){
           for(let f=report?.badger?1:0;f<count;f++)order(x,g+f*fh+.136,t,fh-.215,!report?.badger)
         }else order(x,g,t,end-g,mid)
       }else if(retail&&!eco&&j>0&&j<bays&&bw-ww>.411){
         const t=Math.min((b-a)*.439,.269),top=end-.182
         order(x,g+.162,t,top-g-.162,false)
         block(x,g+.162,t*1.38,.249,D+.177,trim,D+.044,false,6)
         block(x,top-.202,t*1.49,.202,D+.186,trim,D+.104,false,5)
       }else if(relief&&tenement&&(doc.terra||ward===4)&&j>0&&j<bays&&b-a>.42){
         const t=Math.min(.171,(b-a)*.214)
         for(let f=0;f<count;f++){
           const y=g+f*fh
           carved(x-t,y+.27,x+t,y+fh-.312,D+.059,stone,4)
           carved(x-t-.02,y+fh-.301,x+t+.02,y+fh-.048,D+.09,trim,5)
           if(f===0||f===count-1)shelf(x-t-.02,x+t+.02,y+fh-.301,D,D+.09,dim)
         }
       }
     }
     for(let f=0;f<count;f++){
       const low=g+f*fh,high=low+fh,B=low+fh*sills[type],H=low+fh*heads[type]
       const topFour=fourLights&&f===count-1
       const arched=report?.hotel||report?.factory?f===count-2:report?report.arc!==3&&(!report.attic||!actualTop):
         east7?f===0&&mid:arcade&&(f===floors-1&&!b.skipCrown||budget<=24&&(round||cast&&early||!doc&&vintage===1))
       const detailed=mid||bays<=30&&f===0||bays<14&&f===1&&!rear,good=rich||mid&&f===0&&!eco
       const lights=topFour?4:bays,pitch=w/lights
       if(report?.badger&&f===0){
         const span=ww
         ww=w-.219
         sashUnit(0,B,H,7.395)
         for(let i=1;i<4;i++)block((i-2)*bw,B,.071,H-B,D-.032,rail,Z)
         block(0,B+(H-B)*.763,ww,.076,D-.019,rail,Z)
         for(let s of [-1,1])block(s*(W-.055),low,.11,fh,D,trim,Z)
         block(0,low,w,B-low,D,rail,Z,true,3)
         block(0,H,w,high-H,D,band,Z,true,4)
         ww=span
       }
       if(topFour){
         ww=pitch*.659
         for(let i=0;i<=lights;i++){
           const x=pitch*i-W,d=(pitch-ww)*.5
           rect(Math.max(-W,x-d),low,Math.min(W,x+d),high,D,stone,.99,.81,mode)
           if(i>0&&i<lights&&rich)order(x,low+.12,d,fh-.337,true)
         }
       }
       for(let j=0;j<(report?.badger&&f===0?0:lights);j++){
         const x=(j+.5)*pitch-W
         const porch=balconies&&j%4===1&&budget<=(eco?25:55)&&f<=8
         const parlor=guards&&f===0
         const busy=parlor||porch||escape&&Math.abs(x-evacX)<evacW*.5+ww*.5
         if(report?.center&&j!==1){
           const wide=ww
           ww*=.846
           rect(x-wide*.5,low,x-ww*.5,high,D,stone,.93,1,mode)
           rect(x+ww*.5,low,x+wide*.5,high,D,stone,.93,1,mode)
           chamber(x,j,f,B,H-.18,low,high,arched,detailed,good,busy)
           ww=wide
         }else chamber(x,j,f,B,H,low,high,arched,detailed,good,busy)
         if(porch)balcony(x,low+.143,bw*.976,1.263,false,false)
         if(parlor)guard(x,B)
       }
       if(!rear&&(loft||f===0||monument||retail&&f<3||f===count-1&&ornate||post&&seed%3===2)){
         // The bottom course and full-width soffit meet at the same
         // height. Start at their shared edge to avoid a coplanar strip.
         block(0,low,w,.107,loft?.337:D+.076,trim,f?D-.003:D,true,3,Math.max(1,bays))
         if(loft||f===0&&mid)block(0,low+.105,w,.047,D+.161,band)
       }
       if(relief&&(doc.terra||grec||ward===3&&doc.trim===4)&&f>0){
         const y=low+.135
         const cym=doc.terra&&!grec
         block(0,y,w,cym?.172:.086,D+.053,trim,D,false,cym?5:3,bays*(cym?2:1))
         if(cym)block(0,y+.171,w,.059,D+.104,trim,D,false)
       }else if(!rear&&mid&&historic&&!plain&&f>0&&f<count-1&&(vintage===2||vintage===4)){
         const y=low+.057
         carved(-W,y,W,y+.218,D+.025,trim,vintage===2?5:8,bays)
         shelf(-W,W,y,D,D+.057,dim)
       }
       if(escape){
         const y=low+Math.min(.269,fh*.075)
         balcony(evacX,y,evacW,1.25,seed%4===0,true,f)
         if(f===0&&!eco)ladder(y)
         if(f+1<count)stairs(f,y,evacW,evacX)
         else if(actualTop&&!eco&&historic&&seed%3!==2)roofLadder(y)
       }
     }
     if(actualTop)crown()
     else if(!b.skipCrown)block(0,end-.101,w,.095,D+.113,trim,D,true,3)
     wall.flush();glass.flush();iron.flush()
   })
 }
 // Three separate masonry vaults around the boutique. The radii here
 // also set the clear width of the display and its glazed steel frame.
 window.CityUpper.isSalon=b=>+b.id===1036055&&b.front===2&&!b.room&&
     Math.abs(b.w-12.033)<.044&&b.ground>4&&b.floors===5
 window.CityUpper.salonBase=(k,b,r,spring,lo)=>{
   const wall=pages(k)[0],q=wall.quad,hop=b.w/3
   const stone=new k.T.Color(0xc6c2b7),shade=new k.T.Color(0x817b70)
   const gold=new k.T.Color(0xcba773),dark=new k.T.Color(0x504338)
   const Z=.577,z=.069,H=b.ground-.05,N=k.eco?11:21
   const rect=(l,y,r,Y,w,col,s=1,t=s,mode=0)=>q([l,y,w],[r,y,w],[r,Y,w],[l,Y,w],col,s,t,mode)
   wall.offset(b.seed%103)
   for(let j=0;j<=3;j++){
     const x=(j-1.5)*hop
     const l=j?x-hop*.5+r:x,d=j===3?x:x+hop*.5-r
     rect(l,lo,d,H,Z,stone,.84,1,2)
     rect(l,lo,d,lo+.617,Z+.024,shade,.63,.94,2)
     rect(l,lo+.609,d,lo+.68,Z+.059,stone,.74,1.17)
     rect(l,spring-.148,d,spring-.035,Z+.049,stone,.72,1.09)
     rect(l,spring-.044,d,spring+.017,Z+.077,shade,1,1.31)
     if(!j)q([l,lo,z],[l,lo,Z],[l,H,Z],[l,H,z],shade)
     if(j===3)q([d,lo,Z],[d,lo,z],[d,H,z],[d,H,Z],shade)
   }
   for(let j=-1;j<=1;j++){
     const x=j*hop
     for(let s of [-1,1]){
       const u=x+s*r,d=s<0?Z:z,y=s<0?z:Z
       q([u,lo,d],[u,lo,y],[u,spring,y],[u,spring,d],stone,.57,.83)
       const a=Math.min(u,u-s*.068)
       rect(a,lo,a+.068,spring,Z+.024,dark,.49,.96)
       rect(a+.017,lo,a+.038,spring,Z+.036,gold,.69,1.23)
     }
     for(let i=0;i<N;i++){
       const a=Math.PI*i/N,d=Math.PI*(i+1)/N
       const point=(t,R,w)=>[x-Math.cos(t)*R,spring+Math.sin(t)*R,w]
       const A=point(a,r,Z),B=point(d,r,Z)
       q(A,B,[B[0],H,Z],[A[0],H,Z],stone,.79,1.03,2)
       q(point(a,r,z),point(d,r,z),B,A,stone,.43,.92)
       q(point(a,r-.068,Z+.024),point(d,r-.068,Z+.024),point(d,r,Z+.024),point(a,r,Z+.024),dark,.58,1.18)
       q(point(a,r-.041,Z+.036),point(d,r-.041,Z+.036),point(d,r-.025,Z+.036),point(a,r-.025,Z+.036),gold,.75,1.37)
       if(!k.eco){
         const key=i===10,R=r+(key?.219:.148),t=Z+(key?.084:.061)
         q(point(a,r,Z+.009),point(d,r,Z+.009),point(d,r+.026,t),point(a,r+.026,t),shade,.63,.88)
         q(point(a+.0019,r+.026,t),point(d-.0019,r+.026,t),point(d-.0019,R,t),point(a+.0019,R,t),stone,i%2?.87:.95,1.16)
       }
     }
   }
   wall.flush()
 }
 // At 15 East 57th, Front's installed detail has the supports outside
 // the applied linear film. The outer steel grid lives in CityShops.
 window.CityUpper.frit=(k,b,top,lo)=>{
   const batch=pages(k)[1],w=b.w/4,h=(top-lo)/3,z=.57
   for(let i=0;i<4;i++)for(let f=0;f<3;f++){
      const x=(i-2)*w,y=lo+f*h
      const spec={r:w,g:h,b:87.156+.103*f+i*.02}
      const u=2*(53+7*i+3*f),v=2*((b.seed&1023)+1+1024*(i+128*f))
      batch.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],spec,1,1,0,[u,v,u+1,v+1])
   }
   batch.flush()
 }
 window.CityUpper.ready=k=>cache.has(k.shared||k)
 window.CityUpper.prepare=k=>materials(k,!!k.isStaging?.())
})()
