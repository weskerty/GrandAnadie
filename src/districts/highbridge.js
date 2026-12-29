'use strict'
// High Bridge • station s increases toward the Bronx. See research/highbridge.md.
;(()=>{
 const R=window.Landmarks||={},mid=166,deck=41.8,top=54.5,half=2.78,
   end=423,rx=Math.sin(1.121337),rz=-Math.cos(1.121337)
 const {abs,ceil,floor,min,max,sin,cos,PI,atan2,hypot}=Math
 const rise=(top-deck)/75,run=.36,period=7.6
 const abuts=[1,32,64,208,239,260,281,302,323,344,365,386]
 const stairs=s=>{const d=s+67,i=min(4,max(0,floor(d/period)));return top-rise*(i*15+min(15,max(0,ceil((d-i*period)/run))))}
 function mask(x,z,pad=0){
   x+=2216.781;z+=14378.911
   if(abs(x)>115||abs(z)>82)return false
   const s=x*rx+z*rz,u=abs(x*rz-z*rx)
   return s>=-95-pad&&s<9+pad&&u<(s< -67+pad?11.4:s< -29-pad?2.8:4.5)+pad
 }
 function floorY(x,s){
   if(s< -93.08||s>end)return
   if(s< -92)return abs(x)<2.68?top-.172*ceil((-92-s)/run):undefined
   if(s< -67)return abs(x)<11.2?top:undefined
   if(s< -29)return abs(x)<2.47?stairs(s):undefined
   if(s<0)return abs(x)<3.84?deck:undefined
   if(s<400)return abs(x)<half?deck:undefined
   return abs(x)<8.2?deck:undefined
 }
 function walk(x,z,y){
   const s=mid-z,h=floorY(x,s)
   if(h!==undefined&&(y==null||y>h-.8))return h
 }
 function block(x,z,y){
   const s=mid-z,u=abs(x)
   if(s< -95||s>end+1||u>12)return false
   if(s< -67){
     if(hypot(x-.2,s+80.1)<6.34)return true
     return s>=-92&&(u>10.78||s> -67.39&&u>2.08||s< -91.66&&u>2.5||
       u>9.34&&s> -75.22&&s< -68.87)
   }
   if(s< -29)return u<2.72&&u>2.07
   if(y<deck-.8){
     if(s<=5)return u<3.97
     return u<5.94&&abuts.some(n=>abs(n-s)<(n===64||n===208?5:3.18))
   }
   if(x>1.76&&x<3.2&&(abs(s+8)<.27||abs(s-407)<.27))return true
   if(s<0)return u>3.49&&u<4.2||s>-.43&&u>2.47
   if(s<400)return u>2.47
   return u>7.85||s>end-.35||s<400.4&&u>2.47||u>5.4&&u<6.36&&s>405&&s<416
 }
 const cache=new WeakMap()
 function materials(k){
   if(cache.has(k))return cache.get(k)
   const T=k.T,rnd=k.rng(188300),stone=0xa39c8b,iron=0x242e2e
   const tile=(name,size,span,fn,params={})=>{
     const map=k.tex(size,size,(c,n)=>{
       fn(c,n)
       if(name==='mesh'||name==='rail'||name==='bronze'||name==='plaque')return
       const a=c.getImageData(0,0,n,n)
       let u=1269
       for(let i=0;i<a.data.length;i+=4){
         u=(Math.imul(1664525,u)+1013904223)>>>0
         const lum=(u>>>27)-15
         a.data[i]+=lum;a.data[i+1]+=lum;a.data[i+2]+=lum
       }
       c.putImageData(a,0,0)
     },true)
     if(span){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/span,1/span)}
     const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9,...params})
     m.name='Croton · '+name;return m
   }
   const block=(c,x,y,w,h,r,g,b,t)=>{
     const d=floor((rnd()-.52)*t)
     c.fillStyle='rgb('+(r+d)+','+(g+d)+','+(b+d)+')';c.fillRect(x,y,w,h)
     c.fillStyle='rgba(248,238,218,.38)';c.fillRect(x,y,w,1.4);c.fillRect(x,y,1,h)
     c.fillStyle='rgba(36,24,20,.29)';c.fillRect(x,y+h-1.5,w,1.5);c.fillRect(x+w-1,y,1,h)
   }
   const masonry=tile('granite',512,5.6,(c,n)=>{
     c.fillStyle='#695e51';c.fillRect(0,0,n,n)
     for(let j=0;j<8;j++){
       const row=3+floor(rnd()*3),w=n/row
       let x=-(j%2)*w*.5
       for(let i=0;i<row;i++){
         const l=w*(.82+rnd()*.36)
         let width=i===row-1?n-x-(j%2)*w*.5:l
         if(i===0&&x<0)block(c,n+x,j*64,-x,62,173,160,141,34)
         block(c,x,j*64,width-1.6,62,171,161,144,43)
         x+=width
       }
     }
     for(let i=0;i<7800;i++){c.fillStyle=rnd()>.5?'#efdbb423':'#30231817';c.fillRect(n*rnd(),n*rnd(),rnd()*8,rnd()*3)}
   })
   const brick=tile('Hudson clay',512,3.2,(c,n)=>{
     c.fillStyle='#6c5b51';c.fillRect(0,0,n,n)
     for(let i=-1;i<32;i++)for(let j=-1;j<32;j++){
       const d=(i+j+4)%4
       if(d===0||d===2)block(c,i*16+.5,j*16+.5,d?15:31,d?31:15,164,94+floor(rnd()*15),74,53)
     }
     for(let i=0;i<4600;i++){c.fillStyle=rnd()>.5?'#5a391427':'#ecddc922';c.fillRect(rnd()*n,rnd()*n,rnd()*4,rnd()*5)}
   })
   brick.onBeforeCompile=s=>{
     k.weather?.bind(s,'stone')
     k.night?.ground(s)
   }
   const mesh=tile('mesh',128,.68,(c,n)=>{
     c.strokeStyle='#85918b';c.lineWidth=.87
     for(let i=-1;i<=1;i++)for(let j=0;j<8;j++){
       const x=i*n+j*16
       c.beginPath();c.moveTo(x,0);c.lineTo(x+n,n);c.moveTo(x+n,0);c.lineTo(x,n);c.stroke()
     }
   },{alphaTest:.035,alphaToCoverage:false,transparent:true,opacity:.78,depthWrite:false})
   mesh.forceSinglePass=true
   mesh.userData.noShadow=true
   const rail=tile('rail',256,1,(c,n)=>{
     c.fillStyle='#313938';c.lineWidth=6;c.strokeStyle=c.fillStyle
     for(let i=0;i<6;i++){
       const x=n*(i+.5)/6
       c.fillRect(x-3,0,6,n)
       for(let y of [22,234]){
         c.fillRect(x-6,y-4,12,8)
         c.beginPath();c.arc(x+n/12,y,n/12-2,0,2*PI);c.stroke()
       }
       c.fillRect(x-5,n/2-6,10,12);c.fillStyle='#66716c';c.fillRect(x-3,0,1.3,n);c.fillStyle='#313938'
     }
   },{alphaTest:.35,alphaToCoverage:true})
   const bronze=tile('bronze',256,0,(c,n)=>{
     c.translate(n/2,n/2);c.fillStyle='#554a36';c.strokeStyle='#c1a169';c.lineWidth=3
     for(let r of [126,120,89,83]){c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();c.stroke()}
     c.fillStyle='#c5a979';c.textAlign='center';c.font='bold 21px Georgia'
     let label='THE HIGH BRIDGE   •   CROTON AQUEDUCT   •   '
     for(let i=0;i<label.length;i++){c.fillText(label[i],0,-97);c.rotate(2*PI/label.length)}
     c.font='bold 39px Georgia';c.fillText('1848',0,-19);c.fillRect(-65,-3,130,5)
     for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*24,26,12,-PI,0);c.stroke()}
     for(let i=-2.5;i<3;i++)c.fillRect(i*24-2,26,4,18)
   },{alphaTest:.4,metalness:.36,roughness:.55})
   const plaque=tile('plaque',256,0,(c,n)=>{
     c.fillStyle='#153c33';c.fillRect(0,0,n,n);c.strokeStyle='#e8e2cc';c.strokeRect(6,6,244,244)
     c.fillStyle='#ece8dd';c.textAlign='center';c.font='bold 24px Georgia';c.fillText('THE HIGH BRIDGE',128,44)
     c.font='bold 16px Georgia';c.fillText('CROTON AQUEDUCT',128,69)
     c.lineWidth=3;c.beginPath();c.moveTo(23,108);c.lineTo(233,108);c.stroke()
     for(let i=-3;i<=3;i++){c.beginPath();c.arc(128+i*29,137,14.5,-PI,0);c.stroke();c.fillRect(112+i*29,137,3,21)}
     c.fillRect(228,137,3,21);c.font='bold 22px Georgia';c.fillText('1848',128,199);c.font='15px Arial';c.fillText('NYC PARKS',128,230)
   })
   const m={masonry,brick,mesh,rail,bronze,plaque,stone,iron}
   cache.set(k,m);return m
 }
 function build(k,b,lod){
   const T=k.T,near=lod===0,midrange=lod<=1
   const m=midrange?materials(k):{},stone=m.masonry||0xa19789,iron=0x283030,cap=0xc2b9a7,
     seam=0x675f53,patina=0x495d56,steel=0x485353,rnd=k.rng(1848)
   const box=(x,y,s,w,h,d,c,ry,rx,rz)=>k.box(x,y,mid-s,w,h,d,c,ry,rx,rz)
   const rod=(x,y,s,u,v,t,r,c,n=7)=>k.rod(x,y,mid-s,u,v,mid-t,r,c,n)
   function beam(x,y,s,X,Y,S,width,depth,c){
     const l=hypot(S-s,X-x),yaw=atan2(x-X,S-s)
     box((x+X)/2,(y+Y)/2,(s+S)/2,width,depth,hypot(l,Y-y),c,yaw,atan2(Y-y,l))
   }
   const batches=new Map()
   function face(mat,A,B,C,D,w=1,h=1,u=0,v=0){
     let f=batches.get(mat)
     if(!f)batches.set(mat,f={p:[],uv:[],i:[]})
     const n=f.p.length/3
     for(let [x,y,s] of [A,B,C,D])f.p.push(x,y,mid-s)
     f.uv.push(u,v,u+w,v,u+w,v+h,u,v+h)
     f.i.push(n,n+1,n+2,n,n+2,n+3)
   }
   function finish(){
     for(let [mat,{p,uv,i}] of batches){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(i);g.computeVertexNormals()
       k.add(g,mat);g.dispose()
     }
   }
   function lamp(x,s,y=deck){
     rod(x,y,s,x,y+3.8,s,.065,iron)
     k.night?.light(x,y+3.974,mid-s,0xffe1b2,.96,'path')
     if(near){
       rod(x,y,s,x,y+.6,s,.136,iron);rod(x,y+.1,s,x,y+.22,s,.175,iron)
       for(let a of [.55,.72,3.22,3.45,3.66])rod(x,y+a,s,x,y+a+.075,s,.105,patina)
       rod(x,y+3.68,s,x,y+3.84,s,.151,iron)
       k.sphere(x,y+4.05,mid-s,.215,.295,.215,0xeee4c9)
       for(let a=0;a<6;a++){
         let dx=.205*cos(a*PI/3),dz=.205*sin(a*PI/3)
         rod(x+.66*dx,y+3.8,s+.66*dz,x+dx,y+4.24,s+dz,.013,iron,4)
       }
       rod(x,y+4.24,s,x,y+4.31,s,.257,iron,8);rod(x,y+4.30,s,x,y+4.39,s,.164,patina,8)
       rod(x,y+4.37,s,x,y+4.52,s,.033,iron,6)
     }else box(x,y+4.02,s,.35,.5,.35,0xf2ecd8)
   }
   function bench(x,s,side,y=deck){
     for(let j of [-.7,.7]){
       box(x,y+.245,s+j,.33,.47,.12,iron)
       beam(x+.16*side,y+.25,s+j,x+.34*side,y+.92,s+j,.066,.067,iron)
     }
     for(let j=0;j<4;j++){
       box(x+(j-1.5)*.122,y+.48,s,.11,.062,1.94,0x815537)
       box(x+(.195+j*.025)*side,y+.58+.096*j,s,.065,.085,1.94,0x966c4a,0,0,-side*.235)
     }
   }
   function parapet(x,s,X,S,y=deck){
     const l=hypot(X-x,S-s),n=ceil(l/2.85)
     beam(x,y+.11,s,X,y+.11,S,.32,.225,cap)
     beam(x,y+1.24,s,X,y+1.24,S,.084,.09,iron)
     if(!near)return
     beam(x,y+.28,s,X,y+.28,S,.052,.062,iron)
     face(m.rail,[x,y+.30,s],[X,y+.30,S],[X,y+1.215,S],[x,y+1.215,s],l,1)
     for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+.71,s+(S-s)*i/n,.085,1.09,.085,iron)
   }
   function arcade(){
     // Measured clearances over both carriageways. No column in a traffic lane.
     for(let i=0;i<abuts.length;i++){
       let s=abuts[i],steelEnd=s===64||s===208,r=steelEnd?4.65:3,low=s<2?19:s<33?10:-2
       box(0,(38+low)/2,s,8.14,38-low,2*r,stone)
       if(midrange){
         box(0,(25+low)/2,s,9.16,25-low,2*r+.17,stone)
         box(0,25.18,s,9.54,.49,2*r+.42,cap)
         box(0,25.56,s,9.23,.23,2*r+.21,seam)
         if(low<0){
           box(0,1.56,s,11.76,6.5,2*r+.72,stone)
           box(0,4.91,s,12.1,.42,2*r+1.05,cap)
         }
         for(let side of [-1,1]){
           box(side*4.17,31.8,s,.45,12.41,1.21,stone)
           if(near)box(side*4.42,32.2,s,.062,10.93,.8,0x8e8675)
         }
       }
       const t=abuts[i+1];if(!t||s===64)continue
       const a=s+r,b=t-(t===64?4.65:3),rad=(b-a)/2,c=(a+b)/2,h=36.5-rad,n=near?26:midrange?13:6
       const p=(i,R,x)=>[x,h+R*sin(i*PI/n),c-R*cos(i*PI/n)]
       if(!midrange){
         for(let i=0;i<n;i++){
           const [,y,s]=p(i,rad,0),[,Y,S]=p(i+1,rad,0),L=(y+Y)*.5
           box(0,(38+L)/2,(s+S)/2,8.06,38-L,S-s,stone)
         }
         continue
       }
       for(let j=0;j<n;j++){
         const A=p(j,rad,-4.06),B=p(j+1,rad,-4.06)
         face(stone,A,B,p(j+1,rad,4.06),p(j,rad,4.06),rad*PI/n,8.12,j*rad*PI/n)
         for(let side of [-1,1]){
           const x=side*4.06,P=p(j,rad,x),Q=p(j+1,rad,x)
           face(stone,P,Q,[x,38,Q[2]],[x,38,P[2]],Q[2]-P[2],38-(P[1]+Q[1])*.5,P[2])
           if(near){
             // Individual raised voussoirs, with alternating keystones.
             let x=4.14*side,K=p(j,rad+.48,x),L=p(j+1,rad+.48,x)
             beam(x,K[1],K[2],x,L[1],L[2],.24,j===12||j===13?1.15:.965,[0xc4b7a1,0xb4a78e,0xb7ad9b,0xa69c8d][floor(rnd()*4)])
           }
         }
       }
     }
     // Riveted steel replacement. Arch ribs and lattice stiffeners sit below the pipe chamber.
     const n=near?32:midrange?20:10,from=68.63,to=203.37
     const curve=i=>[from+(to-from)*i/n,35.28-25.3*((i/n-.5)*2)**2]
     for(let i=0;i<n;i++){
       const [s,y]=curve(i),[t,Y]=curve(i+1)
       for(let x of [-3.55,3.55]){
         beam(x,y,s,x,Y,t,.51,2.42,steel)
         if(midrange){
           beam(x,y+1.09,s,x,Y+1.09,t,.95,.22,iron)
           beam(x,y-1.09,s,x,Y-1.09,t,.95,.22,iron)
           box(x,(y+37.8)/2,s,.49,37.8-y,.48,steel)
           if(near){
             box(x,y,s,.74,2.66,.13,iron)
             for(let j=-1;j<=1;j++)box(x+Math.sign(x)*.38,y+j*.85,s,.048,.112,.122,0x756e60)
             if(y<33||Y<33)beam(x,y+1,s,x,37.56,t,.17,.24,steel)
           }
         }
       }
       if(midrange){
         beam(-3.6,y+.32,s,3.6,Y+.32,t,.21,.18,steel)
         beam(3.6,y+.18,s,-3.6,Y+.18,t,.21,.18,steel)
         box(0,y,s,7.22,.43,.33,iron)
         if(near){box(0,37.24,s,7.92,.66,.32,steel);beam(-3.6,37.79,s,3.6,37.79,t,.2,.18,iron)}
       }
     }
     box(0,39.65,136,7.66,3.55,135,steel)
     if(midrange)for(let x of [-3.91,3.91]){
       for(let h of [37.97,40.89])box(x,h,136,.24,.27,134.8,iron)
       if(near)for(let i=0;i<64;i++)box(x,39.42,69+i*2.10,.19,2.76,.081,iron)
     }
     for(let [u,v] of [[-29,68.63],[203.37,400]]){
       box(0,39.61,(u+v)/2,8.15,3.34,v-u,stone)
       if(midrange){
         box(0,38.24,(u+v)/2,8.49,.35,v-u,cap)
         for(let x of [-4.09,4.09])box(x,40.93,(u+v)/2,.16,.13,v-u,seam)
       }
     }
   }
   function bridge(){
     box(0,deck-.44,200,8.24,.69,400,cap)
     if(!midrange)return
     box(0,deck-.054,200,5.68,.108,400,m.brick)
     for(let side of [-1,1]){
       const x=side*2.86
       box(3.45*side,deck-.018,200,1.24,.153,400,stone)
       box(3.82*side,deck+.04,200,.51,.24,400,cap)
       box(x,deck+.1,200,.32,.26,400,cap)
       box(x,deck+1.245,200,.099,.089,400,iron)
       for(let [X,Y] of [[3.26,2.68],[2.94,3.03]])box(X*side,deck+Y,200,.056,.054,400,steel)
       if(near){
         box(x,deck+.322,200,.064,.057,400,iron)
         box(x,deck+1.012,200,.056,.044,400,iron)
         face(m.rail,[x,deck+.344,0],[x,deck+.344,400],[x,deck+1.209,400],[x,deck+1.209,0],400,1)
         for(let [[a,y],[b,Y]] of [[[3.44,.089],[3.44,2.23]],[[3.44,2.23],[3.26,2.68]],[[3.26,2.68],[2.94,3.03]]]){
           face(m.mesh,[a*side,deck+y,0],[a*side,deck+y,400],[b*side,deck+Y,400],[b*side,deck+Y,0],400,hypot(a-b,y-Y))
         }
       }
       for(let j=0;j<=128;j+=near?1:4){
         let s=400*j/128
         box(3.44*side,deck+1.146,s,.065,2.244,.084,steel)
         if(near){
           beam(3.44*side,deck+2.23,s,3.26*side,deck+2.68,s,.084,.068,steel)
           beam(3.26*side,deck+2.68,s,2.94*side,deck+3.03,s,.084,.068,steel)
           box(x,deck+.766,s,.092,1.115,.097,iron)
           box(x,deck+1.223,s,.127,.195,.13,iron)
           box(x,deck+.33,s,.146,.24,.15,iron)
           box(x,deck+1.341,s,.099,.057,.098,patina)
           if(j<128)box(side*2.684,deck+.105,s,.036,.216,.016,seam)
         }
       }
     }
     for(let j=0;j<24;j++)lamp(j%2?2.898:-2.898,(j+.5)*400/24)
     if(near){
       for(let i=0;i<12;i++){
         const s=9+i*34.5
         k.plane(0,deck+.006,mid-s,.835,.835,m.bronze,0,-PI/2)
       }
       for(let i=0;i<2;i++){
         let s=i?398:2
         for(let x of [-3.05,3.05]){box(x,deck+1.47,s,.245,2.94,.24,iron);box(x,deck+3.01,s,.323,.164,.34,steel)}
         for(let x of [-2.61,2.61])box(x,deck+.49,s,.101,.99,.108,iron)
       }
     }
   }
   function approaches(){
     box(0,33.51,-14.5,7.99,15.92,29,stone)
     box(0,deck-.193,-14.5,7.95,.386,29,stone)
     box(0,top-4.52,-79.5,22.4,9.04,25,stone)
     for(let i=0;i<3;i++)box(0,top-.172*(i+1)-.45,-92-(i+.5)*run,5.36,.9,run,stone)
     box(0,21.61,411.5,16.4,40.38,23,stone)
     box(0,18.22,393,8.17,39.43,14,stone)
     if(midrange){
       for(let side of [-1,1]){
         parapet(side*3.78,-29,side*3.78,0)
         parapet(side*3.78,0,side*2.98,0)
         parapet(side*3.78,-29,side*2.41,-29)
         parapet(side*10.99,-91.82,side*10.99,-67.18,top)
         parapet(side*10.99,-91.82,side*2.73,-91.82,top)
         parapet(side*10.99,-67.18,side*2.374,-67.18,top)
         parapet(side*7.99,400.26,side*2.96,400.26)
         parapet(side*7.99,400.26,side*7.99,422.75)
         lamp(side*3.52,-15.5)
         lamp(side*9.8,-69.2,top)
         lamp(side*7.38,402);lamp(side*7.38,421)
         if(near){
           for(let s of [406.4,409.3,412.2,415.1])bench(5.9*side,s,side)
           for(let s of [-71,-74])bench(9.94*side,s,side,top)
           if(side>0)for(let s of [-8,407]){
             box(side*2.48,deck+.82,s,.062,1.65,.061,iron)
             box(side*2.48,deck+1.43,s,1.09,1.09,.085,iron)
             k.plane(side*2.48,deck+1.43,mid-s+.044,1.04,1.04,m.plaque)
             k.plane(side*2.48,deck+1.43,mid-s-.044,1.04,1.04,m.plaque,PI)
           }
         }
         // Gatehouse seating ledge, string courses and maintenance recesses.
         for(let y of [30.4,36.1,40.33])box(side*4.09,y,-8.4,.36,.36,10.3,cap)
         for(let i=0;i<3;i++){
           let s=-5.1-3.34*i
           box(side*4.14,33.2,s,.39,4.85,2.77,stone)
           box(side*4.347,33.07,s,.097,3.1,1.56,iron)
           if(near)for(let j=-3;j<=3;j++)box(side*4.418,33.1,s+j*.201,.05,3.15,.056,steel)
         }
       }
       parapet(-7.95,422.8,7.95,422.8)
     }
     for(let i=0;i<5;i++){
       const s=-67+i*period,H=top-15*rise*i
       if(midrange){
         for(let j=0;j<15;j++){
           const y=H-(j+1)*rise,t=s+(j+.5)*run
           box(0,y-4,t,4.97,8,run,stone)
           box(0,y-.043,t+.015,4.99,.084,run+.042,cap)
         }
         box(0,H-15*rise-4,s+6.5,4.97,8,2.2,stone)
         for(let x of [-2.32,2.32]){
           beam(x,H+1.02,s,x,H+1.02-15*rise,s+5.4,.065,.067,iron)
           beam(x,H+.36,s,x,H+.36-15*rise,s+5.4,.045,.047,iron)
           box(x,H+1.02-15*rise,s+6.5,.064,.069,2.2,iron)
           for(let j=0;j<=3;j++)box(x,H+.449-j*5*rise,s+1.8*j,.071,1.208,.073,iron)
         }
       }else box(0,H-4.9,s+3.8,4.97,8,7.6,stone,0,-.322)
     }
   }
   function tower(){
     // Octagonal stone shaft and eight Romanesque belfry elevations.
     const x=.2,s=-80.11,H=top,green=0x42625f,aged=0x698179
     function ring(y,Y,r,R,c){
       const g=new T.CylinderGeometry(R,r,Y-y,8,1,false,.025)
       const uv=g.attributes.uv
       if(c===stone&&midrange){
         for(let i=0;i<18;i++)uv.setXY(i,uv.getX(i)*3.06*(R+r),uv.getY(i)*(Y-y))
       }
       k.add(g,c,new T.Matrix4().makeTranslation(x,H+(Y+y)*.5,mid-s));g.dispose()
     }
     ring(-.1,1.03,6.12,6.12,seam);ring(.9,8.75,5.8,5.62,stone)
     ring(8.74,39.8,5.6,4.68,stone)
     ring(39.75,47.27,5.22,5.22,stone)
     ring(47.25,54.6,5.76,1.45,green)
     ring(54.5,56.71,1.43,1.41,iron)
     ring(56.68,60.12,1.74,.1,aged)
     rod(x,H+60,s,x,H+61.94,s,.073,iron)
     if(!midrange)return
     for(let [y,r,h,c] of [[1,6.18,.37,cap],[7.9,5.83,.28,cap],[8.33,5.81,.21,seam],[8.51,5.91,.32,cap],[9.1,5.72,.22,cap],[35.17,4.99,.25,cap],[38.24,5.12,.27,cap],[38.52,5.31,.63,stone],[39.29,5.57,.33,cap],[39.61,5.62,.34,seam],[40,5.54,.23,cap],[45.92,5.39,.29,cap],[46.32,5.53,.58,stone],[46.97,5.86,.39,seam],[47.38,5.77,.21,aged],[54.5,1.74,.27,aged],[56.48,1.73,.26,green]])ring(y,y+h,r,r,c)
     rod(x-.87,H+61.28,s,x+.87,H+61.28,s,.066,iron)
     k.sphere(x,H+60.3,mid-s,.232,.246,.232,0xb99e5b)
     for(let i=0;i<8;i++){
       const a=(i+.5)*PI/4+.025,b=a-PI/8
       rod(x+1.35*sin(b),H+54.6,s-1.35*cos(b),x+1.35*sin(b),H+56.72,s-1.35*cos(b),.109,aged)
       rod(x+5.77*sin(b),H+47.45,s-5.77*cos(b),x+1.47*sin(b),H+54.58,s-1.47*cos(b),.069,aged)
       k.group(x,H,mid-s,a,()=>{
         const arch=(u,y,z,w,h,glass,trim)=>{
           const r=w/2,Y=y+h
           k.box(u,y+h/2,z,w,h,.147,glass)
           for(let sign of [-1,1]){
             k.box(u+sign*(r+.125),y+h/2,z+.04,.247,h,.212,trim)
             k.box(u+sign*(r+.125),Y,z+.074,.344,.246,.25,cap)
           }
           k.box(u,y-.079,z+.08,w+.55,.16,.36,cap)
           const N=near?11:5
           for(let j=0;j<N;j++){
             const a=PI*(j+.5)/N,c=cos(a),d=sin(a)
             k.box(u+(r+.121)*c,Y+(r+.121)*d,z+.048,.264,(r+.13)*PI/N,.225,j===5?cap:trim,0,0,a)
           }
           k.rod(u,Y,z-.071,u,Y,z+.068,r,glass,near?22:10)
         }
         arch(0,40.42,4.83,2.02,3.64,iron,cap)
         if(near)for(let j=0;j<21;j++)k.box(0,40.59+.201*j,4.936,j<18?1.99:1.62,.077,.12,0x515c54,0,-.25)
         for(let q of [-1,1])k.box(q*1.79,43.38,4.877,.364,6.09,.24,stone)
         if(near){
           for(let j=-2;j<=2;j++)k.box(j*.70,46.72,5.124,.32,.46,.362,cap)
           for(let h of [12,18,24,30,36]){
             if((i+floor(h/6))%3!==0)continue
             arch(0,h,(5.62-.030*(h-8.7))*.924,.42,1.18,iron,0xc7b99e)
           }
           arch(0,1.37,5.35,1.81,3.98,i===3||i===4?0x443329:iron,0xbcb099)
           for(let j=-3;j<=3;j++)k.box(j*.231,3.35,5.447,.033,3.92,.053,0x555249)
           for(let q of [-1,1]){
             k.box(1.85*q,4.7,5.244,.57,6.31,.356,stone)
             k.box(1.85*q,7.54,5.32,.76,.293,.446,cap)
           }
           k.box(0,6.86,5.317,.597,.313,.18,cap)
         }
       })
     }
   }
   function eastBank(){
     if(!midrange)return
     // Model a short rocky bluff beyond the end plaza. The outer-borough
     // survey here is scenic; it does not supply Manhattan's walkable terrain.
     const n=18
     const point=(i,j)=>{
       const a=2*PI*i/n,d=[13,26,44,68][j]*(1+.09*sin(5*a+.3*j))
       return [d*sin(a),[40.91,35,22,-2][j]+(j?2.3*cos(3*a):0),419+d*cos(a)*.87]
     }
     for(let i=0;i<n;i++)for(let j=0;j<3;j++)face(stone,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),13,13)
     // Reuse the city's distant crown atlas. The landmark owns independent
     // instance matrices and a tiny vertex buffer, never the forest resources.
     const trees=k.world?.motion.t
     if(!trees)return
     const buffer=new T.Group(),rows=[],bases=[],q=new T.Matrix4()
     for(let j=0;j<137;j++){
       const x=(13+34*rnd())*(j%2?-1:1),s=392+rnd()*62
       const h=39-(hypot(x,s-419)-13)*.74
       const [X,Z]=CityGeo.rotate(x,mid-s,b.ry)
       rows.push([b.x+X,b.z+Z,.28+.44*rnd(),j%5,0]);bases.push(h)
     }
     trees.tile(rows,buffer,1)
     try{
       for(let o of buffer.children){
         const clone=o.clone();clone.geometry=o.geometry.clone()
         clone.geometry.addEventListener('dispose',()=>clone.dispose())
         for(let j=0;j<clone.count;j++){
           clone.getMatrixAt(j,q);q.elements[13]=bases[j];clone.setMatrixAt(j,q)
         }
         clone.computeBoundingSphere();clone.visible=true;k.parent.add(clone)
       }
     }finally{trees.dispose(buffer)}
   }
   k.group(b.x,0,b.z,b.ry,()=>{arcade();bridge();approaches();tower();eastBank();finish()})
 }
 R.highbridge={
   label:'The High Bridge',absoluteY:true,lon:-73.929726205484,lat:40.84228119928504,
   rainDeck:(u,z)=>walk(u,z,99),
   north:96.84299133164411,mid,w:52,depth:528,h:117,bins:['1089162','1089159'],ignoreBins:['1089162','1089159'],
   maskTree:(x,z)=>mask(x,z,3.1),maskFurniture:(x,z)=>mask(x,z,.55),
   maskTrail(x,z){
     x+=2216.781;z+=14378.911
     const s=x*rx+z*rz
     return s>6&&s<422&&abs(x*rz-z*rx)<4.25
   },walk,block,build
 }
 // Northern sight lines. Highway decks are scenic and do not capture feet or
 // compete with pedestrian or road traffic on the Harlem River Drive below.
 function motorway(H){
   const n=H?4:3,x=H?-2137:-2149.26,z=H?-14817.3:-14956.75,kz=H?.255:.034,dx=1/hypot(1,kz),dz=-kz*dx
   const west=H?-290:-282,east=H?298:307,W=H?19.9:12.9,base=H?41.1:44.2,slope=H?0:.001
   const piers=H?[[-163,-22.6,22.6],[-214,-20,16.85]]:[[-163,-12,13],[-203,-12.7,13.8],[-231,-13.9,14.8]]
   const westEnd=H?-108:-111,matCache=new WeakMap()
   function maskRoad(X,Z){
     X-=x;Z-=z
     return abs(X*dz-Z*dx)<(H?28:16)&&X*dx+Z*dz>westEnd&&X*dx+Z*dz<425
   }
   function height(s){
     return base+slope*s-.00048*max(0,s-165)**2-(H?.000258:.000032)*max(0,-s-145)**2
   }
   function cars(k,b){
     if(!k.time||!k.parent?.isObject3D)return
     const T=k.T
     let m=matCache.get(k)
     if(!m){
       m=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.13})
       m.name='Harlem River · '+(H?'I-95':'Washington')+' lanes'
       m.onBeforeCompile=sh=>{
         sh.uniforms.clock=k.time
         sh.vertexShader='uniform float clock; attribute vec4 flow, hue;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
           float signD=sign(flow.w), t=mod(clock*flow.w+flow.y,flow.z);
           float s=t-192.;
           float fade=smoothstep(0.,19.,min(t,flow.z-t));
           float q=s-position.z*signD*hue.w*fade;
           float y=${base.toFixed(3)}+q*${slope.toFixed(4)}-.00048*pow(max(0.,q-165.),2.)-${H?'.000258':'.000032'}*pow(max(0.,-q-145.),2.);
           vec3 transformed=vec3(position.x*signD*fade+flow.x,position.y*fade+y,-q);
           if(color.r>.99&&color.b>.98)vColor.rgb*=hue.rgb;
         `).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal.xz*=sign(flow.w);')
       }
       m.customProgramCacheKey=()=>H?'hamilton_lanes_1':'washington_lanes_1'
       matCache.set(k,m)
     }
     const p=[],c=[],idx=[],info=[],hue=[],rnd=k.rng(H?513:49),g=new T.InstancedBufferGeometry()
     function face(a,b,c0,d,paint){
       const j=p.length/3,v=new T.Color(paint).toArray()
       for(let pt of [a,b,c0,d]){p.push(...pt);c.push(...v)}
       idx.push(j,j+1,j+2,j,j+2,j+3)
     }
     const white=0xffffff,glass=0x293840,dark=0x191c1c
     for(let i of [-1,1]){
       face([.902*i,.14,-2.21*i],[.902*i,.14,2.21*i],[.89*i,.85,2.17*i],[.89*i,.85,-2.17*i],white)
       face([-.902*i,.14,-2.21*i],[.902*i,.14,-2.21*i],[.89*i,.85,-2.17*i],[-.89*i,.85,-2.17*i],white)
       face([.89*i,.85,-1.36*i],[.89*i,.85,1.36*i],[.71*i,1.5,.93*i],[.71*i,1.5,-.93*i],glass)
       face([-.89*i,.85,-1.36*i],[.89*i,.85,-1.36*i],[.71*i,1.5,-.93*i],[-.71*i,1.5,-.93*i],glass)
       face([-.89*i,.85,-2.17*i],[.89*i,.85,-2.17*i],[.89*i,.85,-1.36*i],[-.89*i,.85,-1.36*i],white)
       for(let j of [-1,1]){
         const u=.585*j
         face([u-.217*i,.58,-2.21*i],[u+.217*i,.58,-2.21*i],[u+.217*i,.775,-2.21*i],[u-.217*i,.775,-2.21*i],i>0?0xfdfadc:0xcb1912)
         const v=j*1.39
         face([.912*i,.013,v-.32*i],[.912*i,.013,v+.32*i],[.912*i,.54,v+.32*i],[.912*i,.54,v-.32*i],dark)
       }
     }
     face([-.71,1.5,-.93],[.71,1.5,-.93],[.71,1.5,.93],[-.71,1.5,.93],white)
     face([-.94,.041,-2.24],[.94,.041,-2.24],[.94,.041,2.24],[-.94,.041,2.24],dark)
     const colors=[0x1b1b1a,0xc3c4c5,0x832324,0xe3e5df,0x75818b,0x222328,0xdddddf,0x344551,0x1a1d22,0xc3c5bc,0xd3a02a]
     for(let dir of [-1,1])for(let i=0;i<n;i++){
       const speed=dir*((H?19:13)-i*1.42+rnd()),span=434,phase=rnd()*span,number=13+i*2
       for(let j=0;j<number;j++){
         if(rnd()<.16)continue
         const shift=(H?3.34:2.26)+3.37*i
         info.push(dir*shift,phase+span*(j+rnd()*.52)/number,span,speed)
         hue.push(...new T.Color(colors[floor(colors.length*rnd())]).toArray(),.895+rnd()*.32)
       }
     }
     // Double-sided sheet pairs avoid separate wheel solids at this distance.
     m.side=T.DoubleSide
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
     g.setIndex(idx);g.computeVertexNormals();g.instanceCount=info.length/4
     g.setAttribute('flow',new T.InstancedBufferAttribute(new Float32Array(info),4))
     g.setAttribute('hue',new T.InstancedBufferAttribute(new Float32Array(hue),4))
     g.boundingSphere=new T.Sphere(new T.Vector3(0,base,-25),224)
     const mesh=new T.Mesh(g,m)
     mesh.position.set(b.x,0,b.z);mesh.rotation.y=b.ry;mesh.receiveShadow=true
     mesh.name=m.name;k.parent.add(mesh)
   }
   function build(k,b,lod){
     const near=lod===0,detail=lod<=1,stone=detail?materials(k).masonry:0xa39b8b
     const iron=H?0x607673:0x757860,black=0x353d3b,stoneTrim=0xafa796,concrete=0xb5b1a6
     const box=(x,y,s,w,h,d,c,rx=0)=>k.box(x,y,-s,w,h,d,c,0,rx)
     function beam(x,s,t,y,Y,w,h,c){
       box(x,(y+Y)*.5,(s+t)*.5,w,h,hypot(t-s,Y-y),c,atan2(Y-y,t-s))
     }
     function post(x,s,y,Y,w,d,c){if(Y>y)box(x,(y+Y)/2,s,w,Y-y,d,c)}
     function road(){
       const phases=near?44:detail?25:10
       for(let j=0;j<phases;j++){
         const s=west+(east-west)*j/phases,t=west+(east-west)*(j+1)/phases,y=height(s),Y=height(t)
         beam(0,s,t,y-.57,Y-.57,W*2,1.14,detail?0x646465:0x797878)
         if(!detail)continue
         beam(0,s,t,y+.46,Y+.46,.73,.94,concrete)
         for(let sign of [-1,1]){
           beam(sign*(W-.33),s,t,y+.432,Y+.432,.66,.889,concrete)
           beam(sign*(W-.33),s,t,y+1.08,Y+1.08,.096,.124,black)
           beam(sign*(W-1.2),s,t,y-1.79,Y-1.79,.58,1.56,iron)
           beam(sign*(H?1.52:.51),s,t,y+.013,Y+.013,.138,.025,0xe3b754)
           beam(sign*(H?16.29:10.96),s,t,y+.018,Y+.018,.153,.029,0xe2e0d4)
         }
       }
       if(detail){
         for(let sign of [-1,1])for(let s=west+10;s<east-4;s+=11.36){
           const y=height(s),Y=height(s+3.14)
           for(let i=1;i<n;i++)beam(sign*((H?1.65:.59)+3.37*i),s,s+3.14,y+.024,Y+.024,.125,.037,0xeeeae4)
         }
         for(let side of [-1,1])for(let s=west+21;s<east;s+=43){
           const x=side*(W-.34),y=height(s)
           post(x,s,y+.91,y+8.64,.117,.117,black)
           k.rod(x,y+8.46,-s,x-side*2.67,y+9.2,-s,.065,iron,4)
           box(x-side*2.8,y+9.21,s,.916,.18,.35,black)
           k.night?.light(x-side*2.8,y+9.044,-s,0xffe1b2,1.03,'highway')
         }
       }
     }
     function steelArch(a,b){
       const N=near?26:detail?17:9,A=H?9:14,Y=H?34.53:38.76
       const nodes=i=>[a+(b-a)*i/N,Y-(Y-A)*(2*i/N-1)**2]
       const ribs=near?(H?[-16.9,-4.4,4.4,16.9]:[-11.45,-6.72,6.72,11.45]):[1.6-W,W-1.6]
       for(let i=0;i<N;i++){
         const [s,y]=nodes(i),[t,q]=nodes(i+1)
         for(let x of ribs){
           beam(x,s,t,y,q,H?1.7:1.23,H?4.72:3.09,iron)
           if(!detail)continue
           if(near||abs(x)>W-4){
             const d=H?2.25:1.44
             for(let h of [-d,d])beam(x,s,t,y+h,q+h,H?2.11:1.62,.324,black)
             if(i%2===0)beam(x,s,t,y+.6,height(t)-1.96,.27,.37,iron)
           }
           post(x,s,y+1.2,height(s)-1.14,.692,.71,iron)
         }
         if(detail&&i%2===0){
           box(0,y+.32,s,W*2-2.4,.7,.68,iron)
           k.rod(W-2,y,-s,2-W,q,-t,.22,black,4)
           box(0,height(s)-1.53,s,W*2-.34,1.15,1.15,black)
         }
       }
     }
     function pier(s){
       const m=H?concrete:stone,h=height(s)
       post(0,s,-3,h-1.17,2*W-.25,8.83,m)
       if(!detail)return
       box(0,2.6,s,2*W+2.1,5.8,10.8,m)
       for(let d of [6.25,h-3.45,h-2.49])box(0,d,s,W*2+1.44,.59,9.53,stoneTrim)
       for(let side of [-1,1]){
         const x=side*(W+.12)
         for(let a of [-3.5,3.5])post(x,s+a,3,h-.15,.81,1.26,m)
         if(!H){post(x,s,h-.18,h+2.2,1,8,m);box(x,h+2.3,s,1.2,.42,8.35,stoneTrim)}
       }
     }
     function viaduct(){
       // Paired feet centred inside the surviving verge islands.
       for(let [s,L,R] of piers){
         const y=height(s)-2.45
         for(let x of [L,R]){
           post(x,s,(k.height?.(b.x+dx*s-dz*x,b.z+dz*s+dx*x)??1)-2.97,y,1.57,2.16,H?concrete:stone)
         }
         box((L+R)/2,y,s,R-L+1.82,2.46,3.3,H?concrete:stone)
       }
       const a=H?-91:-97,t=a+155
       if(H){
         pier(a-4.36);pier(a+169+4.36);steelArch(a,a+169)
         for(let s of [135,185,245,288])pier(s)
       }else{
         pier(a-4.36);pier(t+4.36);pier(t+168.07)
         steelArch(a,t);steelArch(t+8.72,t+163.72)
         if(detail){
           // Recessed masonry approach arches flanking the old steel pair.
           const ends=[-253,-231,-203,-163,a-5]
           for(let j=1;j<ends.length;j++){
             const s=ends[j-1],S=ends[j],r=(S-s-3.12)*.5,y=height(s)-4.34-min(r,15)
             for(let x of [-11.88,11.88]){
               const n=near?16:9
               for(let i=0;i<n;i++){
                 const d=i*PI/n,e=(i+1)*PI/n
                 const u=(s+S)*.5-r*cos(d),v=(s+S)*.5-r*cos(e),q=y+min(r,15)*sin(d),Q=y+min(r,15)*sin(e)
                 beam(x,u,v,q,Q,1.68,2.25,stone)
                 post(x,u+.5*(v-u),(q+Q)*.5,height(u)-1.17,1.39,v-u,stone)
               }
             }
           }
         }
         for(let s of [262,299])pier(s)
       }
     }
     k.group(b.x,0,b.z,b.ry,()=>{
       road();viaduct()
       // Short landscaped approach slopes close against the coarser Bronx relief.
       for(let x of [1-W,W-1])box(x,height(east)-7.9,east+5,3.5,15.72,12,stone)
       box(0,height(east)*.5-.74,east+4,2*W+2.52,height(east)+.91,11,stone)
     })
     if(detail)cars(k,b)
   }
   return {label:H?'Alexander Hamilton Bridge':'Washington Bridge',absoluteY:true,bins:[],w:H?51:34,depth:630,h:56,
     lon:H?-73.92808053897974:-73.9273113136147,lat:H?40.845397063707686:40.8465139685116,
     north:H?108.28956197316099:120.64780744722202,mid:0,maskRoad,piers,build,
     rainDeck(u,v){if(abs(u)<=W&&-v>=west&&-v<=east)return height(-v)},
     block(u,v,y){
       return v>144&&v<240&&y<height(-v)-1&&piers.some(([s,l,r])=>abs(s+v)<1.28&&min(abs(u-l),abs(u-r))<1)
     }}
 }
 R.hamilton=motorway(true)
 R.washingtonBridge=motorway(false)
})()
