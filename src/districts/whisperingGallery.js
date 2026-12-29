// Grand Central's south cross passage. X increases towards Lexington,
// Z towards Vanderbilt Hall. See research/centralGallery.md.
;(()=>{
 const F=.075, low=-4.585, Z=16.7, shoulder=28.65, sole=6.12, span=3.8, half=4.31
 const slope=(F-low)/(shoulder-sole)
 const ramp=x=>low+Math.max(0,Math.min(shoulder-sole,x-sole))*slope
 const below=y=>y<-.54
 const trainFloor=z=>low-Math.min(1,Math.max(0,(11.98-z)/8.64))*.659
 const westEast=[-1,1]
 // South from the vault there are five bays of two sails, the first in
 // the middle forming the host area. Furniture doubles as the walk plan.
 const tables=[], counters=[], dining=[]
 for(const x of [5.62,9.52,13.22,17.12])for(const z of [26.19,29.95,33.77,37.45]){
   const round=(x>11&&z<31)||(x<7&&z>35)
   tables.push([x,z,round])
   dining.push([x-1.16,z-1.19,x+1.16,z+1.19])
 }
 for(const x of [-15.2,-7.6]){
   counters.push([x,29.49],[x,37.07])
   for(const z of [29.49,37.07])dining.push([x-3.72,z-1.12,x+3.72,z+1.3])
 }
 for(const x of [-11.4,-3.8,3.8,11.4])for(const z of [24.5,32.1,39.7])dining.push([x-.48,z-.48,x+.48,z+.48])
 dining.push([-3.48,30.51,.98,31.29],[-18.9,31.25,-3.77,32.67],[-19,38.51,-3.66,39.8],
   [-3.045,27.13,-2.01,27.74],[2.01,27.13,3.045,27.74])
 function walk(x,z,y){
   const ax=Math.abs(x)
   if(ax<40&&ax>=6.02&&Math.abs(z-Z)<half+.15)return ramp(ax)
   if(below(y)){
     if(ax<6.1&&z>11.99&&z<24.7||ax<19.4&&z>=24.7&&z<39.94)return low
     if(ax<4.24&&z<=11.99&&z>=3.11)return trainFloor(z)
     if(z<3.17)return window.DiningConcourse?.walk(x,z,y)
   }
 }
 function block(x,z,y){
   const ax=Math.abs(x),az=Math.abs(z-Z)
   if(below(y)){
     if(z<=3.29)return window.DiningConcourse?.block(x,z,y)??true
     if(z<12.89)return ax>3.41
     if(z<20.52){
       return ax<6.4?az>3.43&&ax>3.44:az>3.87
     }
     if(z<23.94)return ax>3.37
     if(z<25.99)return ax>1.25
     if(ax>18.54||z>38.47)return true
     for(const q of dining)if(x>q[0]&&z>q[1]&&x<q[2]&&z<q[3])return true
     return false
   }
   // Above the gallery the bridge is continuous, including both landings.
   // On either side turn south from the Main Concourse then take the slope.
   if(z>7.94&&z<23.4&&ax>=5.84&&ax<43.32){
     if(z<12.85)return ax<28.68||ax>33.65
     if(az<3.86)return ax>39.38||ax<6.14
     return true
   }
 }
 // Paving stops at the two ramps and the pair of rail beds. Sublevel rooms have
 // independent soffits below the street and exactly one level underfoot.
 window.GrandCentralOpening=world=>'{' +
   'vec2 gc=mat2(.998032074,.06270541,-.06270541,.998032074)*(('+world+')-vec2(-83.562859,-3912.324789));'+
   (window.CentralTracks?'if(gc.y< -41.79&&gc.y> -130.36&&abs(gc.x)>2.649&&abs(gc.x)<7.871)discard;':'')+
   'if(abs(gc.y-16.7)<4.42&&abs(gc.x)<28.78&&abs(gc.x)>5.99)discard;}'
 function build(k,H){
   const {T,group}=k,{box,add,dot,mesh,rod,face,material,pose,trim,glowing,ivory,lamp,grating,chandelier,balusters}=H
   const phase=k.phases||(f=>f()), pi=Math.PI, tau=2*pi, {cos,sin,abs,sqrt}=Math
   const cache=k.shared.gctVault||={}, rng=k.rng(191301)
   const side=westEast, bone=0xf8e6cf, buff=0xcab295, warm=0xead2b3, base=0x978370, cream=0xfff4da
   const bronze=0xab7e42, gold=0xe8b765, black=0x221b18, brown=0x6c2f22, chestnut=0x844432, slate=0x344042
   const hearth=new T.Color(4.23,2.42,1.07), amber=new T.Color(2.03,1.26,.62)
   // The near group owns these poses. Changing detail levels releases the
   // entire restaurant through the same seating pool as the main hall.
   function diner(x,z,ry,seat=0,role='diner'){
     const m=k.frame?.().elements
     if(!m||!k.parent?.userData)return
     const people=k.parent.userData.diners??=[]
     people.push([m[12]+x*m[0]+z*m[8],m[14]+x*m[2]+z*m[10],
       Math.atan2(m[8],m[10])+ry,m[13],seat,!!seat,.129*Math.sin(x+ry),true,role])
   }
   const marble=material('rampMarble',`
     vec2 U=abs(N.x)>.61?gctP.zy:abs(N.y)>.73?gctP.xz:gctP.xy;
     vec2 tile=U*vec2(.832,1.77);tile.x+=mod(floor(tile.y),2.)*.5;
     float t=gctNse(U*1.31), m=gctNse(U*8.2);
     float v=gctNse(U*vec2(1.3,.76)+t*.088+m*.068);
     float vein=1.-smoothstep(.006,.063,abs(v-.328));
     float rough=.772+.111*gctHash(floor(tile))+.174*t+.088*m-.102*vein;
     vec2 mm=abs(fract(tile+.5)-.5)/vec2(.832,1.77);
     float aa=max(.001,length(fwidth(U))*.63);
     float joint=1.-smoothstep(0.,.005+aa,min(mm.x,mm.y));
     rough*=1.-.42*joint*.015/(aa+.015);
     float dz=gctP.z-16.7;
     float offset=mod(gctP.x+6.,12.)-6.;
     float depth=-4.585+clamp((ax-6.12)/22.53,0.,1.)*4.66;
     float shadeHeight=P.y-depth;
     float narrow=1.-smoothstep(.5,1.23,abs(abs(offset)-5.57));
     float lantern=radial(vec2(offset*.277,(P.y-8.37)*.218));
     float daylight=radial(vec2(offset*.24,(P.y-18.)*.25));
     float arch=radial(vec2(dz*.41,(P.y+.28)*.37));
     float faceDown=clamp(.89+N.y*.22+N.z*.11,.57,1.27);
     vec3 l=vec3(.29,.225,.175)*faceDown;
     l+=vec3(.617,.439,.256)*(.65*arch+lantern);
     l+=vec3(.32,.427,.67)*daylight;
     l*=1.-.219*narrow*smoothstep(4.5,6.,P.y);
     l*=1.-.25*radial(vec2((P.y-1.23)*4.82,0.));
     l*=.51+.49*smoothstep(.01,1.03,shadeHeight);
     if(abs(dz)>4.17&&P.y<-.25){
       float c=radial(vec2(gctP.x*.45,(gctP.z-21.)*.52))+radial(vec2(gctP.x*.5,(gctP.z-10.)*.36));
       l+=vec3(.42,.31,.23)*(.46+.65*c);
     }
     vec3 r=reflected+vec3(m-.5,t-.5,v-.5)*.081;
     vec3 q=gctP+r*(max(.05,8.31-P.y)/max(.036,r.y));
     float spec=radial(vec2((q.z-16.7)*.52,(mod(q.x+6.,12.)-6.)*.83))*smoothstep(.04,.39,r.y);
     float shininess=.19+.76*pow(1.-clamp(abs(dot(N,eyeRay)),0.,1.),4.);
     outgoingLight*=l*rough;
     outgoingLight+=vec3(1.,.76,.5)*spec*shininess*(.29+.4*t)*step(.24,shadeHeight);
   `)
   const tiles=material('guastavino',`
     // Two-by-one clay tiles. Alternate pairs wrap both diagonals at
     // every fourth course. Project in plan, so the crown has no UV pole.
     vec2 U=mat2(.7071068,.7071068,-.7071068,.7071068)*gctP.xz;
     float jitter=gctNse(U*22.4);
     vec2 cells=U*6.16+(jitter-.5)*.018;
     float aa=max(.017,length(fwidth(cells))*.492);
     vec2 brick=floor(cells);
     float segment=mod(brick.x-brick.y,4.);
     float flip=step(2.,segment);
     brick-=mix(vec2(segment,0.),vec2(0.,3.-segment),flip);
     vec2 d=cells-brick;
     d=min(d,mix(vec2(2.,1.),vec2(1.,2.),flip)-d);
     float joint=min(d.x,d.y);
     float coarse=1.-smoothstep(.01,.021+aa,joint);
     float glint=smoothstep(.006,.023+aa,joint)*(1.-smoothstep(.022,.045+aa,joint));
     float variation=gctHash(brick);
     float luma=.693+.393*variation+.085*jitter;
     vec3 colour=outgoingLight*luma;
     float rz=gctP.z;
     bool restaurant=rz>24.39;
     vec2 bay=vec2(mod(gctP.x+3.8,7.6)-3.8,mod(rz-24.5,7.6)-3.8);
     float lampDist=restaurant?3.8-max(abs(bay.x),abs(bay.y)):length(vec2(gctP.x,(rz-16.7)))*.55;
     float band=1./(.213+lampDist*lampDist*8.5);
     float center=radial(restaurant?bay*1.19:gctP.xz*vec2(1.,.0)+vec2(0.,mod(rz-14.3,4.8)-2.4));
     vec3 light=restaurant?vec3(.171,.102,.07)+vec3(.61,.35,.14)*band:
         vec3(.168,.113,.089)+vec3(.872,.674,.502)*center;
     float fres=pow(1.-clamp(abs(dot(N,eyeRay)),0.,1.),2.);
     float sheen=radial(vec2(0.,(P.y+1.24)*5.));
     float spec=(.113+.61*fres)*smoothstep(.59,.71,variation)*(.45+.41*jitter);
     float gap=coarse*.026/(aa+.021);
     colour=mix(colour,vec3(.81,.71,.566),gap);
     outgoingLight=colour*light+vec3(1.,.77,.57)*(glint*.135/(1.+aa*12.)+spec*(.193+sheen*.23));
   `)
   const paving=material('concoursePaving',`
     vec2 U=gctP.xz;
     bool restaurant=U.y>24.42;
     vec2 seam=U*vec2(3.335,3.335);
     float dither=gctNse(U*127.);
     float st=gctNse(U*2.84);
     vec2 edge=abs(fract(seam+.5)-.5);
     float aa=max(.006,length(fwidth(seam))*.48);
     float gap=1.-smoothstep(.002,.013+aa,min(edge.x,edge.y));
     float v=.731+.18*gctHash(floor(seam))+.151*st+.128*dither;
     v*=1.-gap*.049/(.065+aa);
     float dx=mod(U.x+6.,12.)-6.,dz=U.y-16.7;
     float entry=min(1.,max(0.,(ax-5.5)*.5));
     float sides=restaurant?(3.8-max(abs(mod(U.x+3.8,7.6)-3.8),abs(mod(U.y-24.5,7.6)-3.8))):
        max(4.3-abs(dz),3.8-ax);
     float strip=radial(vec2(dx*.31,dz*.31));
     vec3 l=vec3(.372,.29,.237)+entry*(vec3(.376,.313,.239)*strip+vec3(.182,.217,.263)*.64);
     if(restaurant){
       vec2 bay=vec2(mod(U.x+3.8,7.6)-3.8,mod(U.y-24.5,7.6)-3.8);
       l=vec3(.231,.139,.099)+vec3(.565,.35,.189)*radial(bay*.47);
       if(U.x>4.){
         vec2 f=vec2(mod(U.x+.08,3.8)-1.9,mod(U.y-24.36,3.8)-1.9);
         l*=.228+.772*smoothstep(.42,1.61,length(f));
       }
       if(U.x< -3.8)l*=.235+.765*smoothstep(-.14,1.64,abs(mod(U.y-26.,7.58)-3.83));
     }else{
       l*=.473+.527*smoothstep(.03,.94,sides);
       l+=vec3(.663,.536,.374)*radial(vec2(U.x*.36,(U.y-16.7)*.36));
       l+=vec3(.903,.706,.512)*radial(vec2(U.x*.49,(U.y-22.96)*.49));
       l+=vec3(1.,.88,.73)*radial(vec2(U.x*.48,(U.y-6.3)*.27));
       if(ax>27.55&&U.y<13.)l+=vec3(.73,.59,.52)*radial(vec2((ax-31.)*.57,(U.y-8.77)*.4));
     }
     vec3 r=reflected+vec3(st-.5,dither-.5,st-dither)*.038;
     vec2 A=U+r.xz*(max(.08,(restaurant?-1.:8.31)-P.y)/max(.085,r.y));
     vec2 B=U+r.xz*(max(.09,-.52-P.y)/max(.023,r.y));
     float glow=radial(vec2(mod(A.x+6.,12.)-6.,A.y-16.7)*vec2(.43,.96))*entry;
     float travel=radial(vec2(B.x*.76,(B.y-16.7)*.38));
     float side=radial(vec2((abs(B.x)-4.2)*.61,(B.y-16.7)*.304));
     float coin=radial(vec2(B.x*.72,(B.y-22.)*.48));
     float light=restaurant?radial(vec2(mod(A.x+3.8,7.6)-3.8,mod(A.y-24.5,7.6)-3.8)*1.01):glow+travel+.61*side+coin;
     float shine=.17+.57*pow(max(0.,1.-abs(eyeRay.y)),3.);
     outgoingLight*=l*v;
     outgoingLight+=vec3(1.,.79,.56)*light*shine*v*smoothstep(.012,.224,r.y)*(.58-.27*gap);
   `)

   const glass=cache.glass ||= new T.MeshBasicMaterial({color:0xb3cdd4,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.125})
   glass.userData.noShadow=true
   // All lettering, fixed glazing, cast grilles, light strings and menu boards
   // share one atlas. The cuts in the grilles are open to the bronze behind.
   const AW=1536,AH=768
   let atlas=cache.atlas
   if(!atlas){
     let ctx
     const map=k.tex(AW,AH,c=>{ctx=c},true)
     const mat=new T.MeshBasicMaterial({map,alphaTest:.27})
     mat.userData.noShadow=true
     atlas=cache.atlas={ctx,mat,row:2,bands:[],cells:new Map()}
   }
   function sheet(name,w,h,paint){
     if(atlas.cells.has(name))return atlas.cells.get(name)
     let shelf=atlas.bands.find(a=>a.h===h&&a.x+w<AW-2)
     if(!shelf){
       shelf={x:2,y:atlas.row,h}
       atlas.row+=h+4;atlas.bands.push(shelf)
       if(atlas.row>AH)throw Error('Grand Central gallery atlas full: '+name)
     }
     const x=shelf.x,y=shelf.y,c=atlas.ctx
     c.save();c.translate(x,y);c.beginPath();c.rect(-1,-1,w+2,h+2);c.clip()
     paint(c,w,h);c.restore()
     shelf.x+=w+4
     const cell={u:x/AW,v:1-(y+h)/AH,w:w/AW,h:h/AH}
     atlas.cells.set(name,cell);atlas.mat.map.needsUpdate=true
     return cell
   }
   function decal(c,x,y,z,w,h,ry=0,rx=0){
     if(!c.pane){
       const g=c.pane=new T.PlaneGeometry(),uv=g.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,c.u+c.w*uv.getX(i),c.v+c.h*uv.getY(i))
     }
     k.add(c.pane,atlas.mat,pose(x,y,z,w,h,1,ry,rx,0))
   }
   function textCell(msg,light=false){
     return sheet(msg+light,352,40,(c,w,h)=>{
       c.fillStyle=light?'#131917':'#30251d';c.fillRect(-1,-1,w+2,h+2)
       c.strokeStyle=light?'#bda578':'#87694b';c.lineWidth=1.5;c.strokeRect(2,2,w-4,h-4)
       c.fillStyle=light?'#fff5dc':'#ffdfac';c.textAlign='center';c.textBaseline='middle'
       c.font=light?'bold 24px Arial':'bold 23px Georgia';c.fillText(msg,w/2,h/2+1,w-14)
     })
   }
   function way(msg,x,y,z,w,h,ry=0){
     group(x,y,z,ry,()=>{
       box(0,0,-.066,w+.059,h+.067,.112,black,trim)
       decal(textCell(msg,true),0,0,0,w,h)
       for(const t of side)rod(t*w*.412,h/2,-.041,t*w*.412,1.345,-.041,.024,bronze,trim,5)
     })
   }
   // +Z is the face of every arch. A concave soffit covers the depth.
   const spring=1.48,rise=1.99
   function arch(y,z,r,h,w,d,c,m=marble,top=0,n=26){
     const p=[],i=[],b=[],ids=[]
     for(let j=0;j<=n;j++){
       const a=j*pi/n,X=r*cos(a),Y=y+h*sin(a)
       p.push(X,Y,z,top?X:(r+w)*cos(a),top||y+(h+w)*sin(a),z)
       if(d)b.push(X,Y,z,X,Y,z-d)
       if(j){
         const q=2*j
         i.push(q-2,q-1,q,q,q-1,q+1)
         if(d)ids.push(q-2,q,q-1,q-1,q,q+1)
       }
     }
     mesh(p,i,[],c,m)
     if(d)mesh(b,ids,[],c,m)
   }
   function curved(cell,y,z,r,h,b,arc=.68,n=28){
     const g=new T.BufferGeometry(),p=[],idx=[],uv=[]
     for(let j=0;j<=n;j++){
       const a=(j/n-.5)*2*arc
       p.push(r*sin(a),y+h*cos(a),z,(r+b)*sin(a),y+(h+b)*cos(a),z)
       uv.push(cell.u+cell.w*j/n,cell.v,cell.u+cell.w*j/n,cell.v+cell.h)
       if(j){const q=2*j;idx.push(q-2,q,q-1,q-1,q,q+1)}
     }
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx);k.add(g,atlas.mat)
   }
   function legends(msg,span=.63,w=.19,z=.195){
     const cell=sheet(msg,496,40,(c,W,H)=>{
       c.font='bold 34px Georgia';c.fillStyle='#3b271d';c.textAlign='center';c.textBaseline='middle'
       const step=(W-23)/msg.length
       for(let j=0;j<msg.length;j++)c.fillText(msg[j],W/2+(j-(msg.length-1)/2)*step,H*.518,step*1.04)
     })
     curved(cell,spring,z,3.501,1.745,w,span)
   }
   // A spherical sail cut by four vertical planes. The same analytic profile
   // defines the four stone arches, so their edges meet without slivers.
   function sail(x,y,z,mat=tiles,n=12){
     const p=[],i=[],a=n+1
     for(let j=0;j<=n;j++)for(let l=0;l<=n;l++){
       const u=2*l/n-1,v=2*j/n-1
       p.push(x+u*span,y+spring+rise*sqrt(Math.max(0,2-u*u-v*v)),z+v*span)
       if(j&&l){const b=j*a+l;i.push(b-a-1,b-a,b-1,b-1,b-a,b)}
     }
     mesh(p,i,[],0xdfbd97,mat)
   }
   function barrel(z,d,r=span,h=rise){
     const p=[],i=[]
     for(let j=0;j<=26;j++){
       const a=j*pi/26,X=r*cos(a),Y=spring+h*sin(a)+.013
       p.push(X,Y,z,X,Y,z-d)
       if(j){const q=2*j;i.push(q-2,q,q-1,q-1,q,q+1)}
     }
     mesh(p,i,[],0xd6b693,tiles)
   }
   function domeLight(x,y,z,scale=1){
     rod(x,y+.042,z,x,y-.056,z,.275*scale,black,trim,10)
     rod(x,y-.053,z,x,y-.084,z,.235*scale,gold,trim,10)
     dot(x,y-.086,z,.189*scale,.055*scale,.189*scale,ivory,glowing)
     for(let i=0;i<5;i++){
       const a=i*tau/5
       dot(x+.169*scale*cos(a),y-.1,z+.169*scale*sin(a),.044,.057,.044,hearth,glowing)
     }
   }
   function passage(){
     box(0,.033,15.685,12.244,.082,14.68,0xf1d9bc,H.floorMat)
     for(const s of side){
       // From the Vanderbilt doors to the ticket banks, the old solid
       // corridor gives way to a balustrade over the Oyster Bar incline.
       box(6.39*s,2.439,10.493,.56,5.058,4.506,warm,marble)
       box(6.37*s,2.439,21.82,.53,5.058,2.24,warm,marble)
       box(6.132*s,.31,10.5,.19,.46,4.508,base,marble)
       box(6.132*s,.31,21.82,.188,.46,2.25,base,marble)
       for(const v of [12.68,20.72])box(s*5.926,1.082,v,.644,2.191,.62,bone,marble)
       group(s*5.977,F,16.7,s*pi/2,()=>balusters(0,0,0,7.705))
       for(const v of [10.483,21.78]){
         const d=v>20?2.3:4.4
         box(s*6.078,3.694,v,.215,.36,d,bone,marble)
       }
     }
     box(0,4.51,10.046,12.37,.22,4.651,warm,marble)
     box(0,4.41,22.04,12.37,.215,2.49,warm,marble)
     for(const x of [-3,0,3])for(const z of [10.532,21.82]){
       box(x,4.26,z,2.25,.158,1.25,bronze,trim)
       box(x,4.161,z,2.013,.063,1.017,ivory,glowing)
     }
     for(const [z,ry] of [[9.46,pi],[21.744,0]]){
       way(ry?'42ND STREET   ↑   EXIT':'MAIN CONCOURSE  ↑  TRAINS',0,3.343,z,5.577,.476,ry)
       way(ry?'MAIN CONCOURSE  ↑  TRAINS':'42ND STREET   ↑   EXIT',0,3.343,z+(ry?.15:-.15),5.577,.476,pi-ry)
     }
   }
   function entrance(s){
     const X=s*31.17
     group(X,0,8.315,pi,()=>{
       for(const t of side){
         box(t*2.796,2.089,.051,.214,4.211,.413,bone,marble)
         box(t*2.78,.273,.083,.256,.381,.469,base,marble)
       }
       box(0,4.23,.106,5.89,.205,.411,bone,marble)
       box(0,4.497,.036,5.891,.145,.226,buff,marble)
       way('DINING CONCOURSE  ↓',0,3.53,.257,4.543,.452)
       decal(textCell('O Y S T E R   B A R'),0,4.905,.022,3.669,.364)
     })
     // The cut-out touches the top of each ramp but stops before the doors.
     box(X,.029,10.38,5.88,.092,4.07,0xb49c7c,paving)
     box(X,4.512,10.603,6.04,.231,4.374,bone,marble)
     for(const t of side){
       box(X+t*2.97,2.136,10.496,.333,4.482,4.13,warm,marble)
       box(X+t*2.812,.245,10.481,.118,.365,4.134,base,marble)
       box(X+t*2.815,3.933,10.51,.135,.229,4.165,bone,marble)
       box(X+t*1.227,4.314,10.565,1.857,.208,1.145,bronze,trim)
       box(X+t*1.227,4.195,10.565,1.583,.074,.943,ivory,glowing)
     }
     way('MAIN CONCOURSE  ↑',X,3.319,12.194,4.454,.493)
     way((s>0?'OYSTER BAR  →':'←  OYSTER BAR'),X,3.308,12.019,4.454,.493,pi)
     box(X,4.64,12.21,6.88,.984,.4,bone,marble)
     box(X,4.229,12.384,6.94,.187,.246,base,marble)
   }
   function incline(s){
     const x=(shoulder+sole)/2,W=shoulder-sole,h=(low+F)/2
     const a=Math.atan(slope)
     box(s*(x+.016),h-.078,Z,W/cos(a),.162,2*half,0x9c836e,paving,0,0,s*a)
     box(s*((39.94+shoulder)/2),.009,Z,39.94-shoulder,.132,2*half,0xa58b71,paving)
     box(s*40.028,8.284,Z,.427,25.631,9.578,warm,marble)
     // The north wall opens into the main hall only at the top landings.
     for(const t of side){
       const z=Z+half*t
       const shuttle=t>0&&s<0&&window.CentralArcade
       const end=shuttle?36.419:t>0?40.04:28.393
       box(s*(sole+end)/2,7.714,z+t*.17,end-sole,24.95,.344,0xe6cfb4,marble)
       if(shuttle){
         box(-38.274,12.209,z+.177,3.71,16.061,.346,warm,marble)
         box(-39.78,2.013,z+.092,.417,4.402,.529,bone,marble)
         box(-36.421,2.013,z+.092,.342,4.402,.557,bone,marble)
         box(-38.094,4.081,z-.03,3.889,.222,.585,bone,marble)
         way('42ND ST  ↑  VANDERBILT',-38.093,3.433,z-.289,2.873,.373,pi)
       }
       if(t<0){
         box(s*37.097,8.276,z-.171,6.275,25.63,.344,warm,marble)
         box(s*31.18,12.92,z-.171,5.91,16.09,.344,warm,marble)
       }
       for(const [y,d,h,c] of [[1.05,.124,.159,base],[1.232,.243,.139,buff],[1.371,.305,.184,bone],[1.491,.253,.063,bronze]]){
         box(s*(sole+end)/2,y,z-t*d/2,end-sole,h,d,c,c===bronze?trim:marble)
       }
       box(s*x,h+.165,z-t*.044,W/cos(a),.367,.131,base,marble,0,0,s*a)
       box(s*x,h+.344,z-t*.081,W/cos(a),.033,.145,bronze,trim,0,0,s*a)
       const rail=z-t*.242
       rod(sole*s,low+.941,rail,shoulder*s,F+.941,rail,.044,gold,trim,8)
       for(let j=0;j<=9;j++){
         const u=sole+(shoulder-sole)*j/9,y=ramp(u)+.913
         rod(u*s,y-.22,z-t*.022,s*u,y,rail,.029,bronze,trim,5)
         box(u*s,y-.201,z-t*.015,.133,.165,.042,gold,trim)
       }
       rod(shoulder*s,F+.94,rail,(shuttle?36.446:t>0?39.63:shoulder)*s,F+.94,rail,.043,gold,trim,7)
       if(t>0){
         for(const u of [29.2,31.7,34.2,36.7,39.2])if(u<end)rod(s*u,.73,z,s*u,1,rail,.029,bronze,trim,6)
         box(s*(end+28.65)/2,.219,z-t*.043,end-28.65,.347,.116,base,marble)
       }
       if(t<0)box(s*37.21,.219,z-t*.043,6.059,.347,.116,base,marble)
     }
     group(s*39.8,0,Z,-s*pi/2,()=>{
       grating(0,11.791,.058,5.989,12.221)
       box(0,5.362,.14,6.509,.41,.491,bone,marble)
       grating(0,2.119,.042,5.764,4.034)
       for(const x of [-3.23,3.23])box(x,9.042,.25,.335,18.371,.557,bone,marble)
       const sign=s>0?'LEXINGTON AVENUE':'VANDERBILT AVENUE'
       decal(textCell(sign),0,4.68,.094,4.128,.398)
     })
   }

   function crossingBay(i){
     const x=i*11.4
     for(const s of side){
       group(x,0,Z+s*half,s>0?pi:0,()=>{
         if(!i)box(0,12.443,-.113,12.272,16.673,.275,warm,marble)
         // Fine mesh behind the ruled bronze window, deep reveals and grilles.
         if(s>0||!i){
           const pane=sheet('iron lattice',208,256,(c,w,h)=>{
             const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#715c43')
             g.addColorStop(.43,'#332f25');g.addColorStop(.91,'#59524a');g.addColorStop(1,'#282928')
             c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2)
             for(let j=0;j<27;j++){
               c.fillStyle=j%3?'#554c41':'#29251b';c.fillRect(j*w/26-2,0,3,h)
               c.fillStyle='#a18a65';c.fillRect(j*w/26,0,.82,h)
             }
             for(let j=0;j<=19;j++){
               c.fillStyle=j%4?'#32281a':'#141511';c.fillRect(0,j*h/19,w,2)
               c.fillStyle='#937f65';c.fillRect(0,j*h/19,w,1)
             }
           })
           decal(pane,0,11.9,.029,7.017,11.16)
           for(let j=-2;j<=2;j++)box(j*1.75,11.9,.065,.091,11.25,.123,bronze,trim)
           for(const y of [6.31,9.118,14.72,17.491])box(0,y,.116,7.244,.125,.13,bronze,trim)
         }else{
           grating(0,12.05,.068,7.012,11.143)
         }
         for(const a of side){
           box(3.671*a,11.814,.173,.251,12.18,.342,buff,marble)
           box(3.891*a,11.822,.164,.228,12.395,.375,bone,marble)
         }
         if(i<3)box(5.669*(s>0?-1:1),12.722,.359,1.57,15.261,.754,warm,marble)
         for(const y of [5.79,17.996]){
           box(0,y,.231,8.133,.339,.499,bone,marble)
           box(0,y-.165,.257,8.426,.114,.531,buff,marble)
         }
         box(0,18.501,.165,9.302,.417,.351,warm,marble)
         box(0,19.47,.36,11.4,.495,.712,base,marble)
         box(0,19.831,.481,11.391,.262,.964,bone,marble)
         if(i&&abs(i)<3){
           box(0,3.487,.04,7.473,1.625,.107,bone,marble)
           box(0,3.491,.108,7.143,1.326,.053,buff,marble)
           box(0,3.49,.146,6.984,1.226,.047,warm,marble)
         }
       })
     }
     // Seven pale-blue skylights read through five pendant cages from either incline.
     box(x,20.614,Z,11.4,.322,9.531,warm,marble)
     const panel=sheet('skylight',256,256,(c,w,h)=>{
       c.fillStyle='#1e2523';c.fillRect(-1,-1,w+2,h+2)
       for(let j=0;j<12;j++)for(let l=0;l<12;l++){
         const d=(j-5.5)**2+(l-5.5)**2,u=185-d+10*rng()
         c.fillStyle='rgb('+u+','+(u+25)+','+(u+38)+')'
         c.fillRect(5+j*20.7,5+l*20.7,18.6,18.6)
       }
       c.strokeStyle='#393026';c.lineWidth=7;c.strokeRect(24,24,w-48,h-48)
       c.strokeStyle='#967951';c.lineWidth=2;c.strokeRect(26,26,w-52,h-52)
     })
     decal(panel,x,20.362,Z,6.221,6.141,0,pi/2)
     for(const s of side){
       box(x+s*3.331,20.295,Z,.527,.332,7.32,bone,marble)
       box(x,20.222,Z+s*3.354,6.371,.473,.53,bone,marble)
       box(x+s*3.731,20.117,Z,.268,.652,7.539,buff,marble)
       box(x+s*3.572,19.771,Z,.137,.097,7.53,bone,marble)
     }
     const scroll=sheet('coffer',144,256,(c,w,h)=>{
       c.fillStyle='#bda489';c.fillRect(-1,-1,w+2,h+2)
       c.fillStyle='#886947';c.fillRect(8,7,w-16,h-14)
       for(let i=0;i<4;i++)for(let j=0;j<8;j++){
         const X=25+i*31,Y=24+j*29.4
         c.fillStyle='#ae9271';c.beginPath();c.arc(X,Y,14,0,tau);c.fill()
         for(let l=0;l<6;l++){
           c.fillStyle=l%2?'#e0c69b':'#c1a57f'
           c.beginPath();c.arc(X+7*cos(l*pi/3),Y+7*sin(l*pi/3),4.24,0,tau);c.fill()
         }
         c.fillStyle='#60432e';c.fillRect(X-3,Y-3,6,6)
       }
     })
     if(i<3)decal(scroll,x+5.7,20.411,Z,3.181,6.775,0,pi/2)
     if(i<3&&i>-3)chandelier(x,8.781,Z,20.462,1.644)
   }
   function springing(s){
     group(s*sole,low,Z,s*pi/2,()=>{
       // Inner soffit and outer bridge face. Keep both jambs side by side
       // with the closed spandrel above to preserve the view down the ramps.
       barrel(-.029,2.32)
       arch(spring,0,span,rise,0,.134,buff,marble,4.562)
       arch(spring,.047,span,rise,.322,.054,bone)
       arch(spring,.074,span,rise,.056,.043,base)
       for(const t of side){
         box(t*4.048,2.227,-1.099,.502,4.713,2.324,warm,marble)
         box(t*4.015,.204,.034,.478,.411,.122,base,marble)
         box(t*4.016,.941,.041,.458,1.162,.102,bone,marble)
         box(t*4.052,3.011,.021,.427,2.944,.046,warm,marble)
         box(t*3.864,.983,-1.079,.184,1.056,2.135,bone,marble)
         box(t*3.802,.191,-1.07,.163,.381,2.173,base,marble)
         rod(t*3.58,.941,-2.21,t*3.58,.941,.128,.043,gold,trim,7)
         rod(t*3.58,.941,.126,t*4.077,.941,.171,.043,gold,trim,7)
         for(const z of [-1.96,-.435])rod(t*3.584,.947,z,t*3.818,.773,z,.024,bronze,trim,5)
       }
       box(0,4.287,.073,8.572,.121,.147,bone,marble)
       box(0,4.538,.097,8.62,.153,.201,buff,marble)
       box(0,4.672,.146,8.716,.138,.308,bone,marble)
       box(0,3.965,.147,.481,.902,.221,bone,marble)
       box(0,4.287,.233,.523,.222,.166,warm,marble)
       for(let j=0;j<=13;j++){
         const a=pi*(j+.5)/14
         box((span+.168)*cos(a),spring+(rise+.168)*sin(a),.053,.013,.338,.012,base,marble,0,0,-Math.atan2(cos(a)*.565,sin(a)))
       }
       domeLight(0,spring+rise,-.843,.73)
       group(0,0,-2.167,0,()=>{
         arch(spring,.139,span-.363,rise-.294,.375,.306,bone)
         legends(s>0?'← OYSTER BAR     TO TRAINS →':'← TO TRAINS     OYSTER BAR →',.526,.192,.154)
       })
       group(0,0,-2.481,pi,()=>{
         arch(spring,.009,span-.363,rise-.294,.386,.081,bone)
         legends(s<0?'VANDERBILT AVENUE   42ND STREET   SUBWAY SHUTTLE':'LEXINGTON AVENUE   42ND STREET   GRAND CENTRAL',.833,.145,.022)
       })
     })
   }
   function gate(s){
     group(0,low,Z+s*3.8,s>0?pi:0,()=>{
       const reach=s>0?4.008:9.764
       arch(spring,.143,span-.363,rise-.294,.376,.277,bone)
       legends(s>0?'OYSTER BAR   •   RESTAURANT':'DINING CONCOURSE     TRACKS 100 – 117',s>0?.542:.696,.162,.157)
       if(s>0)barrel(-.067,reach)
       for(const t of side){
         if(s>0){
           box(t*3.923,1.91,-reach/2,.248,3.92,reach+.021,warm,marble)
           box(t*3.79,.207,-reach/2,.118,.451,reach-.101,base,marble)
         }
         box(t*4.027,1.736,-.061,.567,3.496,.422,bone,marble)
         box(t*4.006,.183,-.049,.558,.425,.452,base,marble)
         rod(t*3.602,.937,-.156,t*3.602,.937,-.629,.041,gold,trim,7)
         rod(t*3.602,.937,-.086,t*3.857,.937,.189,.041,gold,trim,7)
       }
       if(s>0){
         domeLight(0,spring+rise,-2.33,.79)
         for(const t of side)group(t*3.756,0,-2,-t*pi/2,()=>{
           box(0,1.702,0,1.648,1.889,.091,bronze,trim)
           box(0,1.701,.055,1.578,1.82,.059,black,trim)
           decal(oysterPoster(),0,1.693,.095,1.416,1.649)
           box(0,.742,.075,1.72,.1,.392,warm,marble)
         })
       }
     })
   }
   function vault(){
     group(0,low,Z,0,()=>{
       sail(0,0,0,tiles,18)
       domeLight(0,spring+rise*sqrt(2),0,.75)
       box(0,-.07,0,12.238,.14,7.62,0x856251,paving)
       box(0,-.058,5.805,7.747,.116,3.99,0x996a51,paving)
       box(0,-.06,-4.26,7.646,.12,.9,0x986c55,paving)
       // For the east-west crossing the outside edges of the landing sit
       // behind the springing and close up the transitions to the inclines.
       for(const s of side)for(const t of side){
         box(s*3.898,.71,t*3.902,.34,1.482,.42,bone,marble)
         box(s*3.898,.18,t*3.901,.378,.381,.45,base,marble)
         rod(s*3.561,.942,t*3.79,s*3.786,.942,t*3.563,.041,gold,trim,6)
       }
     })
   }
   function descent(){
     const A=3.34,L=8.64,h=.659,y=low-h/2,zc=A+L/2
     const a=Math.atan(h/L)
     box(0,y-.067,zc+.005,7.675,.134,L/cos(a),0xbaa17f,paving,0,-a)
     for(const s of side){
       box(3.918*s,low+1.296,8.048,.28,4.645,9.732,warm,marble)
       box(s*3.753,y+.16,zc,.148,.35,L/cos(a),base,marble,0,-a)
       rod(s*3.572,low-h+.93,A,s*3.572,low+.93,A+L,.043,gold,trim,7)
       rod(s*3.572,low+.93,A+L,s*3.572,low+.93,12.981,.043,gold,trim,7)
       for(let j=0;j<=4;j++)rod(s*3.572,low-h+.93+j*h/4,A+j*L/4,s*3.802,low-h+.743+j*h/4,A+j*L/4,.032,bronze,trim,5)
     }
     group(0,low,0,0,()=>{
       barrel(12.979,9.732)
       for(const z of [3.368,8.372]){
         arch(spring,z+.107,span-(z<5?.364:.06),rise-(z<5?.305:.055),z<5?.384:.281,.254,bone)
         group(0,0,z-.151,pi,()=>arch(spring,.02,span-.06,rise-.055,.271,.032,bone))
       }
       for(const z of [5.617,10.672])domeLight(0,spring+rise,z,.88)
       group(0,0,3.375,0,()=>legends('← TRACKS 109 TO 117    DINING CONCOURSE    TRACKS 108 TO 100 →',1.182,.172,.119))
     })
     if(!window.DiningConcourse){
       box(0,low+1.471,3.299,8.325,4.939,.242,buff,marble)
       grating(0,low+.737,3.451,7.179,2.764)
     }
   }

   // Oyster Bar. A glossy ochre apron, red oak, white napkins and a cast
   // amber line from the incandescent bulbs along the spring of each arch.
   const oak=material('oysterOak',`
     vec2 U=abs(N.x)>.65?gctP.zy:abs(N.y)>.68?gctP.xz:gctP.xy;
     vec2 uv=U*vec2(9.53,.46);
     float g=gctNse(uv+gctNse(U*4.)*.29);
     float v=gctNse(uv*vec2(5.,2.)+g*.3);
     float a=gctHash(floor(vec2(uv.x*.83,5.)));
     float gap=abs(fract(uv.x*.83+.5)-.5);
     float slat=1.-.32*(1.-smoothstep(.011,.039,gap))*(1.-smoothstep(.01,.76,fwidth(uv.x)));
     float deep=.51+.49*smoothstep(-4.58,-4.04,P.y);
     float edge=abs(mod(P.x+3.8,7.6)-3.8);
     float azimuth=abs(mod(gctP.z-24.5,7.6)-3.8);
     float glow=radial(vec2(edge*.57,(P.y+1.648)*1.46));
     float spot=radial(vec2(edge*.77,azimuth*.83));
     vec3 reflectedRoom=gctP+reflected*(max(.08,-1.17-P.y)/max(.09,reflected.y));
     float bead=radial(vec2(mod(reflectedRoom.x+3.8,7.6)-3.8,mod(reflectedRoom.z-24.5,7.6)-3.8)*.84);
     float grain=(.643+.21*g+.14*v+.136*a)*slat;
     outgoingLight*=grain*deep*(vec3(.604,.449,.366)*(.861+.3*N.y)+vec3(.946,.603,.342)*(.93*glow+.526*spot));
     outgoingLight+=vec3(.21,.126,.063)*deep*bead*(.86+N.y)*v*smoothstep(.08,.34,reflected.y);
   `)
   const gingham=material('gingham',`
     vec2 U=abs(N.x)>.61?gctP.zy:abs(N.y)>.731?gctP.xz:gctP.xy;
     vec2 uv=U*12.6;
     vec2 checker=.5+.5*clamp(sin(uv*6.28318)*2.6,-1.,1.)*(1.-smoothstep(.081,.78,fwidth(uv)));
     float density=.5*(checker.x+checker.y);
     float wrinkle=.78+.085*sin(U.x*24.)+.056*sin(U.x*93.22)+.073*gctNse(U*17.);
     vec3 pigment=mix(vec3(.938,.815,.662),vec3(.315,.026,.01),density);
     pigment=mix(pigment,vec3(.256,.049,.033),.261*density);
     outgoingLight=pigment*(.6+N.y*.213)*vec3(1.,.765,.592)*(.41+.59*smoothstep(-4.57,-3.86,P.y))*wrinkle;
   `)
   const porcelain=material('porcelain',`
     float top=smoothstep(-.49,.54,reflected.y);
     float highlight=pow(max(0.,dot(reflected,normalize(vec3(.14,.96,.07)))),8.);
     float lamp=radial(vec2(mod(P.x+3.8,7.6)-3.8,mod(gctP.z-24.5,7.6)-3.8)*.48);
     outgoingLight*=vec3(.905,.712,.556)*(.49+.38*top+.412*N.y+.37*lamp);
     outgoingLight+=vec3(1.,.74,.49)*highlight;
   `)
   function oysterPoster(){
     return sheet('lunch menu',224,256,(c,w,h)=>{
       const tint=c.createLinearGradient(0,0,w,h)
       tint.addColorStop(0,'#fbf3db');tint.addColorStop(1,'#bda78b')
       c.fillStyle=tint;c.fillRect(-1,-1,w+2,h+2)
       c.strokeStyle='#853322';c.strokeRect(6,6,w-12,h-12)
       c.fillStyle='#742615';c.font='bold 10px Georgia';c.textAlign='center';c.fillText('G R A N D   C E N T R A L',w/2,23)
       c.font='bold 26px Georgia';c.fillText('OYSTER BAR',w/2,48,w-26)
       c.font='italic 12px Georgia';c.fillText('& Restaurant',w/2,62)
       c.font='bold 10px Georgia';c.fillText('RAW BAR    •    OYSTERS',w/2,86)
       c.fillText('CHOWDERS    &    PAN ROASTS',w/2,165)
       c.fillStyle='#46322a';c.textAlign='left';c.font='10px Georgia'
       const menu=['Blue Point  /  Long Island','Duxbury  /  Massachusetts','Kumamoto  /  Washington','Wellfleet  /  Cape Cod','Manhattan Clam Chowder','Oyster Stew','Sea Scallop Pan Roast','New England Clam Chowder']
       for(let i=0;i<menu.length;i++){
         const y=i*13+102+(i>=4?25:0)
         c.fillText(menu[i],24,y,137)
         c.fillText(i<4?'  ea.':'cup',182,y)
       }
       c.textAlign='center';c.fillStyle='#873b2d';c.font='italic 11px Georgia';c.fillText('Grand Central Terminal   •   Since 1913',w/2,243,w-30)
     })
   }
   function doorMark(){
     return sheet('oyster stained glass',176,256,(c,w,h)=>{
       c.strokeStyle='#fff6da';c.lineWidth=6
       for(const off of [0,113]){
         c.save();c.translate(w/2,off+70)
         for(const b of [0,19]){
           c.beginPath();c.moveTo(-78+b,0);c.lineTo(0,-62+b);c.lineTo(78-b,0);c.lineTo(0,62-b);c.closePath();c.stroke()
         }
         c.fillStyle='#35222a';c.fillRect(-75,-18,150,37)
         c.textBaseline='middle';c.textAlign='center';c.font='bold 31px Arial'
         for(let i=0;i<6;i++){
           c.fillStyle=['#84d9ef','#a6dfb5','#ffed76','#ffc659','#ff9972','#ed6270'][i]
           c.fillText('OYSTER'[i],-61+i*24.5,1,22)
         }
         c.restore()
       }
       c.fillStyle='#fff5db';c.fillRect(55,89,66,76)
       c.strokeStyle='#373438';c.lineWidth=1.75;c.strokeRect(57,91,62,72)
       c.fillStyle='#243037';c.font='bold 13px Georgia';c.textAlign='center';c.fillText('RESTAURANT',88,111,51)
       for(let i=0;i<5;i++)c.fillRect(66,119+6*i,44,2)
     })
   }
   function oysterDoors(){
     group(0,0,24.498,pi,()=>{
       arch(spring,.084,span,rise,.442,.267,bone)
       arch(spring,.119,span-.383,rise-.305,.447,.179,warm)
       arch(spring,.028,span-.394,rise-.332,.063,.11,gold,trim)
       legends('O Y S T E R   B A R   R E S T A U R A N T',.949,.229,.151)
       for(const s of side)box(s*3.681,.721,.042,.24,1.587,.33,warm,marble)
       for(const x of [-3.222,-2.416,-1.84,1.84,2.416,3.222]){
         const w=abs(x)<2.7?.619:.809
         box(x,1.151,.003,w,2.246,.022,0xeee6ca,glass)
       }
       for(const t of side){
         // Fixed end lights, two closed sets, then an open pair in the middle.
         for(const x of [1.475,2.255,2.939,3.555]){
           const h=spring+(rise-.197)*sqrt(Math.max(0,1-(x/3.617)**2))
           box(x*t,h/2,.005,.085,h,.098,0xb69f76,trim)
         }
         box(t*1.927,2.266,.007,1.005,.123,.098,0xd4c5a3,trim)
         box(t*1.927,.116,.007,1.005,.189,.112,0xc9ac84,trim)
         box(t*2.891,1.849,.029,1.403,.102,.089,0xd4c5a3,trim)
         box(t*2.853,.113,.025,1.43,.174,.127,0xd7bc8c,trim)
         decal(doorMark(),t*1.87,1.184,.07,.707,1.811)
         group(t*1.474,0,-.024,-pi/2,()=>{
           box(-.683,1.091,0,1.27,2.116,.02,bone,glass)
           for(const x of [-1.346,-.063])box(x,1.105,0,.115,2.169,.107,0xc5af83,trim)
           for(const y of [.119,2.167])box(-.711,y,0,1.308,.131,.126,0xd2bc92,trim)
           for(const s of side){
             rod(-1.291,.924,.147*s,-1.291,1.287,.147*s,.031,gold,trim,6)
             for(const y of [.927,1.277])rod(-1.291,y,0,-1.291,y,.153*s,.022,gold,trim,5)
           }
         })
       }
       box(0,2.289,.049,3.157,.114,.127,0xd7bf93,trim)
       for(const x of [-.812,.824])box(x,2.757,.014,.055,.893,.064,0xdfcfa8,trim)
       box(0,.012,.121,7.319,.036,.201,0xf4d8ac,trim)
       const p=[],idx=[]
       for(let i=0;i<=16;i++){
         const X=(i/8-1)*2.838,Y=spring+(rise-.164)*sqrt(1-(X/3.641)**2)
         p.push(X,2.261,-.01,X,Y,-.01)
         if(i){const q=2*i;idx.push(q-2,q,q-1,q-1,q,q+1)}
       }
       mesh(p,idx,[],0xffffff,glass)
     })
   }
   function restaurantShell(){
     box(0,-.07,32.1,38.46,.14,15.611,0xa3593c,paving)
     box(0,1.916,39.862,38.29,4.14,.258,brown,oak)
     for(const s of side){
       box(s*11.477,1.896,24.374,15.315,4.112,.218,chestnut,oak)
       box(s*19.137,1.898,32.097,.235,4.174,15.36,brown,oak)
       box(s*11.525,.598,24.57,15.422,1.236,.131,0xc3a688,marble)
       box(s*18.96,.603,32.08,.159,1.226,15.339,0xc3a688,marble)
       box(s*11.529,1.172,24.592,15.401,.136,.235,bronze,trim)
     }
     box(0,.523,39.62,38.18,1.093,.258,warm,marble)
     box(0,1.118,39.594,38.196,.124,.323,bronze,trim)
     for(const x of [-19,-11.4,-3.8,3.8,11.4,19])for(const z of [24.5,32.1,39.7]){
       box(x,.808,z,.438,1.726,.452,0xdcbd96,marble)
       box(x,.146,z,.472,.292,.474,base,marble)
       box(x,1.474,z,.482,.131,.486,warm,marble)
     }
     // Host stand, a brass rail and menus beside the main door.
     box(-1.21,.554,30.93,4.246,1.123,.572,brown,oak)
     box(-1.21,1.144,30.93,4.383,.112,.712,bone,porcelain)
     for(const y of [.102,.936])box(-1.21,y,30.608,4.289,.048,.049,bronze,trim)
     for(const x of [-3.22,-2.33,-1.47,-.588,.301,.782])box(x,.539,30.617,.056,.843,.063,chestnut,oak)
     box(-1.063,1.207,30.907,.51,.037,.309,0x1a1815,trim)
     box(-1.063,1.277,30.907,.087,.147,.143,black,trim)
     box(-1.063,1.407,30.823,.526,.327,.093,black,trim,0,.21)
     const host=textCell('OYSTER BAR')
     decal(host,-1.31,.717,30.577,1.679,.191,pi)
     diner(-1.449,31.582,pi-.273,0,'desk')
     for(const t of side)group(t*2.527,0,27.429,pi-t*.299,()=>{
       rod(0,0,0,0,.054,0,.243,bronze,trim)
       rod(0,0,0,0,1.17,0,.043,gold,trim)
       box(0,1.338,0,.723,.902,.067,bronze,trim)
       decal(oysterPoster(),0,1.334,.047,.657,.813)
     })
   }
   const ring=new T.TorusGeometry(.429,.034,4,16)
   function restaurantLight(x,z,bar){
     const y=bar?2.97:3.123
     rod(x,4.319,z,x,4.188,z,.19,black,trim,9)
     for(const t of side)rod(x+.13*t,4.241,z,x+.331*t,y,z,.013,bronze,trim,4)
     add(ring,0xbe9251,trim,pose(x,y,z,1,1,1,0,pi/2,0))
     rod(x,y+.093,z,x,y-.073,z,.316,black,trim,10)
     rod(x,y+.121,z,x,y+.056,z,.252,bronze,trim,10)
     dot(x,y-.074,z,.246,.081,.246,hearth,glowing)
   }
   function garland(d){
     const cell=sheet('opal bulbs',458,40,(c,w,h)=>{
       for(let i=0;i<24;i++){
         const x=(i+.5)*w/24,t=c.createRadialGradient(x,20,1,x,20,16)
         t.addColorStop(0,'#ffffff');t.addColorStop(.241,'#fff9dd')
         t.addColorStop(.339,'#ffd390');t.addColorStop(.602,'rgba(255,164,56,.43)');t.addColorStop(1,'rgba(250,121,34,0)')
         c.fillStyle=t;c.fillRect(x-16,4,32,32)
       }
     })
     arch(spring,-3.648,span-.161,rise-.105,.252,d,0xd4b48a,marble,0,19)
     arch(spring,-3.616,span-.154,rise-.114,.042,.052,0xf9c385,trim,0,19)
     curved(cell,spring,-3.596,span-.145,rise-.094,.172,1.496,28)
   }
   function restaurantBay(x,z){
     sail(x,0,z,tiles,11)
     restaurantLight(x,z,x<0)
     for(let i=0;i<4;i++){
       if(x===0&&z<30&&!i)continue
       group(x,0,z,i*pi/2,()=>garland(i>1?0:.322))
     }
   }

   const serviette=new T.ConeGeometry(.093,.156,4)
   function supper(x,z,round){
     group(x,0,z,round?.106:-.077,()=>{
       if(round){
         rod(0,.443,0,0,.783,0,.696,bone,gingham,10)
         rod(0,.038,0,0,.49,0,.089,base,trim,6)
       }else{
         box(0,.609,0,1.297,.361,1.297,warm,gingham)
         for(const t of side)for(const s of side)box(.463*t,.227,.463*s,.065,.481,.065,brown,oak)
       }
       for(let j=0;j<4;j++){
         const ry=j*pi/2+rng()*.143-.072
         group(0,0,0,ry,()=>{
           const off=.866+rng()*.081
           box(0,.443,off,.468,.079,.406,0x8c3021,oak)
           box(0,.707,off+.173,.389,.227,.071,0xb55933,oak,0,.119)
           if((j===0||j===2)&&Math.sin(16*x+.19*z)>.063||j===1&&z>32&&x>10||j===3&&round)
             diner(0,off,pi+.061*Math.sin(x*z),.481)
           for(const t of side){
             box(t*.19,.427,off+.164,.039,.854,.037,0x692e1c,oak,0,.077)
             box(t*.19,.21,off-.163,.039,.427,.037,0x692e1c,oak,0,-.066)
           }
           rod(0,.789,.437,0,.814,.437,.131,cream,porcelain,8)
           for(const t of side)box(t*.163,.796,.441,.015,.012,.214,0xb4a993,trim)
           add(serviette,bone,porcelain,pose(0,.88,.427,1,1,1,rng(),.17,.137))
           if(j%2)rod(.178,.79,.317,.178,.927,.317,.039,0xc7bbb1,porcelain,6)
         })
       }
       rod(0,.78,0,0,.958,0,.046,0xffd491,porcelain,6)
       dot(0,.983,0,.029,.063,.029,hearth,glowing)
     })
   }
   function counter(x,z){
     group(x,0,z,0,()=>{
       box(0,.519,.183,7.406,1.025,.837,0xdab089,marble)
       box(0,1.045,.135,7.545,.118,1.177,cream,porcelain)
       box(0,.063,.129,7.489,.138,.981,bronze,trim)
       box(0,.942,-.337,7.484,.075,.213,bronze,trim)
       rod(-3.69,.241,-.538,3.69,.241,-.538,.043,gold,trim,6)
       for(let j=-4;j<=4;j++){
         const X=j*.773
         if(Math.cos(j*1.572+z*x)>.14)diner(X,-.85,.111*Math.sin(j+z),.767)
         rod(X,.018,-.886,X,.089,-.886,.173,base,trim,7)
         rod(X,.063,-.886,X,.693,-.886,.045,base,trim,6)
         rod(X,.658,-.886,X,.772,-.886,.231,0xa2583b,oak,8)
         box(X,.975,-1.064,.405,.201,.079,0xa96046,oak)
         for(const s of side)box(X+s*.147,.835,-1.054,.025,.392,.032,0xb4b3a2,trim)
         if(j%2){
           box(X,1.216,.188,.189,.246,.142,0x9d9786,trim)
           box(X,1.223,.109,.137,.108,.023,cream,porcelain)
           rod(X+.138,1.074,.107,X+.138,1.26,.107,.039,0xb94522,oak,6)
         }
         if((j+7)%3)rod(X,1.104,-.182,X,1.133,-.182,.144,cream,porcelain,8)
       }
       box(0,.512,1.951,7.214,1.091,.76,0xb3aaa4,trim)
       for(let j=-3;j<=3;j++){
         box(j*.957,.536,1.548,.931,.942,.069,0x91877b,trim)
         box(j*.957,.836,1.482,.411,.043,.059,bronze,trim)
         if(j%2)rod(j*.957,1.087,1.773,j*.957,1.306,1.773,.179,0xbdbbb1,porcelain,8)
       }
       for(const t of side)rod(t*2.673,1.047,1.789,t*2.673,1.65,1.789,.037,0xbba47c,trim,7)
       box(0,1.633,1.772,6.19,.049,.419,0xc9b68b,trim)
       for(let j=-4;j<=4;j++){
         const c=j%3===1?0x53694e:j%3===0?0x7e3323:0x483324
         const u=j*.521+.189*sin(1.31*j),top=1.802+.041*cos(j*1.16)
         rod(u,1.655,1.78,u,top,1.78,.056,c,oak,6)
         box(u,1.72,1.728,.084,.068,.013,0xf3cc9e,porcelain)
         rod(u,top-.027,1.78,u,top+.062,1.78,.023,c,oak,5)
       }
       diner(x< -11?.677:-.846,1.073,pi+.109,0,'deli')
       if(z<31)diner(x< -11?-2.185:2.477,1.079,pi-.321,0,'deli')
     })
   }
   function shellfishMenu(){
     return sheet('chalk menu',408,256,(c,w,h)=>{
       c.fillStyle='#441f16';c.fillRect(-1,-1,w+2,h+2)
       c.textAlign='center';c.textBaseline='middle'
       c.fillStyle='#ffdb96';c.font='bold 23px Georgia';c.fillText('O Y S T E R S    O F    T H E    D A Y',204,18,w-33)
       const oysters=['Blue Point','Duxbury','Kumamoto','Moonstone','Malpeque','Peconic Bay','Wellfleet','Watch Hill','Hama Hama','East Beach','Cape May','Island Creek','Bedford','Belon','Mystic','Fanny Bay','Shigoku','Olde Salt','Royal Miyagi','Sea Cow','Chincoteague','Great White','Beausoleil','Cotuit']
       c.font='bold 13px Arial'
       for(let j=0;j<24;j++){
         const x=j%3*131+9,y=38+Math.floor(j/3)*26
         c.fillStyle=j%2?'#eedcb7':'#d5bd9b';c.fillRect(x,y,128,23)
         c.fillStyle='#451f1b';c.fillText(oysters[j].toUpperCase(),x+64,y+12,115)
       }
     })
   }
   function kitchen(){
     for(const z of [32.072,39.478]){
       if(z<35)box(-11.354,1.786,z,15.228,3.828,.274,chestnut,oak)
       for(const x of [-15.2,-7.6]){
         box(x,2.633,z-.143,3.051,1.189,.091,bronze,trim)
         decal(shellfishMenu(),x,2.637,z-.205,2.962,1.128,pi)
       }
     }
     for(const x of [7.6,15.2]){
       group(x,0,39.421,pi,()=>{
         box(0,1.708,0,6.901,.813,.13,0x5e2816,oak)
         box(0,1.751,.084,6.754,.652,.08,0x994730,oak)
         for(let j=-7;j<=7;j++)box(j*.439,1.752,.132,.023,.622,.032,0x5d2414,oak)
       })
     }
   }
   phase(function cantileveredBridge(){passage();vault()})
   for(const s of side){
     phase(function inclinePortal(){entrance(s);incline(s)})
     phase(function whisperingCorners(){springing(s);gate(s)})
   }
   for(let i=-3;i<=3;i++)phase(function rampHall(){crossingBay(i)})
   phase(function lowerPassage(){descent()})
   phase(function oysterBar(){
     group(0,low,0,0,()=>{restaurantShell();oysterDoors()})
   })
   phase(function shuckers(){
     group(0,low,0,0,kitchen)
   })
   for(const x of [-15.2,-7.6,0,7.6,15.2])phase(function diningVaults(){
     group(0,low,0,0,()=>{restaurantBay(x,28.3);restaurantBay(x,35.9)})
   })
   for(const q of counters)phase(function counterService(){
     group(0,low,0,0,()=>counter(...q))
   })
   for(let i=0;i<tables.length;i+=4)phase(function tableSettings(){
     group(0,low,0,0,()=>{for(let j=0;j<4;j++)supper(...tables[i+j])})
   })
   if(window.DiningConcourse)phase(function lowerLevel(){
     window.DiningConcourse.build(k,H,{marble,paving,oak,porcelain,glass,low:trainFloor(3.3)})
   })
 }
 window.WhisperingGallery={build,walk,block}
})()
