// Warm season, open lawns. Small, quiet groups on fabric with packed lunches.
// https://madisonsquarepark.org/park/park-guide/location/oval-lawn/
// https://www.centralparknyc.org/activities/guides/picnic-guide
// https://www.centralparknyc.org/locations/sheep-meadow
;(()=>{
'use strict'
const {sin,cos,abs,min,max,floor,PI,exp}=Math
// Hand-placed between the actual tree points and inside the surveyed turf.
// Flatiron park coordinates first, then projected Sheep Meadow metres.
const lunches=[
 [46,-198,.34],[56,-191,-.42],[67,-181,.26],[40,-182,1.35],[33,-169,2.161],
 [49,-164,-.64],[74,-167,1.96],[65,-157,.8],[43,-147,-1.76],[61,-141,2.28]
]
const weekends=[
 [-1032,-5882,-.21],[-1051,-5872,.151],[-986,-5866,.823],[-1070,-5854,.732],
 [-1112,-5852,-.313],[-1132,-5865,1.51],[-1157,-5844,-1.72],[-1014,-5839,-.452],
 [-997,-5826,-.24],[-1097,-5821,2.43],[-1081,-5812,.212],[-1142,-5801,-.908],
 [-1130,-5798,.324],[-1167,-5789,.112],[-1067,-5793,.296],[-1058,-5796,-.592],
 [-1047,-5790,-1.314],[-1063,-5786,-.462],[-991,-5782,1.173],[-974,-5788,-.832],
 [-1149,-5761,-1.132],[-1131,-5753,.512],[-1099,-5748,-.112],[-1052,-5759,.89],
 [-1127,-5725,1.543],[-1037,-5728,-.107],[-943,-5742,-.124],[-960,-5769,2.14],
 [-972,-5735,-1.115],[-987,-5729,-.32],[-947,-5720,1.187],[-1015,-5778,.743]
]
// Additional sites checked against the park mesh in sources/meadow.cjs.
weekends.push(
 [-1118,-5804,0.16],[-1137,-5791,0.7],[-1169,-5756,-0.67],[-1045,-5811,1.65],[-986,-5798,-2.11],[-1072,-5733,-0.32],
 [-968,-5876,-0.52],[-946,-5773,-2.39],[-1019,-5819,-1.09],[-989,-5877,0.4],[-990,-5742,-0.39],[-1050,-5743,0.55],
 [-1126,-5820,-0.98],[-1151,-5744,-2.22],[-1154,-5864,1.52],[-1075,-5748,2.43],[-995,-5844,0.76],[-1002,-5831,-2.95],
 [-981,-5777,-0.99],[-934,-5846,0.06],[-999,-5804,2.81],[-1000,-5738,-1.39],[-1087,-5825,1.47],[-1031,-5756,-2.42],
 [-1059,-5849,-0.63],[-1044,-5845,2.25],[-1145,-5751,1.34],[-1109,-5812,-2.85],[-955,-5744,-1.03],[-1103,-5722,1.24],
 [-1102,-5796,0.63],[-1053,-5730,-0.59],[-1028,-5768,2.99],[-1010,-5818,2.74],[-970,-5850,-1.97],[-1030,-5837,0.44],
 [-1178,-5753,-2.25],[-1088,-5780,1.69],[-950,-5731,0.4],[-954,-5786,-1.32],[-957,-5835,-2.81],[-1105,-5856,-1.94],
 [-1168,-5800,0.57],[-1081,-5756,-2.87],[-1087,-5728,-2.83],[-1004,-5871,2.81],[-1094,-5757,0.97],[-1028,-5830,-2.13],
 [-955,-5758,-0.55],[-936,-5753,1.47],[-981,-5828,0.12],[-983,-5846,-1.26],[-1082,-5736,0.75],[-984,-5747,2.72],
 [-959,-5809,-1.42],[-1021,-5797,0.16],[-1111,-5799,-0.54],[-1161,-5751,-2.61],[-1093,-5829,2.04],[-933,-5787,1.41],
 [-944,-5796,0.34],[-1148,-5825,-0.69],[-1147,-5846,1.75],[-998,-5748,-1.15],[-943,-5782,1.57],[-1117,-5756,1.57],
 [-1008,-5795,-0.33],[-1138,-5845,1.94],[-1011,-5880,1.18],[-1053,-5827,-1.06],[-1178,-5784,-3.03],[-1130,-5833,0.45],
 [-1036,-5810,2.74],[-1074,-5801,-2.85],[-976,-5842,1.52],[-1083,-5845,0.28],[-1037,-5799,0.35],[-1113,-5735,1.76],
 [-952,-5824,0.65],[-1078,-5791,-1.53],[-1108,-5760,0.75],[-1119,-5885,2.58],[-1056,-5723,3.13],[-1148,-5726,-1.69],
 [-1072,-5828,-0.82],[-1062,-5872,-0.96],[-1069,-5818,-0.35],[-1016,-5723,-1.52],[-1025,-5730,-2.35],[-968,-5803,-0.04],
 [-999,-5758,-2.38],[-1012,-5853,-2.06],[-1069,-5719,2.12],[-1046,-5712,0.75],[-1031,-5818,-0.06],[-1101,-5767,-2.18],
 [-1101,-5780,0.04],[-1062,-5835,-1.72],[-1156,-5773,0.35],[-1124,-5783,-1.65],[-990,-5824,1.27],[-942,-5817,0.55],
 [-1084,-5806,-3.03],[-997,-5862,-1.89],[-1023,-5843,-1.03],[-1117,-5767,2.02],[-1144,-5835,2.89],[-1155,-5815,-0.32],
 [-1032,-5716,2.87],[-1097,-5868,-1.72],[-1028,-5745,-1.37],[-1081,-5768,1.22],[-1165,-5771,-2.5],[-1006,-5754,-2.95],
 [-1131,-5809,1.25],[-949,-5766,-0.88],[-1115,-5834,-2.34],[-1095,-5742,-0.56],[-1039,-5817,1.54],[-982,-5734,1.42],
 [-975,-5862,-2.7],[-1037,-5828,1.84],[-1093,-5735,1.34],[-1120,-5846,0.88],[-995,-5719,-1.09]
)
const buckets=new Map(),ranges=new Map(),oval=[],mats=new WeakMap()
const cell=(x,z)=>floor(x/8)+8192*floor(z/8)
function locate(sites,midtown){
 for(let i=0;i<sites.length;i++){
   let [x,z,a]=sites[i]
   if(midtown){
     const angle=.06274657314,C=cos(angle),S=sin(angle)
     ;[x,z]=[-262.83263525+x*C+z*S,-2260.40801852-x*S+z*C]
     a+=angle
   }
   // Interleave seated pairs with people talking on foot, trios and
   // readers sitting directly on the grass. Leave open turf between them.
   const mix=!midtown&&i>=32?(i*17)%23:-1
   const standing=mix>=0&&mix<4,guest=mix>=4&&mix<8
   const mat=mix<0||mix>10||guest
   const duo=standing||i%5!==1&&i%7!==4
   const w=duo?1.127:.747,d=.883+.053*(i%4)
   const q={x,z,C:cos(a),S:sin(a),a,w,d,duo,i,midtown,standing,guest,mat}
   if(midtown)oval.push(q)
   else{
     const id=floor(x/160)+'_'+floor(z/160)
     if(!ranges.has(id))ranges.set(id,[])
     ranges.get(id).push(q)
   }
   if(!mat)continue
   for(let u=-2;u<=2;u+=4)for(let v=-2;v<=2;v+=4){
     const id=cell(x+u,z+v)
     if(!buckets.has(id))buckets.set(id,new Set())
     buckets.get(id).add(q)
   }
 }
}
locate(lunches,true);locate(weekends,false)
// A point lookup during the park blade pass. No terrain or path changes.
function covers(x,z){
 if(!((z< -2380&&z> -2475&&x< -175&&x> -255)||(z< -5690&&z> -5900&&x< -925&&x> -1190)))return false
 const list=buckets.get(cell(x,z))
 if(list)for(const q of list){
  const u=x-q.x,v=z-q.z
  // Clump centres can be 20 cm from a visible grass blade.
  if(abs(q.C*u-q.S*v)<q.w+.242&&abs(q.C*v+q.S*u)<q.d+.242)return true
 }
 return false
}
function fabric(k){
 if(mats.has(k))return mats.get(k)
 const material=new k.T.MeshLambertMaterial({vertexColors:true,side:k.T.DoubleSide})
 material.name='Picnic · summer cotton'
 material.customProgramCacheKey=()=>'picnic-1'
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 weave; varying vec3 vCotton;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nvCotton=weave;')
  s.fragmentShader=`
   varying vec3 vCotton;
   float threadStripe(float x,float span){
     float w=max(fwidth(x),.0001);
     return mix(1.-smoothstep(span-.5*w,span+.5*w,abs(fract(x)-.5)),2.*span,smoothstep(.4,.96,w));
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=vCotton.xy;
    float style=vCotton.z;
    vec2 distHem=1.-abs(st);
    float hem=min(distHem.x,distHem.y);
    float plaid=threadStripe(12.*st.y,.215)+threadStripe(14.*st.x,.215);
    float band=threadStripe(7.*st.x,.223),cloth=threadStripe(95.*st.x,.173)*threadStripe(108.*st.y,.241);
    float edge=threadStripe(hem*10.,.103)*(1.-smoothstep(.076,.127,hem));
    float border=1.-smoothstep(.016,.023,hem);
    if(style>.5){
     float tint=style<1.5?.439*plaid:style<2.5?.802*band:style<3.5?.09*plaid:.88*(1.-smoothstep(.071,.173,distHem.y));
     vec3 threadColor=mix(diffuseColor.rgb,vec3(.84,.766,.611),max(edge*.664,tint));
     diffuseColor.rgb=threadColor*(.914+.119*cloth-.317*border);
    }
  `)
 }
 mats.set(k,material)
 return material
}
const palette=[0x964036,0x215780,0x838a62,0xd69842,0x3c726e,0xb89486,0x535677,0x9e6163,0x4b525f,0xc6a065,0x3e728a]
const built=new WeakSet()
function blankets(k,group,sites,place,lawn=null){
 if(!sites?.length)return
 const {T}=k,positions=[],rgb=[],weave=[],indices=[],color=new T.Color()
 // A contoured park supplies the exact walking triangles. Sample every
 // stitch, item and sitter independently so cloth follows the bank.
 const contoured=!!lawn?.p?.picnic
 const terrain=contoured?(x,z)=>lawn.Y+lawn.p.walk(...lawn.toLocal(x,z),100)
   :lawn?()=>lawn.Y+.063:(x,z)=>(k.height?.(x,z)||0)-.173
 const render=!built.has(group)
 const meadow=contoured||!lawn&&sites!==oval
 for(const {x,z,C,S,a,w,d,duo,i,midtown,standing,guest,mat} of sites){
   function stand(u,v,yaw,look){
     const X=x+u*C+v*S,Z=z-u*S+v*C
     place(X,Z,a+yaw,terrain(X,Z),0,false,look,true,null,undefined,true)
   }
   if(standing){
     const trio=i%3===0
     stand(-.69,-.077,trio?1.065:1.388,.156)
     stand(.69,.057,trio?-1.136:-1.696,-.11)
     if(trio)stand(.06,1.212,3.06,-.2)
     continue
   }
   if(guest)stand(i&1?-1.63:1.63,.527,i&1?1.921:-1.969,.114)
   const base=-d+.515+.041*(i%3),paired=duo&&i%3!==2
   for(const s of duo?[-1,1]:[0]){
     const u=s*.517,v=base+s*.053
     const X=x+u*C+v*S,Z=z-u*S+v*C
     const turn=s*(paired?.29+.037*(i%4):.023)
     place(X,Z,a-turn,terrain(X,Z)+(meadow&&!mat?0:.009),.009,false,-s*(paired?.736:.192),paired,'picnic',undefined,meadow)
   }
   if(!render||meadow&&!mat)continue
   function vertex(u,h,v,tone=1,p=0,q=0,style=0){
     const X=x+u*C+v*S,Z=z-u*S+v*C
     positions.push(X,terrain(X,Z)+h,Z)
     rgb.push(color.r*tone,color.g*tone,color.b*tone)
     weave.push(p,q,style)
     return rgb.length/3-1
   }
   const step=k.eco?6:meadow&&i>=32?8:10,start=positions.length/3
   const sel=(i*7+(midtown?0:4))%palette.length
   color.setHex(palette[sel])
   const style=1+sel%4
   const side=i%2?1:-1
   const bx=(duo?.796:.703)*side*w,bz=d-.19
   for(let j=0;j<=step;j++)for(let l=0;l<=step;l++){
     const p=2*l/step-1,q=2*j/step-1,t=max(abs(p),abs(q))
     const wrinkle=sin(l*3.19+j*2.15+i)
     const u=w*p+.021*sin(7*q+i)+.013*wrinkle
     const v=d*q+.017*sin(8*p-2*i)+.009*cos(11*q+4*p)
     const fold=sin(13.1*p+3.37*sin(q*1.7)+i)+.385*wrinkle
     const loft=.01+.0035*fold+.0037*(1.+wrinkle)*t**4
     const lap=exp(-9*((abs(u)-(duo?.517:0))**2+(v-base)**2))
     const lunch=exp(-23*((u-bx)**2+(v-bz)**2))
     const tone=.971+.043*fold-.504*lap-.442*lunch
     const m=vertex(u,loft,v,tone,p,q,style),n=m-step-1
     if(l&&j)indices.push(n-1,m-1,n,n,m-1,m)
   }
   // Rolled-under border seats the hems along the grade. Keep the
   // blanket top on the grass without polygon offset on nearby shoes.
   const at=(x,y)=>start+y*(step+1)+x
   for(let axis=0;axis<4;axis++){
     let prev,lower
     for(let n=0;n<=step;n++){
       const p=axis===0?at(n,0):axis===1?at(step,n):axis===2?at(step-n,step):at(0,step-n)
       positions.push(positions[3*p],positions[3*p+1]-.036,positions[3*p+2])
       rgb.push(.286*color.r,.286*color.g,.286*color.b)
       weave.push(...weave.slice(3*p,3*p+3))
       const b=positions.length/3-1
       if(n)indices.push(prev,p,lower,lower,p,b)
       prev=p;lower=b
     }
   }

   // Lathed takeaway cup, shoulder bottle or thermos. The alternating
   // box and paperback use corner rings on the same merged geometry.
   function turn(u,v,rows,n=10,r=1,angle=0,rect=false){
     const first=positions.length/3
     for(let j=0;j<rows.length;j++){
       const [y,radius,tint,b=1]=rows[j]
       color.setHex(tint)
       for(let t=0;t<n;t++){
         const a=t*(2*PI/n)+(rect?PI/4:0)
         const a1=sin(a)*radius,a2=cos(a)*radius*r
         const p=vertex(u+a1*cos(angle)+a2*sin(angle),y,v+a2*cos(angle)-a1*sin(angle),b*(1.+.022*sin(i+t*1.7)))
         if(j){
           const q=p+(t===n-1?1-n:1)
           indices.push(p-n,q-n,p,q-n,q,p)
         }
       }
     }
     const last=positions.length/3-n
     for(let t=2;t<n;t++)indices.push(last,last+t-1,last+t,first,first+t,first+t-1)
   }
   if(midtown||i%4===1){
     const sleeve=i%3?0x8c6949:0x2a6a51
     turn(bx,bz,[[.007,.031,0xe2d1b9,.58],[.057,.038,0xeadfcb],[.058,.04,sleeve],[.109,.044,sleeve],[.111,.044,0xf8eddc],[.141,.047,0xf3ead9],[.143,.051,0x343131],[.153,.05,0x14151a],[.158,.041,0x393638]],k.eco?7:10)
   }else{
     const enamel=i%2?0x948c65:0x306978
     turn(bx,bz,[[.006,.039,0x394043],[.021,.041,0x8b918d],[.025,.041,enamel],[.17,.041,enamel],[.199,.027,enamel],[.204,.025,0xcac6bf],[.212,.03,0x242121],[.242,.029,0x343231]],k.eco?7:10)
   }
   if(i%3===1){
     const cover=i%2?0x223a53:0x9c4837
     turn(bx-.21*side,bz-.018,[[.012,.123,cover],[.017,.119,0xe2cdab],[.045,.119,0xffecd4],[.048,.124,cover],[.052,.124,cover]],4,1.396,-.153,true)
   }else if(i%3===0){
     turn(bx-.213*side,bz,[[.008,.128,0x6c4b36],[.064,.155,0xbb9063],[.068,.16,0xe6cc9e],[.072,.163,0x72533f],[.076,.153,0xcba67d],[.095,.134,0xccae84]],4,.832,.131,true)
   }
 }
 if(!render)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('weave',new T.Float32BufferAttribute(weave,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 const mesh=new T.Mesh(g,fabric(k))
 mesh.name=contoured?lawn.p.label+' · picnic blankets':lawn?'Bryant · lunch hour':sites===oval?'Oval · lunch hour':'Sheep Meadow · picnic blankets'
 mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
 group.add(mesh)
 built.add(group)
}
window.CityPicnics={
 covers,fabric,
 meadowCell:id=>ranges.has(id),
 seats(k,site,place){
   if(site.p?.picnic){
     const rows=site.p.picnic.map(([u,v,yaw,pattern],i)=>{
       const [x,z]=site.toWorld(u,v),a=yaw+site.b.ry,duo=pattern!=='solo'
       return {x,z,a,C:cos(a),S:sin(a),w:duo?1.123:.757,d:.937+.041*(i%4),i,duo,
         standing:pattern==='talk',guest:pattern==='visit',mat:true}
     })
     blankets(k,site.group,rows,place,site)
     return
   }
   if(site.name==='madisonSquare')blankets(k,site.group,oval,place)
   if(site.name!=='library'||!window.BryantPark?.fields)return
   const lawn=window.BryantPark.fields.map(([u,v,yaw],i)=>{
     const [x,z]=site.toWorld(u,v),a=yaw+site.b.ry,duo=(i%3)!==2
     return {x,z,a,C:cos(a),S:sin(a),w:duo?1.081:.693,d:.887+.036*(i%4),i,duo}
   })
   blankets(k,site.group,lawn,place,site)
 },
 tile(k,c,place){const rows=ranges.get(c.id);if(rows)blankets(k,c.detail,rows,place)}
}
})()
