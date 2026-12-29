// Great Lawn ballfields, in the same park grid as belvedere.js.
// The origin for all plan coordinates is 40.779368482, -73.968549885.
// 8 surveyed infield rings, simplified to 10 cm. NYC Parks y6ja-fw4f.
// Home-plate azimuths and backstop widths checked against OTI 2024.
;(()=>{
'use strict'
const {PI,sin,cos,atan2,hypot,abs,min,max,floor,ceil}=Math
const tau=PI*2,X=-1060,Z=-6800,A=CityGeo.theta-29*CityGeo.radians,C=cos(A),S=sin(A)
const world=(x,z)=>[X+C*x+S*z,Z+C*z-S*x]
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(z-Z)*C+(x-X)*S]
const [lon,lat]=CityGeo.inverse(...world(42,-328))
const rings=[
 [[-7.4,-235.2],[-10.6,-233.9],[-13.2,-233.2],[-32,-247.5],[-36.5,-252],[-36.6,-258.3],[-32.7,-262.5],[-13.8,-276.4],[-9.9,-275.3],[-6.8,-273.9],[-3.9,-272],[-1.3,-269.7],[0.8,-266.9],[2.6,-263.9],[3.8,-260.7],[4.4,-257.3],[4.6,-253.8],[4.1,-250.4],[3.2,-247],[1.7,-243.9],[-0.3,-241],[-2.6,-238.5],[-4.4,-237]],
 [[108.6,-361.9],[93.9,-347.7],[86.7,-348.4],[83.5,-349.8],[80.6,-351.6],[78,-353.8],[75.8,-356.5],[74,-359.5],[72.8,-362.7],[72,-366],[71.9,-369.5],[72.2,-372.9],[73.1,-376.2],[74.6,-379.4],[76.5,-382.2],[78.8,-384.8],[81.6,-386.9],[84.6,-388.5],[86.7,-389.4],[92.3,-390.6],[108.3,-376.1],[112.6,-372],[112.7,-366.1]],
 [[-3.4,-334.4],[-6.6,-333.1],[-9.9,-332.4],[-12.8,-332.5],[-28.8,-348.9],[-32.6,-353.8],[-31.7,-360.3],[-27.4,-363.6],[-4.3,-373.2],[-1.3,-371.6],[1.5,-369.4],[3.8,-366.9],[5.7,-364.1],[7.2,-360.9],[8.1,-357.6],[8.5,-354.1],[8.3,-350.7],[7.5,-347.3],[6.3,-344.1],[4.5,-341.1],[2.2,-338.5],[-0.4,-336.2]],
 [[102.4,-193.3],[98.8,-194.5],[95.5,-196.2],[92.6,-198.5],[90,-201.1],[87.9,-204.2],[86.3,-207.6],[85.2,-211.2],[84.9,-214.7],[85.1,-218.2],[85.9,-221.6],[87.2,-224.8],[89,-227.8],[91.2,-230.5],[93.9,-232.8],[96.8,-234.6],[100,-236],[103.4,-236.8],[106.9,-237.1],[108,-237.1],[125.9,-215.4],[124.8,-208.8]],
 [[17.1,-162.8],[13.9,-161.5],[11.4,-160.7],[-8.5,-173.8],[-11.9,-177.9],[-12.2,-183.9],[-8.4,-188.4],[9.2,-203.1],[13.3,-202.3],[16.5,-201.1],[19.5,-199.3],[22.2,-197.1],[24.5,-194.5],[26.3,-191.6],[27.6,-188.4],[28.4,-185],[28.7,-181.6],[28.4,-178.1],[27.5,-174.8],[26.1,-171.6],[24.2,-168.7],[21.9,-166.1],[20.1,-164.7]],
 [[113.2,-309.2],[97.3,-284.1],[93.8,-283.8],[90.4,-284],[87,-284.8],[83.8,-286.1],[80.8,-288],[78.2,-290.3],[76,-292.9],[74.2,-295.9],[73,-299.2],[72.2,-302.6],[72.1,-306],[72.5,-309.5],[73.4,-312.8],[74.9,-316],[77,-319],[79.6,-321.6],[82.6,-323.8],[85.8,-325.6],[111.7,-315.2]],
 [[95.9,-441],[91.4,-436.7],[61.5,-442],[60.1,-445.1],[59.2,-448.4],[58.8,-451.8],[59,-455.2],[59.7,-458.6],[60.9,-461.8],[62.7,-464.7],[64.8,-467.4],[67.4,-469.6],[70.3,-471.4],[73.5,-472.8],[76.9,-473.6],[80.2,-473.8],[83.6,-473.5],[87,-472.7],[90.1,-471.3]],
 [[25.6,-486.2],[22,-485],[18.2,-484.4],[14.4,-484.3],[10.6,-484.8],[6.9,-485.8],[3.4,-487.4],[2.3,-488],[1.1,-517.4],[4,-520.8],[33.8,-517.6],[35.5,-514.5],[36.6,-511.2],[37.3,-507.7],[37.3,-504.2],[36.8,-500.7],[35.8,-497.3],[34.2,-494.2],[32.1,-491.3],[29.6,-488.8],[27.7,-487.4]]
]
const pins=[
 [-30.64,-255.18,.043], [106.68,-369.06,PI-.041], [-26.46,-356.09,.151],
 [119.17,-213.16,PI+.106], [-5.91,-181.31,-.049], [106.01,-310.44,PI-.276],
 [89.37,-443.16,-2.362], [6.93,-514.77,.792]
]
// Outfield direction is u and the first-base side is positive v.
const games=[1,2,5]
const fence=[[-1.27,-7.67],[-5.92,-3.06],[-5.92,3.06],[-1.27,7.67]]
const benches=[[-1.835,-8.375],[-6.533,-3.722],[-6.533,3.722],[-1.835,8.375]]
const fields=pins.map(([x,z,a],i)=>{
  const c=cos(a),s=sin(a),ring=rings[i],box=CityGeo.bbox(ring)
  const pt=(u,v)=>[x+c*u-s*v,z+c*v+s*u]
  const uv=(X,Z)=>[c*(X-x)+s*(Z-z),c*(Z-z)-s*(X-x)]
  const [U,V]=pt(14,0),[X,Z]=world(U,V)
  // At the south end of diamond 8 the census stem stands through the
  // end of the standard return. Stop this short bench and its bin at
  // the previous support. Use its fitted span for the footpath too.
  const row=i===6?[benches[0],benches[1],[-5.575,4.67],benches[3]]:benches
  return {x,z,a,c,s,pt,uv,ring,box,i,X,Z,row,active:games.includes(i)}
})
function cuts(x,z){
  for(const {box:[l,t,r,b],ring} of fields)if(x>=l&&x<=r&&z>=t&&z<=b&&CityGeo.contains(ring,x,z))return true
  return false
}
function covers(x,z){
  return abs(x+1037)<121&&abs(z+7126)<247&&fields.some(f=>(x-f.X)**2+(z-f.Z)**2<29*29)
}
function blocked(u,v,p,q,gap){
  const dx=q[0]-p[0],dz=q[1]-p[1],x=u-p[0],z=v-p[1]
  const t=min(1,max(0,(dx*x+dz*z)/(dx*dx+dz*dz)))
  return (x-dx*t)**2+(z-dz*t)**2<gap*gap
}
function block(U,V){
  const x=U+42,z=V-328
  for(const f of fields){
    if(abs(x-f.x)>11||abs(z-f.z)>11)continue
    const [u,v]=f.uv(x,z)
    for(let i=1;i<fence.length;i++)if(blocked(u,v,fence[i-1],fence[i],.144))return true
    for(let i of [1,3])if(blocked(u,v,f.row[i-1],f.row[i],.306))return true
  }
  return false
}
// The clay, loose chalk, wear at the bases and the strip of turf are
// one continuous surface. UV is in metres from home plate on the
// outfield and first-base axes. Colour carries distance along the
// shoulder, the field variation and the team's bench pad.
function infieldFinish(k,clay){
 const grassScan=k.shared.grassScan
 if(!grassScan)return
 clay.name='Great Lawn · infield mix'
 clay.customProgramCacheKey=()=> 'great-lawn-clay-2'
 clay.onBeforeCompile=s=>{
   s.uniforms.glGround={value:grassScan.color}
   s.uniforms.glGrain={value:grassScan.noise}
   const slot='varying vec2 ballMetres; varying vec3 ballBand;\n'
   s.vertexShader=slot+s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     ballMetres=uv;
     ballBand=color;
   `)
   s.fragmentShader=slot+`
     uniform sampler2D glGround,glGrain;
     vec4 glDirt(vec2 p,vec2 size){
       return textureLod(glGrain,p/256.,max(0.,log2(max(.001,max(size.x,size.y)*.62))));
     }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     vec2 p=ballMetres;
     vec2 dxField=dFdx(p),dyField=dFdy(p);
     vec2 size=vec2(length(dxField),length(dyField));
     float footprint=max(.2*max(size.x,size.y),.82*sqrt(size.x*size.y));
     vec2 q=p+ballBand.g*vec2(109.45,77.13);
     vec4 stain=glDirt(q*.261,size*.261);
     vec4 dry=glDirt(q*1.368+.59*stain.gb,size*1.368);
     vec4 grain=glDirt(q*12.7+dry.gb,size*12.7);
     vec4 chip=glDirt(q*69.6+.55*grain.ba,size*69.6);
     float b=ballBand.z;
     vec3 clay=diffuseColor.rgb*mix(vec3(1.017,1.039,1.09),vec3(.861,.828,.813),ballBand.g);
     float moisture=smoothstep(.494,.803,.43*stain.a+.35*dry.r+.22*grain.z);
     clay*=1.+.258*(stain.x-.5)+.234*(dry.z-.5)+.466*(grain.x-.5)+.74*(chip.z-.5);
     clay*=1.-moisture*vec3(.292,.37,.368);
     clay+=vec3(.117,.089,.063)*smoothstep(.656,.879,.67*chip.g+.33*grain.a);
     // A dragged screen leaves overlapping arcs, partly erased by
     // runners, the pitcher's stride and scuffs in the batter's box.
     vec2 base=vec2(abs(p.x-12.934),abs(p.y));
     float lane=abs(base.x+base.y-12.934)*.7071;
     float corner=length(base-vec2(0.,12.934));
     float plate=length(p*vec2(.875,1.051));
     float bag=min(corner,length(base-vec2(12.934,0.)));
     float pitch=length((p-vec2(13.72,0.))*vec2(.783,1.157));
     float churn=1.-smoothstep(.45,1.69,min(min(pitch,bag),plate-.526)+.269*(grain.a-.5)+.411*(dry.x-.5));
     float run=(1.-smoothstep(.13,.91,lane+.252*(dry.g-.5)))*.419;
     float traffic=max(churn,run)*(1.-b);
     vec2 rolled=p+vec2(9.3,ballBand.g*9.-4.);
     float rake=length(rolled)+.064*stain.r+.016*dry.b;
     float drag=.5+.5*sin(rake*94.7+grain.r*.786);
     float ridge=(1.-smoothstep(.008,.051,footprint))*(1.-traffic)*(.19+.81*dry.g);
     clay*=1.+ridge*(drag-.5)*.242;
     float soil=.63+.354*dry.g+.278*grain.r;
     clay*=1.+traffic*vec3(-.147,-.191,-.233)*(soil+.152);
     vec2 stone=vec2(.5);
     if(footprint<.097){
       // Chevrons in staggered patches of compressed dirt. Rotate
       // between the two baselines and break them up with kicked sand.
       vec2 local=vec2(p.x,abs(p.y));
       if(p.x>12.934)local.x=25.868-local.x;
       vec2 track=mat2(.7071,-.7071,.7071,.7071)*local;
       vec2 steps=track*vec2(1.86,2.97)+2.116*ballBand.g+.235*dry.zw;
       vec4 id=textureLod(glGrain,(floor(steps)+.5)/256.,0.);
       vec2 d=(fract(steps)-.5-vec2(.112,.189)*(id.xy-.5))*vec2(1.86,.981);
       d.y+=(id.g-.5)*d.x*.563;
       float sole=length(d*vec2(.59,1.));
       float mark=(1.-smoothstep(.113,.207,sole+.059*(chip.g-.5)))*smoothstep(.226,.686,id.a);
       float studs=smoothstep(.22,.81,cos(51.*(d.x+.433*abs(d.y))));
       clay*=1.-mark*(.31+.298*studs)*(.077+.923*traffic)*(1.-smoothstep(.019,.097,footprint));
       stone=glDirt(q*193.+.53*chip.zw,size*193.).gb;
       float close=1.-smoothstep(.003,.032,footprint);
       float kernel=smoothstep(.714,.937,.72*stone.y+.28*chip.b);
       clay*=1.+close*(.79*(stone.x-.5)-.622*kernel);
     }
     // Stop each foul line at the far shoulder, leaving the home
     // plate and the space between the two batter's boxes clear.
     float foul=max(abs(p.x-abs(p.y))*.7071-.051,max(1.307-p.x,p.x-20.41));
     float box=abs(max(abs(p.x-.0225)-1.0845,abs(abs(p.y)-.841)-.462))-.033;
     float ink=min(foul,box)+.021*(grain.g-.5)+.024*(chip.r-.5);
     float aa=clamp(.74*footprint,.006,.166);
     float lime=(1.-smoothstep(-aa,aa,ink))*min(1.,.062/aa);
     float chalk=(.892-.21*traffic)*(.73+.327*grain.a+.162*chip.a);
     float dust=(1.-smoothstep(.01,.09+aa,ink))*smoothstep(.42,.84,.42*grain.b+.58*chip.x);
     clay=mix(clay,vec3(.923,.863,.707),min(1.,lime*chalk+.481*dust)*(1.-b));
     float grounded=1.-smoothstep(.117,.372,min(corner,min(length(p-vec2(25.868,0.)),plate)));
     grounded=max(grounded,1.-smoothstep(.047,.195,
        length(vec2(p.x-13.72,max(0.,abs(p.y)-.252)))));
     // Dusty, compacted ground below the seats, shaded against the struts.
     if(b>.001&&ballBand.g<.99){
       vec2 s=vec2(-p.x,abs(p.y))-vec2(1.835,8.375);
       float rail=dot(s,vec2(.704,.71));
       float row=dot(s,vec2(.71,-.704));
       float hollow=1.-smoothstep(.1,.822,abs(rail)+max(0.,abs(row-3.31)-2.74));
       clay*=1.-.356*b-.398*hollow;
     }
     clay*=1.-.562*grounded;
     // Worn turf rises above the crushed edge in tufts. Vary the
     // boundary across actual triangle interiors to hide the straight
     // survey segments without altering the measured playing area.
     if(ballBand.x>.004){
       float rim=ballBand.x+.307*(grain.r-.5)+.221*(dry.g-.5)+.311*(chip.a-.5);
       float edge=smoothstep(.153,.291,ballBand.x);
       float turf=edge*smoothstep(.215,.551,rim);
       vec3 lawn=textureGrad(glGround,q*.391,dxField*.391,dyField*.391).rgb;
       vec3 blades=lawn*mix(vec3(.711,.598,.193),vec3(.526,.826,.237),smoothstep(.357,.788,rim));
       blades*=.93+.41*(dry.x-.5)+.725*(chip.z-.5);
       clay=mix(clay*(1.-edge*.269),blades,turf);
     }
     if(ballBand.g>.99){
       // In the same batch, a narrow paved strip carries the settees.
       // Joints follow the length of the row and worn recesses lie
       // directly below the boards. This is the turf-side edge only.
       float seam=abs(fract(p.x)-.5);
       float joint=1.-smoothstep(.001,.007+footprint,seam);
       float recess=1.-smoothstep(.07,.649,abs(p.y+.134));
       float dirt=smoothstep(.43,.87,.45*stain.y+.44*dry.g+.11*grain.r);
       clay=mix(vec3(.195,.171,.138),vec3(.093,.082,.064),dirt);
       clay*=1.04+.26*(dry.x-.5)+.326*(grain.y-.5)+.833*(chip.w-.5)+.431*(stone.x-.5);
       clay*=1.-.296*recess-.12*joint-.237*b;
     }
     diffuseColor.rgb=clay;
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 grit=.233*(grain.ga-.5)+.326*(chip.br-.5)+.393*(stone-.5);
     grit.y+=ridge*(drag-.5)*.231;
     float softFoot=smoothstep(.396,.883,ballBand.x)*.85;
     normal=normalize(mix(normal,viewMatrix[1].xyz,softFoot)+mat3(viewMatrix)*vec3(grit.x,0.,grit.y));
   `)
 }
}
function materials(k){
 const {T}=k
 // Reuse the pavement noise and turf scans. No separate painted clay
 // canvas or CPU pixel readback on the first approach from the castle.
 const clay=new T.MeshStandardMaterial({color:0xba8246,side:T.DoubleSide,roughness:.957,vertexColors:!!k.shared.grassScan})
 clay.userData.noShadow=true
 infieldFinish(k,clay)
 const fenceMap=k.tex(256,256,(g,w,h)=>{
   for(let layer=0;layer<2;layer++){
     g.strokeStyle=layer?'#9faaa389':'#273226';g.lineWidth=layer?.78:2.19;g.beginPath()
     for(let i=-8;i<=8;i++){
       const x=i*32-layer*.727
       g.moveTo(x,0);g.lineTo(x+w,h);g.moveTo(x+w,0);g.lineTo(x,h)
     }
     g.stroke()
   }
   g.fillStyle='#1f271f'
   for(let j=0;j<=16;j++)for(let i=j%2;i<=16;i+=2)g.fillRect(i*16-1.57,j*16-2.13,3.14,4.26)
 })
 fenceMap.wrapS=fenceMap.wrapT=T.RepeatWrapping
 fenceMap.repeat.set(1.39,1.39);fenceMap.anisotropy=4
 const mesh=new T.MeshLambertMaterial({map:fenceMap,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.926})
 mesh.forceSinglePass=true;mesh.userData.noShadow=true
 // One atlas, with each field's public number on its outside face.
 const label=new T.MeshLambertMaterial({map:k.tex(512,360,g=>{
   g.textAlign='center'
   for(let j=0;j<8;j++){
     const x=j%4*128,y=(j>>2)*180
     g.fillStyle='#eeede3';g.fillRect(x,y,128,180)
     g.fillStyle='#73ba40';g.fillRect(x+1,y+1,126,158)
     g.fillStyle='#fffef4';g.font='bold 19px Arial'
     g.fillText('BALLFIELD',x+64,y+39,98)
     g.font='bold 108px Arial';g.fillText(String(j+1),x+64,y+132,58)
     g.fillStyle='#3e493a';g.font='bold 10px Arial';g.fillText('GREAT LAWN',x+64,y+173,95)
     g.fillStyle='#596253';g.fillRect(x+62,y+8,4,4);g.fillRect(x+62,y+148,4,4)
   }
 })})
 label.map.anisotropy=4
 const plain=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 plain.userData.noShadow=true
 const M={clay,mesh,label,plain}
 k.phases(function fieldPalette(){k.shared.lawnClay=M})
 return M
}
function surface(k,material,fn){
 const pos=[],uv=[],color=[],idx=[],c=new k.T.Color()
 fn((a,b,d,e,tone=0xffffff)=>{
   const n=pos.length/3;c.setHex(tone)
   for(const p of e?[a,b,d,e]:[a,b,d]){
     pos.push(p[0],p[1],p[2]);uv.push(p[3]??p[0],p[4]??p[2]);color.push(c.r,c.g,c.b)
   }
   idx.push(n,n+1,n+2)
   if(e)idx.push(n,n+2,n+3)
 })
 if(!idx.length)return
 const g=new k.T.BufferGeometry()
 for(let [key,v,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(key,new k.T.Float32BufferAttribute(v,n))
 g.setIndex(idx);g.computeVertexNormals();k.add(g,material)
}
const groups=[
   [53,-396,.72],[31,-391,1.23],[11,-383,2.316],[24,-374,-.644],[65,-384,.21],
   [78,-398,-1.2],[3,-390,.17],[51,-383,-.024],[28,-402,1.64],[-8,-381,.79],
   [-31,-326,-.36],[-29,-318,2.46],[-13,-310,2.89],[-43,-300,1.386],[-23,-296,1.109],
   [29,-302,.753],[39,-286,2.7],[24,-254,2.571],[2,-294,-.50],[36,-244,-1.728],
   [104,-260,-1.11],[83,-243,-.655],[134,-251,2.703],[119,-272,-.115],[95,-263,2.41],
   [104,-182,1.73],[71,-179,2.153],[62,-200,.829],[39,-174,.73],[48,-151,1.133],
   [12,-144,2.88],[83,-160,1.59],[21,-157,-.65],[31,-149,-.33],[63,-166,1.069],
   [-17,-222,.116],[2,-219,-1.77],[34,-228,-.3],[55,-239,.221],[72,-218,1.16],
   // Turtle Pond. Two pairs on the open lawn, one visitor in the shade
   // west of the stone ring. All three mats rest on level turf.
   [30.584,-90.009,.52975],[62.111,-74.462,-.12825],[9.798,-92.949,-.90825]
 ]
// Perimeter fixtures. Endpoints and bends follow 2022 and 2024 NYC
// OTI leaf-off surveys. Module lengths, casting and placement between
// trees are inferred. The public walk stays clear at both ends of a run.
const seatRows=[
 [7,88.99,-417.09,95.03,-413.63,100.81,-409.8],
 [4,107.56,-404.46,110.59,-401.75,113.48,-398.92],
 [5,138.58,-355.8,140.28,-351.12,141.83,-346.47],
 [8,148.73,-319.52,150.57,-312.11,152.18,-304.75],
 [6,153.51,-297.29,154.15,-291.16,154.56,-285.05],
 [6,155.11,-269.15,155.16,-263.2,155.16,-257.21],
 [6,154.23,-232.5,153.49,-226.52,152.52,-220.46],
 [7,148.05,-202.98,145.72,-196.64,143.09,-190.31],
 [7,136.54,-177.64,132.65,-171.72,128.48,-165.84],
 [2,122.32,-157.973,120.802,-156.402,119.221,-155.023],
 [6,-32.73,-147.35,-36.75,-151.5,-40.4,-156],
 [6,-57.36,-185.97,-59.67,-191.85,-61.78,-197.67],
 [5,-65.08,-210.18,-66.04,-214.96,-66.87,-219.68],
 [6,-69.57,-249.3,-69.7,-255.58,-69.71,-261.79],
 [6,-68.75,-280.93,-68.21,-287.38,-67.51,-293.84],
 [6,-63.64,-320.02,-62.3,-325.65,-60.83,-331.37],
 [4,-40.88,-382.87,-38.45,-386.42,-35.88,-389.91],
 [5,-2.2,-418.1,2.71,-420.35,7.75,-422.33]
]
const lightSites=[
 [57.58,-427.45],[86.17,-418.5],[105.07,-406.56],[137.25,-359.28],[144.34,-337.19],
 [147.87,-323.63],[152.57,-302.66],[154.76,-280.76],[155.14,-256.44],[154.38,-234.16],
 [150.85,-212.49],[148.75,-205],[139.01,-181.89],[125.41,-161.75],[104.95,-141],
 [38.33,-114.5],[-24.23,-139.5],[-41.91,-158.13],[-56.72,-184.49],[-63.92,-205.09],
 [-67.59,-224.35],[-69.47,-247.63],[-69.45,-270.49],[-67.43,-294.6],[-63.89,-318.65],
 [-55.47,-350.31],[-44.82,-376.28],[-4.21,-417.1],[35.01,-428.57],
 [-141.145,-93.428],[-119.91,-106.147],[-90.066,-108.803],[-69.651,-104.646],[-48.739,-118.77],
 [-20.829,-128.712],[-3.985,-125.862],[23.491,-115.637],[60.781,-115.642],[81.402,-100.9]
]
const loop={chairs:[],runs:[],posts:lightSites.map(p=>world(...p)),base:-.014}
for(let [row,[n,x,z,a,b,u,v]] of seatRows.entries()){
 const m=2*a-.5*(x+u),q=2*b-.5*(z+v)
 function point(i){
   const t=i/n,r=1-t
   return world(x*r*r+2*m*t*r+u*t*t,z*r*r+2*q*t*r+v*t*t)
 }
 const start=point(0),end=point(n),dx=end[0]-start[0],dz=end[1]-start[1]
 loop.runs.push([...point(n*.5),hypot(dx,dz)*.5,atan2(-dz,dx)])
 let [X,Z]=start
 for(let i=0;i<n;i++){
   const [U,V]=point(i+1),dx=U-X,dz=V-Z,L=hypot(dx,dz)
   // The inward face (+Z) looks onto the field. A few centimetres
   // of end clearance let adjacent back rails follow the curve.
   const value=11*row+17*i+7,seed=value%5?value:value+2
   loop.chairs.push({row,x:(X+U)*.5,z:(Z+V)*.5,c:dx/L,s:-dz/L,w:L-.076,seed})
   X=U;Z=V
 }
}
// At the western junction, seats face the box-office approach. The
// two shorter groups on the south walk face back across the oval.
// Stand the feet on the graded grass here, outside the narrow apron.
const approachRows=[
  [-96.12,-108.378,.073,2],[-84.3,-109.39,.104,1],[-77.991,-110.148,.131,4],
  [16.792,-116.24,PI-.047,2],[53.458,-114.793,PI+.122,2]
]
for(const [i,[u,v,angle,count]]of approachRows.entries()){
  const [X,Z]=world(u,v),a=angle+A,c=cos(a),s=sin(a)
  loop.runs.push([X,Z,count*1.052,a])
  for(let j=0;j<count;j++){
    const t=(j-(count-1)*.5)*2.104
    loop.chairs.push({row:seatRows.length+i,x:X+c*t,z:Z-s*t,c,s,w:2.024,seed:131+10*i+j,base:-.173})
  }
}
function spectators(k){
 if(!window.CityBenches)return
 const out=k.parent.userData.diners??=[]
 for(let [i,{x,z,c,s,seed,base}] of loop.chairs.entries()){
   if((i*17+seed*11)%13>3)continue
   const pair=seed%3===1&&(i%4!==2),side=seed%2?1:-1
   const H=k.height(x,z)+(base??loop.base)
   for(let j=0;j<=(pair?1:0);j++){
     const a=j?-side:side,u=.401*a,X=x+c*u,Z=z-s*u
     out.push([X,Z,atan2(s,c)-a*(pair?.116:.042),H,.51,false,pair?-.39*a:0,pair])
   }
 }
}
// Leave the grass outside each surveyed cut in the blade pool. The
// survey already excludes the actual clay. Hold back only the benches,
// the two practice diamonds off the oval and individual picnic mats.
function clearPlanting(clear,seat){
 for(const f of fields){
   if(f.i>=6){clear(f.X,f.Z,24,23,A);continue}
   clear(...world(...f.pt(-4.21,0)),4.65,9.47,A-f.a)
 }
 for(const [x,z,a] of groups)clear(...world(x,z),1.131,.898,A-a)
 for(const [x,z,w,a] of loop.runs){
   if(seat)seat(x,z,a,w*2)
   else clear(x,z,w+.207,.741,a)
 }
 for(const p of loop.posts)clear(p[0],p[1],.341,.341)
}
function build(k,b,lod){
 const {T,box,group,rod,height}=k,near=lod===0,far=lod===2,fine=near&&!k.eco
 const M=far?{plain:k.shared.lawnDistance||=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})}:k.shared.lawnClay||materials(k)
 const grade=(x,z)=>height(...world(x,z))
 const beam=(a,b,r,m)=>{
   const [x,y,z]=a,[u,v,w]=b,len=hypot(u-x,v-y,w-z)
   box((x+u)*.5,(y+v)*.5,(z+w)*.5,r,r,len,m,atan2(u-x,w-z),-Math.asin((v-y)/len))
 }
 // Clip every wet-clay edge, chalk line, blanket and seat pad on the same
 // DTM triangles as the original turf beneath, including the raised lip.
 function ground(q,P,h,col){
   const pts=P.map(p=>world(...p))
   function emit(poly){
     const p=poly.map(([u,v])=>{
       const [x,z]=local(u,v)
       return [x,height(u,v)+h,z]
     })
     for(let i=2;i<p.length;i++)q(p[0],p[i-1],p[i],null,col)
   }
   if(height.polygon)height.polygon(pts,emit);else emit(pts)
 }
 function aprons(){
   // Match the paved walk's level. Each section shares its two
   // ends with the next, even on the tightest part of the curve.
   // The inner lip tucks under the mapped path by 14 mm.
   surface(k,M.clay,q=>{
     let a=null,run=0
     for(let i=0;i<loop.chairs.length;i++){
       const {row,x,z,c,s,w}=loop.chairs[i],next=loop.chairs[i+1]
         if(row>=seatRows.length)continue
       const end=next?.row!==row
       function line(sign){
         const d=sign*(w+.076)*.5
         const corner=(v,h)=>{
           const X=x+c*d+s*v,Z=z-s*d+c*v,[u,t]=local(X,Z)
           return [u,height(X,Z)+h,t,run,v]
         }
         return [corner(-.536,loop.base),corner(.914,loop.base),corner(-.536,-.239),corner(.914,-.239)]
       }
       if(!a){
         run=row*1.3;a=line(-1)
         q(a[2],a[3],a[1],a[0],0x00ffff)
       }
       run+=w+.076
       const b=line(1)
       q(a[0],a[1],b[1],b[0],0x00ff00)
       q(a[2],a[0],b[0],b[2],0x00ffff)
       if(end)q(b[0],b[1],b[3],b[2],0x00ffff)
       a=end?null:b
     }
   })
 }
 // Local index page for eight successive diamonds. k.add copies a
 // finished sheet into its material batch before the next phase runs.
 // Use shared stations to smooth the rolled turf across strip joints.
 let sheet
 function plate(f){
   const {pt,ring,i,c,s}=f
   if(far){surface(k,M.plain,q=>ground(q,ring,.038,0xd4b080));return}
   if(!sheet)sheet={
     p:new Float32Array(1152*3),uv:new Float32Array(1152*2),
     band:new Float32Array(1152*3),idx:new Uint16Array(4096)
   }
   const {p,uv,band,idx}=sheet,key=(i+.167)/8
   let N=0,I=0
   function vertex(x,y,z,r,pad){
     p[3*N]=x;p[3*N+1]=y;p[3*N+2]=z
     uv[2*N]=c*(x-f.x)+s*(z-f.z);uv[2*N+1]=c*(z-f.z)-s*(x-f.x)
     band[3*N]=r;band[3*N+1]=key;band[3*N+2]=pad
     return N++
   }
   function face(a,b,c){
     idx[I++]=a;idx[I++]=b;idx[I++]=c
   }
   function top(P,h,pad){
     const poly=P.map(p=>world(...p))
     function emit(points){
       const a=N
       for(const [u,v] of points){
         const [x,z]=local(u,v)
         vertex(x,height(u,v)+h,z,0,pad)
       }
       // DTM clipping preserves the input winding.
       for(let b=a+1;b+1<N;b++)face(a,b+1,b)
     }
     if(height.polygon)height.polygon(poly,emit);else emit(poly)
   }
   top(ring,.038,0)
   // The measured cut sits 19 cm above turf. Follow every terrain
   // break at the upper seam, then descend below the adjoining turf.
   const [cx,cz]=pt(14,0),first=N
   function station(a,b){
     const m=max(1,ceil(hypot(a[0]-b[0],a[1]-b[1])/(near?1.12:4.65)))
     for(let n=0;n<m;n++){
       const [x,z]=local(a[0]+(b[0]-a[0])*n/m,a[1]+(b[1]-a[1])*n/m)
       const u=x-cx,v=z-cz,d=hypot(u,v)
       const width=.837+.117*sin(z*3.736+x*1.823)+.103*cos(x*1.265-z*1.951)
       const a1=x+u*.147/d,b1=z+v*.147/d,a2=x+u*width/d,b2=z+v*width/d
       vertex(x,grade(x,z)+.038,z,0,0)
       vertex(a1,grade(a1,b1)+.027,b1,.238,0)
       vertex(a2,grade(a2,b2)-.212,b2,1,0)
     }
   }
   function trace(P,fn){
     for(let j=0;j<P.length;j++){
       const a=world(...P[j]),b=world(...P[(j+1)%P.length])
       if(height.line)height.line(a,b,fn);else fn(a,b)
     }
   }
   trace(ring,station)
   for(let a=first;a<N;a+=3){
     const b=a+3===N?first:a+3
     face(a,b,b+1);face(a,b+1,a+1)
     face(a+1,b+1,b+2);face(a+1,b+2,a+2)
   }
   // These compacted wings extend over both survey levels. Turn the
   // outer shoulders down into the grass so no edge can float.
   for(const sign of [-1,1]){
     const pad=[pt(-.7,sign*7.33),pt(-6.08,sign*2.467),pt(-7.222,sign*3.174),
       pt(-7.31,sign*3.586),pt(-6.78,sign*4.164),pt(-2.343,sign*8.756),
       pt(-1.879,sign*9.143),pt(-1.356,sign*9.013),pt(-.72,sign*8.101)]
     if(sign>0)pad.reverse()
     top(pad,.063,1)
     const start=N
     trace(pad,a=>{
       const [x,z]=local(a[0],a[1])
       // Spread the shoulder across the team bench instead of
       // stretching the field UV over a near-vertical 19 cm cut.
       const [u,v]=f.uv(x,z),U=u+3.907,V=v*sign-5.729
       const run=(.71*U+.704*V)*.227,across=max(-.127,min(.832,(.71*V-.704*U)*.933))
       const [X,Z]=pt(u+.71*run-.704*across,v+sign*(.704*run+.71*across))
       vertex(x,grade(x,z)+.063,z,0,1)
       vertex(X,grade(X,Z)-.221,Z,.967,1)
     })
     for(let a=start;a<N;a+=2){
       const b=a+2===N?start:a+2
       face(a,b,b+1);face(a,b+1,a+1)
     }
   }
   if(N*3>p.length||I>idx.length)throw Error('Great Lawn field page capacity')
   const g=new T.BufferGeometry(),attr=(a,s)=>new T.BufferAttribute(a.subarray(0,s*N),s)
   g.setAttribute('position',attr(p,3));g.setAttribute('uv',attr(uv,2))
   g.setAttribute('color',attr(band,3));g.setIndex(new T.BufferAttribute(idx.subarray(0,I),1))
   g.computeVertexNormals();k.add(g,M.clay)
   if(!near)return
   const bags=[[12.934,12.934],[25.868,0],[12.934,-12.934]]
   const seat=(u,v,y)=>{const [x,z]=pt(u,v);return [x,grade(x,z)+y,z]}
   surface(k,M.plain,q=>{
     ground(q,[pt(-.215,0),pt(-.018,.218),pt(.215,.218),pt(.215,-.218),pt(-.018,-.218)],.058,0xf4eaca)
   })
   for(let [u,v] of bags){
     box(...seat(u,v,.079),.421,.082,.421,0xdbceae,-f.a-.785)
     box(...seat(u,v,.135),.381,.031,.381,0xebdebf,-f.a-.785)
   }
   box(...seat(13.72,0,.059),.173,.042,.61,0xe7dbbe,-f.a)
 }
 function screen(f){
   const {pt,i,active}=f
   const seat=(u,v,y)=>{const [x,z]=pt(u,v);return [x,grade(x,z)+y,z]}
   const iron=0x455044,galv=0x898f84
   const panels=fence.map(([u,v],j)=>[seat(u,v,.102),seat(u,v,4.17),seat(u+(j===0||j===3?0:2.06),v,5.318)])
   // Outer wings stay up at the full height. The central return
   // leans toward the pitch, held by two triangulated outriggers.
   surface(k,M.mesh,q=>{
     for(let n=1;n<panels.length;n++){
       const [a,b,c]=panels[n-1],[A,B,D]=panels[n]
       const t=hypot(a[0]-A[0],a[2]-A[2])
       q([...a,0,0],[...A,t,0],[...B,t,4.068],[...b,0,4.068])
       q([...b,0,4.068],[...B,t,4.068],[...D,t,n===3?5.216:6.43],[...c,0,n===1?5.216:6.43])
       beam(b,B,.059,iron)
       beam(c,D,.055,iron)
       if(near){
         beam(a,A,.067,iron)
         for(let h of [1.159,3.013])beam(seat(...fence[n-1],h),seat(...fence[n],h),.043,iron)
         const u=(fence[n-1][0]+fence[n][0])*.5,v=(fence[n-1][1]+fence[n][1])*.5
         beam(seat(u,v,-.13),seat(u,v,4.182),.067,iron)
         if(fine){
           const lift=seat(u+(n===2?2.06:1.03),v,5.318)
           beam(seat(u,v,4.17),lift,.039,galv)
         }
       }
     }
   })
   for(let n=0;n<panels.length;n++){
     const [a,b,c]=panels[n]
     const [u,v]=fence[n]
     if(!near){beam(a,seat(u,v,5.33),.103,iron);if(n===1||n===2)beam(b,c,.068,iron);continue}
     rod(...seat(u,v,-.162),...seat(u,v,5.367),.052,iron,8)
     if(n===1||n===2){
       beam(b,c,.057,iron)
       beam(seat(u,v,5.26),c,.043,galv)
     }
     rod(...seat(u,v,.047),...seat(u,v,.182),.073,galv,6)
     if(fine)for(let h of [1.159,4.17,5.368])box(...seat(u,v,h),.124,.054,.124,galv,-f.a)
   }
   if(!near)return
   for(let s of [-1,1]){
     const a=s<0?0:3,b=s<0?1:2
     const [x,z]=f.row[a],[X,Z]=f.row[b]
     const l=hypot(X-x,Z-z),L=(X-x)/l,B=(Z-z)/l
     const mark=(u,v,h)=>seat(x+u*L-s*v*B,z+u*B+s*v*L,h)
     // A pair of low, backless benches, each on three splayed feet.
     // Leave the place of the seated players untouched.
     for(const j of [-1,1]){
       const centre=l*.5+j*(l*.25-.112),half=l*.25-.166
       for(let a=0;a<3;a++){
         const v=(a-1)*.146
         const [U,Y,V]=mark(centre-half,v,.489),[P,H,Q]=mark(centre+half,v,.489)
         box((U+P)/2,(Y+H)/2,(V+Q)/2,.141,.062,half*2,[0x304e44,0x587468,0x45645b][a],atan2(P-U,Q-V),-Math.atan2(H-Y,2*half))
       }
       const support=[[-.223,.458],[-.196,.347],[-.098,.139],[-.134,.046],[.159,.046],[.108,.154],[.19,.348],[.211,.458]]
       surface(k,M.plain,q=>{
         for(const a of [-1,0,1]){
           const u=centre+(half-.211)*a
           const side=d=>support.map(([v,h])=>mark(u+d,v,h))
           const left=side(-.081),right=side(.081)
           for(let m=0;m<7;m++){
             const tone=[0x8b806a,0xbab198,0x86795e,0x716553,0x897e63,0xb8ad8e,0x887c62][m]
             q(left[m],left[m+1],right[m+1],right[m],tone)
           }
           for(let a of [left,right]){
             q(a[0],a[1],a[6],a[7],0x968e7c)
             q(a[1],a[2],a[5],a[6],0xc1b497)
             q(a[2],a[3],a[4],a[5],0x9c8d73)
           }
         }
       })
     }
     const yaw=A-f.a+atan2(-s*B,s*L)
     for(let j=0;j<(active?4:i%2?2:1);j++){
       if((j+2*i+s)%6===3)continue
       const [u,y,v]=mark(1.179+j*1.14,.006,.52)
       const [a,b]=world(u,v),datum=grade(u,v)+.05
       ;(k.parent.userData.diners??=[]).push([a,b,yaw+.097*(j-1),datum,y-datum,false,0,j%2===0,null,undefined,true])
     }
     if(active&&fine){
       const [x,y,z]=mark(.559,.469,.277)
       group(x,y,z,yaw-A,()=>{
         box(0,0,0,.547,.354,.315,i%2?0x324353:0x744332)
         box(0,-.164,0,.573,.061,.337,0x292728)
         for(let u of [-.169,.169]){
           box(u,.035,0,.045,.332,.332,0x202531)
           box(u,.198,0,.042,.065,.201,0x161924)
         }
         rod(.309,-.206,.047,.309,.033,.047,.062,0x9db7bb,8)
         rod(.309,.031,.047,.309,.096,.047,.039,0xf4ece1,6)
       })
       for(let d of [0,.238]){
         const a=mark(.569+d,.312,.077),b=mark(.599+d,-.232,.888)
         const m=b.map((q,i)=>q*.412+a[i]*.588)
         rod(...a,...m,.033,0xb5a57e,6);rod(...m,...b,.018,0x3c3c3c,6)
       }
     }
     // The square team bins sit at the inboard ends of the benches.
     const [cx,cy,cz]=mark(l+.024,.003,.064)
     group(cx,cy,cz,yaw-A,()=>{
       box(0,.31,0,.553,.617,.378,0x1d2726)
       box(0,.605,0,.581,.075,.401,0x384442)
       box(0,.649,0,.427,.015,.25,0x141917)
     })
   }
   // Conservancy field map, south to north and west to east. The
   // sign is attached to the centre support at the back of the net.
   const cell=[3,6,5,2,1,4,8,7][i]-1,u=cell%4/4,v=1-(cell>>2)/2
   const [U,Y,V]=seat(-6.008,0,2.69)
   box(U,Y,V,.024,.626,.453,0x485449,-f.a)
   surface(k,M.label,q=>{
     const corner=(s,t)=>[...seat(-6.027,s*.222,2.69+t*.309),u+(s>0?.246:.004),v-(t>0?.005:.495)]
     q(corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1))
   })
 }
 // One fabric mesh contains the blankets, rolled edges and small items.
 // Each vertex samples the local grade. Keep the original contacts for
 // the sitters and use the same cotton material as the other park lawns.
 let clothData
 function picnic(x,z,a,n){
   const c=cos(a),s=sin(a),pt=(u,v)=>[x+c*u-s*v,z+c*v+s*u]
   const wide=n%5!==3,paired=n%7!==0,base=-.173
   for(let side of paired?[-1,1]:[-1]){
     const [u,v]=pt(side*.542,-.197)
     const [U,V]=world(u,v)
     ;(k.parent.userData.diners??=[]).push([U,V,A-a-side*.732,grade(u,v)+base+(wide?.019:.006),.01,false,-side*.414,paired,'picnic',undefined,true])
   }
   if(!wide)return
   const D=clothData??={p:new Float32Array(16384),color:new Float32Array(16384),
     uv:new Float32Array(16384),index:new Uint16Array(24576),rgb:new T.Color(),N:0,I:0}
   const [X,Z]=world(x,z),R=cos(A-a),S=sin(A-a)
   function vertex(u,v,h,lum=1,b=0,d=0,style=0){
     const x=X+u*R+v*S,z=Z-u*S+v*R,j=3*D.N
     D.p[j]=x;D.p[j+1]=height(x,z)+base+h;D.p[j+2]=z
     D.uv[j]=b;D.uv[j+1]=d;D.uv[j+2]=style
     D.color[j]=D.rgb.r*lum;D.color[j+1]=D.rgb.g*lum;D.color[j+2]=D.rgb.b*lum
     return D.N++
   }
   function quad(i,j,h,k){
     D.index[D.I++]=i;D.index[D.I++]=j;D.index[D.I++]=h
     D.index[D.I++]=i;D.index[D.I++]=h;D.index[D.I++]=k
   }
   const w=fine?6:4,d=fine?5:4,start=D.N
   const style=1+(n*5+(n>>1))%4
   D.rgb.setHex([0xa64843,0x365970,0x934854,0x617975,0xb59d69,0x638ab0,0x6a7253,0x866189,0x856663][n%9])
   const bag=n%5!==2,bx=paired?.031+.057*sin(4.51*n):.531,bz=paired?-.587:-.32
   for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){
     const p=2*i/w-1,q=2*j/d-1
     const crest=sin(12.49*p+1.6*q+n+1.163*sin(q*5.244+n))+.62*cos(q*7.61-n*2.1)
     const corner=(p*q)**4,rim=max(abs(p),abs(q))
     const u=1.067*p*(1-.036*corner)+.017*crest+.028*q*sin(4.63*n)
     const v=.822*q*(1-.042*corner)+.021*cos(n*2.66+p*7.3+q*1.24)
     const fold=.0178+.0054*crest+.0046*cos(n+2*j-i)*rim**4
     const foot=1/(1+19*((paired?abs(u)-.54:u+.54)**2+(v+.197)**2))
     const pack=bag?1/(1+36*((u-bx)**2+(v-bz)**2)):0
     const k=vertex(u,v,fold,1.012+.101*crest-.428*foot-.494*pack,p,q,style)
     if(j&&i)quad(k-w-2,k-1,k,k-w-1)
   }
   let previous,last,first
   const cell=(x,y)=>start+x+y*(w+1)
   for(let i=0;i<=2*(w+d);i++){
     const j=i<w?cell(i,0):i<w+d?cell(w,i-w):i<2*w+d?cell(2*w+d-i,d):cell(0,2*w+2*d-i)
     const k=i===2*(w+d)?first:D.N++
     if(!i)first=k
     if(i<2*(w+d))for(let channel=0;channel<3;channel++){
       D.p[3*k+channel]=D.p[3*j+channel]-(channel===1?.039:0)
       D.color[3*k+channel]=.273*D.color[3*j+channel]
       D.uv[3*k+channel]=D.uv[3*j+channel]
     }
     if(i)quad(previous,j,k,last)
     previous=j;last=k
   }
   // A canvas tote with sloping gussets, dark opening and twin straps.
   if(bag){
     const tone=[0xc4a06a,0x96754d,0x425960,0x7b4b34,0x637457,0xa45944][n%6]
     const ring=[[-.966,-.721],[-.736,-1],[.769,-.913],[1,-.61],[.946,.71],[.729,1],[-.734,.993],[-1,.611]]
     const rows=[[.003,.163,.094,.48],[.048,.181,.113,.791],[.279,.191,.097,1.14],[.294,.187,.096,.78],[.268,.163,.071,.124]]
     const startBag=D.N
     D.rgb.setHex(tone)
     for(let j=0;j<rows.length;j++){
       const [h,w,d,shade]=rows[j]
       for(let i=0;i<8;i++){
         const [x,z]=ring[i],slump=h*.053*sin(n+1.99*i)
         const t=vertex(bx+x*w+.019*h,bz+z*d-.018*h,h+slump,shade*(1+.104*sin(2.43*i+n)),
           x*.618,z*.561,3)
         if(j){
           const b=t+(i===7?-7:1)
           quad(t-8,t,b,b-8)
         }
       }
     }
     D.rgb.setHex(0x241e18)
     const well=vertex(bx,bz,.197,1,0,0,3)
     for(let i=0;i<8;i++){
       D.index[D.I++]=well;D.index[D.I++]=startBag+32+(i+1)%8;D.index[D.I++]=startBag+32+i
     }
     D.rgb.setHex(n%3?0x5c3523:0x272836)
     for(let side of [-1,1])for(let i=0;i<=5;i++){
       const a=PI*i/5
       const u=bx+.118*cos(a),v=bz+side*.092-.012*sin(a),h=.257+.159*sin(a)
       const k=vertex(u-.012*cos(a),v,h-.012*sin(a))
       vertex(u+.012*cos(a),v,h+.012*sin(a))
       if(i)quad(k-2,k,k+1,k-1)
     }
   }
   if(!fine||n%3===2)return
   // Stagger reusable bottles and cups with dark lids beside the tote.
   const cup=n%2,x1=bx+(n%2&&!paired?1:-1)*.282,z1=bz+.062
   const shell=cup?0xe6d4ad:n%4?0x446f76:0x8a4d3b
   const rings=cup?[[.003,.035,shell],[.126,.046,shell],[.129,.05,0x32302a],[.149,.048,0x292927],[.153,.036,0x38332d]]:
     [[.003,.043,shell],[.177,.043,shell],[.211,.026,shell],[.216,.029,0xb9b8b1],[.241,.027,0x2f3028]]
   const count=7
   for(let j=0;j<rings.length;j++){
     const [h,r,hue]=rings[j]
     D.rgb.setHex(hue)
     for(let i=0;i<count;i++){
       const a=i*tau/count,t=vertex(x1+r*cos(a),z1+r*sin(a),h,j?1:.561)
       if(j){
         const b=t+(i===count-1?1-count:1)
         quad(t-count,t,b,b-count)
       }
     }
   }
   for(let i=2;i<count;i++){
     D.index[D.I++]=D.N-count;D.index[D.I++]=D.N-count+i;D.index[D.I++]=D.N-count+i-1
   }
 }
 function textiles(){
   const {p,color,uv,index,N,I}=clothData
   if(3*N>p.length||I>index.length)throw Error('Great Lawn blanket capacity')
   const g=new T.BufferGeometry()
   for(const [key,buffer]of [['position',p],['color',color],['weave',uv]]){
     g.setAttribute(key,new T.BufferAttribute(buffer.subarray(0,N*3),3))
   }
   g.setIndex(new T.BufferAttribute(index.subarray(0,I),1))
   g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,window.CityPicnics?.fabric?.(k)??M.plain)
   m.name='Great Lawn · blankets and totes';m.castShadow=fine;m.receiveShadow=true
   m.matrixAutoUpdate=false;k.parent.add(m)
   clothData=null
 }

 group(X,0,Z,A,()=>{
   for(let f of fields)k.phases(function diamond(){plate(f)})
   if(!far)k.phases(aprons)
   if(!far)for(let f of fields)k.phases(function backstop(){screen(f)})
   if(near)for(let n=0;n<groups.length;n+=8)k.phases(function lunches(){
     for(let j=n;j<min(n+8,groups.length);j++)picnic(...groups[j],j)
   })
   if(near)k.phases(textiles,function loopSeats(){spectators(k)})
 })
}
// The sunken 79th and 86th Street yards are part of the transverse
// roads. Keep the surveyed roofs legible in flight and screen the
// shallow exposed service frontage with a woodland understory.
// The planting marks are on park soil, away from survey trails.
// For each center the last number is the maximum half-spread on soil.
// Clearance includes surveyed building footprints, the Reservoir mask,
// road polygons, city pedestrian trails and 0.68 m for crown jitter.
const belts=[[[-83.3,-558,2.9],[-79.1,-568,2.9],[-74.5,-570,4.1],[-67.9,-571,4.1],[-65.4,-572,4.1],[-57.5,-560,1.7],[-55.3,-573,1.7],[-48.2,-562,2.3],[-44.2,-562,1.7],[-39.5,-563,2.3],[-30.4,-564,1.7],[-13.1,-570,4.1],[-9.3,-574,4.1],[-4.4,-570,4.1],[2,-573,4.1],[4.6,-575,4.1]],[[71.9,-583,4.1],[74.7,-581,4.1],[82.5,-581,4.1],[84.6,-581,4.1],[92,-580,3.5],[95.6,-582,4.1],[100.8,-581,4.1],[106.8,-585,4.1],[109.7,-586,4.1],[117.5,-579,4.1],[119.6,-579,4.1],[127.1,-580,4.1],[130.5,-581,4.1],[135.9,-576,4.1],[141.8,-575,4.1],[144.8,-575,4.1],[152.5,-572,4.1],[154.6,-572,4.1],[162.1,-563,2.3]],[[12.5,32,4.1],[14.7,32,4.1],[21.9,32,4.1],[25.7,28,4.1],[30.7,32,4.1],[36.9,32,4.1],[39.7,28,4.1],[47.5,31,4.1],[49.6,31,4.1],[57,26,4.1],[60.6,32,4.1],[65.7,23,4.1],[71.9,26,4.1],[74.7,32,4.1],[82.5,29,4.1],[84.6,32,4.1],[92,32,4.1],[95.6,24,4.1],[100.8,32,4.1],[106.8,31,4.1],[109.7,29,4.1],[117.5,28,4.1],[119.6,31,4.1],[127.1,31,4.1],[130.5,29,4.1]]]
function shops(k,id,poly,lod){
 const stable=id===1089496||id===1083838
 const west=id===1083819,yard=id===1083814||id===1088628
 if(!stable&&!west&&!yard)return false
 const {T,box,group}=k,far=lod===2,near=lod===0,rr=k.rng(id)
 const p=poly.map(a=>local(...a))
 if(p.reduce((s,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return s+x*b-z*a},0)>0)p.reverse()
 const grade=(x,z)=>k.height(...world(x,z))
 const heights=p.map(c=>grade(...c)),base=Math.min(...heights)-.24
 const top=base+(stable?4.19:west?3.528:4.151)
 const zinc=yard?0x61716a:stable?0x5b5b54:0x76766c
 const dark=0x3b403a,lime=0xb4ac8c
 function yardPalette(){
   const map=k.tex(384,256,(g,w,h)=>{
     const R=k.rng(7341)
     g.fillStyle='#9d8c78';g.fillRect(0,0,w,h)
     for(let j=0;j<22;j++)for(let i=0;i<14;i++){
       const x=32*i-(j%2)*16,y=h*j/22
       g.fillStyle=['#78513e','#745443','#825342','#876346','#946044','#916751'][floor(R()*6)]
       g.fillRect(x+.39,y+.37,31.14,h/22-.682)
       g.fillStyle='#261e1a41';g.fillRect(x+.51,y+9.39,31,1.68)
       for(let v=0;v<6;v++)g.fillRect(x+R()*29,y+2+6*R(),.8+R()*2,1)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.342,.563);map.anisotropy=4
   return new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
 }
 const brick=far?null:k.shared.transverseBrick||=yardPalette()
 const flat=k.shared.transverseBase||=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 group(X,0,Z,A,()=>{
   surface(k,flat,q=>{
     const faces=T.ShapeUtils.triangulateShape(p.map(c=>new T.Vector2(...c)),[])
     const at=([x,z])=>[x,top,z]
     for(const [a,b,c] of faces)q(at(p[a]),at(p[b]),at(p[c]),null,zinc)
   })
   surface(k,brick||flat,q=>{
     for(let i=0;i<p.length;i++){
       const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=hypot(u-x,v-z)
       const depth=top-base+.461
       q([x,base-.461,z,0,0],[u,base-.461,v,len,0],[u,top,v,len,depth],[x,top,z,0,depth],far?0x55564b:stable?0xe8d7be:0xbfbeb1)
       if(far||len<1.8)continue
       const yaw=-atan2(v-z,u-x)
       group((u+x)/2,top,(v+z)/2,yaw,()=>{
         box(0,-.063,.036,len+.014,.203,.231,dark)
         box(0,.068,.022,len+.025,.079,.292,0xa7a596)
         if(len>3.41)box(0,-.382,.026,len,.084,.187,lime)
         const n=Math.max(1,floor(len/4.12))
         const north=cos(yaw)<-.38
         if(!near){
           if(north&&len>7)box(0,-1.734,.017,len*.838,1.14,.066,0x50483e)
           return
         }
         for(let j=0;j<n;j++){
           const w=len/n,t=(j+.5)*w-len*.5
           if(w<2.52)continue
           const bay=north&&w>3.47
           const W=bay?min(w-.91,3.38):w*.525
           const H=bay?top-base-.687:1.064
           const y=bay?-H*.5-.68:-1.629
           box(t,y,.039,W,H,.091,bay?0x4c5245:0x394339)
           if(!bay){
             for(let a of [-1,1])box(t,y+a*.53,.088,W+.188,.099,.162,lime)
             box(t,y,.088,.044,1.056,.039,0x635e50)
             continue
           }
           for(let s of [-1,1])box(t+s*(W*.5+.12),y,.116,.205,H+.137,.268,0xa4a086)
           box(t,y+H*.5,.089,W+.48,.147,.186,0x968e7a)
           if(stable){
             for(let v of [-1,0,1])box(t,y+v*.437*H,.122,W,.088,.097,dark)
             for(let i of [-1,1])for(let s of [-1,1]){
               const size=hypot(H*.416,W*.468)
               box(t+W*.251*i,y-.214*H,.134,size,.086,.066,0x626654,0,0,s*atan2(H*.416,W*.468))
             }
           }else{
             for(let n=0;n<8;n++)box(t,y+H*(n/8-.46),.112,W,.04,.031,0x69705e)
           }
         }
       })
     }
   })
   // Simple folded roof bays, rendered as dark vented roofs through the
   // trees at a distance. Small standing seams read from low flight.
   if(!far){
     const [x,z,w,d,ry]=stable?id===1083838?[86.7,-559,7.72,10.94,0]:[125.65,-549,38.2,21.16,-.132]:
       west?[-37.59,-540.57,73,9.65,.057]:id===1083814?[46.81,55.68,45.91,12.98,0]:[114.77,56.84,22.3,10.81,-.22]
     group(x,top,z,ry,()=>{
       const rise=stable?1.313:yard?.731:.238
       const D=hypot(d*.5,rise),r=atan2(rise,d*.5)
       for(let s of [-1,1]){
         box(0,rise*.5,s*d*.25,w,.183,D+.141,zinc,0,s*r)
         if(near)for(let i=0;i<floor(w/1.44);i++)box(i*1.44-w*.5+.589,rise*.5+.1,s*d*.25,.043,.043,D+.019,0x77786b,0,s*r)
       }
       surface(k,flat,q=>{
         for(let s of [-1,1]){
           const X=s*w*.5
           q([X,0,-d*.5],[X,0,d*.5],[X,rise,0],null,0x5a574b)
         }
       })
       if(near)for(let i=0;i<floor(w/9.5);i++){
         const a=i*9.5-w*.5+6.21
         box(a,.411+rise,0,.891,.682,.858,dark)
         box(a,.819+rise,0,1.088,.135,1.033,0x737467)
       }
     })
   }
   const idx=west?0:id===1089496?1:id===1083814?2:-1
   if(idx<0)return
   const rows=belts[idx]
   const voids=(x,z)=>window.CityTransverse?.mask?.(...world(x,z))
   if(near&&k.world?.motion?.t?.planted){
     const saplings=[]
     for(let i=1;i<rows.length;i+=4){
       const [x,z]=rows[i]
       const sapling=[x,grade(x,z)-.218,z,5.9+rr()*3.4,2.19+rr()*.77,.218+rr()*.151,[1,4,6,9,15][i%5],rr()*tau]
       if(!voids(x,z)&&![0,1,2,3,4,5,6,7].some(n=>voids(x+cos(n*tau/8)*1.83,z+sin(n*tau/8)*1.83)))saplings.push(sapling)
     }
     k.world.motion.t.planted(saplings,{name:'Transverse woodland'})
   }
   // The stair approaches see these belts at arm's length. Preserve
   // their surveyed clearances and leave the larger saplings in place.
   // At street level use the shared close leaf and cane meshes. In
   // flight project the low shrubs from exactly the same planting pins.
   const bed=near&&window.CityBotanical?.(k,{name:'Transverse verge',seed:4712+idx})
   const r=k.rng(8297+idx),cover=[]
   function bush(X,Z,w,H,stretch,yaw){
     if(voids(X,Z))return
     const y=grade(X,Z),radius=w*.772+.155
     let slope=0
     for(let i=0;i<12;i++){
       const a=i*tau/12,u=cos(a)*radius,v=sin(a)*radius
       if(voids(X+u,Z+v)||i%2===0&&voids(X+.5*u,Z+.5*v))return
       slope=max(slope,abs(grade(X+u,Z+v)-y))
     }
     if(slope>.29+radius*.43)return
     // Seat the rosette just inside the bank, including on a convex
     // shoulder where the ungraded soil patch would float downhill.
     const base=y-.213-min(.19,slope*.432)
     if(bed)bed.add('laurel',X,base,Z,w,H,0xf6f2ce,{yaw,aspect:stretch})
     else cover.push([X,base,Z,w,H,stretch,yaw])
   }
   for(const [x,z,clear] of rows){
     const a=r()*tau,w=min(.949*clear,1.81+1.17*r())
     const h=min(w*1.158,1.534+r()*1.427)
     bush(x,z,w,h,.781+.195*r(),a)
     const side=(clear-.65)*(.37+.27*r())
     for(let j=0;j<2;j++){
       const b=a+2.88*j+.284*r(),X=x+cos(b)*side,Z=z+sin(b)*side
       const v=min(clear-side-.21,.74+.987*r())
       if(v<.58)continue
       bush(X,Z,v,v*(.576+.361*r()),.71+.276*r(),b+.39)
     }
   }
   if(bed){bed.flush();return}
   if(!cover.length)return
   if(!k.shared.yardThicket){
     const map=k.tex(256,192,(g,w,h)=>{
       const R=k.rng(47764)
       for(let i=0;i<34;i++){
         const x=19+R()*(w-38),y=34+113*R()-23*sin(x/86)
         g.strokeStyle='#554931';g.lineWidth=1.77
         g.beginPath();g.moveTo(w*.51,h);g.quadraticCurveTo(w*.51,h*.57,x,y);g.stroke()
         for(let j=0;j<25;j++){
           const a=j*2.399,d=22*R(),u=x+cos(a)*d,v=y+sin(a)*d
           g.fillStyle=['#354d25','#4e6532','#587840','#668940','#83a34b'][floor((.67*R()+.31*(1-v/h))*5)]
           g.beginPath();g.ellipse(u,v,3+R()*7,2+R()*3,a+.46,0,tau);g.fill()
         }
       }
     })
     const m=new T.MeshLambertMaterial({map,alphaTest:.27,alphaToCoverage:!k.eco,vertexColors:true,side:T.DoubleSide})
     m.name='Transverse · low shrub profiles'
     m.userData.noShadow=true;m.emissiveMap=map;m.emissive.setHex(0x787f7b)
     k.shared.yardThicket=m
   }
   surface(k,k.shared.yardThicket,q=>{
     for(const [x,y,z,w,h,aspect,yaw] of cover){
       const tint=[0xd8e6cf,0xf2f2d2,0xdfe7ba][floor(r()*3)]
       for(let j=0;j<2;j++){
         const a=yaw+j*PI*.5,R=w*(j?aspect:1)*.646,u=cos(a)*R,v=sin(a)*R
         q([x-u,y,z-v,0,0],[x+u,y,z+v,1,0],[x+u,y+h,z+v,1,1],[x-u,y+h,z-v,0,1],tint)
       }
     }
   })
 })
 return true
}
// The planted pine walk and adjoining groves. These are existing
// city stems, matched to evergreen patches in the 2022 and 2024
// leaf-off orthophotos. The optional third value describes crown
// silhouette only (0 open, 1 compact). Species are not surveyed.
const pinetum=[
   [-1143.83,-7306.12,1],[-1157.5,-7299.81],[-1138.23,-7295.38,0],[-1132.56,-7290.66,0],
   [-1203.05,-7288.6,1],[-1159.78,-7287.57],[-1126.63,-7281.62,0],[-1149.72,-7278.39,1],
   [-1168.15,-7274.38,0],[-1185.61,-7272.5,1],[-1159.06,-7272.42,0],[-1118.29,-7272.42,1],
   [-1178.95,-7269.95],[-1146.56,-7269.72,0],[-1171.76,-7266.22,0],[-1118.9,-7265.65,0],
   [-1100.89,-7264.38,1],[-1186.47,-7263],[-1157.76,-7262.53,0],[-1181.74,-7259.36,0],
   [-1163.97,-7259.17,0],[-1084.96,-7256.72,1],[-1170.09,-7255.49,0],[-1185.56,-7254.26,0],
   [-1150.12,-7251.88,0],[-1177.14,-7251.19,0],[-1112.42,-7250.61,0],[-1098.32,-7250.02,0],
   [-1106.92,-7247.95,1],[-1172.68,-7247.74,0],[-1183.81,-7246.72,0],[-1162.13,-7245.55,0],
   [-1168.32,-7240.1],[-1088.28,-7237.45,0],[-1123.27,-7233.22],[-1086.28,-7230.45,0],
   [-1150.48,-7223.53,0],[-1097.29,-7219.79,0],[-1090.5,-7219.56],[-1099.57,-7213.6,1],
   [-1142.02,-7212.79,1],[-1135.7,-7209.62,0],[-1156.57,-7203.32,0],[-1120.94,-7192.23,1],
   [-1133.43,-7183.07,1],[-1179.17,-7181.55],[-1224.14,-7178.76,1],[-1140.58,-7177.84],
   [-1158.25,-7177.54,0],[-1147.92,-7174.44,0],[-1154.72,-7171.97],[-1224.28,-7171.68,1],
   [-1229.86,-7165.87],[-1136.41,-7164.5,1],[-1219.85,-7162.8,1],[-1229.19,-7159.56,0]
]
// Arthur Ross Pinetum, north of the lawn. Keep the entire play area
// open. Only the actual legs, chains, seats and tables stop a walker.
const pinetumSite=(()=>{
  const x=-1201.24,z=-7217.95,a=-.5822,c=cos(a),s=sin(a)
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const rows=[[-13.6,1.15,3.092],[14.7,-1.65,2.433]]
  const bars=[[23.26,24.53,-2.06,2.139],[24.78,26.17,-2.18,2.596]]
  const tables=[
    [-1126.88,-7243.63,0],[-1121.13,-7242.63,-0.31],[-1129.5,-7222.75,-0.69],
    [-1138.63,-7203.63,-0.719],[-1155.5,-7195.63,-0.537],[-1137.5,-7171.63,-0.216],
    [-1114.09,-7267.15,-0.624],[-1164,-7231,0.054],[-1197,-7268,0.724]
  ]
  const posts=[
    [-1167,-7287.95],[-1189,-7275],[-1192.21,-7258],[-1183.74,-7242.84],
    [-1165.79,-7236.05],[-1149.21,-7244.1],[-1142,-7263],[-1151.1,-7281.84],
    [-1240.31,-7227.06],[-1222.06,-7202.79],[-1205.74,-7190.52],[-1182.31,-7181.89],
    [-1149.05,-7186.26]
  ]
  // Native play surface perimeter, centimetres at (-1201,-7218).
  // Retain the extra vertices where the two source tiles meet.
  const rim=[
    [-481,-1610],[-972,-1757],[-1326,-1831],[-1685,-1881],[-1996,-1904],[-2152,-1875],
    [-2297,-1813],[-2426,-1722],[-2532,-1605],[-2611,-1468],[-2659,-1318],[-2674,-1161],
    [-2655,-1004],[-2478,-721],[-2287,-449],[-2081,-187],[-1862,64],[-1630,303],
    [-1386,530],[-1130,743],[-863,943],[-586,1128],[-300,1298],[-5,1452],
    [298,1591],[608,1714],[863,1800],[923,1820],[1244,1910],[1688,2013],
    [1810,2024],[2024,1994],[2176,1931],[2310,1835],[2342,1800],[2420,1713],
    [2501,1569],[2547,1411],[2558,1246],[2532,1083],[2470,931],[1969,181],
    [1640,-213],[1275,-572],[876,-895],[448,-1177],[-6,-1416]
  ].map(([dx,dz])=>[-1201+dx*.01,-7218+dz*.01])
  // Surveyed play surfaces sit 185 mm above the adjoining turf.
  // Roll this small change out to an uneven earth shoulder, pinched
  // at the trunk by the eastern tip. Clipped terrain vertices and
  // walkers use identical barycentric stations on its two triangles.
  let apron,rowsByZ
  function edgeRoll(){
    if(apron)return
    rowsByZ=new Map()
    const end=rim.length
    const outer=rim.map(([X,Z],i)=>{
      const [l,t]=rim[(i+end-1)%end],[r,b]=rim[(i+1)%end]
      const dx=r-l,dz=b-t
      const width=min(.834+.133*sin(i*1.4),.279+.461*max(0,abs(i-34.5)-.5))
      const off=width/hypot(dx,dz)
      return [X-dz*off,Z+dx*off]
    })
    function triangle(A,B,C,w){
      const [x,z]=A,dx=B[0]-x,dz=B[1]-z,ex=C[0]-x,ez=C[1]-z
      const d=1/(dx*ez-ex*dz)
      const q={face:[A,B,C],x,z,w,du:ez*d,dv:-ex*d,eu:-dz*d,ev:dx*d}
      for(let j=floor(min(z,B[1],C[1]));j<=floor(max(z,B[1],C[1]));j++){
        if(!rowsByZ.has(j))rowsByZ.set(j,[])
        rowsByZ.get(j).push(q)
      }
      return q
    }
    apron=rim.map((p,i)=>{
      const j=(i+1)%end
      return [triangle(p,outer[j],rim[j],0),triangle(p,outer[i],outer[j],1)]
    })
  }
  function lift(X,Z){
    const bin=rowsByZ?.get(floor(Z))
    if(bin)for(const q of bin){
      const x=X-q.x,z=Z-q.z
      const u=x*q.du+z*q.dv,v=x*q.eu+z*q.ev
      if(u>=-1e-6&&v>=-1e-6&&u+v<1.000001)return .185*(1-u-v*q.w)
    }
    return 0
  }
  function open(X,Z){
    const dx=X+1168,dz=Z+7237
    if(abs(dx)>81||abs(dz)>77)return false
    const edge=.039*sin(.314*X+.182*Z)+.062*cos(.133*X-.221*Z)
    return (dx/76)**2+(dz/70)**2<1+edge||
      ((dx-23)/26)**2+((dz-49)/32)**2<1+edge||
      ((dx+48)/24)**2+((dz-13)/39)**2<1+edge
  }
  function blocked(X,Z){
    for(const [tx,tz,angle]of tables){
      const dx=X-tx,dz=Z-tz
      if(abs(dx)>1.44||abs(dz)>1.44)continue
      const C=cos(angle),S=sin(angle)
      if(abs(dx*C-dz*S)<1.074&&abs(dx*S+dz*C)<.918)return true
    }
    const dx=X-x,dz=Z-z
    if(abs(dx)>27||abs(dz)>21)return false
    const u=c*dx-s*dz,v=s*dx+c*dz
    for(const [l,r,t]of bars)if(abs(v-t)<.185&&(abs(u-l)<.185||abs(u-r)<.185))return true
    for(const [U,V,H]of rows){
      const p=abs(u-U),q=abs(v-V)
      if(p>8.452||q>1.52)continue
      const j=Math.round(p/4.12)
      if(abs(p-j*4.12)<.192){
        // The belt row's intermediate posts are vertical. A-frame
        // legs on the ends and tot row leave room beneath the apex.
        if(H>3&&j<2){if(q<.183)return true}
        else if(q<(H>3?1.485:1.207)&&q>(H>3?.381:.104))return true
      }
      if(q<.284&&abs(p%2.06-1.03)<.397)return true
    }
    return false
  }
  function build(k,surfaceFinish){
    const T=k.T,b=k.box,r=k.rod
    const height=(X,Z)=>k.height?.(X,Z)??0
    const soil=(u,v)=>height(...point(u,v))+.021
    const frame=0x373b33,iron=0x222522,pivot=0x796f62,steel=0x827f71
    const signs=[-1,1]
    // Split along every elevation seam. The native .012 walk layer
    // remains continuous underneath this 9 mm finish.
    const pos=[],uv=[],types=[],index=[],colors=[],color=new T.Color()
    function vertex([X,Z],station){
      pos.push(X,height(X,Z)+.021-.197*max(0,station-1),Z)
      uv.push((X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c)
      types.push(4+station)
      color.setHex(0xb0966d)
      colors.push(color.r,color.g,color.b)
    }
    function face(points,station){
      function top(ring){
        const n=types.length
        for(const p of ring)vertex(p,station(p[0],p[1]))
        for(let j=2;j<ring.length;j++)index.push(n,n+j-1,n+j)
      }
      if(k.height?.polygon)k.height.polygon(points,top)
      else top(points)
    }
    function patch(i){
      edgeRoll()
      for(let j=i;j<min(rim.length,i+8);j++){
        const p=rim[j],q=rim[(j+1)%rim.length],u=q[1]-p[1],v=p[0]-q[0]
        const slope=1/((p[0]-x)*u+(p[1]-z)*v)
        face([[x,z],p,q],(X,Z)=>((X-x)*u+(Z-z)*v)*slope)
        for(const t of apron[j])face(t.face,(X,Z)=>1+(X-t.x)*(t.du+t.w*t.eu)+(Z-t.z)*(t.dv+t.w*t.ev))
      }
    }
    function surface(){
      const g=new T.BufferGeometry()
      for(const [name,src,w]of [['position',pos,3],['uv',uv,2],['csType',types,1],['color',colors,3]])
        g.setAttribute(name,new T.Float32BufferAttribute(src,w))
      g.setIndex(index);g.computeVertexNormals()
      const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.916,side:T.DoubleSide})
      material.name='Pinetum · wood chips and trampled grass'
      if(k.shared?.grassScan?.noise)surfaceFinish(material,k.shared.grassScan.noise)
      k.onStageCancel?.(()=>material.dispose())
      const o=new T.Mesh(g,material)
      o.name='Pinetum · earth';o.receiveShadow=true;k.parent.add(o)
    }
    // Shared moulds. A flexible U-section for the high swings and
    // tapered buckets with a front strap and two leg openings.
    function mould(bucket){
      const p=[],i=[]
      function quad(a,b,c,d){
        let n=p.length/3
        p.push(...a,...b,...c,...d);i.push(n,n+1,n+2,n,n+2,n+3)
      }
      if(!bucket){
        const P=(j,t,h)=>[.057*j,.009*j*j+h,.082*t]
        for(let j=-4;j<4;j++){
          const n=j+1
          quad(P(j,-1,0),P(j,1,0),P(n,1,0),P(n,-1,0))
          quad(P(j,1,-.022),P(j,-1,-.022),P(n,-1,-.022),P(n,1,-.022))
          quad(P(j,1,0),P(j,1,-.022),P(n,1,-.022),P(n,1,0))
          quad(P(n,-1,0),P(n,-1,-.022),P(j,-1,-.022),P(j,-1,0))
        }
      }else{
        const P=(j,y,rad)=>[rad*cos(j*tau/14),y,rad*sin(j*tau/14)*.89]
        for(let j=0;j<14;j++){
          const n=j+1
          const vent=j===1||j===2||j===4||j===5
          const shape=vent?[[.134,.2],[.211,.213],[.211,.191],[.134,.181]]:
            [[0,.151],[.211,.213],[.211,.191],[.027,.134]]
          for(let l=1;l<shape.length;l++){
            const a=shape[l-1],b=shape[l]
            quad(P(j,...a),P(j,...b),P(n,...b),P(n,...a))
          }
          const m=p.length/3
          p.push(0,.025,0,...P(n,.027,.136),...P(j,.027,.136),0,0,0,...P(j,0,.151),...P(n,0,.151))
          i.push(m,m+1,m+2,m+3,m+4,m+5)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
      return g
    }
    const hardware=[]
    function beams([u,v,h]){
      const high=h>3,L=soil(u-8.24,v)+h,R=soil(u+8.24,v)+h
      const y=t=>(L+R)*.5+t*(R-L)/16.48
      hardware.push({u,v,y,high,seat:mould(!high)})
      r(u-8.328,y(-8.328),v,u+8.328,y(8.328),v,.057,frame,8)
      for(let j=-2;j<=2;j++){
        const t=j*4.12,p=u+t,top=y(t)
        r(p-.106,y(t-.106),v,p+.106,y(t+.106),v,.074,iron,6)
        if(high&&abs(j)!==2)r(p,soil(p,v)-.031,v,p,top,v,.047,frame,6)
        else for(const side of signs){
          const q=v+side*(high?1.299:1.021)
          r(p,soil(p,q)-.044,q,p,top,v,.048,frame,6)
          r(p,soil(p,q)-.019,q,p,soil(p,q)+.039,q-side*.023,.069,pivot,6)
        }
      }
    }
    function pullups(){
      for(const [l,w,v,h]of bars){
        const y=soil((l+w)*.5,v)+h
        for(const t of [l,w]){
          r(t,soil(t,v)-.034,v,t,y+.082,v,.049,iron,8)
          r(t,y+.055,v,t,y+.099,v,.053,frame,8)
          r(t,soil(t,v)-.011,v,t,soil(t,v)+.051,v,.079,pivot,6)
        }
        r(l,y,v,w,y,v,.019,0x52524c,8)
      }
    }
    function swings(id,first){
      const {u,v,y,high,seat}=hardware[id],move=new T.Matrix4()
      for(let j=first;j<first+4;j++){
        const t=(j-3.5)*2.06,p=u+t
        const z=v+.041*sin(j*5.711+id),h=soil(p,v)+(high?.449:.691)+.021*sin(j*2.489)
        k.add(seat,j%3===1?0x373433:0x242421,move.makeTranslation(p,h,z))
        for(const side of signs){
          const U=t+side*.359,V=u+U,Y=y(U)
          const X=p+side*(high?.228:.201),H=h+(high?.124:.164)
          r(V-.035,Y,v,V+.035,Y,v,.068,pivot,6)
          r(V,Y-.043,v,V,Y-.136,v,.018,steel,5)
          r(V,Y-.118,v,X,H,z,.0081,steel,4)
          r(X,H-.024,z,X+side*.014,H+.086,z,.016,0x5e5a4f,5)
        }
      }
    }
    // Small independent lunch groups. Leave the visitors' hand
    // rests and the full width of both seat boards unobstructed.
    function lunch(i){
      const h=.773
      function vessel(x,z,p,n){
        for(let j=0;j<p.length;j++){
          const [base,top,radius,color]=p[j]
          r(x,h+base,z,x,h+top,z,radius,color,n)
        }
      }
      if(i===0){
        vessel(.374,.135,[[0,.021,.039,0x474f4f],[.021,.188,.041,0x428083],
          [.188,.199,.035,0x5c9395],[.199,.212,.028,steel],[.212,.247,.026,iron]],9)
        b(.374,h+.254,.135,.038,.012,.016,iron,.321)
        return
      }
      if(i!==7)return
      for(const t of signs){
        const x=t*.542,z=t*.184
        vessel(x,z,[[0,.026,.031,0xd2c6ac],[.026,.079,.038,t<0?0x967449:0x4c655e],
          [.079,.11,.039,0xe2d5ba],[.11,.121,.044,iron],[.121,.131,.039,0x424039]],9)
        b(x+.021*t,h+.133,z-.014,.017,.0045,.008,0x181612,.655)
      }
      // Cream leaves over a green binding, page marker and pencil.
      k.group(.066,h,0,-.084,()=>{
        b(0,.006,0,.279,.012,.192,0x42503e)
        for(const t of signs)b(t*.067,.017,0,.133,.014,.179,0xd9cfb1,0,0,t*.055)
        b(-.008,.023,.082,.004,.008,.064,0x934833)
        r(.193,.005,-.031,.206,.005,.104,.0046,0x9f542d,5)
      })
      k.group(-.637,h,.045,.212,()=>{
        b(0,.046,0,.148,.092,.086,0xab8458)
        for(const t of signs)b(0,.122,t*.026,.148,.071,.012,0xb28c60,0,-t*.478)
        b(0,.15,0,.155,.021,.027,0x8b653f,0,-.106)
      })
      k.group(.633,h,-.095,.292,()=>{
        b(0,.0016,0,.201,.0032,.183,0xd9cbae)
        for(let j=-3;j<=3;j++){
          const x=j*.019,z=j*j*.0038,radius=.024-j*j*.0018
          r(x-.011,.004+radius,z-.006*j,x+.011,.004+radius,z+.006*j,
            radius,j%2?0xac622c:0xc78845,6)
        }
      })
    }
    function picnic(i){
      const [X,Z,angle]=tables[i],c=cos(angle),s=sin(angle)
      const y=height(X,Z)-.173
      const warm=[0x896041,0x896549,0x74523b,0x946d4e,0x815b40,0x78543d]
      const trim=[0x644533,0x5d422f,0x714f36][i%3]
      // A thin bevel and a worn surface sit on the existing shadow
      // planks. Keep the grain, end checks and screws in board metres
      // even when this table is rotated around a different pine.
      let serial=0
      function slat(z,h,w,tint){
        const y0=h+.026,d=w*.5,tag=7.2+.634*sin(i*1.413+serial++*2.954)
        b(0,h-.003,z,1.967,.046,w,tint)
        const first=types.length
        color.setHex(tint)
        function corner(u,v,lift,shade){
          const Xw=X+c*u+s*(z+v),Zw=Z-s*u+c*(z+v)
          pos.push(Xw,y+y0+lift,Zw)
          uv.push(u,v);types.push(tag)
          colors.push(color.r*shade,color.g*shade,color.b*shade)
        }
        for(const inset of [0,.0045]){
          const a=.9835-inset,m=d-inset,shift=inset?0:-.006,light=inset?1.11:.819
          corner(-a,-m,shift,light);corner(-a,m,shift,light)
          corner(a,m,shift,light);corner(a,-m,shift,light)
        }
        for(let j=0;j<4;j++){
          const a=first+j,b=first+(j+1)%4
          index.push(a,b,b+4,a,b+4,a+4)
        }
        index.push(first+4,first+5,first+6,first+4,first+6,first+7)
      }
      k.group(X,y,Z,angle,()=>{
        lunch(i)
        for(let j=-2;j<=2;j++)slat(j*.147,.747,.139,warm[(i+j+5)%6])
        for(const t of signs){
          for(const m of signs)slat(t*(.638+m*.079),.437,.15,warm[(i+2*t+m+6)%6])
          b(.617*t,.654,0,.076,.134,.753,trim)
          b(.617*t,.348,0,.076,.127,1.508,trim)
          for(const side of signs){
            const u=t*.699,v=side*.502
            const foot=height(X+c*u+s*v,Z-s*u+c*v)-.173-y-.061
            const d=.681-foot
            b(u,foot+d*.5,side*.363,.078,hypot(d,.278),.131,trim,0,-side*atan2(.278,d))
            if(!k.eco)for(const h of [.363,.645]){
              const w=side*(.502-.278*(h-foot)/d)
              r(u+t*.031,h,w,u+t*.048,h,w,.016,steel,6)
            }
          }
          b(.416*t,.523,0,.656,.077,.057,trim,0,0,-t*.604)
        }
      })
    }
    for(let j=0;j<rim.length;j+=8)k.phases(function pinetumGrade(){patch(j)})
    k.group(x,0,z,a,()=>{
      k.phases(pullups)
      for(const row of rows)k.phases(function swingBeam(){beams(row)})
      for(let i=0;i<rows.length;i++)for(let j=0;j<8;j+=4)
        k.phases(function pinetumChains(){swings(i,j)})
    })
    for(let i=0;i<tables.length;i++)k.phases(function cedarTable(){picnic(i)})
    k.phases(surface)
  }
  return {point,posts,tables,rim,rows,bars,open,lift,blocked,build,coversPlay:(X,Z)=>abs(X-x)<.021&&abs(Z-z)<.021}
})()
window.Landmarks||={}
window.Landmarks.greatLawn={
  label:'Great Lawn ballfields',bins:[],lon,lat,north:29,w:235,depth:416,h:46,
  absoluteY:true,nearRange:127,midRange:619,phased:true,phaseMid:true,
  cuts,covers,block,build,fields,world,games,shops,clearPlanting,loop,pinetum,pinetumSite
}
})()
