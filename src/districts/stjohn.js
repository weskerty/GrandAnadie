'use strict'
// Cathedral Church of St John the Divine and the Close. Design x = east
// from Amsterdam, design z = south of the nave axis, metres.
// See research/stjohn.md for survey, registrations and approximations.
;(()=>{
 const {PI:pi,sin,cos,sqrt,hypot,min,max,abs,atan2,round,floor}=Math,tau=2*pi,half=pi/2,both=[-1,1]
 const bins=['1082706','1089329','1086189','1086190','1089328','1082828','1056908','1056909','1082738','1078616']
 const stone=0xb2a897,light=0xd9ceba,trim=0x8c8275,slate=0x535961,shadow=0x403a36,iron=0x28282c,copper=0x477168
 const bronze=0x836039,brass=0xdfaf5b,pale=0xeee6d0,wood=0x744127,oak=0x49291c,blue=0x202c4e,cream=0xe4d3b8,red=0x95282e
 const H=39.57,Z=-34,first=36.616,dx=9.016,last=first+8*dx,centre=125.872
 const piers=[8.538,15.401]
 const walls=[],box=(x,z,w,d)=>[[x-w/2-100,z+Z-d/2],[x+w/2-100,z+Z-d/2],[x+w/2-100,z+Z+d/2],[x-w/2-100,z+Z+d/2]]
 const wall=(x,z,w,d)=>walls.push(box(x,z,w,d))
 const ring=(x,z,r,n=12)=>walls.push(Array.from({length:n},(_,i)=>[x-100+r*cos(tau*i/n),z+Z+r*sin(tau*i/n)]))
 const cafeY=33.831,cafeZ=104.23
 const cafePad=(x,z)=>cafeY-.041+.023*(x+23.5)-.0347*(z-cafeZ)
 wall(-49.39,102.824,21.163,29.001)
 wall(-31.839,94.424,13.709,12.21)
 wall(-31.839,112.476,13.709,9.89)
 for(let t of both){
    wall(-31.951,cafeZ+t*3.534,13.787,.207)
    wall(-25.077,cafeZ+t*2.227,.389,2.734)
 }
 wall(-29.303,cafeZ+1.653,5.766,.897)
 wall(-31.617,cafeZ+2.641,1.117,1.772)
 wall(-36.306,cafeZ,2.187,2.542)
 for(let j=0;j<6;j++)ring(-26.436-j*1.863,cafeZ-2.394,.694,8)
 const FOUNTAIN=[21.072,79.911],rows=[]
 ring(...FOUNTAIN,7.092,28)
 for(let t of both){
    wall(24.771,16.567*t,5.911,25.661)
    wall(30.432,22.816*t,14.732,15.314)
    wall(109.237,t*19.691,1.497,5.186)
    wall(142.86,t*15.871,1.531,4.337)
    wall(37.031,25.833*t,1.272,7.64)
    wall((last+first)/2,21.761*t,last-first+1.416,1.831)
    wall(centre,17.124*t,35.201,1.557)
    wall(153.705,12.978*t,23.791,1.251)
    wall(159.032,7.553*t,20.827,2.426)
    wall(109.134,t*12.81,5.11,7.475)
    wall(142.446,t*12.626,4.754,7.691)
    if(t<0)wall(122.588,-32.1,36.978,26.594)
    for(let i=0;i<=8;i++)for(let j of piers)ring(first+i*dx,t*j,j<10?1.312:.864)
    for(let x of [47.148,54.727,62.306,75.779,83.358,90.937,98.516]){
       rows.push([x,t]);wall(x+2.394,t*4.44,5.686,4.249)
    }
    for(let x of [146.516,154.169,161.663])ring(x,t*9.21,1.072)
 }

 wall(139.346,0,1.48,3.691)
 wall(171.12,0,1.651,4.224)
 for(let i=0;i<7;i++){
    const a=(i-3)*pi/7
    ring(164+26.891*cos(a),26.213*sin(a),7.448,8)
 }
 let ground
 function init(k,b){
    const c=cos(b.ry),s=sin(b.ry)
    ground=(x,z)=>k.height?.(b.x+(x-100)*c+(z+Z)*s,b.z-(x-100)*s+(z+Z)*c)||0
 }
 const stairs=(x,z)=>x<7.641?null:x<18.345?H-.164*(14-min(14,max(0,floor((x-7.641)/.626)))):H
 function walk(u,v){
    const x=u+100,z=v-Z,a=abs(z)
    if(x>=-38.728&&x<=-22.15&&abs(z-cafeZ)<3.491)
      return x< -24.86?cafeY:cafePad(x,z)
    if(x<7.64||x>181.082||a>29.672)return null
    if(x<23.852)return a<=27.713?stairs(x,z):null
    if(x<first)return a<29.576?H:null
    if(x<last)return a<21.578?H:null
    if(x<142.73)return a<17.056?H:null
    if(x<164.771)return a<13.121?H:null
    return hypot((x-164.771)/15.856,a/12.716)<=1?H:null
 }
 const close=(x,z)=>x>9&&x<108&&abs(z)<22.43||x>19&&x<40&&abs(z)<30.474||x>107&&x<201&&abs(z)<30||x>99&&x<145&&z> -48&&z< -26
 function block(u,v){
    const x=u+100,z=v-Z,a=abs(z)
    if(x>3&&x<203&&a<52){
       if(x<23.612&&x>7.311&&a>27.04&&a<28.144)return true
       if(x>106.95&&x<112.312&&a>15.407&&a<23.113)return true
       if(x>36.719&&x<last&&a>20.666&&a<23.12)return true
       if(x>last&&x<142.88&&a>16.167&&a<18.591)return true
       if(x>164.465&&x<182.671){
          const q=hypot((x-164.55)/15.186,a/12.223)
          if(q>=.974&&q<1.114)return true
       }
    }
    return false
 }
 const maskTree=(X,Q)=>{
    const dx=X+2038.571874,dz=Q+9356.904774
    if(abs(dx)>134||abs(dz)>171)return false
    const t=.062746573,x=100+dx*cos(t)-dz*sin(t),z=34+dx*sin(t)+dz*cos(t)
    return x>-6&&x<7&&abs(z)<13||close(x,z)||x>5&&x<34&&abs(z)<31||hypot(x-FOUNTAIN[0],z-FOUNTAIN[1])<16.384
 }
 const labels=['THE CATHEDRAL CHURCH','OF SAINT JOHN THE DIVINE','WELCOME','Peace Fountain','The Cathedral Close','1047 Amsterdam Avenue','Cathedral House','Synod Hall','V & T PIZZERIA','TARTINA','INSOMNIA COOKIES','HULA POKE','1046','1050','Welcome • Bienvenidos','The Cathedral School','1030 THE HUNGARIAN PASTRY SHOP','THE HUNGARIAN PASTRY SHOP','Coffee & Pastries','1030']
 // The stone, glass and garden share a seeded random stream. The shared
 // cursor keeps the exact stroke order, even if a moving viewer turns
 // back or the cathedral changes tier midway through a texture.
 function mats(k,b,phase=fn=>fn(),texture=k.tex,raster=()=>{}){
    const page=(w,h,draw)=>texture(w,h,c=>phase(()=>{draw(c);raster(c)}))
    function strokes(c,count,span,draw){
       for(let first=0;first<count;first+=span)phase(function paintBand(){
          for(let i=first;i<min(count,first+span);i++)draw(i)
          raster(c)
       })
    }
    const T=k.T,r=k.rng(18921227),wids=[]
    const txt=page(2048,320,c=>{
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
       labels.forEach((s,i)=>{
          c.font=i<8?'bold 35px Georgia':'bold 39px Arial'
          let w=min(503,Math.ceil(c.measureText(s).width)+5)
          c.fillText(s,256+(i%4)*512,32+floor(i/4)*64,w-3);wids.push(w)
       })
    })
    const limestone=page(512,512,c=>{
       c.fillStyle='#a39987';c.fillRect(0,0,512,512)
       for(let i=0;i<9;i++){
          const d=i%2*.31
          for(let j=-1;j<4;j++){
             const x=(j+d)*128,y=i*512/9,v=213+floor(r()*22)
             c.fillStyle='rgb('+v+','+(v-3)+','+(v-8)+')';c.fillRect(x,y,126.87,55.837)
             c.fillStyle='#fffbf058';c.fillRect(x+.31,y+.327,125.57,.99)
             c.fillStyle='#40302135';c.fillRect(x,y,1.044,55.81)
          }
       }
       strokes(c,21734,2300,j=>{
          c.fillStyle=r()<.58?'#4735291a':'#fffbe738'
          c.fillRect(r()*512,r()*512,1.142+4.687*r(),.492+1.569*r())
       })
    })
    limestone.wrapS=limestone.wrapT=T.RepeatWrapping
    const print=new T.MeshBasicMaterial({map:txt,vertexColors:true,alphaTest:.389})
    const out={print,wids,stone:new T.MeshStandardMaterial({map:limestone,bumpMap:limestone,bumpScale:.029,roughness:.852,side:T.DoubleSide,vertexColors:true})}
    print.userData.noShadow=true
    // A new stained-glass design for each of eight bays, sharing
    // a small atlas. Coordinates are normalized across each lancet.
    const palette=['#e2f8ff','#f4e4a7','#2648ac','#396995','#4e77f1','#7edde4','#b73159','#e4ad64','#b2a5fe','#fcfaed','#608fb4','#df5d59']
    const choose=()=>palette[~~(r()*palette.length)]
    function flower(c,x,y,n,radius){
       c.save();c.translate(x,y)
       const disk=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
       disk(radius,'#2a2634')
       for(let j=0;j<n;j++){
          c.rotate(tau/n)
          c.fillStyle=palette[2+j%4];c.beginPath()
          c.ellipse(0,radius*.607,radius*2.11/n,radius*.354,0,0,tau);c.fill()
          for(let i=0;i<7;i++){
             c.fillStyle=i%2?choose():'#dff9ff'
             c.beginPath();c.ellipse(0,radius*(.32+.086*i),radius*1.429/n,radius*.047,0,0,tau);c.fill()
          }
          for(let l of both){
             c.fillStyle=j%2?'#fff9ce':choose();c.beginPath();c.arc(l*radius*1.544/n,radius*.708,radius*.034,0,tau);c.fill()
          }
       }
       disk(radius*.341,'#272942');disk(radius*.288,'#fff9ae');disk(radius*.229,'#5acbdf');disk(radius*.134,'#e4f5ff')
       c.restore()
    }
    const rose=page(768,768,c=>{
       c.translate(384,384)
       c.beginPath();c.arc(0,0,383,0,tau);c.clip()
       c.fillStyle='#171524';c.fillRect(-384,-384,768,768)
       for(let j=0;j<12;j++){
          c.rotate(tau/12)
          for(let u=0;u<13;u++){
             let y=67+u*19
             for(let i=-2;i<=2;i++){
                let w=4.33+u*1.324,x=i*w*1.113
                c.fillStyle=i===0?'#eaf5ff':(u+i+j)%2===0?choose():'#4664b7'
                c.beginPath();c.ellipse(x,y,w*.503,8.89,0,0,tau);c.fill()
             }
          }
          flower(c,0,294,6,54)
          c.rotate(pi/12);flower(c,0,344,5,33);flower(c,0,238,4,23)
          c.rotate(-pi/12)
       }
       flower(c,0,0,12,82)
       for(let j=0;j<109;j++){
          c.rotate(tau/109)
          c.fillStyle=j%2?'#c75f70':'#ceecfd';c.fillRect(-7.2,365,14.4,9)
       }
    })
    const panes=page(1024,512,c=>{
       strokes(c,8,2,j=>{
          c.save();c.translate(j*128+64,0)
          c.beginPath();c.moveTo(-63,512);c.lineTo(-63,103);c.quadraticCurveTo(-58,37,0,1);c.quadraticCurveTo(58,37,63,103);c.lineTo(63,512);c.closePath();c.clip()
          c.fillStyle='#28273e';c.fillRect(-64,0,128,512)
          const col=[2,8,5,3,4,7,11,2][j]
          for(let y=0;y<514;y+=10)for(let x=-62;x<62;x+=9){
             c.fillStyle=r()>.428?palette[col]:choose();c.fillRect(x,y,8,8)
          }
          for(let y=83;y<496;y+=108){
             flower(c,0,y,7,46)
             c.fillStyle='#1b1832';c.fillRect(-53,y+48,106,4)
             for(let s of both)flower(c,s*34,y+49,5,12)
          }
          for(let t of both){
             c.fillStyle='#221834';c.fillRect(t*51-1.5,75,3,437)
             c.fillStyle='#c1f3ff';c.fillRect(t*55,81,2,430)
          }
          c.restore()
       })
    })
    for(let [key,map] of [['rose',rose],['panes',panes]]){
       const M=out[key]=new T.MeshBasicMaterial({map,alphaTest:.37,side:T.DoubleSide,color:new T.Color(1.02,.96,1.26)})
       M.userData.noShadow=true
    }
    const marble=page(512,512,c=>{
       c.fillStyle='#756358';c.fillRect(0,0,512,512)
       for(let i=0;i<8;i++)for(let j=0;j<8;j++){
          const x=i*64,y=j*64,v=193+round(28*r())
          c.fillStyle='rgb('+v+','+(v-8)+','+(v-18)+')';c.fillRect(x,y,63.29,63.29)
       }
       strokes(c,12030,2500,i=>{
          c.fillStyle=r()>.5?'#362e2715':'#f7fff744'
          c.fillRect(r()*512,r()*512,4.97*r(),.614+r())
       })
       strokes(c,35,35,j=>{
          let x=r()*512,y=r()*512
          c.strokeStyle='#73625326';c.lineWidth=1.12*r()
          c.beginPath();c.moveTo(x,y)
          for(let i=0;i<22;i++){x+=3+7*r();y+=9*r()-6;c.lineTo(x,y)}
          c.stroke()
       })
    })
    marble.wrapS=marble.wrapT=T.RepeatWrapping
    // Local indirect-light gradients keep the stone readable under the
    // continuous roof. Low pools of gold and blue patch the marble aisles.
    const center=new T.Vector3(b.x+Z*sin(b.ry),H,b.z+Z*cos(b.ry)),U=new T.Vector2(cos(b.ry),sin(b.ry))
    function indirect(floor){
       const mat=new T.MeshBasicMaterial({map:floor?marble:limestone,vertexColors:true,side:T.DoubleSide})
       mat.customProgramCacheKey=()=>floor?'sj_marbles':'sj_carved'
       mat.onBeforeCompile=s=>{
          const v='varying vec3 sjP;varying vec3 sjN;\n'
          s.uniforms.sjOrigin={value:center};s.uniforms.sjAngle={value:U}
          s.vertexShader=v+'uniform vec3 sjOrigin;uniform vec2 sjAngle;\n'+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             vec3 rel=(modelMatrix*vec4(position,1.)).xyz-sjOrigin;
             mat2 rotateSJ=mat2(sjAngle.x,sjAngle.y,-sjAngle.y,sjAngle.x);
             sjP=vec3(rotateSJ*rel.xz,rel.y);
             sjN=mat3(modelMatrix)*normal;
          `)
          s.fragmentShader=v+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             float x=sjP.x+100.,z=sjP.y,y=sjP.z;
             float row=cos((x-36.616)*.69690);
             float w=(row*.5+.5);
             float flank=abs(z);
             float cool=exp(-.019*(y-24.)*(y-24.));
             float nearBase=smoothstep(0.,1.76,y);
             float edge=smoothstep(19.,22.,flank);
             vec3 light=mix(vec3(.22,.178,.177),vec3(.191,.176,.19),smoothstep(1.,30.,y));
             light+=vec3(.068,.092,.191)*cool;
             float a=max(0.,1.-abs(y-7.)*.083);
             float lumina=exp(-.067*(flank-8.267)*(flank-8.267));
             float localLamp=lumina*(1.-w)*a;
             light+=vec3(.65,.393,.168)*localLamp;
             light+=vec3(.66,.421,.177)*exp(-.052*pow(abs(y-5.),2.))*smoothstep(138.,149.,x);
             light+=vec3(.346,.394,.74)*exp(-.033*pow(abs(x-29.),2.));
             vec3 n=normalize(sjN);
             light*=clamp(.874+.319*n.x+.186*n.z+.132*n.y,.43,1.25);
             light*=mix(.571,1.,nearBase);
             ${floor?`
              float axial=exp(-.037*z*z);
              light=vec3(.39,.303,.224)+vec3(.097,.192,.32)*axial;
              float aisle=exp(-.173*pow(abs(flank-8.54),2.))+exp(-.283*pow(abs(flank-15.4),2.));
              light*=1.-.791*w*aisle;
              float stripes=(x*.693+z*.307);
              float glint=pow(max(0.,cos(stripes)),6.);
              vec3 bluePatch=mix(vec3(.15,.09,.37),vec3(.34,.63,1.),smoothstep(-.24,.81,sin(x*6.718+z*2.301)));
              light+=glint*bluePatch*exp(-.007*z*z);
              light+=vec3(.313,.212,.099)*smoothstep(141.,168.,x);
              light+=vec3(.478,.446,.337)*exp(-.004*pow(abs(x-24.),2.));
             `:''}
             diffuseColor.rgb*=light;
          `)
       }
       return mat
    }
    out.dressed=indirect(false);out.floor=indirect(true)
    const wheel=page(256,256,c=>{
       c.translate(128,128)
       for(let [rad,color] of [[125,'#332319'],[120,'#c99a44'],[116,'#161627'],[105,'#d8ba69'],[99,'#523321'],[64,'#101422'],[36,'#d3ad6b'],[27,'#742a20']]){
          c.fillStyle=color;c.beginPath();c.arc(0,0,rad,0,tau);c.fill()
       }
       for(let j=0;j<16;j++){
          c.rotate(pi/8)
          c.fillStyle=j%2?'#e7cb8e':'#a77741';c.beginPath();c.moveTo(0,17);c.lineTo(-11,44);c.lineTo(0,102);c.lineTo(11,44);c.fill()
          c.fillStyle='#49322a';c.beginPath();c.arc(0,50,4,0,tau);c.fill()
          c.fillStyle='#fff9db';c.fillRect(-2,108,4,5)
       }
    })
    out.wheel=new T.MeshBasicMaterial({map:wheel,alphaTest:.43,color:0xb7a9a4})
    out.wheel.userData.noShadow=true
    out.bulb=new T.MeshBasicMaterial({color:0xffdb9c,toneMapped:false})
    out.bulb.userData.noShadow=true
    // Branch sprites drawn once on load and crossed through live trunks.
    const leaves=page(384,384,c=>{
       strokes(c,77,9,i=>{
          let v=sqrt(r()),a=i*2.399,
              x=192+142*v*cos(a),y=192+143*v*sin(a)
          for(let j=0;j<61;j++){
             let D=38*sqrt(r()),X=x+D*cos(2.4*j),Y=y+D*sin(2.4*j)
             const f=floor(119+73*r()+(Y-192)*-.25)
             c.fillStyle='rgb('+min(f+8,254)+','+min(f+22,255)+','+(f-13)+')'
             c.beginPath();c.ellipse(X,Y,1.159+3.131*r(),2.534+7.522*r(),r()*pi,0,tau);c.fill()
          }
       })
    })
    out.leaves=new T.MeshLambertMaterial({map:leaves,vertexColors:true,alphaTest:.417,side:T.DoubleSide})
    const turf=page(512,512,c=>{
       c.fillStyle='#7f8945';c.fillRect(0,0,512,512)
       strokes(c,35139,2200,i=>{
          c.fillStyle=i%2?'#214b2335':'#d2c98455'
          c.fillRect(r()*512,r()*512,1.064+4.33*r(),.7+2.118*r())
       })
       strokes(c,32,32,i=>{
          c.fillStyle=i%2?'#87623416':'#718a5921'
          c.beginPath();c.arc(512*r(),512*r(),51*r(),0,tau);c.fill()
       })
    })
    turf.wrapS=turf.wrapT=T.RepeatWrapping
    out.turf=new T.MeshStandardMaterial({map:turf,side:T.DoubleSide,vertexColors:true,roughness:.97})
    return out
 }
 function build(k,b,lod=0){
   const {T,box:B,plane:F,rod:R,group:G}=k,far=lod>=2,near=!lod
   if(!ground)init(k,b)
   if(!far&&!k.shared.stJohnClose){
     if(k.sharedSheets)return k.sharedSheets('stJohnClose',
       (q,phase,texture,raster)=>mats(q,b,phase,texture,raster),()=>build(k,b,lod))
     k.shared.stJohnClose=mats(k,b)
   }
   const m=far?{}:k.shared.stJohnClose,rng=k.rng(1121892),Q=new T.PlaneGeometry(),V=new T.Color(),M=new T.Matrix4()
   Q.setIndex([0,1,2,0,2,3]);Q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function quad(a,b,c,d,col,MAT,uv){
      let A=Q.attributes
      V.set(col)
      for(let j=0;j<4;j++){
         A.position.setXYZ(j,...[a,b,c,d][j]);A.color.setXYZ(j,V.r,V.g,V.b)
      }
      A.uv.array.set(uv||[0,0,1,0,1,1,0,1]);Q.computeVertexNormals()
      k.add(Q,MAT||col)
   }
   const tile=(x,y,z,w,h,col,M,u=0,v=0,U=w/5.418,W=h/4.336)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,M,[u,v,U,v,U,W,u,W])
   function sign(name,x,y,z,w,h,col=pale){
      const i=labels.indexOf(name);if(i<0||far)return
      const d=m.wids[i]/4096,u=((i%4)+.5)/4,v=1-(floor(i/4)+.5)/5
      tile(x,y,z,min(w,h*m.wids[i]/44),h,col,m.print,u-d,v-.097,u+d,v+.097)
   }
   const P=(x,y,z,w,h,c=cream)=>tile(x,y,z,w,h,c,m.dressed)
   const put=(geo,x,y,z,col,rx=0)=>{k.add(geo,col,M.makeRotationX(rx).setPosition(x,y,z));geo.dispose()}
   const cy=(x,y,z,r,R,h,c,n=10)=>put(new T.CylinderGeometry(R,r,h,n,1,h>2&&r===R),x,y,z,c)
   const tor=(x,y,z,r,d,c,n=15,rx=0)=>put(new T.TorusGeometry(r,d,4,n),x,y,z,c,rx)
   const gem=(x,y,z,w,h,d,c)=>k.add(jewel,c,M.makeScale(w,h,d).setPosition(x,y,z))
   const jewel=new T.OctahedronGeometry(1,0)
   const beam=([x,y,z],[a,b,c],w,d,C)=>{
      let u=a-x,v=b-y,t=c-z
      B((x+a)/2,(y+b)/2,(z+c)/2,hypot(u,v,t),w,d,C,atan2(-t,u),0,atan2(v,hypot(u,t)))
   }
   const archY=t=>sqrt(max(0,1-t*t))*(1-.226*abs(t))
   function arch(x,y,z,w,h,band,depth,c=cream,mat=m.dressed,n=8,top=0){
      const at=(i,b,d)=>{
         const t=2*i/n-1
         return [x+(w/2+b)*t,y+(h+b)*archY(t),z-d]
      }
      for(let j=0;j<n;j++){
         const a=at(j,0,0),b=at(j+1,0,0),u=at(j,band,0),v=at(j+1,band,0)
         quad(a,b,v,u,c,mat)
         if(depth)quad(a,b,at(j+1,0,depth),at(j,0,depth),trim,mat)
         if(top)quad(u,v,[v[0],top,v[2]],[u[0],top,u[2]],stone,mat)
      }
   }
   function column(x,z,r,h,c,n=10,tx=0){
      const mat=m.dressed
      for(let i=0;i<n;i++){
         const a=i*tau/n,b=(i+1)*tau/n
         const pt=(u,y)=>[x+r*sin(u),y,z+r*cos(u)]
         const q=tau*r/n/5.47
         quad(pt(a,0),pt(b,0),pt(b,h),pt(a,h),c,mat,[tx,0,tx+q,0,tx+q,h/4.437,tx,h/4.437])
      }
   }
   function rose(x,y,z,r,exterior=false){
      if(exterior)put(new T.CircleGeometry(r,28),x,y,z,0x38414b)
      else tile(x,y,z,r*2,r*2,white,m.rose,0,0,1,1)
      if(near&&r>3){
         for(let j=0;j<12;j++){
            const a=j*pi/6
            if(exterior){
               const X=x+r*.762*sin(a),Y=y+r*.762*cos(a)
               tor(X,Y,z+.16,r*.139,.082,light,10)
               for(let t of both)beam([x+r*.189*sin(a),y+r*.189*cos(a),z+.146],[X+t*.805*cos(a),Y-t*.805*sin(a),z+.147],.156,.142,stone)
               gem(x+r*.965*sin(a),y+r*.965*cos(a),z+.221,.274,.281,.202,trim)
            }
         }
         for(let t of [.208,.955,1.014])tor(x,y,z+.221,t*r,.107,exterior?light:shadow,32)
      }
   }
   function glass(x,y,z,w,h,id){
      let u=(id%8)/8
      tile(x,y,z,w,h,pale,m.panes,u+.001,0,u+.124,1)
   }
   function stained(x,y,z,w,h,id){
      const R=w*.258
      for(let j of both)glass(x+j*w*.243,y-.239*w,z,w*.458,h-.565*w,id+(j<0?0:2))
      rose(x,y+h/2-R,z,R)
      P(x,y-.24*w,z+.014,.112,h-.571*w,trim)
   }
   const white=0xffffff
   function western(){
      // Steps descend to Amsterdam. The west-facing groups see north
      // to their left and the unfinished taller tower on their right.
      G(22.441,0,0,-half,()=>{
         if(!far)for(let j=0;j<14;j++){
            const y=-.164*(14-j)
            B(0,y-1.4,14.48-j*.626,54.83,2.81,.637,j%2?trim:stone)
            if(near)F(0,y+.009,14.48-j*.626,54.67,.071,light,0,-half)
         }
         B(0,-1.816,1.393,54.743,3.63,9.453,stone)
         for(let t of both){
            B(t*27.521,-1.67,3.13,1.2,4.051,7.667,stone)
            if(!far)for(let j=0;j<5;j++){
               B(t*27.521,-2.351-j*.218,7.68+j*1.541,1.149,4.407,1.57,stone)
               B(t*27.521,-.131-j*.218,7.68+j*1.541,1.256,.197,1.687,light)
            }
         }
         if(far){
            B(0,21.26,0,59.473,51.302,4.224,stone)
         }else{
            for(let t of both)B(t*16.662,18.59,-1.299,26.106,45.531,2.546,trim)
            B(0,23.545,-1.31,7.281,36.277,2.578,stone)
            tile(0,23.55,.026,33.489,36.281,light,m.stone)
            for(let t of both)tile(t*16.685,20.23,.06,26.227,43.297,cream,m.stone)
            B(0,42.061,-.319,59.006,.711,1.421,light)
         }
         for(let t of both){
            const x=t*22.835,H=t>0?55.912:41.775
            B(x,19.817,-8.108,14.954,44.115,14.387,stone)
            if(t>0){
               B(x,46.249,-7.361,14.221,9.964,14.093,trim)
               B(x,48.508,-7.342,12.949,5.953,12.805,shadow)
            }
            for(let s of both)for(let z of [0,-14.33]){
               B(x+s*6.593,H/2-1.361,z,2.947,H+3.143,2.948,stone)
               if(!far)for(let h of [2.23,12.417,17.831,22.947,38.556,42.141])B(x+s*6.593,h,z,3.226,.463,3.294,light)
            }
            if(far)continue
            tile(x,28.388,.194,12.433,25.954,cream,m.stone)
            for(let j of both){
               tile(x+2.109*j,30.236,.224,3.813,13.699,trim,m.stone)
               arch(x+2.109*j,36.131,.596,3.916,2.681,.347,.424,light,m.stone,8)
               tile(x+2.109*j,29.358,.279,2.901,13.209,stone,m.stone)
               if(t>0){
                  B(x+2.129*j,46.214,.076,2.741,5.477,.419,shadow)
                  arch(x+2.129*j,48.527,.644,2.898,2.194,.384,.842,light,m.stone)
               }
            }
            const X=t*11.941
            F(X,29.429,.147,4.24,10.887,shadow)
            rose(X,35.173,.212,1.867,true)
            B(X,29.012,.313,.197,10.353,.246,trim)
            arch(X,33.047,.543,4.361,4.818,.413,.436,light,m.stone)
         }
         const points=[[-9.412,42.25,.087],[9.412,42.25,.087],[0,53.515,.087]]
         quad(...points,points[2],stone,m.stone)
         if(far)return
         for(let t of both){
            beam(points[t<0?0:1],points[2],.591,.719,light)
            for(let x of [7.767,15.623]){
               const X=x*t
               B(X,19.877,.483,1.401,43.087,2.341,stone)
               for(let y of [2.102,6.81,12.522,17.731,24.113,41.923])B(X,y,.712,1.751,.351,2.334,light)
               cy(X,43.231,.468,.801,.075,3.733,trim,6)
            }
            for(let i=0;i<4;i++)B(t*(.595+i),44.251,.248,.37,1.485,.262,trim)
         }
         rose(0,31.729,.196,6.12,true)
         arch(0,32.168,.643,13.847,8.228,.543,.459,cream,m.stone,16)
         for(let i=-9;i<=9;i++){
            let x=i*1.449,y=20.274+.126*abs(x)
            B(x,y,.252,1.288,2.671,.25,trim)
            if(near)arch(x,y+.858,.524,1.297,1.311,.11,.19,light,m.stone,6)
         }
         for(let [x,w] of [[0,10.872],[-11.79,4.662],[11.79,4.662],[-22.136,7.789],[22.136,7.789]]){
            let main=!x,big=main||abs(x)>14,Y=main?7.926:big?6.892:5.131,h=main?6.783:big?4.887:3.873
            if(big){
               for(let t of both)beam([x+t*(.5*w+2.143),Y+1.44,.86],[x,Y+h+4.629,.86],.792,.873,light)
               const y=Y+h+1.841
               tor(x,y,1.036,.752,.146,trim,9)
            }
            if(!main)F(x,Y*.413,.197,w*.723,Y*.824,0x3c3027)
            for(let t of both){
               const X=x+t*(w/2+.342)
               B(X,Y/2,.964,1.31,Y,2.018,trim)
               if(main){
                  B(t*4.377,2.654,.123,1.77,5.312,.267,bronze)
                  B(t*3.648,2.705,-1.169,.247,5.386,2.395,oak)
                  for(let l=0;l<6;l++)B(t*4.421,.553+l*.813,.276,1.241,.761,.122,oak)
               }
               if(!near)continue
               for(let i=0;i<(big?4:2);i++){
                  const j=i*.217
                  cy(X+t*(j-.491),.534*Y,1.394-j,.117,.139,Y*1.08,light,6)
                  for(let y of [1.2,Y-.574])cy(X+t*(j-.491),y,1.394-j,.168,.184,.311,cream,5)
               }
               B(X,1.076,1.289,1.683,2.133,1.938,stone)
               B(X,2.11,1.289,1.826,.176,2.084,light)
               if(big)for(let j of [3.781,5.674]){
                  B(X,j,2.062,.491,1.272,.447,stone)
                  gem(X,j+.798,2.088,.272,.314,.253,cream)
                  gem(X,j+1.347,2.146,.478,.316,.368,light)
               }
            }
            const count=near?big?5:3:1
            for(let i=0;i<count;i++)arch(x,Y,1.016+i*.196,w+.493*i,h+.265*i,.256,.463,i%2?stone:light,m.stone,near?12:8)
            if(big)rose(x,Y+.871,1.011,main?2.421:1.427,true)
            if(near&&big){
               for(let j=0;j<=20;j++){
                  const a=2*j/20-1
                  gem(x+(w/2+.816)*a,Y+(h+.761)*archY(a),1.921,.128,.236,.167,trim)
               }
               if(main)for(let t of both){
                  B(6.363*t,1.224,2.34,1.197,2.399,.231,blue)
                  sign(t===1?'WELCOME':'1047 Amsterdam Avenue',6.363*t,1.599,2.469,1.092,.193)
               }
            }
         }
      })
   }

   // Interior pavement. Dual strips enclose the marble route all the
   // way from the narthex to the sanctuary. Lateral passages stay open.
   function pavement(x,X,r){
      B((x+X)/2,-4.741,0,X-x,9.441,2*r,trim)
      if(!near)return
      quad([x,0,-r],[x,0,r],[X,0,r],[X,0,-r],pale,m.floor,[x/4,-r/4,x/4,r/4,X/4,r/4,X/4,-r/4])
      for(let t of both){
         F((x+X)/2,.008,t*1.689,X-x,.328,oak,0,-half)
         F((x+X)/2,.009,t*1.911,X-x,.036,bronze,0,-half)
      }
   }
   function seats(){
      for(let [x,t] of rows){
         for(let j=0;j<6;j++){
            const X=x+j*.954,z=t*4.44
            B(X,.45,z,.473,.11,4.124,wood)
            B(X-.211,.681,z,.082,.621,4.158,oak,0,0,.093)
            B(X-.237,1.008,z,.136,.068,4.239,wood)
            for(let s of both){
               B(X,.374,z+s*2.016,.569,.733,.099,wood)
               B(X,.741,z+s*2.016,.574,.047,.128,oak)
            }
         }
      }
      for(let i=0;i<13;i++)F(30.571+i*dx,.017,0,2.061,2.061,m.wheel,0,-half)
   }
   function lantern(x,z,y=7.2,h=14){
      B(x,y+h/2,z,.037,h,.034,bronze)
      cy(x,y-.107,z,.368,.078,.363,bronze,6)
      cy(x,y-.723,z,.235,.319,.938,m.bulb,6)
      for(let j=0;j<6;j++){
         const a=j*pi/3
         beam([x+.24*sin(a),y-1.183,z+.24*cos(a)],[x+.342*sin(a),y-.254,z+.342*cos(a)],.03,.031,iron)
      }
      cy(x,y-1.209,z,.091,.308,.216,brass,6)
   }
   function pier(x,z,main){
      const r=main?1.046:.674,y=main?28.077:11.824,n=main?8:6
      column(x,z,r,y,stone,8)
      for(let i=0;i<n;i++){
         const a=tau*i/n
         column(x+r*sin(a),z+r*cos(a),r*.203,y,i%2?light:cream,5,.14*i)
      }
      for(let [Y,R,h,c] of [[.241,1.306,.482,trim],[1.092,1.219,1.226,stone],[1.744,1.273,.112,light],[11.153,1.293,.263,stone],[11.446,1.316,.109,cream]])
         cy(x,Y,z,R*r,R*r,h,c,n)
      if(main)for(let Y of [19.22,27.88])cy(x,Y,z,r*1.28,r*1.346,.592,light,n)
   }
   function vault(x,X,w,y,h,n){
      // Diagonal and wall ribs meet at a raised key for each double bay.
      let point=(u,v)=>[x+(u+1)*(X-x)/2,y+h*archY(min(abs(u),abs(v))),v*w]
      for(let i=0;i<n;i++){
         let a=2*i/n-1,b=a+2/n
         for(let j=0;j<n;j++){
            let c=2*j/n-1,d=c+2/n
            quad(point(a,c),point(b,c),point(b,d),point(a,d),light,m.dressed)
         }
         for(let t of both){
            beam(point(a,a*t),point(b,b*t),.331,.317,trim)
            beam(point(t,a),point(t,b),.391,.393,stone)
         }
      }
      gem((x+X)/2,y+h-.24,0,.603,.521,.582,brass)
   }
   function arcade(){
      for(let t of both){
         for(let i=0;i<=8;i++){
            const x=first+dx*i
            pier(x,t*piers[0],true);pier(x,t*piers[1],false)
            if(i===8)break
            G(x+dx/2,0,t*8.533,t<0?0:pi,()=>{
               for(let j=0;j<2;j++){
                  const z=-j*6.868
                  arch(0,11.481,z+.323,dx-1.564,5.231,.552,.786,light,m.dressed,10,18.635)
                  arch(0,11.481,z+.357,dx-1.236,5.391,.131,0,cream,m.dressed,10)
                  arch(0,11.481,z-.361,dx-1.564,5.231,.552,0,stone,m.dressed,10,18.63)
                  if(j===1)continue
                  P(0,29.229,z+.253,dx,21.414)
                  for(let i=0;i<3;i++){
                     let xx=(i-1)*1.649
                     P(xx,19.721,.302,1.456,2.116,shadow)
                     arch(xx,20.514,.415,1.452,.991,.118,.151,light,m.dressed,6)
                     B(xx-.745,19.568,.307,.13,2.175,.19,light)
                  }
                  for(let y of [18.521,21.504])B(0,y,z+.301,dx,.344,.582,cream)
                  stained(0,28.038,.303,5.566,12.823,i)
                  arch(0,30.983,.502,5.869,4.376,.307,.167,light,m.dressed,10)
               }
               P(0,8.673,-12.274,dx,17.441)
               P(0,7.432,-12.209,5.962,11.714,shadow)
               stained(0,7.781,-12.174,5.621,11.827,i+4)
               arch(0,10.293,-11.828,5.843,3.781,.389,.371,cream,m.dressed,10)
               B(0,1.899,-11.913,6.322,.448,.929,light)
            })
            G(x,0,t*12.038,0,()=>vault(0,dx,3.511,11.724,5.563,4))
            G(x,0,t*18.227,0,()=>vault(0,dx,2.922,11.554,5.213,4))
            lantern(x+dx/2,t*7.24)
         }
      }
      for(let i=0;i<4;i++)vault(first+dx*i*2,first+dx*(i+1)*2,8.443,27.884,9.915,10)
      vault(25,first,8.443,27.884,9.915,10)
      G(25.191,0,0,half,()=>{
         P(0,23.294,0,30.684,35.696)
         for(let t of both)P(9.547*t,2.712,0,11.845,5.493)
         for(let y of [5.427,15.487,19.25])B(0,y,.214,15.433,.344,.793,stone)
         arch(0,7.184,.431,10.312,6.852,.494,.446,stone,m.dressed,12)
         for(let j=-3;j<=3;j++){
            const x=j*1.657
            P(x,16.767,.064,1.529,2.116,shadow)
            arch(x,17.814,.493,1.489,1.012,.108,.428,cream,m.dressed,6)
            B(x+.831,16.687,.26,.197,2.296,.25,light)
         }
         rose(0,10.679,.271,2.363)
         rose(0,31.729,.29,6.12)
         arch(0,31.711,.677,13.896,8.298,.642,.658,cream,m.dressed,16)
      })
   }
   function ridge(x,X,y,h,w){
      for(let t of both){
         const p=[[x,y,t*w],[X,y,t*w],[X,y+h,0],[x,y+h,0]]
         quad(...(t<0?p.reverse():p),slate)
      }
      if(near)B((x+X)/2,y+h,0,X-x,.314,.309,trim)
   }
   function nave(){
      pavement(25.763,first,21.953);pavement(first,last,21.892)
      if(near){arcade();seats()}
      ridge(22.51,110.913,40.639,12.866,10.317)
      for(let t of both){
         G((last+first)/2,0,t*21.779,t<0?pi:0,()=>{
            B(0,5.374,0,last-first+1.228,24.374,1.689,stone)
            B(0,29.242,-12.697,86.283,23.516,.931,stone)
            B(0,17.418,-6.471,74.427,.677,14.051,trim,0,.258)
            if(far)return
            for(let y of [2.16,15.861])B(0,y,.731,74.341,.391,.913,light)
            B(0,40.49,-12.448,87.59,.821,1.822,light)
            for(let i=0;i<8;i++){
               const x=(i-3.5)*dx
               for(let j of [0,1]){
                  const h=j?12.276:10.669,y=j?27.258:8.633,z=j?-12.111:.89
                  tile(x,y,z-.022,dx,h+5.621,cream,m.stone)
                  F(x,y,z,5.193,h,0x2d3944)
                  if(near){
                     arch(x,y+h/2-1.713,z+.378,5.365,3.029,.286,.347,light,m.stone)
                     for(let t of [-1,0,1])B(x+t*1.335,y,z+.112,.146,h+.108,.249,stone)
                     B(x,y-h/2,z+.227,5.833,.282,.56,cream)
                  }
               }
            }
            for(let i=0;i<=8;i++){
               const x=(i-4)*dx
               B(x,8.371,1.091,1.469,21.985,1.522,stone)
               B(x,28.252,-11.745,1.121,23.715,1.446,stone)
               if(!near)continue
               for(let y of [2.213,9.775,16.594,19.106])B(x,y,1.017,1.699,.436,1.991,light)
               cy(x,20.589,1.194,.886,.082,3.088,trim,4)
               if(i%2===0){
                  B(x,18.184,-2.183,1.608,10.33,2.598,stone)
                  beam([x,21.252,-2.117],[x,31.922,-11.931],.978,1.317,light)
                  beam([x,19.432,-2.117],[x,27.426,-11.931],1.124,1.177,trim)
                  for(let j=0;j<5;j++)B(x,21.244+1.831*j,-3.189-1.837*j,.764,3.147,.508,cream)
                  cy(x,24.433,-2.117,.87,0,3.114,trim,4)
               }
            }
         })
      }
   }
   function altar(x,w){
      B(x,.689,0,1.336,1.253,w,cream)
      B(x,.156,0,1.493,.243,w+.143,stone)
      B(x,1.318,0,1.473,.127,w+.233,pale)
      B(x-.724,.846,0,.032,.901,w-.434,brass)
      B(x-.748,.837,0,.029,.832,w-.526,red)
      for(let t of both)for(let j=0;j<3;j++){
         const z=t*(w/2-.242-.163*j),h=.487+.128*j
         cy(x+.132,1.556,z,.052,.041,.352,brass,7)
         cy(x+.132,1.719+h/2,z,.037,.036,h,pale,6)
         gem(x+.132,1.765+h,z,.039,.117,.043,m.bulb)
      }
      B(x-.787,.857,0,.027,.666,.071,brass)
      B(x-.787,.943,0,.031,.076,.391,brass)
      B(x+.216,2.526,0,.106,2.327,.106,brass)
      B(x+.216,2.791,0,.089,.124,1.194,brass)
   }
   function crossing(){
      pavement(last,143.017,17.593)
      const a=centre
      B(122.626,16.224,-32.322,37.131,45.28,29.486,stone)
      B(122.626,39.043,-32.322,37.638,1.181,30.059,slate)
      if(!far)for(let j=-2;j<=2;j++){
         B(122.626+j*8,16.449,-47.298,1.931,45.697,1.493,stone)
         if(j!==2)F(126.626+j*8,22.082,-47.201,4.874,21.762,shadow,pi)
      }
      for(let t of both){
         B(a,16.731,t*17.413,35.639,45.181,1.776,stone)
         B(last,16.89,t*20.196,1.717,43.734,5.533,stone)
         B(142.711,16.52,t*15.104,2.231,44.533,5.189,stone)
         for(let x of [109.134,142.446]){
            B(x,17.124,t*12.814,4.797,46.122,7.891,stone)
            if(near){
               G(x,0,t*12.822,0,()=>{
                  for(let s of both){
                     column(s*2.223,s*3.743,1.028,28.47,cream)
                     cy(s*2.223,1.31,s*3.743,1.361,1.303,2.619,trim,8)
                  }
               })
            }
         }
         if(!far)G(a,0,t*17.413,t>0?0:pi,()=>{
            tile(0,18.307,.903,34.633,40.926,stone,m.stone)
            for(let j=-1;j<=1;j++){
               F(j*6.021,16.779,1.194,4.761,15.111,slate)
               arch(j*6.021,24.272,1.22,4.831,3.021,.461,.456,cream,m.stone)
            }
            for(let x of [-15.141,15.141])B(x,17.776,1.251,4.369,46.721,3.194,stone)
            if(!near)return
            P(0,19.274,-.921,35.841,39.121)
            arch(0,25.111,-1.493,27.38,12.112,.833,-.623,cream,m.dressed,12)
            for(let j=-1;j<=1;j++)stained(j*6.021,17.474,-.973,4.897,15.12,4+j)
            B(0,8.82,-1.314,28.621,.761,.781,cream)
         })
         if(near){
            G(a+17.002*t,0,0,half,()=>{
               arch(0,25.817,0,17.591,12.109,1.159,1.919,light,m.dressed,16,40.927)
               arch(0,25.817,-1.924,17.591,12.109,1.159,0,cream,m.dressed,16,40.924)
            })
            lantern(a,t*10.25,10,36)
         }
      }
      for(let i=0;i<4;i++){
         G(a,0,0,half*i,()=>{
            B(0,38.277,16.924,35.722,2.345,2.174,stone)
            if(near){
               const p=[-18.689,38.422,18.811]
               quad(p,[0,38.422,18.811],[0,38.422,16.32],[-16.32,38.422,0],cream,m.dressed)
               quad(p,[-16.32,38.422,0],[-18.689,38.422,0],p,cream,m.dressed)
            }
         })
      }
      const w=far?12:32,n=far?3:8
      for(let i=0;i<w;i++){
         const at=(j,l)=>[a+17.864*cos(j*half/n)*cos(l*tau/w),38.341+10.718*sin(j*half/n),17.864*cos(j*half/n)*sin(l*tau/w)]
         for(let j=0;j<n;j++){
            quad(at(j,i),at(j+1,i),at(j+1,i+1),at(j,i+1),near?stone:slate,near?m.dressed:null)
            if(near&&i%4===0)beam(at(j,i),at(j+1,i),.473,.384,trim)
         }
      }
      if(near)altar(139.346,3.572)
   }
   function choir(){
      pavement(143.017,164.82,13.164)
      ridge(142.109,165.449,35.462,8.332,13.973)
      for(let t of both){
         G(154.127,0,t*12.973,t>0?pi:0,()=>{
            B(0,15.315,0,22.611,42.821,1.261,stone)
            if(!near)return
            P(0,17.76,.676,22.564,35.721)
            for(let i=-1;i<2;i++){
               stained(i*6.721,24.03,.722,4.387,9.934,i+2)
               arch(i*6.721,26.427,1.293,4.913,3.886,.314,.596,cream,m.dressed)
               for(let j=-6;j<=6;j++){
                  const h=7.031-abs(j)*.711
                  B(i*6.721+j*.366,11.08+h/2,1.167,.316,h,.482,j%2?trim:pale)
                  B(i*6.721+j*.366,11.08+h,1.167,.335,.097,.548,brass)
               }
               lantern(i*6.721,4.304,6.821,4.41)
            }
            for(let y of [10.898,18.326])B(0,y,.731,22.618,.41,1.348,light)
         })
         if(!near)continue
         for(let x of [146.516,154.169,161.663]){
            column(x,t*9.21,.914,16.459,trim,12)
            for(let y of [.743,15.713])cy(x,y,t*9.21,1.133,1.044,1.486,light,10)
         }
         G(159.032,0,t*7.553,t>0?pi:0,()=>{
            B(0,.456,0,20.734,.81,2.328,oak)
            B(0,2.227,-.887,20.702,4.357,.203,wood)
            for(let j=0;j<20;j++){
               let x=(j-9.5)*1.031
               B(x,.993,.567,.984,.157,1.011,wood)
               B(x,2.612,-.71,.839,2.657,.16,oak)
               B(x+.47,2.882,-.547,.143,3.64,.233,bronze)
               cy(x+.47,4.919,-.547,.141,.012,.981,brass,5)
               B(x,3.781,-.446,.089,.258,.091,m.bulb)
            }
            B(0,4.453,-.276,20.714,.339,1.178,oak)
         })
      }
      if(near){
         vault(143.009,153.915,12.493,25.817,10.341,8)
         vault(153.915,164.831,12.493,25.817,10.341,8)
         G(164.662,0,0,half,()=>{
            arch(0,25.617,0,24.877,10.266,.373,.344,stone,m.dressed,14,38.5)
            const peak=[0,35.949,.017]
            for(let t of both)quad(peak,[t*12.479,27.626,.017],[t*12.479,37.863,.017],[0,37.863,.017],stone,m.dressed)
         })
         altar(171.12,4.211)
         F(150.835,.025,0,37.441,2.623,red,0,-half)
      }
      const n=9
      for(let i=0;i<n;i++){
         const p=(i/n-.5)*pi,q=((i+1)/n-.5)*pi
         const x=164.749+(cos(p)+cos(q))*7.633,z=6.186*(sin(p)+sin(q)),w=hypot(15.266*(cos(p)-cos(q)),12.372*(sin(p)-sin(q)))
         const at=(a,y)=>[164.749+15.266*cos(a),y,12.372*sin(a)]
         quad(at(p,35.51),[164.749,43.858,0],at(q,35.51),at(q,35.51),slate)
         if(near){
            quad(at(p,0),at(q,0),[164.749,0,0],[164.749,0,0],pale,m.floor)
            quad(at(p,28.173),at(q,28.173),[164.749,36.228,0],[164.749,36.228,0],cream,m.dressed)
            beam(at(p,28.173),[164.749,36.228,0],.267,.409,trim)
         }
         G(x,0,z,atan2(-12.372*(sin(q)-sin(p)),15.266*(cos(q)-cos(p))),()=>{
            B(0,13.916,-.634,w+.61,44.152,1.256,stone)
            if(!near)return
            P(0,17.824,.054,w+.201,35.814)
            for(let [y,h] of [[10.576,13.417],[23.775,7.146]]){
               glass(0,y,.091,w*.666,h,i+3)
               arch(0,y+h/2-2.397,.663,w*.71,2.517,.318,.532,light,m.dressed)
            }
            for(let y of [3.534,18.908,27.932])B(0,y,.141,w+.66,.478,.866,light)
            column(w*.5,.461,.425,27.892,light,8)
         })
      }
      for(let i=0;i<7;i++){
         let a=(i-3)*pi/7,x=164+26.891*cos(a),z=26.213*sin(a),h=[18,15,16,21,15,15,17][i]
         cy(x,h/2-4,z,7.427,7.427,h+8,stone,8)
         cy(x,h+3.228,z,8.116,.311,6.473,slate,8)
         if(far)continue
         cy(x,h-.211,z,7.679,7.852,.728,light,8)
         for(let j=0;j<8;j++){
            const u=(j+.5)*pi/4
            if(sin(a)*cos(u)+cos(a)*sin(u)<-.38)continue
            G(x+6.91*sin(u),0,z+6.91*cos(u),u,()=>{
               F(0,h-7.59,.031,2.547,9.567,shadow)
               if(near){
                  B(2.786,h/2-2,0,1.128,h+5,.796,cream)
                  arch(0,h-3.618,.31,2.787,1.782,.321,.306,cream,m.stone)
                  B(0,h-7.613,.159,.214,9.548,.301,stone)
               }
            })
         }
      }
   }
   function details(){
      // High masonry end panels close off the crossing and the east end.
      G(164.77,0,0,half,()=>{
         const pk=[0,43.784,0]
         quad([-13.714,35.431,0],[13.714,35.431,0],pk,pk,stone)
      })
      for(let x of [107.928,143.299])G(x,0,0,half,()=>{
         B(0,39.27,0,35.885,2.371,1.895,trim)
         if(x<120){
            let pt=[0,53.456,-.329]
            quad([-10.222,40.41,-.329],[10.222,40.41,-.329],pt,pt,stone)
         }
         for(let t of both){
            B(13.632*t,29.874,0,8.866,17.884,1.862,stone)
            if(near){
               P(t*13.106,16.044,3.743,8.41,32.314)
               P(t*13.106,16.044,-3.751,8.41,32.314)
               for(let s of both){
                  column(t*10.255,s*3.937,.689,24.318,light,8)
                  for(let y of [.413,1.119,8.486,23.187])B(t*13.332,y,s*3.899,7.375,.411,.502,stone)
                  P(t*13.126,12.671,s*3.802,4.921,6.544,0xaa3832)
                  P(t*13.126,12.671,s*3.837,4.714,6.312,0x5c2836)
                  for(let j=0;j<3;j++)P(t*(12+j*1.082),12.671,s*3.878,.328,4.721,brass)
               }
            }
         }
      })
      if(!near)return
      // Stone returns on the tower facing the Close.
      for(let t of both)G(30.181,0,t*30.356,t>0?0:pi,()=>{
         tile(0,20.995,.082,14.64,42.811,light,m.stone)
         for(let y of [2.2,13.333,22.271,24.364,40.864])B(0,y,.312,14.241,.429,.994,light)
         for(let s of both){
            let x=2.124*s
            tile(x,30.364,.101,3.986,11.267,trim,m.stone)
            tile(x,30.229,.158,3.216,10.311,stone,m.stone)
            arch(x,35.195,.563,3.791,2.997,.389,.453,cream,m.stone)
            tile(x,17.332,.123,3.017,5.293,trim,m.stone)
            arch(x,19.318,.571,3.261,2.481,.312,.51,light,m.stone)
            if(t>0){
               B(x,46.263,-.139,3.432,6.944,.311,trim)
               arch(x,49.315,.281,3.184,2.145,.39,.328,light,m.stone)
            }
         }
         F(0,6.158,.111,5.01,10.992,shadow)
         for(let j=-1;j<=1;j++)B(j*1.644,6.037,.237,.149,10.817,.311,cream)
         arch(0,10.322,.556,5.367,2.995,.518,.407,light,m.stone)
         B(0,3.346,.321,7.065,.368,.808,light)
      })
      // Bronze panels, decorated transoms and the ring of small oculi.
      G(22.441,0,0,-half,()=>{
         for(let [x,r,y] of [[0,2.423,8.797],[-22.136,1.427,7.763],[22.136,1.427,7.763]]){
            for(let j=0;j<10;j++){
               let a=tau*j/10
               beam([x,y,1.107],[x+.944*r*sin(a),y+.944*r*cos(a),1.107],.068,.099,light)
               tor(x+.749*r*sin(a),y+.749*r*cos(a),1.148,r*.193,.061,stone,8)
            }
            tor(x,y,1.173,r*.995,.141,light,19)
            tor(x,y,1.173,r*.181,.095,light,11)
         }
         for(let t of both){
            for(let [x,h,w] of [[11.79,4.198,3.249],[22.136,5.714,5.31]]){
               for(let j of both)for(let l=0;l<5;l++){
                  let X=t*x+j*w*.25,Y=(l+.5)*h*.2
                  B(X,Y,.255,w*.47,h*.179,.121,bronze)
                  B(X,Y,.321,w*.401,h*.148,.074,oak)
                  gem(X,Y,.382,.151,.239,.063,bronze)
               }
            }
            for(let j=0;j<5;j++){
               let Y=.594+j*1.011
               B(t*3.513,Y,-1.176,.073,.957,2.07,bronze)
               B(t*3.448,Y,-1.176,.082,.833,1.925,oak)
               for(let X of [-.573,-1.779])gem(t*3.378,Y,X,.051,.161,.14,bronze)
            }
            R(t*3.403,1.113,-1.882,t*3.403,2.173,-1.882,.052,brass,6)
            B(t*3.617,5.556,.181,3.523,.38,.447,trim)
            B(t*4.415,2.513,.356,.099,5.077,.081,bronze)
            for(let j=0;j<6;j++)gem(t*4.421,.553+j*.813,.411,.191,.244,.127,brass)
            B(t*9.124,2.371,.343,1.229,4.739,.151,t>0?red:blue)
            for(let j=0;j<2;j++)sign(labels[j],t*9.124,3.102-j*.222,.433,1.174,.213)
            sign(labels[2],t*9.124,1.216,.438,1.154,.326)
            for(let j=0;j<12;j++){
               let y=2.141+j*.18
               B(t*6.364,y,2.488,.531-.028*j,.046,.063,light)
            }
         }
         B(0,5.544,.228,5.412,.405,.534,light)
         B(0,5.723,.539,7.522,.051,.091,bronze)
         sign(labels[0],0,5.562,.533,4.242,.29,oak)
      })
      // Fill the west and side aisle vault ends, and the roof over
      // the narthex. A thin dark reveal around each painted window.
      for(let t of both){
         G(30.998,0,t*11.995,0,()=>vault(-5.868,5.717,3.629,11.724,5.563,8))
         G(30.998,0,t*15.333,t>0?pi:0,()=>{
            P(0,9.223,.16,11.914,18.786)
            stained(0,7.767,.256,5.633,11.803,4)
            arch(0,10.315,.521,5.824,3.432,.461,.371,light,m.dressed,10)
         })
         G(30.998,0,t*8.534,t>0?pi:0,()=>{
            P(0,29.574,.222,11.878,22.781)
            arch(0,11.481,.431,9.316,5.234,.69,.411,cream,m.dressed,12,18.768)
            stained(0,28.135,.278,5.724,12.683,4)
         })
         G(107.734,0,t*19.33,-half,()=>{
            P(0,10.619,.039,6.751,21.421)
            glass(0,7.821,.158,3.338,11.567,5)
            arch(0,11.351,.642,3.616,2.538,.404,.517,light,m.dressed)
         })
      }
   }
   function garden(){
      if(far)return
      // The field is sloped. Split it into short quads and drape them
      // on the city's survey surface, with a T path to the south gate.
      const trees=[[15,95],[23,96],[34,92],[32,70],[20,64],[47,65],[58,99],[57,111],[69,91],[86,66],[76,80],[88,96],[93,111],[111,109],[107,84],[120,77],[80,32],[50,34],[44,39],[91,58],[102,60],[164,56],[168,73],[127,65]]
      const pt=(x,z,h)=>[x,ground(x,z)-H+h,z]
      for(let [x,X,z,Z] of [[8,34,95,111],[14,34,60,65],[35,96,60,112],[99,126,63,111],[42,76,27,39],[153,181,61,77]]){
         const w=(X-x)/Math.ceil((X-x)/4),d=(Z-z)/Math.ceil((Z-z)/4)
         for(let u=x;u<X-.03;u+=w)for(let v=z;v<Z-.03;v+=d){
            let a=u/9,b=v/9,U=a+w/9,V=b+d/9
            quad(pt(u,v,.059),pt(u,v+d,.059),pt(u+w,v+d,.059),pt(u+w,v,.059),0xe2e4cb,m.turf,[a,b,a,V,U,V,U,b])
         }
      }
      for(let [x,z] of trees){
         const h=8.721+rng()*6.364,U=(.809+.224*rng())*h,tones=[0x7c932e,0x83a343,0x749437,0x506e36,0x879537]
         G(...pt(x,z,-.14),0,()=>{
            B(0,h*.319,0,.357,h*.679,.393,0x4d4335)
            for(let j=0;j<6;j++){
               let a=j*2.4,u=U*.224*cos(a),v=U*.224*sin(a),y=h*(.519+.323*rng()),C=tones[floor(rng()*tones.length)]
               if(near)beam([0,h*.272,0],[u,y,v],.114,.126,0x544436)
               G(u,y,v,a,()=>{
                  tile(0,0,0,.619*U,.642*U,C,m.leaves,0,0,1,1)
                  const r=.244*U
                  quad([-r,-r,-r],[-r,-r,r],[r,r,r],[r,r,-r],C,m.leaves)
               })
            }
         })
      }
      if(near){
         for(let x=43;x<=120;x+=13.175){
            let X=x+1.373
            for(let z of [59.39,112.61])G(...pt(X,z,.042),z>100?0:pi,()=>{
               for(let t of both)B(.763*t,.27,0,.099,.538,.559,iron)
               for(let j=0;j<4;j++)B(0,.535,-.244+j*.156,2.028,.069,.143,wood)
               B(0,.767,-.271,2.028,.454,.074,wood,0,-.105)
            })
         }
      }
   }
   function closeGrounds(){
      const [x,z]=FOUNTAIN,y=ground(x,z)-H
      const dk=0x2b433e,pat=0x426158,gr=0x56776a
      G(x,y,z,.827,()=>{
         if(far)return
         cy(0,-.172,0,7.18,7.18,1.149,trim,28)
         cy(0,.419,0,6.991,6.991,.141,stone,28)
         cy(0,.531,0,5.987,5.987,.077,0x745b4b,28)
         cy(0,.879,0,1.965,1.422,.791,dk,18)
         cy(0,1.886,0,1.22,.808,2.271,pat,18)
         cy(0,3.196,0,.755,2.819,.728,dk,20)
         cy(0,3.785,0,2.838,2.994,.526,pat,20)
         cy(0,4.686,0,1.744,1.362,1.581,dk,10)
         cy(0,5.686,0,1.192,.641,1.118,pat,9)
         if(far)return
         tor(0,.571,0,6.438,.194,cream,32,half)
         tor(0,.372,0,7.086,.174,light,32,half)
         tor(0,4.111,0,2.937,.084,gr,24,half)
         for(let i=0;i<24;i++){
            let a=tau*i/24
            gem(2.933*sin(a),3.773,2.933*cos(a),.106,.155,.127,gr)
            if(i%2===0)gem(2.833*sin(a),4.104,2.833*cos(a),.127,.314,.174,pat)
         }
         for(let a=0;a<tau-.001;a+=tau/3){
            const pt=(j,r)=>{
               let t=j/28,u=t*4.268+a
               return [(r+1.901-t*2.137+1.419*t*t)*cos(u),.659+2.695*t,(r+1.901-t*2.137+1.419*t*t)*sin(u)]
            }
            for(let j=0;j<28;j++){
               for(let v=0;v<2;v++){
                  let A=pt(j,v*.48-.466),B=pt(j+1,v*.48-.466),C=pt(j+1,v*.48+.02),D=pt(j,v*.48+.02)
                  quad(A,B,C,D,v?gr:dk);quad(A,D,C,B,v?pat:dk)
               }
               if(near)beam(pt(j,.06),pt(j+1,.06),.073,.086,gr)
            }
            let X=2.391*sin(a),Z=2.391*cos(a)
            gem(X,1.085,Z,.323,.644,.451,pat)
            gem(X,1.497,Z,.302,.319,.371,gr)
         }
         // Cast leaves, overlapping feathers and animals in silhouette.
         const leaf=(p,q,w,c)=>{
            let [u,v,r]=p,[a,b,d]=q,up=[(u+a)*.5,(v+b)*.5,(r+d)*.5+.111],normal=atan2(b-v,u-a)
            const e=[up[0]+sin(normal)*w,up[1]+cos(normal)*w,up[2]-.132],f=[up[0]-sin(normal)*w,up[1]-cos(normal)*w,up[2]-.132]
            quad(p,e,q,up,c);quad(p,up,q,f,dk)
            quad(p,f,q,e,pat)
         }
         for(let t of both){
            for(let j=0;j<18;j++){
               let a=j/17
               const top=[t*(.425+2.891*a),7.681+.986*sin(a*pi)-.357*a,.138-.559*sin(a*pi)]
               const tip=[t*(.704+3.467*a),6.579+.412*sin(a*pi)+.096*a,.225+.388*a]
               leaf(top,tip,.288,j%2?gr:pat)
               leaf([.43*t,7.331,.007],top,.277,pat)
               beam(top,tip,.042,.049,gr)
            }
            R(t*.211,7.267,.221,t*.836,6.661,.857,.136,gr,7)
            R(t*.836,6.661,.857,t*.059,6.278,1.202,.123,pat,7)
            for(let j=0;j<3;j++){
               let X=t*(.821+j*.546),C=j%2?pat:gr
               gem(X,4.739,.811-j*.339,.653,.436,.318,C)
               R(X,4.71,.882-j*.292,X*.718,6.323-j*.398,1.141-j*.179,.102,C,6)
               gem(X*.688,6.316-j*.398,1.188-j*.179,.159,.192,.291,pat)
               for(let v of both)R(X+v*.182,4.62,.848-j*.322,X+v*.326,3.927,.782-j*.313,.061,C,5)
            }
         }
         cy(0,6.256,0,.889,.476,2.247,pat,9)
         gem(0,7.133,0,.741,.867,.491,pat)
         k.sphere(0,7.993,.119,.333,.491,.324,gr)
         gem(-.052,8.173,-.042,.395,.384,.351,dk)
         gem(-.013,7.985,.417,.071,.131,.093,gr)
         for(let j=0;j<10;j++){
            let a=j*tau/10
            leaf([.521*cos(a),7.26,.521*sin(a)],[1.412*cos(a+.881),4.711,1.412*sin(a+.881)],.473,gr)
         }
      })
      if(!near)return
      const pos=(i,r,h=.088)=>{
         let a=i*tau/48,X=x+r*cos(a),Q=z+r*sin(a)
         return [X,ground(X,Q)-H+h,Q]
      }
      for(let i=0;i<48;i++){
         for(let j=0;j<3;j++){
            let r=6.906+j*2.411
            quad(pos(i,r),pos(i+1,r),pos(i+1,r+2.442),pos(i,r+2.442),j===1?0xa07762:0xa57c62)
         }
         if(i%12<3||i%12>9)continue
         const A=pos(i,9.613,.368),D=pos(i+1,9.613,.368)
         beam(A,D,.742,1.74,trim)
         beam(pos(i,9.613,.748),pos(i+1,9.613,.748),.116,1.967,light)
         for(let j=0;j<3;j++){
            let [x,y,z]=pos(i+j/3,9.673+.636*(rng()-.5),.878)
            gem(x,y+.13,z,.604,.397+.251*rng(),.558,j%2?0x4b582d:0x536532)
            gem(x,y+.439,z,.072,.074,.077,j%2?0xdfca71:0xba4648)
         }
      }
      for(let [X,Q,L] of [[12.343,76.694,3],[28.477,85.025,4],[6.422,33.172,14],[16.813,136.688,7],[184.116,44.388,6],[129.462,93.837,15]]){
         G(X,ground(X,Q)-H,Q,-half,()=>{
            B(0,.947,0,1.436,2.094,.19,blue)
            B(0,1.719,.112,1.172,.021,.021,brass)
            sign(labels[L],0,1.352,.129,1.295,.322)
            sign(labels[5],0,.418,.129,1.245,.212)
         })
      }
   }
   function cafe(){
      // Viewed across Amsterdam. Local +z is the public pavement.
      const ox=-25.044
      G(ox,cafeY-H,cafeZ,half,()=>{
         const wine=0x9e1926,coffee=0x4a281d,teal=0x2b413a
         B(0,3.971,0,7.311,.911,.373,cream)
         for(let t of both){
            const x=t*1.787
            B(x,3.241,1.091,3.502,.081,2.217,wine,0,.311)
            B(x,2.726,2.131,3.508,.479,.11,wine)
            if(near){
               for(let j=-5;j<=5;j++)B(x+.31*j,3.289,1.091,.128,.022,2.219,pale,0,.311)
               sign(labels[16],x,2.736,2.197,3.343,.253)
               B(x,2.466,2.122,3.506,.041,.125,pale)
               beam([x+t*1.57,2.281,0],[x+t*1.57,2.746,2.133],.054,.071,iron)
            }
            B(x+t*.402,3.149,-.042,2.821,1.126,.227,teal)
            B(x+t*.402,.291,-.041,2.821,.713,.217,wine)
            for(let j of [.836,2.89,3.44])B(t*j,1.651,-.069,.108,3.312,.191,teal)
            if(near){
               for(let y of [.691,2.507])B(x+t*.402,y,0,2.779,.078,.149,cream)
               B(t*1.842,1.616,0,.092,2.116,.149,teal)
               sign(labels[17],x+t*.229,1.506,.062,1.807,.289,light)
            }
         }
         B(0,3.091,-.027,1.774,1.091,.185,wine)
         // Continue the measured Amsterdam Ave crossfall to the café.
         // Local +x points north and +z points east in this group.
         const pad=new T.BoxGeometry(6.982,.37,2.71)
         pad.applyMatrix4(new T.Matrix4().set(
           1,0,0,0, .0347,1,.023,cafePad(-23.505,cafeZ)-cafeY-.185,
           0,0,1,-23.505-ox, 0,0,0,1))
         k.add(pad,0xa49a8b)
         if(!near)return
         sign('1030',0,2.913,.078,1.045,.317)
         B(-.844,1.211,-.864,.108,2.428,1.621,wine)
         B(-.741,1.178,-1.571,.087,.48,.067,brass)
         B(0,-.733,-6.896,7.218,1.461,14.161,wood)
         B(0,3.599,-6.919,7.283,.214,13.94,cream)
         for(let j=-12;j<=12;j++)F(j*.271,.004,-6.809,.264,13.817,j%2?0x674332:0x5f3a24,0,-half)
         B(0,1.756,-13.587,7.314,3.562,.268,coffee)
         for(let s of both){
            B(s*3.437,1.741,-6.892,.189,3.526,13.915,cream)
            B(s*3.327,.646,-6.892,.163,1.328,13.921,coffee)
            B(s*3.25,1.345,-6.892,.236,.078,13.941,wood)
            for(let j=0;j<7;j++){
               const z=-1.652-j*1.729
               B(s*3.284,2.19,z,.092,1.133,1.173,coffee)
               B(s*3.228,2.19,z,.045,1.041,1.09,pale)
               B(s*3.191,2.19,z,.039,.93,.979,j%2?0x984a33:0x436d75)
               for(let l=0;l<6;l++)B(s*3.158,1.918+rng()*.543,z+(rng()-.5)*.635,.042,.219,.15,[brass,red,cream,teal][l%4],0,rng()*pi)
            }
         }
         for(let j=0;j<12;j++)B(0,3.447,-.829-j*1.082,6.842,.163,.126,coffee)
         for(let j=0;j<5;j++)for(let t of both){
            const x=t*1.712,z=-1.777-j*2.488
            B(x,3.119,z,.047,.837,.036,coffee)
            cy(x,2.694,z,.318,.094,.257,j%2?wine:teal,10)
            cy(x,2.539,z,.249,.251,.085,m.bulb,9)
         }
         const counter=-1.653
         B(counter,.356,-4.259,.897,.695,5.736,coffee)
         B(counter,1.171,-4.259,.91,.087,5.767,brass)
         B(counter,1.11,-4.259,.936,.032,5.764,m.bulb)
         B(-2.589,.711,-6.548,1.711,1.394,1.178,coffee)
         B(-2.677,2.123,-6.528,1.248,1.066,.15,iron)
         sign(labels[18],-2.677,2.348,-6.432,1.108,.188)
         for(let j=0;j<5;j++)B(-2.677,2.167-.093*j,-6.426,.823-.187*rng(),.023,.044,cream)
         for(let j=0;j<5;j++)B(counter+.432,.911,-1.413-j*1.419,.048,.522,.047,brass)
         for(let y of [.693,.924]){
            B(counter,y,-4.259,.896,.053,5.774,light)
            for(let i=0;i<18;i++){
               let z=-1.676-i*.302
               cy(counter+.269,y+.102,z,.118,.117,.121,[bronze,coffee,red][i%3],7)
               cy(counter+.269,y+.178,z,.119,.098,.041,pale,7)
               gem(counter+.269,y+.223,z,.043,.053,.024,i%2?red:coffee)
               gem(counter-.033,y+.087,z,.114,.081,.127,i%2?light:wood)
            }
         }
         B(-2.413,.553,-1.539,1.69,1.086,.319,coffee)
         B(-2.413,.591,-1.326,1.45,.868,.12,iron)
         sign(labels[18],-2.413,.843,-1.246,1.24,.184)
         for(let j=0;j<5;j++)B(-2.413,.673-j*.093,-1.241,1.09-.241*rng(),.033,.022,light)
         B(0,1.321,-13.378,5.063,2.362,.212,oak)
         for(let j=0;j<5;j++){
            let y=.256+j*.417
            B(0,y,-13.137,5.063,.07,.391,wood)
            for(let i=0;i<30;i++)B(-2.349+i*.16,y+.197,-13.151,.141,.258+rng()*.094,.298,[wine,blue,cream,brass,teal,oak][floor(rng()*6)])
         }
         function table(x,z){
            B(x,.743,z,.73,.063,.669,wood)
            B(x,.372,z,.109,.711,.109,iron)
            B(x,.059,z,.471,.072,.471,iron)
            cy(x,.824,z,.081,.082,.091,pale,7)
            B(x-.189,.801,z-.138,.193,.059,.228,red)
            B(x-.189,.832,z-.138,.151,.009,.183,cream)
            for(let s of both){
               B(x,.467,z+s*.571,.451,.057,.426,wood)
               B(x,.827,z+s*.775,.452,.216,.066,coffee)
               for(let t of both)B(x+t*.171,.422,z+s*.684,.05,.796,.083,coffee)
            }
         }
         for(let j=0;j<6;j++)table(2.394,-1.392-j*1.863)
         for(let s of both)table(s*.616,-11.267)
      })
   }
   function amsterdam(){
      const glass=k.finish('glass')
      // Four east-facing elevations. The upper court leaves a break above
      // the two shopfronts on 1030 Amsterdam.
      for(let [z,w,d,h,n,bays,id,paint] of [[17.218,16.49,40.743,25.161,6,6,13,0x885143],[42.947,16.275,25.87,21.716,5,6,12,0xb9a790],[102.842,28.983,34.783,21.859,5,10,9,0xbd9671],[132.031,28.971,34.917,34.413,9,11,8,0x926047]]){
         const y=ground(-25.04,z)-H
         G(-25.044,y,z,half,()=>{
            B(0,(h-2)/2,-d/2-6.94,w,h+2,d-13.961,paint)
            if(id===9){
               for(let [u,W] of [[-9.117,10.712],[9.012,10.725]])B(u,h/2+2.137,-7.013,W,h-4.274,14.026,paint)
               B(0,h/2+2.137,-10.582,7.643,h-4.274,6.814,paint)
               B(0,4.249,-3.531,8.612,.359,7.146,trim)
               for(let [u,W] of [[-9.676,9.607],[8.336,12.288]])B(u,1.137,-6.93,W,6.274,13.942,trim)
            }else B(0,h/2-1,-6.934,w,h+2,13.963,paint)
            if(far)return
            B(0,4.344,.184,w+.191,.391,.532,light)
            B(0,h-.174,-d/2,w+.394,.234,d+.263,stone)
            const W=w/bays,Y=(h-4.61)/n
            for(let i=0;i<bays;i++){
               const x=(i-(bays-1)*.5)*W,d=id===9&&abs(x)<3.534?-7.142:.102
               B(x,h-.162,d,W,.341,.986,stone)
               if(near)B(x,h-.417,d,W,.146,.668,light)
               for(let j=0;j<n;j++){
                  let y=(j+.5)*Y+4.543
                  F(x,y,d+.053,1.361,1.928,glass)
                  if(!near)continue
                  B(x,y+1.08,d,1.738,.201,.484,j%2?light:stone)
                  B(x,y-1.03,d,1.484,.141,.443,cream)
                  F(x,y+.113,d+.077,1.378,.083,trim)
                  if(rng()<.341)F(x,y+.66,d+.087,1.286,.522,light)
                  else if(rng()<.22)B(x,y-.918,d+.241,.783,.357,.548,stone)
               }
            }
            if(near)for(let s of both){
               G(s*w/2,0,-d/2,s*half,()=>{
                  for(let i=0;i<floor(d/3.12);i++){
                     for(let j=0;j<n;j++){
                        let x=-d/2+1.659+i*3.12,y=(j+.5)*Y+4.543
                        F(x,y,.066,1.124,1.87,glass)
                        F(x,y-.978,.076,1.423,.174,light)
                     }
                  }
               })
            }
         })
         if(far)continue
         function bay(Z,W,j,col){
            G(-25.044,ground(-25.044,Z)-H,Z,half,()=>{
               B(0,1.789,.161,W,4.31,.195,j===11?light:trim)
               B(0,1.641,.244,W-.379,2.881,.114,glass)
               B(0,3.439,.321,W-.292,.773,.532,col)
               if(!near)return
               for(let i=0;i<5;i++)B((i-2)*(W-.377)/4,1.567,.362,.104,3.14,.183,iron)
               B(0,2.491,.362,W-.334,.102,.154,iron)
               B(0,.239,.371,W-.334,.526,.189,col)
               B(.889,1.228,.484,.046,.636,.049,brass)
               B(0,3.074,.812,W-.36,.096,1.107,col,0,.281)
               B(0,2.759,1.341,W-.356,.384,.095,col)
               sign(labels[j],0,2.777,1.403,W-.566,.331,j===11?iron:pale)
               if(j!==10)sign(labels[j],0,3.462,.605,W-.591,.484,j===11?iron:pale)
            })
         }
         if(id===9){
            bay(94.428,12.044,9,0x343933)
            bay(109.944,4.207,10,0x30245b)
            bay(114.713,5.173,11,pale)
         }else if(id===8)bay(123.821,11.863,8,red)
         else bay(z,6.977,id,0x333632)
      }
      if(!far)cafe()
   }
   function closeBuildings(){
      const glass=k.finish('glass')
      for(let [x,z,w,d,h,r,rot,id] of [
         [50.614,134.589,43.314,19.027,23.167,7.799,0,7],
         [26.107,135.171,6.219,6.027,8.017,1.761,0,0],
         [110.903,133.19,37.618,11.971,17.984,4.114,0,0],
         [125.647,132.223,18.985,9.167,18.334,4.073,half,0],
         [127.686,38.968,18.865,27.761,16.734,0,0,1],
         [102.112,39.026,10.294,19.869,14.161,0,0,0],
         [112.877,38.773,12.343,9.535,12.275,0,0,0],
         [142.434,85.127,37.393,13.212,21.657,4.623,half,15],
         [166.865,94.844,36.088,9.437,18.619,3.562,0,0],
         [199.119,62.081,40.921,12.734,20.731,4.672,half,6],
         [194.209,44.407,22.21,9.381,20.735,4.729,0,0],
         [201.061,78.852,22.411,9.216,20.741,4.387,0,0]
      ]){
         G(x,ground(x,z)-H,z,rot,()=>{
            const y=h-r,synod=id===7,portico=id===1
            B(0,y/2-1.671,0,w,y+3.342,d,portico?light:stone)
            if(r){
               ridge(-w/2-.331,w/2+.331,y,r,d/2+.485)
               for(let t of both)G(t*w/2,0,0,t*half,()=>{
                  const p=[0,h,.083]
                  quad([-d/2,y,.083],[d/2,y,.083],p,p,stone)
               })
            }else B(0,y+.135,0,w+.231,.348,d+.32,cream)
            if(far)return
            B(0,y-.114,0,w+.727,.367,d+.748,light)
            B(0,.971,0,w+.482,.53,d+.49,trim)
            const n=round(w/(synod?5.631:3.337)),W=w/n
            for(let s of both)G(0,0,s*d/2,s>0?0:pi,()=>{
               tile(0,y/2-.784,.045,w,y+1.503,portico?pale:cream,m.stone)
               for(let i=0;i<n;i++){
                  let u=W*(i-(n-1)*.5)
                  if(synod){
                     F(u,7.525,.072,3.246,8.692,glass)
                     arch(u,11.214,.286,3.427,2.347,.267,.218,light,m.stone)
                     B(u,7.547,.137,.213,8.769,.229,stone)
                     B(u-W/2,y/2,.175,.618,y+.551,.822,cream)
                     if(near)cy(u-W/2,y+.993,.187,.437,.037,1.482,trim,5)
                  }else for(let j=0;j<4;j++){
                     let Y=(y-1)*(.5+j)/4+.372
                     F(u,Y,.095,W*.423,1.984,glass)
                     if(near){
                        F(u,Y+.136,.138,W*.462,.087,stone)
                        B(u,Y-1.086,.145,W*.537,.157,.338,light)
                     }
                  }
               }
               if(portico&&s===1){
                  for(let i=-3;i<=3;i++)cy(2.573*i,4.433,.711,.334,.272,10.145,pale,8)
                  B(0,9.551,.713,18.316,.734,1.809,cream)
                  let p=[0,12.938,1.236]
                  quad([-9.066,9.855,1.236],[9.066,9.855,1.236],p,p,light,m.stone)
               }
            })
            if(!near||!id||portico)return
            G(-w/2,0,0,-half,()=>{
               tile(0,y/2-.812,.072,d,y+1.682,cream,m.stone)
               B(0,1.827,.195,3.627,4.136,.295,oak)
               B(0,4.02,.296,4.621,.58,.382,blue)
               sign(labels[id],0,4.03,.51,4.149,.384)
               arch(0,3.781,.423,4.723,3.376,.443,.349,light,m.stone)
               rose(0,10.036,.281,2.617,true)
               for(let t of both){
                  B(t*(d*.5-.516),y/2,.283,.924,y+1.144,1.093,light)
                  B(t*2.537,1.192,.329,.593,5.102,.918,stone)
               }
            })
         })
      }
   }
   const finish=()=>{Q.dispose();jewel.dispose()}
   k.onStageCancel?.(finish)
   G(b.x,0,b.z,b.ry,()=>G(-100,H,Z,0,()=>{
      const pieces=[western,nave,crossing,choir,details,closeGrounds,closeBuildings,amsterdam,garden,finish]
      if(k.phases)k.phases(...pieces)
      else for(const fn of pieces)fn()
   }))
 }
 window.Landmarks ||= {}
 window.Landmarks.stjohn={lon:-73.96198800167876,lat:40.803511203842106,north:29,w:306,depth:280,h:98,bins,ignoreBins:['1082706','1056909'],absoluteY:true,phased:true,phaseMid:true,walls,maskTree,walk,block,init,build}
})()

