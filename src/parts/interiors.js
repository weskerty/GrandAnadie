// Interpreted gallery and fashion displays behind the Greene Street glass.
// Room lighting is painted on interior surfaces so every display can stay
// occupied without loading the scene with point lights and shadow maps.
// Reuse fabricated materials across all Greene blocks built by one kit.
{
const finishSets=new WeakMap();
window.parts.interiors=function(k){
 if(!finishSets.has(k))finishSets.set(k,shopBuilder(k));
 const fit=finishSets.get(k);
 const draw=b=>k.front(b,()=>{
   // New No. 55 on Broome shares a corner vitrine with a separate module.
   // Keep the projection of the Broome return free of gallery backdrops.
   const trim=b.num===55&&b.z>=20?2.1:b.z<-154?({87:-2.2,90:2.2,115:1.1,122:-2.2}[b.num]||0):0;
   if(trim&&b.w>4.2){
     k.group(-trim/2,0,0,0,()=>fit({...b,w:b.w-Math.abs(trim)},trim/2));
   }else fit(b)
 });
 for(const b of k.buildings){
    if(k.phases)k.phases(()=>draw(b));
    else draw(b);
 }
};

// Bake the West Light collection while the street, ironwork and signs are
// being built. Transfer RGBA buffers once, without copying or encoding them.
const editions=new WeakMap();
const galleryWidth=list=>(list.find(b=>b.num===66&&Math.abs(b.z+64.05)<.5)?.w-.36)/2||0;
function pixels(w,h,draw){
 const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 return draw(canvas.getContext('2d',{willReadFrequently:true}),w,h)
}
function studio(surfaces,pixels,a){
 const maps=new Map();
 surfaces(a,(key,w,h,draw)=>maps.set(key,pixels(w,h,draw)));
 self.postMessage(maps,[...maps.values()])
}
window.parts.interiors.prepare=function(k,list){
 if(finishSets.has(k)||editions.has(k)||typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return;
 const a=galleryWidth(list);
 let worker,url,timer,finish;
 const ready=new Promise(resolve=>{finish=resolve});
 const close=()=>{
   clearTimeout(timer);
   worker?.terminate();worker=null;
   if(url)URL.revokeObjectURL(url);
   url=null;finish()
 };
 try{
   const source='('+studio.toString()+')('+surfaces.toString()+','+pixels.toString()+','+JSON.stringify(a)+');';
   url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   worker=new Worker(url,{name:'Greene prints'});
   const job={a,close};
   editions.set(k,job);
   worker.onerror=event=>{event.preventDefault();close()};
   worker.onmessage=event=>{job.maps=event.data;close()};
   timer=setTimeout(close,4000)
 }catch{close()} // e.g. restricted blob workers, use the same renderer inline
 return ready
};
function portfolio(k){
 const job=editions.get(k),{T}=k;
 job?.close();
 editions.delete(k);
 const pending=new Map(),maps=job?.maps;
 const a=job?.a||galleryWidth(k.survey?.hero||k.buildings);
 surfaces(a,(key,w,h,draw,exposure=.69)=>pending.set(key,{w,h,draw,exposure}));
 return key=>{
   const page=pending.get(key);
   if(page.result)return page.result;
   const {w,h,exposure}=page;
   const data=maps?.get(key);
   maps?.delete(key);
   const map=new T.DataTexture(data?new Uint8Array(data):null,w,h);
   // Browsers without transferable canvases may need all 25 prints on
   // the main thread. Keep the original maps and paint one at a time
   // before the detached interior is ready for rendering.
   if(!data){
     const printPage=()=>{map.image.data=new Uint8Array(pixels(w,h,page.draw));map.needsUpdate=true};
     if(k.phases)k.phases(printPage);
     else printPage();
   }
   map.flipY=true;map.colorSpace=T.SRGBColorSpace;
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
   map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
   if(key==='env')return page.result=map;
   const m=new T.MeshBasicMaterial({map,color:new T.Color(exposure,exposure,exposure)});
   m.userData.noShadow=true;
   return page.result=m
 }
}

function shopBuilder(k){
 const {T,box,rod,group}=k,tau=Math.PI*2;
 function plane(x,y,z,w,h,m,ry=0,rx=0){
   const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ'));
   k.add(new T.PlaneGeometry(w,h),m,mat.setPosition(x,y,z))
 }
 const cache=new Map();
 function shade(color,light=.29,roughness=.68,metalness=.0){
   const key=[color,light,roughness,metalness].join('/');
   if(cache.has(key))return cache.get(key);
   const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:light>1?light:light*.44});
    if(light>0&&light<=1)k.night?.tint(m,'store',metalness>.4?.53:.673);
   m.userData.noShadow=true;cache.set(key,m);return m;
 }
 const bronze=shade(0xb48d52,.32,.27,.72),chrome=shade(0xbcbfc2,.21,.22,.83),ink=shade(0x242020),cord=shade(0x15191a);
 const plaster=shade(0xdcd3c1),warm=shade(0xffe7c0,4.2),bulb=shade(0xffebcb,7),wax=shade(0xe9dec9,.42),walnut=shade(0x7d513c);
 const cloth=[0x353133,0xC5B39D,0xEDE5D7,0x59594b,0x774334,0x812336,0x525E72,0x232837,0xb08767].map(c=>shade(c,.34));
 function print(w,h,draw,exposure=.69){
   // Keep the three short typesetting tasks on the main thread for local fonts.
   let map;
   if(typeof OffscreenCanvas==='function'){
     const canvas=new OffscreenCanvas(w,h);
     draw(canvas.getContext('2d',{willReadFrequently:true}),w,h);
     map=new T.CanvasTexture(canvas);
     map.colorSpace=T.SRGBColorSpace
   }else map=k.tex(w,h,draw);
   map.anisotropy=4;
   const m=new T.MeshBasicMaterial({map,color:new T.Color(exposure,exposure,exposure)});
   m.userData.noShadow=true;return m;
 }
 const surface=portfolio(k);
 const floor=surface('floor');
 const fittedWall=(which,dark)=>surface(which+dark);
 // Oval profiles for shelving, ceramics, soft tailoring and upholstery.
 function shape(x,y,z,rings,m,n=10){
   const p=[],idx=[],uv=[];
   for(let j=0;j<rings.length;j++){
     const [h,rx,rz=rx,dx=0,dz=0]=rings[j];
     for(let i=0;i<n;i++){
       let a=i*tau/n;p.push(x+dx+rx*Math.sin(a),y+h,z+dz+rz*Math.cos(a));uv.push(i/n,j/(rings.length-1));
       if(j){const u=j*n+i,v=j*n+(i+1)%n;idx.push(u-n,v-n,u,v-n,v,u)}
     }
   }
   const v=p.length/3-n;
   for(let i=1;i<n-1;i++)idx.push(0,i+1,i,v,v+i,v+i+1);
   const geo=new T.BufferGeometry();
   geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();k.add(geo,m)
 }
 function purse(x,y,z,m){
   shape(x,y,z,[[0,.169,.078],[.03,.173,.079],[.195,.15,.058],[.207,.145,.047]],m,8);
   for(let j=0;j<6;j++){
     let a=j*Math.PI/6,b=a+Math.PI/6;
     rod(x+.076*Math.cos(a),y+.2+.076*Math.sin(a),z,x+.076*Math.cos(b),y+.2+.076*Math.sin(b),z,.008,m,5)
   }
   box(x,y+.156,z+.06,.24,.048,.012,m);box(x,y+.129,z+.07,.029,.028,.01,bronze)
 }
 function shoe(x,y,z,m){
   group(x,y,z,.95,()=>{
     shape(0,0,0,[[0,.068,.147],[.026,.069,.15]],wax,8);
     shape(0,.025,0,[[0,.065,.148],[.035,.064,.14],[.105,.053,.072,0,-.061]],m,8);
     box(0,.103,.009,.076,.009,.05,wax,0,.66);
     box(.055,.081,-.017,.014,.016,.134,bronze,0,.3)
   })
 }
 // Cut and laminated boards, with a narrowed waist, returned noses and
 // original abstract topsheet graphics. One vertex-tinted batch holds every
 // colour, including the strip of exposed wood between the metal edges.
 const laminate=new T.MeshStandardMaterial({roughness:.488,vertexColors:true});
 laminate.userData.noShadow=true;k.night?.tint(laminate,'store',.835);
 function board(x,y,z,angle,id,bindings){
   const g=new T.BufferGeometry(),xyz=[],rgb=[],indices=[],color=new T.Color();
   function quad(a,b,c,d,tint){
     const n=xyz.length/3;
     xyz.push(...a,...b,...c,...d);
     color.setHex(tint);
     for(let i=0;i<4;i++)rgb.push(color.r,color.g,color.b);
     indices.push(n,n+1,n+2,n,n+2,n+3)
   }
   const palettes=[[0xcf4431,0xeab04a,0x26312b,0xfff0cf],[0x162327,0x217469,0xe0efbf,0xe99153],
     [0xefe1cb,0xa94123,0xe1a955,0x243849],[0x2b3a64,0x69bfe3,0xefa249,0xf3e7d2]];
   const pal=palettes[id%4],height=1.50+.043*(id%5);
   const rows=[0,.009,.027,.053,.112,.195,.293,.399,.487,.511,.637,.693,.77,.867,.931,.966,.988,1];
   function at(v,u,front){
     const t=2*v-1,l=Math.max(0,Math.abs(t)-.872)/.128;
     const width=(.124+.023*t*t)*Math.sqrt(1.-.941*l*l);
     return [width*u,height*v,.107*l*l-.018*t*t+(front?.01:-.01)]
   }
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],b=rows[j],L=at(a,-1,true),R=at(a,1,true),T=at(b,1,true),U=at(b,-1,true);
     const lo=at(a,-1,false),ro=at(a,1,false),top=at(b,1,false),ul=at(b,-1,false);
     const f=Math.cos(j*.923+id)*.71;
     const g=Math.cos((j-1)*.923+id)*.71;
     const A=at(a,g,true),B=at(b,f,true);
     const accent=j>=7&&j<=13;
     quad(L,A,B,U,pal[accent?1+j%3:j===3||j===16?3:0]);
     quad(A,R,T,B,pal[accent?1+((j+2)%3):j===4||j===14?1:0]);
     quad(ro,lo,ul,top,pal[j<4?2:0]);
     quad(lo,L,U,ul,0xc7ac7c);quad(R,ro,top,T,0x9d8965);
     if(j===1)quad(lo,ro,R,L,0x4a4242);
     if(j===rows.length-1)quad(U,T,top,ul,0x54483b)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(indices);g.computeVertexNormals();
   g.rotateZ(angle);g.translate(x,y,z);k.add(g,laminate);
   for(const s of [-1,1]){
     const h=height*.5+s*.271;
     const u=x-h*Math.sin(angle),Y=y+h*Math.cos(angle);
     if(bindings){
       group(u,Y,z+.037,.295*s,()=>{
         box(0,0,.021,.197,.095,.051,ink,0,0,s*.163);
         box(-.085*s,.078,0,.05,.201,.061,ink,0,0,s*.232);
         box(-.015*s,.033,.052,.168,.041,.034,cloth[1],0,0,s*.356);
         box(.067*s,.019,.052,.039,.036,.038,chrome)
       })
     }else for(let t of [-1,1]){
       box(u+.036*t,Y,z+.014,.009,.084,.009,ink,0,0,angle)
     }
   }
 }
 const ochre=shade(0xd98329,.42),marine=shade(0x205990,.46),pine=shade(0x32634f,.43);
 // A high collar, elbow shaping, storm flap and pocket seams distinguish
 // the display shells from the suits and dresses further up the block.
 function shell(x,y,z,yaw,body,yoke,cuff,hanger){
   group(x,y,z,yaw,()=>{
     shape(0,0,0,[[0,.254,.118],[.032,.261,.124],[.172,.238,.131],[.332,.235,.138],
       [.484,.262,.145],[.603,.233,.118],[.664,.122,.086]],body,10);
     shape(0,0,0,[[.452,.26,.148],[.572,.264,.135],[.639,.197,.111],[.679,.111,.092]],yoke,10);
     shape(0,0,-.036,[[.585,.119,.087],[.68,.148,.136],[.77,.154,.131],[.808,.113,.101]],body,9);
     shape(0,0,-.027,[[.76,.119,.104],[.814,.106,.092]],ink,9);
     for(const s of [-1,1]){
       const bent=!hanger&&s<0,h=hanger?.012:bent?.067:-.018;
       const dx=s*(bent?.195:.286),dz=bent?.202:.089;
       shape(0,0,0,[[h+.027,.055,.054,dx,dz],[h+.127,.072,.078,s*(bent?.271:.317),bent?.155:.073],
         [.288,.084,.087,s*.337,bent?.087:.004],[.331,.079,.081,s*.324,bent?.063:-.012],
         [.491,.095,.092,s*.279,0],[.592,.073,.084,s*.229,0],[.625,.043,.069,s*.209,0]],body,8);
       shape(dx,h,dz,[[0,.054,.052],[.052,.061,.059,s*.012,-.006]],cuff,7);
       if(!hanger){
         shape(dx,h,dz,[[-.129,.021,.022,bent?.059:-.008,.018],[-.074,.032,.043,bent?.039:0,.02],[.021,.032,.031]],wax,6);
         rod(dx,h-.025,dz+.017,dx-s*.019,h-.083,dz+.054,.013,wax,5)
       }
       box(.134*s,.179,.108,.013,.191,.015,cuff,.24*s,0,-.402*s);
       box(.104*s,.265,.126,.013,.045,.017,chrome,.24*s);
       box(.066*s,.626,.113,.015,.143,.012,cord,0,0,.091*s)
     }
     box(0,.355,.142,.033,.675,.027,cuff);
     box(0,.37,.159,.005,.581,.005,chrome);
     box(.014,.624,.161,.015,.054,.016,bronze);
     box(.113,.519,.14,.093,.046,.014,plaster,.25);
     box(.113,.519,.148,.066,.022,.008,cuff,.25);
     if(hanger){
       rod(0,.70,-.025,0,.91,-.025,.012,chrome,5);
       box(-.027,.909,-.025,.074,.019,.019,chrome)
     }else{
       rod(0,.77,-.013,0,.908,-.013,.064,wax);
       shape(0,.841,.003,[[0,.041,.047,0,.036],[.083,.083,.099],[.173,.085,.10],[.232,.064,.069],[.251,.036,.041]],wax)
     }
   })
 }
 function expedition(x,W,j,burton){
   const base=.438;
   box(x,.211,-.801,W*.955,.397,1.071,burton?walnut:ink);
   box(x,.419,-.801,W*.984,.039,1.086,burton?cloth[8]:chrome);
   box(x,.365,-.26,W*.882,.016,.02,warm);
   if(burton&&(j===0||j===4)){
     panel(x,1.829,-1.647,W,2.974,mountain,ink);
     for(let i=-1;i<=1;i++){
       const u=x+i*W*.31,alpha=(i*.057-.061)*(j===0?1:-1);
       const id=i+j/2+1;
       rod(u,.44,-.827,u,1.418,-.827,.019,chrome,5);
       box(u,1.218,-.728,.087,.06,.219,bronze);
       board(u+.78*Math.sin(alpha),.739+.061*i,-.609,alpha,id,i===0);
       box(u,.524,-.391,.138,.107,.02,plaster,0,-.181);
       box(u,.472,-.39,.065,.062,.034,chrome);
       box(u,.534,-.373,.082,.017,.007,ink)
     }
     box(x,2.918,-1.161,W*.93,.034,.132,warm);
     for(const s of [-1,1])rod(x+s*.363*W,2.912,-1.16,x+s*.363*W,4.152,-1.16,.008,cord,4);
     return
   }
   const facing=j===0||j===3?1:-1;
   const u=x+facing*.304,position=burton?(j===1?-.362:.235):(j===0?.551:-.284);
   // Ribbed plaster panel and a stained timber bench, under a suspended light.
   if(!burton){
     const span=W*.82;
     box(x,1.89,-1.611,span,3.64,.063,cloth[1]);
     for(let i=0;i<18;i++)box(x+((i+.5)/18-.5)*span,1.873,-1.565,.059,3.61,.042,plaster);
     box(x,2.963,-1.017,span,.047,.132,wax);
     box(x,2.926,-1.019,span-.136,.032,.096,bulb);
     for(const s of [-1,1])rod(x+s*span*.409,2.97,-1.017,x+s*span*.409,4.161,-1.017,.006,chrome,4)
   }
   const shellTone=burton?(j===1?pine:marine):(j===0?marine:ochre);
   const pants=burton?cloth[1]:cloth[7];
   group(u,base,-.683,position,()=>{
     for(const s of [-1,1]){
       const d=s*.114,step=s*facing*.073;
       shape(d,0,0,[[.12,.076,.084,s*.049,step],[.344,.083,.091,s*.027,.024+step*.78],
         [.398,.081,.086,s*.026,.004+step*.77],[.683,.109,.108],[.857,.121,.118]],pants,7);
       shape(s*.159,0,.036+step,[[.001,.106,.182],[.006,.086,.152]],cloth[3],7);
       shape(s*.159,0,.047+step,[[.006,.067,.132],[.032,.066,.135],[.092,.063,.123],[.16,.056,.078,0,-.041]],cord,7);
       box(s*.156,.103,.128+step,.076,.019,.052,plaster,0,.39)
     }
     shell(0,.78,0,0,shellTone,burton?cloth[7]:shellTone,ink,false)
   });
   const q=x-facing*.457;
   if(burton){
     rod(q,base,-.901,q,1.764,-.901,.021,bronze,5);
     box(q,1.233,-.826,.086,.067,.179,bronze);
     board(q-.045*facing,.547,-.723,-.055*facing,j===1?2:1,true)
   }else{
     const h=j===0?1.478:1.258;
     rod(q-.375,h+.914,-.711,q+.375,h+.914,-.711,.016,chrome);
     for(const s of [-1,1])rod(q+s*.366,h+.914,-.711,q+s*.366,4.13,-.711,.007,chrome,4);
     shell(q,h,-.684,-position,j===0?cloth[2]:pine,j===0?ochre:cloth[0],ink,true);
     box(q,.708,-.709,.574,.54,.619,walnut);
     for(let i=0;i<3;i++)box(q,1.014+i*.053,-.678,.389,.057,.322,cloth[(j+i)%4],i*.086)
   }
 }
 function figure(x,y,z,angle,m,dress,r){
   group(x,y,z,angle,()=>{
     const legs=dress?wax:cloth[Math.floor(r()*6)];
     const len=dress?.45:.88,lean=Math.sin(x*17+angle)*.041;
     for(const s of [-1,1]){
       shape(s*.102,0,0,[[.06,.047,.053,lean,s*lean*1.6],[.36,.063,.075,lean*.65,s*lean+.022],[.89,.094,.109]],legs,7);
       shape(s*.102+lean,0,.037+s*lean*1.6,[[.004,.055,.12],[.063,.056,.11],[.093,.042,.054,0,-.043]],ink,7);
       const elbow=.257+lean*s*.51,wrist=.219-lean*s,bend=.105+lean*s*2.24;
       rod(s*.201,1.421,0,s*elbow,1.117,.028,.072,m);
       rod(s*elbow,1.117,.028,s*wrist,.873,bend,.053,m);
       shape(s*wrist,.775,bend+.005,[[0,.022,.026],[.071,.032,.043],[.136,.024,.026]],wax,6)
     }
     shape(0,0,0,[[len,dress?.292:.212,dress?.199:.13],[.959,.198,.14],[1.106,.154,.105],[1.347,.202,.132],[1.43,.227,.096],[1.477,.112,.076]],m);
     if(dress)shape(0,0,0,[[1.095,.162,.11],[1.125,.164,.112]],bronze);
     else{
       for(const s of [-1,1])rod(s*.116,1.449,.073,s*.019,1.243,.133,.03,m,4);
       for(let i=0;i<3;i++)box(.017,1.22-i*.089,.135,.014,.014,.008,bronze)
     }
     rod(0,1.42,0,0,1.58,0,.063,wax);
     shape(0,1.525,.013,[[0,.035,.047,0,.04],[.088,.083,.102],[.162,.089,.101],[.223,.066,.081],[.25,.025,.031]],wax)
   })
 }
 const prints=[0,1,2,3].map(i=>surface('print'+i)),mountain=surface('mountain');
 function panel(x,y,z,w,h,image,frame){
   box(x,y,z,w,h,.06,frame);
   plane(x,y,z+.033,w-.045,h-.045,image)
 }
 function watch(x,y,z,n){
   const band=n%2?bronze:cloth[0],dial=n%3?ink:plaster;
   box(x,y+.072,z,.12,.144,.116,walnut);
   box(x,y+.072,z+.062,.026,.144,.013,band);
   rod(x,y+.072,z+.062,x,y+.072,z+.084,.031,bronze,12);
   rod(x,y+.072,z+.084,x,y+.072,z+.087,.025,dial,12);
   box(x-.008,y+.077,z+.09,.022,.003,.002,bronze,0,0,-.55);
   box(x+.007,y+.082,z+.09,.021,.003,.002,bronze,0,0,.96)
 }
 function chair(x,y,z,a,fabric){
   group(x,y,z,a,()=>{
     shape(0,0,0,[[0,.345],[.138,.32]],walnut,12);
     shape(0,.138,0,[[.01,.317],[.068,.372],[.219,.375],[.277,.33]],fabric,12);
     shape(0,.27,-.258,[[0,.235,.09],[.22,.319,.12],[.467,.327,.132],[.545,.266,.083]],fabric,10)
   })
 }
 // Rounded rectangular sections, slightly pinched at the piping, keep the
 // cushions soft without subdividing the flat centre of every pillow.
 function pad(x,y,z,w,h,d,m,yaw=0,lean=0){
   const g=new T.BufferGeometry(),xyz=[],index=[];
   const n=16,cusp=t=>Math.sign(t)*Math.pow(Math.abs(t),.416);
   const ribs=[[-.5,.78],[-.424,.947],[-.24,1],[.235,1],[.414,.934],[.504,.72]];
   ribs.forEach(([v,r],j)=>{
     for(let i=0;i<n;i++){
       const t=(i+.5)*tau/n;
       xyz.push(cusp(Math.sin(t))*.5*w*r,v*h,cusp(Math.cos(t))*.5*d*r);
       if(j){
         const a=j*n+i,b=j*n+(i+1)%n;
         index.push(a-n,b-n,a,b-n,b,a)
       }
     }
   });
   const top=(ribs.length-1)*n;
   for(let i=1;i<n-1;i++)index.push(0,i+1,i,top,top+i,top+i+1);
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setIndex(index);g.computeVertexNormals();g.rotateX(lean);g.rotateY(yaw);g.translate(x,y,z);
   k.add(g,m)
 }
 function showroom(x,W,j,rng){
   box(x,.219,-.96,W,.397,1.344,cloth[8]);
   box(x,.412,-.96,W,.036,1.363,plaster);
   const y=.434;
   if(j===3){
     const u=x-W*.122;
     chair(u,y,-.857,.49,pine);
     box(x,1.73,-1.566,W*.89,2.962,.081,walnut);
     for(let t=0;t<4;t++)for(let i=-2;i<=2;i++){
       const X=x+i*.288,Y=1.36+.417*t;
       box(X,Y,-1.458,.259,.396,.11,cloth[(i+2+3*t)%9],0,.196);
       box(X,Y+.176,-1.386,.242,.046,.025,wax);
       box(X-.051,Y+.181,-1.369,.092,.013,.009,ink)
     }
     const q=x+W*.307;
     shape(q,y,-.697,[[0,.229],[.048,.193],[.473,.101],[.521,.248],[.574,.249]],walnut,12);
     vase(q,y+.574,-.697,plaster,rng);
     return
   }
   const w=Math.min(W-.128,1.79),fabric=j===0?pine:cloth[8];
   const z=-.932;
   for(const s of [-1,1]){
     for(const t of [-1,1])rod(x+s*w*.372,y,z+.332*t,x+s*w*.372,y+.223,z+.332*t,.034,walnut,5);
     pad(x+s*(w*.5-.076),y+.399,z,.189,.509,.925,fabric);
     pad(x+s*(w-.302)*.25,y+.349,z+.064,(w-.328)*.499,.216,.791,fabric);
     pad(x+s*(w-.265)*.25,y+.656,z-.279,(w-.261)*.502,.483,.247,fabric,.052*s,-.187);
     pad(x+s*(w*.5-.348),y+.624,z-.034,.414,.413,.18,s===-1?cloth[2]:j===0?ochre:cloth[5],-.372*s,-.223)
   }
   pad(x,y+.203,z,w-.095,.147,.941,fabric);
   panel(x,2.144,-1.791,W*.814,1.33,prints[j===0?1:3],walnut);
   for(const s of [-1,1])rod(x+s*.533,2.803,-1.795,x+s*.533,4.151,-1.795,.006,chrome,4);
   if(j===0){
     const q=x-.48;
     box(q,1.293,-.373,.195,.282,.026,plaster);
     box(q,1.31,-.352,.118,.029,.014,ink);
     rod(q,.424,-.378,q,1.206,-.378,.009,bronze)
   }
 }
 // A folded lanceolate leaf, sharing one template across all stems. A
 // shallow central ridge catches the display lights on alternate faces.
 const leaf=new T.BufferGeometry(),verts=[0,0,0,0,1,.28],tri=[];
 for(let i=0;i<8;i++){
   const phi=i*Math.PI/4,u=2+i,v=2+(i+1)%8;
   verts.push(Math.sin(phi),.414+.06*Math.sin(phi),.147*Math.cos(phi));
   tri.push(0,v,u,1,u,v)
 }
 leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaf.setIndex(tri);leaf.computeVertexNormals();
 const leafPose=new T.Matrix4(),axis=new T.Vector3(0,1,0),direction=new T.Vector3(),orient=new T.Quaternion();
 function vase(x,y,z,m,r){
   shape(x,y,z,[[0,.106],[.07,.146],[.226,.132],[.277,.059],[.373,.054],[.379,.064]],m);
   const greens=[shade(0x646d4d),shade(0x474e2d)];
   for(let i=0;i<4;i++){
     const s=i%2?1:-1,h=.72+r()*.33,d=s*(r()*.27+.1);
     rod(x,y+.35,z,x+d,y+h,z,.004,walnut,4);
     for(let j=2;j<6;j++){
       const xx=x+d*j/5,yy=y+.35+(h-.35)*j/5;
       const t=r(),turn=i*1.937+j*2.523;
       direction.set(Math.cos(turn),.437+t*1.14,Math.sin(turn)).normalize();
       orient.setFromUnitVectors(axis,direction);
       leafPose.makeRotationFromQuaternion(orient);
       leafPose.scale(direction.set(.023+t*.02,.114+t*.08,.052));
       k.add(leaf,greens[(i+j)%2],leafPose.setPosition(xx,yy,z))
     }
   }
 }
 function pendant(x,y,z,r,m){
   rod(x,y,z,x,4.144,z,.007,cord,4);
   shape(x,y,z,[[0,r],[.04,r],[.07+r*.35,.034],[.13+r*.35,.034]],m,10);
   rod(x,y-.018,z,x,y,z,r*.74,warm,12)
 }
 let menu;
 function coffee(x,W,style){
   if(style%3===0&&W>1.31){
     if(!menu)menu=print(384,512,(c,w,h)=>{
       c.fillStyle='#292c28';c.fillRect(0,0,w,h);c.fillStyle='#f0debc';
       c.font='italic 41px Georgia';c.textAlign='center';c.fillText('Caffè',192,77);
       c.fillRect(36,107,312,2);c.fillRect(36,429,312,2);c.font='22px Georgia';
       ['Espresso','Macchiato','Americano','Cappuccino','Cortado','Latte','Cioccolata'].forEach((item,i)=>{
         c.textAlign='left';c.fillText(item,56,155+i*39);
         c.textAlign='right';c.fillText(['3','4','4','5','5','6','7'][i],326,155+i*39)
       });
       c.textAlign='center';c.font='16px Georgia';c.fillText('G R E E N E   S T R E E T',192,470)
     });
     panel(x,2.113,-1.84,1.15,1.522,menu,walnut);
     box(x,.52,-1.134,W,.96,.64,walnut);
     box(x,1.022,-1.134,W+.023,.044,.716,plaster);
     for(let i=-1;i<2;i++){
       const a=x+.379*i;
       rod(a,1.04,-1.16,a,1.21,-1.16,.093,ink);
       rod(a,1.21,-1.16,a,1.239,-1.16,.097,bronze);
       box(a,1.142,-1.059,.115,.078,.022,plaster)
     }
   }else{
     rod(x,.032,-1,x,.106,-1,.228,ink);
     rod(x,.106,-1,x,.783,-1,.053,bronze);
     rod(x,.778,-1,x,.845,-1,.374,plaster,16);
     for(let s of [-1,1]){
       rod(x+.182*s,.846,-1,x+.182*s,.862,-1,.082,plaster);
       rod(x+.182*s,.862,-1,x+.182*s,.932,-1,.048,wax);
       if(W>1.72)chair(x+s*.576,.031,-1.143,-s*1.12,cloth[4])
     }
   }
 }
 function fit(b,dx=0){
   let spec=k.shopWindows?.get(b.num);
   if(!spec?.bays?.length)return;
   if(dx){
     const bays=[];
     for(const v of spec.bays){
       const lo=Math.max(-b.w/2+.12,v.x+dx-v.w/2),hi=Math.min(b.w/2-.12,v.x+dx+v.w/2);
       if(hi>lo+.18)bays.push({...v,x:(lo+hi)/2,w:hi-lo});
     }
     spec={...spec,bays};
     if(!spec.bays.length)return
   }
   if(b.num===66&&Math.abs(b.z+64.05)<.5){
     westLight(b,spec);
     return
   }
   const rng=k.rng(b.num*891),pick=arr=>arr[Math.floor(arr.length*rng())];
   const w=b.w-.275;
   const lampCount=Math.max(1,Math.round(w/5.91));
   for(let i=0;i<lampCount;i++){
     const u=w*((i+.5)/lampCount-.5),tone=spec.type==='sport'?0xffeac1:0xffd49c;
     k.night?.light(u,2.69,-1.492,tone,1.27,'store');
     if(b.zone!=='core')k.night?.light(u,2.48,.608,tone,1.05,'store')
   }
   const dark=b.num%4===1||spec.type==='watches'||b.num===72;
   const frame=dark?walnut:plaster,metal=dark?bronze:chrome;
   const bays=spec.bays,slab=spec.glassBottom||.25,ty=spec.type;
   const divisions=[];
   for(let i=1;i<bays.length;i++){
     if(bays[i].brand!==bays[i-1].brand||bays[i].type!==bays[i-1].type){
       const x=(bays[i].x+bays[i-1].x)*.5;
       box(x,2.081,-2.081,.126,4.123,3.739,frame);
       divisions.push(x)
     }
   }
   const layers=Math.max(2,Math.round(w/4)),pitch=w/layers;
   for(let i=0;i<layers;i++){
     const x=pitch*(i+.5)-w/2;
     const store=bays.reduce((q,v)=>Math.abs(v.x-x)<Math.abs(q.x-x)?v:q).type||ty;
     const neutral=['art','home','salon','cafe'].includes(store);
     const family=neutral?'wall':(store==='fashion'||store==='sport')?'rack':'bags';
     const face=b.num===70&&i===0?'bags':i%3===1&&layers>2?'wall':family;
     plane(x,2.082,-3.93,pitch+.002,4.126,fittedWall(face,dark));
     plane(x,.028,-2,pitch+.002,3.935,floor,0,-Math.PI/2);
     box(x-pitch/2+.043,2.072,-3.79,.088,4.123,.26,frame);
     box(x,3.144,-3.75,pitch,.083,.29,frame);
     box(x,3.093,-3.653,pitch-.19,.012,.056,warm);
     const clear=!divisions.some(d=>Math.abs(d-x)<1.12);
     if(face==='wall'&&clear){
       panel(x,1.962,-3.68,Math.min(pitch-.34,1.65),1.94,store==='sport'&&i%2===0?mountain:prints[(b.num+i+2)%4],metal);
       box(x,.437,-3.54,pitch*.74,.8,.67,frame)
     }
     if(i%2===0&&clear){
       const len=Math.min(1.91,pitch*.8);
       box(x,.496,-2.586,len,.91,.66,frame);
       box(x,.962,-2.586,len+.044,.045,.7,metal);
       if(neutral)vase(x,.989,-2.586,ink,rng);
       else for(let j=0;j<3;j++)box(x-.38,.989+.039*j,-2.55,.393,.038,.308,pick(cloth),rng()*.12)
     }
     box(x,3.934,-2.032,pitch,.056,.051,cord);
     for(let s of [-1,1]){
       const X=x+s*pitch*.285;
       rod(X,3.77,-2.032,X,3.919,-2.032,.073,cord,6);
       rod(X,3.761,-2.032,X,3.77,-2.032,.059,bulb,6);
     }
   }
   const ceiling=dark?ink:shade(0xbcb4a5,.17);
   box(0,4.332,-2.026,w,.376,3.89,ceiling);
   for(const s of [-1,1]){
     plane(s*(w/2-.005),2.08,-2.016,3.924,4.132,fittedWall('wall',dark),-s*Math.PI/2);
     box(s*(w/2-.06),2.076,-.566,.119,4.152,.134,frame)
   }
   for(let j=0;j<bays.length;j++){
     let {x,w:span,door,type=ty,brand=''}=bays[j];
     if(door||span<.79)continue;
     const W=Math.min(span-.16,3.36),P=slab+.055;
     const style=(b.num+j)%5;
     const ledge=dark?walnut:style<3?plaster:ink;
     if(brand==='BURTON'||brand==='STONE ISLAND'){
       expedition(x,W,j,brand==='BURTON');continue
     }
     if(brand!=='Artemide'&&(style===1||['home','salon','cafe','watches'].includes(type)))pendant(x,2.78+rng()*.47,-1.08,.124+rng()*.152,style<2?metal:cord);
     if(brand==='INTERIOR DEFINE'){
       showroom(x,W,j,rng)
     }else if(brand==='Artemide'){
       const opal=shade(0xffdec0,1.7);
       box(x,1.778,-1.91,W+.079,3.491,.09,cloth[0]);
       box(x,.193,-1.128,W,.367,1.027,ink);
       if(j===3){
         for(let n=0;n<7;n++){
           const u=x+.77*Math.sin(n*2.29),z=-1.107+.381*Math.cos(n*2.29);
           const y=1.227+n*.27;
           rod(u,y,z,u,4.147,z,.007,cord,4);
           rod(u,y+.103,z,u,y+.223,z,.03,bronze,6);
           k.sphere(u,y,z,.183,.157,.183,opal)
         }
       }else{
         for(let q=-1;q<=1;q++){
           const u=x+.674*q,y=2.011-Math.abs(q)*.622,z=-1.074;
           rod(u,.378,z,u,.413,z,.206,chrome,14);
           rod(u,.412,z,u,y,z,.021,chrome);
           rod(u,y,z,u+.112,y+.183,z,.022,chrome);
           shape(u+.112,y+.094,z,[[0,.26],[.054,.258],[.114,.223],[.196,.078],[.205,.033]],q===1?cloth[5]:wax,14);
           rod(u+.112,y+.077,z,u+.112,y+.109,z,.214,opal,14)
         }
       }
     }else if(brand==='Bang & Olufsen'){
       box(x,.182,-1.118,W,.339,.953,ledge);
       const steel=shade(0x969492,.18,.29,.6);
       for(const s of [-1,1]){
         const u=x+s*.527,H=s===1?1.894:1.217;
         rod(u,.356,-1.07,u,.413,-1.07,.286,steel,16);
         shape(u,.409,-1.07,[[0,.121],[.123,.132],[H*.81,.236],[H*.867,.233]],j%2?walnut:ink,12);
         shape(u,.409+H*.862,-1.07,[[0,.221],[.042,.104],[.116,.045],[.149,.173],[.19,.169]],steel,14)
       }
     }else if(brand==='SAVOIR'){
       const width=Math.min(1.897,W-.073);
       box(x,.624,-1.879,width+.063,1.203,.159,cloth[8]);
       box(x,.345,-1.181,width,.33,1.297,walnut);
       box(x,.617,-1.181,width+.022,.231,1.297,wax);
       box(x,.763,-.876,width+.041,.104,.739,cloth[j%2?1:3]);
       for(let s of [-1,1])k.sphere(x+s*width*.229,.812,-1.569,width*.217,.128,.217,plaster)
     }else if(brand==='TIFFANY & CO.'){
       const teal=shade(0x73c5be,.51),deep=shade(0x285751,.34);
       const S=Math.min(2.15,W);
       box(x,1.636,-1.723,S+.206,3.222,.14,deep);
       box(x,1.745,-1.624,S-.016,2.761,.073,teal);
       const hoop=new T.TorusGeometry(.556,.014,5,40);
       hoop.translate(x,1.847,-1.426);k.add(hoop,bronze);
       for(let s of [-1,1]){
         box(x+s*(S/2-.062),1.643,-1.394,.02,2.972,.02,bronze);
         box(x+s*(S/2-.092),1.643,-1.387,.016,2.946,.019,warm)
       }
       box(x,.598,-.995,S*.94,1.184,.674,deep);
       box(x,1.184,-.994,S,.066,.735,plaster);
       box(x,1.143,-.653,S*.96,.022,.029,bronze);
       for(let s=-1;s<=1;s++){
         const u=x+s*.412,Y=1.286+(s===0?.194:0);
         box(u,(1.212+Y)*.5,-.974,.317,Y-1.212,.325,teal);
         box(u,Y,-.974,.324,.034,.334,wax);
         if(s===0){
           shape(u,Y,-.978,[[.024,.141,.101],[.079,.072,.076],[.274,.163,.124],[.325,.182,.117],[.36,.082,.073],[.438,.069,.068]],deep,12);
           for(const t of [-1,1])rod(u,Y+.195,-.856,u+t*.099,Y+.341,-.855,.005,bronze,5);
           k.sphere(u,Y+.191,-.85,.024,.033,.016,wax)
         }else watch(u,Y+.02,-.948,j+s)
       }
     }else if(brand==='BALENCIAGA'){
       const aluminum=shade(0x9c9fa0,.23,.37,.41);
       box(x,2.107,-1.928,W+.115,4.168,.136,ink);
       for(let i=0;i<25;i++){
         box(x+W*(i/24-.50),2.106,-1.839,.079,4.131,.046,aluminum,(i%2?.44:-.44))
       }
       for(let y of [.273,3.702]){
         box(x,y,-1.298,W,.087,.316,aluminum);
         box(x,y-.013,-1.135,W*.943,.036,.016,bulb)
       }
       box(x,.206,-1.033,W*.85,.368,.887,aluminum);
       for(let t of [-1,1]){
         figure(x+t*.446,.39,-1.059,t*.422,t<0?cloth[0]:cloth[2],j===3&&t>0,rng)
       }
     }else if(type==='cafe'||type==='café'){
       coffee(x,W,style)
     }else if(type==='art'){
       if(style%2===0){
         box(x,.479,-1.17,.657,.899,.654,plaster);
         const g=new T.TorusGeometry(.491,.117,7,18);
         g.scale(.79,1.25,1);g.rotateY(.37);g.rotateZ(-.218);g.translate(x,1.636,-1.17);
         k.add(g,style===2?bronze:ink);
         box(x+.221,.828,-.836,.121,.074,.017,walnut)
       }else{
         const h=style===1?2.32:2.03,w=Math.min(W-.12,h*.74);
         panel(x,1.757,-1.386,w,h,prints[(b.num+j)%4],ink);
         for(let s of [-1,1])rod(x+s*w*.376,1.757+h*.5,-1.389,x+s*w*.376,4.15,-1.389,.006,chrome,4)
       }
     }else if(type==='home'||type==='salon'){
       const salon=type==='salon';
       if(salon){
         box(x,1.757,-1.96,Math.min(W,.95),1.767,.096,bronze);
         box(x,1.757,-1.905,Math.min(W-.1,.866),1.671,.025,chrome);
         box(x,.951,-1.772,Math.min(W,1.352),.096,.456,walnut);
         for(let i=0;i<3;i++)rod(x-.2+i*.086,1,-1.73,x-.2+i*.086,1.13+.034*i,-1.73,.031,i===2?ink:bronze);
         chair(x,.031,-1.061,Math.PI+.48,ink)
       }else{
         box(x,P*.5,-1.139,W,P,1.284,ledge);
         chair(x-W*.176,P,-1.175,.493,pick(cloth));
         if(W>1.52){
           shape(x+W*.253,P,-1,[[0,.246],[.416,.243],[.433,.284],[.502,.284]],walnut);
           vase(x+W*.253,P+.502,-1,plaster,rng)
         }
       }
     }else if(type==='watches'||type==='shoes'||(type==='fashion'&&(style===1||style===3))){
       const jewel=type==='watches',sport=type==='shoes',goods=jewel?watch:sport?shoe:purse;
       const Y=jewel?1.187:.837+.25*rng();
       const L=Math.min(2.63,W*.92);
       box(x,.43,-1.048,L*.88,.81,.49,ledge);
       box(x,.81+(Y-.81)/2,-1.048,L*.88,Y-.81,.49,ledge);
       box(x,Y,-1.048,L,.051,.571,metal);
       box(x,Y-.055,-.81,L*.92,.023,.034,warm);
       const count=Math.max(1,Math.floor(L/(jewel?.4:.53)));
       for(let i=0;i<count;i++){
         const X=x+((i+.5)/count-.5)*L,H=.053+.14*((i+style)%3);
         box(X,Y+.026+H/2,-1.053,.326,H,.326,jewel?ink:frame);
         goods(X,Y+.026+H,-1.053,jewel?i:pick(cloth));
         box(X,Y+.046,-.848,.096,.04,.016,plaster,0,-.32)
       }
       if(sport){
         for(let s of [-1,1])rod(x+s*L*.46,Y,-1.227,x+s*L*.46,Y+1.9,-1.227,.012,metal,5);
         for(let i=0;i<2;i++){
           const yy=Y+.838+i*.552;
           box(x,yy,-1.143,L*.973,.037,.316,frame);
           for(let n=0;n<count;n++)shoe(x+((n+.5)/count-.5)*L,yy+.02,-1.14,pick(cloth))
         }
       }
     }else{
       const sport=type==='sport';
       const two=W>1.91&&style!==1&&style!==4;
       box(x,P*.5,-1.095,W*.93,P,1.025,ledge);
       box(x,P-.064,-.579,W*.833,.024,.016,warm);
       if(sport&&W>1&&j%3!==1)panel(x,1.6,-1.845,W*.923,2.932,(b.num===72&&j===7)||j%3===2?mountain:prints[(b.num+j)%prints.length],ink);
       if(two){
         figure(x-.383,P,-.966,-.296,pick(cloth),!sport&&style!==2,rng);
         figure(x+.373,P,-1.223,.342,sport?cloth[4]:pick(cloth),false,rng)
       }else{
         figure(x,P,-1.089,.577-rng()*1.149,pick(cloth),!sport&&style>1,rng);
         if(W>1.59){
           box(x+.508,P+.277,-.951,.375,.554,.374,frame);
           (sport?shoe:purse)(x+.508,P+.554,-.951,pick(cloth))
         }
       }
     }
   }
 }
 // Sill 66, an invented exhibition space in the measured Greene St envelope.
 // The artwork, signs, light pools and contact shadows are original drawings.
 function westLight(b,spec){
   const door=spec.bays.find(v=>v.door);
   const w=b.w-.36,a=w/2,d=13.5,H=4.18,yaw=b.ry??-b.side*Math.PI/2;
   const rooms=k.rooms??(k.rooms=[]);
   if(rooms.some(q=>q.b===b))return;
   rooms.push({b,x:door.x,w:door.openWidth||1.72,d:13.6});
   for(const z of [-1.993,-6.007,-10.93])k.night?.light(0,2.84,z,0xffe4b4,1.14,'store');
   const r=k.rng(660073),ivory=shade(0xe0d5c0,.41),inset=shade(0x463a32),pale=shade(0xb8aa93,.27);
   const spot=shade(0xffd690,12),oak=shade(0x926240,.33),smoke=shade(0x39332d,.08,.44,.23);
   const pi=Math.PI;
   function obstacle(x,z,rad){
     k.block(b.x+x*Math.cos(yaw)+z*Math.sin(yaw),b.z-x*Math.sin(yaw)+z*Math.cos(yaw),rad)
   }
   function blockRow(x,z,W,D){
     const radius=Math.min(W,D)*.5,span=Math.max(W,D)-radius*2,n=Math.max(1,Math.ceil(span/Math.max(.18,radius)));
     for(let i=0;i<=n;i++){
       const p=span*(i/n-.5);
       obstacle(x+(W>D?p:0),z+(W>D?0:p),radius)
     }
   }
   const wall=surface('wall'),ceiling=surface('ceiling'),parquet=surface('parquet');
   // A broad reflection in the wax finish. Project the eye ray onto the end
   // walls in gallery space. Sample the existing panorama at a rough mip and
   // use analytic soft window shapes. No reflected scene pass or extra mesh.
   if(!k.eco){
     const print=surface('art9').map;
     parquet.onBeforeCompile=shader=>{
       shader.uniforms.endPrint={value:print};
       shader.uniforms.gallery={value:new T.Vector4(w,d,Math.cos(yaw),Math.sin(yaw))};
       shader.vertexShader='varying vec3 waxEye;\n'+shader.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         waxEye=mvPosition.xyz*mat3(viewMatrix);
       `);
       shader.fragmentShader='varying vec3 waxEye; uniform sampler2D endPrint; uniform vec4 gallery;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 positionXZ=vec2(vMapUv.x-.5,-vMapUv.y)*gallery.xy;
         vec3 ray=normalize(waxEye);
         vec2 slope=vec2(dot(ray.xz,vec2(gallery.z,-gallery.w)),dot(ray.xz,gallery.wz));
         float target=slope.y>0.?0.:-gallery.y;
         float distanceToEnd=abs(target-positionXZ.y)/max(.0001,abs(slope.y));
         vec2 hit=vec2(positionXZ.x,.012)+vec2(slope.x,-ray.y)*distanceToEnd;
         // The partition masks the opposite room except through its portal.
         float passage=1.;
         if((target+7.67)*(positionXZ.y+7.67)<0.){
           float atDoor=abs(7.67+positionXZ.y)/max(.0001,abs(slope.y));
           passage=(1.-smoothstep(.88,1.64,abs(positionXZ.x+slope.x*atDoor)))*
                   (1.-smoothstep(2.8,3.6,-ray.y*atDoor));
         }
         float fresnel=.045+.19*pow(clamp(1.+ray.y,0.,1.),4.);
         float finish=smoothstep(.012,.14,diffuseColor.r);
         if(abs(hit.x)<gallery.x*.5+.5 && hit.y<4.45){
           vec3 tint;
           float reflectivity;
           if(slope.y>0.){
             float x=abs(hit.x);
             float frame=.44+.56*smoothstep(0.,.34,abs(x-.99));
             reflectivity=frame*(1.-smoothstep(2.87,3.92,hit.y))*(1.-smoothstep(gallery.x*.5-.55,gallery.x*.5+.34,x));
             tint=vec3(.82,.92,1.12);
           }else{
             vec2 paper=(hit-vec2(0.,1.744))/vec2(4.16,1.96);
             tint=texture2D(endPrint,clamp(.5+paper,.01,.99),4.8).rgb*1.32;
             reflectivity=1.-smoothstep(.35,.69,max(abs(paper.x),abs(paper.y)));
           }
           diffuseColor.rgb=mix(diffuseColor.rgb,tint,finish*passage*fresnel*reflectivity);
         }
         // Broad, broken streaks from the two track rails, softened by wear.
         vec2 rail=positionXZ+slope*(3.55/max(.03,-ray.y));
         float dRail=abs(abs(rail.x)-1.77);
         float bulb=min(min(abs(rail.y+1.91),abs(rail.y+5.75)),min(abs(rail.y+9.13),abs(rail.y+12.04)));
         float lobe=exp(-6.*dRail*dRail-2.2*bulb*bulb);
         diffuseColor.rgb+=vec3(1.,.78,.54)*lobe*finish*.067;
       `)
     }
   }
   plane(0,.012,-d/2,w+.012,d+.02,parquet,0,-pi/2);
   plane(0,H,-d/2,w+.01,d+.01,ceiling,0,pi/2);
   // The solid wall behind each lit plaster surface also closes exterior gaps.
   box(0,H+.131,-d/2,w+.18,.253,d,ivory);
   box(0,H*.5,-d-.05,w+.256,H,.096,ivory);
   for(const s of [-1,1]){
     box(s*(a+.071),H/2,-d/2,.138,H,d,ivory);
     box(s*(a-.013),.086,-d/2,.026,.151,d,pale);
     box(s*(a-.021),.16,-d/2,.028,.012,d,inset);
     for(const [z,p] of [[-1.91,3.82],[-5.75,3.86],[-9.1275,2.915],[-12.0425,2.915]]){
       plane(s*a,H/2,z,p,H,wall,-s*pi/2)
     }
     // Track, bridle, louvres and directional lamps.
     box(1.77*s,3.713,-6.79,.051,.054,12.84,smoke);
     for(let j=0;j<6;j++)rod(1.77*s,3.714,-1.125-j*2.25,1.77*s,H,-1.125-j*2.25,.011,smoke,5)
   }
   for(let j=0;j<=6;j++){
     const z=-.12-j*(d-.24)/6;
     box(0,4.037,z,w,.273,.149,pale);
     box(0,3.906,z,w,.041,.184,ivory);
     if(j<6)for(const x of [-2.533,2.533]){
       const Z=z-1.105;
       box(x,4.155,Z,.365,.043,.85,smoke);
       for(let n=-3;n<=3;n++)box(x+.045*n,4.121,Z,.018,.052,.846,pale)
     }
   }
   for(let i=0;i<2;i++){
     const x=.66+i*.074;
     rod(x,3.85,-.131,x,3.85,-13.46,.016,pale);
     for(let j=1;j<=6;j++){
       box(x,3.871,-j*2.199,.048,.071,.064,pale)
     }
   }
   function lamp(x,z,X,Y,Z){
     const v=new T.Vector3(X-x,Y-3.552,Z-z).normalize();
     const cap=(l,m,R,M)=>rod(x+l*v.x,3.552+l*v.y,z+l*v.z,x+m*v.x,3.552+m*v.y,z+m*v.z,R,M,12);
     box(x,3.668,z,.096,.062,.144,cord);
     rod(x,3.664,z,x,3.552,z,.02,cord);
     cap(-.076,.112,.069,smoke);cap(.111,.14,.072,cord);cap(.14,.147,.056,spot)
   }
   for(let s of [-1,1]){
     for(let z of [-1.91,-5.75,-9.1275,-12.0425])lamp(1.77*s,z,a*s,1.69,z);
     lamp(1.77*s,-6.75,2.17*s,1.71,-7.55);
     lamp(1.77*s,-11.75,1.21*s,1.6,-13.48);
     lamp(1.77*s,-3.75,s*1.27,1.42,-4.64)
   }
   // Portal on axis, full-size clear passage 2.48 m wide.
   const wing=a-1.24;
   for(const s of [-1,1]){
     const x=(a+1.24)*s/2;
     box(x,H/2,-7.67,wing,H,.232,ivory);
     for(const j of [-1,1])plane(x,H/2,-7.67+.119*j,wing,H,wall,j>0?0:pi);
     box(x,.095,-7.67,wing,.163,.251,pale);
     blockRow(x,-7.67,wing,.232)
   }
   box(0,3.693,-7.67,2.48,.975,.232,ivory);
   // Downstream of the opaque front frame the windows need an interior pane.
   const pane=shade(0x78949f,.004,.23,.08);
   pane.transparent=true;pane.opacity=.085;pane.depthWrite=false;
   for(const bay of spec.bays){
     plane(bay.x,3.61,-.055,bay.w-.042,.769,pane,pi);
     if(!bay.door)plane(bay.x,1.801,-.049,bay.w-.046,2.786,pane,pi);
     else plane(bay.x,2.90,-.319,bay.w-.04,.44,pane,pi)
   }
   for(const s of [-1,1])blockRow(s*.911,-.814,.088,.88);
   const labels=['Second Shift','Upper Bay','Daymark','Canal','Vermilion','Washington','Low Water','Slip','Blue Hour','Greene at Dusk'];
   const silkscreen=id=>surface('art'+id);
   const captions=print(512,640,(c,u,v)=>{
     c.fillStyle='#e6e1d6';c.fillRect(0,0,u,v);c.fillStyle='#2f2d2b';
     for(let j=0;j<10;j++){
       let X=256*(j%2)+15,Y=Math.floor(j/2)*128;
       c.font='bold 20px Georgia';c.fillText(labels[j],X,Y+34);
       c.font='15px Arial';c.fillText('Screenprint on cotton rag',X,Y+63);
       c.fillText('West Light   /   '+String(j+1).padStart(2,'0'),X,Y+99)
     }
   });
   function label(x,y,z,id){
     const g=new T.PlaneGeometry(.229,.115),uv=g.attributes.uv;
     for(let n=0;n<4;n++)uv.setXY(n,(id%2+.02+.96*uv.getX(n))*.5,1-(Math.floor(id/2)+.98-.96*uv.getY(n))*.2);
     box(x,y,z,.232,.118,.008,pale);
     k.add(g,captions,new T.Matrix4().makeTranslation(x,y,z+.005))
   }
   function framed(x,y,z,yaw,ww,hh,id,art){
     group(x,y,z,yaw,()=>{
       const m=id%3===1?oak:smoke;
       box(0,0,.046,ww,hh,.082,m);
       box(0,0,.082,ww-.045,hh-.045,.012,wax);
       plane(0,0,.09,ww-.172,hh-.183,art||silkscreen(id));
       for(let s of [-1,1]){
         box(s*(ww*.5-.014),0,.094,.028,hh,.032,m);
         box(0,s*(hh*.5-.014),.094,ww-.044,.027,.032,m)
       }
       label(ww*.5+.197,1.244-y,.009,id)
     })
   }
   for(let i=0;i<4;i++){
     const z=[-1.914,-5.753,-9.127,-12.04][i];
     for(let s of [-1,1]){
       const id=2*i+(s>0?1:0);
       framed(a*s,1.702,z,-s*pi/2,[1.186,1.634,1.356,1.102][i],[1.468,1.721,1.733,1.364][i],id)
     }
   }
   const exhibition=print(384,512,(c,u,v)=>{
     c.fillStyle='#ebdfc9';c.fillRect(0,0,u,v);
     c.fillStyle='#1b2229';c.font='bold 16px Arial';c.fillText('S I L L    6 6',34,57);
     c.fillRect(34,79,313,1.35);
     c.font='italic 100px Georgia';c.fillText('West',31,183);c.fillText('Light',28,276);
     c.fillStyle='#bf522d';c.beginPath();c.arc(272,241,43,0,tau);c.fill();
     c.fillStyle='#1b2229';c.font='18px Arial';c.fillText('Prints and sculpture',34,355);
     c.font='16px Georgia';c.fillText('The city at the edge of the river.',34,391);
     c.fillRect(34,429,313,1.2);c.font='bold 14px Arial';c.fillText('66 GREENE STREET    /    SOHO',34,468)
   },1.02);
   panel(-2.151,1.733,-7.507,1.186,1.596,exhibition,oak);
   for(let s of [-1,1]){
     group(s*2.158,1.715,-7.795,pi,()=>panel(0,0,.032,.834,1.15,prints[s>0?2:1],walnut))
   }
   framed(2.115,1.73,-7.551,0,1.025,1.263,8);
   plane(0,H/2,-d,w,H,wall);
   box(0,.073,-d+.027,w,.14,.036,pale);
   framed(0,1.744,-d,0,4.332,2.143,9,silkscreen(9));
   panel(2.127,1.951,-.652,.82,1.107,exhibition,oak);
   for(let s of [-1,1]){
     rod(2.127+s*.338,2.505,-.652,2.127+s*.338,H,-.652,.0035,chrome,4)
   }
   // A reflected studio light rig on the hammered brass and glazed metal.
   // Matcaps keep the specular strip following the eye without dynamic lights.
   const polished=(color)=>{
     const env=surface('env');
     const m=new T.MeshMatcapMaterial({matcap:env,color,side:T.DoubleSide});
     m.userData.noShadow=true;return m
   };
   const gilt=polished(0xffbf6c),patina=polished(0x3c716e);
   function ribbon(x,y,z,size,M,twist){
     const p=[],idx=[],n=104;
     for(let i=0;i<=n;i++){
       const t=tau*i/n,v=t*twist,angle=.36*Math.sin(t*3)+.084;
       for(let s of [-1,1]){
         const R=.624+s*.188*Math.cos(v);
         p.push(x+R*size*Math.sin(t),y+R*size*Math.cos(t),z+size*(s*.188*Math.sin(v)+angle))
       }
       if(i){
         const j=i*2;
         idx.push(j-2,j-1,j,j,j-1,j+1)
       }
     }
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);
     g.computeVertexNormals();k.add(g,M);
     g.computeBoundingBox();return g.boundingBox.min.y
   }
   for(const [x,Z,W,h,R,M] of [[-1.53,-4.658,1.18,.754,.974,gilt],[-2.12,-1.182,.82,.901,.633,patina]]){
     box(x,h/2,Z,W,h,W,ivory);
     box(x,h+.023,Z,W-.064,.048,W-.064,smoke);
     const bottom=ribbon(x,h+.107+R*.798,Z,R,M,R>.7?1.5:1);
     rod(x,h+.03,Z+.072,x,bottom+.084,Z+.072,.026,bronze,12);
     box(x,h+.055,Z,.37,.028,.321,bronze);
     box(x+.184,h-.115,Z+W/2+.005,.184,.086,.012,pale);
     for(let i=0;i<3;i++)box(x+.168,h-.094-i*.015,Z+W/2+.012,.102-i*.012,.005,.002,inset);
     blockRow(x,Z,W,W)
   }
   // Slatted reading bench and brass-shod legs.
   const bx=1.51,bz=-10.429;
   for(const z of [-.758,.758]){
     box(bx,.218,bz+z,.494,.389,.097,oak);
     box(bx,.051,bz+z,.531,.066,.11,bronze);
   }
   box(bx,.389,bz,.521,.088,1.768,smoke);
   for(let j=0;j<7;j++)box(bx+.088*(j-3),.455,bz,.078,.049,1.917,oak);
   blockRow(bx,bz,.615,1.92);
   // Discreet reception island. Narrow black reveals articulate the walnut.
   const desk=1.956,J=-2.51;
   box(desk,.517,J,1.512,1,.677,inset);
   for(let i=-17;i<=17;i++)box(desk+i*.0429,.542,J+.341,.035,.91,.062,walnut);
   box(desk,1.043,J,1.58,.073,.796,ivory);
   box(desk,.999,J+.35,1.488,.018,.043,bronze);
   blockRow(desk,J,1.58,.759);
   vase(desk+.525,1.087,J-.081,patina,r);
   function books(x,y,z,count){
     for(let i=0;i<count;i++){
       group(x,y+.031*i,z,(r()-.5)*.204,()=>{
         const cover=[cloth[7],cloth[5],ink][i%3];
         box(0,.014,0,.23,.024,.28,wax);
         box(0,.014,.138,.233,.029,.008,cover);
         box(0,.028,0,.233,.004,.285,cover);
         box(0,.014,.143,.094,.004,.002,plaster);
         if(i===count-1)plane(0,.031,0,.169,.226,exhibition,0,-pi*.5)
       })
     }
   }
   books(desk-.474,1.08,J,4);books(desk-.161,1.08,J+.083,2);books(bx,.482,bz-.562,2);
   box(desk,1.086,J-.306,.35,.016,.112,ink);
   const lighting=shade(0xffe0b3,2.2);
   for(let j=0;j<3;j++){
     const x=desk+(j-1)*.308,y=2.305+Math.abs(j-1)*.222;
     rod(x,y+.194,J,x,H,J,.0045,ink,5);
     rod(x,y+.097,J,x,y+.21,J,.028,gilt,12);
     k.sphere(x,y,J,.118,.121,.118,lighting)
   }
 }
 return fit
}
// Self-contained, deterministic paintings and light maps. This function also
// runs in the worker, so each surface has its own random stream and no DOM.
function surfaces(a,paint){
 const w=a*2,d=13.5,tau=Math.PI*2;
 const rng=seed=>{let s=seed>>>0;return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)};
 const colors=['#1b1c21','#494039','#8190a1','#bfad92','#afa698','#ddd3bf','#bbb0a3','#6c5747','#471c1d'];
 const grad=(ctx,x,y,X,Y,list)=>{
   const g=ctx.createLinearGradient(x,y,X,Y);
   list.forEach((col,i)=>g.addColorStop(i/(list.length-1),col));return g
 }
 function halo(c,x,y,w,h,rgb){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,.02,0,0,1);g.addColorStop(0,rgb);g.addColorStop(1,'transparent');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function grain(c,W,H,random){
   const img=c.getImageData(0,0,W,H),d=img.data;
   for(let i=0;i<d.length;i+=4){let g=(random()-.5)*10;d[i]+=g;d[i+1]+=g;d[i+2]+=g}
   return d.buffer
 }
 paint('floor',384,384,(c,w,h)=>{
   const r=rng(582);
   c.fillStyle=grad(c,0,0,0,h,['#514438','#988169','#b09b84','#8e7a66','#877562']);c.fillRect(0,0,w,h);
   for(let i=0;i<15;i++){
     c.fillStyle='rgba(38,20,9,'+r()*.15+')';c.fillRect(i*w/15,0,w/15,h);
     c.fillStyle='rgba(38,20,9,.27)';c.fillRect(i*w/15,0,1,h);c.fillRect(i*w/15,r()*h,w/15,1);
     for(let t=0;t<12;t++){
       const x=(i+r())*w/15,Y=r()*h;
       c.fillStyle=r()>.5?'#311e0f16':'#ffdebb1c';c.fillRect(x,Y,.54,h*.68)
     }
   }
   halo(c,w/2,265,172,148,'#ffe5b65e');
   halo(c,w/2,20,352,80,'#100906a8');
   for(const x of [90,294])halo(c,x,210,65,148,'#ffdc9a60');
   return grain(c,w,h,r)
 });
 for(let i=0;i<4;i++)paint('print'+i,256,384,(c,w,h)=>{
   const r=rng(i+1270);
   c.fillStyle=['#e9e0cb','#C4AB88','#c8bdaa','#434339'][i];c.fillRect(0,0,w,h);
   for(let a=0;a<4;a++){
     const x=w*r(),y=h*r();
     c.beginPath();c.moveTo(x,y);
     for(let j=0;j<4;j++)c.bezierCurveTo(w*r(),h*r(),w*r(),h*r(),x+Math.sin(j*1.57)*110,y+Math.cos(j*1.57)*144);
     c.closePath();c.fillStyle=['#382d26','#c76d41','#D2AD825A','#EBE3DA','#52554e'][a+i%2];c.fill()
   }
   return grain(c,w,h,r)
 });
 paint('mountain',384,512,(c,w,h)=>{
   const r=rng(7128);
   c.fillStyle=grad(c,0,0,0,270,['#224252','#d4cbbc','#ec8453']);c.fillRect(0,0,w,h);
   c.beginPath();c.arc(236,139,56,0,tau);c.fillStyle='#fae9c7';c.fill();
   for(let i=0;i<6;i++){
     c.beginPath();c.moveTo(0,h);
     for(let j=0;j<=192;j++){
       let X=j*2,t=i*1.147+.019*X;
       c.lineTo(X,185+44*i+Math.sin(t)*47+Math.sin(2.7*t)*13+Math.sin(9*t)*6+r()*7)
     }
     c.lineTo(w,h);c.closePath();c.fillStyle=['#dd9e79','#c67756','#85534b','#5e4243','#2b3843','#0d2129'][i];c.fill()
   }
   return grain(c,w,h,r)
 });
 for(const which of ['wall','rack','bags'])for(const dark of [false,true]){
   const id=which+dark;
   paint(id,512,512,(c,w,h)=>{
     const r=rng(510+id.length);
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
     const gold=dark?'#755236':'#b28b68';
     const bg=dark?['#1d1817','#66412b','#82593d','#5c3925','#1c1412']:['#382f29','#b6a087','#d4c4a7','#aa9781','#493524'];
     rect(0,0,512,512,grad(c,0,0,0,512,bg));
     if(which==='wall'){
       for(let a=0;a<512;a+=37){
         rect(a,0,.75,512,'#27160739');rect(a+1,0,.75,512,'#ffe1a929')
       }
       for(const x of [119,393])halo(c,x,194,127,257,dark?'#ffd98b52':'#fff5da90');
       rect(0,382,512,110,grad(c,0,382,0,492,['#24150600','#27140667']));
     }else{
       for(let j=0;j<2;j++){
         const x=34+j*228;
         halo(c,x+108,155,132,174,'#fff2b9bb');
         rect(x-6,134,225,317,'#2619148c');rect(x,139,213,305,grad(c,0,140,0,440,bg));
         rect(x,150,213,300,grad(c,x,0,x+213,0,['#0f04008c','#10090000','#10090000','#10090000','#0f040087']));
         if(which==='rack'){
           rect(x,181,213,3,'#342c29');rect(x,181,213,1,'#d0bd8e');
           halo(c,x+109,187,125,69,'#ffcf8566');
           // Oblique coats and folded knitwear catch the under-shelf strips.
           // Leave gaps between colour runs so the brass rail reads at street
           // distance. Vary sleeves, shoulders and hems within each run.
           const start=(dark?6:1)+4*j,count=11;
           for(let i=0;i<count;i++){
             const run=Math.floor(i/4),u=x+14+15.38*i+11*run+r()*2.4;
             const hem=308+((run+start)%3)*33+r()*22;
             const col=colors[(start+run+Math.floor(r()*1.23))%9];
             const side=3+r()*6,tail=r()*7,cuff=hem-8-r()*32;
             c.strokeStyle='#f3dcb0';c.lineWidth=1.5;
             c.beginPath();c.moveTo(u,192);c.arc(u-1.8,182,3.2,.25,Math.PI);c.stroke();
             c.save();c.translate(u,0);
             c.beginPath();c.moveTo(-3,191);c.lineTo(3,192);
             c.bezierCurveTo(4,200,14,191,15,211);
             c.lineTo(18+tail,hem);c.quadraticCurveTo(7,hem+5,-6,hem-3);
             c.lineTo(-4,235);c.lineTo(-9,218);c.quadraticCurveTo(-10,198,-3,191);c.closePath();
             c.fillStyle=grad(c,-8,0,19,0,['#171415',col,col,'#31261f',col,'#2e2826']);c.fill();
             c.strokeStyle='#26181888';c.lineWidth=1;c.stroke();
             c.beginPath();c.moveTo(-5,206);c.quadraticCurveTo(6,182,9,214);
             c.bezierCurveTo(11,235,side,239,side+1,cuff);
             c.lineTo(side-10,cuff+2);c.lineTo(-6,248);c.closePath();
             c.fillStyle=grad(c,-6,0,10,0,[col,col,'#2419149a']);c.fill();
             c.strokeStyle='#20190d77';c.stroke();
             c.fillStyle='#ffe6b63e';c.fillRect(side-9,cuff-4,9,1.2);
             c.beginPath();c.moveTo(-6,217);c.quadraticCurveTo(-1,193,6,208);
             c.strokeStyle='#ffebc997';c.stroke();c.restore()
           }
           for(let n=0;n<3;n++){
             const u=x+14+n*63;
             for(let j=0;j<2+n%2;j++){
               const y=428-9*j,d=r()*5;
               rect(u+d,y,51,9,colors[(start+j+n)%9]);
               rect(u+d,y+7,51,2,'#1f140cb3');rect(u+d+3,y,44,1,'#fff3c69c')
             }
           }
         }else{
           for(let n=0;n<4;n++){
             const Y=214+n*70;
             halo(c,x+107,Y-66,160,73,'#ffe5a794');
             for(let i=0;i<3;i++){
               const X=x+18+i*64,W=28+r()*14,H=19+Math.floor(10*r());
               const col=colors[(i*5+2*n+j)%9];
               halo(c,X+20,Y-6,36,12,'#0a0200d3');
               c.strokeStyle=col;c.lineWidth=3;
               c.beginPath();c.arc(X+W/2,Y-H,9,Math.PI,tau);c.stroke();
               rect(X,Y-H,W,H,grad(c,X,0,X+W,0,['#24190c',col,col,col,'#392f25']));
               rect(X,Y-H*.69,W,1,'#130c0a');rect(X+W/2-2,Y-H*.69-2,4,4,'#f6cd78')
             }
             rect(x,Y,213,5,gold);rect(x,Y+5,213,2,'#371e0c');rect(x+3,Y+7,207,1.5,'#ffedaf')
           }
         }
         rect(x,139,213,8,'#30261e');rect(x+6,147,201,2,'#fff3c3');
         rect(x,442,213,48,gold);rect(x+105,442,1,48,'#2a1a13');rect(x,442,213,4,'#321f16');
       }
     }
     rect(0,488,512,24,'#32271f');rect(0,495,512,17,'#120e0b');return grain(c,w,h,r)
   });
 }
 if(!a)return;
   paint('wall',384,480,(c,W,L)=>{
     const r=rng(660073);
     c.fillStyle=grad(c,0,0,0,L,['#6e665e','#b8b0a1','#cfcac0','#b8b3aa','#80766b']);
     c.fillRect(0,0,W,L);
     halo(c,W*.5,L*.45,W*.56,L*.42,'#fff6dcdf');
     halo(c,W*.5,L*.36,W*.29,L*.22,'#fff9ebba');
     c.fillStyle=grad(c,0,L-54,0,L,['#24181000','#2117112a','#21171197']);c.fillRect(0,L-54,W,54);
     return grain(c,W,L,r)
   },1.04);
   paint('ceiling',256,512,(c,W,L)=>{
     const r=rng(660074);
     c.fillStyle='#6c665f';c.fillRect(0,0,W,L);
     halo(c,W/2,L/2,W*.721,L*.71,'#fff8df87');
     for(let i=0;i<=6;i++){const y=i*L/6;c.fillStyle=grad(c,0,y-13,0,y+13,['#2a201800','#21151085','#23170f00']);c.fillRect(0,y-13,W,26)}
     return grain(c,W,L,r)
   });
   paint('parquet',640,1280,(c,W,L)=>{
     const r=rng(660075);
     const X=x=>(x/a+1)*W*.5,Z=z=>L*(1+z/d);
     c.fillStyle='#514137';c.fillRect(0,0,W,L);
     for(let i=0;i<37;i++){
       const x=i*W/37,p=W/37;
       for(let q=-r()*128;q<L;){
         const len=118+r()*122;
         c.fillStyle=grad(c,x,0,x+p,0,['#a07d5c','#b59373','#ac8667','#b6926e','#967252']);
         c.fillRect(x+.41,q+.65,p-.75,len-.78);
         c.fillStyle='rgba(58,29,16,'+(r()*.27)+')';c.fillRect(x,q,p,len);
         for(let j=0;j<12;j++){
           const t=x+r()*p;
           c.strokeStyle=r()>.44?'#47251225':'#fee3c429';c.lineWidth=.67;
           c.beginPath();c.moveTo(t,q);c.bezierCurveTo(t+2,q+len*.37,t-2,q+len*.73,t,q+len);c.stroke()
         }
         q+=len
       }
     }
     c.fillStyle='rgba(40,27,17,.23)';c.fillRect(0,0,W,L);
     // Cold daylight reflected in the waxed oak, interspersed with soft spots.
     for(const x of [-2.15,0,2.15]){
       halo(c,X(x),L,W*.246,L*.54,'#ebefffa7');
       halo(c,X(x),L,W*.162,L*.25,'#fffffeb9')
     }
     for(const s of [-1,1])for(const z of [-1.83,-5.66,-9.21,-12.05])halo(c,X(2.6*s),Z(z),172,127,'#ffd7a555');
     const shadeRect=(x,z,bw,bd,blur)=>{
       c.save();c.fillStyle='#160e09';
       for(let j=0;j<12;j++){
         const g=blur*j*.157;
         c.globalAlpha=(1-j/12)*.164;
         c.fillRect(X(x-bw/2)-g,Z(z-bd/2)-g,W*bw/w+2*g,L*bd/d+2*g)
       }
       c.restore()
     };
     for(const [x,z,bw,bd] of [[1.956,-2.51,1.527,.703],[-1.53,-4.658,1.18,1.18],[1.51,-10.429,.63,1.92],[-1.79,-7.67,2.24,.236],[1.79,-7.67,2.24,.236],[-2.12,-1.182,.82,.81]]){
       shadeRect(x,z,bw,bd,24);shadeRect(x,z,bw,bd,4)
     }
     for(const side of [-1,1])shadeRect(side*(a+.18),-d/2,.46,d,12);
     shadeRect(0,-d-.18,w,.48,18);
     return grain(c,W,L,r)
   },.73);
   for(let id=0;id<10;id++){
     paint('art'+id,id===9?1024:384,id===9?486:480,(c,u,v)=>{
       const random=rng(827+id),season=id%5;
       const palette=[
         ['#e59664','#f0c593','#cf4c30','#7c3026','#1a1c23','#f4d673'],
         ['#517286','#a4b4ab','#c6bc9e','#605042','#28292f','#fbdba6'],
         ['#e8d1aa','#e8b95a','#8d2823','#602728','#282423','#feedd4'],
         ['#82a398','#bdd5cb','#af8262','#2e4a45','#12252e','#ee7452'],
         ['#203c64','#91829c','#d97763','#553744','#121427','#f38843']
       ][id===9?4:season];
       const [sky,air,mid,dark,deep,sun]=palette;
       c.fillStyle=grad(c,0,0,0,v,[sky,air,mid]);c.fillRect(0,0,u,v);
       const cx=u*(id===9?.612:.275+.44*random());
       const cy=v*(.335+random()*.088);
       c.fillStyle=sun;c.beginPath();c.arc(cx,cy,.108*v+random()*.087*v,0,tau);c.fill();
       // Cut-paper clouds and airborne dust over Manhattan.
       for(let j=0;j<520;j++){
         c.fillStyle=random()>.41?'#fff4d539':'#180d1d15';
         c.fillRect(u*random(),v*random()*.724,u*.14*random(),.5+random()*1.5)
       }
       const base=v*.697;
       for(let row=0;row<3;row++){
         let x=-10;
         const col=[mid,dark,deep][row];
         while(x<u){
           const w=(.026+.094*random())*v;
           const top=base-v*((3-row)*.058+Math.pow(random(),2.9)*.278);
           c.fillStyle=col;c.fillRect(x,top,w+1,base-top);
           const dx=(x<cx?.734:0)*w;
           c.fillStyle=x<cx?'#ffe6b54a':'#190f2f57';
           c.fillRect(x+dx,top,w*.275,base-top);
           if(random()>.6){
             c.fillStyle=col;c.fillRect(x+w*.226,top-8,w*.5,8);
             c.fillRect(x+w*.42,top-18,1.15,16);
             if(random()>.4)c.fillRect(x+w*.342,top-16,w*.215,13)
           }
           for(let xx=x+3;xx<x+w*.93;xx+=5){
             for(let y=top+5;y<base-8;y+=7){
               c.fillStyle=random()>.86?'#ffe3a4b2':'#130c232b';c.fillRect(xx,y,2.25,3)
             }
           }
           x+=w
         }
       }
       c.fillStyle=grad(c,0,base,0,v,[mid,sky,deep]);c.fillRect(0,base,u,v-base);
       for(let j=0;j<u*5;j++){
         const x=random()*u,y=base+random()*(v-base);
         c.globalAlpha=.07+random()*.58;
         c.fillStyle=Math.abs(cx-x)<.054*v+random()*.142*v?sun:random()>.704?air:deep;
         c.fillRect(x,y,random()*v*.129,random()*2.163+.4)
       }
       c.globalAlpha=1;
       // Each foreground is a different scale of ironwork or riverside pier.
       if(id===9||id%3===2){
         c.strokeStyle=deep;c.lineWidth=2;
         for(let i=-1;i<3;i++){
           const x=u*(.204+i*.705),y=v*.424;
           c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+u*.3525,v*.793,x+u*.705,y);c.stroke();
           for(let f=0;f<1;f+=.053){
             const j=x+u*.705*f,z=y+2*f*(1-f)*v*.369;
             c.fillStyle=deep;c.fillRect(j,z,1.37,v*.632-z)
           }
           c.fillRect(x-5,y-7,10,v*.302);
           c.fillRect(x-8,y-5,16,7)
         }
         c.fillRect(0,.625*v,u,.017*v)
       }else if(id%3===1){
         c.fillStyle=deep;
         for(let i=0;i<3;i++){
           c.fillRect(0,v*(.417+i*.203),u,v*.016);
           c.fillRect(u*(.127+i*.35),0,u*.042,v)
         }
       }else{
         c.fillStyle=deep;
         for(let i=0;i<13;i++){
           const t=i/13,y=v*(.947-t*.238),x=u*(t*.578-.084);
           c.fillRect(x,y,u*(.098-.084*t),v*.178-v*t*.15)
         }
       }
       c.fillStyle=grad(c,0,0,0,v,['#fff1b415','#ffecb504','#21171d12','#180c1d31']);c.fillRect(0,0,u,v);
       return grain(c,u,v,random)
     },.967)
   }
   paint('env',256,256,(c,W,L)=>{
     const r=rng(660076),p=new Uint8ClampedArray(W*L*4);
     for(let j=0,v=0;j<L;j++)for(let i=0;i<W;i++,v+=4){
       const x=i/127.5-1,y=1-j/127.5,z=Math.sqrt(Math.max(0,1-x*x-y*y));
       const X=2*x*z,Y=2*y*z,Z=2*z*z-1,ang=Math.atan2(X,Z);
       const lobe=(a,s)=>Math.exp(-Math.pow(a/s,2));
       const key=.15+.34*Math.max(0,Y)+.17*Math.max(0,-Y)+.5*lobe(Y+.42,.56)
         +.54*lobe(Y-.19,.084)+.78*lobe(Y-.62,.27)
         +(.64*lobe(ang+.643,.37)+.87*lobe(ang-1.69,.23))*lobe(Y-.04,.58)
         -.28*lobe(Y+.13,.095)+.4*lobe(ang+1.83,.037)+.35*lobe(ang-.457,.049)
         +(r()-.5)*.067;
       p[v]=247*key;p[v+1]=239*key;p[v+2]=227*key;p[v+3]=255
     }
     return p.buffer
   });
}
}

