'use strict'
// Fine relief on plain architectural geometry. This uses the existing
// stone scan and trades the anonymous two floats of UV for four shorts
// of edge distance, so no extra vertex memory or triangles are required.
window.CityFinish=function(k,mat){
 const T=k.T
 if(k.eco||!k.renderer?.capabilities.isWebGL2)return
 k.edgeScale=512
 const strength=k.patina={value:new URLSearchParams(location.search).has('plainEdges')?0:1}
 const weather=k.weathering={value:new URLSearchParams(location.search).has('cleanStone')?0:1}
 mat.name='Paint, concrete and dressed stone'
 mat.customProgramCacheKey=()=> 'Manhattan trims 4'
 let ground
 function field(){
   if(ground)return ground
   const raw=k.height?.field
   let buffer=new Uint16Array(1),grid=new T.Vector4(0,0,1,1)
   if(raw){
     buffer=new Uint16Array(raw.values.length)
     const half=T.DataUtils.toHalfFloat
     for(let i=0;i<buffer.length;i++)buffer[i]=half(.01*raw.values[i])
     grid.set(raw.X-raw.D*.5,raw.Z-raw.D*.5,1/(raw.D*raw.W),1/(raw.D*raw.H))
   }
   const tex=new T.DataTexture(buffer,raw?.W||1,raw?.H||1,T.RedFormat,T.HalfFloatType)
   tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
   tex.name='Grade for weathering'
   mat.addEventListener('dispose',()=>tex.dispose())
   return ground={edgeGrade:{value:tex},edgeGrid:{value:grid}}
 }
 mat.onBeforeCompile=s=>{
    const uniforms=k.shared?.wallScans?.uniforms
    if(!uniforms?.cwMineral)return
    Object.assign(s.uniforms,field(),{edgeWear:weather,edgeMix:strength,edgeScan:uniforms.cwMineral,edgeReady:uniforms.cwMineralReady})
    const both='varying vec4 edges; varying float aboveGrade; varying float bond;\n'
    s.vertexShader=both+'attribute vec4 mitre; uniform sampler2D edgeGrade;uniform vec4 edgeGrid;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      // A zero side is implicit on every kit corner. Hand-identified
      // survey walls store their course type there (see farFaces).
      float key=min(mitre.x,mitre.z);
      bool marked=key>=1.&&key<=2.&&min(mitre.y,mitre.w)==131.&&abs(normal.y)<.005;
      bond=marked?key:0.;
      edges=mitre*(1./512.);
      if(marked)edges*=step(vec4(key,131.,key,131.)+.5,mitre);
      vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
      aboveGrade=wp.y-textureLod(edgeGrade,(wp.xz-edgeGrid.xy)*edgeGrid.zw,0.).r;
    `)
    s.fragmentShader=both+'uniform sampler2D edgeScan; uniform float edgeReady,edgeMix,edgeWear;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 size=edges.xy+edges.zw;
      float longest=max(size.x,size.y),shortest=min(size.x,size.y);
      float rangeToEye=length(vViewPosition);
      // Surface-space gradients are evaluated before any varying branch.
      vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
      vec2 mx=dFdx(edges.xy),my=dFdy(edges.xy);
      vec2 fp=max(vec2(.0001),abs(mx)+abs(my));
      vec3 worldP=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 WN=normal*mat3(viewMatrix);
      vec2 plan=abs(WN.y)>.77?worldP.xz:vec2(abs(WN.z)>abs(WN.x)?worldP.x:worldP.z,worldP.y);
      // Break the phase on parallel risers, sills and set-backs. A
      // single plane on all steps casts the same stain through the flight.
      vec2 stepped=abs(WN.z)>abs(WN.x)?worldP.xy+worldP.z*vec2(.816,-.341):
                                               worldP.zy+worldP.x*vec2(-.817,.342);
      plan=mix(plan,stepped,(1.-smoothstep(.45,.78,abs(WN.y)))*edgeWear);
      vec2 ddx=dFdx(plan),ddy=dFdy(plan);
      float reach=(1.-smoothstep(130.,390.,rangeToEye))*edgeMix;
      if(reach>0.&&shortest>.004){
        float high=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
        float low=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
        float stone=smoothstep(.065,.31,high)*(.36+.64*smoothstep(.17,.78,low/(high+.002)));
        float scaleMask=smoothstep(.19,.92,shortest)*smoothstep(.42,1.02,longest);
        float fine=1.-smoothstep(.022,.124,max(length(ddx),length(ddy)));
        float patina=0.;
        vec2 micro=vec2(0.);
        if(edgeReady>.5&&longest>.3){
          const mat2 twist=mat2(.895,.446,-.446,.895);
          vec4 vein=textureGrad(edgeScan,twist*plan*.682,twist*ddx*.682,twist*ddy*.682);
          vec4 broad=textureGrad(edgeScan,plan*.147,ddx*.147,ddy*.147);
          vec2 mask=vec2(.177,.035);
          vec4 runs=textureGrad(edgeScan,(plan+vec2(.38,.91))*mask,ddx*mask,ddy*mask);
          vec3 signal=vec3(.299,.587,.114);
          float l=dot(vein.rgb,signal);
          micro=(vein.rb-l)*.51+vec2(broad.r-broad.g,broad.b-broad.g)*.158;
          float stroke=dot(broad.rgb,signal)-.5;
          float line=dot(runs.rgb,signal)-.5;
          float large=(.29+.71*scaleMask)*(stroke*.48+(broad.a-.5)*.31);
          patina=large+(l-.5)*(.36+.35*stone)*fine+line*(.05+.27*(1.-abs(WN.y)));
          if(edgeWear>0.){
            // A water line near grade, ash trapped beneath projecting
            // caps and pale salt deposits on the drying side of a run.
            // All scales refer to the same world-space aggregate scan.
            float wall=1.-smoothstep(.19,.78,abs(WN.y));
            float gain=reach*edgeWear*(.20+.80*stone)*(.17+.74*smoothstep(.12,.44,shortest));
            float mineral=vein.a-.5,drip=runs.a-.5;
            float baseHeight=aboveGrade+stroke*.317+line*.22+(broad.a-.5)*.49;
            float splash=(1.-smoothstep(.10,.88,baseHeight))*smoothstep(-.3,.03,aboveGrade);
            float tail=.27+.73*smoothstep(.025,.24,size.y);
            float topEdge=(1.-smoothstep(.002,.092+fp.y,edges.w))*
                          min(1.,.082/fp.y)*smoothstep(.154,.48,size.y);
            float wake=smoothstep(.034,.177,-line*.92-drip*.68-stroke*.46);
            float stain=wall*(wake*(.073+.098*splash+.107*topEdge)+
                     topEdge*(.061+.071*wake)+splash*(.076+.113*abs(mineral)));
            float salts=smoothstep(.116,.303,mineral+stroke*.5+line*.85)*(splash+.17)*wall;
            // Temper the red of aged material. Leave the underlying
            // albedo intact on almost-black ironwork and coloured signs.
            float y=dot(diffuseColor.rgb,signal);
            vec3 layer=diffuseColor.rgb;
            float antique=smoothstep(.048,.205,high-low)*smoothstep(.053,.24,low/(high+.01));
            layer=mix(layer,vec3(y),antique*(.093+.123*splash));
            layer*=1.-stain*vec3(.85,.92,1.032);
            layer+=salts*(.016+.15*y)*vec3(1.,.951,.858);
            layer*=1.+clamp((l-.5)*.72*fine+stroke*.415+
                    (broad.a-.5)*.288+mineral*.111+line*.093,-.27,.285)*
                    vec3(.91,1.,1.076)*tail;
            diffuseColor.rgb=mix(diffuseColor.rgb,layer,gain);
            micro+=gain*((vein.rb-l)*twist*.45+vec2(broad.r-broad.g,broad.b-broad.g)*.24);
            roughnessFactor+=gain*((.5-l)*.26-stain*.17);
          }
        }
        float damp=1.-smoothstep(.0,.95,aboveGrade+patina*.31);
        damp*=smoothstep(-.44,-.06,aboveGrade)*(.15+.85*(1.-abs(WN.y)));
        float wet=damp*(.066+.22*stone+.081*(1.-smoothstep(.0,.154,aboveGrade)));
        diffuseColor.rgb*=1.+reach*(clamp(patina,-.39,.37)*(.26+.74*stone)-wet*vec3(.91,1.,1.18));
        roughnessFactor=clamp(roughnessFactor+reach*(.115*stone+.12*patina-.14-.205*wet),.325,.975);
        // Only exposed survey masonry, keeping the original paint,
        // weathering and projected scan. Stagger the head joints and
        // filter both mortar and relief over the actual pixel footprint.
        vec2 cutNormal=vec2(0.);
        if(bond>.5&&rangeToEye<110.){
          bool clay=bond<1.5;
          vec2 moduleWH=clay?vec2(.215,.069):vec2(1.073,.537);
          vec2 q=vec2(edges.x,worldP.y)/moduleWH;
          vec2 blur=fp/moduleWH;
          float fade=(1.-smoothstep(.29,1.15,max(blur.x,blur.y)))*
                      (1.-smoothstep(72.,110.,rangeToEye))*reach;
          q.x+=.5*mod(floor(q.y),2.);
          vec2 cell=floor(q);
          vec3 hash=fract(vec3(cell.xyx)*vec3(.10731,.10319,.11297));
          hash+=dot(hash,hash.yzx+29.78);
          vec2 tile=fract((hash.xx+hash.yz)*hash.zy)-.5;
          vec2 d=fract(q)-.5;
          vec2 line=(.5-abs(d))*moduleWH;
          float gap=clay?.0049:.0058;
          vec2 halfPixel=max(fp*.5,vec2(.00063));
          vec2 seam=clamp((gap+halfPixel-line)/(2.*halfPixel),0.,1.);
          seam=min(seam,vec2(gap)/halfPixel);
          float mortar=max(seam.x,seam.y);
          float tone=tile.x*(clay?.272:.122);
          vec3 body=diffuseColor.rgb;
          vec3 hue=vec3(1.+tone)+tile.y*vec3(.063,-.028,-.072);
          vec3 lime=clay?mix(body,vec3(.238,.202,.169),.536):body*.414;
          diffuseColor.rgb=mix(body,mix(body*hue,lime,mortar),fade);
          vec2 lip=1.-smoothstep(vec2(.0),halfPixel+.005,abs(line-gap));
          cutNormal=sign(d)*lip*min(vec2(1.),.0026/halfPixel)*fade*.53;
        }
        // Roll the normal through the light along timber edges and stone
        // arrises. Distances are in metres, with pixel integration beyond
        // a few metres. The contact planes keep their surveyed positions.
        float det=mx.x*my.y-mx.y*my.x;
        if(abs(det)>1.e-11&&rangeToEye<138.){
          float radius=min(.014,.122*shortest)*(.52+.48*stone);
          vec2 local=min(edges.xy,edges.zw);
          vec2 lip=1.-smoothstep(vec2(0.),radius+.47*fp,local);
          lip*=clamp(1.45*radius/fp,vec2(0.),vec2(1.));
          vec2 bevel=sign(edges.xy-edges.zw)*lip*.815;
          // Rubbed paint at exposed corners and across stair nosings.
          float rub=max(lip.x,lip.y)*edgeWear*reach*(.74+.26*fine);
          diffuseColor.rgb+=rub*vec3(1.,.965,.88)*(.004+.084*stone*low);
          roughnessFactor=max(.292,roughnessFactor-.19*rub);
          // Subpixel edges and nearly collapsed triangles can produce
          // a zero Jacobian column even with a usable UV determinant.
          vec3 S=(dx*my.y-dy*mx.y)*sign(det);
          vec3 B=(dy*mx.x-dx*my.x)*sign(det);
          S*=inversesqrt(max(dot(S,S),1.e-19));
          B*=inversesqrt(max(dot(B,B),1.e-19));
          vec2 nudge=(bevel+cutNormal+micro*(.33+.61*stone)*fine)*reach*(1.-smoothstep(72.,138.,rangeToEye));
          vec3 perturbed=normal+S*nudge.x+B*nudge.y;
          float mag=dot(perturbed,perturbed);
          if(mag>.04&&mag<6.25)normal=perturbed*inversesqrt(mag);
        }
      }
    `)
 }
}
