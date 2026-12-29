// Madison Square Park, the Southern Fountain and the Reflecting Pool.
// Photo references for the scalloped base, urns and jets
// https://www.deltafountains.com/portfolio/madison-square-park-ny/
// https://madisonsquarepark.org/park/park-guide/location/the-fountain/
// https://madisonsquarepark.org/park/park-guide/location/reflecting-pool/
// https://www.tclf.org/landscapes/madison-square-park
// All profiles are procedural. Basin centres and radii are shared with
// block() in madisonSquare.js. Heights are local to its level grade.
window.MadisonWater=function({k,near,fine,T,B,G,R,fixed,column,lathe}){
 const {PI,cos,sin,atan2,floor,min,abs,hypot,sqrt}=Math,tau=2*PI
 const rng=k.rng(186714),heightF=.094,heightP=.064,angle=.3927
 const dark=0x191c1e,gun=0x282a2c,brass=0x948365
 const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)]
 const loop=(n,f)=>{for(let i=0;i<n;i++)f(tau*i/n,i)}
 const cache=k.shared
 const phases=k.phases||((...steps)=>{for(const step of steps)step()})
 // Once per park, including when a level is rebuilt. The sky/leaf map
 // represents the park enclosure. Projecting from the water onto a
 // cylinder gives parallax as the viewer moves along either basin.
 function parkAtlas(){
   const rand=k.rng(1127643)
   const map=k.tex(1024,256,(c,W,H)=>{
     const sky=c.createLinearGradient(0,0,0,H)
     sky.addColorStop(0,'#78a6d3');sky.addColorStop(.62,'#d3e0ea');sky.addColorStop(1,'#e1dfd3')
     c.fillStyle=sky;c.fillRect(0,0,W,H)
     const stone=['#998772','#c2b499','#b8ac96','#a09988','#a29889','#965e4b']
     function building(x,w,h,j){
       c.fillStyle=stone[j];c.fillRect(x,H-h,w,h)
       c.fillStyle='#443e372f';c.fillRect(x,H-h,.27*w,h)
       c.fillStyle='#786c60';c.fillRect(x-1,H-h,w+2,2)
       for(let v=H-h+4;v<H;v+=6)for(let q=x+2;q<x+w-3;q+=4){
          c.fillStyle=rand()>.12?'#40484d':'#8d989e';c.fillRect(q,v,2.2,3.6)
       }
     }
     // Sides of the park with the near-south flatiron and tall east clock.
     for(let i=0;i<26;i++)building(i*40,41,37+rand()*90,floor(rand()*6))
     building(744,27,173,2)
     c.fillStyle='#71695b';c.beginPath();c.moveTo(744,84);c.lineTo(756,35);c.lineTo(771,84);c.fill()
     c.fillStyle='#e5dbcb';c.beginPath();c.arc(757,94,5,0,tau);c.fill()
     c.fillStyle='#3f4731';c.fillRect(0,234,W,22)
     // One branch motif per colour group. The brush silhouette includes
     // gaps between leaflets so reflected sunlight breaks through the crown.
     const foliage=['#38401f','#223f27','#5d7436','#4f672a','#2a4a22','#23321e','#143022','#698344','#17251b','#425022','#485e38','#313d25','#6e8a52','#4d6237','#2f4829','#304323']
     let tree=0
     function reflectedCanopy(){
       const stop=tree+8
       for(;tree<stop;tree++){
        const j=tree
        const x=j*32+rand()*28,y=145+rand()*60
        c.lineCap='round'
        c.strokeStyle='#42372b';c.lineWidth=3.8;c.beginPath();c.moveTo(x,256);c.lineTo(x-6,y+18);c.stroke()
        for(let a=0;a<9;a++){
           const X=x+(rand()-.5)*87,Y=y+(rand()-.5)*81
           c.lineWidth=1.38;c.beginPath();c.moveTo(x-3,201);c.quadraticCurveTo(x-4,167,X,Y);c.stroke()
           for(let i=0;i<47;i++){
              const A=rand()*tau,R=sqrt(rand())
              const u=X+31*cos(A)*R,v=Y+26*sin(A)*R
              c.fillStyle=foliage[floor(rand()*16)]
              const w=rand()*5+2,h=rand()*3+1.8
              c.fillRect(u,v,w,h)
              c.fillRect(u+1.5,v-1.1,w*.45,h+2.64)
              if(u<0)c.fillRect(u+W,v,4,3)
              if(u+5>W)c.fillRect(u-W,v,4,3)
           }
        }
      }
     }
     function reflectedShrubs(){
       for(let i=0;i<410;i++){
         const x=rand()*W,y=246+rand()*15,w=3+rand()*15
         c.fillStyle='hsl('+(72+rand()*41)+',43%,'+(9+rand()*14)+'%)'
         c.beginPath();c.ellipse(x,y,w,w*.69,0,0,tau);c.fill()
       }
       for(let i=0;i<56;i++){
         const x=rand()*W
         c.fillStyle='#253126';c.fillRect(x,H-19,1.6,19)
         c.fillStyle=i%3?'#485838':'#392b23';c.fillRect(x-2,H-22,6,6)
       }
     }
     phases(reflectedCanopy,reflectedCanopy,reflectedCanopy,reflectedCanopy,reflectedShrubs)
   })
   map.wrapS=T.RepeatWrapping
   return map
 }
 function rock(){
   let seed=44593
   const grain=k.tex(384,384,(c,W,H)=>{
     const pixels=c.createImageData(W,H),D=pixels.data
     // The three frequencies repeat over W. Precompute one extra
     // period to remove all three divisions in the innermost loop.
     const S=new Float64Array(W*2)
     for(let i=0;i<W;i++)S[i+W]=S[i]=sin(i*tau/W)
     let row=0
     function graniteGrain(){
      const end=row+96,unit=1/4294967296
      // The same sequence as k.rng(44593), unrolled here to avoid
      // crossing a closure boundary 737,280 times on a cold jump.
      let s=seed
      for(;row<end;row++){
       const y=row,u=2*y%W,v=5*(W-y)%W,t0=6*y%W
       for(let x=0,f=0;x<W;x++,f+=14){
         if(f>=W)f-=W
         const a=Math.imul(1664525,s)+1013904223>>>0
         const b=Math.imul(1664525,a)+1013904223>>>0
         const d=Math.imul(1664525,b)+1013904223>>>0
         const e=Math.imul(1664525,d)+1013904223>>>0
         s=Math.imul(1664525,e)+1013904223>>>0
         const i=(x+W*y)*4,t=a*unit,crystal=t<.085?-91:t>.868?35:0
         const fleck=S[x+u]*6+S[x+v]*3+S[f+t0]*3
         const l=192+fleck+crystal+((b+d)*unit-1)*34
         D[i]=l+e*unit*4;D[i+1]=l;D[i+2]=l-6+s*unit*7;D[i+3]=255
       }
      }
      seed=s
     }
     phases(graniteGrain,graniteGrain,graniteGrain,graniteGrain,
       function graniteFinish(){c.putImageData(pixels,0,0)})
   },true)
   grain.wrapS=grain.wrapT=T.RepeatWrapping
   grain.anisotropy=4
   const granite=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.007,roughness:.748,vertexColors:true,side:T.DoubleSide})
   const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.322,metalness:.314,bumpMap:grain,bumpScale:.0034,side:T.DoubleSide})
   enamel.name='Madison · water-worn iron'
   granite.name='Madison · North Jay granite'
   return {granite,enamel}
 }
 // Materials at all levels share the world clock. No registered per-frame
 // callbacks, render targets or additional scene traversal for reflections.
 function surface(atlas,small){
   const m=new T.MeshStandardMaterial({roughness:.176,metalness:.061,color:0x424736})
   m.name=small?'Madison · fountain basin':'Madison · reflecting pool'
   m.customProgramCacheKey=()=>small?'Madison basin 6':'Madison pool 6'
   m.userData.noShadow=true
   m.onBeforeCompile=sh=>{
     sh.uniforms.mClock=k.time
     sh.uniforms.mGrove={value:atlas}
     sh.vertexShader='varying vec2 mPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mPoint=uv;')
     sh.fragmentShader='varying vec2 mPoint; uniform sampler2D mGrove; uniform float mClock;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=mPoint;
       float d=length(p), edge=${small?'4.54':'6.52'}-d;
       float sec=mClock;
       float a=sin(p.x*4.71+p.y*6.36+sec*1.884);
       float b=sin(p.y*8.24-p.x*4.12+1.114*a-sec*2.353);
       vec2 ripple=vec2(a,b)+vec2(sin(p.y*15.+p.x*1.653-sec*1.74+b),
                    cos(p.x*11.315-p.y*6.17+sec*2.43-a))*.628;
       float noiseX=sin(p.y*22.5-p.x*17.2+sec*2.749+ripple.x);
       float noiseY=cos(p.y*22.74+p.x*31.7+sec*3.49+ripple.y);
       ripple+=.423*vec2(noiseX,noiseY);
       float wake=0.;
       ${small?`
       float spring=d-1.363;
       wake=exp(-abs(spring)*.97);
       float radial=sin(spring*35.4-sec*9.76+1.093*a)+.45*cos(d*51.-sec*11.62+1.61*b);
       ripple=ripple*(.008+.017*wake)+p*(.049*radial*wake/max(.01,d));
       `:`
       ripple*=.00368;
       `}
       vec3 dir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       dir.xz=mat2(.998032,.062706,-.062706,.998032)*dir.xz;
       vec3 nn=normalize(vec3(ripple.x,1.,ripple.y));
       vec3 ray=reflect(-dir,nn);
       float slope=max(.003,ray.y/max(.015,length(ray.xz)));
       vec2 axis=normalize(ray.xz+vec2(.00001));
       float run=-dot(p,axis);
       float miss=length(p+axis*run);
       float sunward=max(0.,dot(ray,normalize(vec3(.5,.68,.42))));
       // View-dependent parallax of trees, masonry skyline and rim.
       float t=run+sqrt(max(0.,24.*24.-miss*miss));
       vec2 q=p+t*axis;
       float uvx=.5+atan(q.x,q.y)*.159155;
       float uvy=clamp(atan(t*slope/24.)*.63662,0.,1.);
       // Fold the gradient across the azimuth seam at due north.
       vec2 tx=vec2(uvx,uvy),dx=dFdx(tx),dy=dFdy(tx);
       dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
       vec3 reflection=textureGrad(mGrove,tx,dx*.716,dy*.716).rgb*.731;
       float rimRun=run+sqrt(max(0.,${small?'20.61':'42.51'}-miss*miss));
       float y=rimRun*slope;
       vec2 crossRim=p+axis*rimRun;
       float theta=atan(crossRim.x,crossRim.y);
       float wet=(.55+.32*a+.11*noiseX);
       vec3 stone=vec3(.138,.111,.092)*(.87+.23*wet);
       reflection=mix(stone,reflection,smoothstep(.086,.111,y));
       ${small?`
         float rho=abs(fract(theta*7.6394+.5)-.5);
         float urn=abs(fract((theta-.3927)*1.27324+.5)-.5)*3.63;
         float under=step(y,.195);
         float grille=(1.-smoothstep(.01,.067,abs(y-.819)))*.84;
         grille=max(grille,(1.-smoothstep(.018,.038,rho))*step(y,.823));
         grille=max(grille,(1.-smoothstep(.143,.21,urn))*step(y,1.17));
         grille=max(grille,(1.-smoothstep(.403,.54,urn))*step(abs(y-1.16),.193));
         reflection=mix(reflection,vec3(.016,.019,.022),grille);
         reflection=mix(reflection,stone*.62,under);
         float baseY=run*slope;
         float width=mix(.191,.286,1.-smoothstep(1.165,1.971,baseY));
         width=mix(1.006,width,smoothstep(.81,1.19,baseY));
         float obstruction=(1.-smoothstep(width-.024,width+.031,miss))*step(.0,run)*(1.-smoothstep(4.,4.255,baseY));
         float lip0=length(p+axis*(2.27/slope));
         float lip1=length(p+axis*(3.16/slope));
         float lip2=length(p+axis*(4.01/slope));
         obstruction=max(obstruction,1.-smoothstep(.654,.743,lip0));
         obstruction=max(obstruction,1.-smoothstep(.426,.541,lip1));
         obstruction=max(obstruction,1.-smoothstep(.251,.364,lip2));
         reflection=mix(reflection,vec3(.012,.018,.017),obstruction*.946);
       `:`
         // Mirror the span of the 17'6" Farragut exedra and pier to
         // the north, at their actual displacements from this pool.
         float path=(16.85+p.y)/max(.001,-axis.y);
         float x=abs(p.x+axis.x*path+1.9),h=path*slope;
         float reach=h<1.79?2.661:h<2.78?.633:h<4.79?.392:h<5.37?.204:0.;
         float fill=step(h,5.37)*step(axis.y,-.01)*(1.-smoothstep(reach-.037,reach+.031,x));
         vec3 plinth=vec3(.127,.109,.093)*(.93+.13*sin(h*36.)+.081*noiseY);
         reflection=mix(reflection,h<2.78?plinth:vec3(.014,.021,.022),fill);
         // Immersed plants near both banks cast a shallow contact shadow.
         float root=length(vec2(abs(p.x)-4.99,max(abs(p.y)-.562,0.)));
         reflection*=.371+.629*smoothstep(.159,.593,root);
       `}
       float fres=pow(1.-clamp(dot(dir,nn),0.,1.),3.);
       vec3 bed=vec3(.032,.037,.023)*(.68+.18*a+.08*b);
       vec3 water=mix(bed,reflection,clamp(.373+.789*fres,.311,.954));
       water+=min(vec3(.074),outgoingLight*.213);
       float sparkle=pow(sunward,405.)*.813+wake*.073*max(0.,noiseX*noiseY);
       water+=vec3(.963,.941,.842)*sparkle;
       water*=mix(.581,1.,smoothstep(-.011,.29,edge));
       outgoingLight=water;
       #include <opaque_fragment>
     `)
   }
   return m
 }
 function spray(){
   const m=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true})
   m.name='Madison · fountain jets'
   m.userData.noShadow=true
   m.forceSinglePass=true
   m.customProgramCacheKey=()=> 'Madison droplet 4'
   m.onBeforeCompile=sh=>{
     sh.uniforms.mClock=k.time
     sh.vertexShader='uniform float mClock;varying vec2 trace;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       trace=uv;
       float phase=mClock*.892+color.r*6.28;
       if(color.b>.875){
         // Airborne beads are short camera-facing splinters. Each starts
         // from a fixed origin on the ring and advances ballistically.
         float time=fract(color.r+mClock*(.93+color.g*.32));
         float phi=6.283*color.g;
         float height=.03+color.g*.13;
         vec3 offset=vec3(cos(phi)*.12*time,time*(1.-time)*height*4.,sin(phi)*.12*time);
         transformed+=offset+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*uv.x*.016
            +vec3(0.,uv.y*.031,0.);
       }else{
         float fade=smoothstep(.0,.31,uv.x);
         transformed.xz+=vec2(sin(phase*2.862-uv.x*3.),cos(phase*2.47-uv.x*4.13))*fade*.023;
       }`)
     sh.fragmentShader='uniform float mClock;varying vec2 trace;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float phase=6.283185*vColor.r;
       float arc=trace.x;
       if(vColor.b>.875){
         float d=length(trace);
         diffuseColor=vec4(vec3(.887,.921,1.),.577*(1.-smoothstep(.219,.561,d)));
       }else{
         float u=arc*(1.2+vColor.g*.43)-mClock*(1.54+vColor.g*.51);
         float knot=sin(21.46*u+phase)+.66*cos(u*35.114-phase+trace.y*.773);
         float rib=1.-smoothstep(.063,.569,abs(trace.y+.146*sin(u*36.124-phase)));
         float motion=sin(u*55.36+phase*3.+trace.y*2.34);
         float sparkle=smoothstep(.53,1.,motion);
         float alpha=mix(.225,.462,rib)*smoothstep(-1.29,.023,knot+.646-arc*.85);
         if(vColor.b>.399)alpha=max(alpha,.397*max(.25,rib));
         diffuseColor=vec4(mix(vec3(.282,.333,.367),vec3(1.,1.07,1.121),.727*sparkle+rib*.303),alpha+.181*sparkle);
       }
     `)
   }
   return m
 }
 // Four small original botanical swatches. A continuous petal strip in
 // the final tile lets the larger tulips keep a shaded rim at eye level.
 function planting(){
   const rand=k.rng(42562)
   const map=k.tex(512,512,c=>{
     let swatch=0
     function basinBouquets(){
       const j=swatch++
       c.save();c.translate(j%2*256,j>1?256:0)
       c.lineCap='round'
       const stem=(x,y,u,v,w,color)=>{
          c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
       }
       const oval=(x,y,w,h,a,color)=>{
          c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
       }
       for(let n=0;n<70;n++){
         const a=rand()*tau,d=sqrt(rand()),x=128+d*cos(a)*99,y=126+d*sin(a)*100
         stem(128,248,x,y,2.1,'#354926')
         for(let t=0;t<6;t++){
           const b=a+t*2.407+(rand()-.5)*.62,r=9+rand()*11
           const l=18+rand()*22+9*(1-y/256)
           const u=x+r*cos(b)*.54,v=y+r*sin(b)*.54
           oval(u,v,r,r*(j===2?.664:.434),b,j===2?'hsl(123,11%,'+(l+32)+'%)':'hsl('+(80+rand()*49)+',49%,'+l+'%)')
           if(j===1||j===0&&t===3)oval(u,v,r*.816,r*.193,b,'#d3cb4f88')
           stem(x,y,x+cos(b)*r*1.32,y+sin(b)*r*1.32,.89,'#b6ce6f9b')
         }
       }
       if(j===1)for(let t=0;t<9;t++){
          const x=58+(t%3)*70+rand()*32-16,y=39+floor(t/3)*57+rand()*28
          const R=14+rand()*14,f=5,hue=331+rand()*18,l=54
          oval(x+3,y+7,R*.929,R,0,'#0e22177d')
          for(let i=0;i<f;i++){
            const u=tau*i/f,r=R*(.916+.162*rand())
            oval(x+cos(u)*r*.548,y+sin(u)*r*.548,r*.52,r*.357,u,'hsl('+hue+',83%,'+(l+rand()*17)+'%)')
            stem(x,y,x+cos(u)*r*.86,y+sin(u)*r*.86,.91,'#f6ab5a99')
          }
          oval(x,y,R*.224,R*.236,0,'#683821')
          oval(x,y,R*.173,R*.161,0,'#d9761e')
          oval(x-2,y-1,R*.088,R*.082,0,'#ffbf42')
       }
       c.restore()
     }
     function basinPetals(){
       const g=c.createLinearGradient(0,256,0,512)
       g.addColorStop(0,'#ffffee');g.addColorStop(.38,'#ffefdf')
       g.addColorStop(.65,'#d59a91');g.addColorStop(1,'#733929')
       c.fillStyle=g;c.fillRect(256,256,256,256)
       for(let i=0;i<6;i++)for(let j=0;j<20;j++){
         const x=256+(i+j/20)*256/6
         c.strokeStyle=j?j%2?'#fffad434':'#ab503727':'#5a242759'
         c.lineWidth=j?1:5;c.beginPath();c.moveTo(x,260+rand()*34)
         c.quadraticCurveTo(x-6,311,x+9,507);c.stroke()
       }
       // Longitudinal veins and a folded keel for the large lanceolate leaves.
       const keel=c.createLinearGradient(291,0,507,0)
       for(let [pos,col] of [[0,'#ffffca'],[.224,'#d2dfa8'],[.48,'#eedca3'],[.5,'#ffffd3'],[.52,'#98a78b'],[.79,'#c7d5ad'],[1,'#ffffc2']])keel.addColorStop(pos,col)
       c.fillStyle=keel;c.fillRect(290,462,222,50)
       for(let i=291;i<512;i+=2){
         c.strokeStyle=i%5?'#7d733258':'#f4ffcd61'
         c.beginPath();c.moveTo(i,464);c.lineTo(i+3,512);c.stroke()
       }
       c.fillStyle='#ffffff';c.fillRect(256,480,32,32)
     }
     phases(basinBouquets,basinBouquets,basinBouquets,basinPetals)
   })
   const m=new T.MeshLambertMaterial({map,alphaTest:.441,side:T.DoubleSide,vertexColors:true})
   m.name='Madison · summer planting'
   return m
 }
 function nosegay(urn){
   // Canted low domes follow the volume of each clump. The outside
   // clusters lean out over the edge. Nothing turns to face the viewer.
   const rand=k.rng(rng()*16777216|0)
   mesh(M.planting,(pt,q)=>{
     for(let i=0;i<(urn?28:13);i++){
       const a=i*2.4+rand()*.119
       const r=urn?.382*sqrt(i/28):.261*sqrt(i/13)
       const x=r*cos(a),z=r*sin(a),w=.116+.084*rand()
       const Y=(urn?.185:.103)+rand()*.086-.176*r,h=.11+rand()*.06
       const s=urn?(i%4===1?1:0):(i%5?2:0)
       const t=a+rand()*1.426-.713
       for(let b=0;b<3;b++)for(let c=0;c<3;c++){
          const f=b-1,l=c-1,v=.198-(f*f+l*l)*.073
          const X=x+w*(f*cos(t)-l*sin(t))
          const Z=z+w*(f*sin(t)+l*cos(t))
          const id=pt([X,Y+v-.198+h*f*(i%3===0?.79:-.66),Z],
             .004+(s%2)*.5+b*.246,.504-floor(s/2)*.5+c*.246,0xfffdfb,1.+v*1.74)
          if(b&&c)q(id-4,id-1,id,id-3)
       }
     }
   })
 }
 function waterWorks(m,atlas){
   m.pool=surface(atlas,false);m.fountain=surface(atlas,true);m.spray=spray()
   m.wet=new T.MeshStandardMaterial({roughness:.256,metalness:.181,map:m.granite.map,vertexColors:true,side:T.DoubleSide,bumpMap:m.granite.map,bumpScale:.0059})
   m.wet.name='Madison · wet plinth'
   m.wet.customProgramCacheKey=()=>'Madison wet'
   m.wet.onBeforeCompile=sh=>{
      sh.uniforms.mClock=k.time
      sh.fragmentShader='uniform float mClock;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 uv=vMapUv;
        float u=uv.x*77.86, v=uv.y*5.63;
        float r=sin(u+v*.419+sin(u*3.31+v*.446));
        float trail=sin(2.91*u+v*.448)+sin(u*.432+v*.231)+.631*r;
        float flow=sin(v*7.2-mClock*3.7+u*.21+trail);
        float streak=smoothstep(.64,2.6,trail+.236*flow);
        vec3 patina=vec3(.039,.057,.045);
        outgoingLight=mix(outgoingLight,patina,.418*streak);
        outgoingLight+=vec3(.054,.058,.061)*(.5+.5*flow)*streak;
        outgoingLight+=vec3(.112,.127,.14)*pow(1.-min(1.,abs(dot(normalize(vViewPosition),normal))),3.);
        #include <opaque_fragment>
      `)
   }
   m.petals=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x101509})
   m.inscription=new T.MeshStandardMaterial({map:k.tex(512,144,c=>{
     c.fillStyle='#382f24';c.fillRect(0,0,512,144)
     c.strokeStyle='#ae9874';c.lineWidth=3;c.strokeRect(6,6,500,132)
     c.fillStyle='#ead0a4';c.font='bold 15px Georgia';c.textAlign='center'
     const lines=['FOUNTAIN ORIGINALLY STOOD ON SITE OF OLD POST OFFICE.','BEGUN IN 1842, COMPLETED JAN. 7, 1843. EMBELLISHED 1847.',
       'IT WAS REMOVED TO MADISON SQUARE PARK','AND REDEDICATED JUNE 28, 1867.']
     lines.forEach((s,i)=>c.fillText(s,256,42+22*i,479))
   }),metalness:.224,roughness:.488})
   return m
 }
 let M
 // A single indexed buffer per batch. Position, tint and UV are kept in
 // the rotated park frame until the kit bakes its transform.
 function mesh(mat,fn){
   const pos=[],uv=[],col=[],ix=[],C=new T.Color()
   let last
   function pt(a,u,v,color,light=1){
     pos.push(a[0],a[1],a[2]);uv.push(u,v)
     if(Array.isArray(color))col.push(color[0],color[1],color[2])
     else {if(last!==color)C.set(last=color);col.push(C.r*light,C.g*light,C.b*light)}
     return pos.length/3-1
   }
   const quad=(a,b,c,d)=>ix.push(a,b,c,a,c,d)
   fn(pt,quad,ix)
   if(!ix.length)return
   const g=new T.BufferGeometry()
   for(let [name,v,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,mat);g.dispose()
 }
 function turn(profile,mat,color,segments,flutes=0,start=0,end=tau){
   mesh(mat,(pt,q)=>{
     const n=profile.length,arclen=[0]
     for(let j=1;j<n;j++)arclen.push(arclen[j-1]+hypot(profile[j][1]-profile[j-1][1],profile[j][0]-profile[j-1][0])/.914)
     for(let i=0;i<=segments;i++){
       const a=start+(end-start)*i/segments,f=cos(flutes*a)
       const x=sin(a),z=cos(a),u=a*profile[0][0]/.914
       for(let j=0;j<n;j++){
         const row=profile[j],relief=row[3]||0,r=row[0]+relief*f
         const p=pt([r*x,row[1],r*z],u,arclen[j],color,(row[2]||1)*(1+min(.2,abs(relief)*6)*f))
         if(i&&j)q(p-1-n,p-1,p,p-n)
       }
     }
   })
 }
 function disc(radius,h,mat){
   const n=fine?112:near?62:36
   mesh(mat,(pt,q,ix)=>{
     pt([0,h,0],0,0,0xffffff)
     for(let i=0;i<=n;i++){
       const p=radial(i*tau/n,radius,h)
       pt(p,p[0],p[2],0xffffff)
       if(i)ix.push(0,i,i+1)
     }
   })
 }
 function currents(){
   mesh(M.spray,(pt,q)=>{
     function jet(f,w,n,g,top=false){
       const c=[rng(),g,top?.57:.021],p=f(0)
       const a=atan2(p[0],p[2])+rng()*PI
       for(let i=0;i<=n;i++){
         const u=i/n,r=w*(1-.429*u+.17*rng())
         const [x,y,z]=f(u)
         for(let s of [-1,1]){
           const idx=pt([x+cos(a)*s*r,y,z-sin(a)*s*r],u,s*.5,c)
           if(i&&s===1)q(idx-3,idx-2,idx,idx-1)
         }
       }
     }
     function bead(p){
       const c=[rng(),rng(),1]
       const a=pt(p,-.5,-.5,c)
       pt(p,.5,-.5,c);pt(p,.5,.5,c);pt(p,-.5,.5,c);q(a,a+1,a+2,a+3)
     }
     loop(11,(a,j)=>{
       const H=.424+.109*rng()
       const path=u=>radial(a,.169+.135*u,4.174+.002*sin(a*4)+4*H*u*(1-u))
       jet(path,.017,12,.875,true)
       jet(path,.011,10,.93,true)
       if(fine)for(let t=0;t<3;t++)bead(path(.5+.27*rng()))
     })
     for(let [h,t,r,R,n] of [[4.107,3.242,.294,.403,11],[3.229,2.354,.458,.579,14],[2.355,heightF,.715,1.286,18]]){
       loop(n,(a,j)=>{
         let A=a+.047*sin(5*a+.42)
         const groups=(fine?3:2)+(j%2)
         for(let l=0;l<groups;l++){
           const theta=A+.121*(rng()-.5)
           const L=R+(rng()-.37)*(h<3?.418:.096),H=h+.029*rng(),tint=rng()
           const f=u=>radial(theta+.043*sin(u*2*tau+j)*u,r+(L-r)*u,H-(H-t)*u*u)
           jet(f,.008+.013*rng(),fine?8:6,tint)
           if(fine){
             for(let i=0;i<3;i++)bead(f(.997))
             if(h<3)bead(f(.73+.259*rng()))
           }
         }
       })
     }
   })
 }
 function coping(r,large){
   const n=large?44:36,count=2,inside=large?r-.51:r-.553
   const profile=large?
     [[r-.047,-.251],[r-.047,.073,.53],[r+.004,.105,.72],[r+.006,.137],[r-.014,.166,1.25],
      [r-.072,.178,1.22],[inside+.041,.175,1.1],[inside,.154],[inside-.014,.125,.78],[inside+.014,.082,.41],[inside+.018,-.22,.22]]:
     [[r-.074,-.208,.29],[r-.074,.029,.62],[r-.008,.052,.82],[r+.013,.087],[r+.007,.112,1.26],[r-.037,.142],
      [r-.065,.145,.69],[r-.106,.193],[r-.128,.254,1.139],[r-.209,.287,1.034],[r-.416,.294],[inside+.022,.281],
      [inside,.247,.75],[inside+.014,.186,.404],[inside+.033,.157,.266],[inside+.027,-.15,.37]]
   // A dark return just inside the open hairline joints.
   turn([[r-.093,-.12],[r-.081,large?.096:.123],[r-.182,large?.123:.231],[inside+.043,large?.119:.244],[inside+.094,-.162]],M.granite,0x736a61,n*count)
   loop(n,(a,j)=>{
     const u=a+.00075,v=a+tau/n-.00075
     turn(profile,M.granite,[0xe4ded3,0xeae3dc,0xd7d2ca,0xdddbd5,0xe5ddd6][floor(rng()*5)],count,0,u,v)
   })
   turn([[inside+.011,-.126],[inside-.022,.099],[inside+.011,.124]],M.wet,large?0x564d41:0x84543d,n*count)
   disc(inside+.064,large?heightP:heightF,large?M.pool:M.fountain)
   if(near){
     // Fallen leaves gathering against granite and along the waterline.
     mesh(M.petals,(pt,q)=>{
       for(let j=0;j<(large?127:48);j++){
         const a=tau*rng(),w=.031+rng()*.077,b=tau*rng()
         const t=rng(),water=t<.69
         const R=water?(inside-.096)*(.28+.72*Math.pow(rng(),.185)):r+.183+rng()*.441
         let [x,,z]=radial(a,R,0)
         const y=water?(large?heightP:heightF)+.006+.003*rng():.012+.012*rng()
         let c=[0x92774d,0xa99455,0x88813e,0x735b39,0x566632][floor(rng()*5)]
         const P=(u,v,h)=>pt([x+w*(u*cos(b)-v*sin(b)),y+h,z+w*(v*cos(b)+u*sin(b))],u,v,c)
         const i=P(-.52,0,.002)
         P(-.14,-.26,.004);P(.52,0,.011);P(.16,.194,.006)
         q(i,i+1,i+2,i+3)
       }
     })
   }
 }
 function rail(r,startPanel){
   const radius=r-.317,spacing=tau/8,y=.948
   
   // Iron ribbon scrolls drawn on the cylinder of the actual railing.
   // A straight extrusion would leave visible gaps between panels.
   mesh(M.enamel,(pt,q)=>{
     const strip=(f,n,w,d,c,cap=false)=>{
       for(let i=0;i<=n;i++){
         const [x,y]=f(i/n),[x1,y1]=f((i-.02)/n),[x2,y2]=f((i+.02)/n)
         const D=hypot(x2-x1,y2-y1)||1
         for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
           const t=(x+w*a*(y2-y1)/D)/radius
           const j=pt(radial(t,radius+b*d,y-w*a*(x2-x1)/D),i*.071,b*.013,c)
           if(i&&a===-1&&b===1)q(j-5,j-4,j,j-1)
           if(i&&a===1&&b===-1)q(j-5,j-4,j,j-1)
           if(i&&(n===1||cap)&&a===-1&&b===1){q(j-4,j-7,j-3,j);q(j-6,j-5,j-1,j-2)}
         }
       }
     }
     for(let i=startPanel;i<startPanel+4;i++){
       const a=tau*i/8
       const start=(a+angle)*radius+.365,end=(a+angle+spacing)*radius-.365
       const span=(end-start)/5
       strip(t=>[start+(end-start)*t,y],16,.018,.025,gun,true)
       strip(t=>[start+(end-start)*t,.348],14,.012,.017,dark,true)
       for(let j=0;j<=5;j++){
         const D=start+j*span
         strip(t=>[D,.273+t*.69],1,.012,.017,gun)
         if(!near||j===5)continue
         const center=D+span*.5
         for(let side of [-1,1]){
           const p=t=>[center+side*(span*.5-.011)*sin(t*PI/2),.937-.302*(1-cos(t*PI/2))]
           strip(p,fine?7:5,.01,.011,dark)
           strip(t=>{
             const theta=t*7.73,r=.152*(1-.867*t)
             return [center+side*(span*.5-.168+r*cos(theta)),.635-r*sin(theta)-.086*t]
           },fine?14:9,.01,.011,gun)
         }
       }
     }
   })
 }
 function flowers(urn){
   // Summer accents documented at these two fountains by the Conservancy.
   // https://madisonsquarepark.org/community/news/2024/06/summer-blooms-in-madison-square-park/
   nosegay(urn)
   const colors=urn?[0xf45f91,0xdd174f,0xfe6593,0xff99b8,0xcf3272]:[0xe8e7d9,0xe1c5d8,0xebd9e6]
   mesh(M.planting,(add,q,ix)=>{
     const pt=(p,u,v,c,l=1)=>add(p,.531,.031,c,l)
     loop(urn?46:22,(a,j)=>{
       const r=sqrt(rng())*(urn?.388:.298)
       const h=urn?.314+.213*rng()-.191*r:.19+.246*rng()
       const w=urn?.027+rng()*.03:.044+rng()*.042,dx=cos(a),dz=sin(a)
       const x=dx*r,z=dz*r,d=.091+rng()*.121
       const col=(urn?[0x9ea537,0x455d2e,0x8e9d3c,0x477139]:[0xe1e6d9,0xb8c9bb,0xc6cfc8,0xa4b3ac])[j%4]
       const edge=(t,v,Y)=>add([x+d*t*t*dx+v*dz,Y,z+d*t*t*dz-v*dx],.782+.203*v/w,.009+.076*t,col,.67+1.12*t)
       const i=edge(0,0,0)
       edge(.444,-w*.939,h*.449);edge(.444,w*.94,h*.461)
       edge(.707,-w*.584,h*.711);edge(.707,w*.601,h*.741)
       edge(1,0,h*(.817+.225*rng()))
       ix.push(i,i+1,i+2,i+3,i+4,i+5)
       q(i+1,i+3,i+4,i+2)
       if(j%(urn?2:8)!==0)return
       const high=urn&&j%9===0
       const c=colors[(rng()*colors.length)|0]
       const H=h*(high?1.176:.954)
       const p=pt([x-.005,0,z-.003],0,0,col)
       pt([x+.005,0,z+.003],0,0,col);pt([x+.005,H,z+.003],0,0,col);pt([x-.005,H,z-.003],0,0,col)
       q(p,p+1,p+2,p+3)
       {
         const pitch=.18+.43*rng()
         for(let l=0;l<5;l++){
           const t=l*tau/5+a,rad=.033+.018*rng()
           const P=(A,D,Q,v)=>add([x+rad*cos(A)*D,H+Q-rad*D*pitch*cos(A-a),z+rad*sin(A)*D],.581+.115*(A-t),.109+.378*D,c,v*1.23)
           const b=P(t,.194,-.004,.714)
           P(t-.626,.639,.013,.896);P(t-.311,.981,.017,1.02)
           P(t+.306,.98,.019,1.18);P(t+.603,.628,.013,1.066)
           q(b,b+1,b+2,b+3);ix.push(b,b+3,b+4)
         }
         const b=pt([x-.006,H,z-.005],0,0,0xfbb532)
         pt([x+.005,H,z-.005],1,0,0xffd555)
         pt([x+.005,H,z+.005],1,1,0xffc748)
         pt([x-.006,H,z+.005],0,1,0xffdd53)
         q(b,b+1,b+2,b+3)
       }
     })
   })
 }
 function urns(r,startUrn){
   const radius=r-.314
   for(let j=startUrn;j<startUrn+2;j++)G(0,0,0,tau*j/8+angle,()=>{
     G(0,0,radius,0,()=>{
       const n=fine?20:14
       B(0,.121,0,.718,.503,.773,0xa9a197)
       B(0,.383,0,.723,.061,.745,0xc8bdb3)
       turn([[.365,.395],[.365,.485],[.337,.537],[.301,.557],[.248,.588]],M.enamel,gun,8)
       turn([[.261,.554],[.296,.583],[.292,.621],[.221,.653],[.163,.728],[.165,.798],
          [.222,.844],[.268,.856],[.285,.892],[.337,.925],[.447,.996],[.494,1.058],
          [.492,1.088],[.519,1.106],[.534,1.144],[.522,1.182],[.469,1.179],[.437,1.108]],M.enamel,gun,n)
       column(0,0,.458,1.093,1.149,0x453722,n)
       if(near){
         turn([[.497,1.061],[.507,1.088],[.494,1.11]],M.wet,0x313132,n)
         if(j===1||j===5){
           B(0,.208,.398,.578,.169,.028,0x534938)
           k.plane(0,.208,.414,.551,.15,M.inscription)
           for(let s of [-1,1])for(let t of [-1,1])B(s*.282,.208+t*.063,.416,.011,.011,.009,brass)
         }
       }
       G(0,1.137,0,0,()=>flowers(true))
     })
   })
 }
 function ironwork(){
   const n=fine?42:28,c=0x414645
   turn([[1.046,-.19],[1.044,.126,.376],[1.044,.374,.665],[1.052,.848,1.23],[1.018,.894],[.951,.911],[.472,1.122],[.501,1.145],[.494,1.185],[.41,1.211],[.309,1.244]],M.wet,0x51493e,n)
   mesh(M.wet,(pt,q)=>{
     loop(14,(a,j)=>{
       const N=fine?10:5
       for(let l=0;l<=N;l++){
         const t=l/N,p=a+(t-.5)*tau/14
         const s=sin(PI*t)**.53
         const i=pt(radial(p,.614,1.071),t,0,0x595348)
         pt(radial(p,.841+.142*s,.985-.064*s),t,1,0x69635c)
         if(l)q(i-2,i-1,i+1,i)
       }
     })
   })
   phases(brackets,basinTiers)
 }
 function brackets(){
   const n=fine?42:28,c=0x414645
   turn([[.297,1.182],[.313,1.263],[.268,1.313],[.24,1.379],[.252,1.481,1,.014],[.226,1.556],
     [.201,1.668,1,.037],[.179,1.883],[.219,1.991],[.257,2.068],[.207,2.141]],M.enamel,c,n,7)
   // Open volute brackets above the scalloped stone foot.
   loop(6,(a,j)=>{
      const p=t=>radial(a,.213+.182*sin(PI*t)**.62,1.297+.69*t)
      for(let i=0;i<(fine?8:4);i++){
         const u=fine?8:4
         R(...p(i/u),...p((i+1)/u),i===0?.053:.031,c,5)
      }
      if(near)for(let y of [1.314,1.911])R(...radial(a,.26,y),...radial(a,.355,y),.065,gun,8)
   })
   for(let [y,h,r] of [[2.331,3.122,.126],[3.224,4.035,.089]]){
     const f=(v,u,t=0)=>[r*v,y+(h-y)*u,1,t]
     turn([f(1.12,0),f(1.28,.073),f(1.26,.108),f(.97,.151),f(1.04,.209),f(1.12,.266),
       f(.986,.356,.018),f(.61,.626,.019),f(.634,.686),f(.971,.72),f(.989,.765),f(.834,.789),f(1.13,.895),f(1.2,1)],M.enamel,c,n,8)
   }
 }
 function basinTiers(){
   const nr=fine?48:30,c=0x414645
   for(let [r,y,h,F] of [[.73,2.357,.334,18],[.486,3.247,.232,14],[.301,4.124,.171,11]]){
      const p=(x,t,dr=0)=>[r*x,y+t*h,1,dr*r]
      turn([p(.184,-1.04),p(.376,-.87,.041),p(.48,-.76,.056),p(.75,-.621,.053),p(.887,-.452,.047),
        p(.931,-.282,.031),p(.953,-.213),p(1,-.191),p(1,.014),p(.943,.052),p(.873,-.134),p(.57,-.257),p(.12,-.337)],M.enamel,c,nr,F)
      turn([p(.123,-.063),p(.96,-.066),p(.963,-.036),p(.021,-.028)],M.wet,0x81939a,nr)
      if(near)loop(F,(a,j)=>{
         const t=a+PI/F
         const P=t0=>radial(t,.35*r+r*.584*t0,y-h*(.996-.526*t0-.185*t0*t0))
         R(...P(0),...P(.5),.016,gun,4)
         R(...P(.5),...P(1),.016,gun,4)
      })
   }
   turn([[.084,4.113],[.081,4.172],[.057,4.211],[.081,4.25],[.057,4.32],[.016,4.352],[.004,4.365]],M.wet,0x383632,14)
   if(near)phases(currents)
 }
 function pondPlants(){
   for(const [a,r] of [[1.72,4.918],[-1.475,5.164],[-1.62,4.881],[1.48,4.992]]){
     const [x,,z]=radial(a,r,0)
     column(x,z,.346,-.093,.068,0x2a3423,16)
     G(x,heightP,z,0,()=>flowers(false))
   }
 }
 function distant(r,large){
   const h=large?.176:.299,inside=r-(large?.51:.55)
   turn([[r,-.199],[r,h*.42],[r-.117,h],[inside,h],[inside,-.142]],M.granite,0xdfdad4,large?44:36)
   disc(inside+.04,large?heightP:heightF,large?M.pool:M.fountain)
   if(large)return
   turn([[1.046,0],[1.046,.841],[.397,1.215],[.249,1.469],[.207,2.077],
         [.709,2.297],[.726,2.352],[.124,2.379],[.108,3.031],[.475,3.222],[.116,3.247],
         [.074,4.006],[.301,4.124],[.061,4.137],[.061,4.312]],M.enamel,gun,16)
   turn([[r-.308,.886],[r-.308,.943],[r-.341,.943],[r-.341,.886]],M.enamel,gun,48)
   loop(8,(a,j)=>{
     const [x,,z]=radial(a+angle,r-.314,0)
     B(x,.182,z,.72,.511,.774,0xacaaa1,a+angle)
     lathe(x,z,[[.367,.398],[.206,.72],[.512,1.026],[.531,1.172],[.143,1.172]],10,gun)
     lathe(x,z,[[.472,1.146],[.311,1.384],[.023,1.426]],8,0x5a743e)
     for(let i=0;i<4;i++){
       const [u,,v]=radial(a+angle+tau*(i+.5)/32,r-.317,0)
       B(u,.599,v,.038,.719,.038,dark)
     }
   })
   mesh(M.spray,(pt,q)=>{
     loop(14,(a,j)=>{
       for(let [h,t,r,R] of [[2.355,heightF,.715,1.242],[3.224,2.35,.476,.587],[4.118,3.23,.301,.428]]){
         const color=[j/14,.322,.021]
         for(let l=0;l<=3;l++){
           const f=l/3,rad=r+(R-r)*f
           const i=pt(radial(a-.03,rad,h+(t-h)*f*f),f,-.5,color)
           pt(radial(a+.03,rad,h+(t-h)*f*f),f,.5,color)
           if(l)q(i-2,i-1,i+1,i)
         }
       }
     })
   })
 }
 // Paint in small, ordered tasks. Only fully drawn canvases become
 // visible in the shared cache. If a jump cancels the current group
 // the next build can safely resume with a clean material.
 function basinMaterials(){
   M=cache.madisonBasins
   if(!M){
     M=rock()
     phases(function basinSkyline(){
       const atlas=parkAtlas()
       phases(function basinFinish(){cache.madisonBasins=waterWorks(M,atlas)})
     })
   }
   if(near&&!M.planting){
     const blooms=planting()
     phases(function bouquetFinish(){M.planting=blooms})
   }
 }
 function pools(){
   phases(basinMaterials)
   for(let [x,z,r] of fixed.slice(0,2)){
     const large=r>6
     G(x,0,z,0,()=>{
       if(!near){phases(function distantBasin(){distant(r,large)});return}
       phases(function basinRim(){coping(r,large)})
       if(large){phases(pondPlants);return}
       // Work in half circles without disconnecting a profile. The kit
       // merges the material pages at the end, with no added draw calls.
       phases(function frontScrolls(){rail(r,0)},function backScrolls(){rail(r,4)},
         function frontUrns(){urns(r,0)},function sideUrns(){urns(r,2)},
         function backUrns(){urns(r,4)},function lastUrns(){urns(r,6)},ironwork)
     })
   }
 }
 return {pools}
}
