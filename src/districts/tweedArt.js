// Tweed Courthouse. Original polychrome and laylight artwork.
;(()=>{
'use strict'
const {sin,cos,abs,min,max,floor,ceil,sqrt,PI:pi}=Math
const tau=2*pi
// Lighting follows the eight sides of the plaster and iron galleries.
// Use room coordinates for the joints, reflected laylight and cut stone,
// so that the pattern continues across kit batch and material boundaries.
function finish(k,m,color,kind=0,polish=.039,map=null,gain=1,band=1){
   const T=k.T,mat=new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
   mat.color.multiplyScalar(gain)
   mat.userData.localOrigin=true
   mat.userData.noShadow=true
   mat.userData.tweed=band
   mat.customProgramCacheKey=()=>'Tweed · illuminated octagon v1'
   mat.onBeforeCompile=s=>{
      s.uniforms.tweedRoom={value:m.frame}
      s.uniforms.tweedStone={value:m.stoneTex}
      s.uniforms.tweedFinish={value:new T.Vector2(kind,polish)}
      const header='uniform mat4 tweedRoom;varying vec3 pTweed;varying vec3 nTweed;\n'
      s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         pTweed=(tweedRoom*modelMatrix*vec4(position,1.)).xyz;
         nTweed=mat3(tweedRoom)*normal;
      `)
      s.fragmentShader=header+`
      uniform sampler2D tweedStone;
      uniform vec2 tweedFinish;
      float twGlow(float d){return 1./(1.+d*d);}
      float twEdge(float d,float a,float b){return 1.-smoothstep(a,b,d);}
      float twPhase(float d){return abs(fract(d+.5)-.5);}
      float twOct(vec2 a){
         a=abs(a);
         return max(max(a.x,a.y),.70710678*(a.x+a.y));
      }
      float twHash(vec2 tile){
         vec3 h=fract(tile.xyx*vec3(.1137,.1173,.1331));
         h+=dot(h,h.yxz+45.67);
         return fract((h.x+h.y)*h.z);
      }
      vec2 twGrout(vec2 uv,float w){
         vec2 s=abs(fract(uv+.5)-.5);
         vec2 fw=min(vec2(.51),fwidth(uv)*.63);
         return smoothstep(vec2(.0009),vec2(w)+fw,s)*(1.-fw*.36)+fw*.36;
      }
      vec3 twMarble(vec2 uv,vec3 raw){
         vec3 w=texture2D(tweedStone,uv*.269).rgb;
         vec3 n=texture2D(tweedStone,uv*.851+w.rg*.077).rgb;
         float vein=abs(w.r*.62+w.g*.07+n.r*.31-.437);
         float ink=twEdge(vein,.002,.017);
         float shade=twEdge(vein,.022,.096);
         float silver=twEdge(abs(w.g*.68+n.g*.32-.476),.001,.024);
         return raw*(.826+.213*w.r+.113*n.g+.055*n.b-.144*ink-.079*shade+.121*silver);
      }
      vec3 twTile(vec2 a,float y,vec3 raw){
         float r=twOct(a);
         vec2 tile=a/.554;
         float cell=twHash(floor(tile));
         vec2 grain=twGrout(tile,.009);
         vec3 base=twMarble(a+cell*.39,raw);
         vec3 hue=mix(vec3(.884,.827,.824),vec3(1.1,1.131,1.162),cell);
         vec3 marble=base*hue*(.64+.36*grain.x*grain.y);
         if(y<.157&&r<4.327){
            // Illuminating tiles. Round, frosted lenses surrounded by
            // thick iron frames, then pale cut marble beyond the octagon.
            vec2 field=a/.911;
            vec2 d=fract(field*7.)-.5;
            vec2 border=twGrout(field,.046);
            float rim=border.x*border.y;
            float fall=max(.006,min(.27,fwidth(d.x)*.323));
            float lens=twEdge(length(d),.358-fall,.412+fall);
            float p=twHash(floor(field*7.));
            vec3 glass=vec3(.478,.541,.567)*(.84+.29*p+.23*d.y+.061*d.x);
            vec3 iron=vec3(.129,.111,.097)*(.716+.81*rim);
            marble=mix(iron,glass,lens*rim);
         }else if(y<10.72&&y>4.5&&r<8.541&&abs(a.x)<8.521){
            float trace=twEdge(abs(r-5.118),.021,.063);
            marble*=1.-.364*trace;
         }
         return marble;
      }
      vec3 twBrick(vec2 uv,vec3 raw){
         vec2 cell=uv*vec2(4.251,13.11);
         cell.x+=.5*mod(floor(cell.y),2.);
         float seed=twHash(floor(cell));
         vec2 edge=twGrout(cell*vec2(1.,1.),.073);
         edge.y=twGrout(cell,.163).y;
         vec3 ink=mix(vec3(.946,.848,.802),vec3(1.047,1.043,1.076),seed);
         return raw*ink*(.676+.346*edge.x*edge.y);
      }
      vec3 twWood(vec2 uv,vec3 raw){
         vec2 tw=uv*vec2(1.67,.138);
         vec3 field=texture2D(tweedStone,tw).rgb;
         vec3 fibre=texture2D(tweedStone,tw*vec2(3.167,.924)+field.gr*.076).rgb;
         return raw*(.642+.41*field.r+.249*fibre.g+.077*fibre.b);
      }
      vec3 twReflect(vec3 p,vec3 d){
         if(d.y<.032)return vec3(0.);
         vec2 ray=d.xz/d.y;
         float u=1.;
         if(p.y<4.16)u*=twEdge(twOct(p.xz+ray*(4.56-p.y)),4.317,4.863);
         if(p.y<10.)u*=twEdge(twOct(p.xz+ray*(10.695-p.y)),6.031,6.714);
         vec2 a=p.xz+ray*(21.423-p.y);
         float r=twOct(a);
         float sky=twEdge(r,6.76,7.82)*u;
         float rib=twPhase(atan(a.y,a.x+.0001)*3.819719);
         float bars=twEdge(rib,.009,.134)*smoothstep(2.08,2.826,r);
         vec3 pane=mix(vec3(.871,.947,1.),vec3(.621,.272,.118),
                      twEdge(abs(r-6.394),.102,.636));
         vec3 glow=pane*sky*(1.59-bars*.737);
         float f=twGlow(.116*(r-13.7))*u;
         float stripe=twPhase(atan(a.y,a.x+.0001)*3.819719);
         glow+=vec3(.242,.166,.108)*f*(.296+.71*twEdge(stripe,.182,.411));
         if(p.z< -8.62&&d.z<-.06){
            vec2 win=p.xy+d.xy*((-18.934-p.z)/d.z);
            float open=twEdge(abs(win.x),5.66,6.861)*twEdge(abs(win.y-7.073),1.352,2.884);
            glow+=vec3(.426,.57,.694)*open*twEdge(twPhase(win.x/4.82),.175,.368);
         }
         return glow;
      }
      float twDay(vec3 p){
         // The cast of the octagonal skylight is clipped by both balcony
         // openings. Broaden the glazing bars with distance from the glass.
         vec2 beam=vec2(-.583,-.273);
         vec2 a=p.xz+beam*(21.423-p.y);
         float r=twOct(a);
         float lit=twEdge(r,6.994,7.67);
         if(p.y<10.35)lit*=twEdge(twOct(p.xz+beam*(10.58-p.y)),6.193,6.719);
         if(p.y<4.12)lit*=twEdge(twOct(p.xz+beam*(4.41-p.y)),4.241,4.789);
         float angle=atan(a.x+.0001,a.y);
         float rib=twPhase(angle*3.819719)*.262*r;
         float blur=.059+.0133*(21.423-p.y);
         float bars=twEdge(rib,.016,blur+.044)*smoothstep(2.09,2.345,r);
         float hoop=twEdge(abs(r-6.332),.072,blur+.286);
         return lit*(1.-.481*bars-.391*hoop);
      }
      float twRailShade(vec2 a,float r,float h){
         if(h<4.537||h>10.716)return 1.;
         vec2 s=vec2(-.583,-.273);
         float R=h<7.?4.623:6.553;
         float high=twOct(a+s*1.033);
         float d=max(.01,r-high);
         float line=twEdge(abs(high-R),.016,.117);
         float x=atan(a.x+s.x*(r-R)/d+.0001,a.y+s.y*(r-R)/d);
         float baluster=twEdge(twPhase(x*(h<7.?16.55211:25.46479)),.083,.239);
         float twShade=smoothstep(R-.064,R+.091,r)*twEdge(high,R-.046,R+.083);
         return 1.-.376*line-(h<7.?.28:.279*baluster)*twShade;
      }
      vec3 twRoom(vec3 raw){
         vec3 p=pTweed,n=normalize(nTweed);
         vec3 eye=normalize((tweedRoom*vec4(cameraPosition,1.)).xyz-p);
         if(dot(eye,n)<0.)n=-n;
         vec3 ray=reflect(-eye,n);
         float kind=tweedFinish.x,gloss=tweedFinish.y;
         if(kind>6.5&&kind<7.5)return raw;
         float r=twOct(p.xz),t=abs(p.z),u=abs(p.x),h=p.y;
         vec2 axis=abs(n.x)+abs(n.z)>1.239?vec2(.707107,-.707107*sign(n.x*n.z)):abs(n.x)>.697?vec2(0.,1.):vec2(1.,0.);
         vec2 uv=abs(n.y)>.597?p.xz:vec2(dot(axis,p.xz),p.y);
         float level=abs(min(min(abs(h-.107),abs(h-4.56)),min(abs(h-10.695),abs(h-15.765))));
         float z=dot(n,normalize(vec3(-p.x,22.764-h,-p.z)));
         float joint=twEdge(level,0.,.381);
         float ring=twEdge(abs(r-8.55),.011,.54);
         float balcony=twEdge(h,4.096,4.79)*smoothstep(3.751,5.619,r);
         float rim=twEdge(h,10.208,10.734)*smoothstep(5.832,7.83,r);
         float side=smoothstep(8.632,9.809,u)*twEdge(t,3.4,5.6);
         float hall=smoothstep(9.206,11.026,t)*twEdge(u,7.139,8.49);
         float pier=twGlow(2.817*(r-5.034))*twEdge(h,4.,5.1);
         float shaft=twEdge(abs(r-8.416),.119,.742);
         float turn=atan(p.x+.0001,p.z)*1.2732395;
         float column=twEdge(.5-twPhase(turn*3.),.052,.147)*shaft;
         float nook=twPhase(turn)*2.;
         float alcove=twEdge(abs(r-8.916),.12,.62);
         float radial=twEdge(r,5.612,9.368);
         float cap=twEdge(abs(h-9.994),.169,.629);
         float direct=.342+.226*z+.204*n.y+.094*n.x-.051*n.z;
         float chill=.27+.397*smoothstep(4.19,21.907,h);
         float warm=twGlow(3.77*(r-7.64))*twGlow(4.7*twPhase(turn));
         vec3 ambient=vec3(.392,.318,.242)*(.89+.166*n.y+.074*n.x+.054*n.z);
         vec3 sun=vec3(.814,.921,1.)*(.48+.69*direct)*chill*(.803+.396*radial);
         vec3 light=ambient+sun+vec3(.428,.236,.101)*warm;
         float daylight=twDay(p);
         float incidence=max(0.,dot(n,normalize(vec3(-.583,1.,-.273))));
         float twShade=kind>1.5&&kind<2.5?twRailShade(p.xz,r,h):1.;
         light+=vec3(.849,.762,.596)*daylight*(.109+.791*incidence)*twShade;
         light*=.561+.439*twShade;
         light*=1.-.292*ring*joint-.157*joint-.128*ring*cap;
         light*=1.-.289*balcony-.261*rim-.258*column-.287*alcove-.153*pier;
         float edge=twEdge(abs(r-8.52),.111,1.13);
         float head=twGlow((h-9.996)*3.886)+twGlow((h-15.456)*5.81);
         float shadow=twEdge(abs(u-4.59),.18,.566)*twEdge(t,3.039,4.73);
         light*=1.-edge*(.117*abs(n.y)+.241*head+.268*nook*nook)-.063*shadow*balcony;
         if(h<4.32){
            float pillar=length(vec2(max(u,t)-4.663,min(u,t)-1.939));
            light*=1.-.441*twEdge(pillar,.211,.742)*twEdge(h,.109,.917);
         }
         if(side>.001){
            float lobby=twGlow(.756*(u-10.61))*twGlow(.631*t);
            float lamp=twGlow(1.64*(u-12.181))*twGlow(1.611*(t-1.436));
            float last=twGlow(1.07*(u-18.668))*twGlow(t*.664);
            float sky=twGlow(.522*(u-14.47))*smoothstep(6.19,15.031,h);
            vec3 stair=vec3(.483,.307,.182)*(.89+.122*n.y+.106*n.x+.117*n.z);
            stair+=vec3(.811,.536,.292)*(.26*lobby+.962*lamp+.722*last);
            stair+=vec3(.326,.373,.414)*sky;
            stair*=1.-.189*joint-.188*smoothstep(3.251,3.818,t);
            light=mix(light,stair,side);
         }
         if(hall>.001){
            float approach=p.z<0.?smoothstep(14.,20.19,t):0.;
            float lobby=twGlow(.489*(t-13.704))*twGlow(1.986*twPhase(p.x/4.82));
            vec3 vestibule=vec3(.441,.351,.237)*(.89+.29*n.y-.079*n.z);
            vestibule+=vec3(.618,.423,.236)*lobby;
            vestibule+=vec3(.471,.598,.659)*approach*(.92+.258*n.y-.293*n.z);
            vestibule*=1.-.163*joint-.29*smoothstep(6.712,7.722,u);
            light=mix(light,vestibule,hall);
         }
         if(kind>.5&&kind<1.5)raw=twMarble(uv,raw);
         else if(kind>1.5&&kind<2.5)raw=twTile(p.xz,h,raw);
         else if(kind>2.5&&kind<3.5)raw=twWood(uv,raw);
         else if(kind>4.5&&kind<5.5)raw=twBrick(uv,raw);
         else if(kind>5.5&&kind<6.5){
            vec3 stone=texture2D(tweedStone,uv*.726).rgb;
            raw*=.751+.22*stone.g+.273*stone.b;
         }
         vec3 value=raw*max(light,vec3(.053));
         if(gloss>.001){
            float fres=pow(1.-clamp(dot(eye,n),0.,1.),3.);
            float bright=twGlow(15.3*(ray.y-.427))*twGlow(8.54*ray.x-3.769*ray.z);
            float line=twGlow(33.1*(ray.y+.17))*.544+twGlow(9.84*ray.x+1.773*ray.y+2.71*ray.z);
            vec3 glint=vec3(.102,.089,.066)*(.71*line+bright);
            if(kind>3.5&&kind<4.5)glint+=raw*vec3(.933,.813,.641)*(line+bright);
            vec3 shine=(.162+fres)*vec3(.061,.051,.043)+glint;
            if(kind>1.5&&kind<2.5)shine+=twReflect(p,ray)*(.42+1.466*fres);
            value+=gloss*shine;
         }
         return value;
      }
      `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         diffuseColor.rgb=twRoom(diffuseColor.rgb);
      `)
   }
   return mat
}
// Low-frequency veins and fine, periodic aggregate. Each job generates a
// few scanlines so the CPU and WebGL upload stay out of the frame loop.
function stone(k,stage){
   const T=k.T,N=160,c=document.createElement('canvas')
   c.width=c.height=N
   const ctx=c.getContext('2d',{willReadFrequently:true})
   const rand=k.rng(188106),t=new T.CanvasTexture(c)
   t.wrapT=t.wrapS=T.RepeatWrapping
   const chart=[4,8,16,32,64].map(n=>[n,Float32Array.from({length:n*n},()=>rand()-.5)])
   function noise(i,x,y){
      const [n,p]=chart[i],u=x*n/N,v=y*n/N
      const a=floor(u),b=floor(v),z=u-a,w=v-b
      const l=(a+n)%n,r=(l+1)%n,h=(b+n)%n,q=(h+1)%n
      const A=p[h*n+l],B=p[h*n+r],C=p[q*n+l],D=p[q*n+r]
      return A+z*(B-A)+w*(C-A)+z*w*(A-B-C+D)
   }
   for(let y=0;y<N;y+=10)stage(function mineralStripe(){
      const data=ctx.createImageData(N,10),a=data.data
      for(let v=y,i=0;v<y+10;v++)for(let x=0;x<N;x++,i+=4){
         const f=noise(0,x,v),g=noise(1,x,v),h=noise(2,x+22*f,v-13*g)
         const b=noise(3,x+9*h,v-15*f),d=noise(4,x-6*h,v+4*g),l=rand()-.5
         a[i]=126+124*f-81*g+71*h+29*b+21*d+8*l
         a[i+1]=119+72*g-81*h+63*b+35*d-17*l
         a[i+2]=128+22*f+66*h+64*d+151*l
         a[i+3]=255
      }
      ctx.putImageData(data,0,y)
   })
   stage(function mineralReady(){t.needsUpdate=true})
   return t
}
function paint(k,stage,w,h,repeat=false){
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   const T=k.T,m=new T.CanvasTexture(c)
   m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
   if(repeat)m.wrapS=T.RepeatWrapping
   return [m,c.getContext('2d')]
}
function drawing(c){
   function rect(x,y,w,h,col){
      c.fillStyle=col;c.fillRect(x,y,w,h)
   }
   function fill(col,edge,r=1){
      if(col){c.fillStyle=col;c.fill()}
      if(edge){c.strokeStyle=edge;c.lineWidth=r;c.stroke()}
   }
   function line(x,y,X,Y,col,r=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);fill(null,col,r)
   }
   function stroke(a,col,edge,r=1,closed=true){
      c.beginPath();c.moveTo(...a[0])
      for(let j=1;j<a.length;j++){
         const p=a[j]
         if(p.length===2)c.lineTo(...p)
         else if(p.length===4)c.quadraticCurveTo(...p)
         else c.bezierCurveTo(...p)
      }
      if(closed)c.closePath();fill(col,edge,r)
   }
   function oval(x,y,r,s,col,edge,b=1,a=0){
      c.beginPath();c.ellipse(x,y,r,s,a,0,tau);fill(col,edge,b)
   }
   function at(x,y,a,w,h,fn){
      c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);fn();c.restore()
   }
   return {rect,line,stroke,oval,at}
}
// One of twenty-four widening facets. The blue and ruby borders are
// drawn in strip coordinates. The leadwork and principal ribs are 3D.
function laylight(k,stage){
   const [tex,c]=paint(k,stage,320,768),d=drawing(c),{rect,line,stroke,oval,at}=d
   const ruby='#ba2037',blue='#275dc3',lead='#392d39',aqua='#4ec1d7',gold='#ffc643'
   const rng=k.rng(187619)
   stage(function opalLight(){
      const gradient=c.createLinearGradient(0,40,0,768)
      gradient.addColorStop(0,'#91b2cd');gradient.addColorStop(.34,'#afd1e9')
      gradient.addColorStop(.72,'#c0deea');gradient.addColorStop(1,'#e8e3cf')
      rect(0,0,320,768,gradient)
      for(let j=0;j<122;j++){
         const x=rng()*320,y=rng()*768,r=23+117*rng()
         const g=c.createRadialGradient(x,y,0,x,y,r)
         g.addColorStop(0,j%2?'#fffdea7b':'#90bbdd26');g.addColorStop(1,'#ffffff00')
         rect(x-r,y-r,r*2,r*2,g)
      }
      for(let i=0;i<325;i++){
         const x=rng()*320,y=rng()*768
         stroke([[x,y],[x-32,y+22,x+93,y+53]],null,'#fffff333',.7,false)
      }
      for(let y of [137,635])line(0,y,320,y,'#536687',1.27)
      for(let x of [0,320])line(x,0,x,768,lead,7)
   })
   stage(function sapphireGlass(){
      for(let [y,scale] of [[31,1.03],[170,.747]]){
         at(0,y,0,1,scale,()=>{
            rect(0,-33,320,66,lead);rect(0,-30,320,60,blue)
            rect(0,-22,320,44,ruby)
            for(let t of [-1,1]){
               line(0,t*23,320,t*23,lead,2)
               line(0,t*29,320,t*29,aqua,2.3)
               for(let j=0;j<16;j++){
                  const x=(j+.5)*20
                  stroke([[x-8,t*26],[x,t*23.5],[x+8,t*26],[x,t*29]],gold,lead,1)
               }
            }
            for(let j=0;j<7;j++){
               const w=320/7,x=w*(j+.5)
               line(x-w/2,-23,x-w/2,23,lead,2.2)
               at(x,0,pi*.5*j,1,1,()=>{
                  for(let i=0;i<4;i++)at(0,0,i*pi*.5,1,1,()=>{
                     stroke([[1,4],[8,9,8,13,1,19],[-9,16,-10,6,1,4]],gold,lead,1.64)
                     oval(0,12,2.6,3.8,'#ffeb85')
                  })
                  oval(0,0,5,5,aqua,lead,2)
               })
            }
         })
      }
      for(let t of [0,1]){
         const y=t?77:64
         line(0,y,320,y,lead,2);line(0,y+3,320,y+3,'#ffc569',2)
      }
      for(let j=0;j<6;j++){
         const w=320/6,x=(j+.5)*w
         stroke([[x-w/2,70],[x,60],[x+w/2,70],[x,81]],aqua,lead,1.47)
      }
      tex.needsUpdate=true
   })
   return tex
}
// Face-brick patterns of the Romanesque upper levels, in one atlas with
// the ivory reliefs, star medallions and axially laid voussoirs.
const charts={frieze:[0,0,1024,128],red:[0,128,1024,128],arch:[0,256,1024,96],
   acanthus:[0,352,202,416],flower:[202,352,210,210],medal:[202,562,210,206],
   grille:[412,352,308,416],panel:[720,352,304,416]}
function ornaments(k,stage){
   const [tex,c]=paint(k,stage,1024,768)
   const {rect,line,stroke,oval,at}=drawing(c)
   const red='#a34d32',pale='#efdebd',blue='#293347',shadow='#674132'
   const rng=k.rng(186109)
   function cut(x,y,w,h,color){
      rect(x,y,w,h,color);rect(x,y,w,.88,'#ffffff40')
      rect(x,y+h-1,w,1,'#36160442');rect(x+w-.9,y,.9,h,'#37160d39')
      rect(x,y,w,h,'rgba(38,16,5,'+(rng()*.07)+')')
   }
   for(let row of [0,1])stage(function brickStars(){
      for(let i=0;i<12;i++)for(let j=0;j<96;j++){
         const h=128/12,w=1024/96
         const a=j%12-5.5,t=abs(a)+abs(i-5.5)
         const motif=t<2.1||t>6.91&&i>2&&i<9||i===0||i===11
         let color=row?(motif?blue:red):(motif?red:pale)
         if(t===4&&i>1&&i<10)color=row?blue:red
         if(i===1||i===10)color=row?red:pale
         cut(j*w,row*128+i*h,w,h,color)
      }
   })
   stage(function brickArch(){
      rect(0,256,1024,96,pale)
      for(let i=0;i<64;i++){
         cut(i*16,256,16,13.7,blue)
         cut(i*16,269.7,16,25.8,red)
         cut(i*16,295.5,16,37.6,i%2?red:pale)
         cut(i*16,333.1,16,18.9,pale)
      }
   })
   const light='#f8f0de',body='#e2d8be',deep='#81735c',mid='#a3917a'
   function leaf(w){
      const form=[[0,0],[-.41*w,-.64*w,-.34*w,-1.36*w,0,-1.74*w],[.28*w,-1.472*w,.5*w,-.543*w,0,0]]
      stroke(form,body,deep,1.8)
      stroke([[0,0],[.079*w,-.749*w,-.041*w,-1.51*w]],null,mid,2.9,false)
      stroke([[-.069*w,-.31*w],[-.314*w,-1.169*w,-.037*w,-1.56*w]],null,light,3.74,false)
      for(let s of [-1,1])for(let t=0;t<3;t++)line(0,-w*(.41+.25*t),s*w*.193,-w*(.773+.19*t),mid,.8)
   }
   function rosette(x,y,r,n){
      for(let d of [1,.79,.3])oval(x,y,d*r,d*r,body,deep,r*.031)
      for(let j=0;j<n;j++)at(x,y,tau*j/n,1,1,()=>leaf(r*.527))
      oval(x,y,r*.27,r*.27,light,deep,3)
      oval(x,y,r*.188,r*.188,body,mid,2)
      oval(x-2,y-3,r*.094,r*.094,light)
   }
   stage(function plasterRosettes(){
      rect(0,352,412,416,body)
      at(101,560,0,1,1,()=>{
         for(let q of [-1,1]){
            at(0,-67*q,0,q,q,()=>{
               leaf(71)
               for(let side of [-1,1])at(0,0,side*.631,1,1,()=>leaf(61))
            })
         }
         rosette(0,0,65,8)
      })
      rosette(307,457,99,13)
      rosette(307,665,91,7)
      rect(412,352,308,416,'#4b473b')
      for(let i=-11;i<=11;i++){
         const x=566+i*13
         for(let j=0;j<16;j++){
            const y=365+j*25.61
            oval(x,y,4.33,9.09,'#1f2120','#cbbb9b',1.24)
         }
      }
   })
   stage(function bronzeRelief(){
      rect(720,352,304,416,body)
      for(let t of [9,18,23,33]){
         rect(720+t,352+t,304-2*t,416-2*t,t===33?'#e7ddc9':t===23?mid:t===18?body:deep)
         line(720+t,353+t,1024-t,353+t,light,3)
         line(721+t,353+t,721+t,768-t,light,3)
      }
      rosette(872,560,101,12)
      for(let a of [-1,1])for(let b of [-1,1]){
         at(872+91*a,560+145*b,pi+(a*b)*.524,a,-b,()=>leaf(48))
      }
      tex.needsUpdate=true
   })
   return tex
}
function materials(k,stage,plan){
   if(k.shared.tweedRooms)return k.shared.tweedRooms
   const T=k.T,m={frame:k.frame().clone()}
   m.frame.multiply(new T.Matrix4().makeTranslation(0,0,plan.center)).invert()
   m.stoneTex=stone(k,stage)
   const pane=laylight(k,stage),decor=ornaments(k,stage)
   const F=(...args)=>finish(k,m,...args)
   m.ivory=F(0xf9f0e3)
   m.plaster=F(0xe9decb)
   m.cornice=F(0xd1c5af)
   m.recess=F(0xa09482)
   m.amber=F(0xdba86f)
   m.light=F(0xf1e9dd,1,.131)
   m.stone=F(0xc1bdac,1,.146)
   m.granite=F(0x96958d,6,.113)
   m.base=F(0x77766f,6,.091)
   m.brick=F(0xf3e4cc,5,.011)
   m.red=F(0x9d492d)
   m.blue=F(0x272934)
   m.floor=F(0xe6daca,2,.467)
   m.oak=F(0x79432d,3,.257)
   m.dark=F(0x482c22,3,.184)
   m.bronze=F(0x725236,4,.528)
   m.gold=F(0xecbd71,4,.481)
   m.iron=F(0x3d3b36,4,.347)
   m.cream=F(0xffeece,7,.001,null,1.338)
   m.lamp=F(0xffe4ad,7,0,null,4.24)
   m.opal=F(0xffffff,7,0,pane,1.38)
   m.atlas=charts;m.width=1024;m.height=768
   m.paint=F(0xffffff,0,.046,decor,1.106)
   m.glow=k.tex(80,80,c=>{
      const g=c.createRadialGradient(40,40,0,40,40,40)
      g.addColorStop(0,'#fff8e3e9')
      g.addColorStop(.183,'#ffe8d19a')
      g.addColorStop(.426,'#ffdbac4d')
      g.addColorStop(1,'#ffce9000')
      c.fillStyle=g;c.fillRect(0,0,80,80)
   })
   function spot(color,strength,halo){
      const material=new T.MeshBasicMaterial({map:m.glow,color,transparent:true,opacity:strength,
         blending:halo?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide,forceSinglePass:true,depthWrite:false})
      material.userData={tweed:1,localOrigin:true,noShadow:true}
      return material
   }
   m.halo=spot(0xffdfb8,.529,true)
   m.shadow=spot(0x191209,.717,false)
   stage(function finishedTweed(){k.shared.tweedRooms=m})
   return m
}
window.TweedArt={materials}
})()
