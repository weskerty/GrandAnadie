// Measured pedestrian crossings for unusual intersection geometries.
// See research/priorityCrossings.md for the OTI 2024 camera notes.
// Environmental details and paint use the survey batches of their
// home cell. There is no independent ground plane or playback queue.
;(()=>{
'use strict'
const {sin,cos,abs,hypot,atan2,PI,max,round}=Math
const key=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160)
const cells=new Map(),routes=[]
function tile(x,z){
 const id=key(x,z)
 if(!cells.has(id))cells.set(id,{rows:[],returns:[],fixtures:[],omit:new Set(),move:new Map()})
 return cells.get(id)
}
const omit=(x,z)=>tile(x,z).omit.add(x+'|'+z)
const move=(x,z,X,Z)=>tile(x,z).move.set(x+'|'+z,[X,Z])
const fixture=(x,z,...m)=>tile(x,z).fixtures.push([x,z,...m])
const push=row=>tile(row[0],row[1]).rows.push(row)
// A row's first seven entries remain the ordinary CSCL convention.
// Positive t follows the pedestrian axis. s is the motor lane axis.
// The measured stripe lengths replace only the automatic fitter.
function arm(name,x,z,X,Z,width,near,far){
 const L=hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L,phase=atan2(b,a)
 const route={name,priority:true,x,z,X,Z,a,b,L,width,lines:[]}
 const point=(t,s=0)=>[x+a*t+b*s,z+b*t-a*s]
 route.point=point
 for(const side of [-1,1]){
    const [r,count=1,plaza=false,back=0]=side<0?near:far
    const [u,v]=side<0?[x,z]:[X,Z]
    const cx=u+sin(r)*back,cz=v+cos(r)*back,root=tile(cx,cz)
    const reach=hypot(1.83,count*.738+.745)+.12
    const active=new Set()
    for(let dx of [-reach,reach])for(let dz of [-reach,reach])active.add(tile(cx+dx,cz+dz))
    for(const entry of active)entry.returns.push([cx,cz,r,count,plaza,name,entry!==root])
 }
 routes.push(route)
 push([(x+X)*.5,(z+Z)*.5,0,phase*1e4,width*100,L*100,0,route])
 return route
}
function zebra(q,n=round((q.L-1.28)/.9144)){
 const {width:w,L,name}=q
 for(let i=0;i<=n;i++){
    const t=.64+i*(L-1.28)/n
    let left=-w*.5,right=w*.5
    // Half-width flare into the pedestrian triangle on West 24th.
    if(name==='W24'&&i<6)left=i?-15.361:-13.852
    if(name==='N24'&&i===n)right=1.965
    if(name==='SW39'&&i===n||name==='SE39'&&!i)left=-.746
    q.lines.push([(left+right)*.5,t-L*.5,right-left,.3048])
 }
}
function panel(x,z,X,Z,width,color=0,glyph=0,type=11){
 const a=atan2(X-x,z-Z)
 push([(x+X)*.5,(z+Z)*.5,type,a*1e4,hypot(X-x,Z-z)*100,width*100,[color,glyph]])
}
function shorten(x,z,t,r,l,w,head,tail){
 omit(x,z)
 const shift=(head-tail)*.5
 const X=x+sin(r*.0001)*shift,Z=z-cos(r*.0001)*shift
 push([X,Z,t,r,l-100*(head+tail),w,0])
}
function bar(x,z,X,Z){
 panel(x,z,X,Z,.6096)
}
function signal(x,z,rot,heads,road,axis,r1,r2,arrows){
 fixture(x,z,'signal',rot,[heads,road,axis,r1,r2,arrows])
}
function madison(){
 for(const [x,z] of [
    [-299.49,-2419.98],[-299.39,-2423.32],[-299.14,-2404.36],[-309.12,-2411.99],
    [-294,-2438.92],[-298.47,-2439.99],[-302.05,-2439.78],[-290.47,-2401.8],
    [-293.73,-2399.44],[-287.52,-2397.79],[-289.18,-2393.32],[-284.6,-2387.51]
 ])omit(x,z)
 // The former western spur is part of the plaza. The only usable
 // crossing is now the broad one at the southern end of the island.
 zebra(arm('W24',-311.65,-2392.6427,-311.65,-2382.499,10.813,
   [-3.10894,5,true],[.02469,5]))
 zebra(arm('N24',-304.261,-2396.1891,-287.0742,-2399.4856,4.04,
   [-1.51599,2,true],[2.08397,2]))
 zebra(arm('S24',-303.8568,-2380.3375,-291.7339,-2381.6467,3.66,
   [-1.25099,1,false,.031],[1.6467,2,true]))
 zebra(arm('E24',-286.7544,-2383.3843,-281.0091,-2391.2161,3.94,
   [-.49194,1,true,.019],[2.28232,2]))
 bar(-328.61,-2391.554,-328.477,-2386.052)
 bar(-304.161,-2401.667,-289.312,-2404.524)
 const west=-1.5382,north=-3.087
 signal(-305.552,-2393.623,1.287,[west],'W  24 ST','5 AVE',west,north,4)
 signal(-287.479,-2402.031,-1.175,[north],'5 AVE','BROADWAY',.055,.572,10)
 signal(-277.803,-2388.371,-.418,[north,west],'5 AVE','BROADWAY',.075,.631,10)
 move(-313.9,-2381.86,-318.689,-2381.591)
 // The Park-side turning lane is east of the green strip.
 const lane=z=>-298.52+.06893*(z+2456.97)
 function bicycle(A,B){
    panel(lane(A),A,lane(B),B,1.8,0,0,4)
 }
 bicycle(-2456.97,-2404.128)
 bicycle(-2402.642,-2400.513)
 bicycle(-2395.847,-2383.898)
 panel(-296.97,-2466.89,-296.328,-2461.671,.139)
 panel(-299.021,-2466.704,-298.511,-2461.527,.139)
 for(let side of [0,-3.287]){
    let x=lane(-2456.814)-3.152+side
    panel(x,-2456.814,x+3.494,-2404.918,.114,0,0,3)
 }
}
function park39(){
 shorten(-74.16,-3634.01,3,30640,5603,11,0,2.803)
 shorten(-51.99,-3557.39,3,-615,5602,11,0,2.321)
 // The north island is usable as two approaches. Keep it intact.
 // On the south side the 14 mm Greenstreet surround coincides with
 // the concrete and bridges right over the two curb returns.
 for(const [x,z] of [
  [-72.69,-3602.25],[-72.29,-3605.8],[-53.07,-3589.14],[-53.4,-3585.63],
  [-71.45,-3588.07],[-53.7,-3603.2],[-79.99,-3594.18],[-45.18,-3596.5]
 ])omit(x,z)
 zebra(arm('W39',-82.1659,-3598.684,-81.5911,-3589.7022,5.81,
   [-3.09187,2],[.05476,2]))
 zebra(arm('E39',-44.9174,-3600.9115,-44.3535,-3592.1009,4.49,
   [-3.115,1,false,.022],[.2148,1,false,.021]))
 zebra(arm('NW39',-77.6834,-3602.0532,-67.3274,-3602.7471,4.296,
   [-1.73777,1,false,.033],[1.83235,1,false,.023]))
 zebra(arm('NE39',-59.2425,-3603.2264,-48.8027,-3603.9259,4.296,
   [-1.65527,1,false,.039],[1.74292,1,false,.024]))
 zebra(arm('SW39',-76.962,-3587.7295,-65.5733,-3588.4925,4.296,
   [-1.17339,1,false,.036],[1.01042,1,false,.044]))
 zebra(arm('SE39',-59.2654,-3588.8178,-47.514,-3588.754,4.108,
   [-.91315,1,false,.04],[1.391,1,false,.031]))
 bar(-76.974,-3607.347,-68.721,-3607.873)
 bar(-57.762,-3584.162,-48.522,-3584.781)
 move(-66.6,-3602.56,-65.40,-3604.514)
 move(-60.01,-3602.81,-59.951,-3605.212)
 move(-65.17,-3587.83,-65.44,-3585.496)
 move(-62.63,-3589.75,-62.421,-3586.618)
 move(-79.24,-3600.17,-78.858,-3600.169)
 const a=.062747,b=a+PI*.5
 signal(-78.191,-3604.374,.831,[a-PI,b],'E  39 ST','PARK AVE',b,a,5)
 signal(-46.784,-3586.584,-2.144,[a,b],'E  39 ST','PARK AVE',b-PI,a-PI,6)
}
function vanderbilt(){
 for(const [x,z] of [[-152.01,-3926.8],[-154.67,-3929.94],[-159.98,-3917.79],[-154.49,-3958.19]])omit(x,z)
 shorten(-194.15,-3913.84,5,-16351,6022,162,5.456,0)
 // The striped bend is continuous from E43 to Vanderbilt Avenue.
 // Blend the measured radii with a zero tangent error at each end.
 const angle=.06274657314,C=cos(angle),S=sin(angle)
 const at=(u,v)=>[-162.27+C*u+S*v,-3926.02-S*u+C*v]
 const west=arm('W43',...at(-3.36,3.211),...at(-3.36,13.783),6.72,[-3.08374,2],[.05651,2])
 const north=arm('N43',...at(4.214,-3.635),...at(16.278,-3.635),7.27,[-1.50434,2],[1.63448,2])
 west.vanderbilt=north.vanderbilt=true
 west.curves=[]
 for(let j=0;j<=10;j++){
    const w=3.944+j*.9186,n=5.112+j*1.036
    west.lines.push([0,w-8.497,6.72,.3048])
    north.lines.push([0,n-10.246,7.27,.3048])
    const curve=[]
    for(let i=0;i<=24;i++){
       const f=i/24,a=f*PI*.5,r=w+(n-w)*f*f*(3-2*f)
       for(let s of [-.1524,.1524])curve.push(at(sin(a)*(r+s),cos(a)*(r+s)))
    }
    west.curves.push(curve)
 }
 bar(...at(4.734,-8.63),...at(15.797,-8.63))
 fixture(...at(3.461,-8.663),'regStop',angle+PI)
 fixture(...at(17.107,-8.663),'regStop',angle+PI)
 // End the older double yellow at the start of the stop box.
 const ox=-154.49,oz=-3958.19
 const end=t=>[ox+t*sin(-.071),oz-t*cos(-.071)]
 panel(...end(-22.021),...end(27.905),.38,0,0,2)
 const paint=(u,v,U,V,b)=>panel(...at(u,v),...at(U,V),b)
 const stem=7.274
 const letter=(u,x,y,X,Y,w)=>paint(stem-u-x,-13.215+y,stem-u-X,-13.215+Y,w)
 // Stretched STOP road stencil, read from the north.
 for(let [i,bits] of [0b0011111,0b0000000,0b1110111,0b1101101].entries()){
    const u=(i-1.5)*.736
    if(i===1){
       letter(u,.079,.041,.079,2.167,.151)
       letter(u,-.262,2.285,.423,2.285,.234)
       continue
    }
    if(i===2){
       letter(u,-.241,2.278,.31,2.278,.22)
       letter(u,-.241,.117,.31,.117,.209)
       for(let s of [-.197,.264])letter(u,s,.222,s,2.167,.141)
       continue
    }
    const draw=(j,...p)=>{if(bits&(1<<j))letter(u,...p)}
    draw(0,-.226,2.278,.289,2.278,.22)
    draw(1,-.226,.117,.289,.117,.209)
    draw(2,-.197,1.246,-.197,2.167,.141)
    draw(3,-.226,1.141,.286,1.141,.204)
    draw(4,.264,.221,.264,1.037,.142)
    draw(5,-.197,.221,-.197,1.037,.141)
    draw(6,.264,1.246,.264,2.167,.142)
 }
}
// OTI resolves the curbside eastbound bike lane along Madison
// Square Park. The centerline estimate put it on the hotel side.
function twentySixth(){
 for(const [x,z] of [[-292.42,-2549.64],[-284.13,-2550.13],[-276.11,-2550.61],
                    [-267.82,-2551.1],[-246.97,-2552.34],[-198.84,-2555.2]])omit(x,z)
 const x=-295.14,z=-2542.98,X=-168.53,Z=-2550.915
 const L=hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
 const pt=(t,d)=>[x+a*t+b*d,z+b*t-a*d]
 panel(x,z,X,Z,1.833,0,0,4)
 panel(...pt(.087,1.961),...pt(L-.068,1.961),.117)
 for(let i=0;i<11;i++){
    const j=7.48+i*10.652
    panel(...pt(j,1.816),...pt(j+1.011,1.036),.142)
 }
}
madison()
twentySixth()
park39()
vanderbilt()
// The Greenstreet ring is a distinct surveyed layer over the
// concrete. Trim only the top 4.4 m of its southern refuge. Reuse
// the entire sidewalk and all higher branches and tree positions.
function trimCap(layers){
 let ends
 const next=layers.map(layer=>{
    const [kind,p,I,S]=layer
    if(kind!==11)return layer
    const P=p.slice(),ids=[],edges=[],end=[]
    const h=i=>p[i*2+1]*.01-3680+3585.757+(p[i*2]*.01-160+62.44)*.065
    function cut(a,b){
       const f=h(a)/(h(a)-h(b)),j=P.length*.5
       for(let i=0;i<2;i++)P.push(p[2*a+i]+f*(p[2*b+i]-p[2*a+i]))
       return j
    }
    const south=i=>p[2*i+1]*.01-3680>-3594
    for(let n=0;n<I.length;n+=3){
       const q=I.slice(n,n+3)
       if(!south(q[0])){ids.push(...q);continue}
       const clipped=[]
       let a=q[2]
       for(const b of q){
         if(h(a)*h(b)<0)clipped.push(cut(a,b))
         if(h(b)>=0)clipped.push(b)
         a=b
       }
       for(let j=2;j<clipped.length;j++)ids.push(clipped[0],clipped[j-1],clipped[j])
    }
    for(let n=0;n<S.length;n+=2){
       const a=S[n],b=S[n+1]
       if(!south(a)||h(a)>=0&&h(b)>=0){edges.push(a,b);continue}
       if(h(a)<0&&h(b)<0)continue
       const j=cut(a,b)
       if(h(a)>=0){edges.push(a,j);end[0]=j}
       else{edges.push(j,b);end[1]=j}
    }
    if(end[0]!=null&&end[1]!=null){
       edges.push(...end)
       ends=end.map(i=>[P[2*i],P[2*i+1]])
    }
    return [kind,P,ids,edges]
 })
 if(!ends)return next
 // Extend the back edge of the surveyed flags up to the trimmed
 // Greenstreet. The tiled relief and its walking surface stay joined.
 return next.map(layer=>{
   const [kind,p,I,S]=layer
   if(kind!==1)return layer
   for(let n=0;n<S.length;n+=2){
      const b=S[n],a=S[n+1]
      if(p[b*2]!==10144||p[b*2+1]!==9275||p[a*2]!==9396||p[a*2+1]!==9348)continue
      const c=p.length/2,d=c+1
      return [kind,p.concat(ends[0],ends[1]),I.concat(a,c,b,c,d,b),S.slice(0,n).concat(b,d,c,a,S.slice(n+2))]
   }
   return layer
 })
}
const prepared=new WeakMap()
function prepare(c){
 const sheet=cells.get(key(c.x,c.z))
 if(!sheet||!c.data?.d||!c.data?.g)return
 const {d,g}=c.data
 let next=prepared.get(d)
 if(!next){
    const m=(d.m||[]).filter(r=>!sheet.omit.has(r[0]+'|'+r[1])).concat(sheet.rows)
    const f=(d.f||[]).map(r=>{
       const point=sheet.move.get(r[0]+'|'+r[1])
       return point?[...point,...r.slice(2)]:r
    }).concat(sheet.fixtures)
    next={d:{...d,f,m},g:c.x===-160&&c.z===-3680?trimCap(g):g}
    prepared.set(d,next);prepared.set(next.d,next)
 }
 if(next.d===d)return
 c.data={...c.data,...next}
 if(next.g!==g)c.groundAt=null
}
function fit(c,broad){
 for(const [x,z,r,n,plaza,,shared] of cells.get(key(c.x,c.z))?.returns||[]){
    const modules=Array.from({length:n},(_,i)=>i-(n-1)*.5)
    broad(x,z,r,1,modules,plaza,shared,n===1?.253:0)
 }
}
window.PriorityCrossings={prepare,fit,cells,routes}
})()
