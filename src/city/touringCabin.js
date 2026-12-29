'use strict'
// Driver's compartment. Local dimensions in metres, looking along -Z.
// Static upholstery, the moving wheel and the occupant each use one mesh.
;(()=>{
const {abs,min,max,sin,cos,pow,hypot,PI}=Math,TAU=PI*2
const clip=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,u)=>a+(b-a)*u
const soft=(x,p)=>Math.sign(x)*pow(abs(x),p)
const leather=1,holes=2,metal=3,suede=4,oak=5,glass=6,light=7,thread=8,mirror=9
const coal=0x181b21,ink=0x0c1015,ebony=0x07090c,ash=0x34373c,basalt=0x242831
const palm=0x984e30,hide=0xb26840,honey=0xd39b6b,twine=0xc19874,satin=0xc3b59c,steel=0x7d858d
const aqua=0x7bd3df,pearl=0xeee2c3
const eyeX=-.365,wheelY=.768,wheelZ=-.462,wheelTilt=-.307
function cabinSurface(k){
 const {T}=k
 // A tiny periodic microsurface. Three independent channels for nap,
 // metallic grain and pebbled leather. Mips suppress crawl at a distance.
 const pixels=new Uint8Array(128*128*4)
 let seed=3519709
 for(let i=0;i<pixels.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   pixels[i]=(i&3)===3?255:seed>>>24
 }
 const tooth=new T.DataTexture(pixels,128,128,T.RGBAFormat)
 tooth.name='GT • leather grain'
 tooth.wrapS=tooth.wrapT=T.RepeatWrapping
 tooth.magFilter=T.LinearFilter;tooth.minFilter=T.LinearMipmapLinearFilter
 tooth.generateMipmaps=true;tooth.needsUpdate=true
 const sun=new T.Vector3(-.39,1.18,.84).normalize()
 const material=new T.ShaderMaterial({
  name:'GT • saddle, charcoal, satin and smoked oak',
  side:T.DoubleSide,vertexColors:true,
  uniforms:{grainMap:{value:tooth},service:{value:new T.Vector2(0,1)},sunRay:{value:sun},lamps:{value:0},gripAxis:{value:new T.Vector4(0,0,0,0)},
    cardHinge:{value:new T.Vector4(0,0,1,0)},leverHinge:{value:new T.Vector4(0,0,1,0)},
    bones:{value:Array.from({length:8},()=>new T.Matrix4())},release:{value:new T.Vector2()}},
  vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   attribute vec2 finish;
   uniform vec3 sunRay;
   varying vec3 trimLight;
   attribute vec4 link;
   attribute float card;
   uniform vec4 cardHinge;
   uniform vec4 leverHinge;
   void pivot(inout vec3 p,inout vec3 n,vec4 hinge){
     mat2 r=mat2(hinge.z,-hinge.w,hinge.w,hinge.z);
     p.xz=r*(p.xz-hinge.xy)+hinge.xy;
     n.xz=r*n.xz;
   }
   uniform mat4 bones[8];
   uniform vec2 release;
   uniform vec4 gripAxis;
   // Hemisphere visibility of a nearby round occluder. Its projected
   // solid angle scales with radius squared over distance squared.
   float blocked(vec3 D,vec3 N,float r){
     float inv=inversesqrt(max(r*r,dot(D,D)));
     float size=r*inv;
     return size*size*clamp(dot(N,D)*inv+.28*size,0.,1.);
   }
   float handOverRim(vec3 p,vec3 n,vec2 axis,float side,float lift){
     if(dot(p.xy,axis)<.106)return 0.;
     vec2 along=vec2(-axis.y,axis.x)*side;
     vec3 q=vec3(dot(p.xy,axis)-.159,dot(p.xy,along),p.z);
     vec3 N=vec3(dot(n.xy,axis),dot(n.xy,along),n.z);
     vec3 palm=vec3(.021,clamp(q.y,-.033,.026),.039)-q;
     palm.xz+=vec2(.0047,.0049)*lift;
     vec3 a=vec3(.003,.016,.043)-q;
     vec3 v=vec3(-.037,.020,-.038)+vec3(-.019,-.00348,.031)*lift;
     vec3 thumb=a+v*clamp(-dot(a,v)/dot(v,v),0.,1.);
     float f=blocked(palm,N,.025),g=blocked(thumb,N,.013);
     return .74*max(f,g)+.16*min(f,g);
   }
   mat4 mixBones(int j,float t){
     return bones[j]*(1.-t)+bones[min(j+1,7)]*t;
   }
   varying vec2 f;
   varying vec3 pigment,eyeDir,norm,local;
   void main(){
    f=finish; pigment=color; local=position;
    vec3 p=position,n=normal;
    // The release moves about its own pin before following the door.
    // Retain leather pores and woodgrain in the closed, local frame.
    if(card*cardHinge.x>0.&&((abs(card)>2.)==(cardHinge.y>0.))){
      if(abs(card)==2.||abs(card)==4.)pivot(p,n,leverHinge);
      pivot(p,n,cardHinge);
    }
    trimLight=vec3(1.,1.,0.);
    // The roof shades the dash as the car turns beneath the sun.
    // Project to the opening at the windscreen header, per vertex.
    bool console=p.y<.72&&abs(p.x)<.22&&p.z<-.133;
    bool dash=p.z<-.572&&p.y<1.021;
    bool door=abs(p.x)>.67&&p.y<1.016&&p.z<.345;
    if(f.x<15.&&p.y>.31&&(dash||door||console)){
      vec3 ray=sunRay*mat3(modelMatrix);
      vec2 top=p.xz+ray.xz*max(.0,1.342-p.y)/max(.12,ray.y);
      float aperture=max(abs(top.x)-.64,-.361-top.y);
      trimLight.x=.21+.79*smoothstep(-.095,.078,aperture);
      trimLight.y=.54+.46*smoothstep(.353,.91,p.y);
      trimLight.z=1.;
      if(dash&&p.z<-.694){
        float edge=min(abs(p.x+.365)-.249,abs(p.x-.098)-.17);
        float shade=(1.-smoothstep(-.07,.078,edge))*smoothstep(-1.019,-.705,p.z);
        trimLight.y*=1.-.41*shade;
      }
    }
    if(f.x==14.){
      // Work in wheel coordinates so the penumbra follows the fingers
      // across the contrast inlay even when the unloaded hand slides.
      trimLight.y=1.-max(handOverRim(p,n,gripAxis.xy,-1.,release.x),
                         handOverRim(p,n,gripAxis.zw,1.,release.y));
      f.x=1.+f.y;
    }
    if(f.x>15.){
      f.x-=16.;
      if(link.x>0.){
        int j=int(link.x)-1;
        float t=fract(link.x);
        float a=j<4?release.x:release.y;
        mat4 m=mixBones(j,t);
        p=(m*vec4(position+link.yzw*a,1.)).xyz;
        if(f.x==10.&&a>0.&&(f.y<-.25||f.y>1.)){
          // Curl the skin normals about the same two hinge axes as
          // palmGrip. The wrist and the web keep their bind normal.
          float turn=a*(.525*smoothstep(.065,.58,(f.y-1.)/.953)
                        -.704*smoothstep(.25,.63,-f.y));
          vec3 radial=position.x<-.365?vec3(-.94609,.30879,-.09789):vec3(.95245,.29044,-.09208);
          vec3 axial=vec3(0.,.302205,.953241);
          vec2 plane=vec2(dot(n,radial),dot(n,axial));
          vec2 delta=(cos(turn)-1.)*plane+sin(turn)*vec2(-plane.y,plane.x);
          n+=radial*delta.x+axial*delta.y;
        }
        n=mat3(m)*n;
        if(f.x==10.){
          // Closest point on the rim centreline, in the posed hand.
          vec3 h=p-vec3(-.365,.768,-.462);
          vec2 t=vec2(.953241,-.302205);
          vec2 ctr=.159*normalize(vec2(h.x,dot(h.yz,t)));
          vec3 d=vec3(ctr.x,t*ctr.y)-h;
          float falloff=.00034/max(.00034,dot(d,d));
          trimLight.y=1.-.46*falloff*falloff;
        }
      }
    }
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);
    eyeDir=-mvPosition.xyz;
    norm=normalMatrix*n;
    gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
   }
  `,fragmentShader:`
   #include <common>
   #include <logdepthbuf_pars_fragment>
   varying vec2 f;
   varying vec3 pigment,eyeDir,norm,local;
   varying vec3 trimLight;
   uniform sampler2D grainMap;
   uniform vec3 sunRay;
   uniform float lamps;
   uniform vec2 service;
   void main(){
    #include <logdepthbuf_fragment>
    vec3 N=normalize(norm),V=normalize(eyeDir);
    if(dot(N,V)<0.)N=-N;
    vec3 normalW=vec3(N*mat3(viewMatrix));
    vec3 R=vec3(reflect(-V,N)*mat3(viewMatrix));
    float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
    float kind=floor(f.x+.5);
    vec2 st=local.xy+vec2(.57,.822)*local.z;
    vec3 g=texture2D(grainMap,st*7.2).rgb-.5;
    float nap=dot(g,vec3(.58,.46,.27));
    float hemi=.51+.47*normalW.y;
    float edge=smoothstep(.06,.49,R.y)-smoothstep(.54,.85,R.y);
    float day=max(0.,dot(normalW,sunRay))*trimLight.x;
    float strike=pow(max(0.,dot(R,sunRay)),29.)*trimLight.x;
    vec3 fill=mix(vec3(.27,.246,.226),vec3(.83,.96,1.12),hemi);
    vec3 dye=pigment;
    if(service.x>.5){
       // Charcoal vinyl seat covers and a darker, wipe-clean console.
       if((kind==1.||kind==2.||kind==8.)&&pigment.r>pigment.b*1.86){
          dye=mix(vec3(.011,.014,.018),vec3(.079,.089,.092),pigment.r);
       }
       if(kind==5.)dye=vec3(.032,.035,.038);
    }
    float shine=.38*trimLight.y;
    if(kind==1.||kind==2.){
      dye*=1.+.26*nap;
      shine+=.66*nap;
      if(kind==2.){
       vec2 q=st*262.;
       float fade=1.-smoothstep(.33,.93,length(fwidth(q)));
       q.x+=.5*mod(floor(q.y),2.);
       float d=length(fract(q)-.5);
       dye*=1.-.74*(1.-smoothstep(.138,.235,d))*fade;
      }
    }
    if(kind==4.){dye*=1.+.36*nap;shine=.13;}
    if(kind==5.){
      // Open-pored walnut under a thin satin coat. Bend the fibres
      // around the rail and sample across them at two scales.
      float along=local.x+local.z;
      float ring=local.y+.0049*sin(7.1*along+.7)+.0021*sin(19.*along+7.*local.y);
      float y=ring*27.+local.z*.28;
      vec2 t=vec2((local.x+local.z)*.26,y*.093+.008*sin(st.x*7.+y*.43));
      dye*=.95+dot(texture2D(grainMap,t).rgb-.5,vec3(.72,.25,.13));
      float pores=texture2D(grainMap,vec2(along*.073,ring*5.7)).b;
      dye*=.78+.424*pores;
      shine=(.38+.19*pores)*trimLight.y;
    }
    if(kind==8.){
      float u=f.y*194.,aa=min(.25,fwidth(u)*.5);
      dye*=mix(.1,1.,smoothstep(.13-aa,.17+aa,abs(fract(u)-.5)));
      shine=.09;
    }
    vec3 c=dye*(fill+vec3(.81,.716,.628)*day);
    vec3 sky=vec3(.78,.9,1.);
    c+=sky*(.012*hemi+.019*edge+.17*rim+.061*strike)*shine;
    if(kind==10.){
      // The bind-space coordinates follow the individual folds while
      // the skin moves. Soft direct, specular and edge transmission.
      float broad=pow(max(0.,dot(R,sunRay)),9.);
      float softSun=clamp((dot(normalW,sunRay)+.24)/1.24,0.,1.);
      vec3 h=local-vec3(-.365,.768,-.462);
      float w=dot(h.yz,vec2(.953241,-.302205));
      float k=dot(h.yz,vec2(.302205,.953241));
      vec2 axis=h.x<0.?vec2(.94609,.32392):vec2(.95245,.30469);
      float y=axis.x*w-axis.y*abs(h.x);
      float x=dot(axis,vec2(abs(h.x),w))-.159;
      float fade=1.-smoothstep(.061,.098,k);
      // Thin, warm folds over the joints and mottling on a larger
      // scale than the pores. Both follow the bind pose through a turn.
      vec2 grain=vec2(x+.59*k,y+.42*k);
      vec3 flush=texture2D(grainMap,grain*.73).rgb-.5;
      float tone=.714+.128*nap+.127*fade+.054*flush.g;
      dye*=1.+flush.r*vec3(.018,.089,.103);
      float gloss=.82;
      vec2 bed=vec2(2.);
      float dorsal=0.;
      if(f.y<.5){
        float t=-f.y+.007*sin(598.*x)+.012*sin(281.*y);
        float crease=min(abs(t-.511),abs(t-.545));
        float thumb=smoothstep(.01,.25,-f.y);
        tone-=.157*(1.-smoothstep(.002,.019,crease));
        float base=smoothstep(.054,.08,k);
        // Four extensor ridges fan from the wrist into individual
        // knuckles. A narrow valley between them deepens at each web.
        float tPalm=smoothstep(.019,.079,k);
        float ridge=(y+.0007+.021*tPalm)/(1.-.31*tPalm);
        float line=-cos(319.*ridge);
        float fold=1.-smoothstep(.0003,.002,abs(k-.074+.138*y+.0012*line));
        float vein=1.-smoothstep(.0003,.0026,abs(y+.61*k-.046-.002*sin(193.*k)));
        float back=smoothstep(.009,.029,x)*(1.-thumb);
        float valley=1.-smoothstep(.0003,.0035,abs(fract(ridge/.0197+.5)-.5)*.0197);
        float web=1.-smoothstep(.019,.044,k);
        tone+=back*((.093*line-.259*valley*web)*(1.-tPalm)-.052*vein-.103*fold)-.1*base;
        dye*=mix(vec3(1.),vec3(.8,.954,.941),vein*back);
        // Soft contact shadow between the index knuckle and thumb.
        vec3 d=(vec3(x,y,k)-vec3(.009,.034,.028))*vec3(47.,60.,52.);
        tone-=.218*max(0.,1.-dot(d,d));
        if(f.y<-.58){
          // Use the actual distal surface. A separate plate spanning
          // the joint stretches like a strip of tape on regrips.
          vec3 v=vec3(x,y,k)-vec3(-.03939,.04436,.00388);
          bed=vec2(-v.z/.00745,dot(v.xy,vec2(-.832,-.555))/.00636);
          dorsal=smoothstep(-.005,-.003,dot(v.xy,vec2(-.555,.832)));
          float joint=1.-smoothstep(.0003,.00165,abs(k-.0191+.0018*sin(181.*x)));
          tone-=.078*dorsal*joint;
        }
      }else if(f.y<2.){
        float bend=abs(f.y-1.436-.012*sin(242.*y));
        float line=1.-smoothstep(.006,.026,bend);
        float dip=abs(f.y-1.689+.009*sin(267.*y));
        tone-=.141*line+.093*(1.-smoothstep(.003,.021,dip));
        if(f.y>1.73){
          float u=(f.y-1.)/.953;
          float center=y<-.020?-.0291-.001515*u:y<-.0007?-.0106-.000505*u:
                       y<.019?.0091+.000505*u:.029+.001515*u;
          float radial=length(vec2(length(vec2(.159+x,y))-.159,k));
          bed=vec2((u-.899)/.045,(y-center)/(y<-.020?.00435:.00529));
          dorsal=smoothstep(.029,.032,radial);
        }
      }
      if(dorsal>0.){
        // A short rounded free edge over a pink, translucent bed.
        // Darken the cuticle only at the proximal and side folds.
        float outline=length(bed*bed);
        float nail=(1.-smoothstep(.81,1.14,outline))*dorsal;
        float fold=1.-smoothstep(.03,.51,abs(outline-1.12));
        float freeTip=smoothstep(.737,.921,bed.x+.11*bed.y*bed.y);
        float lunula=1.-smoothstep(.79,.97,length((bed+vec2(1.49,0.))*vec2(1.,.917)));
        tone-=.104*dorsal*fold*(1.-freeTip);
        vec3 keratin=vec3(.462,.217,.153)+vec3(.138,.131,.104)*(freeTip+.36*lunula);
        dye=mix(dye,keratin,nail);
        tone=mix(tone,.872,nail);
        gloss+=nail*.84;
      }
      c=dye*tone*(fill+vec3(.47,.39,.32)*softSun);
      c+=vec3(.072,.046,.039)*rim+gloss*vec3(.039,.035,.032)*broad*(.79+.55*nap);
      c*=trimLight.y;
    }
    if(kind==13.){
      // Subtle blue cotton twill on the moving sleeve.
      float u=(local.x+.61*local.y+.28*local.z)*245.;
      float weave=sin(6.283*u)*(1.-smoothstep(.21,.55,fwidth(u)));
      c*=1.+.28*nap+.076*weave;
      c+=vec3(.061,.064,.075)*rim;
    }
    if(kind==3.){
      float rail=.55*smoothstep(.31,.4,R.y)+.53*edge+.14*normalW.y;
      c=dye*(vec3(.18)+sky*(rail+.77*rim+.077*nap)+vec3(.53,.47,.38)*day)+strike*.93;
      // Satin edges catch both the cool glass and warm leather below.
      // Swept highlights soften as the view moves off the machined lip.
      if(trimLight.z>.01){
        float band=R.y+.027*nap;
        float glint=smoothstep(-.02,.091,band)-smoothstep(.14,.284,band);
        vec3 saddle=vec3(.171,.078,.036)*(1.-smoothstep(-.371,.045,band));
        c+=trimLight.z*(dye*saddle+(.12+.21*trimLight.x)*glint*sky);
      }
    }
    if(kind==6.)c=dye*(.56+hemi*.53)+sky*(.01+.045*edge+.28*rim+.109*strike);
    if(kind==7.)c=dye*(.86+.37*lamps);
    if(kind==9.)c=vec3(.033,.046,.053)+sky*(.24*smoothstep(-.42,.32,R.y)+.06*edge+.13*rim);
    if(kind==11.){
      // Offset drilled sheet. The submillimetre apertures fade to their
      // integrated open area before they can strobe under motion.
      vec2 q=vec2(f.x-11.,f.y)*351.;
      float px=length(fwidth(q));
      q.x+=.5*mod(floor(q.y),2.);
      float d=length(fract(q)-.5);
      float a=clamp(px*.27,.015,.32);
      float plate=mix(smoothstep(.221-a,.221+a,d),.813,smoothstep(.21,.96,px));
      c=dye*(fill*(.46+.14*day)+sky*(rim*.61+edge*.38+.049*nap));
      c=mix(vec3(.004,.005,.006),c,plate);
    }
    if(kind==12.)c=dye*(.19+.74*f.y+.28*lamps);
    if(kind<7.||kind==11.)c*=trimLight.y;
    if(kind!=7.&&kind!=12.){
      vec3 blue=vec3(.095,.114,.141);
      float ambient=.4+.6*smoothstep(.59,1.27,local.y);
      vec3 instrument=vec3(.093,.134,.158)*(1.-smoothstep(.19,.578,abs(local.z+.533)));
      c*=mix((blue+instrument)*ambient,vec3(1.),service.y);
    }
    vec4 diffuseColor=vec4(c,1.);
    vec3 outgoingLight=c;
    #include <opaque_fragment>
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
 material.defaultAttributeValues.link=[0,0,0,0]
 material.defaultAttributeValues.card=[0]
 const door=material.uniforms.cardHinge.value,lever=material.uniforms.leverHinge.value
 function hinge(s){
   const rear=s.taxi&&s.rearDoor,D=rear?window.CityTourerDoor?.rear:window.CityTourerDoor
   if(!D||!(s.door>0||s.latch>0)){door.x=0;return}
   const side=s.doorSide===1?1:-1,[x,,z]=D.hinge(side),a=D.angle(side,s.door||0)
   const pin=-side*.39*clip(s.latch||0)
   door.set(x,z,cos(a),sin(a))
   lever.set(side*(rear?.698:.706),rear?.506:-.534,cos(pin),sin(pin))
 }
 k.inMotion?.(material,null,true)
 return {material,tooth,sun,hinge}
}
function forms(T,material){
 let xyz=[],rgb=[],data=[],idx=[],matrix=null
 // One byte per trim vertex. Nested release hardware overrides the
 // surrounding panel, keeping the complete cabin at one trim draw.
 const joints=[]
 function moving(side,fn){
   const range={side,start:data.length/2}
   joints.push(range)
   fn()
   range.end=data.length/2
 }
 const palette=new Map(),point=new T.Vector3()
 function relative(x,y,z,pitch,yaw,roll,fn){
   const parent=matrix
   matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
   matrix.setPosition(x,y,z)
   if(parent)matrix.premultiply(parent)
   fn()
   matrix=parent
 }
 function vertex(x,y,z,color,kind,tone=1,d=0){
   let c=palette.get(color)
   if(!c){c=new T.Color(color);palette.set(color,c)}
   if(matrix){
     point.set(x,y,z).applyMatrix4(matrix)
     xyz.push(point.x,point.y,point.z)
   }else xyz.push(x,y,z)
   rgb.push(c.r*tone,c.g*tone,c.b*tone)
   data.push(kind,d)
   return data.length/2-1
 }
 function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
 function belt(a,b,n,close=true){
   for(let i=0;i<n-(close?0:1);i++){
     const j=(i+1)%n
     quad(a+i,a+j,b+j,b+i)
   }
 }
 function cap(a,n,flip){
   for(let i=2;i<n;i++)flip?idx.push(a,a+i,a+i-1):idx.push(a,a+i-1,a+i)
 }
 // Rings use [station, transverse centre, vertical centre, two radii, shade].
 // A fractional exponent creates the soft rectangular shoulder of padding.
 function loft(axis,rows,color,kind=leather,n=16,power=.66,seal=true){
   const base=data.length/2
   for(let j=0;j<rows.length;j++){
     const [q,x,y,w,h,tone=1]=rows[j]
     for(let i=0;i<n;i++){
       const t=i*TAU/n,a=x+w*soft(cos(t),power),b=y+h*soft(sin(t),power)
       if(axis===0)vertex(q,b,a,color,kind,tone)
       else if(axis===1)vertex(a,q,b,color,kind,tone)
       else vertex(a,b,q,color,kind,tone)
     }
     if(j)belt(base+(j-1)*n,base+j*n,n)
   }
   if(seal){cap(base,n,true);cap(base+(rows.length-1)*n,n,false)}
 }
 // Front-facing switches and mouldings. Four true circular fillets and
 // separate chamfers keep even the small buttons legible under hard sun.
 function panel(x,y,z,w,h,d,r,c,mat=leather,steps=3){
   r=max(.00001,min(r,w*.49,h*.49))
   const a=w*.5-r,b=h*.5-r,e=min(d*.31,r*.69,.004)
   const n=4*(steps+1),base=data.length/2
   for(let j=0;j<3;j++){
     const R=r-(j===2?e:0),Z=z+(j===0?-d*.5:j===1?d*.5-e:d*.5)
     for(let k=0;k<4;k++)for(let i=0;i<=steps;i++){
       const t=(k+i/steps)*PI*.5
       vertex(x+(k===0||k===3?a:-a)+R*cos(t),y+(k<2?b:-b)+R*sin(t),Z,c,mat,j===0?.51:j===1?.89:1)
     }
     if(j)belt(base+(j-1)*n,base+j*n,n)
   }
   cap(base,n,true);cap(base+n*2,n,false)
 }
 // Small sweeps are used for piping, seams, rolled edges and switch glyphs.
 function pipe(path,r,c,mat=metal,n=5,closed=false){
   let prev=0,d=0,ax=0,ay=0,az=0
   const base=data.length/2,N=path.length
   for(let j=0;j<N;j++){
     const [x,y,z,radius=r,tone=1]=path[j],u=path[j===0?closed?N-1:0:j-1],v=path[j===N-1?closed?0:j:j+1]
     const dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2],f=1/(hypot(dx,dy,dz)||1)
     const tx=dx*f,ty=dy*f,tz=dz*f
     if(!j){
       ax=abs(tx)<.68?1:0;ay=ax?0:1;az=0
     }else d+=hypot(x-u[0],y-u[1],z-u[2])
     const dot=tx*ax+ty*ay+tz*az
     ax-=dot*tx;ay-=dot*ty;az-=dot*tz
     const am=1/(hypot(ax,ay,az)||1)
     ax*=am;ay*=am;az*=am
     const bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax
     for(let i=0;i<n;i++){
       const a=radius*cos(i*TAU/n),b=radius*sin(i*TAU/n)
       vertex(x+ax*a+bx*b,y+ay*a+by*b,z+az*a+bz*b,typeof c==='function'?c(i,j):c,mat,tone,d)
     }
     if(j)belt(prev,base+j*n,n)
     prev=base+j*n
   }
   if(closed)belt(prev,base,n)
 }
 function mesh(name,driver=false){
   if(driver)for(let j=0;j<data.length;j+=2)data[j]+=16
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('finish',new T.Float32BufferAttribute(data,2))
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,material);m.name=name
   xyz=[];rgb=[];data=[];idx=[]
   return m
 }
 // The trim is much larger than the individual moving meshes. Build
 // the area-weighted normals in the same face order as BufferGeometry,
 // yielding between batches without exposing a partially lit interior.
 function* staticTrim(){
   const pos=new Float32Array(xyz),color=new Float32Array(rgb),finish=new Float32Array(data)
   const indices=pos.length/3<65535?new Uint16Array(idx):new Uint32Array(idx)
   const norm=new Float32Array(pos.length),card=new Int8Array(pos.length/3)
   for(const r of joints)card.fill(r.side,r.start,r.end)
   xyz=[];rgb=[];data=[];idx=[]
   yield
   for(let base=0;base<indices.length;base+=18432){
     const end=min(base+18432,indices.length)
     for(let i=base;i<end;i+=3){
       const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
       const dx=pos[c]-pos[b],dy=pos[c+1]-pos[b+1],dz=pos[c+2]-pos[b+2]
       const u=pos[a]-pos[b],v=pos[a+1]-pos[b+1],w=pos[a+2]-pos[b+2]
       const x=dy*w-dz*v,y=dz*u-dx*w,z=dx*v-dy*u
       norm[a]+=x;norm[a+1]+=y;norm[a+2]+=z
       norm[b]+=x;norm[b+1]+=y;norm[b+2]+=z
       norm[c]+=x;norm[c+1]+=y;norm[c+2]+=z
     }
     yield
   }
   for(let base=0;base<norm.length;base+=24576){
     const end=min(base+24576,norm.length)
     for(let i=base;i<end;i+=3){
       const x=norm[i],y=norm[i+1],z=norm[i+2],q=1/(Math.sqrt(x*x+y*y+z*z)||1)
       norm[i]=x*q;norm[i+1]=y*q;norm[i+2]=z*q
     }
     yield
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(pos,3))
   g.setAttribute('normal',new T.BufferAttribute(norm,3))
   g.setAttribute('color',new T.BufferAttribute(color,3))
   g.setAttribute('finish',new T.BufferAttribute(finish,2))
   g.setAttribute('card',new T.BufferAttribute(card,1))
   g.setIndex(new T.BufferAttribute(indices,1))
   // A closed-pose sphere misses the door corners. Keep one bound for
   // all poses, avoiding two extra walks over the trim at first drive.
   // The farthest corner measures 2.224 m at maximum travel.
   g.boundingSphere=new T.Sphere(new T.Vector3(0,.8,.125),2.31)
   const m=new T.Mesh(g,material)
   m.name='GT • cabin trim'
   return m
 }
 function frame(basis,fn){
   const parent=matrix
   matrix=basis
   fn()
   matrix=parent
 }
 function skin(mesh,controls){
   const g=mesh.geometry,f=g.attributes.finish
   const weights=new Float32Array(f.count*4)
   for(let i=0;i<f.count;i++){
     if(!controls[i*4])f.setX(i,f.getX(i)-16)
     else for(let j=0;j<4;j++)weights[4*i+j]=controls[4*i+j]
   }
   g.setAttribute('link',new T.BufferAttribute(weights,4))
 }
 return {relative,loft,panel,pipe,mesh,staticTrim,moving,quad,vertex,belt,cap,frame,skin,get count(){return data.length/2}}
}

function fascia(b){
 const {relative,loft,panel,pipe,vertex,belt}=b
 // All the long horizontal pieces share stations. The shoulder rises
 // into a stitched instrument brow and the veneer sweeps into each
 // door, leaving an actual recessed louvre channel between them.
 const line=[]
 for(let i=-11;i<=11;i++){
   // Preserve the vent stations while tucking the two outboard
   // returns behind the card. The closed dash has a real end cap.
   const x=(.073*min(abs(i),9)+.029*max(0,abs(i)-9))*Math.sign(i),u=abs(i)/11
   const brow=pow(max(0,1-((x-eyeX)/.331)**2),2)
   line.push({x,u,z:-.712+.073*u*u-.018*brow,
     top:.862-.009*u*u+.027*brow,air:.771+.016*u*u,lift:.006+.028*u**4})
 }
 // Rows are independent across folds, avoiding smeared highlights from
 // shared normals. The diffuser, wood and chrome share a mesh.
 function sweep(color,finish,profile){
   let last
   for(const p of line){
     const strip=profile(p),n=strip.length
     let first
     for(const [y,z,t,f=0] of strip){
       const j=vertex(p.x,y,z,color,finish,t*(1-.19*p.u**8),f)
       first??=j
     }
     if(last!==undefined)belt(last,first,n,false)
     last=first
   }
 }
 sweep(0x282f37,leather,({top:h,air:y,z})=>[
   // Fold the upper dash against the inside of the windscreen seal.
   // This closes the sightline to the underside of the hood and wheels.
   [.848,-1.167,.27],[.887,-1.157,.33],[.894,-1.138,.44],[.889,-1.117,.59],[h-.014,-1.047,.78],
   [h-.001,z-.127,1.01],[h,z-.077,1.05],[h-.002,z-.048,1.01],
   [h-.007,z-.024,.97],[h-.015,z-.01,.79],[h-.023,z-.003,.71],
   [y+.04,z+.002,.7],[y+.034,z+.001,.53],[y+.032,z-.008,.42],[y+.031,z-.048,.14]
 ])
 // Woven rail and shadowed material under the lower rolled edge.
 sweep(0x12161b,suede,({air:y,z})=>[[y+.033,z-.047,.44],[y-.023,z-.047,.24]])
 for(let i=0;i<3;i++)sweep(0x44474d,metal,({air:y,z})=>{
   const Y=y+.021-.015*i
   return [[Y+.003,z-.047,.31],[Y+.001,z-.01,.88],[Y-.001,z-.008,1.35],[Y-.002,z-.033,.48]]
 })
 sweep(satin,metal,({air:y,z})=>[
   [y-.018,z-.05,.21],[y-.017,z-.007,.853],[y-.018,z+.003,1.21],[y-.022,z+.005,.86],[y-.025,z+.002,.43]
 ])
 sweep(0x855036,oak,({air:y,z,lift:l})=>[
   [y-.024,z,.36],[y-.031,z,.86],[y-.065+.44*l,z+.011,1.14],
   [y-.084+.47*l,z+.016,.92],[y-.088+.47*l,z+.016,.54]
 ])
 sweep(0x55bbcb,12,({air:y,z,lift:l})=>{
   const Y=y-.089+.47*l
   return [[Y+.003,z+.017,.87,0],[Y,z+.019,1.21,1],[Y-.004,z+.016,.55,0]]
 })
 sweep(coal,leather,({air:y,z,lift:l})=>{
   const Y=y-.092+.47*l
   return [[Y+.002,z+.012,.39],[Y-.006,z+.014,.64],[Y-.018,z+.023,.91],
     [Y-.05,z+.018,.85],[Y-.158,z-.017,.52],[Y-.227,z-.072,.19],[.38,-1.027,.47]]
 })
 // Twin-needle seam on the roll. Each line follows the actual convex
 // leather surface, over the full width of the crown.
 for(let i=0;i<2;i++){
   pipe(line.map(({x,top,z})=>[x,top-.00025-.00043*i,z-.073+.0065*i]),.00103,i?0x85796e:twine,thread,4)
 }
 pipe(line.map(({x,air,z})=>[x,air+.032,z-.004]),.00218,0x7d8486,metal,5)
 for(const [x,w] of [[-.686,.044],[-.096,.028],[.347,.048],[.661,.046]]){
   const u=x/.803
   relative(x,.778+.016*u*u,-.712+.073*u*u,0,-.182*u,0,()=>{
     panel(0,0,-.008,w+.007,.023,.029,.007,ebony,suede,2)
     panel(0,.001,.006,w,.013,.012,.005,satin,metal,2)
     for(let j=-2;j<=2;j++)pipe([[j*.003,-.002,.0123],[j*.003,.004,.0123]],.00064,0x635541,metal,3)
   })
 }
 for(let x of [-.711,-.605,-.131,.28,.519,.711]){
   const u=x/.803
   pipe([[x,.756+.016*u*u,-.734+.073*u*u],[x,.801+.016*u*u,-.734+.073*u*u]],.0037,ink,suede,5)
 }
 // The instrument seal sits behind the lens. These bezels leave the
 // screen planes and the sightline above the moving hands unchanged.
 relative(eyeX,.901,-.676,-.191,0,0,()=>{
   panel(0,-.006,-.033,.524,.157,.065,.031,ink,suede,4)
   panel(0,-.002,-.002,.507,.149,.024,.028,0x444a4e,leather,4)
   panel(0,0,.009,.499,.139,.016,.025,0xbdb39e,metal,4)
   panel(0,0,.017,.492,.133,.012,.023,ebony,glass,4)
 })
 relative(.097,.785,-.627,-.187,-.231,0,()=>{
   panel(0,-.003,-.047,.344,.219,.062,.026,ink,suede,4)
   panel(0,0,-.022,.337,.202,.041,.023,coal,leather,4)
   panel(0,0,.001,.331,.195,.012,.022,satin,metal,4)
   panel(0,0,.006,.326,.19,.011,.021,ebony,glass,4)
 })
 loft(2,[[-.778,eyeX,.715,.093,.085],[-.59,eyeX,.732,.083,.068],[-.49,eyeX,.755,.058,.053]],ink,leather,12)
 for(const s of [-1,1]){
   const y=.762+s*.012
   pipe([[eyeX,y,-.544],[eyeX+s*.089,y+.022,-.561],[eyeX+s*.173,y+.046,-.559]],.009,ink,leather,7)
   panel(eyeX+s*.174,y+.046,-.554,.051,.021,.023,.007,ash)
 }
}
function steering(b){
 const {relative,loft,panel,pipe,vertex,belt}=b
 // Use a round contact surface throughout the handoff. Two tightly
 // spaced pairs of rings frame a solid centre mark and its piped edges.
 const count=96,sides=12,stitch=[],edge=[]
 let prev=0
 for(let i=0;i<count;i++){
   const at=i<=count/2?i:i-count,n=abs(at)
   const a=Math.sign(at)*(n===0?0:n===1?.034:n===2?.039:n===3?.052:
      .057+(n-4)*(PI-.057)/(count/2-4))
   const x=R*sin(a),t=cos(a),y=R*t
   const color=n<2?0xe19647:n===2?0xd2a670:n===3?ink:abs(t)<.56?0x15171c:0x262a30
   const perforated=abs(t)<.56?1:0
   for(let j=0;j<sides;j++){
     const p=TAU*j/sides
     vertex(x+tube*sin(a)*cos(p),y+tube*t*cos(p),tube*sin(p),color,14,1,perforated)
   }
   edge.push([x-tube*.817*sin(a),y-tube*.817*t,.01098])
   stitch.push([x-tube*.68*sin(a),y-tube*.68*t,.01378])
   if(i)belt(prev,i*sides,sides)
   prev=i*sides
 }
 belt(prev,0,sides)
 pipe(edge,.00111,ink,leather,4,true)
 pipe(stitch,.00072,twine,thread,3,true)
 // One inlaid bridge below the central horn and a narrow lower slot.
 panel(0,-.095,-.011,.033,.111,.022,.011,steel,metal)
 panel(0,-.094,0,.028,.106,.009,.009,ink,glass)
 panel(0,-.095,.004,.009,.06,.004,.004,coal,leather)
 for(const s of [-1,1]){
   relative(s*.11,.019,-.049,0,-s*.173,-s*.21,()=>{
     panel(0,0,0,.024,.113,.011,.012,steel,metal)
     panel(0,0,.006,.015,.084,.005,.006,ash)
   })
   // Both spokes taper below the fingertips at the rim.
   relative(s*.104,-.01,-.002,0,-s*.032,-s*.127,()=>{
     panel(0,0,0,.116,.05,.027,.016,steel,metal,3)
     panel(0,.002,.012,.112,.042,.012,.013,ink,glass,3)
     panel(-s*.003,.002,.018,.043,.035,.008,.011,coal,leather)
     panel(-s*.003,.002,.023,.024,.011,.008,.005,satin,metal)
     for(let i=-5;i<=5;i++)pipe([[-s*.003+i*.00185,-.002,.027],[-s*.003+i*.00185,.006,.027]],.00042,ash,leather,3)
     for(const t of [-1,1]){
       const y=.002+t*.0118
       pipe([[-s*.003-.003,y-t*.0015,.0228],[-s*.003,y+t*.001,.0228],[-s*.003+.003,y-t*.0015,.0228]],.00059,pearl,light,3)
     }
   })
 }
 loft(2,[[-.058,0,0,.051,.05],[-.023,0,-.004,.074,.061],[.021,0,-.004,.07,.059],[.032,0,-.005,.059,.05]],ink,leather,28,.78)
 loft(2,[[.027,0,-.003,.057,.049],[.036,0,-.003,.053,.046],[.039,0,-.003,.046,.039]],basalt,leather,28,.84)
 for(let i=-1;i<=1;i++)relative(i*.008,.002,.041,0,0,-.424,()=>{
   panel(0,0,0,.0043,.020-abs(i)*.004,.003,.001,satin,metal,1)
 })
}

function throne(b,x){
 const {relative,loft,panel,pipe}=b
 // The dark composite shell wraps around a separate perforated pad. The
 // outboard wings stay clear of both the centre tunnel and the door pull.
 const facing=x<0?1:-1
 for(const s of [-1,1]){
   panel(x+s*.145,.303,.023,.042,.052,.405,.009,ink,metal,2)
   panel(x+s*.145,.341,.063,.031,.068,.219,.008,ash,metal,2)
 }
 loft(2,[
   [-.232,x,.412,.168,.031,.51],[-.193,x,.404,.221,.062,.69],
   [.116,x,.404,.232,.066],[.227,x,.433,.207,.064]
 ],ink,suede,16,.56)
 loft(2,[
   [-.238,x,.454,.128,.018,.63],[-.231,x,.456,.159,.040,.88],
   [-.167,x,.465,.161,.044],[-.015,x,.449,.153,.039],[.117,x,.435,.147,.037,.78],
   [.183,x,.433,.146,.03,.52]
 ],hide,holes,20,.53)
 const channels=[[-.216,.499],[-.165,.509],[-.068,.496],[.025,.483],[.108,.472]]
 for(const s of [-1,1]){
   const z=s*.182
   loft(2,[
     [-.235,x+z*.97,.451,.026,.024,.61],[-.208,x+z,.474,.047,.048],
     [-.085,x+z*1.06,.471,.058,.064],[.068,x+z*1.07,.457,.062,.067],
     [.187,x+z,.468,.06,.068,.66]
   ],palm,leather,12,.69)
   pipe([[-.213,.514],[-.086,.535],[.064,.524],[.16,.539]].map(([u,h])=>[x+s*.183,h,u]),.00166,twine,thread)
   pipe(channels.map(([u,h])=>[x+s*.115,h,u]),.00135,0x70452e,leather,4)
 }
 loft(1,[
   [.434,x,.177,.19,.081],[.583,x,.188,.236,.098],[.798,x,.245,.241,.084],
   [.915,x,.264,.246,.077],[.993,x,.286,.195,.064],[1.025,x,.287,.149,.052]
 ],basalt,suede,20,.55)
 const center=[
   [.49,x,.114,.151,.041,.54],[.59,x,.129,.159,.048,.72],[.66,x,.147,.156,.049,.91],
   [.778,x,.176,.164,.039],[.885,x,.187,.155,.04],[.965,x,.205,.143,.036],
   [1.018,x,.241,.133,.033,.77],[1.029,x,.251,.116,.022,.58]
 ]
 loft(1,center,hide,holes,16,.48)
 for(const s of [-1,1]){
   const cols=[
    [.469,x+s*.169,.141,.053,.076,.51],[.554,x+s*.185,.14,.065,.085,.78],
    [.716,x+s*.19,.152,.069,.089],[.796,x+s*.19,.181,.06,.077],[.897,x+s*.187,.196,.071,.066],
    [.942,x+s*.179,.201,.064,.055],[.994,x+s*.153,.227,.054,.05],
    [1.024,x+s*.123,.243,.04,.046,.83],[1.036,x+s*.104,.25,.018,.028,.64]
   ]
   loft(1,cols,palm,leather,16,.78)
   const seam=cols.map(([y,u,v,w,h])=>[u,y,v-h])
   pipe(seam,.00272,0x663720,leather,5)
   pipe(seam.map(([u,y,v])=>[u+s*.0062,y,v-.0003]),.00111,twine,thread,4)
   for(let j=0;j<2;j++)pipe(center.map(([y,u,v,w,h])=>[u+s*(w*(j?.75:.4)),y,v-h+.004*j]),.00153,0x733e26,leather,4)
   pipe([[x+s*.065,.993,.258],[x+s*.065,1.111,.28]],.008,steel,metal,7)
 }
 // Separate head restraint, piping and subtle three-stroke inlay.
 loft(1,[
   [1.046,x,.27,.089,.037,.72],[1.065,x,.258,.115,.061,.86],
   [1.139,x,.261,.123,.073],[1.217,x,.288,.115,.065],[1.24,x,.301,.092,.044]
 ],palm,leather,20,.59)
 pipe([[x-.11,1.078,.22],[x-.06,1.069,.203],[x,1.068,.199],[x+.06,1.069,.203],[x+.11,1.078,.22]],.00155,twine,thread)
 for(let j=-1;j<=1;j++)pipe([[x+j*.009-.004,1.129,.188],[x+j*.009+.004,1.148,.188]],.00182,honey,leather)
 relative(x+.227*facing,.451,.048,-.205,.091*facing,.115*facing,()=>{
   panel(0,0,0,.037,.102,.042,.011,ink,suede)
   panel(0,.051,.001,.029,.012,.025,.003,0x8f271b,suede,2)
 })
}
function rearSeat(b){
 const {loft,panel,pipe}=b
 panel(0,.667,1.229,1.142,.496,.173,.032,coal,suede)
 panel(0,.897,1.434,1.517,.046,.57,.016,basalt,suede)
 for(const s of [-1,1]){
   const x=s*.366
   loft(2,[[.598,x,.428,.21,.022],[.627,x,.439,.244,.062],[.852,x,.42,.248,.071],[.977,x,.431,.204,.066]],palm,leather,12,.43)
   loft(1,[[.411,x,.939,.188,.064],[.618,x,1.008,.231,.068],[.854,x,1.091,.218,.075],[.938,x,1.134,.183,.061]],palm,leather,14,.48)
   loft(1,[[.451,x,.896,.146,.044,.66],[.666,x,.986,.148,.055],[.911,x,1.104,.132,.059]],hide,holes,12,.47)
   for(const d of [-1,1])pipe([[x+d*.123,.44,.866],[x+d*.124,.635,.93],[x+d*.115,.915,1.067]],.0023,twine,thread)
   panel(x,.998,1.122,.227,.149,.119,.041,palm,leather)
   panel(s*.392,.925,1.418,.259,.013,.158,.005,ink,holes,2)
 }
 panel(0,.697,1.056,.301,.428,.13,.055,coal)
 panel(0,.453,.801,.261,.093,.349,.029,ink)
}

// The exterior supplies the exact upper belt and rail cross sections.
// Isolated previews can also be built before the body module is loaded.
function outline(z,t){
 if(window.CityGrandTourer?.shell)return window.CityGrandTourer.shell(z,t)
 const u=clip(max((-.363-z)/.817,(z-.67)/1.06)),belt=.914+.046*z+.012*z*z
 return {x:mix(.852-.015*z*z,.667+.144*u,t),y:mix(belt,mix(1.366,belt,u),t)}
}
function door(b,s){
 const {relative,loft,panel,pipe,moving}=b
 // Rolled card and glass weatherstrip are split at the real B pillar.
 // The front card tapers against the fixed dash end and stays inside
 // the moving skin. Leave clearance for the leading edge on opening.
 function surround(stations){
   const skirting=[],rim=[],rail=[],seal=[],seam=[]
   for(const [z,taper=0,lip=0] of stations){
     const h=outline(z,0).y-.004,u=.818-.018*z*z
     const end=.017*taper,d=.008*lip
     skirting.push([z,.786*s,(h+.185+d)*.5,.032-end,(h-.345-d)*.5,.64])
     rim.push([z,(u-.031+end)*s,h-.058,.054-end,.057,.97-.31*lip])
     seal.push([s*(u+.021),h+.002,z])
     seam.push([s*(u-.079+2*end),h-.036,z])
     rail.push([s*(u-.074+2*end),h-.098,z])
   }
   loft(2,skirting,0x313741,suede,12,.29)
   loft(2,rim,basalt,leather,16,.48)
   pipe(seal,.009,ink,leather,5)
   pipe(seam,.00113,twine,thread,4)
   pipe(rail,.00355,satin,metal,5)
 }
 // Front and rear door panels, smoked ash, a sculpted grab, capacitive
 // rockers and a lever which turns independently in its recess.
 function insert(front){
   const length=front?1.006:.544,z=front?-.1935:.684,y=.712+.047*z
   relative((front?.771:.763)*s,y,z,0,-s*PI*.5,-s*.046,()=>{
     panel(0,-.046,.011,length,.232,.043,.043,palm,leather,front?4:2)
     panel(0,.059,.032,length-.043,.068,.024,.024,0x694832,oak,2)
     if(!front)panel(0,.023,.045,length-.083,.003,.0038,.0014,aqua,light,1)
     relative(-s*(front?.2725:.107),.059,.051,0,0,-s*.039,()=>{
       panel(0,0,0,.204,.061,.015,.021,steel,metal,2)
       panel(0,0,.008,.193,.051,.014,.016,ink,suede,2)
       const lever=()=>pipe([[-s*.0735,.005,.014],[-s*.047,.001,.033],[s*.0077,-.0076,.03],
         [s*.067,-.007,.028],[s*.076,-.004,.024,.007]],.0105,satin,metal,front?8:6)
       moving(s*(front?2:4),lever)
     })
     panel(0,-.181,.015,length*.77,.114,.058,.041,ebony,suede,2)
     panel(0,-.125,.048,length*.84,.072,.092,.027,basalt,leather,front?3:2)
     pipe([[-length*.394,-.121,.0947],[0,-.121,.0947],[length*.394,-.121,.0947]],.00117,twine,thread,4)
     // A narrow brushed face on the rear pull catches the side light.
     // Keep its ends and rubber backing black at both armrest sockets.
     const grab=front?ash:(i,j)=>{
       if(!j||j===5)return ash
       const face=s<0?i:7-i
       return face===1?0xb9babb:face===2?0x879097:ash
     }
     pipe([[s*.041,-.099,.078],[s*.0116,-.078,.083,.0125],[-s*.05065,-.04125,.077],[-s*.113,-.0045,.071],[-s*.146,.003,.049],[-s*.156,.005,.021,.012]],.016,grab,metal,7)
     relative(-s*(length*.41-.09),-.086,.054,-PI*.5,0,0,()=>{
       panel(0,0,0,.126,.061,.009,.012,ink,glass,2)
       const count=s<0&&front?4:1
       for(let i=0;i<count;i++){
         const x=count===1?0:(i%2-.5)*.044,y=count===1?0:(i>>1?1:-1)*.013
         panel(x,y,.005,.034,.019,.011,.004,ash,leather,1)
         panel(x-.011,y,.011,.004,.017,.002,.001,steel,metal,1)
       }
     })
   })
 }
 moving(s,()=>{
   surround([[-.985,1,1],[-.931,.35],[-.759,.1],[-.568],[-.359],[-.15],[.059],[.242],[.29],[.317,1,1]])
   insert(true)
   relative(.754*s,.406,-.528,0,-s*PI*.5,0,()=>{
     loft(2,[[-.016,0,0,.122,.091],[.009,0,0,.114,.085]],steel,metal,24,1)
     // Domed, punched aluminium. Use the speaker's own plane for the
     // hole spacing, so the perforations rotate with the wider driver.
     const n=24
     let prev
     for(const [r,d,t] of [[1,.0095,.32],[.984,.012,.89],[.21,.014,1.04]]){
       const first=b.count
       for(let j=0;j<n;j++){
         const a=TAU*j/n,x=.111*r*cos(a),y=.082*r*sin(a)
         b.vertex(x,y,d,0x696b70,11+x,t*(1+.116*sin(2*a)),y)
       }
       if(prev!==undefined)b.belt(prev,first,n)
       prev=first
     }
     b.cap(prev,n,false)
   })
 })
 moving(s*3,()=>{
   surround([[.407,.58,1],[.442],[.593],[.789],[.968,.36,1],[1.004,1,1]])
   insert(false)
 })
}
function pillar(b,s){
 const {loft,pipe,panel,relative}=b
 const front=[],welt=[],top=[],back=[],upright=[],strap=[]
 for(let i=0;i<=16;i++){
   const t=i/16
   const z=mix(-1.156,-.347,t),p=outline(z,1)
   front.push([z,(p.x-.028)*s,p.y-.029,.024,.029,.74+.26*t])
   welt.push([(p.x-.046)*s,p.y-.044,z])
   const u=mix(-.363,.692,t),a=outline(u,1)
   if(!(i%2))top.push([u,(a.x-.021)*s,a.y-.041,.037,.039])
   const w=mix(.67,1.676,t),c=outline(w,1)
   back.push([w,(c.x-.039)*s,c.y-.056,.042,.052])
   const v=.38-.025*t,q=outline(v,t)
   // The central post follows a single shallow arc, unlike the roof rails.
   if(i%2)continue
   upright.push([q.y-.027,(q.x-.026)*s,v,.021,.051])
   strap.push([q.y-.057,(q.x-.049)*s,v+.009,.004,.023])
 }
 loft(2,front,0x36383e,suede,10,.75)
 pipe(welt,.0036,ink,suede,5)
 loft(2,top,basalt,suede,12,.58)
 loft(2,back,basalt,suede,12,.67)
 loft(1,upright,coal,suede,10,.5)
 loft(1,strap,ink,suede,8,.38)
 relative(s*.685,1.275,.361,0,-s*PI*.5,s*.33,()=>{
   panel(0,0,0,.086,.071,.025,.017,ash)
   panel(0,0,.017,.053,.012,.012,.005,ebony)
 })
 pipe([[s*.641,1.339,.108],[s*.605,1.319,.148],[s*.601,1.317,.26],[s*.64,1.332,.291]],.009,coal,suede,8)
}
function headliner(b){
 const {relative,panel,pipe,vertex,belt}=b
 let prev
 for(let j=0;j<=16;j++){
   const t=j/16,z=mix(-.363,.67,t),p=outline(z,1),crown=.017+.031*sin(t*PI)
   let base
   for(let i=0;i<=22;i++){
     const u=i/11-1
     const index=vertex(p.x*u,p.y-.029+(1-u*u)*crown,z,basalt,suede,.84-.25*u*u)
     if(!i)base=index
   }
   if(j)belt(prev,base,23,false)
   prev=base
 }
 const nose=[]
 for(let i=-10;i<=10;i++)nose.push([i*.064,1.341-.018*(i/10)**2,-.35])
 pipe(nose,.016,coal,suede,7)
 // Folded visors and recessed overhead console, both behind the sightline.
 for(const s of [-1,1]){
   relative(.338*s,1.352,-.231,1.312,0,0,()=>{
     panel(0,0,0,.418,.177,.026,.027,coal,suede,4)
     panel(0,-.002,.014,.199,.107,.009,.011,ash,suede,2)
     panel(0,.044,.018,.091,.008,.005,.003,ink,suede,1)
   })
 }
 relative(0,1.355,-.238,1.247,0,0,()=>{
   panel(0,0,0,.192,.216,.05,.024,coal)
   panel(0,0,.021,.174,.181,.017,.017,steel,metal)
   panel(0,0,.032,.166,.173,.013,.014,ink,glass)
   for(const s of [-1,1]){
     panel(.046*s,.03,.04,.048,.072,.008,.011,0x969084,holes,2)
     panel(.046*s,-.033,.04,.038,.019,.012,.006,ash)
   }
 })
 // A dark auto-dimming surface remains behind the optional live pane.
 pipe([[-.034,1.333,-.391],[-.04,1.298,-.468],[-.043,1.268,-.504]],.011,coal,suede,8)
 relative(...rearPose,()=>{
   panel(0,0,0,.245,.069,.027,.022,ebony,leather,4)
   panel(0,.001,.014,.234,.058,.006,.017,0x798792,mirror,5)
   panel(0,-.032,.016,.009,.0017,.002,.0007,aqua,light,1)
 })
}

function tunnel(b){
 const {loft,pipe,panel,relative}=b
 loft(2,[
   [-.756,0,.461,.146,.197],[-.564,0,.446,.135,.173],[-.326,0,.408,.11,.135],
   [-.03,0,.395,.11,.111],[.267,0,.411,.114,.153],[.44,0,.398,.105,.131]
 ],coal,leather,16,.44)
 // Two rows of tactile switches under the navigation display. The centre
 // warning key is raised above the recess and framed by two milled knobs.
 relative(.066,.627,-.576,-.36,-.202,0,()=>{
   panel(0,0,-.026,.311,.118,.085,.023,ink,leather)
   panel(0,.013,.017,.293,.07,.014,.017,steel,metal)
   panel(0,.013,.022,.287,.064,.011,.014,ebony,glass)
   for(const s of [-1,1]){
     const x=.111*s
     loft(2,[[.024,x,.012,.025,.025],[.042,x,.012,.024,.024]],satin,metal,24,1)
     loft(2,[[.042,x,.012,.02,.02],[.045,x,.012,.019,.019]],coal,glass,24,1)
     pipe([[x,.02,.0458],[x,.027,.0458]],.0011,pearl,light,5)
     panel(.054*s,.011,.032,.046,.025,.009,.004,ash,leather,2)
     for(let i=-1;i<=1;i++)pipe([[.054*s-.006,.01+i*.004,.037],[.054*s+.006,.01+i*.004,.037]],.00063,pearl,light,4)
   }
   panel(0,.012,.032,.043,.03,.011,.005,coal,leather,2)
   pipe([[0,.021,.038],[-.009,.006,.038],[.009,.006,.038]],.00135,0xe24d42,light,5,true)
 })
 // Floating tunnel surface. A machined rotating selector with knurl rolls.
 relative(0,.53,-.278,-1.326,0,0,()=>{
   panel(0,0,-.018,.235,.494,.054,.042,steel,metal,4)
   panel(0,0,.008,.226,.488,.021,.039,ink,glass,4)
   panel(0,.014,.018,.207,.447,.009,.03,0x432e21,oak,3)
   panel(0,.10,.024,.166,.178,.014,.039,coal,leather)
   loft(2,[[.028,0,.112,.068,.068],[.034,0,.112,.065,.065]],ebony,glass,36,1)
   loft(2,[[.033,0,.112,.051,.051],[.045,0,.112,.056,.056],[.067,0,.112,.054,.054]],satin,metal,36,1)
   for(let i=0;i<42;i++){
     const a=TAU*i/42,c=cos(a),s=sin(a)
     pipe([[.056*c,.112+.056*s,.046],[.054*c,.112+.054*s,.066]],.00086,steel,metal,3)
   }
   loft(2,[[.067,0,.112,.046,.046],[.071,0,.112,.044,.044]],ink,glass,32,1)
   pipe([[0,.152,.0715],[0,.142,.0715]],.0013,pearl,light,4)
   for(let i=-2;i<=2;i++){
     const t=i*.46
     pipe([[.056*sin(t),.112+.056*cos(t),.038],[.062*sin(t),.112+.062*cos(t),.038]],.00091,steel,metal,4)
   }
   for(const s of [-1,1]){
     panel(.046*s,-.053,.028,.069,.043,.011,.011,ink)
     panel(.046*s,-.054,.035,.017,.004,.005,.002,steel,metal,1)
   }
   // Recessed cup wells, flask catches and a stitched palm rest.
   for(const s of [-1,1]){
     const x=.05*s
     loft(2,[[.021,x,-.138,.047,.047],[.027,x,-.138,.046,.046]],steel,metal,22,1)
     loft(2,[[.026,x,-.138,.043,.043],[.028,x,-.138,.042,.042]],ebony,suede,22,1)
     for(let i=0;i<3;i++){
       const a=i*TAU/3
       panel(x+.039*cos(a),-.138+.039*sin(a),.028,.009,.009,.006,.004,coal,suede,1)
     }
   }
 })
 loft(2,[
   [-.06,0,.523,.088,.015,.79],[-.046,0,.537,.114,.038],
   [.102,0,.545,.119,.056],[.305,0,.553,.116,.052],[.376,0,.526,.104,.029,.72]
 ],palm,leather,20,.6)
 for(const s of [-1,1]){
   pipe([[s*.086,.57,-.036],[s*.099,.586,.1],[s*.097,.591,.3],[s*.089,.544,.369]],.00133,twine,thread,4)
   pipe([[s*.12,.591,-.505],[s*.117,.543,-.268],[s*.114,.479,-.041]],.0024,satin,metal)
 }
 // Pedals and footrest sit behind a broad, insulated toe board.
 panel(0,.414,-.863,1.403,.377,.064,.036,ink,suede)
 for(const [u,w,h]of [[-.177,.091,.142],[-.024,.108,.074],[.119,.056,.139]]){
   // The brake and throttle hang from the insulated bulkhead. A broad
   // wedge behind the fixed footrest takes the driver's left heel.
   if(u>-.15)loft(1,[
     [.362,eyeX+u,-.767,.012,.016,.58],[.409,eyeX+u,-.78,.011,.018,.94],
     [.482,eyeX+u,-.816,.011,.015,.76],[.526,eyeX+u,-.847,.014,.017,.38]
   ],0x3b4047,metal,8,.39)
   relative(eyeX+u,.372,-.741,-.384,0,0,()=>{
     if(u<-.15)panel(0,0,-.072,w*.89,h*.89,.122,.013,0x202731,suede,1)
     panel(0,0,0,w,h,.027,.011,steel,metal,2)
     for(let j=-2;j<=2;j++)panel(0,j*h*.159,.014,w*.844,.006,.004,.0024,ebony,suede,1)
   })
 }
}

function* upholstery(b){
 b.panel(0,.253,.006,1.321,.056,2.026,.023,coal,suede)
 for(const s of [-1,1]){throne(b,s*.365);yield}
 rearSeat(b);yield
 for(const s of [-1,1]){
   door(b,s);yield
   pillar(b,s);yield
 }
 headliner(b);yield
 tunnel(b);yield
}

// Visible in chase and exterior views. Eye level and wrist positions use
// the same reference points as the actual driver's camera and handwheel.
function occupant(b,group){
 const {loft,pipe,relative}=b
 const skin=0xab7453,shadow=0x774430,hair=0x271e1a
 const x=eyeX
 loft(1,[[.908,x,.068,.057,.048,.6],[.986,x,.064,.056,.047],[1.067,x,.076,.065,.061]],skin,leather,10,.91)
 loft(1,[
  [1.003,x,.009,.021,.035,.48],[1.014,x,.016,.039,.056,.66],
  [1.031,x,.034,.056,.08,.83],[1.05,x,.043,.063,.092,.9],
  [1.069,x,.053,.069,.094,.91],[1.09,x,.058,.075,.097],
  [1.104,x,.06,.077,.101],[1.121,x,.064,.077,.098,.77],
  [1.143,x,.062,.078,.105],[1.171,x,.066,.079,.103],
  [1.197,x,.075,.081,.099],[1.225,x,.084,.062,.076]
 ],skin,leather,22,.942)
 loft(1,[[1.077,x,-.036,.014,.008,.57],[1.083,x,-.043,.018,.014,.75],
    [1.09,x,-.046,.013,.018],[1.101,x,-.042,.011,.014],[1.129,x,-.033,.01,.008]],skin,leather,12,.87)
 loft(1,[
   [1.047,x,.132,.038,.026,.64],[1.079,x,.124,.062,.044,.87],
   [1.107,x,.111,.072,.057],[1.142,x,.097,.084,.071],
   [1.159,x,.087,.085,.09,.78],[1.176,x-.003,.065,.086,.113,.95],
   [1.196,x-.005,.061,.087,.115],[1.218,x-.008,.062,.081,.109],
   [1.237,x-.012,.069,.061,.085],[1.247,x-.014,.068,.036,.054],[1.25,x-.018,.064,.019,.028]
 ],hair,suede,23,.934)
 // Sweep the fringe back over the temples. The brow is visible just
 // beneath the lower edge in a sunlit three-quarter view.
 for(let i=-4;i<=4;i++){
   const u=i*.016,v=abs(u),z=.032*(i*i/16)
   pipe([[x+u,1.166+v*.18,-.037+z,.0033,.79],[x+u-.009,1.182+u*.094,-.045+z,.012,.93],
     [x+u-.014,1.211+u*.104,-.033+z,.014],[x+u*.81-.021,1.231+u*.092,.014+z,.0063]],.009,i%3===1?0x322620:hair,suede,7)
 }
 for(const s of [-1,1]){
   loft(1,[[1.079,x+s*.073,.057,.008,.009,.7],[1.098,x+s*.078,.055,.012,.016,.92],
    [1.12,x+s*.079,.06,.012,.018],[1.134,x+s*.076,.062,.008,.011]],skin,leather,9,.91)
   loft(0,[[x+s*.088,.058,1.102,.011,.016],[x+s*.091,.058,1.105,.007,.012]],shadow,leather,9,.87)
   pipe([[x+s*.075,1.107,.034,.0032],[x+s*.076,1.141,.029,.011],
     [x+s*.069,1.171,.011,.014],[x+s*.063,1.196,.009,.012]],.009,hair,suede,7)
   pipe([[x+s*.016,1.142,-.042],[x+s*.037,1.145,-.035],[x+s*.061,1.138,-.021]],.0046,hair,suede)
   pipe([[x+s*.015,1.122,-.034],[x+s*.036,1.121,-.027],[x+s*.054,1.123,-.016]],.0027,0x402820,suede)
   // Smoked lenses on a thin bridge. Side temples reach the ears.
   relative(x+s*.04,1.119,-.045,.017,-s*.341,0,()=>{
     loft(2,[[-.004,0,0,.033,.0211],[.002,0,.0004,.034,.0218]],ink,leather,16,.69)
     loft(2,[[-.006,0,0,.029,.017],[-.0046,0,0,.031,.019]],0x202829,glass,16,.72)
     pipe([[s*.028,.009,-.005],[s*.034,.009,-.004],[s*.036,.009,.002]],.0016,satin,metal)
   })
   pipe([[x+s*.071,1.128,-.035],[x+s*.084,1.127,.016],[x+s*.084,1.12,.058],[x+s*.082,1.112,.077]],.003,ink,leather)

 }
 pipe([[x-.014,1.122,-.056],[x,1.126,-.055],[x+.014,1.122,-.056]],.002,satin,metal)
 pipe([[x-.027,1.054,-.041],[x-.009,1.053,-.05],[x,1.054,-.051],[x+.012,1.052,-.049],[x+.027,1.055,-.04]],.0025,shadow,suede)
 const mesh=b.mesh('GT • driver')
 group.add(mesh)
 return mesh
}

// A single progressive steer-by-wire rack. Measure every grip in the
// steering plane, independently of the chassis heading or road camber.
const R=.159,tube=.01845
const radians=PI/180
// Grip-plane centre of the thumb's interphalangeal joint. The existing
// pad morph turns .704 rad on release, so its carrier removes that turn
// before flexing the distal phalanx toward the fingers.
const thumbIP=[-.0315,.0378,.0163],padTurn=.704,thumbYaw=padTurn+.435,thumbFlex=.732
const step=(a,b,x)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
function steeringRack(a){
 const t=clip(a/.58,-1,1)
 return t*(2.962-.297*t*t)
}
// Travel at nearly constant speed during the open part of a regrip.
// Both ends accelerate from rest without a discontinuity on reversal.
function feed(u,a=.23){
 const b=1-a
 return u<a?.5*u*u/(a*b):u>b?1-.5*(1-u)*(1-u)/(a*b):(u-.5*a)/b
}
function armRig(T,uniforms){
 const matrix=()=>new T.Matrix4()
 const vec=()=>new T.Vector3()
 const links=uniforms.bones.value,open=uniforms.release.value,axes=uniforms.gripAxis.value
 const center=vec().set(eyeX,wheelY,wheelZ)
 const tilt=matrix().makeRotationX(wheelTilt).setPosition(center)
 function limb(side){
   const base=side<0?0:4
   return {side,base,home:radians*(side<0?18.9:17.74),beta:0,release:0,
     shoulder:vec().set(eyeX+side*.179,.866,.044),
     elbow:vec(),wrist:vec(),hand:matrix(),fore:matrix(),upper:matrix(),
     rest:[matrix(),matrix(),matrix()]}
 }
 const arms=[limb(-1),limb(1)]
 let lateral=0,longitudinal=0,vertical=0,impulse=0
 const x=vec(),y=vec(),z=vec(),reach=vec(),out=vec(),palm=vec(),curl=matrix()
 function segment(a,b,hand,m,blend){
   z.subVectors(b,a).normalize()
   x.setFromMatrixColumn(hand,0).multiplyScalar(blend)
   x.x+=1-blend
   y.crossVectors(z,x).normalize()
   x.crossVectors(y,z)
   m.makeBasis(x,y,z).setPosition(a)
 }
 // Press from the inboard grip. Clear the welt with the fingers first,
 // lift the knuckles back through the wheel plane, then travel inboard.
 let serial=0,began=-1,abort=-1,depart=0,carry=0
 let reachPad=0,relax=0,shift=0,drop=0,pull=0,press=0
 function horn(angle,state,t){
   const event=state.hornSerial||0
   const driver=state.cockpit&&!state.parked&&!state.boarding&&!state.tour&&state.active!==false
   const fresh=event&&event!==serial
   serial=event
   if(began<0)state.hornStroke=0
   if(fresh&&began<0&&driver&&abs(angle)<.118&&impulse===0){
     const stamp=state.hornAt??t
     if(stamp>=0&&t-stamp>=0&&t-stamp<.104){
       began=stamp
       state.hornStroke=event
       abort=-1
     }
   }
   if(carry&&(angle>=-16*radians||angle<=-141*radians))carry=0
   if(began<0)return
   const age=t-began
   let u=clip(min(age/.22,(.508-age)/.22))
   if(age<0||u<1e-8||!driver)u=0
   if(abort<0&&(abs(angle)>.128||abs(impulse)>.05)){
     abort=t;depart=min(u,reachPad)
     state.hornStroke=0
   }
   if(abort>=0){
     const stop=(angle<0?30:42)*radians
     u=min(u,reachPad,max(0,depart-(t-abort)/.163),clip((stop-abs(angle))/(stop-.128)))
     // Do not let the loaded hand start an ordinary hand-over until
     // the other palm is back. Rejoin the usual sequence before lock.
     if(angle< -16*radians)carry=max(carry,clip((-angle/radians-16)/14))
   }
   reachPad=u
   if(!u){
     if(age!==0||!driver){began=-1;state.hornStroke=0}
     return
   }
   const clear=step(.12,.30,u),across=feed(clip((u-.398)/.505)),down=step(.767,1,u)
   relax=step(0,.173,u)*(1-.89*step(.55,.851,u))
   shift=mix(.0047*relax+.028*clear,.027-R,across)
   drop=-.01*across+.012*sin(PI*across)
   // Level the middle and ring knuckles across the leather, clear
   // of the raised metal badge.
   press=.04505*down
   pull=mix(.0049*relax+.006*clear+.09*step(.219,.601,u),.074898,down)
 }
 function solve(q,angle,t,pressure){
   const {side,base,home,wrist,elbow,shoulder,hand,fore,upper}=q
   // Inside hand pulls while the outside hand slides down to meet it.
   // At the bottom of the wheel the other hand takes the load and
   // pushes up. Only the unloaded hand can move relative to the rim.
   const a=abs(angle)/radians,push=side*angle>0
   // Place the thumb and the index on the same side of the bottom
   // spoke. The other hand only opens after that grip is closed again.
   let from=push?16:67,to=push?66:141,ramp=.23
   if(carry&&angle<0){
     // Quicken the first pickup instead of sending the second wrist
     // down past the lower spoke onto the driver’s knee.
     from+=(push?14:2)*carry
     if(push){to+=2*carry;ramp-=.14*carry}
   }
   const u=clip((a-from)/(to-from))
   const tapping=side>0&&reachPad>0
   const slip=feed(clip((u-.074)/.852),ramp)
   const slide=step(0,.191,u)*(1-step(.815,1,u))
   const loose=tapping?max(slide,relax):slide
   const delta=(push?-138.5:106)*radians*slip
   const beta=q.beta=home+side*angle+delta
   open[base?'y':'x']=q.release=loose
   axes[base?'z':'x']=side*cos(home+delta)
   axes[base?'w':'y']=sin(home+delta)
   // The wrist lifts away as the fingertips unfurl. Keep the active
   // grip on the same material point of the rim through the handoff.
   const c=cos(beta),s=sin(beta),lift=.0047*loose
   if(tapping){
     const fade=1-step(.107,.242,reachPad)
     axes.z*=fade;axes.w*=fade
     const x=shift+.0047*(loose-relax),z=pull+.0049*(loose-relax)
     hand.makeRotationZ(beta).multiply(curl.makeRotationX(press))
       .setPosition(c*x-s*drop,s*x+c*drop,z).premultiply(tilt)
   }else hand.makeRotationZ(side*beta).setPosition(side*c*lift,s*lift,.0049*loose).premultiply(tilt)
   const upperLength=.282,lowerLength=.267
   // The shoulder and elbow absorb an impact. The wheel and loaded
   // fingertips remain one rigid contact in the column's frame.
   shoulder.set(eyeX+side*.179+.012*lateral,.866+.005*vertical,.044-.022*longitudinal)
   // Brace the reaching shoulder against the seat during a rearward
   // jolt. On a delayed left pickup keep the elbow inside the door.
   if(tapping&&longitudinal<0)shoulder.z+=.022*longitudinal*step(0,.25,reachPad)
   const high=step(-.64,.31,s),low=1-step(-.77,-.12,s)
   let pole=side*(.39+.18*loose+.16*(1-s)+.087*low+.035*sin(1.13*t+side)-.058*pressure)+.116*lateral
   if(carry&&side<0)pole+=.255*carry*step(16,42,a)*(1-step(68,103,a))
   const down=-.99+.047*sin(1.66*t)+.041*vertical
   palm.set(side*(R+.017),-.002,.034).applyMatrix4(hand)
   // Let the palm flare above the wrist. Lower the wrist on the upper
   // arc and bring it round the rim as the hand moves towards the lap.
   const reachOut=.029+.003*high+.009*low-.003*loose
   wrist.set(side*(R+reachOut),-.019-.013*high+.003*low,.091).applyMatrix4(hand)
   for(let pass=0;pass<2;pass++){
     reach.subVectors(wrist,shoulder)
     const d=reach.length()
     reach.multiplyScalar(1/d)
     const along=(d*d+upperLength*upperLength-lowerLength*lowerLength)/(2*d)
     const lateral=Math.sqrt(max(0,upperLength*upperLength-along*along))
     // Pole vector in the car frame. Elbow flex, lateral clearance and
     // small weight transfers stay independent of the hand's contact.
     out.set(pole,down,.194-.07*longitudinal)
     out.addScaledVector(reach,-out.dot(reach)).normalize()
     elbow.copy(shoulder).addScaledVector(reach,along).addScaledVector(out,lateral)
     if(!pass){
       // Let the carpus follow the bend of the arm. The fixed point is
       // the pad on the rim, so a second elbow solve keeps both lengths.
       out.subVectors(elbow,palm).normalize().multiplyScalar(.056).add(palm)
       wrist.lerp(out,.396)
     }
   }
   segment(wrist,elbow,hand,fore,.764)
   segment(elbow,shoulder,fore,upper,.388)
   links[base].multiplyMatrices(hand,q.rest[0])
   links[base+1].multiplyMatrices(fore,q.rest[1])
   links[base+2].multiplyMatrices(upper,q.rest[2])
   // Use the fourth slot of each arm as a joint for the tip and nail.
   // Clear the piping first, then fold over the switch while sliding.
   const ip=links[base+3]
   if(loose){
     const x=R+thumbIP[0],y=thumbIP[1],z=thumbIP[2]
     ip.makeRotationY(-side*thumbYaw*loose).premultiply(curl.makeRotationX(-thumbFlex*loose))
     reach.set(side*x,y,z).applyMatrix4(ip)
     out.set(side*(x+loose*(.0008-.0124*(1-loose))),y-.0108*loose,z+.02126*loose)
     ip.setPosition(out.sub(reach)).premultiply(hand).multiply(q.rest[0])
   }else ip.copy(links[base])
 }
 for(const q of arms){
   solve(q,0,0,0)
   q.rest[0].copy(q.hand).invert()
   q.rest[1].copy(q.fore).invert()
   q.rest[2].copy(q.upper).invert()
   solve(q,0,0,0)
 }
 function update(angle,state){
   const p=clip((state.accel||0)*.12,-1,1),t=state.time||0
   const hit=state.impact
   lateral=longitudinal=vertical=impulse=0
   if(hit&&hit.age>=0&&hit.age<.56&&hit.normalSpeed>2.8){
     // A single damped response from the physical contact time. Start
     // at rest and settle through a small rebound, even on slow frames.
     const age=hit.age,power=step(2.8,12.4,hit.normalSpeed)
     impulse=power*1.61*sin(age*25)*Math.exp(-8.6*age)*(1-step(.37,.56,age))
     lateral=clip(hit.side||0,-1,1)*impulse
     longitudinal=clip(hit.along||0,-1,1)*impulse
     vertical=-impulse*(.47+.53*clip(state.bump||0))
   }
   if(began>=0||carry||(state.hornSerial||0)!==serial)horn(angle,state,t)
   solve(arms[0],angle,t,p);solve(arms[1],angle,t,p)
 }
 function park(state){
   serial=state.hornSerial||0
   began=-1;carry=reachPad=0
   state.hornStroke=0
 }
 return {arms,update,park,impulse:()=>impulse}
}

// A folded cuff and a single gathered sleeve per arm. The shoulder
// stays on the torso. The crease and button travel with the forearm.
function sleeves(b,q,tag){
 const {side:s,fore,upper,base}=q
 const {relative,loft,pipe,panel}=b
 const shirt=0x31455a,cuff=0x1d2d42,threadGrey=0x586f82
 const first=b.count
 b.frame(upper,()=>{
   loft(2,[[-.032,0,-.008,.033,.035,.58],[-.017,0,-.008,.048,.049,.86],
      [.023,0,-.007,.057,.053,.89],[.084,0,0,.051,.059],
      [.158,0,.004,.058,.064],[.221,-s*.003,0,.063,.078],
      [.282,-s*.016,0,.064,.071],[.321,-s*.028,0,.049,.051,.91],
      [.342,-s*.043,0,.023,.036,.83]],shirt,suede,10,.9)
 })
 for(let i=first;i<b.count;i++)tag(i,base+2,0)
 const next=b.count
 b.frame(fore,()=>{
   // Gathered cotton with interrupted ridges. Rotate the compression
   // around the sleeve rather than using concentric bands.
   let last
   for(const [z,w,h,d,f,shade] of [
     [.019,.034,.033,.0,.1,.59],[.034,.037,.036,.001,.13,.69],
     [.044,.038,.036,.002,.47,.76],[.052,.043,.04,.003,.31,1.04],
     [.064,.043,.039,.002,.51,.91],[.072,.041,.039,.003,.53,.71],
     [.084,.046,.041,.004,.48,1.09],[.095,.046,.043,.003,.41,.89],
     [.114,.045,.042,.003,.38,.97],[.151,.049,.046,.003,.43,.9],
     [.202,.054,.048,.004,.6,.94],[.239,.055,.05,.004,.74,.96],
     [.269,.051,.049,.003,.41,.83],[.289,.042,.043,.002,.16,.69],
     [.3,.024,.02,.0,.1,.61]
   ]){
     const ring=b.count
     for(let i=0;i<14;i++){
       const a=TAU*i/14,r=cos(a),t=sin(a)
       const fold=sin(74*z+2.37*r-2.13*s*t)+.52*sin(147*z+3.19*t)
       const seam=1.-step(.021,.111,abs(t+.142*z))
       const shape=1.+.089*f*fold-.029*seam
       b.vertex(w*r*shape,d+h*t*shape,z+f*(.0093*t+.016*s*r+.0071*fold),
         shirt,13,shade*(1.+.177*f*fold-.151*seam),z)
     }
     if(last!==undefined)b.belt(last,ring,14)
     last=ring
   }
   relative(0,0,.018,0,0,s*.14,()=>{
     loft(2,[[-.015,0,0,.03,.032,.52],[-.012,0,0,.035,.036,1.17],
       [.022,0,0,.036,.038],[.026,0,0,.035,.036,.66]],cuff,13,16,.908)
     relative(-s*.0135,.0333,.004,-PI/2,0,s*.29,()=>{
       panel(0,0,0,.024,.039,.005,.004,cuff,suede,2)
       loft(2,[[.002,0,0,.006,.006,.47],[.004,0,0,.006,.006,1.17],[.005,0,0,.0049,.0049]],ink,glass,9,1)
       for(const sign of [-1,1])pipe([[-.0015,sign*.001,.0051],[.0015,sign*.001,.0051]],.00049,threadGrey,thread,3)
     })
     for(const z of [-.008,.019]){
       const edge=[]
       for(let i=0;i<16;i++){
         const a=TAU*i/16
         edge.push([(.0357+z*.026)*soft(cos(a),.908),(.0368+z*.057)*soft(sin(a),.908),z])
       }
       pipe(edge,.00052,threadGrey,thread,3,true)
     }
   })
 })
 for(let i=next;i<b.count;i++)tag(i,base+1,0)
}

// Build around the leather rather than dropping a hand onto it. Here x
// is the outward distance from the rim centre, y the distance travelled
// along the rim and z the distance towards the driver. Distances are in
// metres, in a mirrored right/left grip frame. Each finger also stores a
// second, open pose for the unloaded part of the steering stroke.
function palmGrip(b,q,tag){
 const {side:s,hand,base}=q
 const skin=0xae7355,rose=0xb36a50,blush=0xb57355
 const M=hand.elements,W=hand.clone().invert().multiply(q.fore).elements
 function point(x,y,z,tone,color=skin,detail=0,weight=0,dx=0,dy=0,dz=0){
   const h=b.vertex(s*(R+x),y,z,color,10,tone,detail)
   tag(h,base,weight,M[0]*s*dx+M[4]*dy+M[8]*dz,
       M[1]*s*dx+M[5]*dy+M[9]*dz,M[2]*s*dx+M[6]*dy+M[10]*dz)
   return h
 }
 b.frame(hand,()=>{
   // Asymmetrical carpal pad, palm and the web across four knuckles.
   // A slightly raised line follows the extensor tendons into the cuff.
   // One edge loop sees four knuckles, from the back of the hand
   // around the index to the compressed pads and the little finger.
   const knuckles=[
     [36.4,-.7,19],[43.7,9.5,20.4],[36,19,19.5],[39,30.8,21],[34.6,38.8,22],
     [22,42.6,22],[13.6,37.2,21],[8.2,29.4,18.9],[7.2,19,18.5],[6.4,9.2,18.3],
     [7.6,-.7,18.2],[6.5,-11,17.98],[8.4,-20,18.4],[8.4,-29.3,18.8],[12.8,-35.1,20.4],
     [18.8,-37.8,22],[27.2,-35.4,23],[34,-29.1,22],[32,-19.5,20],[41,-10.8,21.8]
   ]
   const edge=knuckles.map(([x,y,z],i)=>point(x*.001,y*.001,z*.001+(i>5&&i<15?.00119:0),
     .86+.0065*x-(i===18||i===0||i===2?.142:i%2===0?.047:0),rose))
   const webs=[-19.6,-.7,19].map(y=>point(.021,y*.001,.017,.73,rose,1))
   const roots=[
     [17,18,20,12,13,14,15,16],[19,0,21,10,11,12,20,18],
     [1,2,22,8,9,10,21,0],[3,4,5,6,7,8,22,2]
   ]
   // The edge of the saddle runs from the base of the index through
   // the first dorsal interosseous muscle and back to the wrist. An
   // elliptical palm here leaves a deep groove at the base of the
   // thumb. Shape these sections in millimetres in the grip plane.
   const saddle=[
     [[37,30,28],[30,39,28],[21,42,28],[14,39,27],[8,32,25],[3,23,23],[-1,12,22],[-3,0,23]],
     [[33,27,36],[28,36,37],[20,39,39],null,null,null,null,[-7,-3,34]],
     [[34,23,49],[27,28,51],[19,30,52],[11,29,55],[4,25,58],[-3,17,59],[-8,6,55],[-9,-8,49]]
   ]
   const rows=[
     [.026,.018,.0205,.04,-.001,1.02],
     [.034,.016,.02,.039,-.004,1.01],[.047,.015,.019,.037,-.008,.99],
     [.062,.018,.019,.034,-.012,.985],[.074,.021,.02,.031,-.016,.974],
     [.086,.024,.021,.029,-.019,.95],[.101,.024,.022,.029,-.019,.73],
     [.115,.024,.019,.026,-.019,.599]
   ]
   const palm=[edge]
   for(const [h,out,depth,width,level,shade] of rows){
     // The cuff cuts across the forearm, at a different angle from the
     // palm. Both the bind shape and the motion meet its actual plane.
     const u=clip((h-.034)/.067),bend=u*u*(3-2*u),ring=[]
     for(let i=0;i<20;i++){
       if(palm.length===2&&i>5&&i<10)continue
       ring[i]=b.count
       const a=i*TAU/20,c=cos(a),t=sin(a),d=width*soft(t,.95)
       const bridge=1.-step(.009,.034,h),back=step(-.16,.8,c)
       // Converge the extensor ridges toward the cuff, on the same
       // lines as the four knuckles. Let them flatten before the wrist.
       const taper=step(.019,.079,h)
       const tendon=-cos(319*(level+d+.0007+.021*taper)/(1-.31*taper))
       const sinus=1-step(.004,.046,abs(h-.037))
       const bulge=.00143*tendon*back*sinus
       const bone=.0023*step(.6,.93,-t)*(1-step(.002,.016,abs(h-.073)))
       const k=out+depth*soft(c,.91)+bulge+bone+.0034*t
       const y=level+d
       const z=h+(.0024*tendon-.0041*t)*bridge
       const curve=(1.-step(.034,.078,h))*y*y/(2*R)
       // Keep the broad dorsal plane warm in sky light, with softer
       // reflected light on the underside and at the sleeve.
       const tone=shade*(.902+.106*back+.059*tendon*back*sinus+.044*t-.155*bridge*(1-back))
       const pad=saddle[palm.length-1]?.[i-3]
       if(pad)point(pad[0]*.001,pad[1]*.001,pad[2]*.001,tone,skin,0,bend)
       else if(!u)point(k-curve,y,z,tone)
       else{
         // Cubic arc into the forearm. P0/P1 belong to the palm and
         // P2/P3 follow the wrist, keeping the contour tangent at both.
         const m=3*u/(1+2*u),r=u/(3-2*u),l=k-out
         const a=s*l,v=d,w=mix(-.013,.015,r)+max(0,h-.101)
         const X=s*(W[0]*a+W[4]*v+W[8]*w+W[12])-R
         const Y=W[1]*a+W[5]*v+W[9]*w+W[13]
         const Z=W[2]*a+W[6]*v+W[10]*w+W[14]
         point(mix(.015+.002*m+l-curve,X,bend),
           mix(-.002-.006*m+d,Y,bend),mix(.034+.026*m+z-h,Z,bend),tone,skin,0,bend)
       }
     }
     const row=palm[palm.length-1]
     for(let i=0;i<20;i++){
       const j=(i+1)%20
       if(row[i]&&row[j]&&ring[i]&&ring[j])b.quad(row[i],row[j],ring[j],ring[i])
     }
     palm.push(ring)
   }
   b.cap(palm[palm.length-1][0],20,false)
   // Each finger bends around the section, with distinct proximal
   // knuckle, middle joint and compressed pad. The shorter pinky also
   // begins to turn back sooner and follows a slightly lower arc.
   for(let f=0;f<4;f++){
     const j=f-1.5,index=f===3,little=f===0
     const r=[.00874,.00963,.0101,.00989][f]
     const crown=[.0024,.0046,.0061,.0043][f]
     // Past the back tangent of the wheel, return the distal joint
     // toward the driver. The little finger clears the switch pod.
     const bend=[2.907,3.218,3.278,3.27][f],t0=.622+(index?.069:0)
     const center=[-.0291,-.0106,.0091,.029][f],splay=j*.00101
     let prev
     for(const [p,size,tint] of [
       [.106,1.023,1.116],
       [.215,.953,.962],[.348,.971,.973],[.417,1.016,1.046],
       [.475,.986,.939],[.595,.93,.879],[.694,.93,.902],
       [.774,.887,.797],[.875,.859,.873],[.939,.741,.843],
       [.984,.427,.823],[1,.127,.776]
     ]){
       const ring=b.count
       const theta=t0-p*bend+.16*sin(PI*p),c=cos(theta),v=sin(theta)
       const knuckle=1.-step(.06,.199,abs(p-.129))
       const mid=1.-step(.006,.073,abs(p-.424))
       // Flatten the loaded pad against the leather. The centreline
       // follows the taper through the last joint. Give the free edge
       // just enough relief for the first part of a handover.
       const load=step(.412,.778,p)
       const lip=step(.875,.939,p)
       const thick=r*size*(1.-.165*load-.117*step(.701,.975,p)-.113*lip)
       const nose=index?.00518:.00466
       const relief=.000245+.00054*(1.-step(.774,.875,p))+(little?.00019:.00102)*lip
       const squeeze=thick+relief+max(0,nose+.00023-thick-relief)*step(.895,1,p)
       const reach=tube+mix(r+.00138*knuckle+(little?.00058:0),squeeze,load)
       for(let i=0;i<8;i++){
         const a=TAU*i/8,u=cos(a),l=sin(a)
         // Stagger the metacarpal heads, leaving the middle knuckle
         // proud. Only move the dorsal surface so the pads remain
         // planted on the leather. Flatten the opposing sides a bit.
         const back=step(-.22,.874,u)*(1.-step(.13,.47,p))
         const cross=thick*u,d=reach+cross+back*crown
         const y=center+r*size*(.93+.074*load)*l+splay*p+(index?.0026*knuckle:0)
         // Leave space for the straight span between rings of skin.
         const web=.0014*(1-step(.106,.219,p)),padGap=.000439*(1-step(.089,.263,abs(p-.47)))
         const contact=d+(web+padGap)*(1-step(-.996,-.238,u))
         const radial=R+contact*c
         const x=Math.sqrt(radial*radial-y*y)-R,z=contact*v
         const pad=step(-1.,-.21,u)
         // Pivot each segment around the first knuckle. Translating
         // all four tips to a straight line crushes the pads mid-turn.
         const w=step(.065,.58,p)
         const turn=.525*w,m=cos(turn)-1,h=sin(turn)
         const U=x-.03,V=z-.011
         const tone=tint*(.788+.197*pad+.054*knuckle-.081*mid-.123*abs(l)+load*(.139*pad-.073))
         point(x,y,z,tone,mid>.51||knuckle>.32?rose:blush,1+.953*max(0,p),
            0,m*U-h*V,splay*w*.43,h*U+m*V)
       }
       if(prev!==undefined)b.belt(ring,prev,8)
       else{
         const loop=roots[f].map(i=>i<20?edge[i]:webs[i-20])
         for(let i=0;i<8;i++){
           const n=(i+1)%8
           b.quad(loop[i],ring+i,ring+n,loop[n])
         }
       }
       prev=ring
     }
     b.cap(prev,8,true)
   }
   // Oppose the index from the driver's side. The thumb first climbs
   // the inner edge and its pad turns back toward the index fingertip.
   const thumb=[
    [.003,.016,.046,.016,.019,1.043],
    [-.007,.0248,.0398,.0154,.0165,1.009],
    [-.01318,.0307,.0371,.01375,.0148,1.035],
    [-.0199,.0362,.0328,.01295,.0133,1.069],
    [-.0269,.0387,.0251,.0118,.0125,1.03],
    [...thumbIP,.0113,.0118,1.08],
    [-.03358,.036,.008,.0106,.0113,1.035],
    [-.03422,.0355,0,.0099,.0108,.975],
    [-.0339,.034,-.007,.0075,.0089,.917],
    [-.0307,.031,-.011,.0028,.0039,.826]
   ]
   // The thumb shares an edge loop with the thenar pad. Skin and
   // normals remain continuous as the thumb opens on the return pass.
   const root=[
     [1,32,52],[-6,28,53],[-12,20,53],[-15,12,49],[-15,5,42],
     [-13,4,34],[-10,7,27],[-6,15,23],[-2,23,21],[3,30,23],
     [7,36,27],[10,39,33],[11,39,40],[8,36,48]
   ]
   const seam=[...palm[1].slice(5,11),palm[2][10],...palm[3].slice(5,11).reverse(),palm[2][5]]
   // Released web and proximal joint, from the saddle to the IP.
   // [centre, yaw, pitch] in the grip plane, relative to the closed loops.
   const lifted=[
     [-.0065,.0239,.0396,.122,0],
     [-.0122,.0302,.0459,.433,.042],
     [-.0207,.0357,.0495,.31,-.093],
     [-.027,.0337,.0455,.136,-.082],
     [...thumbIP,-.152+thumbYaw,-.43+thumbFlex]
   ]
   const normals=[]
   let prev=b.count
   for(const [x,y,z] of root)point(x*.001,y*.001,z*.001,.941+.0014*y,blush,-.25,0,-.00027,-.0006,.0011)
   for(let i=0;i<14;i++)b.quad(seam[i],seam[(i+1)%14],prev+(24-i)%14,prev+(25-i)%14)
   function pad(j,a){
     const [x,y,z,h,w,tone]=thumb[j-3], [nx,ny,nz,bx,by,bz]=normals[j]
     const c=cos(a),u=sin(a),d=h*c,k=w*u
     const radial=nx*d+bx*k,dy=ny*d+by*k,dz=nz*d+bz*k
     // The inboard welt stands proud of the leather. Only the pad
     // compresses against it, leaving the nail surface undistorted.
     const welt=j===8?.000632:j===9?.0007:j===10?.00037:j===11?.00016:0
     const dx=radial-step(.001,.007,radial)*welt
     const t=j/(thumb.length+2),distal=j>=8
     let X,Y,Z
     if(j<=8){
       const [cx,cy,cz,yaw,pitch]=lifted[j-4]
       const depth=cos(pitch)*dz+sin(pitch)*dy
       const rise=cos(pitch)*dy-sin(pitch)*dz
       const scale=(j===8?.983:1)*(1-.193*step(.07,.806,-c)*step(4.06,5.61,j))
       X=cx-x+scale*(cos(yaw)*dx+sin(yaw)*depth)-dx
       Y=cy-y+scale*rise-dy
       Z=cz-z+scale*(cos(yaw)*depth-sin(yaw)*dx)-dz
     }else{
       const px=x+dx-thumbIP[0],pz=z+dz-thumbIP[2]
       X=(cos(padTurn)-1)*px+sin(padTurn)*pz
       Y=0
       Z=(cos(padTurn)-1)*pz-sin(padTurn)*px
     }
     const shade=tone*(.901+.106*c+.047*u-(j===7?.047:0))
     return point(x+dx,y+dy,z+dz,shade,j===5||j===6||j===8?rose:blush,-t,distal?3:0,X,Y,Z)
   }
   for(let j=4;j<thumb.length+3;j++){
     const a=thumb[j-4],d=thumb[min(j-2,thumb.length-1)]
     let x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2]
     const n=1/hypot(x,y,z);x*=n;y*=n;z*=n
     let nx=-.415,ny=.793,nz=.627
     const t=x*nx+y*ny+z*nz
     nx-=t*x;ny-=t*y;nz-=t*z
     const m=1/hypot(nx,ny,nz);nx*=m;ny*=m;nz*=m
     normals[j]=[nx,ny,nz,ny*z-nz*y,nz*x-nx*z,nx*y-ny*x]
     const ring=b.count
     for(let i=0;i<14;i++)pad(j,TAU*i/14)
     b.belt(ring,prev,14)
     prev=ring
   }
   b.cap(prev,14,true)
 })
}

// A shared near-field arm pair, kept separate from the head so first-
// person and exterior views see the same cuff and grip coordinates.
function* grips(b,group,rig){
 const controls=[]
 function tag(i,link,t,x=0,y=0,z=0){
   controls[i*4]=1+link+t
   controls[i*4+1]=x
   controls[i*4+2]=y
   controls[i*4+3]=z
 }
 const {loft,pipe}=b
 const x=eyeX
 const shirt=0x31455a
 loft(1,[
  [.463,x,.043,.157,.093,.51],[.536,x,.041,.151,.122,.71],
  [.65,x,.043,.145,.116],[.805,x,.049,.164,.123],[.878,x,.058,.197,.113],
  [.932,x,.066,.154,.079],[.962,x,.071,.083,.061]
 ],shirt,suede,18,.87)
 for(const s of [-1,1]){
   // The lowest down-angle can see beneath the wheel into the footwell.
   // Keep the upper arms attached and the trouser folds over the seat pan.
   const hip=x+s*.081,knee=x+s*.106,boot=x+(s<0?-.171:.117)
   loft(2,[
     [-.404,knee,.495,.04,.036,.59],[-.383,knee,.504,.058,.058,.84],
     [-.351,knee,.511,.066,.065],[-.315,knee,.512,.069,.062,.83],
     [-.287,knee,.516,.067,.065,1.12],[-.251,knee,.518,.071,.061,.92],
     [-.194,x+s*.097,.523,.075,.069],[.056,hip,.527,.085,.062,.78]
   ],0x20252e,suede,15,.84)
   loft(1,[
     [.311,boot,-.566,.043,.042,.71],[.343,boot,-.558,.049,.053],
     [.374,boot,-.533,.045,.049,.85],[.413,(knee+boot)*.5,-.501,.054,.064],
     [.46,knee,-.407,.057,.075],[.488,knee,-.373,.059,.066,.81],
     [.51,knee,-.359,.053,.037,.83]
   ],0x1f242d,suede,13,.9)
   loft(2,[
     [-.709,boot,.36,.027,.018,.5],[-.688,boot,.362,.048,.03],
     [-.644,boot,.342,.051,.039],[-.569,boot,.32,.054,.052],
     [-.499,boot,.309,.046,.036,.61]
   ],ebony,leather,12,.76)
   pipe([[boot-s*.028,.38,-.664],[boot,.379,-.637],[boot+s*.028,.37,-.615]],.003,basalt,suede)
   const q=rig.arms[s<0?0:1]
   sleeves(b,q,tag)
   palmGrip(b,q,tag)
   yield
 }
 // A flat woven three-point belt runs from the height adjuster, over
 // the shoulder and into the inboard buckle. It stays with the torso
 // as the driver's head turns to look into the bend.
 let prev
 for(const [X,y,z,dx,dy,dz] of [
   [-.669,1.275,.361,0,0,1],[-.644,1.24,.327,.51,.18,.83],
   [-.584,1.113,.176,.812,.057,.583],[-.517,.964,.046,.891,.246,.379],
   [-.489,.925,.007,.878,.387,.258],[-.454,.887,-.046,.821,.536,.159],
   [-.399,.828,-.079,.783,.621,.053],[-.32,.745,-.087,.731,.682,-.093],
   [-.253,.672,-.064,.752,.646,-.177],[-.188,.576,-.018,.782,.561,-.271],
   [-.142,.505,.031,.91,.322,-.251]
 ]){
   let n
   for(const t of [-1,-.85,.85,1]){
     const d=t*.0229
     n=b.vertex(X+d*dx,y+d*dy,z+d*dz,0x292d34,suede,abs(t)>.9?1.53:.71)
   }
   if(prev!==undefined)b.belt(prev,n-3,4,false)
   prev=n-3
 }
 const mesh=b.mesh('GT • hands and sleeves',true)
 b.skin(mesh,controls)
 group.add(mesh)
 return mesh
}
// Passenger-facing equipment. The signs and LCD share one small texture
// and a single draw. The rail, card terminal and latches belong to the
// metering bezel mesh so there is no cost in the standard driver's car.
// The yellow body's raised roof and shorter backlight leave a gap over
// the original coupe's headliner. Form the return from the pressed
// shell, with a rolled welt framing the entire rear quarter window.
function rearCabTrim(b){
 const press=window.CityYellowCab?.press,roof=window.CityGrandTourer?.roof
 if(!press||!roof)return
 const {vertex,belt,pipe,panel,relative}=b
 function rail(z,t,s){
   const edge=outline(z,t)
   const p=[s*edge.x,edge.y,z]
   press(p,0)
   return p
 }
 const smooth=(a,b,t)=>{t=clip((t-a)/(b-a));return t*t*(3-2*t)}
 function seam(z){
   const width=outline(z,1).y-outline(z,0).y
   return clip(1-(.052+.103*smooth(.71,1.37,z))/max(.001,width))*(1-smooth(1.24,1.514,z))
 }
 for(const s of [-1,1]){
   let previous
   const seal=[],stitch=[],returnEdge=[]
   for(let i=0;i<=29;i++){
     const z=mix(.311,1.668,i/29),rim=seam(z)
     const lip=rail(z,rim,s),top=rail(z,1,s)
     const [x,y,t]=lip
     const first=vertex(x-s*.012,y-.002,t,ink,suede,.65)
     vertex(x-s*.028,y+.004,t,coal,suede,.93)
     vertex(x-s*.041,y+.009,t,basalt,suede,.82)
     vertex(mix(x,top[0],.67)-s*.044,mix(y,top[1],.67)-.016,t,basalt,suede,.85)
     vertex(top[0]-s*.071,top[1]-.029,top[2],basalt,suede,.71)
     vertex(top[0]-s*.078,top[1]-.008,top[2],coal,suede,.48)
     if(i)belt(previous,first,6,false)
     previous=first
     seal.push([x-s*.02,y+.001,t])
     stitch.push([x-s*.042,y+.009,t])
     returnEdge.push([top[0]-s*.072,top[1]-.029,top[2]])
   }
   pipe(seal,.0069,ebony,suede,6)
   pipe(stitch,.00142,ash,thread,4)
   pipe(returnEdge,.0045,coal,suede,6)
   // Folded handle with two rubber pivots, fixed to the roof rail.
   const ends=[]
   for(const z of [.451,.631]){
     const [x,y]=rail(z,1,s)
     const Y=y-.048
     const X=x-s*.076
     relative(X,Y,z,.161,0,-s*.49,()=>{
       panel(0,0,0,.039,.037,.034,.009,coal,suede,2)
       panel(-s*.009,-.011,.007,.034,.016,.025,.007,ash,suede,2)
     })
     ends.push([X,Y,z])
   }
   const [a,h,z]=ends[0],[d,j,w]=ends[1]
   pipe([[a,h,z],[a-s*.021,h-.008,z],[a-s*.035,h,z+.017],[a-s*.036,h,z+.034],
     [d-s*.037,j,w-.033],[d-s*.034,j,w-.016],[d-s*.02,j-.006,w],[d,j,w]],.009,0x44464b,suede,8)
 }
 let previous
 const binding=[]
 for(let i=0;i<=9;i++){
   const z=mix(.614,.825,i/9),u=i/9
   let start
   for(let j=0;j<=20;j++){
     const p=roof(z,(j/10-1)*.966)
     press(p,0)
     const y=p[1]-.021-.039*(1-u)*(1-u)
     const n=vertex(p[0],y,p[2],basalt,suede,.6+.27*u)
     if(!j)start=n
     if(i===9)binding.push([p[0],y,p[2]])
   }
   if(i)belt(previous,start,21,false)
   previous=start
 }
 pipe(binding,.009,coal,suede,6)
}
function passengerEquipment(k,b,group){
 const {T}=k
 const x=.365,z=.381
 const {panel,pipe,relative}=b
 const page=document.createElement('canvas')
 page.width=768;page.height=384
 const c=page.getContext('2d',{alpha:false,willReadFrequently:true})
 const texture=new T.CanvasTexture(page)
 texture.name='7T26 · passenger signs'
 texture.colorSpace=T.SRGBColorSpace
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.anisotropy=2
 const p=[],uv=[],idx=[],col=[],rows=[]
 const planar=(x,y,z,width,height,X,Y,w,h,lit=false)=>{
   const i=p.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      p.push(x+width*(u-.5),y+height*(v-.5),z)
      uv.push((X+u*w)/page.width,1-(Y+(1-v)*h)/page.height)
      col.push(1,1,1)
   }
   rows.push([i,lit]);idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const grille=(x,y,w,z,count)=>{
   for(let j=0;j<count;j++){
     panel(x+(j-(count-1)/2)*w/count,y,z,.0023,.012,.0018,.001,ebony,suede,1)
   }
 }
 // The guard sits across the B pillars. A recessed footwell leaves room
 // for the rider to turn in, and the clear sliding hatch stays below the
 // headliner. Corners are padded, not a square edge at elbow height.
 panel(0,.821,.350,1.362,.169,.038,.018,ink,suede,2)
 panel(0,.914,z,1.374,.039,.039,.014,coal,leather,2)
 panel(0,.936,z,1.346,.005,.016,.002,steel,metal,1)
 panel(0,1.324,z,1.272,.029,.026,.009,ink,suede,2)
 for(const s of [-1,1]){
   pipe([[s*.689,.81,z],[s*.684,.928,z],[s*.624,1.296,z],[s*.609,1.327,z]],.015,coal,leather,8)
   panel(s*.169,1.126,z,.012,.383,.02,.004,0x1f2727,metal,2)
   panel(s*.172,1.121,z+.01,.0023,.37,.003,.001,steel,metal,1)
   for(const v of [.902,1.322])panel(s*.609,v,z+.02,.007,.007,.003,.002,steel,metal,2)
 }
 panel(-.144,1.164,z+.007,.024,.053,.017,.006,ash,suede,2)
 panel(-.144,1.164,z+.015,.011,.042,.009,.003,steel,metal,2)
 // Cab identification, complaints plaque, and information card.
 const plaques=[
   [-x,1.039,.316,.159,421,7,340,171],
   [ x,1.117,.286,.099,420,186,342,118],
   [ x,.972,.286,.113,8,238,395,134]
 ]
 for(const [u,v,w,h,X,Y,W,H] of plaques){
   panel(u,v,z+.009,w+.018,h+.014,.018,.006,coal,suede,2)
   panel(u,v,z+.017,w+.006,h+.005,.005,.002,steel,metal,1)
   planar(u,v,z+.0203,w,h,X,Y,W,H)
 }
 // Recessed display, lower payment reader, slotted contact, status LED,
 // guide ears and tactile keys for riders wearing gloves.
 const mx=.001,my=.866
 panel(mx,my,.385,.291,.162,.048,.022,ink,suede,3)
 panel(mx,my,.408,.282,.158,.011,.013,ash,leather,3)
 panel(mx,my,.414,.274,.151,.006,.009,ebony,glass,2)
 planar(mx,my,.4176,.252,.136,8,8,396,213,true)
 panel(mx,.768,.396,.194,.057,.072,.011,coal,suede,2)
 panel(.035,.77,.431,.097,.013,.012,.005,ink,leather,2)
 panel(.035,.77,.437,.091,.005,.002,.002,ebony,suede,1)
 panel(.072,.788,.433,.011,.0026,.0025,.001,0x48ecad,light,1)
 panel(-.056,.768,.432,.044,.042,.005,.006,ash,suede,2)
 for(let j=0;j<3;j++)pipe(Array.from({length:7},(_,i)=>{
   const r=.008+.004*j,a=(i-3)*.246
   return [-.064+cos(a)*r,.768+sin(a)*r,.436]
 }),.00097,pearl,metal,4)
 grille(-.116,.942,.019,.412,4)
 for(let j=0;j<3;j++)panel(.096+.013*j,.943,.413,.008,.004,.004,.001,steel,metal,1)
 // Narrow rubber document pouch and cloth hems on the lower partition.
 for(const s of [-1,1]){
   panel(s*.41,.809,.381,.335,.142,.013,.008,0x202127,suede,2)
   panel(s*.41,.875,.387,.323,.012,.008,.003,coal,leather,2)
   pipe([[s*.247,.863,.392],[s*.414,.859,.392],[s*.573,.863,.392]],.0009,0x706f6c,thread,4)
 }
 const g=new T.BufferGeometry(),colour=new T.Float32BufferAttribute(col,3)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',colour);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 const m=new T.MeshBasicMaterial({map:texture,vertexColors:true})
 k.inMotion?.(m)
 const mesh=new T.Mesh(g,m)
 mesh.name='7T26 · passenger display'
 mesh.visible=false
 group.add(mesh)
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const txt=(label,x,y,px,col,weight=600,align='left',width=750)=>{
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=col
   c.font=weight+' '+px+'px Arial, sans-serif';c.fillText(label,x,y,width)
 }
 const coalInk='#101213',amber='#ffc326',white='#f8f7eb',pale='#cabba3'
 fill(0,0,768,384,coalInk)
 fill(417,4,349,178,white)
 fill(417,4,349,36,amber)
 txt('NYC   T',432,24,22,coalInk,900)
 txt('PASSENGER INFORMATION',752,24,15,coalInk,800,'right')
 txt('Buckle up for every trip',432,60,21,coalInk,800)
 txt('Check for bikes before opening the door.',432,84,16,coalInk,500)
 txt('Please take your belongings and receipt.',432,106,16,coalInk,500)
 fill(432,120,317,2,'#9b9b8e')
 txt('No smoking',432,139,16,coalInk,800)
 txt('Cash and cards accepted',752,139,16,coalInk,700,'right')
 txt('New York City  /  Yellow medallion taxi',432,164,14,'#555c5f',600)
 txt('7T26',591,249,110,white,900,'center',312)
 txt('7T26     COMPLAINTS',206,273,32,white,800,'center',358)
 txt('212  NYC  TAXI',206,337,53,white,900,'center',350)
 let last=-1,phase='',prevDay=-1,prevGoal=''
 function update(s,amount,state){
   mesh.visible=!!s.taxi&&!s.cockpit
   if(!mesh.visible)return
   const light=Math.round(16*(k.daylight?.day??1))/16
   if(prevDay!==light){
     prevDay=light
     for(const [start,lit] of rows){
       const f=lit?.55+.42*light:.045+.386*light
       for(let j=start;j<start+4;j++)colour.setXYZ(j,f,f,f)
     }
     colour.needsUpdate=true
   }
   const destination=s.tour?s.tourDestination||'City tour':s.hired&&s.guide?.destination||''
   if(amount===last&&phase===state&&prevGoal===destination)return
   last=amount;phase=state;prevGoal=destination
   fill(0,0,411,228,'#101f26')
   fill(0,0,411,48,amber)
   txt('NYC TAXI',21,29,24,coalInk,900)
   txt('7T26',392,30,24,coalInk,900,'right')
   txt(destination||(!s.hired&&amount?'Your trip':'Welcome aboard'),21,76,22,white,700,'left',370)
   txt((s.tour?'':'$')+(amount/100).toFixed(2),19,132,62,white,700,'left',230)
   txt(s.tour?'MI LEFT':state==='TOTAL'?'TOTAL':'FARE',387,124,20,'#bcd1d3',700,'right')
   fill(20,171,372,1,'#6b8281')
   txt('HYBRID',21,197,17,'#94ddc6',800)
   txt(s.tour?'SIGHTSEEING    /    MANHATTAN':'CASH  /  CARD  /  CONTACTLESS',392,197,15,pale,600,'right')
   texture.needsUpdate=true
 }
 return {mesh,update}
}
function displays(k,group,trim){
 if(typeof document==='undefined')return null
 const {T}=k
 function screen(name,n,m,x,y,z,pitch,yaw,front,w,h){
   const page=document.createElement('canvas')
   page.width=n;page.height=m
   // Paint on the CPU to keep the first speed and route uploads independent
   // of graphics work starting at the same time in the rear-view mirror.
   const ctx=page.getContext('2d',{alpha:false,willReadFrequently:true})
   const texture=new T.CanvasTexture(page)
   texture.name=name;texture.colorSpace=T.SRGBColorSpace
   texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false
   const material=new T.MeshBasicMaterial({map:texture,color:0xe5eff6})
   k.inMotion?.(material)
   // Follow the inner radius of each black glass cover. UVs remain
   // aligned with pixels across the full width and height of the page.
   const g=new T.BufferGeometry(),xyz=[0,0,0],uv=[.5,.5],index=[]
   const r=.0116,steps=4
   for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
     const a=(j+i/steps)*PI*.5
     const u=(j===0||j===3?1:-1)*(w*.5-r)+r*cos(a)
     const v=(j<2?1:-1)*(h*.5-r)+r*sin(a)
     const p=xyz.length/3
     xyz.push(u,v,0);uv.push(.5+u/w,.5+v/h)
     if(p>1)index.push(0,p-1,p)
   }
   index.push(0,xyz.length/3-1,1)
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index);g.computeVertexNormals()
   const mesh=new T.Mesh(g,material)
   mesh.name=name;mesh.position.set(x,y,z)
   mesh.rotation.set(pitch,yaw,0,'YXZ')
   mesh.translateZ(front);group.add(mesh)
   return {ctx,texture,mesh}
 }
 // A freestanding, hooded taximeter canted toward the driver. The
 // mounting feet sit behind the nav bezel, and its lead drops out of
 // sight at the vent. The same cents value is used for the trip receipt.
 const mx=.095,my=.942,mz=-.651,mp=-.177,mr=-.285
 let fareBody=null,meter=null,passengerScreen=null,previous=-1,phase=''
 // Split the partition and trim from the display paint and final mesh
 // while the picker waits for a road. Only service() reveals equipment.
 let meterJob=null
 function* installMeter(){
   const b=forms(T,trim)
   b.relative(mx,my,mz,mp,mr,0,()=>{
     b.panel(0,0,-.032,.274,.089,.07,.01,ink,suede)
     b.panel(0,0,.002,.27,.085,.009,.009,0x3a3b3d,suede)
     b.panel(-.019,0,.007,.208,.064,.009,.009,0x0d0f12,glass)
     b.panel(0,.042,.005,.266,.006,.025,.002,coal,suede,2)
     for(const sign of [-1,1]){
       b.panel(sign*.092,-.061,-.036,.019,.05,.037,.004,coal,suede,2)
       b.panel(sign*.092,-.081,-.044,.043,.013,.053,.003,ink,leather,2)
       b.panel(sign*.128,sign*.034,.007,.0047,.0047,.002,.0021,steel,metal,2)
     }
     for(let i=0;i<3;i++){
       b.panel(.106,.021-.021*i,.009,.029,.017,.012,.004,ebony,suede,2)
       b.panel(.106,.021-.021*i,.016,.025,.013,.005,.002,[0x327665,0x41474d,0x90432c][i],leather,2)
       b.panel(.106,.021-.021*i,.0188,.009,.0016,.0008,.0005,pearl,metal,1)
     }
     b.pipe([[.133,0,-.034],[.15,-.002,-.034],[.166,-.016,-.036],[.169,-.042,-.038],[.17,-.073,-.057],[.175,-.113,-.082]],.0039,coal,leather,6)
     b.panel(.14,0,-.034,.016,.013,.014,.003,ink,suede,2)
     for(let i=0;i<13;i++)b.panel(-.083+i*.013,.044,-.037,.005,.001,.022,.0005,ebony,suede,1)
   })
   yield
   rearCabTrim(b)
   yield
   passengerScreen=passengerEquipment(k,b,group)
   yield
   fareBody=b.mesh('7T26 · taximeter housing')
   fareBody.visible=false
   group.add(fareBody)
   meter=screen('7T26 · taximeter',480,124,mx,my,mz,mp,mr,.0126,.194,.052)
   meter.mesh.visible=false
   // The meter is only bright enough to fill a small part of the cabin.
   meter.mesh.material.color.set(0xfff9f5)
 }
 function prepareMeter(){
   if(fareBody)return true
   meterJob??=installMeter()
   if(!meterJob.next().done)return false
   meterJob=null
   return true
 }
 function cancelMeter(){
   if(!meterJob)return
   meterJob.return();meterJob=null
   if(passengerScreen){
     const {mesh}=passengerScreen
     mesh.removeFromParent()
     mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
     passengerScreen=null
   }
 }
 function service(s){
   // A ready street or a switch on an existing car can skip the wait.
   if(s.taxi&&!fareBody)while(!prepareMeter()){}
   if(!fareBody)return
   fareBody.visible=!!s.taxi
   meter.mesh.visible=!!s.taxi&&!s.parked
   const amount=Math.max(0,s.taxiFare|0)
   const state=s.tour?'TOUR':s.hired?'HIRED':amount?'TOTAL':'VACANT'
   // The three tours follow straight avenues. Swap the fare for distance
   // and only refresh the rear display at 1/100 mile increments.
   const stop=s.tour&&k.fares?.goal
   const trip=stop?Math.round(Math.hypot(stop.x-s.x,stop.z-s.z)/16.09344):0
   passengerScreen.update(s,s.tour?trip:amount,state)
   if(!meter.mesh.visible)return
   if(amount===previous&&state===phase)return
   previous=amount;phase=state
   const c=meter.ctx
   bar(c,0,0,480,124,'#101415')
   bar(c,4,4,472,5,'#23262a')
   bar(c,161,18,2,88,'#344141')
   bar(c,26,18,105,32,'#e5d8b9')
   text(c,'7T26',78,35,28,'#0e1114',800)
   text(c,state,78,84,31,s.hired?'#ff9c67':'#92dbac',700)
   const total=(amount/100).toFixed(2)
   const color=amount?'#ffab62':'#cec6a6'
   text(c,'$',195,69,43,color,600)
   c.textAlign='right';c.textBaseline='middle'
   c.font='bold 84px Consolas, monospace'
   c.fillText(total,450,67,222)
   meter.texture.needsUpdate=true
 }
 const d=screen('GT • instruments',640,160,eyeX,.901,-.676,-.191,0,.02444,.461,.114)
 const map=screen('GT • navigation',432,246,.097,.785,-.627,-.187,-.231,.0131,.307,.172)
 const white='#f2f6fa',ice='#88dedc',grey='#8499a9',warm='#edbd84',red='#f78765'
 function text(c,s,x,y,size,color,weight=500,align='center'){
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
   c.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif'
   c.fillText(s,x,y)
 }
 function bar(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 const arcPoint=(t,k)=>[153-79*t+22*t*t+k,130-102*t]
 function scales(){
   const c=d.ctx
   const g=c.createLinearGradient(0,0,0,160)
   g.addColorStop(0,'#162936');g.addColorStop(.42,'#0b1820');g.addColorStop(1,'#05090f')
   bar(c,0,0,640,160,g)
   // Static speed scales and compass bezel are a single CPU-backed page.
   c.save()
   c.lineCap='round'
   for(const s of [-1,1]){
     c.save()
     c.translate(320,0);c.scale(s,1)
     c.strokeStyle='#314955';c.lineWidth=2
     c.beginPath();c.moveTo(297,134);c.lineTo(168,134);c.quadraticCurveTo(132,134,117,92)
     c.lineTo(94,28);c.stroke()
     c.lineWidth=3;c.strokeStyle='#314e57';c.beginPath()
     c.moveTo(...arcPoint(0,-10))
     for(let i=1;i<=9;i++)c.lineTo(...arcPoint(i/9,-10))
     c.stroke()
     c.lineWidth=2;c.strokeStyle='#86a7af';c.beginPath()
     for(let i=0;i<=12;i++){
       c.moveTo(...arcPoint(i/12,1));c.lineTo(...arcPoint(i/12,i%3?6:12))
     }
     c.stroke();c.restore()
   }
   // The outboard compass dial is anchored to true north. Restrict
   // movement to the tick and pointer so the heading stays upright.
   c.save();c.translate(521,57)
   c.strokeStyle='#425863';c.lineWidth=3
   c.beginPath();c.arc(0,0,42,PI*.823,PI*2.177);c.stroke()
   c.restore();c.restore()
   // Keep the screen dark until power-up. One 400 KiB snapshot replaces
   // the gradient and ticks on future updates, with no other GPU texture.
   const face=c.getImageData(0,0,640,160)
   bar(c,0,0,640,160,'#000')
   return face
 }
 const scaleFace=scales()
 function dial(mph,gear,braking,headlights,bearing,signal){
   const c=d.ctx
   c.putImageData(scaleFace,0,0)
   const degrees=Math.round(bearing)%360
   const dir=['N','NE','E','SE','S','SW','W','NW'][Math.floor((degrees+22.5)/45)%8]
   const fill=clip(mph/95)
   c.save()
   c.lineCap='round'
   if(fill>.006)for(const s of [-1,1]){
     c.save();c.translate(320,0);c.scale(s,1)
     c.lineWidth=4;c.strokeStyle=ice;c.beginPath();c.moveTo(...arcPoint(0,-10))
     for(let i=1;i<=9;i++)c.lineTo(...arcPoint(i/9*fill,-10))
     c.stroke();c.restore()
   }
   c.save();c.translate(521,57)
   c.rotate(-degrees*TAU/360)
   c.fillStyle=warm;c.beginPath()
   c.moveTo(0,-36);c.lineTo(5,-47);c.lineTo(-5,-47);c.closePath();c.fill()
   c.restore();c.restore()
   text(c,mph,298,53,mph>=100?71:84,white,600)
   text(c,'MPH',mph>=100?388:mph>=10?377:354,69,20,'#a9bdc8',600)
   text(c,gear,117,61,49,white,600)
   text(c,gear==='R'?'REVERSE':'DRIVE',117,105,19,gear==='R'?warm:ice,600)
   text(c,dir,521,49,31,white,600)
   text(c,degrees+'°',521,81,20,'#b4c7cd',600)
   if(braking)text(c,'BRAKE',521,118,19,red,700)
   if(headlights){
     c.fillStyle=ice
     c.beginPath();c.arc(52,53,10,-1.571,1.571);c.closePath();c.fill()
     for(let i=0;i<3;i++)bar(c,33,46+i*6,15,2.6,ice)
   }
   // The lamps and dashboard use the same drive-state blink phase.
   if(signal){
     c.fillStyle='#ffb44b'
     for(const side of [-1,1])if(signal===side||signal===2){
       const x=320+143*side
       c.beginPath();c.moveTo(x+21*side,56)
       c.lineTo(x+3*side,40);c.lineTo(x+3*side,49);c.lineTo(x-17*side,49)
       c.lineTo(x-17*side,63);c.lineTo(x+3*side,63);c.lineTo(x+3*side,72)
       c.closePath();c.fill()
     }
   }
   d.texture.needsUpdate=true
 }
 let lastSpeed=-1,lastGear='',lastBrake=false,lastLamps=false,lastHeading=-1,lastSignal=0,next=0
 let mapX=Infinity,mapZ=Infinity,mapHeading=-9,mapTick=0,loads=-1,evicted=-1,liveCount=-1,clock=0
 let navLegs=null,navStep=-1,navTurn=null,navStreet='',navEnd='',navDistance=-1,navRemaining=-1,navOffset=-1
 let topLine='',bottomLine='',generation=0,painted=0
 const labels=new Map(),blocks=new WeakMap(),streets=[]
 const compass=window.CityGeo?.theta??Math.atan2(.5387,.8425)
 function update(s){
   const v=Math.round(abs(s.speed||0)*2.2369362920544),gear=s.reverse?'R':'D',brake=s.brake>.05,lamps=!!s.headlights
   const yaw=s.yaw||0,t=clock=s.time??clock+(s.dt||0)
   const signal=s.blink?s.indicator||0:0
   const heading=(360+(compass+yaw)*180/PI%360)%360
   if(lastSpeed<0||gear!==lastGear||lamps!==lastLamps||brake!==lastBrake||signal!==lastSignal||
      (t>=next||t<next-.17)&&(lastSpeed!==v||lastHeading!==Math.round(heading))){
     dial(v,gear,brake,lamps,heading,signal)
     lastSignal=signal
     lastSpeed=v;lastGear=gear;lastBrake=brake;lastLamps=lamps;lastHeading=Math.round(heading);next=t+.073
   }
   const g=s.guide||null,turn=g?.arrived?4:g?.nextTurn??null
   const transition=turn!==navTurn||g?.nextStreet!==navStreet||g?.destination!==navEnd
   if(!transition&&t<mapTick&&t>=mapTick-.34)return
   const x=s.x??k.eye?.x??0,z=s.z??k.eye?.z??0,world=k.world
   const loaded=world?.stats?.loads??0,removed=world?.stats?.evictions??0,count=world?.live?.size??0
   const stationary=!transition&&g?.index===navStep&&g?.legs===navLegs&&
     abs(mapX-x)+abs(mapZ-z)<=1.15&&abs(mapHeading-yaw)<=.025
   // Only a different set of visible blocks invalidates a stationary page.
   // Prefetch and distant tile churn otherwise upload the same map repeatedly.
   const unchanged=loaded===loads&&removed===evicted&&count===liveCount
   const keep=stationary&&(unchanged||sameBlocks(world?.live))
   loads=loaded;evicted=removed;liveCount=count
   if(keep&&g?.distance===navDistance&&g?.remaining===navRemaining&&g?.offset===navOffset)return
   navDistance=g?.distance;navRemaining=g?.remaining;navOffset=g?.offset
   // Guidance advances in meters, the instruments in ten feet or tenths of
   // a mile. Compare the actual lettering, including the final offset cue.
   const top=g?instructionDistance(g):''
   const bottom=!g?'':!g.arrived?distance(g.remaining):g.offset>39?distance(g.offset)+' away':''
   if(keep&&top===topLine&&bottom===bottomLine)return
   topLine=top;bottomLine=bottom
   mapX=x;mapZ=z;mapHeading=yaw;mapTick=t+.184
   navTurn=turn;navStreet=g?.nextStreet;navEnd=g?.destination
   navStep=g?.index;navLegs=g?.legs
   navigate(x,z,yaw,g)
 }
 // Each cell's footprints are compiled once, with the same lifetime as
 // its existing streamed geometry. No separate network or tile cache.
 function inFrame(cell,x,z){
   return cell.data&&cell.x<=x+296&&cell.z<=z+157&&cell.x>=x-456&&cell.z>=z-320
 }
 function sameBlocks(live){
   let n=0
   if(live)for(const cell of live.values()){
     if(!inFrame(cell,mapX,mapZ))continue
     if(blocks.get(cell.data)?.seen!==generation)return false
     n++
   }
   return n===painted
 }
 function lots(data){
   painted++
   const old=blocks.get(data)
   if(old){old.seen=generation;return old.path}
   const path=new Path2D()
   const rows=data.b
   if(rows)for(let j=0;j<rows.length;j++){
     const outline=rows[j][10]
     if(!outline?.length)continue
     path.moveTo(outline[0]*.01,outline[1]*.01)
     for(let i=2;i<outline.length;i+=2)path.lineTo(outline[i]*.01,outline[i+1]*.01)
     path.closePath()
   }
   blocks.set(data,{path,seen:generation})
   return path
 }
 function label(id){
   if(labels.has(id))return labels.get(id)
   const raw=k.world?.plan?.streets?.[id]||''
   const title=(window.CityGeo?.streetLabel?.(raw)||raw).replace(/\b(\d+) (Avenue|Street)\b/g,(_,n,s)=>
     n+((n%100>10&&n%100<14)?'th':['th','st','nd','rd'][n%10]||'th')+' '+s)
   labels.set(id,title)
   return title
 }
 // Route legs are already in metres, whereas municipal streets above
 // are encoded in decimetres. Clip as we go, without another map pass.
 function trace(c,guide,x,z){
   const legs=guide.legs
   if(!legs?.length||guide.arrived)return
   c.beginPath()
   let joined=false
   for(let i=max(0,guide.index|0);i<legs.length;i++){
     const q=legs[i],X=q[2],Z=q[3]
     if(min(q[0],X)>x+284||max(q[0],X)<x-284||min(q[1],Z)>z+114||max(q[1],Z)<z-114){
       joined=false
       continue
     }
     if(!joined){
       if(i===guide.index){
         // Trim the traversed portion of the current leg, including
         // any lateral gap between the lane and its centreline.
         const dx=X-q[0],dz=Z-q[1]
         const t=clip(((x-q[0])*dx+(z-q[1])*dz)/(dx*dx+dz*dz||1))
         c.moveTo(x,z);c.lineTo(q[0]+dx*t,q[1]+dz*t)
       }else c.moveTo(q[0],q[1])
     }
     c.lineTo(X,Z);joined=true
   }
   c.lineWidth=16;c.strokeStyle='#081826';c.stroke()
   c.lineWidth=9;c.strokeStyle='#48dbce';c.stroke()
   const last=legs[legs.length-1],u=last[2],v=last[3]
   if(abs(u-x)<255&&abs(v-z)<86&&(u-x)**2+(v-z)**2>31*31){
     c.beginPath();c.arc(u,v,11,0,TAU)
     c.fillStyle=warm;c.fill();c.lineWidth=4;c.strokeStyle='#09131c';c.stroke()
   }
 }
 function distance(m){
   if(!Number.isFinite(m))return ''
   return m<160.9344?max(10,Math.round(m*.328084)*10)+' ft':(m/1609.344).toFixed(1)+' mi'
 }
 function caption(c,s,x,y,size,color,width,align='right'){
   if(!s)return
   if(s.length>18)s=s.replace(/\b(Avenue|Street|Boulevard|Parkway|Drive|Place)\b/g,v=>
     ({Avenue:'Ave',Street:'St',Boulevard:'Blvd',Parkway:'Pkwy',Drive:'Dr',Place:'Pl'})[v])
   if(s.length>24)s=s.slice(0,22).trimEnd()+'…'
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
   c.font='600 '+size+'px "Segoe UI", Arial, sans-serif'
   c.fillText(s,x,y,width)
 }
 function instructionDistance(g){
   if(g.arrived)return g.offset>39?'Closest road':'Arrived'
   return g.nextTurn===2||g.distance<9&&g.nextTurn!==3?'Now':distance(g.distance)
 }
 function cue(c,g){
   const turn=g.nextTurn
   bar(c,0,0,432,48,'#0b232b')
   bar(c,0,46,432,2,'#31746f')
   c.save();c.translate(32,24)
   c.strokeStyle=c.fillStyle='#82f0dd';c.lineWidth=5;c.lineCap='round';c.lineJoin='round'
   c.beginPath()
   if(g.arrived){
     c.moveTo(-11,0);c.lineTo(-3,9);c.lineTo(12,-9);c.stroke()
   }else if(turn===3){
     c.moveTo(-7,13);c.lineTo(-7,-13);c.stroke()
     c.lineTo(13,-6);c.lineTo(-7,1);c.closePath();c.fill()
   }else if(turn===2){
     c.moveTo(9,13);c.lineTo(9,-3);c.arc(0,-3,9,0,-PI,true)
     c.lineTo(-9,11);c.moveTo(-15,6);c.lineTo(-9,12);c.lineTo(-3,6);c.stroke()
   }else if(turn===1||turn===-1){
     c.scale(turn,1)
     c.moveTo(-9,13);c.lineTo(-9,1);c.quadraticCurveTo(-9,-6,-2,-6)
     c.lineTo(13,-6);c.moveTo(6,-13);c.lineTo(13,-6);c.lineTo(6,1);c.stroke()
   }else{
     c.moveTo(0,13);c.lineTo(0,-12);c.moveTo(-9,-4);c.lineTo(0,-13);c.lineTo(9,-4);c.stroke()
   }
   c.restore()
   const instruction=g.arrived?g.destination:turn===2?'Turn around':turn===3?'Destination':g.nextStreet||'Continue'
   caption(c,topLine,61,24,topLine.length>9?20:25,white,116,'left')
   caption(c,instruction,417,24,24,white,222)
 }
 function navigate(x,z,yaw,guide){
   const c=map.ctx,scale=.802
   bar(c,0,0,432,246,'#0b1721')
   const live=k.world?.live
   let near=-1,best=Infinity
   streets.length=0
   generation++;painted=0
   // Both opaque readout bars are drawn last. Avoid rasterizing the map
   // beneath them while preserving the original subpixel road coordinates.
   c.save();c.beginPath();c.rect(0,40,432,163);c.clip()
   c.translate(216,125);c.scale(scale,scale);c.translate(-x,-z)
   c.fillStyle='#24394c';c.strokeStyle='#112330';c.lineWidth=1.48
   if(live)for(const cell of live.values()){
     if(!inFrame(cell,x,z))continue
     const shape=lots(cell.data)
     c.fill(shape);c.stroke(shape)
     const roads=cell.data.r
     if(!roads)continue
     for(const r of roads){
       const a=r[0]*.1-x,b=r[1]*.1-z,u=r[2]*.1-x,v=r[3]*.1-z
       if(min(a,u)>287||max(a,u)< -287||min(b,v)>147||max(b,v)< -147)continue
       const dx=u-a,dz=v-b,t=clip(-(a*dx+b*dz)/(dx*dx+dz*dz||1))
       const d=(a+dx*t)**2+(b+dz*t)**2+(r[6]===1||r[6]===6?0:49)
       if(d<best&&k.world.plan?.streets?.[r[4]]){best=d;near=r[4]}
       streets.push(r)
     }
   }
   if(abs(x)<445&&z> -625&&z<390&&k.survey?.lots){
     for(const list of [k.survey.lots,k.survey.hero])if(list)for(const b of list){
       if(abs(b.x-x)>339||abs(b.z-z)>198)continue
       c.save();c.translate(b.x,b.z);c.rotate(-b.ry)
       c.fillRect(-b.w*.5+.7,-b.depth,b.w-1.4,b.depth-1.1)
       c.restore()
     }
   }
   c.lineCap='round';c.lineJoin='round'
   for(let pass=0;pass<3;pass++){
     c.beginPath()
     for(let j=0;j<streets.length;j++){
       const r=streets[j],kind=r[4]===near?2:r[6]===1?1:0
       if(pass!==kind)continue
       c.moveTo(r[0]*.1,r[1]*.1);c.lineTo(r[2]*.1,r[3]*.1)
     }
     c.strokeStyle=pass===2?'#d8b584':pass===1?'#537792':'#435d72'
     c.lineWidth=pass===2?8.51:pass===1?6.3:3.7
     c.stroke()
   }
   if(guide)trace(c,guide,x,z)
   c.restore()
   // A pair of street labels aligned to the actual neighbouring segments.
   let cross=-1,parallel=-1
   for(let i=0;i<streets.length;i++){
     const r=streets[i]
     if(r[4]===near||r[6]!==1)continue
     const dx=r[2]-r[0],dz=r[3]-r[1],vertical=abs(dz)>abs(dx)
     if(vertical?parallel>=0:cross>=0)continue
     const u=216+((r[0]+r[2])*.05-x)*scale,v=125+((r[1]+r[3])*.05-z)*scale
     if(vertical?u<52||u>378||abs(u-216)<64||abs(v-125)>84:v<67||v>193||u<72||u>357||abs(v-125)<25)continue
     const name=label(r[4]).replace(/ Street$/,' St').replace(/ Avenue$/,' Av')
     if(!name||name.length>16)continue
     if(vertical)parallel=r[4]
     else cross=r[4]
     c.save();c.translate(vertical?u-11:u,vertical?124:v-11)
     c.rotate(Math.atan2(dz,dx)+(dx<0?PI:0))
     text(c,name,0,0,16,'#c1d3dd',600)
     c.restore()
   }
   c.save();c.translate(216,125);c.rotate(yaw)
   c.fillStyle='#183844';c.strokeStyle='#09181f';c.lineWidth=3
   c.beginPath();c.arc(0,0,20,0,TAU);c.fill();c.stroke()
   c.fillStyle=guide?white:ice
   c.beginPath();c.moveTo(0,-19);c.lineTo(11,13);c.lineTo(0,8);c.lineTo(-11,13);c.closePath();c.stroke();c.fill()
   c.restore()
   if(guide)cue(c,guide)
   else{
     bar(c,0,0,432,41,'#0a131c')
     bar(c,0,40,432,2,'#385965')
     text(c,'MANHATTAN',18,21,20,white,600,'left')
     text(c,'NEW YORK',414,21,18,ice,600,'right')
   }
   c.save();c.translate(404,70);c.fillStyle='#0a131c'
   c.beginPath();c.arc(0,0,18,0,TAU);c.fill();c.rotate(-compass)
   c.fillStyle=warm;c.beginPath();c.moveTo(0,-15);c.lineTo(-4,-8);c.lineTo(4,-8);c.fill()
   text(c,'N',0,3,15,white,600);c.restore()
   bar(c,0,203,432,43,'#09131c')
   bar(c,0,203,432,2,'#40555d')
   // The nearest hand covers the lower left of the glass during a
   // steering handoff. Keep the route name and distance clear of it.
   if(guide&&!guide.arrived){
     c.beginPath();c.arc(66,225,7,0,TAU);c.strokeStyle=warm;c.lineWidth=3;c.stroke()
     caption(c,guide.destination||label(near),94,225,22,white,202,'left')
     caption(c,bottomLine,415,225,21,warm,105)
   }else if(guide?.offset>39)caption(c,bottomLine,229,225,24,warm,270,'center')
   else caption(c,label(near)||'Manhattan',229,225,24,white,270,'center')
   map.texture.needsUpdate=true
 }
 function power(on){d.mesh.visible=map.mesh.visible=on}
 return {update,power,service,prepareMeter,cancelMeter}
}

// The traffic view is supplied by the driving camera. Crop a central
// stripe of the wide rear target and flip U once for the mirror's handedness.
// Neither a second render nor ownership of the shared texture belongs here.
const rearPose=[-.044,1.245,-.493,.056,-.244,.002]
function rearPane(k,texture){
 const {T}=k,w=.228,h=.054,r=.012
 const xyz=[],uv=[],idx=[],n=6
 const u=.21,v=u*3*h/w
 for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*PI*.5
   const x=(j===0||j===3?1:-1)*(w*.5-r)+r*cos(a)
   const y=(j<2?1:-1)*(h*.5-r)+r*sin(a)
   xyz.push(x,y,.0177)
   uv.push(.5-u*2*x/w,.445+v*2*y/h)
   const q=j*(n+1)+i
   if(q>1)idx.push(0,q-1,q)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const m=new T.MeshBasicMaterial({map:texture,color:0xd2e0e3})
 k.inMotion?.(m)
 const pane=new T.Mesh(g,m)
 pane.name='GT • live interior mirror'
 const [x,y,z,pitch,yaw,roll]=rearPose
 pane.position.set(x,y,z);pane.rotation.set(pitch,yaw,roll,'YXZ')
 return pane
}

window.CityTouringCabin=function(k){
 const {T}=k,group=new T.Group()
 group.name='GT • touring cabin';group.visible=false
 let ready=false,disposed=false,skin,wheel,driver,hands,rig,telemetry,rear,cockpit=false
 const neck=new T.Vector3(eyeX,.954,.056)
 let gaze=0,nod=0,lean=0,external=false,strike=0
 function* assemble(){
   skin=cabinSurface(k)
   const b=forms(T,skin.material)
   yield
   fascia(b);yield
   yield* upholstery(b)
   if(window.CityCabinTrim)yield* window.CityCabinTrim(b,k)
   group.add(yield* b.staticTrim());yield
   steering(b);yield
   wheel=b.mesh('GT • hand stitched wheel')
   const axle=new T.Group()
   axle.name='GT • steering column'
   axle.position.set(eyeX,wheelY,wheelZ)
   axle.rotation.x=wheelTilt;axle.add(wheel);group.add(axle)
   yield
   driver=occupant(b,group);yield
   rig=armRig(T,skin.material.uniforms)
   hands=yield* grips(b,group,rig);yield
   telemetry=displays(k,group,skin.material)
   if(telemetry&&(k.initialGame?.mode==='taxi'||k.initialGame?.mode==='tour')){
     while(!telemetry.prepareMeter())yield
   }
   ready=group.visible=true
 }
 const job=assemble()
 function build(budget=4){
   if(ready||disposed)return ready
   const start=performance.now()
   do{if(job.next().done)break}while(performance.now()-start<budget)
   return ready
 }
 function setRear(texture){
   if(disposed||!texture&&!rear)return
   if(!rear){
     rear=rearPane(k,texture)
     group.add(rear)
   }
   rear.material.map=texture||null
   rear.visible=cockpit&&!!texture
 }
 function update(s){
   if(!ready)return
   const steering=s.steer||0
   wheel.rotation.z=steeringRack(steering)
   const parked=!!s.parked
   cockpit=!!s.cockpit&&!parked
   driver.visible=!external&&!cockpit&&!parked
   hands.visible=!parked&&(cockpit||!external)
   if(driver.visible){
     // Look through the corner with a little lag, then settle back on
     // the straight. Rotate about the collar so the neck stays planted.
     const t=s.time||0,motion=clip(abs(s.speed||0)*.27)
     const tilt=clip(s.accel||0,-8,6)*.0056
     const blend=1-Math.exp(-7.8*clip(s.dt??1/60,0,.09))
     gaze+=blend*(steering*(.244+.205*motion)+.021*sin(1.097*t)+.011*sin(2.27*t)-gaze)
     nod+=blend*(tilt-.018+.009*sin(1.63*t)-nod)
     lean+=blend*(.143*motion*steering-.22*(s.roll||0)+.007*sin(.982*t)-lean)
     driver.rotation.set(nod,gaze,lean,'YXZ')
     driver.position.copy(neck).applyQuaternion(driver.quaternion).negate().add(neck)
   }else if(parked)gaze=nod=lean=0
   telemetry?.power(!parked)
   telemetry?.service(s)
   skin.material.uniforms.service.value.set(+!!s.taxi,k.daylight?.day??1)
   if(rear)rear.visible=cockpit&&!!rear.material.map
   skin.hinge(s)
   skin.material.uniforms.lamps.value=s.headlights?1:0
   if(!parked)rig.update(wheel.rotation.z,s)
   else {
     if(s.hornSerial||s.hornStroke)rig.park(s)
     skin.material.uniforms.gripAxis.value.set(0,0,0,0)
   }
   strike=parked?0:rig.impulse()
   if(k.sun?.target)skin.sun.copy(k.sun.position).sub(k.sun.target.position).normalize()
   if(cockpit||s.tour)telemetry?.update(s)
 }
 function dispose(){
   if(disposed)return
   disposed=true;ready=group.visible=false
   telemetry?.cancelMeter()
   job.return();group.removeFromParent()
   group.traverse(o=>{
     if(!o.isMesh)return
     o.geometry.dispose()
     if(o.material===skin?.material)return
     if(o!==rear)o.material.map?.dispose()
     o.material.dispose()
   })
   group.clear();skin?.material.dispose();skin?.tooth.dispose()
 }
 // A full articulated driver takes over outside. Keep the near-field
 // rig running so their steering targets match the first-person grip.
 function actor(active){external=!!active}
 function grip(side,out){return rig?out.copy(rig.arms[side<0?0:1].wrist):null}
 function release(side){return rig?rig.arms[side<0?0:1].release:0}
 function prepareMeter(){return ready&&!!telemetry?.prepareMeter()}
 function cancelMeter(){if(ready)telemetry?.cancelMeter()}
 return {group,get ready(){return ready},build,update,setRear,actor,grip,release,prepareMeter,cancelMeter,impulse:()=>ready?strike:0,dispose}
}
})()
