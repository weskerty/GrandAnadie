'use strict'
// Far landmark shells use the same box and plane edge distances as close
// stonework. Add windows to full-height, untextured wall plates only.
// No new per-face geometry, coplanar layers or per-landmark draw calls.
window.CityDistantFinish=k=>{
 if(new URLSearchParams(location.search).has('plainHorizon'))return
 const T=k.T
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.765})
 material.name='Distant masonry and window bays'
 material.customProgramCacheKey=()=> 'Long views 4'
 // Certain district shells have a surveyed polygon at middle distance
 // with separate display fronts. They can reuse the shader on plain
 // sides only. Their existing UVs are metres along and above the wall.
 const side=new T.MeshStandardMaterial({vertexColors:true,roughness:.82})
 side.name='Courtyard and return bays'
 side.customProgramCacheKey=()=> 'Long views 4 returns'
 k.longWall=side
 material.onBeforeCompile=sh=>program(sh,false)
 side.onBeforeCompile=sh=>program(sh,true)
 function program(sh,back){
   const heights=k.roofField
   if(heights&&!k.eco){
     sh.uniforms.cityRelief={value:heights.tex}
     sh.uniforms.cityDomain={value:heights.grid}
     sh.defines={...sh.defines,NY_LONG_VIEW_RELIEF:1}
   }
   const vary='varying vec4 blocks; flat varying vec4 viewLot; varying vec2 viewHead;\n'
   sh.vertexShader=vary+(back?'':'attribute vec4 mitre;\n')+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     ${back?'vec4 edge=vec4(0.,0.,20.,40.);':'vec4 edge=mitre/512.;'}
     ${back?'float family=0.;vec2 authored=vec2(0.);':`
     vec2 code=min(mitre.xy,mitre.zw);
     float family=code.x>0.&&code.x<256.&&code.y<2816.?floor(code.y/256.):0.;
     vec2 authored=vec2(code.x,mod(code.y,256.));
     if(family>.5)edge*=step(code.xyxy+vec4(.5),mitre);`}
     vec2 span=edge.xy+edge.zw;
     float rMax=max(color.r,max(color.b,color.g));
     bool plausible=(span.x>3.59||family==10.)&&span.y>8.38&&abs(normal.y)<.005&&
       (rMax>.047||(rMax>.008&&span.y>17.&&span.x>5.5))&&
       color.g<max(color.r,color.b)*1.24&&color.r<color.g*4.76;
     // A kit rectangle has edge sums constant across its four corners.
     // A very tall tower extends past the fixed-point range. Keep its
     // storeys pegged to a physical pitch using absolute Y in that case.
     // Independent neighbouring lots of the same paint colour. The
     // plane offset stays constant on all four corners and across tiers.
     float offset=dot(normal.xz,position.xz);
     float s=fract(dot(color,vec3(13.657,3.913,59.15))+.2382+offset*.01731+span.x*.00785);
     float style=(color.b>color.r*1.09&&color.g>color.r*1.025)||(span.y>71.&&rMax<.097)?1.:
                 span.y>83.&&rMax<.39?.58:0.;
     if(family>.5)style=family==1.||family==10.?1.:family==2.?.68:family==6.?.57:family==9.?.35:0.;
     float bay=mix(2.715+s*.566,2.16+.405*s,style);
     float pitch=mix(3.16+s*.328,3.716,style);
     vec2 count=max(vec2(1.),floor(span/vec2(bay,pitch)+.5));
     vec2 loc=count*edge.xy/max(span,vec2(.005));
     if(family>.5){
       vec2 origin=vec2(0.);
       vec2 head=vec2(0.);
       if(family==5.){origin.y=1.73;head.y=.55;}
       if(family==7.){origin.y=7.37;head.y=1.78;}
       if(family==8.){origin.y=22.25;head.y=1.52;}
       loc=authored*(edge.xy-origin)/max(span-origin-head,vec2(.01));
     }else if(span.y>127.98)loc.y=position.y/pitch;
     if(span.x>127.98&&family<.5)loc.x=dot(position.xz,vec2(normal.z,-normal.x))/bay;
     ${back?'loc=uv/vec2(bay+.374,pitch);':''}
     blocks=vec4(loc,plausible?1.:0.,style);
     // The fragment mask trims the run above podiums and below caps.
     // Seeds and layout belong to the whole elevation. Only the two
     // physical heights need perspective interpolation across it.
     viewLot=vec4(s,fract(dot(color,vec3(9.657,2.913,24.233))),authored.y,family);
     viewHead=vec2(edge.w,position.y);
   `)
   sh.fragmentShader=vary+`
    #ifdef NY_LONG_VIEW_RELIEF
    uniform sampler2D cityRelief;
    uniform vec4 cityDomain;
    // Trace a few widely spaced points against the borough's shadow
    // heights. Receding glass sees neighbouring rooflines and the darker
    // street below. The soft interval widens along the trace.
    vec3 reflectedBlocks(vec3 p,vec3 N,vec3 R,vec3 sky,float detail){
      vec2 base=(p.xz+N.xz*2.4-cityDomain.xy)*cityDomain.zw;
      float scale=1./max(.026,length(R.xz));
      vec2 stepUV=R.xz*cityDomain.zw*scale;
      float slope=R.y*scale,visibility=1.,travel=10.;
      vec3 light=vec3(0.);
      for(int i=0;i<7;i++){
        float tower=textureLod(cityRelief,base+travel*stepUV,max(.0,.48*float(i)-1.08)).r;
        tower=600.*tower*tower;
        float y=p.y+travel*slope;
        float hit=smoothstep(-2.5-.018*travel,3.8+.024*travel,tower-y);
        float f=smoothstep(.02,.98,y/max(1.,tower));
        vec3 other=vec3(.061,.069,.08)+f*vec3(.178,.194,.204);
        other+=vec3(.048,.032,.013)*smoothstep(-2.,12.,y);
        light+=other*(hit*visibility);
        visibility*=1.-hit;
        travel=travel*1.82+2.;
      }
      return mix(sky,light+sky*visibility,.754+.192*detail);
    }
    #endif
    float viewRandom(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      q+=dot(q,q.yzx+19.19);
      return fract((q.x+q.y)*q.z);
    }
    // Analytic integral of a 1-periodic pulse. Even at fractional-pixel
    // scale a distant floor still contributes its proper glass coverage.
    vec2 bayIntegral(vec2 q,vec2 width){
      return floor(q)*width+min(fract(q),width);
    }
    vec2 bayPulse(vec2 uv,vec2 w,vec2 fp){
      vec2 p=uv-.5+.5*w;
      return clamp((bayIntegral(p+.5*fp,w)-bayIntegral(p-.5*fp,w))/fp,0.,1.);
    }
   `+sh.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 px=max(fwidth(blocks.xy),vec2(.0175));
     if(blocks.z>.99){
       vec2 uv=blocks.xy;
       float dpi=max(px.x,px.y);
       float detail=1.-smoothstep(.232,1.53,dpi);
       float seed=viewLot.x;
       vec2 index=floor(uv);
       float blind=viewRandom(index+seed*39.);
       float level=viewRandom(vec2(index.y,11.+seed));
       float modern=blocks.w;
       float family=viewLot.w;
       float narrow=1.-smoothstep(.06,.3,abs(family-3.));
       vec2 w=mix(vec2(.44+.159*seed,.611+.082*seed)-vec2(.116,.017)*narrow,
                   vec2(.812+.09*seed,.78+.046*seed),modern);
       float coverage=family>.5?smoothstep(-.5*px.y,.5*px.y,min(uv.y,viewLot.z-uv.y)):1.;
       float campus=smoothstep(9.8,9.95,family);
       w=mix(w,vec2(.85,.676),campus);
       vec2 hole=bayPulse(uv,w,px);
       vec2 casing=bayPulse(uv-.02,w+vec2(.084,.075),px);
       float frame=max(0.,casing.x*casing.y-hole.x*hole.y)*coverage;
       float glass=hole.x*hole.y*coverage;
       float phase=(level-.5)*.255+(blind-.47)*.385;
       float occlusion=mix(.35,.112,modern)+.056*phase*detail;
       float low=.63+.37*smoothstep(2.,38.,viewHead.y);
       vec3 viewN=normalize(vViewPosition);
       vec3 R=reflect(-viewN,normal)*mat3(viewMatrix);
       float edge=1.-clamp(dot(viewN,normal),0.,1.);
       float fresnel=edge*edge*edge;
       float sky=smoothstep(.002,.42,R.y+.058*phase*detail);
       vec3 neighbour=mix(vec3(.169,.15,.129),vec3(.244,.321,.406),modern);
       vec3 reflection=mix(neighbour,vec3(.596,.796,1.17),sky);
       #ifdef NY_SKY_AVAILABLE
       reflection=nySky(R,reflection,3.45);
       #endif
       #ifdef NY_LONG_VIEW_RELIEF
       if(glass>.006){
         vec3 WN=normal*mat3(viewMatrix);
         vec3 worldP=cameraPosition-vViewPosition*mat3(viewMatrix);
         R.y+=.012*phase*detail;
         reflection=reflectedBlocks(worldP,WN,R,reflection,detail);
       }
       #endif
       // Unitised panels tend to have continuous spandrels, recesses
       // at service floors and bands of neutral or bronze-tinted glass.
       float count=11.+floor(seed*7.);
       float service=bayPulse((uv-.5)/count+.5,vec2(1.,.952/count),px/count).y;
       float stripes=bayPulse(uv+vec2(0.,.467),vec2(.9,.088),px).y;
       float pilaster=bayPulse(vec2(uv.x/3.+.5,uv.y),vec2(.028,.9),px/vec2(3.,1.)).x;
       vec3 tint=seed<.19?vec3(1.095,.937,.858):seed<.426?vec3(.85,.988,.964):vec3(.9,.953,1.);
       vec2 bays=vec2(2.+floor(3.*viewLot.y),3.);
       vec2 moduleUV=uv/bays;
       vec2 readable=1.-smoothstep(vec2(.23),vec2(.98),px/bays);
       float section=viewRandom(floor(moduleUV)+vec2(3.17,viewLot.y));
       float stack=viewRandom(vec2(floor(moduleUV.x),viewLot.y+.157));
       vec3 coat=viewLot.y<.24?vec3(.849,.718,.599):
           viewLot.y<.5?vec3(.611,.834,.769):viewLot.y<.84?vec3(.587,.829,1.04):vec3(.952,.98,1.043);
       float offices=modern*(1.-campus);
       reflection*=mix(vec3(1.),tint,modern)*mix(vec3(1.),coat,offices);
       reflection*=1.+readable.x*(.321*(stack-.5)+.332*readable.y*(section-.5));
       reflection*=1.-.32*service*offices;
       float slats=mix(.29,smoothstep(.48,.72,blind*.72+level*.28),detail);
       vec3 room=mix(vec3(.019,.018,.016),vec3(.13,.119,.105),slats);
       vec3 pane=room*(.76-.62*fresnel)+reflection*(.18+.21*modern+.47*fresnel);
       float sill=bayPulse(uv+vec2(0.,w.y*.5),vec2(.73,.052),px).y;
       // Continuous lintel/sill shadow and a recessed centre mullion.
       // Their integrals conserve coverage down to subpixel widths.
       float mullion=bayPulse(uv,vec2(.027+.016*modern,.61),px).x;
       float lightWell=bayPulse(uv-vec2(0.,.032),w-vec2(.06,.133),px).y;
       float rebate=1.-lightWell;
       float metal=.081+.086*seed;
       float seam=mix(.21,.33,modern)*stripes+modern*pilaster*.321;
       diffuseColor.rgb+=vec3(.922,.968,1.)*seam*metal;
       diffuseColor.rgb*=low*(.942+detail*(.212*sill+.076*phase-.148*stripes)-.434*frame);
       diffuseColor.rgb*=1.-glass*(1.-occlusion);
       float lintel=(1.-modern)*detail*coverage;
       diffuseColor.rgb*=1.+lintel*(.097*level-.058-.221*frame);
       // Recess, sash and blind differences follow coherent floor and
       // column rhythms. Fade the directional shading before aliasing.
       pane*=1.-detail*(.38*rebate+.51*mullion);
       pane+=detail*mullion*vec3(.033,.036,.039);
       // Pale quartz spandrels and darker panes match Brookfield's close
       // office shader, including the segmented bow facing North Cove.
       pane=mix(pane,vec3(.012,.034,.046)+reflection*.318,campus);
       #ifdef CITY_INTERIOR
         vec3 indoor=nxTenancy(uv,seed*977.,modern,px);
         float showing=(1.-.64*fresnel)*(1.-.557*slats);
         float facade=1.-detail*(.44*rebate+.72*mullion);
         pane=nxOutside(pane)+indoor*showing*facade*(1.-.83*service*modern);
       #endif
       diffuseColor.rgb+=campus*vec3(.088,.064,.059)*(1.-glass);
       // End each untagged curtain wall and exposed brick shell at
       // its own roofline. Keep authored panels and returns intact.
       ${back?'':`
       if(family<.5){
         float stepY=clamp(px.y*3.5,.018,9.);
         float top=viewHead.x;
         float cap=clamp((.44-top)/stepY+.5,0.,1.);
         float drip=clamp((.24-abs(top-.68))/stepY+.5,0.,1.);
         float vent=clamp((1.21-abs(top-1.94))/stepY+.5,0.,1.)*modern*smoothstep(51.,86.,viewHead.y);
         float slot=bayPulse(vec2(uv.x,top*2.),vec2(.8,.38),vec2(px.x,stepY*2.)).y;
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.153,.146)*(1.-slot*.347),vent);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.488,.459,.411),cap)*(1.-.45*drip);
         pane*=1.-min(.98,cap+.57*drip+.84*vent);
       }`}
       roughnessFactor=mix(roughnessFactor,.445,glass);
       totalEmissiveRadiance+=glass*low*pane*max(.21,.866+detail*(phase-.24*service*modern-.29*stripes-.192*pilaster));
     }
   `)
   if(!k.eco)k.skyProbe?.(sh)
   k.night?.emission(sh)
 }
 // Most districts also contain sculpture, bridges, station structures
 // and signs. Exclude objects without a building and avoid sculptural sites.
 const sculptural=new Set(['liberty','stjohn','guggenheim','met','oculus','fulton','stpatrick','amnh','centralSynagogue','federalHall','whitney','stpaul','trinity'])
 // Survey meshes passed through k.add have no analytic edge data.
 // Match only the emitter's indexed upright rectangles, with four
 // independent vertices and two triangles. This excludes shared roof
 // triangles, flat signs on slopes, the kit's own primitives and all
 // textured materials. Work on existing shorts before the first upload.
 const islands=[0x975341,0xb2795e,0xcca968,0xbdab91,0x68808d,0x924d35,0xb4af9e]
 const tints=new T.Color()
 const sites=/^(?:isle|lenox|harlemRiver|elBarrio|harlemWest|eastSide|theatreTowers|madisonSquare|libertyPlaza|veseyPlaza|batteryCity|fultonMarket|ladiesMile|stoneStreet|chelseaMarket|wallWest|herald|greeley|upperBroadway|nomad|westEnd|carnegieHill|yorkville|knickerbocker|midtownSouth|fourTimes|threeTimes|broadway1500|fortySecondEast)/
 const glassSites=/^(?:isle|lenox|theatreTowers$|madisonSquare$|libertyPlaza$|veseyPlaza$|batteryCity$|fultonMarket$)/
 // These are the same window-bearing walls as the district builders at
 // the previous level. Don't infer windows from size or proximity alone.
 // In particular a Harlem lot's long party walls must stay solid.
 function profile(o,x,z,y,w,h,nx,nz,rgb){
   const name=o.name
   let style=0,rows=0,cols=0
   if(name.startsWith('isle')){
     const i=islands.indexOf(rgb)
     if(i<0||name==='isleWaterWorks')return 0
     const old=i<3||x<0&&z<0
     style=i===4?1:i===6?2:i===5||i===0||i===2?3:4
     rows=Math.round((h-.32)/(old||x>500&&z< -8500?3.7:3.12))
     cols=Math.round(w/(i===4?4.12:old?3.27:3.44))
   }else if(name.startsWith('lenox')&&o.p.lots){
     for(const f of o.p.lots){
       if(f.kind>=10||Math.abs(f.y+f.h-y-h)>.04||Math.abs(f.h+1.73-h)>.04)continue
       const s=Math.sin(f.ry),c=Math.cos(f.ry)
       const side=nx*s+nz*c
       if(Math.abs(side)<.936||Math.abs((x-f.x)*c-(z-f.z)*s)>f.w*.5+.1)continue
       const depth=(x-f.x)*s+(z-f.z)*c
       if(depth>0.15||depth< -f.d-.15||side>0&&depth< -2.07||side<0&&depth> -f.d*.37)continue
       style=5;rows=f.floors
       cols=side<0?Math.min(7,Math.round(w/2.41)):f.kind!==5&&w<8.3?3:Math.max(3,Math.round(w/2.219))
       break
     }
   }else if(name==='theatreTowers'){
     // Marriott Marquis, upper setbacks only. Keep the sign podium clear.
     if(rgb!==0x797571||y<43)return 0
     style=6;cols=Math.round(w/3.746);rows=Math.round(h/3.613)
   }else if(name==='madisonSquare'){
     // Toy Center front: paired openings. Inner court: shorter runs.
     if(rgb!==0xc5ad90||Math.abs(h-57.56)>.07||w<12)return 0
     const pair=w>70||Math.abs(w-41.2)<.12||Math.abs(w-20.61)<.12
     style=pair?7:8;rows=pair?12:8;cols=pair?2*Math.round(w/6.02):Math.floor(w/3.16)
   }else if(name==='fultonMarket'){
     if(rgb!==0x8f4637)return 0
     style=9;rows=3;cols=Math.round(w/4.17)
   }else if(rgb===0x7c8584){
     // Brookfield officeWall. Continuous glazing also on inset tiers.
     style=10;rows=Math.round(h/4);cols=Math.round(w/2.499)
   }
   if(!style||rows>255||cols>255)return 0
   return (style<<16)|(Math.max(1,rows)<<8)|Math.max(1,cols)
 }
 // Builder-specific wall palettes only. A red-brown colour alone
 // does not distinguish red brick from carved brownstone or paint.
 const riverBrick=new Set([0x884b39,0x975e43,0x754131,0x9a6f49,0x884939])
 const uptownBrick=new Set([0x965c47,0x834d36,0x884739,0x973f29])
 const westBrick=new Set([0xa1543e,0x884431,0xad633e,0x71433a])
 const westAshlar=new Set([0xb3886e,0x946754,0x7f5442,0xb07f66])
 function coursing(name,c){
   if(name.startsWith('lenox')&&!name.startsWith('lenoxHill')){
     if(c===0x963f2e||c===0x84473a)return 1
     if(c===0x785140||c===0xa17d67||c===0xa69b86||c===0x665553)return 2
   }
   if(name==='westEnd'||name==='westEndR')return westBrick.has(c)?1:westAshlar.has(c)?2:0
   if(name.startsWith('harlemRiver'))return riverBrick.has(c)?1:0
   if(name.startsWith('elBarrio'))return uptownBrick.has(c)?1:0
   return 0
 }
 let uses=new Uint16Array(0)
 function recover(g,o,far){
   const {position,normal,color,mitre}=g.attributes,I=g.index?.array
   if(!I||!position||!color||position.itemSize!==3||color.itemSize!==3||mitre.itemSize!==4)return 0
   const p=position.array,n=normal.array,c=color.array,a=mitre.array
   let count=0,checked=false
   const bow=far&&o.name==='veseyPlaza'
   for(let j=0;j+5<I.length;j+=3){
     const v=I[j],u=v*3,i=v*4
     if(a[i]+a[i+1]+a[i+2]+a[i+3]||Math.abs(n[u+1])>.004)continue
     if(I[j+1]!==v+1||I[j+2]!==v+2||I[j+3]!==v||I[j+4]!==v+2||I[j+5]!==v+3)continue
     const y=p[u+1],h=p[u+7]-y
     if(h<(far?8.39:4.3)||Math.abs(p[u+4]-y)>.002||Math.abs(p[u+10]-p[u+7])>.002||
         Math.abs(p[u]-p[u+9])>.002||Math.abs(p[u+2]-p[u+11])>.002||
         Math.abs(p[u+3]-p[u+6])>.002||Math.abs(p[u+5]-p[u+8])>.002)continue
     const w=Math.hypot(p[u]-p[u+3],p[u+2]-p[u+5])
     if(w<(bow&&h>66?1.8:far?3.6:2.1))continue
     if(!checked){
       if(uses.length<position.count)uses=new Uint16Array(position.count+1024)
       else uses.fill(0,0,position.count)
       for(let q=0;q<I.length;q++)uses[I[q]]++
       checked=true
     }
     if(uses[v]!==2||uses[v+1]!==1||uses[v+2]!==2||uses[v+3]!==1)continue
     let tag=0
     if(far){
       tag=profile(o,(p[u]+p[u+3])*.5,(p[u+2]+p[u+5])*.5,y,w,h,n[u],n[u+2],tints.fromArray(c,u).getHex())
       if(!tag)continue
     }
     const W=Math.min(65535,Math.round(w*512)),H=Math.min(65535,Math.round(h*512))
     // Reserve min(X) at each corner. Near material has a metric
     // finish key, far surfaces carry the bay count and floor data.
     const X=far?tag&255:coursing(o.name,tints.fromArray(c,u).getHex())
     const Y=far?tag>>8:X?131:0 // paired marker rejects cropped/atlas UVs
     a[i]=X;a[i+1]=Y;a[i+2]=W;a[i+3]=H
     a[i+4]=W;a[i+5]=Y;a[i+6]=X;a[i+7]=H
     a[i+8]=W;a[i+9]=H;a[i+10]=X;a[i+11]=Y
     a[i+12]=X;a[i+13]=H;a[i+14]=W;a[i+15]=Y
     j+=3;count++
   }
   return count
 }
 return (group,o,lod=2)=>{
   if(!o.b.id||!o.p.bins?.length||o.p.simpleShell===true||sculptural.has(o.name))return
   const far=lod===2
   if(!far&&(!k.edgeScale||!sites.test(o.name)))return
   const approved=!far||glassSites.test(o.name)
   group.traverse(m=>{
     if(!m.isMesh||m.material!==k.pigments)return
     const {mitre,normal}=m.geometry.attributes
     if(!mitre||!normal)return
     const recovered=approved?recover(m.geometry,o,far):0
     if(recovered)m.userData.longEdges=recovered
     if(!far)return
     const a=mitre.array,n=normal.array
     let count=0
     for(let i=0,j=0;i<a.length;i+=4,j+=3)
       if(a[i]+a[i+2]>3.59*512&&a[i+1]+a[i+3]>8.38*512&&Math.abs(n[j+1])<.005)count++
     if(count<4&&!recovered)return
     m.material=material
     m.userData.longView=Math.max(recovered,count>>2)
   })
 }
}

