// Public plaza fountains. Geometry and reflections in each district's
// local XZ frame, one water batch, one transparent batch, no scene copy.
// WET's Revson ring, Performance Structures
// https://performancestructures.com/fountain.html
// Fifth Avenue, Fluidity's circular lens and bronze perimeter nozzles
// https://www.metmuseum.org/press-releases/plaza-opening-2014-news
// Columbus Circle, OLIN's concentric ledges and inward arcing jets
// https://theolinstudio.com/projects/columbus-circle/
;(()=>{
 const {PI,sin,cos}=Math,tau=PI*2
 const revson=`
   // Three walls around Josie Robertson Plaza. The Opera House is the
   // western wall, returned columns belong to Koch and Geffen halls.
   float west=(55.9+p.x)/max(.001,-axis.x);
   float transverse=(25.6-sign(axis.y)*p.y)/max(.001,abs(axis.y));
   float h=west*slope, z=abs(p.y+west*axis.y);
   if(z<34.8 && h<29.6){
      float bay=abs(mod(z+5.05,10.1)-5.05);
      float arch=24.815+sqrt(max(0.,4.445*4.445-bay*bay));
      vec3 glass=mix(vec3(.038,.032,.029),vec3(.098,.089,.08),smoothstep(4.3,6.1,h));
      glass=mix(glass,vec3(.021,.022,.026),step(.907,fract(h/3.19)));
      if(h<arch && bay<4.51 && z<25.22) mirror=glass;
      else mirror=vec3(.514,.441,.354);
      #ifdef CITY_LIGHT_CLOCK
        vec3 hall=h<arch&&bay<4.51?vec3(.28,.144,.073)*(.56+.44*sin(h*.586)):vec3(.237,.173,.111);
        mirror=mix(mirror,hall,nxCycle.y);
      #endif
   }
   float side=abs(p.x+axis.x*transverse),H=transverse*slope;
   if(side<33. && H<25.5 && transverse<west){
      float pillar=abs(fract(axis.y>.0?side/7.22+.5:side/6.418)-.5);
      mirror=(pillar<.089 || H>21.48)?vec3(.51,.466,.374):vec3(.057,.053,.051);
      if(H<21.8 && fract(H/4.8)<.14) mirror*=.41;
      #ifdef CITY_LIGHT_CLOCK
        mirror=mix(mirror,(pillar<.089||H>21.48)?vec3(.175,.136,.102):vec3(.084,.059,.037),nxCycle.y);
      #endif
   }
   float ledgeHit=span+sqrt(max(0.,38.31-miss*miss));
   if(ledgeHit*slope>.368 && ledgeHit*slope<.652) mirror=vec3(.046,.039,.033);
   if(miss<4.91 && span>0.){
      // The brightest crest lags the high-pressure cue by about 1.3 s.
      float lift=smoothstep(-.029,.28,cos(.616*(sec-1.3)-.77));
      float limit=1.65+7.62*lift*(1.-smoothstep(1.5,2.26,miss));
      float jet=.657+.331*cos(span*17.+a*2.61+sec*7.);
      float veil=(1.-smoothstep(3.75,4.91,miss))*(1.-smoothstep(limit-.42,limit+.47,span*slope));
      mirror=mix(mirror,vec3(.684,.736,.781),jet*veil);
      #ifdef CITY_LIGHT_CLOCK
        mirror*=1.-nxCycle.y*jet*veil*vec3(.51,.409,.294);
      #endif
   }
   float plume=1.-smoothstep(1.8,3.9,d);
   foam=(.41*plume+.27*exp(-3.7*abs(d-3.97)))*bubble;
   edge=6.41-d;
   base=vec3(.018,.022,.024);
   float lamp=fract(atan(p.y,p.x)*7.63944+.5)-.5;
   float fixture=length(vec2(min(abs(d-2.617),abs(d-4.729)),lamp*.82));
   base+=vec3(.45,.433,.397)*(1.-smoothstep(.035,.149,fixture));
   #ifdef CITY_LIGHT_CLOCK
     base+=nxCycle.x*vec3(.226,.29,.347)*exp2(-5.8*fixture);
   #endif
 `
 const koch=`
   // Up the museum steps in local -Z. The recesses and window arches
   // break up the pale stone. Two pools share the same reflected bays.
   float hit=(15.96+p.y)/max(.001,-axis.y);
   float lateral=abs(p.x+hit*axis.x),h=hit*slope;
   if(lateral<82. && h<21.94){
     float bay=abs(mod(lateral+4.89,9.78)-4.89);
     float book=1.-smoothstep(.0,.145,abs(fract(h/1.37)-.5));
     float frame=step(4.1,bay);
     float arch=13.23+sqrt(max(0.,3.17*3.17-bay*bay));
     mirror=vec3(.398,.328,.267)*(.926+.084*book+.21*frame);
     if(h>5.72 && h<arch && bay<3.17) mirror=vec3(.047,.056,.058)+.022*book;
     if(h>18.4 && h<19.48)mirror*=.56;
   }
   // Reflected arc over the axis of the domed granite floor.
   float dist=length(p+axis*max(0.,span));
   float c=clamp(1.-dist/6.55,0.,1.);
   float gap=abs(span*slope-9.61*c*(1.-c));
   float nozzle=.5+.5*sin(atan(p.y,p.x)*48.+a);
   float arc=(1.-smoothstep(.02,.678,gap))*nozzle;
   mirror=mix(mirror,vec3(.661,.714,.766),arc*.37);
   edge=7.47-max(abs(p.x),abs(p.y));
   base=vec3(.009,.015,.015);
   float spill=1.-smoothstep(.32,2.246,d);
   float wash=sin(d*41.-sec*8.179+1.167*a+1.448*b);
   mirror*=.779+.089*a+.054*b+.054*wash;
   mirror+=.045*pow(max(0.,wash),7.)*max(0.,a);
   float splash=exp(-1.17*d)*(.796+.194*sin(19.27*d-7.21*sec+3.23*b));
   float heel=exp(-14.2*abs(d-6.51))*smoothstep(-.29,.52,nozzle);
   foam=.553*spill*bubble+.054*abs(wave)*(.75+.25*bubble)+splash*.456+.244*heel;
   mirror+=vec3(.103,.115,.13)*heel;
   if(d>6.91)base*=.464;
 `
 const columbus=`
   // The shoulder of Deutsche Bank Center, tree line and monument.
   float h=distSky*slope;
   if(q.x< -31. && abs(q.y)<45.){
      float grid=step(.86,fract(h/4.26))+step(.853,fract(q.y/5.8));
      mirror=vec3(.044,.085,.118)+grid*vec3(.052,.049,.042);
   }
   float profile=span*slope;
   if(span>0. && profile<23.1 && miss<(profile<5.?3.18:profile<8.?1.94:.827)){
      mirror=profile<8.?vec3(.203,.145,.118):vec3(.318,.267,.238);
   }
   float ledge=mod(d-18.5,2.31);
   float drop=1.-smoothstep(.026,.364,abs(ledge-2.26));
   float splash=1.-smoothstep(.053,.41,min(abs(d-19.26),abs(d-19.58)));
   float arc=abs(fract(atan(p.y,p.x)*3.274)-.5);
   float impactAngle=atan(p.y,p.x);
   if(impactAngle<0.)impactAngle+=6.283185;
   vec2 ends=impactAngle<1.92?vec2(.266,1.654):impactAngle<3.89?vec2(2.186,3.624):vec2(4.156,6.017185);
   float nozzle=(impactAngle-ends.x)*34./(ends.y-ends.x);
   float r=mod(floor(nozzle+.5),2.)>.5?19.26:19.58;
   float dist=length(vec2(fract(nozzle+.5)-.5,d-r));
   float crown=1.-smoothstep(.063,.527,dist);
   float wavefront=sin(dist*46.12-9.2*sec+a);
   foam=(.216*splash*(1.-arc)+.215*drop+.324*crown)*(.823*bubble+.157*wavefront);
   edge=25.53-d;
   base=vec3(.016,.019,.017);
   float lamp=fract(nozzle+.5)-.5;
   if(d>18.53&&d<20.87)base+=vec3(.57,.481,.32)*(1.-smoothstep(.065,.214,length(vec2(ledge-1.375,lamp*1.33))));
   if(d<18.53){
      // The new inner apron is quiet water over dark stone, not another
      // repeat of the illuminated landing ledge.
      foam*=smoothstep(17.92,18.57,d);
      edge=min(edge,d-14.86);
      base+=.004*vec3(fine.x*bubble);
   }
   
 `
 function surface(k,b,id){
   const {T}=k
   const m=new T.MeshStandardMaterial({color:0x363838,roughness:.197,metalness:.11,side:T.DoubleSide})
   m.userData.noShadow=true
   m.userData.localWater=true
   m.name='plaza · '+id
   m.customProgramCacheKey=()=>'plaza-water-'+id
   m.onBeforeCompile=s=>{
      k.night?.clock(s)
      s.uniforms.clockPW=k.time
      s.uniforms.headingPW={value:new T.Vector2(cos(b.ry),sin(b.ry))}
      s.vertexShader='varying vec3 sitePW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsitePW=vec3(uv,position.y);')
      s.fragmentShader='varying vec3 sitePW; uniform vec2 headingPW; uniform float clockPW;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=sitePW.xy;
        float d=length(p),sec=clockPW;
        float a=sin(dot(p,vec2(6.77,-4.63))+sec*2.058);
        float b=cos(dot(p,vec2(8.56,9.3))+a*.731-sec*2.739);
        float wave=sin(21.84*d-sec*7.+a*1.292+b);
        float wave2=cos(32.1*d-sec*9.017-a*.74+b);
        float impact=${id==='revson'?'abs(d-2.7)':id==='koch'?'d*.56':'abs(d-19.41)'};
        float wake=1.-smoothstep(.06,2.532,impact);
        vec2 fine=vec2(sin(p.x*29.+sec*4.98+b),cos(p.y*33.+p.x*11.5-sec*5.76+a));
        vec2 motion=vec2(a,b)*(.012+.029*wake)+fine*(.007+.013*wake)
                   +p/max(.1,d)*(wave+.46*wave2)*(.006+.058*wake);
        vec3 dir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        dir.xz=mat2(headingPW.x,headingPW.y,-headingPW.y,headingPW.x)*dir.xz;
        vec3 N=normalize(vec3(motion.x,1.,motion.y)),ray=reflect(-dir,N);
        vec2 axis=normalize(ray.xz+vec2(.000001));
        float slope=max(.001,ray.y/max(.002,length(ray.xz)));
        float span=-dot(p,axis),miss=length(p+span*axis);
        float distSky=span+sqrt(max(.01,56.*56.-miss*miss));
        vec2 q=p+axis*distSky;
        float t=atan(q.x,q.y)*8.;
        float gate=sin(t*4.1)+.481*sin(t*9.7)+.21*sin(t*27.5);
        vec3 sky=mix(vec3(.578,.707,.806),vec3(.23,.387,.598),smoothstep(.13,.828,ray.y));
        vec3 tree=mix(vec3(.014,.024,.017),vec3(.092,.136,.055),.51+.46*gate);
        float windows=step(.69,fract(t*2.76))+step(.777,fract(distSky*slope*.286));
        vec3 skyline=mix(vec3(.128,.123,.112)+.073*windows,sky,smoothstep(.458,.539,ray.y-.178*gate));
        vec3 mirror=mix(tree,skyline,smoothstep(.119,.163,ray.y-.044*gate));
        #ifdef CITY_LIGHT_CLOCK
          mirror=mix(mirror,mirror*vec3(.047,.069,.105)+.027*windows,nxCycle.y);
        #endif
        float foam=.0,edge=.0;
        float bubble=.867+.272*fine.x*fine.y+.429*wave+.24*wave2;
        vec3 base;
        {
          ${id==='revson'?revson:id==='koch'?koch:columbus}
        }
        float fres=pow(1.-clamp(dot(N,dir),0.,1.),3.);
        float gleam=pow(max(0.,dot(ray,normalize(vec3(-.41,.81,.466)))),354.);
        vec3 colorPW=mix(base,mirror,.298+.688*fres)+min(vec3(.071),outgoingLight*.247);
        colorPW+=gleam*.54+max(0.,wave*wave2)*wake*.065;
        colorPW*=.633+.367*smoothstep(0.,.346,edge);
        outgoingLight=mix(colorPW,vec3(.763,.797,.822),clamp(foam,.0,.935));
        #ifdef CITY_LIGHT_CLOCK
          outgoingLight*=1.-nxCycle.y*(${id==='revson'?'.28':'.497'});
        #endif
        ${id==='columbus'?`
        // A thin vertical sheet spills over each ledge. The broad
        // reflections on the treads break into fine ribs as it falls.
        if(abs(inverseTransformDirection(normal,viewMatrix).y)<.631){
           float turn=atan(p.y,p.x)*19.68;
           float dy=sitePW.z*6.419;
           float theta=sin(turn*61.33+sin(turn*29.+1.11*dy)+.95*dy);
           float pulp=sin(turn*12.73+dy*3.05+sec*6.863);
           float fil=sin(turn*108.756+1.38*pulp+dy);
           float soften=1.-smoothstep(.018,.082,fwidth(turn));
           float pearl=.214+.045*pulp+soften*(.084*theta+.059*fil);
           outgoingLight=vec3(.031,.036,.038)+max(.0,pearl)*vec3(.527,.563,.607);
        }
        `:''}
        #include <opaque_fragment>
      `)
   }
   return m
 }
 // The Revson rings have independently modulated pumps. Evaluate a
 // parcel at its launch time, so a pressure cut travels up each stream.
 // For launch speed v = sqrt(2 g H) * speed and age t * sqrt(8 H/g),
 // the vertical displacement is 4 H t (speed - t). The water and its
 // airborne droplets use that same trajectory. No particle simulation.
 function revsonSpray(k,b,m){
   m.onBeforeCompile=s=>{
     k.night?.clock(s)
     s.uniforms.clockPW=k.time
     s.uniforms.headingPW={value:new k.T.Vector2(cos(b.ry),sin(b.ry))}
     const decl='uniform float clockPW;varying vec3 phasePW;varying vec3 sprayPW;varying float heightPW;\n'
     s.vertexShader=decl+`
       uniform vec2 headingPW;
       float releasePW(float instant,float angle,float height){
         float cue=height>5.?(.094+.753*smoothstep(-.018,.281,cos(.616*instant-.77))):
                   height>2.74?(.227+.493*smoothstep(-.659,.826,cos(.862*instant+2.58))):
                   .648+.269*smoothstep(-.491,.947,cos(.539*instant-.108));
         float group=.049*cos(angle*8.+instant*2.31)+.051*sin(angle*3.-instant*1.81);
         return clamp(cue+group,.091,.995);
       }
     `+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        float sec=clockPW,angle=color.x,h=color.y;
        vec2 dir=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(angle),sin(angle));
        if(color.z>12.){
           // Released above the crown, drift sideways as the stream breaks up.
           float d=color.z-14.,seed=fract(angle*.371+h*7.482);
           float duration=.90305*sqrt(h);
           float t=.153+.847*fract(sec/(duration*.847)+seed);
           float age=t*duration,rate=releasePW(sec-age,angle,h);
           float rise=4.*h*t*(rate-t);
           float gust=.117+.283*age+.059*age*age;
           transformed.xz+=dir*d*t+vec2(cos(73.*seed),sin(91.*seed))*gust+vec2(.094,.052)*age;
           transformed.y+=max(-.15,rise);
           float radius=.012+.022*seed;
           transformed+=right*uv.x*radius+vec3(.0,uv.y*radius*(1.1+1.56*abs(rate-2.*t)),.0);
           phasePW=vec3(uv,13.);
           sprayPW=vec3(.0,.0,smoothstep(.12,.34,t)*(1.-smoothstep(rate-.181,rate,t)));
        }else if(color.z>8.){
           float t=fract(angle+sec*(1.376+.988*h)),phi=h*54.;
           float reach=t*(.241+.219*angle),radius=.023+.024*angle;
           transformed+=vec3(cos(phi)*reach,4.*(1.-t)*t*(.086+.257*h),sin(phi)*reach)
                     +right*uv.x*radius+vec3(0.,uv.y*radius*1.566,0.);
           phasePW=vec3(uv,10.);
           sprayPW=vec3(.0,.0,.786);
        }else{
           float t=uv.x,d=color.z,age=t*.90305*sqrt(h),emit=sec-age;
           float rate=releasePW(emit,angle,h);
           float rise=4.*h*t*(rate-t),u=clamp(t/rate,.0,1.);
           float bend=4.*u*(1.-u),fall=smoothstep(.342,.89,u);
           float flicker=sin(emit*9.806+angle*107.);
           transformed.y+=max(-.15,rise)-4.*h*t*(1.-t);
           vec2 plume=vec2(flicker,cos(emit*7.93+angle*61.17));
           transformed.xz+=(plume*(.019+.058*fall)+vec2(.065,.031)*age)*bend;
           vec3 tangent=vec3(dir.x*d,(rate-2.*t)*4.*h,dir.y*d);
           vec3 axis=cross(normalize(cameraPosition-transformed),tangent);
           // Keep both edges in order through the turn at the crest.
           // A flipped ribbon otherwise cuts diamonds into the falling veil.
           if(dot(axis,right)<.0)axis=-axis;
           // As a jet disintegrates, orient the airborne sheet to the
           // viewer. The narrow water core keeps its own tangent.
           vec3 across=mix(axis/max(.001,length(axis)),right,.653*fall);
           float width=.025+.033*bend+.075*fall+.039*sqrt(h*.1)*bend;
           transformed+=across*uv.y*width*(1.+.19*flicker);
           phasePW=vec3(u,uv.y,fract(angle*1.157+h*14.101)*7.3);
           sprayPW=vec3(emit,fall,smoothstep(.11,.258,rate));
        }
        heightPW=max(.0,transformed.y-position.y);
     `)
     s.fragmentShader=decl+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float t=phasePW.x,v=phasePW.y,p=phasePW.z;
        if(p>8.){
           float d=dot(phasePW.xy,phasePW.xy);
           diffuseColor=vec4(1.126,1.121,1.072,sprayPW.z*(1.-smoothstep(.046,.972,d)));
        }else{
           float age=sprayPW.x,fall=sprayPW.y;
           float wave=sin(age*24.7+p*27.3+v*.422);
           float streak=cos(age*63.82+p*61.+v*2.481)+.635*sin(age*138.926-p*27.7+v*5.67);
           float fleck=.564*cos(age*207.611+v*11.331+p*13.724)+.526*sin(age*112.167+v*9.3+p*23.);
           float spray=smoothstep(.06,.973,streak*.644+fleck+.222*wave);
           float edge=abs(v+.196*wave+.086*streak);
           float shaft=1.-smoothstep(.057,.348,abs(v+.02-.186*wave-.079*streak));
           float fringe=1.-smoothstep(.338,1.078,edge);
           float drop=smoothstep(.177,.969,t);
           float smoothJet=.093+.184*fringe+.163*shaft;
           float plume=.026+.071*fringe+.113*shaft+.246*spray;
           float alpha=mix(smoothJet,plume,drop)*smoothstep(.71,.976,sprayPW.z);
           alpha*=mix(1.,.169+.746*spray,fall);
           alpha*=1.-smoothstep(.591,1.087,edge);
           float glint=.534*spray+.404*shaft+.227*wave+.144*streak;
           vec3 water=mix(vec3(.277,.326,.359),vec3(1.29,1.307,1.309),clamp(.262+glint,.0,1.));
           diffuseColor=vec4(water,alpha);
        }
        #ifdef CITY_LIGHT_CLOCK
          // Warm white at the underwater fixture, then the softer blue
          // light of the plaza as the plume rises away from the basin.
          float high=smoothstep(.17,7.42,heightPW);
          vec3 falloff=mix(vec3(.737,.746,.768),vec3(.172,.245,.351),high);
          float sparkle=smoothstep(.871,1.27,diffuseColor.b);
          diffuseColor.rgb*=mix(vec3(1.),falloff*(.866+.224*sparkle),nxCycle.y);
        #endif
     `)
   }
   return m
 }
 // The vertex data is the free-fall parabola at nominal pressure. Gradual
 // changes in pressure scale its height but never lift its endpoints.
 // Width is applied normal to the projected streamline, keeping side-on and
 // head-on streams readable without tubes or camera-dependent CPU work.
 function plume(k,b,id){
   const {T}=k
   const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:false,transparent:true})
   m.forceSinglePass=true
   m.userData.noShadow=true
   m.name='plaza spray · '+id
   m.customProgramCacheKey=()=>'plaza-jet-'+id
   if(id==='revson')return revsonSpray(k,b,m)
   m.onBeforeCompile=s=>{
      k.night?.clock(s)
      s.uniforms.clockPW=k.time
      s.uniforms.headingPW={value:new T.Vector2(cos(b.ry),sin(b.ry))}
      s.vertexShader='uniform float clockPW;uniform vec2 headingPW;varying vec3 phasePW;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        float sec=clockPW;
        ${id==='koch'?`if(color.z>11.){
           // Microdroplets leave the falling half of each jet. Their
           // parabolas and the parent ribbons use the same pressure clock.
           float a=color.x,h=color.y,j=floor(color.z)-11.;
           float d=fract(color.z)-6.55;
           float seed=j*1.371+a*8.535;
           float t=fract(.527*seed+sec*(1.204+.232*sin(seed)));
           float spread=.5+.5*cos(3.463*seed);
           float q=.264+.734*t;
           float tempo=sec*.795;
           float rise=.945-.497*smoothstep(.27,.959,sin(tempo*.444-.74));
           float pressure=rise+.076*sin(a*4.+tempo)+.053*sin(a*2.-tempo*1.711)+.031*sin(tempo*1.33);
           vec2 tr=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(a),sin(a));
           float wobble=sin(7.572*seed+sin(sec*7.11+seed));
           float shear=wobble*(.062+.254*t)*(.46+.64*spread);
           transformed.xz+=tr*q*(d+.177*wobble*t)+vec2(tr.y,-tr.x)*shear;
           transformed.y+=4.*q*(1.-q)*(h*pressure+.144*wobble-.126*spread)-.077*q;
           vec3 v=vec3(tr.x*d,(1.-2.*q)*4.*h*pressure,tr.y*d);
           vec3 side=cross(normalize(cameraPosition-transformed),v);
           float radius=.0068+(.0135+.0155*spread)*sin(3.14159*t);
           transformed+=side/max(.001,length(side))*uv.x*radius+normalize(v)*uv.y*radius*1.891;
           phasePW=vec3(uv,10.+3.*sin(3.14159*t));
        }else`:''}
        if(color.z>8.){
           float t=fract(color.x+sec*(1.376+.988*color.y)),phi=color.y*54.;
           float radius=${id==='koch'?'(.012+.024*color.x)':'(.017+.015*color.x)'};
           float reach=t*${id==='koch'?'(.368+.394*color.x)':'(.21+.18*color.x)'};
           transformed+=vec3(cos(phi)*reach,4.*(1.-t)*t*${id==='koch'?'(.079+.449*color.y)':'(.085+.232*color.y)'},sin(phi)*reach)
                      +right*uv.x*radius+vec3(0.,uv.y*radius*1.566,0.);
           phasePW=vec3(uv,10.);
        }else{
           float t=uv.x,h=color.y,a=color.x,dr=color.z;
           float bend=t*(1.-t)*4.;
           ${id==='koch'?`
           // The ring rises and settles in unison. Mild cross-phase
           // variation leaves the converging jets readable at eye level.
           float tempo=sec*.795;
           float rise=.945-.497*smoothstep(.27,.959,sin(tempo*.444-.74));
           float pressure=rise+.076*sin(a*4.+tempo)+.053*sin(a*2.-tempo*1.711)+.031*sin(tempo*1.33);
           `:`
           float pressure=.96+.082*sin(sec*1.15+a*4.)+.041*cos(a*2.-sec*.741);
           `}
           float dotH=(1.-2.*t)*4.*h*pressure;
           vec2 tr=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(a),sin(a));
           vec3 tangent=vec3(tr.x*dr,dotH,tr.y*dr);
           vec3 axis=cross(normalize(cameraPosition-position),tangent);
           float speed=7.6+3.33*sin(a*13.);
           float flicker=sin(t*6.231-speed*sec+a*107.);
           transformed.y+=(pressure-1.)*h*bend;
           transformed.xz+=vec2(flicker,sin(sec*4.+t*2.+a*76.))*bend*${id==='koch'?'(.012+.047*t)':'.008'};
           float width=${id==='koch'?'(.026+.043*t+.048*t*t)':'(.018+.023*t)'};
           transformed+=axis/max(.001,length(axis))*uv.y*width*(1.+.164*flicker);
           phasePW=vec3(t,uv.y,a);
        }
      `)
      s.fragmentShader='uniform float clockPW;varying vec3 phasePW;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float t=phasePW.x,v=phasePW.y,p=phasePW.z;
        if(p>8.){
           float d=dot(phasePW.xy,phasePW.xy);
           ${id==='koch'? `
           float flick=clamp((p-10.)/3.,.0,1.);
           diffuseColor=vec4(.824,.873,.936,(.551+.255*flick)*(1.-smoothstep(.086,.926,d)));
           `:'diffuseColor=vec4(.881,.912,.982,.692*(1.-smoothstep(.16,.93,d)));'}
        }else{
           float u=t-clockPW*.587;
           float a=sin(u*61.+p*107.)+.612*cos(u*118.+p*26.+v*.621);
           a+=sin(u*236.171+v*3.61+p*11.446)*.168;
           float b=cos(u*47.+p*8.3+v*1.65);
           float edge=abs(v+.131*b);
           float rim=1.-smoothstep(.43,1.,edge);
           float core=1.-smoothstep(.036,.417,abs(v+.261+.296*a));
           float sparkle=smoothstep(.316,1.31,a+.38*b);
           float broken=smoothstep(-1.23,.372,a+1.35-1.58*t);
           float alpha=(.175+.368*rim+.32*core)*(.576+.424*broken);
           ${id==='koch'?`
           // Fast flow catches the sun in short glints. Average down
           // when a whole stream is only a couple of pixels across.
           float grad=fwidth(t);
           float detail=1.-smoothstep(.007,.029,grad);
           float tear=sin(187.*u+3.44*v+14.3*p)*.51+.42*cos(441.*u-11.73*p);
           float mist=smoothstep(.187,.823,t);
           float strand=smoothstep(.13,.417,abs(v+.32*tear-.16*a));
           float fold=sin(321.*u-11.46*v+5.72*p+.524*b);
           float flash=smoothstep(.292,.924,fold-.392*tear);
           float scatter=1.-smoothstep(.021,.813,abs(v-.343*tear-.116*b));
           float holes=smoothstep(-.326,.447,fold+.048*b+.247*tear-.21*a);
           alpha*=1.-strand*mist*(.47+.147*b);
           alpha+=mist*(.086+.192*detail*holes)*scatter*(.76+.34*tear);
           alpha*=.926+.074*fold-.45*detail*mist*(1.-holes);
           alpha=mix(.464*rim,alpha,.597+.403*detail);
           sparkle+=(.13*tear+.345*flash-.152)*(.38+.62*mist)*detail;
           core*=.723+.261*holes;
           edge+=.103*tear*mist*detail;
           `:''}
           float gloss=.752*sparkle+.63*core+.192*b;
           vec3 spray=mix(vec3(.234,.278,.309),vec3(1.19,1.23,1.286),clamp(gloss,0.,1.));
           diffuseColor=vec4(spray,alpha*(1.-smoothstep(.72,1.17,edge)));
        }
        #ifdef CITY_LIGHT_CLOCK
          diffuseColor.rgb*=mix(vec3(1.),vec3(.397,.503,.606),nxCycle.y);
        #endif
      `)
   }
   return m
 }
 function streams(k,m,id,near,sector){
   const T=k.T,P=[],U=[],C=[],I=[],rng=k.rng(id==='revson'?2009:id==='koch'?2014:2005)
   function pt(x,y,z,u,v,a,h,d){
      const i=P.length/3
      P.push(x,y,z);U.push(u,v);C.push(a,h,d)
      if(v===1&&u>0.)I.push(i-3,i-2,i,i-3,i,i-1)
   }
   function stream(a,r,R,y,Y,H,n,drops){
      const c=cos(a),s=sin(a)
      for(let j=0;j<=n;j++){
         const t=j/n,q=r+(R-r)*t,h=y+(Y-y)*t+4.*t*(1-t)*H
         pt(q*c,h,q*s,t,-1,a,H,R-r)
         pt(q*c,h,q*s,t,1,a,H,R-r)
      }
      if(!near)return
      const count=k.eco?Math.ceil(drops*.44):drops
      for(let j=0;j<count;j++){
         const b=tau*rng(),d=.05+rng()*(id==='koch'?.621:.231)
         const x=R*c+cos(b)*d,z=R*s+sin(b)*d,w=rng(),h=rng()
         const q=P.length/3
         for(const u of [-1,1])for(const v of [-1,1]){
            if(id==='koch'&&j>=count*.455){
               // Integer indexes this droplet, fraction carries exact
               // signed range in metres, shifted into the unit interval.
               P.push(r*c,y,r*s);U.push(u,v);C.push(a,H,11+j+R-r+6.55)
            }else if(id==='revson'&&j>0){
               P.push(r*c,y,r*s);U.push(u,v);C.push(a,H,14+R-r)
            }else{
               P.push(x,Y,z);U.push(u,v);C.push(w,h,10)
            }
         }
         I.push(q,q+1,q+3,q,q+3,q+2)
      }
   }
   if(id==='revson'){
      for(let [count,r,H,dr] of [[64,1,11.81,.37],[112,2.49,4.46,.753],[177,4.89,2.17,-.91]]){
         const n=near?count:count>>2
         for(let j=0;j<n;j++){
            const a=tau*j/n,h=H*(.79+.262*rng())
            stream(a,r,r+dr*(.674+rng()*.597),.074,.056,h,near?10:6,2)
         }
      }
   }else if(id==='koch'){
      const n=near?48:17
      for(let j=0;j<n;j++){
         const a=tau*j/n
         stream(a,6.455,.194+rng()*.56,.624,.547,2.478+.083*cos(a*3)+rng()*.105,near?24:9,18)
      }
   }else{
      const [lo,hi]=sector
      const n=near?33:13
      for(let j=0;j<n;j++){
         const a=lo+(hi-lo)*(j+1)/(n+1)
         stream(a,j%2?24.19:22.14,j%2?19.58:19.26,j%2?.758:.524,.277,(j%2?1.48:.83)+.209*cos(j*.289),near?15:6,9)
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(I);k.add(g,m);g.dispose()
 }
 window.PlazaWater=function(k,b,id){
    const {T}=k,state=k.shared.plazaWater||={}
    if(state[id])return state[id]
    const water=surface(k,b,id),spray=plume(k,b,id)
    function level(geometry,y){
       geometry.rotateX(-PI/2)
       const {uv,position:p}=geometry.attributes
       for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j),p.getZ(j))
       geometry.translate(0,y,0);k.add(geometry,water);geometry.dispose()
    }
    return state[id]={water,
      disk:(r,y,n)=>level(new T.CircleGeometry(r,n),y),
      square:(w,y)=>level(new T.PlaneGeometry(w,w),y),
      jets:(near,sector)=>streams(k,spray,id,near,sector)}
 }
})()
