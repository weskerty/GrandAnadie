// Woolworth Arcade. Original painted work and view-dependent materials.
// See research/woolworth.md for the architectural references.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,floor,PI:pi}=Math
const tau=pi*2
// World-space highlights use the measured positions of the great lights,
// coffer downlights, pale clerestories and elevator annunciators. The same
// shader serves all of the bronze and stone. It needs no screen texture or
// second scene render and remains stable while walking up both flights.
function paint(k,m,local,color,gloss=0,kind=0,map=null,level=1){
   const T=k.T
   const mat=new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
   mat.color.multiplyScalar(level)
   mat.userData.noShadow=true
   mat.userData.localOrigin=true
   mat.customProgramCacheKey=()=>'Civic • Woolworth 1913 • marble and bronze 1'
   mat.onBeforeCompile=s=>{
      s.uniforms.woolLocal={value:local}
      s.uniforms.woolFinish={value:new T.Vector2(gloss,kind)}
      s.uniforms.woolCloud={value:m.cloud}
      const head='uniform mat4 woolLocal; varying vec3 wP; varying vec3 wN;\n'
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         wP=(woolLocal*modelMatrix*vec4(position,1.)).xyz;
         wN=mat3(woolLocal)*normal;
      `)
      s.fragmentShader=head+`
         uniform vec2 woolFinish;
         uniform sampler2D woolCloud;
         float woolHash(vec2 p){
            vec3 n=fract(p.xxy*vec3(.10783,.10317,.09713));
            n+=dot(n,n.yzx+31.19);
            return fract((n.x+n.y)*n.z);
         }
         float wRamp(float a,float b,float r){return 1.-smoothstep(a,b,r);}
         float wLight(float d){return 1./(1.+d*d);}
         float wBox(vec2 r,vec2 shape,float blur){
            vec2 l=smoothstep(shape-vec2(blur),shape+vec2(blur),abs(r));
            return (1.-l.x)*(1.-l.y);
         }
         vec3 wPattern(vec3 p,vec3 n,float floorTile){
            // Corner piers are exactly 45° to the two wings. Don't
            // alternate the marble grain as normals round across that tie.
            vec2 uv=abs(n.y)>.62?p.xz:vec2(abs(n.x)>abs(n.z)+.012?p.z:p.x,p.y);
            vec2 tile=floorTile>.5?(uv+vec2(.45,.45))/.90:uv/vec2(1.233,1.015);
            vec2 cell=floor(tile);
            vec2 s=abs(fract(tile+.5)-.5);
            float hash=woolHash(cell);
            vec2 blur=max(fwidth(tile),vec2(.0001));
            vec2 f=smoothstep(0.002*vec2(1.),vec2(.006)+blur*.61,s);
            float grout=1.-f.x*f.y;
            vec2 q=uv;
            if(floorTile>.5)q+=woolHash(cell+9.)*.88;
            float v=texture2D(woolCloud,q*.278).r;
            float k=texture2D(woolCloud,vec2(q.y*.841+q.x*.338,-q.x*.877)).g;
            float a=texture2D(woolCloud,q*vec2(.116,.271)+vec2(.451,.614)).b;
            float vein=1.-smoothstep(.007,.098,abs(v*.631+.369*k-.317));
            float frost=1.-smoothstep(.011,.128,abs(v*.67+.33*k-.297+.052*a));
            float web=1.-smoothstep(.0027,.018,abs(v*.671+.329*k-.314+.048*(a-.5)));
            float cloud=texture2D(woolCloud,vec2(q.x-.31*q.y,q.y+.12*q.x)*.741).r;
            vec3 base=vec3(.58+.29*v+.29*k+.153*a+hash*.126+.143*cloud);
            base*=mix(vec3(1.),vec3(1.146,1.18,1.21),frost*.665);
            base*=mix(vec3(1.),vec3(.389,.371,.328),vein*.433+web*.433);
            base*=1.-grout*.218;
            if(floorTile>.5){
               float diamond=wRamp(.105,.119+.81*max(blur.x,blur.y),s.x+s.y);
               base=mix(1.+.625*(base-1.),vec3(.092,.046,.034),diamond);
            }
            return base;
         }
         // Rays reflected from the pavement intersect the *ceiling*, not
         // a second copy of the floor textures. Hold the borders soft.
         vec3 wGlare(vec3 p,vec3 r){
            vec2 h=p.xz+r.xz*(10.77-p.y)/max(.035,r.y);
            vec2 windowUV=h-vec2(-7.16,0.);
            vec2 row=abs(fract(windowUV/vec2(1.155,1.136)+.5)-.5);
            float sky=wBox(windowUV,vec2(5.13,2.36),.335);
            float strip=wBox(windowUV,vec2(6.48,3.731),.27)-sky;
            float bulb=wLight(51.*length(row));
            float light=sky*(.293+.24*smoothstep(.015,.174,min(row.x,row.y)))+strip*(.081+bulb*1.711);
            vec2 c=vec2(abs(h.x-9.914),abs(h.y));
            float barrel=wBox(c,vec2(10.27,2.513),.581);
            float rib=wLight((abs(fract(c.x/3.381+.5)-.5)) * 17.);
            light+=barrel*(.134+.116*rib+.215*wLight(8.*(c.y-2.04)));
            vec2 v=p.xy+r.xy*(sign(r.z)*(p.x<-.41?3.62:2.39)-p.z)*sign(r.z)/max(.053,abs(r.z));
            vec2 w=p.zy+r.zy*(sign(r.x)*2.421+9.914-p.x)*sign(r.x)/max(.053,abs(r.x));
            vec2 u=abs(p.z)>2.387&&p.x>7.28?w:v;
            float bay=abs(fract(u.x/1.942+.5)-.5);
            float lamps=wLight(5.44*(u.y-3.058))*wLight((bay-.28)*13.);
            float bars=wLight(41.*bay)*wRamp(5.56,8.42,u.y);
            float bank=wBox(v-vec2(-7.08,6.35),vec2(6.189,1.468),.483);
            float a=max(.06,abs(r.x)),depth=((r.x<0.?-14.548:21.149)-p.x)*sign(r.x)/a;
            vec2 e=p.zy+depth*r.zy;
            float end=wBox(e-vec2(0.,6.29),vec2(2.126,1.847),.525)*smoothstep(.1,1.,depth);
            vec3 glimpse=vec3(1.,.84,.62)*(light+lamps*.412+bars*.201+bank*.198);
            glimpse+=vec3(.721,.878,1.)*end*.348;
            return glimpse;
         }
         vec3 wRoom(vec3 raw){
            float gloss=woolFinish.x,kind=woolFinish.y;
            vec3 p=wP,n=normalize(wN);
            vec3 eye=(woolLocal*vec4(cameraPosition,1.)).xyz;
            vec3 v=normalize(eye-p);
            vec3 r=reflect(-v,n);
            float incidence=abs(dot(v,n));
            float fres=pow(1.-min(1.,incidence),3.);
            float court=wBox(p.xz-vec2(-7.16,0.),vec2(6.98,3.84),.439);
            vec2 a=vec2(abs(p.x-9.914),abs(p.z));
            float crossAxis=min(a.x,a.y);
            float corner=max(0.,max(2.479-a.y,2.437-a.x));
            float floorLevel=abs(p.y-4.572)<.73?4.572:0.;
            float footing=smoothstep(-.082,.522,abs(p.y-floorLevel));
            float edge=smoothstep(-.081,.74,mix(corner,3.819-a.y,court));
            float sky=wBox(p.xz-vec2(-7.24,0.),vec2(5.324,2.03),1.651);
            float aisle=wBox(p.xz-vec2(10.49,0.),vec2(10.63,2.65),.24);
            float direct=dot(n,normalize(vec3(4.67,8.45,-2.71)));
            vec3 light=vec3(.459,.391,.332)*(.771+.113*direct-.165*n.x+.083*n.z);
            light+=vec3(1.,.89,.741)*(.166*sky+.102*court+.19*footing+.059*edge);
            light+=vec3(.15,.173,.207)*wBox(p.xz-vec2(27.,0.),vec2(1.95,2.56),3.);
            light+=vec3(.064,.059,.048)*wLight(5.71*(p.y-3.062));
            float cove=wLight(2.61*(p.y-8.613))*(1.-smoothstep(.02,1.,corner));
            light+=vec3(1.,.871,.72)*cove*.83;
            // Horizontal pools from the cove and the clerestory break up
            // the ambient wash, then darken the wall feet and jamb returns.
            float side=1.-smoothstep(1.873,2.511,crossAxis);
            float column=abs(fract((p.x-.181)/3.776+.052)-.5);
            float wallSconce=wLight(7.639*(column-.09))*wLight(2.347*(p.y-3.57));
            float bayShade=(1.-.119*wLight(7.08*(column-.428)))*(.813+.187*edge);
            light+=vec3(.291,.221,.163)*(wallSconce+.372*wLight(3.47*(p.y-4.243)));
            light*=.791+.209*footing;
            light*=mix(1.,bayShade,.643*aisle);
            float lampField=wLight(4.333*abs(fract(crossAxis/1.336+.5)-.5));
            float spots=wLight(3.817*(p.y-8.031))*lampField;
            light+=vec3(.389,.321,.239)*spots;
            if(kind>.5&&kind<2.5){
               float floorTile=kind>1.5?1.:0.;
               raw*=wPattern(p,n,floorTile);
               if(floorTile>.5){
                  raw*=.69+.414*edge;
                  if(court>.01){
                     float stair=wBox(p.xz-vec2(-7.787,0.),vec2(5.634,1.987),.55);
                     raw*=1.-.561*stair;
                  }
                  float rear=wBox(p.xz-vec2(-20.987,0.),vec2(6.501,3.876),.38);
                  raw*=1.+rear*.212;
               }
            }
            vec3 value=raw*light;
            if(kind>2.5&&kind<3.5){
               // Textured, pierced bronze, including the elevator wickets.
               value*=.849+.192*texture2D(woolCloud,p.xy*2.11).b;
            }else if(kind>3.5&&kind<4.5){
               float vault=wLight(1.92*(p.y-9.054));
               value=raw*vec3(1.,.951,.863)*(.536+vault*.441+.126*aisle+1.27*cove);
            }else if(kind>4.5&&kind<5.5){
               value=raw;
            }else if(kind>5.5){
               value=raw*vec3(.78,.867,1.)*(.75+.25*abs(n.y));
            }
            if(gloss>.001){
               float streak=(wLight(10.41*(r.y-.362))+wLight(17.62*(r.y+.113))*.281);
               float edgeSun=wLight(23.42*(r.x+.366))*wLight(8.83*(r.y-.459));
               vec3 reflection=wGlare(p,r)*(.684+fres*1.318);
               vec3 glint=vec3(1.,.842,.648)*(streak*.085+edgeSun*.718);
               if(kind>2.5&&kind<3.5){
                  glint*=.121+1.939*raw.r;
                  glint+=vec3(1.,.69,.302)*(.09*fres+.26*pow(abs(r.z),17.));
               }
               value+=gloss*(glint+reflection);
            }
            return value;
         }
      `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         diffuseColor.rgb=wRoom(diffuseColor.rgb);
      `)
   }
   return mat
}
// Small, original stencils shared across all the painted panels.
function pen(c){
   const finish=(a,b,w=1)=>{
      if(a){c.fillStyle=a;c.fill()}
      if(b&&w){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
   }
   function rect(x,y,w,h,a,b,s=1){
      if(a){c.fillStyle=a;c.fillRect(x,y,w,h)}
      if(b){c.lineWidth=s;c.strokeStyle=b;c.strokeRect(x,y,w,h)}
   }
   function circle(x,y,r,a,b,w=1){
      c.beginPath();c.arc(x,y,r,0,tau);finish(a,b,w)
   }
   function oval(x,y,rx,ry,a,b,w=1,ang=0){
      c.beginPath();c.ellipse(x,y,rx,ry,ang,0,tau);finish(a,b,w)
   }
   function line(x,y,X,Y,b,w=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);finish(null,b,w)
   }
   function path(p,a,b,w=1,close=true){
      c.beginPath();c.moveTo(...p[0])
      for(let j=1;j<p.length;j++){
         const q=p[j]
         if(q.length===2)c.lineTo(...q)
         else if(q.length===4)c.quadraticCurveTo(...q)
         else c.bezierCurveTo(...q)
      }
      if(close)c.closePath()
      finish(a,b,w)
   }
   function at(x,y,rot,scale,fn,ys=scale){
      c.save();c.translate(x,y)
      if(rot)c.rotate(rot)
      c.scale(scale,ys)
      fn()
      c.restore()
   }
   function wheel(x,y,n,r,fn){
      at(x,y,0,1,()=>{
        for(let i=0;i<n;i++){
          c.save();c.translate(0,-r);fn(i);c.restore()
          c.rotate(tau/n)
        }
      })
   }
   function text(x,y,w,h,str,a,family='Georgia'){
      c.font='bold '+h+'px '+family;c.textAlign='center';c.textBaseline='middle';c.fillStyle=a
      c.fillText(str,x,y,w)
   }
   function grad(x,y,X,Y,...a){
      const g=c.createLinearGradient(x,y,X,Y)
      a.forEach((b,i)=>g.addColorStop(i/(a.length-1),b))
      return g
   }
   function knot(x,y,r,base,edge,center,outline=1){
      circle(x,y,r,base,edge,outline)
      at(x,y,pi*.25,1,()=>wheel(0,0,4,r*.368,()=>circle(0,0,r*.382,null,edge,.77*outline)))
      circle(x,y,r*.212,center,edge,.757*outline)
   }
   function leaf(x,y,r,turn,body,rim,vein){
      at(x,y,turn,r*.01,()=>{
         path([[0,0],[-44,-53,-11,-64,0,-100],[11,-64,44,-53,0,0]],body,rim,4.8)
         if(vein)path([[0,0],[0,-78],[7,-19]],vein)
      })
   }
   return {rect,circle,oval,line,path,at,wheel,text,grad,knot,leaf}
}
// Cancellation discards the unfinished surface. Only the final phase
// publishes the shared cache to other render levels.
function surface(k,m,stage,name,w,h,draw,noise=0,wrap=false){
   const T=k.T,c=document.createElement('canvas')
   c.width=w;c.height=h
   const d=c.getContext('2d',{willReadFrequently:true}),t=new T.CanvasTexture(c)
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping
   const jobs=Array.isArray(draw)?draw:[draw]
   for(const work of jobs)stage(function civicBrush(){d.save();work(d,pen(d),w,h);d.restore()})
   if(noise)stage(function tesserae(){
      // Build a tiny translucent overlay on the CPU. A getImageData on
      // the full painted surface could serialize the renderer behind a
      // pending shadow pass, even with willReadFrequently enabled.
      const n=96,rand=k.rng(w*314159+h*127+38*name.length)
      const c=document.createElement('canvas')
      c.width=c.height=n
      const q=c.getContext('2d',{willReadFrequently:true}),a=q.createImageData(n,n),p=a.data
      const cell=new Float32Array(n*n/16)
      for(let i=0;i<cell.length;i++)cell[i]=rand()-.5
      for(let j=0,i=0;j<n;j++){
         const t=(j>>2)*n/4
         for(let x=0;x<n;x++,i+=4){
            const u=(x+2*((j>>2)%2))%n
            const v=noise*((rand()-.5)*.31+cell[t+(u>>2)]*.69-(j%4===0||u%4===0?.229:0))
            p[i]=p[i+1]=p[i+2]=v>0?255:0;p[i+3]=abs(v)*1.797
         }
      }
      q.putImageData(a,0,0)
      for(let x=0;x<w;x+=n)for(let y=0;y<h;y+=n)d.drawImage(c,x,y)
   })
   stage(function publishDrawing(){t.needsUpdate=true})
   return t
}
// Tileable marble. Interpolate a pyramid of independent periodic fields
// before reticulating into three layers of calcite veins in the shader.
function cloud(k,stage){
   const T=k.T,w=256,c=document.createElement('canvas')
   c.width=c.height=w
   const d=c.getContext('2d',{willReadFrequently:true}),t=new T.CanvasTexture(c)
   t.wrapS=t.wrapT=T.RepeatWrapping
   const rand=k.rng(481913),layers=[]
   for(let n=4;n<=256;n*=2)layers.push([n,Float32Array.from({length:n*n},()=>rand()-.5)])
   function field([n,q],x,y){
      const u=x*n/w,v=y*n/w,X=floor(u),Y=floor(v),a=u-X,b=v-Y
      const r=X&(n-1),s=Y&(n-1),R=(r+1)&(n-1),S=(s+1)&(n-1)
      return (1-b)*((1-a)*q[s*n+r]+a*q[s*n+R])+b*((1-a)*q[S*n+r]+a*q[S*n+R])
   }
   const span=y=>y<20?5:17
   for(let y=0;y<w;y+=span(y))stage(function skirosStone(){
      const stop=min(w,y+span(y)),data=d.createImageData(w,stop-y),p=data.data
      for(let j=y,i=0;j<stop;j++)for(let x=0;x<w;x++,i+=4){
         const a=field(layers[0],x,j),b=field(layers[1],x,j)
         const u=x+31*a,v=j+29*b
         const c=field(layers[2],u,v),f=field(layers[3],u,v)
         const g=field(layers[4],u,v),h=field(layers[5],x,j),l=field(layers[6],x,j)
         p[i]=128+186*a+119*c+81*f+46*g+27*h+17*l
         p[i+1]=128+112*b+99*c-38*f+28*g+13*h+8*l
         p[i+2]=126+28*a+53*c+178*g+94*h+38*l
         p[i+3]=255
      }
      d.putImageData(data,0,y)
   })
   stage(function publishVeins(){t.needsUpdate=true})
   return t
}
const blue='#303e5b',sea='#30605b',aqua='#86a393',saffron='#d69f3e',cream='#ffdf90',ochre='#af7837'
const green='#538377',rust='#98342e',deep='#1d2028',gilt='#cea358',brown='#53301f',gold='#ba8f46'
// Repeating roundels on the barrel, flanked by double acanthus tendrils.
// The crossing is a separate square field with nested radiating petals.
function mosaic(k,m,stage,crossing){
   const N=640,jobs=[]
   jobs.push((c,{rect,grad})=>rect(0,0,N,N,grad(0,0,N,N,'#927a4b','#d8b96b','#ab894b','#cfad6d','#937345')))
   for(let row=-1;row<=5;row++)jobs.push((c,{circle,knot,leaf,at,wheel,path})=>{
      const pitch=128,y=row*pitch
      for(let col=-1;col<=5;col++){
         const x=col*pitch+(crossing?row%2*64:0)
         for(let j=0;j<4;j++){
            const r=57+j*3
            circle(x,y,r,null,[blue,aqua,ochre,green][j],j===1?3.21:1.64)
         }
         circle(x,y,52,'#d1b881',blue,1.75)
         wheel(x,y,8,40,i=>{
            at(0,7,(i%2?-1:1)*.324,1,()=>{
               path([[0,18],[13,2,12,-14,2,-14],[-6,-14,-8,-4,-2,-3],[1,-1,6,-4,1,-9]],null,blue,2.6,false)
            })
            leaf(-2,17,25,-.46,i%2?sea:blue,cream,aqua)
            circle(9,-5,2.73,rust,cream,1)
         })
         wheel(x,y,8,18,i=>leaf(0,8,19,.04,i%2?green:sea,blue,cream))
         knot(x,y,15,sea,cream,rust,1.98)
         const a=x+64,b=y+64
         if(!crossing){
            wheel(a,b,4,15,i=>leaf(0,8,19,.084,i%2?blue:sea,cream,aqua))
            knot(a,b,13,blue,cream,rust,1.71)
         }else{
            wheel(a,y,4,3,i=>leaf(0,1,i%2?16:28,.086,i%2?green:blue,cream,ochre))
            knot(a,y,9,sea,cream,saffron,1.49)
         }
      }
   })
   if(crossing)jobs.push((c,{circle,wheel,path,knot,leaf,at})=>{
      const x=N/2
      for(const [r,col] of [[119,blue],[115,cream],[111,ochre],[106,green],[99,blue]])circle(x,x,r,col)
      wheel(x,x,24,0,i=>{
         path([[0,0],[-12,-90],[0,-105],[12,-90]],i%2?green:saffron,cream,1.758)
         leaf(0,0,91,0,i%2?saffron:cream,ochre,cream)
         circle(0,-97,2.4,cream)
      })
      for(const [r,col] of [[39,blue],[36,cream],[32,ochre],[30,green]])circle(x,x,r,col)
      wheel(x,x,12,21,i=>leaf(0,15,23,0,i%2?cream:ochre,cream,blue))
      knot(x,x,13,blue,cream,rust,1.9)
      for(let j=0;j<4;j++)at(x,x,j*pi*.5,1,()=>{
         for(let s=-1;s<=1;s+=2)at(0,0,0,s,()=>{
            path([[91,-304],[172,-301,173,-219,250,-250],[294,-272,234,-317,208,-292],[185,-259,235,-245,231,-274]],null,blue,5.6,false)
            for(let i=0;i<8;i++)leaf(98+i*16,-303+46*sin(i*.33),36+i,-.534+i*.317,sea,cream,blue)
            knot(242,-282,19,green,cream,ochre)
         },1)
      })
   })
   return surface(k,m,stage,crossing?'dome':'vault',N,N,jobs,76,true)
}
function glassRoof(k,m,stage){
   const w=1024,h=512
   const jobs=[],rnd=k.rng(1913),wire='#45342b'
   jobs.push((c,{grad,rect})=>{
      rect(0,0,w,h,grad(0,0,0,h,'#ffdb7a','#ffedb0','#fff2cc','#ffe69e','#e4b66d'))
      for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
        rect(x,y,16,16,rnd()<.32?'#fff8de42':rnd()<.51?'#fda43122':'#faf4e212')
      }
      for(let x=0;x<=w;x+=16)rect(x,0,x%64===0?2.4:1,h,wire)
      for(let y=0;y<=h;y+=16)rect(0,y,w,y%64===0?2.4:1,wire)
      for(const inset of [4,9,24,42,63,72,92])
         rect(inset,inset,w-2*inset,h-2*inset,null,inset===9?sea:wire,inset===92?3:1.46)
   })
   for(let s=0;s<=1;s++)jobs.push((c,{at,path,knot,leaf,wheel,text,rect,oval,circle})=>{
      const names=s?['1913','United States','Great Britain','France','Brazil','Argentina','Austria','W']:
                    ['1879','Spain','China','Japan','Russia','Italy','German Empire','W']
      function jewel(x,y,F=false){
        knot(x,y,10,sea,wire,saffron,2.5)
        wheel(x,y,4,15,j=>{
          path([[0,0],[-10,5],[-9,-4],[0,-13],[9,-4],[10,5]],F?green:ochre,wire,2.3)
          leaf(0,7,16,0,j%2?cream:green,wire,rust)
        })
        circle(x,y,5,saffron,wire,2.13)
      }
      at(w/2,h/2,s*pi,1,()=>{
         for(let i=0;i<8;i++){
            const x=-448+i*128
            rect(x-48,-231,96,17,'#fae4a5',wire,2)
            text(x,-222,91,13,names[i],wire)
            for(let j=0;j<2;j++){
               const a=x+j*64-32
               path([[a-33,-208],[a-14,-229,a-10,-182,a,-192],[a+10,-182,a+14,-229,a+33,-208]],null,wire,2,false)
               path([[a-16,-178],[a,-188],[a+16,-178],[a,-156]],j?green:saffron,wire,1.58)
               leaf(a,-184,25,.37,j?green:cream,wire,rust)
               if(i<7||!j)jewel(a,-183,true)
            }
         }
         for(let i=0;i<6;i++)jewel(-474,-160+i*64,i%2)
         for(let i=0;i<5;i++){
            const a=i*144-288
            at(a,-71,pi*.25,.846,()=>jewel(0,0,i%2))
         }
         // Two winged emblems flank the long central field.
         for(const x of [-374,374])at(x,-127,0,1,()=>{
            rect(-28,-28,56,56,'#fbde92',wire,2)
            for(let d of [-1,1])at(0,0,0,d,()=>{
               path([[0,-12],[8,-9,15,-22,25,-19],[21,-12,27,-1,20,9],[18,6,14,3,13,-6],[15,-1,10,5,8,8],[6,4,3,1,0,2]],gold,wire,2.36)
               for(let i=0;i<3;i++)oval(9+i*5,-10,1.71,8.2,wire,null,0,-.39)
               leaf(0,7,17,d*.35,gold,wire,aqua)
            },1)
            oval(0,-4,5,13,sea,wire,2)
            circle(0,-15,4.5,cream,wire,1.75)
         })
      })
   })
   return surface(k,m,stage,'skylight',w,h,jobs,17)
}
const chart={
   door:[0,0,384,512],guide:[384,0,384,512],clock:[768,0,384,384],
   indicator:[768,384,384,128],trace:[1152,0,384,512],
   labor:[0,512,768,384],trade:[768,512,768,384],
   fan:[0,896,576,192],screen:[576,896,576,192],seal:[1152,896,384,192],
   name:[0,1088,1024,192],rail:[1024,1088,512,192],
   brass:[0,1280,256,256],coffer:[256,1280,256,256],crest:[512,1280,256,256],
   star:[768,1280,256,256],notice:[1024,1280,512,256],
   elevation:[0,1536,384,384],plan:[384,1536,384,384],detail:[768,1536,384,384],ceramic:[1152,1536,384,384]
}
const plateSize=1536,plateHeight=1920
function atlas(k,m,stage){
   const jobs=[]
   function panel(name,fn){
      const [x,y,w,h]=chart[name]
      jobs.push((c,p)=>{
         c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.lineJoin='round';c.lineCap='round'
         fn(c,p,w,h)
      })
   }
   const shadow='#30251e',base='#61482d',edge='#d4ad65',rim='#86582c',gleam='#e5c480',bronze='#906636'
   panel('door',(c,{path,rect,grad,knot,wheel,at,leaf,oval,circle},w,h)=>{
      rect(0,0,w,h,grad(0,0,w,91,'#261f1c','#42372b','#241f1e','#322e25','#362b25','#191718'))
      for(let i=0;i<2;i++)at(192*i+96,0,0,1,()=>{
         for(let x of [67,75,86,93])rect(-x,1,2*x,h-2,null,x%2?base:rim,2.1)
         for(let s of [-1,1])at(0,0,0,s,()=>{
            for(let i=0;i<12;i++){
               let y=20+i*43
               path([[0,y-7],[22,y+8,29,y-9,36,y-16],[48,y-22,64,y-15,50,y+1],[35,y+6,39,y-5,44,y-7]],null,bronze,3.467,false)
               leaf(15,y+4,30,.731,bronze,shadow,gleam)
               leaf(62,y+22,24,-.481,rim,base,bronze)
               circle(79,y,2.477,edge,rim,1.1)
            }
         },1)
         for(let j=0;j<6;j++)knot(0,j*88+23,16,shadow,bronze,edge,2.614)
         rect(-66,0,132,512,null,shadow,5.1)
         rect(-90,2,180,508,null,rim,1.55)
      })
      rect(188,0,9,h,'#190f0a')
      for(let y of [9,499])rect(0,y,w,4,bronze)
   })
   panel('trace',(c,{rect,line,grad,circle,path,knot,leaf,at},w,h)=>{
      rect(0,0,w,h,grad(0,0,w,h,'#492f24','#93724a','#342119','#83603d','#392619'))
      for(let j=0;j<4;j++){
         const x=j*96
         rect(x+6,4,84,h-8,null,rim,6)
         rect(x+12,8,72,h-16,null,gleam,1.8)
         rect(x+17,21,62,h-42,'#302018',base,5)
         for(let i=0;i<5;i++){
            const y=57+i*99
            for(let s of [-1,1])at(x+48,y,0,s,()=>{
               path([[0,-55],[7,-33,28,-37,28,-13],[28,17,8,21,0,43]],null,edge,2.8,false)
               leaf(7,-17,23,.436,gold,rim,cream)
               circle(16,18,5.7,base,edge,2)
            },1)
            knot(x+48,y-1,12,base,edge,shadow,1.95)
         }
      }
   })
   panel('guide',(c,{rect,text,grad,line,circle},w,h)=>{
      rect(0,0,w,h,grad(0,0,w,h,'#283032','#121815','#202822','#080f11'))
      for(let j=0;j<8;j++){
         const x=j*48
         rect(x,0,1.91,h,'#554532')
         rect(x+3,0,1.27,h,'#0d1514')
      }
      rect(0,0,w,65,'#0c13155e')
      text(192,42,346,34,'D I R E C T O R Y','#eeddb2')
      line(15,69,369,69,edge,1.811)
      const rows=[['B R O A D W A Y','233'],['P A R K   P L A C E','N'],['B A R C L A Y   S T R E E T','S'],['M E Z Z A N I N E','M'],['G R A N D   S T A I R','←']]
      for(let j=0;j<5;j++){
         const y=89+j*33
         text(144,y,261,14,rows[j][0],'#dedbcc')
         text(329,y,44,16,rows[j][1],edge)
      }
      rect(12,254,w-24,235,'#101916','#8c7651',1.23)
      text(192,277,291,13,'L O B B Y    ·    1 9 1 3','#cdb58a')
      for(let j=0;j<4;j++)for(let i=0;i<20;i++){
         let x=25+j*87,y=301+i*9
         rect(x,y,4+sin(12*i+j)*1.58,1.61,'#908d7b')
         rect(x+8,y,19+9*(1+cos(i*.85+j)),1.492,'#ada99a')
         rect(x+55,y,7+3*sin(3*i+j),1.693,'#b9b399')
      }
      for(let x of [16,w-16])for(let y of [12,h-12])circle(x,y,2.26,bronze)
   })
   panel('clock',(c,{circle,wheel,grad,line,at,path,knot,text,leaf},w,h)=>{
      const g=grad(0,0,311,323,'#59391c','#dfac42','#4f270b','#d09d4a','#613c19')
      circle(192,192,192,'#241a15')
      circle(192,192,182,g,gleam,3.391)
      circle(192,192,165,'#29241c',shadow,4.631)
      circle(192,192,151,'#d8bd80',edge,5.334)
      circle(192,192,107,'#ab8c4f',shadow,2.426)
      wheel(192,192,60,154,i=>line(0,0,0,-(i%5?5:9),i%5?edge:gleam,i%5?1.61:3))
      wheel(192,192,12,128,i=>text(0,0,54,38,['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],shadow))
      wheel(192,192,12,54,i=>leaf(0,40,72,0,base,bronze,gleam))
      knot(192,192,28,edge,shadow,base,4)
      for(let a of [-.929,.997])at(192,192,a,a<0?.755:1,()=>{
         path([[-8,29],[-5,0],[-9,-71],[-1,-117],[9,-71],[5,0],[8,29]],shadow,gleam,1.361)
         circle(0,-74,5.821,edge)
      })
      circle(192,192,10,edge,shadow,2.31)
   })
   panel('indicator',(c,{rect,grad,path,text,knot},w,h)=>{
      rect(0,0,w,h,grad(0,0,w,h,'#d6bc8f','#ffecc0','#c8ad80'),bronze,5)
      text(192,32,259,24,'F L O O R S',shadow)
      text(192,83,351,46,'5, 7, 8 & 9',shadow)
      for(let x of [19,365])knot(x,64,9,cream,rim,shadow)
   })
   for(let name of ['labor','trade'])panel(name,(c,p,w,h)=>mural(c,p,w,h,name==='trade'))
   panel('fan',(c,{path,grad,rect,at,leaf,knot,circle,line},w,h)=>{
      rect(0,0,w,h,grad(0,0,w,h,'#745834','#33271c','#815934','#644b32'))
      for(let j=0;j<4;j++){
         const x=18+7*j,y=h-12
         path([[x,y],[x+38,-16+j*12,w-x-38,-16+j*12,w-x,y]],j===3?'#1f1e1b':null,j%2?gleam:brown,4.1)
      }
      for(let s of [-1,1])at(288,0,0,s,()=>{
         path([[0,167],[56,106,90,167,143,130],[171,102,199,145,214,165]],null,edge,4.1,false)
         path([[0,161],[51,111,56,66,88,82],[118,92,88,133,77,107],[66,93,89,91,85,102]],null,bronze,5,false)
         for(let j=0;j<6;j++)leaf(124+j*16,159-j*.53,37,.52,gold,edge,shadow)
         leaf(23,148,71,.712,base,edge,gold)
      },1)
      leaf(288,166,94,0,gilt,edge,bronze)
      knot(288,162,15,base,edge,gold,2.19)
      rect(0,181,w,4,edge)
   })
   panel('screen',(c,{rect,knot,path,leaf,at},w,h)=>{
      rect(0,0,w,h,'#282120')
      for(let i=0;i<12;i++){
         const x=i*48+24
         for(let s of [-1,1])at(x,24,0,s,()=>{
            path([[0,-14],[7,5,23,12,23,26],[23,42,12,43,12,58],[12,68,22,65,22,73],[22,93,22,109,22,163]],null,edge,2.472,false)
            for(let j=0;j<3;j++)leaf(4,96+j*32,19,.426,gold,bronze,cream)
         },1)
         knot(x,59,12,base,edge,bronze,2)
         rect(x-21,188,42,2,edge)
      }
   })
   for(const name of ['seal','crest'])panel(name,(c,{rect,text,knot,circle,grad,wheel,leaf},w,h)=>{
      const x=w/2,y=h/2,r=y-11
      rect(0,0,w,h,grad(0,0,w,h,base,brown,shadow,bronze,base))
      circle(x,y,r+5,base,edge,3)
      circle(x,y,r,shadow,bronze,6)
      wheel(x,y,20,r-13,i=>leaf(0,6,14,0,edge,rim,gleam))
      circle(x,y,r-23,base,gleam,2)
      text(x,y,r*1.37,r*1.01,'W',gleam)
      knot(x,y+r*.52,6,bronze,edge,cream,1)
   })
   panel('rail',(c,{rect,path,at,knot,leaf,line},w,h)=>{
      rect(0,0,w,h,'#352820')
      for(let j=0;j<4;j++){
         const x=j*128+64
         for(let s of [-1,1])at(x,0,0,s,()=>{
            path([[0,19],[16,60,57,55,57,111],[57,153,18,129,38,111],[49,97,55,123,45,124]],null,bronze,7.1,false)
            path([[0,28],[9,62,39,62,39,89],[39,111,10,121,9,150]],null,edge,2.58,false)
            leaf(10,135,39,.46,gold,rim,edge)
            leaf(58,69,47,-.411,bronze,bronze,edge)
         },1)
         knot(x,88,21,shadow,edge,bronze,3)
         knot(x,154,12,bronze,edge,shadow,2)
      }
      for(let j=0;j<3;j++)rect(0,j*7,w,h-14*j,null,j%2?edge:base,4)
   })
   panel('name',(c,{rect,text,grad,line,knot},w,h)=>{
      rect(0,0,w,h,grad(0,0,0,h,'#1a1c19','#473825','#201c17','#34291e'))
      text(512,36,187,49,'233','#f5d98e')
      text(511,95,817,61,'W O O L W O R T H','#e8c685')
      text(512,155,566,43,'B U I L D I N G','#cfb786')
      for(let x of [38,w-38])knot(x,91,21,shadow,edge,gold,3)
      for(let y of [10,h-10])line(8,y,w-8,y,edge,4)
   })
   for(let name of ['coffer','star','brass'])panel(name,(c,{rect,circle,knot,leaf,at,wheel,path,grad},w,h)=>{
      const sky=name==='star',dark=name==='coffer'
      rect(0,0,w,h,grad(0,0,w,h,sky?'#21435e':dark?'#223233':base,sky?'#3c6286':dark?'#456869':brown))
      if(sky){
         for(let i=0;i<4;i++)for(let j=0;j<4;j++)wheel(i*64+16+j%2*30,j*64+32,5,0,()=>leaf(0,2,13,0,cream,saffron))
      }else{
         for(let v of [5,13,26,36])rect(v,v,w-2*v,h-2*v,null,v%2?edge:base,4)
         wheel(128,128,8,0,j=>leaf(0,-12,89,0,j%2?gold:bronze,edge,cream))
         knot(128,128,25,shadow,gleam,rim,4)
         for(let x of [52,204])for(let y of [52,204])knot(x,y,12,shadow,edge,ochre,2.811)
      }
   })
   panel('notice',(c,{rect,text,line},w,h)=>{
      rect(0,0,w,h,'#252320',edge,6)
      text(256,53,454,30,'T H E   W O O L W O R T H',cream)
      text(256,93,301,25,'B U I L D I N G',cream)
      line(72,128,w-72,128,bronze,2.74)
      text(256,167,454,25,'CASS GILBERT   ·   ARCHITECT',edge)
      text(256,211,269,22,'1 9 1 3',edge)
   })
   // An original set of architectural studies behind the side windows.
   // These displays distinguish the two paths through the west hall.
   // They use our measured plan rather than reproducing any printed map.
   for(let study of ['elevation','plan','detail','ceramic'])panel(study,(c,p,w,h)=>{
      const {rect,grad,text,line,at,circle,knot,path,leaf,oval,wheel}=p
      const sepia=study==='plan'||study==='elevation'
      const ink=sepia?'#253637':'#e1c38c',paper=sepia?'#dec99d':'#293d47'
      const bg=sepia?grad(0,0,w,h,'#dfd5b2','#e8d7ac','#c4ab84','#e3c893'):grad(0,0,w,h,'#19333d','#345355','#294741','#31342a')
      rect(0,0,w,h,bg)
      for(let i=5;i<=18;i+=6)rect(i,i,w-2*i,h-2*i,null,i===11?ochre:ink,i===11?2.1:1.02)
      for(let j=0;j<7;j++)rect(28,48+j*41,w-56,.7,ink+'49')
      for(let i=0;i<8;i++)rect(48+i*41,28,.7,290,ink+'36')
      const label={elevation:'B R O A D W A Y',plan:'T H E   A R C A D E',detail:'A R C H I V O L T',ceramic:'T E R R A     C O T T A'}
      text(192,331,272,17,label[study],ink)
      text(192,353,224,12,'WOOLWORTH   ·   1913',ink)
      line(44,314,340,314,ink,1.8)
      if(study==='plan'){
         // East edge (Broadway) is at the bottom.
         at(192,164,0,4.33,()=>{
            const q=(x,z,w,d)=>rect(z-d*.5,x-w*.5,d,w,paper,ink,.381)
            q(0,0,58.47,43.74)
            q(14.5,0,29,5.01)
            q(9.914,0,5.19,43.74)
            q(-13.92,0,27.89,7.588)
            q(-6.981,0,9.671,3.156)
            for(let j=0;j<24;j++)line(-1.5,-2.12-.4*j,1.5,-2.12-.4*j,ink,.225)
            rect(-2.422,7.431,4.844,4.966,null,gold,.433)
            for(let s of [-1,1]){
               q(19.571,s*6.333,1.979,8.054)
               for(let i=0;i<16;i++)line(s*(2.31+i*.5),18.66,s*(2.31+i*.5),20.42,ink,.163)
               for(let t of [-1,1])for(let j=0;j<4;j++){
                  const u=9.914+t*3.251,v=s*(4.532+j*1.57)
                  q(u,v,1.514,1.445);line(v-.66,u+.739,v+.68,u-.739,ink,.196)
               }
            }
         })
         line(55,35,55,95,ink,1.9)
         path([[55,33],[47,51],[55,49],[63,51]],ink)
      }else if(study==='elevation'){
         const center=w*.5
         function block(x,y,w,h,n,levels){
            rect(x-w/2,y,w,h,paper,ink,1.46)
            for(let j=1;j<n;j++)line(x-w/2+j*w/n,y,x-w/2+j*w/n,y+h,ink,1.26)
            for(let j=0;j<=levels;j++)line(x-w/2,y+j*h/levels,x+w/2,y+j*h/levels,ink,.765)
            for(let j=0;j<n;j++)for(let a=0;a<levels;a++){
               let X=x-w/2+(j+.5)*w/n,Y=y+(a+.5)*h/levels
               rect(X-w/n*.31,Y-1.642,w/n*.62,3.284,'#2e312c8f')
            }
         }
         block(center,173,147,127,15,22)
         block(center,101,83,72,9,13)
         block(center,68,64,33,7,6)
         for(let s of [-1,1]){
            const base=center+s*67
            line(base,175,base,142,ink,2.381)
            path([[base-7,175],[base,146],[base+7,175]],brown,ink,1.25)
            path([[center+28*s,65],[center+11*s,36],[center,24],[center,65]],paper,ink,2)
            for(let i=0;i<7;i++)line(center+i*3.7*s,65,center+i*1.26*s,39,ink,.95)
         }
         rect(center-13,276,26,24,paper)
         path([[center-9,299],[center-9,286],[center,272,center+9,286],[center+9,299]],ink)
         line(52,300,332,300,ink,1.8)
      }else if(study==='detail'){
         for(let r=94;r<159;r+=7)path([[192-r,288],[192-r,203],[192-r,64,192-48,59,192,27],[240,59,192+r,64,192+r,203],[192+r,288]],null,ink,1.62,false)
         for(let t of [-1,1])for(let j=0;j<4;j++){
            const x=192+t*122,y=183+j*31
            knot(x,y,13,sea,ink,ochre)
         }
         for(let i=1;i<11;i++)knot(192+121*cos(i*pi/11),198-145*sin(i*pi/11),12,sea,ink,ochre)
         for(let j=-3;j<=3;j++){
            const x=192+j*23
            line(x,101+9*abs(j),x,284,ink,2.3)
            for(let a=0;a<8;a++)line(117,149+a*18,267,149+a*18,ink,.76)
         }
      }else{
         for(let i=0;i<3;i++)for(let j=0;j<3;j++){
            const x=91+i*101,y=82+j*87
            rect(x-43,y-39,86,78,(i+j)%2?'#294452':'#465545',ink,1.139)
            if((i+j)%2===0)knot(x,y,26,blue,ink,cream,1.82)
            else{
               wheel(x,y,8,0,r=>leaf(0,-5,29,0,r%2?green:ochre,ink,cream))
               knot(x,y,9,blue,ink,ochre,1.67)
            }
         }
      }
   })
   return surface(k,m,stage,'bronze',plateSize,plateHeight,jobs,0)
}
// A painted interpretation of the two allegories. Original gestures,
// folds and emblems, sized for the distant upper gallery semicircles.
function mural(c,{rect,grad,at,wheel,circle,path,line,knot,oval,leaf},w,h,trade){
   const dark='#372619',copper='#95663c',skin='#ce945b',light='#f6c382',mid='#bd7649',ink='#39261a'
   const fabric=trade?['#663425','#a94b31','#c2764b']:['#29444a','#41686b','#85a393']
   const accent=trade?'#576242':'#98563b'
   c.beginPath();c.arc(w*.5,h,381,pi,tau);c.clip()
   rect(0,0,w,h,grad(0,11,0,h,'#1c323f','#374f58','#7f8a72','#745840'))
   for(let j=0;j<7;j++){
      const x=145+j*85,y=134+48*cos(1.363*j),r=11+5*sin(2.487*j)
      circle(x,y,r,'#e9c67e61')
      for(let i=-3;i<=3;i++)line(x+i*r*.24,y-3*r,x-i*.86*r,317,'#e6cc9219',1.97)
   }
   for(let i=0;i<12;i++)rect(71+i*58,285-23*sin(i*2.122),59,162,'#63493683',null)
   function figure(x,y,size,s,robe,attribute,center=false){
      at(x,y,0,size*s,()=>{
         const [lo,cl,hi]=robe
         oval(0,312,102,27,'#2a271d6b')
         if(center){
            circle(0,10,46,null,ochre,4)
            circle(0,10,37,null,gold,2)
            wheel(0,10,16,39,()=>leaf(0,0,8,0,cream,gold))
            rect(-71,74,142,178,'#6b4e35',gilt,3.772)
            rect(-56,38,112,217,'#a08a58',ochre,3.63)
            rect(-101,213,202,81,'#513220',gold,6.471)
         }
         oval(0,18,30,43,dark,copper,4)
         for(let i=-3;i<=3;i++)oval(i*7,24+11*cos(i*.832),6,16,dark,copper,1.364)
         path([[-13,8],[-8,49],[-37,58],[3,83],[36,54],[12,45],[11,16]],skin,copper,2.73)
         path([[-53,60],[-34,43,-28,45,-15,42],[2,54,16,45,20,43],[32,39,41,56,56,64],[30,104],[51,163],[58,213,71,276,103,302],[42,323,-44,306,-112,319],[-79,273,-61,211,-53,169],[-32,113]],grad(-54,0,57,40,lo,cl,hi,cl,lo),dark,3.739)
         path([[-17,49],[-9,85,16,84,30,48],[47,72],[39,163],[-44,147],[-41,72]],accent,copper,3.36)
         path([[-45,131],[0,154,31,111,42,131],[47,150],[-13,135,-25,173,-42,145]],gold,ink,1.874)
         for(let i=-3;i<=3;i++){
            const a=i*11
            path([[a,155],[a+17,201,a*1.9-14,245,a*2.2,303],[a*2.2-13,298],[a-12,250,a+3,192,a,155]],i%2?lo:hi,null)
         }
         for(let q of [-1,1])at(0,0,0,q,()=>{
            const lift=q>0?57:0
            path([[48,54],[71,51,76,125,79,127],[92,122-lift],[99,126-lift],[92,141-lift],[71,166,55,139,45,118],[25,71]],skin,ink,3.15)
            path([[36,45],[66,54,75,61,74,102],[49,113],[32,82]],cl,gilt,2.6)
            line(78,129,98,126-lift,light,3.799)
            oval(99,120-lift,9,13,mid,light,2.83)
            if(lift){
               line(101,138-lift,101,47-lift,gold,5.625)
               if(attribute===0){
                  line(62,56-lift,143,56-lift,gilt,7.322)
                  for(let v of [-1,1]){
                     const a=101+v*38
                     line(a,56-lift,a-16,98-lift,gilt,1.935)
                     line(a,56-lift,a+16,98-lift,gilt,1.935)
                     path([[a-22,99-lift],[a,122-lift,a+22,99-lift]],gilt,copper,1.433)
                  }
               }else if(attribute===1){
                  rect(79,35-lift,51,28,blue,gilt,2.739)
                  rect(79,35-lift,10,31,cream)
               }else{
                  for(let j=-2;j<=2;j++)leaf(101,57-lift,64,.31*j,gilt,ochre,cream)
               }
            }
         },1)
         oval(0,9,19,24,skin,ink,2.015)
         path([[-19,-9],[-5,-24,17,-17,25,7],[5,-5,-3,4,-22,2]],ink,copper,2.851)
         for(let d of [-1,1]){
            line(6*d,5,12*d,4,ink,2.5)
            line(6*d,8,10*d,9,ink,1.43)
         }
         path([[-1,7],[-3,15],[1,15]],null,light,2,false)
         path([[-5,21],[0,24,7,20]],null,'#783223',2.144,false)
         if(center)path([[-24,-8],[-27,-22],[-10,-16],[0,-30],[10,-16],[27,-22],[22,-8]],gold,cream,2.61)
      },size)
   }
   figure(159,192,.597,1,['#353d39','#526775','#788884'],2)
   figure(611,187,.599,-1,['#6a3224','#9d5b3c','#c38d62'],trade?0:1)
   figure(384,71,.937,1,fabric,trade?0:1,true)
   for(let s of [-1,1]){
      for(let j=0;j<2;j++){
         const x=384+s*(126+j*41)
         rect(x-17,0,34,h,grad(x-17,0,x+17,0,'#7d5117','#b2864b','#ca9f5b','#6f4a26'),gilt,3.739)
         for(let y of [78,221,349])knot(x,y,9,ochre,gold,cream,2.1)
      }
   }
   for(let r of [369,378]){
      c.beginPath();c.arc(w*.5,h,r,pi,tau);c.lineWidth=8;c.strokeStyle=gold;c.stroke()
   }
}
// Material creation is synchronous, all paint work is deferred. Texture
// upload cannot begin until the entire landmark is ready to hand over.
function materials(k,floorY,stage){
   if(k.shared.woolworth)return k.shared.woolworth
   const T=k.T,m={},pose=k.frame().clone()
   pose.elements[13]+=floorY
   const local=pose.invert()
   m.cloud=cloud(k,stage)
   const p=(...v)=>paint(k,m,local,...v)
   m.marble=p(0xdba88b,.181,1)
   m.light=p(0xe6c7ac,.157,1)
   m.grey=p(0x988273,.147,1)
   m.base=p(0x8d6a56,.183,1)
   m.floor=p(0xcac8c4,.417,2)
   m.tread=p(0xa79581,.089,1)
   m.stone=p(0xd0bfa7,.061)
   m.edge=p(0xffedd9,.071)
   m.shade=p(0xa78d78,.037)
   m.gold=p(0xb4803f,.449,3)
   m.bright=p(0xe5af63,.483,3)
   m.bronze=p(0x765035,.404,3)
   m.wood=p(0x59351e,.171,3)
   m.dark=p(0x382419,.126,3)
   m.black=p(0x201d18,.054)
   m.glass=p(0x292d31,.282,6)
   m.pale=p(0xe8e7db,.182,6)
   m.cream=p(0xffe8ba,.074,5,null,1.28)
   m.lamp=p(0xfff0cc,.051,5,null,2.411)
   m.opal=p(0xffe5ab,.057,5,glassRoof(k,m,stage),1.327)
   m.vault=p(0xffffff,.074,4,mosaic(k,m,stage,false),1.08)
   m.cross=p(0xffffff,.11,4,mosaic(k,m,stage,true),1.081)
   m.sheet=p(0xffffff,.194,3,atlas(k,m,stage),1.183)
   m.fanlight=p(0xc9be97,.113,5,null,1.247)
   m.ext=window.WallDistrictGlass?.(k)||k.shared.civic.glass
   m.shine=k.mat(0xb19665,.28,.51)
   m.terra=k.mat(0xeee8dd,.572,.042)
   m.chart=chart;m.size=plateSize;m.height=plateHeight
   stage(function woolworthMaterials(){k.shared.woolworth=m})
   return m
}
window.WoolworthArt={materials}
})()
