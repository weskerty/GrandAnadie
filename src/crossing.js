'use strict'
// Full return geometry rather than flat crossings. Each wedge is a separate
// strip between the two street modules, bounded by the two building lines.
function intersections(k){
 const {T,box,add,group}=k,rand=k.rng(7048),pi=Math.PI;
 const streets=[-150,-75,0,75,160],avenues=[-315,-154,10,135];
 const road=-.145;
 window.SohoStreet?.install(k);
 const gray=k.finish('concrete'),ramp=k.finish('limestone');
 const grout=k.mat(0x655f55),iron=k.mat(0x48453e,.61,.34),joint=k.mat(0x232120);
 const paint=new T.MeshStandardMaterial({roughness:.77,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 paint.userData.noShadow=true;
 const white=0xeae6da,ochre=0xe5ab48,green=0x46755f;
 // Geometry for both bicycle glyphs and paint shares the same worn binder.
 // Noise is in world space so chips are centimetres regardless of bar length.
 const noise=new Uint8Array(128*128*4);
 for(let i=0;i<noise.length;i++)noise[i]=rand()*256;
 const patina=new T.DataTexture(noise,128,128,T.RGBAFormat);
 patina.wrapS=patina.wrapT=T.RepeatWrapping;
 patina.magFilter=T.LinearFilter;patina.minFilter=T.LinearMipmapLinearFilter;
 patina.generateMipmaps=true;patina.needsUpdate=true;
 paint.customProgramCacheKey=()=> 'SoHo road paint 2';
 paint.onBeforeCompile=s=>{
   s.uniforms.xPaint={value:patina};
   s.vertexShader='varying vec2 crossP;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n crossP=(modelMatrix*vec4(position,1.)).xz;');
   s.fragmentShader='uniform sampler2D xPaint; varying vec2 crossP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 m=texture2D(xPaint,crossP*.034).rgb;
    vec3 p=texture2D(xPaint,crossP*.184).rgb;
    vec3 g=texture2D(xPaint,crossP*1.13).rgb;
    float wear=m.y*.3+p.z*.35+g.x*.35;
    if(wear<.244)discard;
    diffuseColor.rgb*=mix(.09,.69,smoothstep(.248,.47,wear))*(.36+.54*m.x+.38*g.y+.28*p.y);
   `)
 };
 const col=new T.Color(),xf=new T.Matrix4(),flat=new T.PlaneGeometry();
 const tint=new T.BufferAttribute(new Float32Array(12),3);
 flat.setAttribute('color',tint);
 function stripe(x,z,w,d,color=white,angle=0,y=road+.002){
   if(w<=0||d<=0)return;
   col.set(color).multiplyScalar(.71+.29*rand());
   for(let i=0;i<4;i++)tint.setXYZ(i,col.r,col.g,col.b);
   xf.makeRotationY(angle).multiply(new T.Matrix4().makeRotationX(-pi*.5)).scale(new T.Vector3(w,d,1)).setPosition(x,y,z);
   add(flat,paint,xf)
 }
 // Contrasting truncated domes. The repeated plate includes slits, fasteners
 // and top-lit bevels in a single texture instead of 36,000 tiny objects.
 const tactile=k.tex(512,224,(c,W,H)=>{
   c.fillStyle='#814939';c.fillRect(0,0,W,H);
   for(let i=0;i<11600;i++){
     c.fillStyle=i%3===2?'#f9c88c36':'#0e080c40';
     c.fillRect(W*rand(),H*rand(),1.11,1.62)
   }
   for(let j=0;j<11;j++)for(let i=0;i<24;i++){
     const x=i*20.9+15,y=j*19.66+13;
     c.fillStyle='#2117129f';c.beginPath();c.arc(x+.97,y+1.9,5.93,0,pi*2);c.fill();
     const r=c.createRadialGradient(x-1.2,y-1.4,1.98,x,y,5.41);
     r.addColorStop(0,'#b97757');r.addColorStop(.38,'#dfaf85');r.addColorStop(.58,'#a05b44');r.addColorStop(1,'#482b23');
     c.fillStyle=r;c.beginPath();c.arc(x,y,5.52,0,pi*2);c.fill()
   }
   c.strokeStyle='#38271c';c.lineWidth=3;c.strokeRect(2,2,508,220);c.fillRect(255,1,2,223);
   for(const x of [25,237,275,487])for(const y of [22,202]){
     c.fillStyle='#534735';c.beginPath();c.arc(x,y,3.95,0,pi*2);c.fill();
     c.fillStyle='#c8b99f';c.fillRect(x-1,y-2,3,3)
   }
 });
 tactile.anisotropy=8;
 const plate=new T.MeshStandardMaterial({map:tactile,roughness:.68,metalness:.11,side:T.DoubleSide});
 plate.userData.noShadow=true;
 const clamp=t=>Math.max(0,Math.min(1,t));
 function rampLevel(u,v){
   const pane=(x,z)=>clamp(1-x/1.73)*Math.min(clamp((z-.667)/.45),clamp((3.29-z)/.655));
   return -.14*Math.max(pane(u,v),pane(v,u))
 }
 k.crossingHeight=function(x,z){
   for(const X of streets){
     const H=Math.abs(X)>100?12.2:7.7;
     const dx=Math.abs(x-X);
     if(dx>H)continue;
     for(const Z of avenues){
       const half=Z===10?10:9,dz=Math.abs(z-Z);
       if(dz>half)continue;
       const u=dx-H+(H>10?3.3:3.35),v=dz-half+3.3;
       return u<0||v<0||Math.hypot(Math.max(0,.53-u),Math.max(0,.53-v))>.53?road:rampLevel(u,v)
     }
   }
   return null
 };
 const tile=new T.BufferGeometry(),xyz=new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0],3);
 tile.setAttribute('position',xyz);tile.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
 const mtx=new T.Matrix4();
 function corner(X,Z,s,t,A,B,extent){
   const originX=X+s*A,originZ=Z+t*B;
   mtx.makeTranslation(originX,0,originZ);
   function quad(m,a,b,c,d){
     const vs=[a,b,c,d];
     for(let i=0;i<4;i++){
       const [u,v,j=0]=vs[i],y=typeof j==='string'?-.185:rampLevel(u,v)+j;
       xyz.setXYZ(i,u*s,y,v*t)
     }
     const cross=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);
     tile.setIndex((cross?cross:-1)*s*t>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);
     tile.computeVertexNormals();
     add(tile,m,mtx)
   }
   const u=[0,.195,.53,.667,1.117,1.73,2.635,3.3],v=u.slice();u[7]=extent;
   for(let i=0;i<7;i++)for(let j=0;j<7;j++){
     if(i<2&&j<2)continue;
     const x=u[i],z=v[j],xx=u[i+1],zz=v[j+1];
     const m=i===0||j===0?gray:(i>4&&j>4?gray:ramp);
     quad(m,[x,z],[xx,z],[xx,zz],[x,zz]);
     if((i===1||i===4||i===6)&&j>=2)quad(grout,[x-.005,z,.002],[x+.005,z,.002],[x+.005,zz,.002],[x-.005,zz,.002]);
     if((j===1||j===4||j===6)&&i>=2)quad(grout,[x,z-.005,.002],[xx,z-.005,.002],[xx,z+.005,.002],[x,z+.005,.002]);
   }
   const curb=(p,q)=>quad(gray,p,q,[q[0],q[1],'bottom'],[p[0],p[1],'bottom']);
   for(let i=2;i<7;i++){
     curb([0,v[i]],[0,v[i+1]]);
     curb([u[i+1],0],[u[i],0])
   }
   const bend=i=>[.53-.53*Math.cos(i*pi/16),.53-.53*Math.sin(i*pi/16)];
   for(let i=0;i<8;i++){
     const p=bend(i),q=bend(i+1);
     quad(gray,p,q,[.53,.53],[.53,.53]);
     curb(q,p)
   }
   quad(plate,[1.18,.21,.006],[2.58,.21,.006],[2.58,.82,.006],[1.18,.82,.006]);
   quad(plate,[.21,1.18,.006],[.21,2.58,.006],[.82,2.58,.006],[.82,1.18,.006])
 }
 const asphalt=k.roadAssets?.asphalt;
 const blacktop=k.mat(0x514e49,.87);
 function carriage(X,Z,A,B){
   // The neighbouring strips extend 3.30 m under each crossing. At
   // Mercer, Greene and Wooster the curb return is 3.35 m wide. At the
   // district boundary there is no neighbouring strip up to the last
   // flagstone. Close that whole distance under the zebra and both ramps.
   const west=X===-150?3.3:X===160?0:.05,east=X===160?3.3:X===-150?0:.05;
   const cols=[],xyz=[],norm=[],uv=[],index=[],seed=rand()*112;
   function sheet(x0,z0,x1,z1){
     if(!asphalt){
       box(X+(x0+x1)*.5,road-.081,Z+(z0+z1)*.5,x1-x0,.162,z1-z0,blacktop);
       return
     }
     const j=xyz.length/3;
     for(const [x,z] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){
       xyz.push(x,0,z);norm.push(0,1,0);cols.push(1,0,96);
       uv.push(x+seed,-z+seed*.37)
     }
     index.push(j,j+1,j+2,j+2,j+3,j)
   }
   sheet(-A-west,-B,A+east,B);
   if(Z===-315)sheet(-A,-B-3.3,A,-B);
   if(Z===135)sheet(-A,B,A,B+3.3);
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const x=sx>0?A:-A-.53,z=sz>0?B:-B-.53;
     sheet(x,z,x+.53,z+.53)
   }
   if(!asphalt)return;
   const g=new T.BufferGeometry();
   for(const [name,a,n] of [['position',xyz,3],['normal',norm,3],['uv',uv,2],['color',cols,3]])
     g.setAttribute(name,new T.Float32BufferAttribute(a,n));
   g.setIndex(index);
   add(g,asphalt,xf.makeTranslation(X,road,Z))
 }
 // Grated inlet just behind the return, separate from mid-block catch basins.
 function inlet(x,z,ry){
   group(x,0,z,ry,()=>{
     box(0,road+.003,0,.478,.009,.717,joint);
     for(const s of [-1,1]){
       box(.226*s,road+.007,0,.027,.007,.715,iron);
       box(0,road+.007,.344*s,.442,.007,.026,iron)
     }
     for(let i=-5;i<=5;i++)box(0,road+.009,i*.059,.44,.008,.024,iron);
     box(0,road+.01,0,.021,.008,.663,iron)
   })
 }
 function crossing(X,Z){
   const wide=Math.abs(X)>100,A=wide?8.9:4.35,B=Z===10?6.7:5.7;
   carriage(X,Z,A,B);
   // Prince has zebra bars. The south Wooster approach is open stone
   // and a short asphalt return. Cover estimated from the 121 Wooster
   // corner view. Keep the ramp and detectable warning unchanged.
   const wooster=X===-75&&Z===-315;
   if(wooster&&k.roadAssets?.disk){
     const {disk,lids,seam}=k.roadAssets;
     const cap=new T.CircleGeometry(.414,32);
     xf.makeRotationX(-pi/2).setPosition(X-1.47,road+.002,Z+3.397);
     add(cap,seam,xf);
     xf.makeRotationY(.97).multiply(new T.Matrix4().makeRotationX(-pi/2))
       .scale(new T.Vector3(.369,.369,1)).setPosition(X-1.47,road+.006,Z+3.397);
     add(disk[0],lids,xf);
     cap.dispose()
   }
   for(const s of [-1,1]){
     for(const t of [-1,1])corner(X,Z,s,t,A,B,wide?3.3:3.35);
     // Zebra bars are laid in the direction of travel, with room between
     // bars for worn wheel paths. Crosswalks line up with the tactile fields.
     const nx=wide?15:7,nz=B>6?11:9;
     for(let j=0;j<nx;j++){
       const pos=(j-(nx-1)/2)*(2*A-.17)/nx;
       const w=.534+.031*rand(),d=2.964+.063*rand();
       if(wooster&&s===1)rand(); // keep the seeded paint wear of later crossings
       else stripe(X+pos,Z+s*(B+1.795),w,d)
     }
     for(let j=0;j<nz;j++){
       const pos=(j-(nz-1)/2)*(2*B-.19)/nz;
       stripe(X+s*(A+1.795),Z+pos,2.962+.061*rand(),.535+.03*rand())
     }
     if((X===0?s===1:s===-1)||X===-150){
       const span=X===-150?A-.19:A*2-.58;
       stripe(X+(X===-150?s*A*.5:0),Z+s*(B+4.627),span,.37)
     }
     const east=Z===135||Z===-154;
     if(s===(east?-1:1)){
       // The two westbound approaches taper into the archive. The
       // stop bar sits wholly on asphalt as the north curb starts to bend.
       if(window.SohoStreet&&X===160&&!east){
         const prince=Z===-315;
         stripe(X+A+4.679,Z+(prince?.524:.133),.372,2*B-(prince?1.54:.87))
       }else stripe(X+s*(A+4.679),Z,.372,2*B-.63)
     }
   }
   if((X+Z)%3!==0)inlet(X+Math.sign(Z)*(A-.28),Z+(B+.42),0);
 }
 for(const X of streets)for(const Z of avenues){
   if(k.phases)k.phases(()=>crossing(X,Z))
   else crossing(X,Z)
 }
 if(k.phases)k.phases(markRoads)
 else markRoads()
 function markRoads(){
 // Worn, stencilled bicycle and directional arrow. Units here are metres.
 // The nested frame at the call site points local -Z along bicycle travel.
 const symbol=k.tex(192,416,(c,W,H)=>{
   c.fillStyle=c.strokeStyle='#e1dfd2';c.lineJoin='round';c.lineCap='round';
   function path(points,width){
     c.lineWidth=width;c.beginPath();
     for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
     c.stroke()
   }
   for(const x of [48,144]){
     c.lineWidth=9;c.beginPath();c.ellipse(x,316,31,66,0,0,2*pi);c.stroke()
   }
   path([48,316,85,312,130,242,143,316],10);
   path([48,316,70,235,85,312],9);path([70,235,130,242,126,198,145,192],9);
   path([57,221,83,221],10);
   path([96,43,96,145],19);path([40,103,96,36,152,103],18);
   c.globalCompositeOperation='destination-out';
   for(let i=0;i<2470;i++)c.fillRect(W*rand(),H*rand(),.4+rand()*2,.5+rand()*3.3)
 });
 symbol.anisotropy=8;
 const mark=new T.MeshStandardMaterial({map:symbol,color:0xc1bfb9,alphaTest:.31,roughness:.76,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 mark.userData.noShadow=true;
 function cycle(x,z,reverse){
   const m=new T.Matrix4().makeRotationY(reverse?pi:0);
   m.multiply(new T.Matrix4().makeRotationX(-pi/2)).setPosition(x,road+.004,z);
   add(new T.PlaneGeometry(1.088,2.417),mark,m)
 }
 function lane(x,start,end,w,c=white,height=road+.002){
   if(end>start)stripe(x,-(start+end)*.5,w,end-start,c,0,height)
 }
 function skip(x,start,end,period,on,w){
   const count=Math.max(1,Math.ceil((end-start)/period)),space=(end-start)/count;
   for(let i=0;i<count;i++){
     const mid=start+(i+.5)*space,half=Math.min(space*.34,on*.5);
     lane(x,mid-half,mid+half,w)
   }
 }
 for(const roadInfo of k.roads||[]){
   const {street='',ry=0,x,z,length:L,asphalt:A}=roadInfo;
   if(!(L>=9&&A>0))continue;
   const cross=Math.abs(Math.sin(ry))>.95;
   const west=/^West Broadway/i.test(street)||(!cross&&x<-130);
   const broad=/^Broadway/i.test(street)||(!cross&&x>140);
   const spring=/^Spring/i.test(street)||cross&&z===-154;
   const grand=/^Grand/i.test(street)||cross&&z===135;
   const prince=/^Prince/i.test(street)||cross&&z===-315;
   const broome=/^Broome/i.test(street)||cross&&z===10;
   group(x,0,z,ry,()=>{
     const first=2.04,last=L-first;
     if(west){
       for(const s of [-1,1]){
         lane(s*.128,first,last,.109,ochre);
         skip(s*3.465,first,last,10.5,3.17,.106)
       }
     }else if(broad){
       // The offset bus lane has two solid rails. Retain the random draw
       // count of the hand-painted dashes on all the other streets.
       if(window.SohoStreet?.paint&&x===160){
         for(let j=Math.ceil((last-first)/9.5);j>0;j--)rand();
         for(const j of [0,1])skip(j*3.17,first,last,9.5,3.109,.11)
       }else for(const j of [-1,0,1])skip(j*3.17,first,last,9.5,3.109,.11)
     }else if(broome){
       skip(0,first,last,9.75,3.282,.113)
     }else if((grand||prince)&&window.SohoStreet?.cycleWays){
       // The straightened Grand and Prince blocks carry protected
       // lanes. Their green surface, arrows and rails share a binder.
       for(let j=2*(1+2*Math.ceil(5.36/2.05))+Math.max(1,Math.round((last-first)/31));j>0;j--)rand();
     }else if(spring||grand||prince){
       // Conventional curbside parking with a bicycle channel on its traffic side.
       const reverse=prince,s=reverse?1:-1;
       const center=s*(A-2.983);
       for(const t of [-1,1]){
         const x=center+.807*t;
         lane(x,first+5.46,last-5.46,.104);
         skip(x,first,first+5.36,2.05,1.19,.117);
         skip(x,last-5.36,last,2.05,1.19,.117)
       }
       const count=Math.max(1,Math.round((last-first)/31));
       for(let i=0;i<count;i++){
         const u=first+(i+.5)*(last-first)/count;
         if(grand)lane(center,u-2.28,u+2.28,1.38,green,road+.0015);
         cycle(center,-u,reverse)
       }
     }
   })
 }
 }
}

