// Manhattan approach, station s from Centre Street toward Brooklyn.
// Source alignments and interpretation limits in research/brooklynApproach.md.
;(()=>{
'use strict'
const {abs,max,min,hypot,ceil,floor,sin,cos,atan2,PI:pi}=Math
const sides=[-1,1],H=.5*pi,tau=pi*2
const sat=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t,smooth=t=>sat(t)**2*(3-2*sat(t))
const X=1250.1985695900516,Z=1329.6074445076547,rotation=-1.809860420112443
const C=cos(rotation),D=sin(rotation)
const world=(u,s)=>[X+C*u+D*(917-s),Z-D*u+C*(917-s)]
const local=(x,z)=>[(x-X)*C-(z-Z)*D,917-(x-X)*D-(z-Z)*C]
const road=s=>window.Landmarks.brooklyn.road(s)
const entryStation=58.874,lastStation=1780
const bridgeLimit=lastStation-entryStation
function bridgeLane(distance){
   const s=entryStation+min(bridgeLimit,max(0,distance))
   const x=mix(4.572,4.821,smooth(distance/33))
   return [...world(x,s),road(s)]
}
// Preserve the original walkway profile. The two thin steel road decks
// above the Park Row crossing follow a different crest, enough to leave
// daylight above vehicles travelling on the scanned streets underneath.
const crest=[[42,12.553],[58.874,13.0362],[66,13.677],[78,14.816],
   [85,15.418],[90,15.694],[96,15.839],[106,15.912],[124,15.967],
   [146,16.018],[161,16.114],[180,16.502609904231]]
function grade(s,original){
   if(s<=42)return original-.198*(1-sat((s-10)/32))
   if(s>=180)return original
   for(let j=1;j<crest.length;j++){
      const [a,y]=crest[j-1],[b,Y]=crest[j]
      if(s<=b)return mix(y,Y,(s-a)/(b-a))
   }
   return original
}
const roadStations=crest.map(p=>p[0]).concat([54,72,82,99,112,116,131,143,151,167,176]).sort((a,b)=>a-b)
const left=u=>u<54?-2.791:u<112?-9.458:-13.05
const right=u=>u<143?6.493:9.394
const joinY=16.502609904231
// Centre Street entry, the two northbound options, the protected
// cycle ramp, Park Row and the broad turns at Frankfort and Rose Streets.
// Controls are lateral U, station S, road Y and half clear width, metres.
const corridors={
  slip:[[6.983,11.304,12.368,2.092],[6.886,22.499,12.432,2.011],[6.423,31.856,12.49,2.041],
        [5.846,38.479,12.531,2.051],[4.782,42,12.553,1.711]],
  cycle:[[-95.622,-8.174,12.368,1.472],[-92.8,-7.675,12.411,1.514],[-88.318,-6.924,12.544,1.559],
         [-79.156,-5.621,12.546,1.578],[-72.58,-4.267,12.542,1.579],[-67.026,-2.815,12.546,1.588],
         [-62.874,-.20,12.549,1.574],[-58.497,2.084,12.551,1.561],[-53.844,3.712,12.54,1.589],
         [-47.697,4.988,12.544,1.61],[-39.328,5.85,12.543,1.636],[-29.67,7.214,12.551,1.633],
         [-23.44,10.85,12.556,1.63],[-18.1,16.49,12.558,1.626],[-14.954,19.889,12.555,1.683],
         [-11.434,23.712,12.562,1.642],[-7.829,29.412,12.597,1.623],[-5.611,35.372,12.619,1.612],
         [-5.123,39.712,12.662,1.612],[-4.679,43.716,12.735,1.611],
         [-4.473,48.327,12.801,1.612],[-4.411,54,12.8964,1.62]],
  centre:[[-7.7445,54,12.8964,1.7135],[-7.954,48.441,12.693,1.839],[-9.571,42.719,12.517,1.996],
          [-12.113,36.147,12.414,2.011],[-16.437,29.867,12.391,2.032],[-20.033,24.79,12.381,2.044],
          [-29.84,16.842,12.38,1.958],[-37.376,12.458,12.378,1.92],[-46.97,9.354,12.373,1.651],
          [-54.22,7.594,12.369,1.632],[-60.083,5.75,12.364,1.737],[-64.763,3.064,12.361,1.706],
          [-67.44,1.498,12.359,1.732],[-70.1999,.699,12.355,1.741]],
  loop:[[-11.254,112,15.93,1.796],[-11.63,101.44,15.646,1.938],[-14.29,78.78,14.727,2.042],
        [-17.35,71.34,14.262,2.052],[-20.22,66.07,13.956,2.062],[-23.42,62.04,13.689,2.073],
        [-29.44,57.2,13.321,2.076],[-34.07,54.94,13.12,2.079],[-39.03,53.54,12.891,2.083],
        [-44.16,53.03,12.757,2.086],[-53.2,55.23,12.631,2.089],[-57.68,57.42,12.537,2.091],
        [-61.73,60.35,12.49,2.094],[-65.2,63.93,12.45,2.094],[-69.25,69.92,12.413,2.094],
        [-70.7,76.12,12.395,2.094],[-70.53,82.49,12.391,2.094],[-68.76,88.61,12.383,2.093],
        [-66.74,92.35,12.377,2.09],[-60.95,98.54,12.366,2.087],[-53.42,102.43,12.349,2.069]],
  park:[[65.78,-4.78,12.373,1.909],[56.67,2.59,12.436,1.924],[51.45,8.42,12.523,1.939],
        [46.94,15.31,12.716,1.94],[41.85,27.27,13.024,1.953],[39.75,35.69,13.589,1.967],
        [36.54,53.54,14.593,1.988],[33.09,66.53,15.302,1.994],[26.311,84.503,15.678,1.991],
        [19.26,101.57,15.891,1.934],[12.35,121.01,15.936,1.963],[9.212,133.314,15.995,1.863],
        [7.9435,143,16.011,1.4505]],
  incoming:[[29.599,421.7043,11.953,2.27],[29.548,407.878,11.889,2.24],[28.272,384.272,11.811,2.177],
        [25.114,341.272,11.588,2.144],[23.137,313.953,11.426,2.129],[23.184,275.136,11.338,2.116],
        [23.7,239.35,11.53,2.132],[24.84,229.84,11.738,2.154],[27.58,220.52,11.941,2.176],
        [29.72,216.15,12.168,2.193],[33.47,209.53,12.54,2.21],[37.43,203.99,12.851,2.215],
        [44.73,193.65,13.449,2.219],[56.812,176.12,14.314,2.227],[69.91,157.34,14.943,2.239],
        [71.5,152.62,15.023,2.231],[72.26,145.2,15.078,2.223],[71.65,140.26,15.118,2.216],
        [70.16,135.5,15.164,2.213],[67.85,131.09,15.199,2.207],[64.78,127.16,15.232,2.203],
        [61.06,123.85,15.251,2.187],[56.81,121.25,15.278,2.176],[52.17,119.46,15.301,2.164],
        [44.78,118.39,15.318,2.147],[39.74,118.91,15.351,2.14],[32.57,121.38,15.412,2.131],
        [26.32,125.68,15.479,2.117],[21.45,131.5,15.524,2.096],[20.2,133.71,15.541,2.062],
        [16.042,146.38,15.819,2.012],[12.671,161.38,16.084,1.941],[11.67,171.916,16.267,1.894],
        [11.222,180,joinY,1.828]],
  outgoing:[[-13.089,223.875,18.146,.039],[-13.487,211.09,17.681,.427],
        [-14.246,200.343,17.293,1.181],[-15.117,190.19,16.926,1.994],[-15.508,186.43,16.805,2.089],
        [-17.47,175.56,16.391,2.136],[-21.52,165.55,15.982,2.172],[-28.33,158.2,15.598,2.197],
        [-31.82,155.71,15.421,2.211],[-36.33,154.19,15.261,2.223],[-42.18,153.53,15.051,2.242],
        [-49.76,154.18,14.804,2.211],[-56.87,156.91,14.549,2.194],[-62.95,161.51,14.309,2.168],
        [-66.18,165.44,14.132,2.146],[-68.45,169.34,13.989,2.129],[-70.62,176.87,13.724,2.11],
        [-70.47,182.75,13.519,2.105],[-64.46,200.43,12.897,2.091],[-60.31,225.09,12.716,2.093],
        [-50.913,250.112,12.317,2.105],[-42.69,278.68,11.892,2.137],[-38.1,319.59,11.638,2.201],
        [-37.139,365.727,11.739,2.271],[-35.363,394.178,11.801,2.348],[-32.371,411.427,11.844,2.443],
        [-31.279,423.748,11.898,2.488],[-31.1245,430.4211,11.923,2.526]]
}
function sample(nodes,i,t){
   const a=nodes[max(0,i-1)],b=nodes[i],c=nodes[i+1],d=nodes[min(nodes.length-1,i+2)]
   const span=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
   const ab=span(a,b),bc=span(b,c),cd=span(c,d)
   const U=t*(1-t),a0=U*(1-t)*bc/(ab+bc),a1=U*t*bc/(cd+bc)
   const pos=j=>mix(b[j],c[j],t*t*(3-2*t))+a0*(c[j]-a[j])-a1*(d[j]-b[j])
   return {x:pos(0),s:pos(1),y:pos(2),w:mix(b[3],c[3],t),i:i+t}
}
function centerline(nodes,id){
   const points=[]
   let travel=0
   for(let i=0;i<nodes.length-1;i++){
      const p=nodes[i],q=nodes[i+1],n=max(3,ceil(hypot(q[0]-p[0],q[1]-p[1])/3.79))
      for(let j=0;j<n+(i===nodes.length-2);j++){
         const t=j/n,c=sample(nodes,i,t),prev=points.at(-1)
         if(prev)travel+=hypot(c.x-prev.x,c.s-prev.s)
         c.d=travel
         points.push(c)
      }
   }
   for(let i=0;i<points.length;i++){
      const a=points[max(0,i-1)],c=points[min(points.length-1,i+1)],p=points[i]
      const dx=c.x-a.x,ds=c.s-a.s,d=hypot(dx,ds)
      p.ux=dx/d;p.us=ds/d
      if((i===0&&(id==='centre'||id==='loop'))||
         (i===points.length-1&&['incoming','park','slip','cycle'].includes(id))){
         p.ux=0;p.us=Math.sign(ds)
      }
      if(id==='outgoing'&&p.i<3.12)p.y=road(p.s)
      if((id==='centre'||id==='cycle')&&p.s===54)p.y=road(54)
      if(id==='loop'&&p.s===112)p.y=road(112)
      if(id==='park'&&p.s===143)p.y=road(143)
      if(id==='incoming'&&p.s===180)p.y=road(180)
   }
   return points
}
let axes
function route(id){
   axes??=new Map()
   if(!axes.has(id))axes.set(id,centerline(corridors[id],id))
   return axes.get(id)
}
// Split the roadway at the three transverse merge joints. A single
// strip runs across each join, so a raised branch never overlays another
// asphalt surface at the same height.
function highway(f){
   const {k,m,near,mid,far,face,rod,vert,box,strip,pt,stage}=f
   const color=far?0x4a4b4c:m.road
   const cap=0xcfc4ae,edge=0x9e9b90,shade=0x716c62,steel=0x795f50
   const muted=0x585348,gleam=0xbeb29c,line=0xeee7d6
   const shoulder=0xa68d74,guide=0x80604a
   function base(){
      for(let i=1;i<roadStations.length;i++){
         const s=roadStations[i-1],t=roadStations[i],u=left(s),v=right(s),y=road(s),Y=road(t)
         const h=.656+.78*smooth((s-116)/64),H=.656+.78*smooth((t-116)/64)
         strip(u,v,s,t,y,Y,color)
         strip(u,v,t,s,Y-H,y-h,muted)
         for(let j of sides){
            const x=j>0?v:u
            face(pt(x,y-h,s),pt(x,Y-H,t),pt(x,Y,t),pt(x,y,s),edge)
            const gap=(j<0&&s<54)
            if(gap)continue
            const a=x-j*.196
            rod(a,y+.321,s,a,Y+.321,t,.352,edge,far?1:4)
            if(far)continue
            rod(a,y+.649,s,a,Y+.649,t,.076,gleam,4)
            rod(a,y-h+.061,s,a,Y-H+.061,t,.117,steel,4)
            if(near)vert(a,s,y+.145,y+.697,.064,shade,4)
            strip(a-.048-j*.371,a+.048-j*.371,s,t,y+.016,Y+.016,line)
         }
         if(far)continue
         for(let j of sides){
            const x=j*(j<0?2.824:2.968)
            rod(x,y+.214,s,x,Y+.214,t,.26,shade,4)
            rod(x,y+.448,s,x,Y+.448,t,.041,edge,4)
         }
         if(s>=54){
            strip(-5.833,-3.117,s,t,y+.013,Y+.013,m.cycle)
            for(let X of [-3.182,-5.792])strip(X-.043,X+.043,s,t,y+.023,Y+.023,line)
            rod(-5.97,y+.16,s,-5.97,Y+.16,t,.163,shade,4)
         }
         if(!near)continue
         for(let X of [3.273,-6.244])if(s>=54||X>0)strip(X-.043,X+.043,s,t,y+.023,Y+.023,line)
         const a=s<54?-2.533:u+.226,b=v-.226
         rod(a,y-h+.018,s,b,y-h+.018,s,.11,muted,4)
         if(i%2===0)for(let x=a+.62;x<b;x+=1.49)rod(x,y-h+.051,s,x,Y-H+.051,t,.086,guide,4)
      }
      if(!near)return
      for(let x of [-4.472,-9.154,6.382]){
         const first=x>0?143:x< -5?112:54,last=180
         for(let s=first+3.5;s<last-3.1;s+=x===-4.472?6.026:10.216){
            const t=s+(x===-4.472?1.344:3.045)
            strip(x-.061,x+.061,s,t,road(s)+.033,road(t)+.033,x< -4.99||x>0?line:0xe9b95f)
         }
      }
   }
   const asc=(p,d,h=0)=>pt(p.x+p.us*d,p.y+h,p.s-p.ux*d)
   function ribbon(id,rows){
      const vel=id==='cycle',ground=id==='slip'||id==='centre'||vel||id==='loop'
      const depth=vel?.268:ground?.748:id==='park'?.863:1.026
      const paint=far?(vel?0x537462:color):vel?m.cycle:color
      for(let i=1;i<rows.length;i++){
         const a=rows[i-1],b=rows[i]
         const h=id==='slip'?.421:depth
         const band=(u,v,U,V,y,Y,c)=>face(asc(a,u,y),asc(a,v,y),asc(b,V,Y),asc(b,U,Y),c,v-u,b.d-a.d,u,a.d)
         band(-a.w,a.w,-b.w,b.w,0,0,paint)
         if(far)continue
         if(!vel)band(-a.w,a.w,-b.w,b.w,-h,-h,muted)
         for(let j of sides){
            const u=j*a.w,U=j*b.w
            function edgeRun(o,h,O,H,c){
               face(asc(a,u-j*o,h),asc(b,U-j*o,h),asc(b,U-j*O,H),asc(a,u-j*O,H),c)
            }
            edgeRun(0,0,0,-h,shade)
            if(vel&&j>0&&a.i>=10&&a.i<10.665)continue
            if(id==='outgoing'&&j<0&&a.s>190)continue
            if(vel){
               edgeRun(.016,.031,.043,.561,near?m.safety:edge)
               edgeRun(.043,.561,.209,.561,cap)
               edgeRun(.209,.561,.246,.011,near?m.safety:shade)
            }else{
               const wall=near&&ground?m.safety:edge
               edgeRun(.012,.034,.038,.724,wall)
               edgeRun(.038,.724,.196,.724,cap)
               edgeRun(.196,.724,.231,.251,near&&ground?m.safety:shade)
               edgeRun(.231,.251,.341,.027,wall)
            }
            if(far)continue
            if(!ground){
               edgeRun(.061,-.237,.098,-.893,steel)
               edgeRun(.098,-.893,.186,-.913,guide)
               edgeRun(.186,-.911,.203,-.627,shade)
            }
            if(a.w>.527){
               const e0=u-j*.443,E0=U-j*.443
               band(e0-.045,e0+.045,E0-.045,E0+.045,.014,.014,vel||j>0?line:0xe3be68)
            }
            if(!near)continue
            const l=vel?.561:.724
            if(vel||!ground){
               const P=asc(a,u-j*.106,l+.057),Q=asc(b,U-j*.106,l+.057)
               f.line(P,Q,.049,gleam,4)
            }
            if(i%3===0||i===1){
               const P=asc(a,u-j*.168,l-.143)
               box(P[0],P[1],917-P[2],.098,.178,.116,muted)
            }
         }
         if(vel&&i%3===0&&!far)band(-.046,.046,-.046,.046,.015,.015,0xe6af4f)
      }
   }
   for(let id of Object.keys(corridors))stage(function curvedApproach(){
      const rows=route(id)
      ribbon(id,far?rows.filter((q,j)=>j%5===0||j===rows.length-1):rows)
      if(far)return
      const columns=posts[id]
      if(!columns)return
      for(let j of columns){
         const p=rows.find(q=>q.i===j)
         if(!p)continue
         const [x,z]=world(p.x,p.s),bottom=(k.height?.(x,z)||0)-.337,h=p.y-bottom-1.039
         if(h<.743)continue
         const q=pt(p.x,bottom,p.s)
         k.group(...q,-atan2(p.ux,p.us),()=>{
            k.box(0,h*.5,0,1.061,h,1.316,edge)
            k.box(0,h-.172,0,p.w*1.838,.496,1.192,shade)
            if(!near)return
            for(let a of sides)k.box(.852*a,h-.637,0,1.257,.497,.846,edge,0,0,.643*a)
            k.box(0,.46,0,1.351,.864,1.521,shade)
            k.box(0,.856,0,1.392,.181,1.554,gleam)
         })
      }
   })
   stage(function parkRowDeck(){base()})
}
// The archived FDR segments originally stopped at Pearl Street. With
// this continuation the same supports follow the full elevated curve.
const joined=new WeakSet()
function connect(ramps){
   if(!ramps||joined.has(ramps))return
   joined.add(ramps)
   const delta=[
      [0,0,0,0,0,0,0,0,0,0,0,1.934,3.341,5.114,5.414],
      [5.472,4.301,2.599,1.75,.9,.43,0,0,0,0,0,0,0,0,0,0,0,0]
   ]
   for(let i of [0,1])for(let p of ramps[i].rows){
      const h=delta[i],j=floor(p.i)
      p.y+=mix(h[j],h[j+1]??h[j],p.i-j)
   }
}
function extendLane(id,rows,toFdr){
   if(id>1)return rows
   const append=[],station=(x,s,y=road(s))=>{
      const [u,v]=toFdr(...world(x,s))
      append.push({x:u,z:v,y})
   }
   if(id===0){
      const link=route('incoming')
      for(let i=1;i<link.length;i++){
         const p=link[i]
         station(p.x,p.s,p.y)
      }
      for(let s=184;s<lastStation;s+=4)station(mix(11.222,10.719,smooth((s-180)/26)),s)
      station(10.719,lastStation)
      return rows.concat(append)
   }
   for(let s=lastStation;s>224;s-=4)station(-10.716,s)
   const link=route('outgoing')
   for(let i=0;i<link.length-1;i++){
      const p=link[i],x=mix(-10.716,p.x,smooth(p.i/3))
      station(x,p.s,p.i<2.991?road(p.s):p.y)
   }
   return append.concat(rows)
}
const centreStart=54
// Re-use the actual shoulders and grade for the two-way protected bikeway.
// Beyond station 54 the painted strip runs straight on the bridge deck.
// On the Centre Street approach use arc length, which remains monotonic
// around the bend. Signed lateral offset is positive in the Brooklyn lane.
const cycleEnd=1813,cycleStrip=()=>route('cycle')
const startOfLane=()=>54-cycleStrip().at(-1).d
function locateRow(s){
   const rows=cycleStrip(),d=rows.at(-1).d-54+s
   let i=0,j=rows.length-1
   while(j-i>1){
      const q=(i+j)>>1
      if(rows[q].d>d)j=q;else i=q
   }
   const a=rows[i],b=rows[j]
   return [a,b,sat((d-a.d)/(b.d-a.d))]
}
function spot(s,side=0){
   const d=side*.61
   if(s>=54)return world((s<180?mix(-4.411,-4.49,smooth((s-54)/27)):-4.49)+d,s)
   const [a,b,t]=locateRow(s)
   return world(mix(a.x+a.us*d,b.x+b.us*d,t),mix(a.s-a.ux*d,b.s-b.ux*d,t))
}
function onCycle(x,s){
   if(s>=54)return [s,x+mix(4.411,4.49,smooth((s-54)/27))]
   const rows=cycleStrip()
   let best=Infinity,I=1,U=1
   for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i]
      const dx=b.x-a.x,ds=b.s-a.s,t=dx*(x-a.x)+ds*(s-a.s)
      const u=sat(t/(dx*dx+ds*ds))
      const dist=(x-a.x-dx*u)**2+(s-a.s-ds*u)**2
      if(dist<best){best=dist;I=i;U=u}
   }
   // Interpolate both cross sections. Two Newton steps restore the exact
   // station of a point in the blended quadrilateral at the winding entry.
   const a=rows[I-1],b=rows[I]
   let u=U,dist=0
   for(let i=0;i<3;i++){
      const dx=x-mix(a.x,b.x,u),ds=s-mix(a.s,b.s,u)
      const tx=mix(a.ux,b.ux,u),ts=mix(a.us,b.us,u)
      dist=(dx*ts-ds*tx)/(tx*tx+ts*ts)
      if(i<2)u+=(dx*tx+ds*ts)/((b.x-a.x+(b.us-a.us)*dist)*tx+(b.s-a.s-(b.ux-a.ux)*dist)*ts)
   }
   return [startOfLane()+mix(a.d,b.d,u),dist]
}
function cycleLevel(s){
   if(s>=54)return road(s)+(s>=180?.021:.013)
   const [a,b,t]=locateRow(s)
   return mix(a.y,b.y,t)
}
function cycleWalk(x,s,eye){
   if(x> -3.137||s>cycleEnd||s< -10||x< -97||s>54&&x< -5.826)return null
   const [a,d]=onCycle(x,s)
   if(abs(d)>1.165||a<startOfLane()||a>cycleEnd)return null
   const y=cycleLevel(a)
   return Number.isFinite(eye)&&y>eye-1.01?null:y
}
const cycle={
   get min(){return startOfLane()},max:cycleEnd,spot,
   local(x,z){return onCycle(...local(x,z))},
   height(x,z){return cycleLevel(onCycle(...local(x,z))[0])}
}
function centreLimit(){
   return lastStation-centreStart+route('centre').at(-1).d
}
function centreLane(distance){
   const s=lastStation-max(0,distance)
   if(s>=centreStart){
      const x=mix(-7.7445,-7.481,smooth((s-centreStart)/22))
      return [...world(x,s),road(s)]
   }
   const rows=route('centre')
   const t=min(rows.at(-1).d,centreStart-s)
   let i=0,j=rows.length-1
   while(j-i>1){
      const q=(i+j)>>1
      if(rows[q].d>t)j=q;else i=q
   }
   const a=rows[i],b=rows[j],g=(t-a.d)/(b.d-a.d)
   return [...world(mix(a.x,b.x,g),mix(a.s,b.s,g)),mix(a.y,b.y,g)]
}
// Park Row joins the middle eastbound lane. A second stream shares
// the outer westbound lane before it peels off around the County loop.
function trafficRows(k,toFdr){
   const park=[],loop=[]
   const at=(out,x,s,y=road(s))=>{
      const [u,v]=toFdr(...world(x,s))
      out.push({x:u,z:v,y})
   }
   for(let [x,s] of [[96.862,-20.232],[85.141,-14.973],[74.337,-9.316]]){
      at(park,x,s,(k.height?.(...world(x,s))??12.5)-.145)
   }
   for(let p of route('park'))at(park,p.x,p.s,p.y)
   for(let s=146;s<lastStation;s+=4)at(park,mix(7.9435,7.922,smooth((s-143)/19)),s)
   at(park,7.922,lastStation)
   for(let s=lastStation;s>112;s-=4)at(loop,mix(-11.254,-10.716,smooth((s-112)/18)),s)
   for(let p of route('loop'))at(loop,p.x,p.s,p.y)
   return [park,loop]
}
function visible(x,z,reach){
   const u=(x-X)*C-(z-Z)*D
   if(abs(u)>reach+129)return false
   const s=917-(x-X)*D-(z-Z)*C
   return s> -reach-23&&s<lastStation+reach
}
const posts={
   incoming:[3,4,5,6,10,12,14,18,22,26,30,32],
   outgoing:[3,5,7,9,11,14,17,19,21,22,23,24],
   park:[6,7,8,10],loop:[2,4]
}
let bases=null
function block(u,s,eye){
   if(s> -4&&s<77&&u> -22&&u<42&&eye<15.5&&gardenHit(u,s))return true
   if(abs(u)>86||s<6||s>410||eye>20)return false
   if(abs(u)<2.713&&s>=13&&s<79&&eye<road(s)+.938)return true
   if(!bases){
      bases=[]
      for(let id in posts){
         const line=route(id)
         for(let j of posts[id])bases.push(line.find(p=>p.i===j))
      }
   }
   for(let p of bases){
      if(eye>p.y-.865||abs(u-p.x)>1.33||abs(s-p.s)>1.33)continue
      const dx=u-p.x,ds=s-p.s
      if(abs(dx*p.ux+ds*p.us)<1.01&&abs(dx*p.us-ds*p.ux)<.947)return true
   }
   return false
}
// Face a small panel toward (nx,ns) in the station frame. The opaque
// backing and the fasteners sit behind the printed enamel by 8–14 mm.
const soot=0x252b28,iron=0x353735,zinc=0x737365,bronze=0x775f4c,buff=0xb6aa93
const white=0xece8d9,lemon=0xd9a347,black=0x292a27
const plates=[[0,0,768,242],[0,242,768,85],[0,327,312,441],[312,327,228,281],[540,327,228,281],[312,608,456,160],
              [768,0,256,238],[768,238,256,289],[768,527,256,124],[768,651,256,117]]
function sign(f,x,y,s,w,h,nx,ns,index){
   const {face,m,pt,rod}=f
   const [u,v,W,H]=plates[index]
   const corner=(i,j,d)=>pt(x-i*w*.5*ns+d*nx,y+h*.5*j,s+i*w*.5*nx+d*ns)
   const board=(d,mat,U=0,V=0,A=1,B=1)=>face(corner(-1,-1,d),corner(1,-1,d),corner(1,1,d),corner(-1,1,d),mat,A,B,U,V)
   board(-.015,zinc)
   for(let i of sides){
      face(corner(i,-1,0),corner(i,1,0),corner(i,1,-.015),corner(i,-1,-.015),iron)
      face(corner(-1,i,0),corner(1,i,0),corner(1,i,-.015),corner(-1,i,-.015),zinc)
   }
   board(0,m.gate,(u+1.9)/1024,1-(v+H-1.9)/768,(W-3.8)/1024,(H-3.8)/768)
   if(!f.near)return
   for(let j of sides){
      const q=corner(0,j*.811,.015)
      rod(q[0],q[1],917-q[2],q[0]-.039*nx,q[1],917-q[2]-.039*ns,.016,zinc,5)
   }
}
function stencil(f,x,s,y,ux,us,w,d,id,slope=0){
   const q=(a,b)=>f.pt(x+a*us*w*.5+b*ux*d*.5,y+slope*d*.5*b,s-a*ux*w*.5+b*us*d*.5)
   f.face(q(-1,-1),q(1,-1),q(1,1),q(-1,1),f.m.paint,.491,.491,.004+.5*(id%2),.504-.5*floor(id/2))
}
function barricade(f,x,s,y,drum){
   const {vert,finial,box}=f
   if(drum){
      box(x,y+.05,s,.703,.094,.719,black)
      for(let [a,b,r,c] of [[.09,.398,.31,0xba4d25],[.396,.535,.29,white],[.529,.703,.275,0xd14c20],
        [.699,.842,.263,white],[.838,1.006,.244,0xcf4d1a],[1.001,1.055,.238,0xbb4318]]){
         vert(x,s,y+a,y+b,r,c,10)
         finial(x,s,y+b,r,c)
      }
      box(x,y+1.102,s,.132,.117,.063,0xb74e29)
   }else{
      vert(x,s,y,y+.056,.141,black,6)
      for(let [a,b,c] of [[.039,.519,lemon],[.516,.593,white],[.59,.71,lemon],[.709,.804,white],[.801,.923,lemon]]){
         vert(x,s,y+a,y+b,.057,c,6)
      }
      finial(x,s,y+.923,.057,lemon)
   }
}
function wayfinding(f){
   const {near,m,pt,box,vert,face,rod,finial}=f
   // Lightweight truss spanning Centre Street, visible from the protected
   // lane. Its posts flank the bridge-bound approach rather than the walk.
   for(let x of [-26.423]){
      vert(x,-5.74,12.368,19.576,.126,zinc,7)
      vert(x,-5.74,12.344,12.901,.222,iron,7)
      for(let [y,r] of [[13.157,.18],[18.469,.176],[19.517,.154]])vert(x,-5.74,y-.055,y+.054,r,iron,6)
   }
   const x=-26.423
   for(let y of [18.454,19.505]){
      for(let u of [x,x+.409])rod(u,y,-5.742,u,y,5.359,.085,zinc,5)
      if(near)for(let i=0;i<=10;i++){
         const a=-5.74+i*1.107
         rod(x,y,a,x+.408,y,a,.043,iron,3)
      }
   }
   for(let j=0;j<=10;j++){
      const s=-5.74+1.107*j
      vert(x,s,18.441,19.488,.048,iron,4)
      if(j<10)rod(x,18.454,s,x,19.505,s+1.107,.052,zinc,4)
   }
   // Braced cantilever, no portal across the pedestrian entrance.
   rod(x,17.261,-5.74,x,18.461,-3.66,.109,zinc,7)
   sign(f,x-.114,19.161,-1.308,4.73,1.43,-1,0,0)
   sign(f,x-.128,18.171,-1.308,4.62,.496,-1,0,1)
   if(!near)return
   for(const [u,s,dx,ds,i] of [[-24.74,5.196,-1,0,3],[-14.13,5.183,-1,0,4],[-33.014,1.076,1,0,2]]){
      vert(u,s,12.349,15.774,.048,iron,5)
      vert(u,s,12.468,12.872,.083,zinc,5)
      sign(f,u+.071*dx,15.249,s+.071*ds,i===2?.636:.536,i===2?.901:.662,dx,ds,i)
   }
   // The entrance marker is fixed to the rail, low enough to keep the
   // view of Municipal Building and both bridge arches uninterrupted.
   for(let x of [2.727]){
      vert(x,9.141,12.457,14.971,.06,soot,6)
      vert(x,9.141,12.521,13.01,.114,iron,7)
      sign(f,x+.379,14.607,9.038,1.449,.498,0,-1,5)
      finial(x,9.141,14.971,.063,iron)
   }
}
// Crosswalk and the southbound turn, between the original Centre
// carriageway and the new north/south cycle connection.
function crosswalk(f){
   const {strip,face,pt,m,box,vert,rod,finial,near}=f
   const zebra=12.368
   const p=route('cycle').filter(a=>a.i>=10&&a.i<=10.67)
   const shoulder=a=>[a.x+a.us*a.w,a.s-a.ux*a.w,a.y]
   // Width tapers before the west curb cut. The nose shares the exact
   // shoulder vertices of the north branch, leaving a real opening.
   const halves=[[...shoulder(p[0]),1.245,12.553],[...shoulder(p[1]),1.211,12.551],
                 [...shoulder(p[2]),1.101,12.548],[-29.23,4.621,1.022,12.51],[-24.74,4.487,1.055,12.435],
                 [-20.11,4.473,1.172,12.39],[-14.24,4.461,1.226,12.378],[-9.084,4.449,1.279,12.373],
                 [-7.023,4.423,1.347,12.371]]
   const nodes=halves.map(q=>q.length===5?q:[q[0],q[1],q[3],q[2],q[3]])
   for(let i=1;i<nodes.length;i++){
      const [x,a,h,b,l]=nodes[i-1],[X,A,H,B,L]=nodes[i]
      const uv=(a,b,h,l,x,t,o=0)=>pt(x,mix(l,h,t)+o,mix(b,a,t))
      const c=(t,o)=>uv(a,b,h,l,x,t,o),d=(t,o)=>uv(A,B,H,L,X,t,o)
      const line=(t,T,o,col)=>face(c(t,o),c(T,o),d(T,o),d(t,o),col,3*(T-t),X-x,t*3,x)
      line(0,1,0,m.cycle)
      for(let j of [0,1]){
         if(j===1&&i<3)continue
         const s=j===1?-1:1
         const band=(u,y,v,Y,col)=>face(c(j+u*s,y),c(j+v*s,Y),d(j+v*s,Y),d(j+u*s,y),col)
         band(0,-.203,.007,.679,near?m.safety:0x9d998f)
         band(.007,.679,.072,.679,0xcfc6b3)
         band(.072,.679,.082,.266,near?m.safety:0xb6afa0)
         band(.082,.266,.134,.015,near?m.safety:0x918e86)
         if(!near)continue
         band(.037,.682,.042,.682,0xaaa496)
         const o=c(j+.05*s,.66)
         box(o[0],o[1],917-o[2],.137,.126,.104,zinc)
         const u=j+.158*s
         line(u-.013,u+.013,.012,white)
      }
      if(near&&i>1&&i<nodes.length-1)line(.483,.517,.013,lemon)
   }
   if(!near)return
   const width=5.893
   for(let j=0;j<11;j++){
      const t=-3.271+j*.807
      strip(-3.12,-3.12+width,t,t+.363,zebra,zebra,m.stripes)
   }
   // Painted box across the only live at-grade vehicle lane. No posts
   // in the crossing, and none through the ramp cut by the curb module.
   strip(-6.862,-3.887,-3.42,5.495,12.367,12.367,m.cycle)
   strip(-7.024,-6.862,1.38,4.415,12.368,12.368,m.cycle)
   for(let x of [-6.653,-4.021]){
      for(let s=-3.264;s<.98;s+=1.187)strip(x-.067,x+.067,s,s+.669,12.387,12.387,white)
   }
   strip(-5.406,-5.291,-3.366,.801,12.391,12.391,lemon)
   for(let j of sides)stencil(f,-5.348-j*.602,-1.571,12.391,0,j,.729,1.32,0)
   const turns=[[-7.461,2.9],[-6.56,2.9],[-5.998,2.788],[-5.598,2.513],[-5.373,2.131],[-5.347,1.784],[-5.347,.715]]
   for(let i=1;i<turns.length;i++){
      const [x,s]=turns[i-1],[X,S]=turns[i]
      const k=.062/hypot(X-x,S-s),u=k*(S-s),v=k*(x-X)
      face(pt(x-u,12.391,s-v),pt(x+u,12.391,s+v),pt(X+u,12.391,S+v),pt(X-u,12.391,S-v),lemon)
   }
   // Set-back stopline, dashed buffer and amber flexible bollards.
   strip(-8.393,-8.003,-4.006,.151,12.374,12.374,white)
   for(let u of [-6.613,-5.367,-4.084])barricade(f,u,4.974,12.369,false)
   for(let [x,t] of [[-12.391,2.839,0],[-24.171,2.729,0],[-32.031,3.021,0]]){
      const y=x<-28?12.566:x<-18?12.46:12.409
      stencil(f,x,t-.563,y,1,0,.752,1.465,0,x<-28?-.014:x<-18?-.016:0)
      stencil(f,x,t+.571,y,-1,0,.676,1.453,x<-28?1:0,x<-28?.014:x<-18?.016:0)
   }
   barricade(f,-37.691,3.182,12.548,true)
   for(let x of [-38.708,-36.732])for(let s of [2.618,3.692])barricade(f,x,s,12.55,false)
   for(let a of [-35.873,-32.826,-29.663])for(let s of [-.225,.345]){
      const q=a+.594
      face(pt(a,12.37,s),pt(a+.17,12.37,s),pt(q+.17,12.37,s+.546),pt(q,12.37,s+.546),white)
   }
}
function arrows(f){
   const {face,m,pt,rod,near,road}=f
   if(!near)return
   const a=route('cycle')
   for(let i of [2,4,6,9,12,14,16,19,20]){
      const p=a.find(v=>v.i===i)
      const k=a.indexOf(p),u0=a[k-1],u1=a[k+1]
      const y=p.y+.017,slope=(u1.y-u0.y)/(u1.d-u0.d)
      for(let j of sides){
         const u=p.x+p.us*j*.598,s=p.s-p.ux*j*.598
         stencil(f,u,s,y,p.ux*j,p.us*j,.844,1.518,i===9&&j>0?1:0,slope*j)
      }
   }
   // The modern bike lane is below the old wooden promenade. Keep all
   // fresh lane arrows here, with faint ghosts on the timbers above.
   for(let s of [73,103,156,263,403,492,574,661,723,762,866,986,1066,1229,1331,1441,1555,1677,1794]){
      for(let j of sides){
         const y=road(s)+.037,dy=(road(s+.31)-road(s-.31))/.62
         stencil(f,-4.49+j*.607,s,y,0,j,.832,1.546,0,j*dy)
      }
   }
   for(let [s,u,dir] of [[17.93,6.923,1],[83.162,-7.778,-1],[92.587,4.617,1],[166.843,7.941,1]]){
      const y=s<30?12.451:road(s)+.041,dy=(road(s+.76)-road(s-.76))/1.52
      stencil(f,u,s,y,0,dir,1.273,3.763,2,dir*dy)
   }
}
// 60 Water Street, BIN 3398406. The surveyed southern corner crosses
// this model’s bridge alignment. Follow the other three corners and
// chamfer that corner to maintain a visible gap to the outside truss.
function dockStreet(f){
   const {k,m,face,near,far,pt,box,rod,vert}=f
   if(k.shared?.dockStreetSurvey)return
   const podium=[[-54.825,1555.5],[-18.61,1518.02],[-18.61,1494.17],[-50.475,1462.013],[-99.191,1513.632]]
   const tower=[[-54.308,1547.561],[-26.919,1519.239],[-26.919,1498.382],[-50.768,1473.821],[-86.637,1512.148]]
   function mass(ring,y,Y,rows,row){
      const [cx,cs]=[-53.1,1510.74],cap=0x555a58
      for(let i=0;i<ring.length;i++){
         const [x,s]=ring[i],[X,S]=ring[(i+1)%ring.length]
         const span=hypot(x-X,s-S),panes=Math.round(span/1.382),u=(X-x)/span,v=(S-s)/span
         const P=(d,z,l=0)=>pt(mix(x,X,d)-l*v,z,mix(s,S,d)+l*u)
         face(P(0,y),P(1,y),P(1,Y),P(0,Y),far?0x6b8389:m.dock,panes,rows,0,row)
         face(P(0,Y),P(1,Y),pt(cx,Y,cs),pt(cx,Y,cs),cap)
         if(far)continue
         f.line(P(0,Y,.076),P(1,Y,.076),.114,0x637782,4)
         f.line(P(0,Y-.13,.097),P(1,Y-.13,.097),.046,0xb5c1c4,4)
         if(!near)continue
         for(let j=0;j<=panes;j++){
            const d=j/panes,h=i>2?.103:.194
            const L=P(d,y+.063,.013),R=P(d,Y-.131,.013)
            if(row===0){
               f.line(L,R,.049,0x52707c,4)
               continue
            }
            // Long folded blades interrupt the mirrored window grid.
            const Q=P(d+.054/span,y+.046,h),V=P(d+.054/span,Y-.116,h)
            face(L,Q,V,R,j%3===0?0x7e98a0:0x668693)
            f.line(Q,V,.026,j%4?0xb6c6c8:0x93adb4,3)
         }
      }
   }
   mass(podium,.02,20.847,5,0)
   mass(tower,20.759,57.521,12,5)
   if(far)return
   for(let [x,s,w,d] of [[-36.27,1519.61,3.534,4.822],[-75.852,1511.031,5.463,7.236],[-69.441,1525.741,5.078,3.627]]){
      box(x,58.302,s,w,1.581,d,0x7f8281)
      box(x,59.127,s,w+.137,.125,d+.133,0x9ba0a0)
      if(near)for(let j=-2;j<=2;j++)box(x+w*.5,58.327+.176*j,s,.072,.096,d*.873,0x505856)
   }
}
// The planted shoulders follow the two rounded noses in the pavement
// survey. Each row is station, outer edge, inner edge (or vice versa).
const beds=[
 [[10.412,-6.138,-4.623],[11.126,-8.064,-3.214],[12.14,-9.325,-2.956],[14.428,-10.57,-2.912],
  [16.685,-11.001,-3.657],[18.953,-10.87,-3.675],[21.627,-9.95,-3.679],[24.083,-8.634,-3.683],
  [27.811,-6.262,-3.713],[29.742,-5.042,-3.784],[31.069,-4.252,-3.882]],
 [[-3.632,37.509,41.717],[-2.126,31.002,40.472],[.15,21.834,38.882],[2.39,13.384,37.228],
  [4.97,12.175,35.791],[8.82,11.58,33.116],[16.96,11.484,29.414],[23.572,11.213,27.218],
  [31.804,11.035,25.003],[42.4,10.861,23.316],[53.165,10.561,21.289],[60.018,10.487,19.918],
  [66.931,10.669,17.208],[72.541,10.992,14.456],[76.273,11.22,12.093]],
 [[9.62,-21.012,-13.721],[11.044,-19.828,-14.531],[12.392,-18.872,-15.232],[13.714,-17.495,-15.982]]
]
function gardenHit(u,s){
   for(const patch of beds){
      if(s<patch[0][0]||s>patch.at(-1)[0])continue
      for(let i=1;i<patch.length;i++){
         const [a,x,X]=patch[i-1],[b,z,Z]=patch[i]
         if(s>b)continue
         const f=(s-a)/(b-a)
         if(u>mix(x,z,f)&&u<mix(X,Z,f))return true
         break
      }
   }
   return false
}
function ironwork(f,x,s,y,X,S,Y,h=1){
   const {face,pt,rod,vert,finial,near,m}=f
   const d=hypot(X-x,S-s),n=ceil(d/2.108),u=(S-s)/d,v=(x-X)/d
   const P=(j,t,w=0)=>pt(mix(x,X,j)+u*w,mix(y,Y,j)+t,mix(s,S,j)+v*w)
   for(let [a,b,t,T,c] of [[-.093,-.093,-.106,.111,0x786957],[.093,.093,-.106,.111,0x857464],
            [-.106,.106,.126,.126,0xb4a18c],[-.106,-.093,.126,.111,buff],[.106,.093,.126,.111,buff]]){
      face(P(0,t,a),P(1,t,a),P(1,T,b),P(0,T,b),c)
   }
   rod(x,y+h+.026,s,X,Y+h+.026,S,.034,iron,4)
   if(!near)return
   rod(x,y+.25,s,X,Y+.25,S,.023,iron,4)
   face(P(0,.216),P(1,.216),P(1,h+.027),P(0,h+.027),m.iron,d,1,0,0)
   for(let i=0;i<n;i++){
      const p=i/n,u=mix(x,X,p),v=mix(s,S,p),g=mix(y,Y,p)
      vert(u,v,g+.104,g+h+.097,.051,soot,4)
      vert(u,v,g+h+.08,g+h+.139,.077,iron,6)
      vert(u,v,g+h+.14,g+h+.202,.044,soot,6)
      finial(u,v,g+h+.202,.042,zinc)
   }
}
function planting(f,x,y,s,r,h,count,rnd,straw=false){
   if(!f.near)return
   const {face,m,pt}=f
   for(let j=0;j<count;j++){
      const p=j*2.488+rnd()*.39,rad=r*Math.sqrt(j/count),u=x+rad*sin(p),v=s+rad*cos(p)
      const a=p+.572*rnd(),k=.25+.274*rnd()
      const b=k*sin(a),d=k*cos(a)
      const Y=y+h*(.938+.26*rnd())*(1-.322*j/count),U=u+.133*sin(p),V=v+.145*cos(p)
      face(pt(u-b,y-.076,v-d),pt(u+b,y-.076,v+d),pt(U+b,Y,V+d),pt(U-b,Y,V-d),m.leaves,.327,.972,straw?.337:.003,.014)
   }
}
function summerBeds(f,id){
   if(f.k.eco||id===2)return
   const rnd=f.k.rng(38291+id),{face,pt,m}=f,rows=beds[id]
   const flower=(x,s,r,h,t)=>{
      // Keep all foliage inside the raised beds. The tallest salvia
      // brushes the rail, leaving sightlines into the ramp open.
      if(!gardenHit(x-r,s)||!gardenHit(x+r,s)||!gardenHit(x,s-r)||!gardenHit(x,s+r))return
      for(let i=0;i<9;i++){
         const a=i*2.38+.83*rnd(),u=sin(a),v=cos(a),j=(i/9)*r*.51
         const X=x+j*u,S=s+j*v,width=r*(.319+.167*rnd())
         const dX=width*v,dS=-width*u
         const y=12.507,z=y+h*(.807+.274*rnd())*(1.07-.31*(i/9))
         const D=j*.469
         const origin=(j,y,r)=>pt(X+j*dX+u*r,y,S+j*dS+v*r)
         const style=t==null?rnd()<.59?0:1:t
         face(origin(-1,y,0),origin(1,y,0),origin(1,z,D),origin(-1,z,D),m.leaves,.162,.982,.669+style/6,.009)
      }
   }
   for(let i=1;i<rows.length;i++){
      const [s,x,X]=rows[i-1],[t,u,U]=rows[i]
      const count=ceil((t-s)/(id?.886:.602))
      for(let j=0;j<count;j++){
         const f=(j+.28+.411*rnd())/count
         const a=mix(x,u,f),b=mix(X,U,f),h=mix(s,t,f)
         if(b-a<1.31)continue
         flower(id?a+.648:b-.721,h,.406+.181*rnd(),.815+.642*rnd(),(i%5===0)?1:0)
         if(b-a>2.987)flower(id?a+1.386:a+.865,h+.289,.562+.289*rnd(),.69+.784*rnd(),1)
         if(id===0&&b-a>3.405)flower(b-1.516,h+.268,.653,.982+.42*rnd(),0)
      }
   }
}
function garden(f,id){
   const {face,pt,near,k,m}=f,rows=beds[id],y=12.544
   const rnd=k.rng(319975+id*87),full=near&&!k.eco
   for(let j=1;j<rows.length;j++){
      const [s,x,X]=rows[j-1],[t,u,U]=rows[j],n=ceil((t-s)/2.87)
      face(pt(x,y,s),pt(X,y,s),pt(U,y,t),pt(u,y,t),m.soil)
      ironwork(f,x,s,y,u,t,y)
      if(id>0)ironwork(f,X,s,y,U,t,y)
      if(j===1)ironwork(f,X,s,y,x,s,y)
      if(j===rows.length-1)ironwork(f,u,t,y,U,t,y)
      if(!near)continue
      for(let i=0;i<n;i++){
         const q=(i+.49)/n,v=mix(s,t,q),a=mix(x,u,q),b=mix(X,U,q)
         if(b-a<1.125)continue
         const mid=mix(a,b,.44+.21*rnd())
         planting(f,id===1?a+.938:mid,y,v,min(.991,(b-a)*.31),.389+.647*rnd(),full?13:8,rnd,i%7===1)
         if(id===1&&b-a>2.72){
            planting(f,b-1.187,y,v+.124,.74,.471+.72*rnd(),full?8:5,rnd,(i+j)%7===1)
            planting(f,mid,y,v,.961,.296+rnd()*.451,full?10:6,rnd)
         }else if(id===0&&b-a>3.346){
            planting(f,a+.843,y,v+.173,.635,.836+rnd()*.492,full?11:6,rnd)
         }
      }
   }
   if(id!==0)return
   const trees=[[-7.093,12.526,917-15.792,8.846,3.896,.221,1,.117],[-5.982,12.526,917-23.523,7.331,2.946,.181,3,2.541]]
   if(near)k.world?.motion?.t?.planted?.(trees,{name:'Centre Street promenade'})
   else for(let [u,h,z,r] of trees)f.vert(u,917-z,h,h+r*.7,.232,0x66543b,5)
}
// White stop bars and painted return arrows mark the rideable bounds at
// both ends of the simulated route. Riders and walkers can turn freely.
function turnaround(f,end,dir){
   const {face,pt}=f
   const q=(x,v)=>{
      const s=end+v*dir,[u,t]=local(...spot(s,dir*x/.61))
      return pt(u,cycleLevel(s)+.014,t)
   }
   face(q(-1.121,-.341),q(1.121,-.341),q(1.121,-.111),q(-1.121,-.111),white)
   face(q(.511,-4.571),q(.707,-4.571),q(.707,-1.917),q(.511,-1.917),white)
   const p=(a,r)=>q(r*cos(a),-1.917+r*sin(a))
   for(let j=0;j<18;j++){
      const a=pi*j/18,b=pi*(j+1)/18
      face(p(a,.511),p(a,.707),p(b,.707),p(b,.511),white)
   }
   face(q(-.707,-1.917),q(-.511,-1.917),q(-.511,-2.416),q(-.707,-2.416),white)
   face(q(-1.012,-2.415),q(-.209,-2.415),q(-.61,-3.224),q(-.61,-3.224),white)
}
function landing(f){
   if(f.far)return
   const {k,m,face,rod,box,pt,strip,near,vert}=f
   const y=s=>15.381+.00334*(s-1833)
   for(let [s,t] of [[1833,1874],[1874,1918]]){
      for(let [u,U,c] of [[-13.038,13.038,m.road],[-16.321,-13.038,m.concrete],[13.038,16.321,m.concrete]]){
         strip(u,U,s,t,y(s),y(t),c)
      }
      if(!near)continue
      for(let d of sides){
         const u=d*13.068
         rod(u,y(s)+.027,s,u,y(t)+.027,t,.109,0x9d968a,4)
         strip(u-.49*d-.062,u-.49*d+.062,s,t,y(s)+.014,y(t)+.014,white)
      }
      if(s===1833)strip(-5.769,-3.211,s,1849.171,y(s)+.016,y(1849.171)+.016,m.cycle)
      for(let U of [-6.264,-9.131,6.381,9.313])for(let S=s+1.11;S<t-3.21;S+=8.26){
         if(S<1855&&S>1845)continue
         strip(U-.069,U+.069,S,S+3.072,y(S)+.018,y(S+3.072)+.018,white)
      }
   }
   for(let j=0;j<10;j++){
      const t=1851.61+j*.731
      strip(-12.52,12.52,t,t+.317,y(t)+.019,y(t+.317)+.019,white)
   }
   for(let d of sides){
      const x=d*2.506
      rod(x,15.402,1833,x,15.645,1845,.173,buff,4)
      rod(x,15.645,1845,0,15.659,1847.611,.178,buff,4)
      box(d*2.222,16.063,1838.198,.206,1.359,.207,iron)
      box(d*2.222,16.539,1838.198,.21,.104,.21,white)
   }
   strip(-2.503,2.503,1833,1845,15.387,15.636,m.concrete)
   face(pt(-2.503,15.636,1845),pt(2.503,15.636,1845),pt(0,15.641,1847.62),pt(0,15.641,1847.62),m.concrete,5.006,2.62,-2.503,1845)
   if(!near)return
   turnaround(f,cycleEnd,1)
   turnaround(f,startOfLane(),-1)
   const trees=[]
   for(let [i,s] of [1737,1764,1782,1801,1819,1836,1847,1868,1883,1903].entries())for(let sign of sides){
      const x=sign*(18.156+.84*sin(s))
      const grade=sign>0?min(15.452,13.364+.0167*(s-1755)):min(14.885,12.054+.024*(s-1770))
      trees.push([x,grade,917-s,8.84+2.517*sin(i*1.573+sign),3.676+.684*sin(i*2.068),.242,1,i+sign])
   }
   k.world?.motion?.t?.planted?.(trees,{name:'Brooklyn landing'})
   for(let x of [-15.021,15.001]){
      vert(x,1848,15.184,22.114,.091,zinc,6)
      const u=x>0?6.611:-6.611
      rod(x,21.918,1848,u,21.901,1848,.068,zinc,4)
      rod(x,20.137,1848,(x+u)*.5,21.916,1848,.065,zinc,4)
      box(u,21.594,1848,.382,.791,.341,0xd39832)
      box(u,21.582,1848-.178,.321,.742,.047,soot)
   }
}
// The first run of the promenade sits above the street on a sloping
// plinth. Follow the existing floor knots, including the recessed seats.
function promenade(f){
   const {m,pt,face,rod,vert,box,finial,floor:level,width,strip}=f
   const knots=[9,15,40,42,70]
   for(let n=1;n<knots.length;n++)for(const j of sides){
      const a=knots[n-1],b=knots[n],count=ceil((b-a)/5.6)
      const edge=s=>j*width(s)-(j<0&&a===15?.824:0)
      const q=(s,x,h)=>pt(edge(s)+j*x,level(s)+h,s)
      const band=(u,h,v,H,c)=>face(q(a,u,h),q(b,u,h),q(b,v,H),q(a,v,H),c)
      band(-.119,-.021,-.119,.108,0x82766b)
      band(-.119,.108,-.103,.126,0xb4a696)
      band(-.103,.126,.104,.126,0xa5998b)
      band(.104,.126,.124,.107,0xc0b6a8)
      band(.124,.107,.124,-.03,0x746b62)
      for(let i=0;i<count;i++){
         const s=mix(a,b,i/count),y=level(s),x=edge(s)
         // Flanged feet, square cast bosses and rounded post caps.
         box(x,y+.158,s,.191,.064,.194,soot)
         box(x,y+.217,s,.148,.095,.146,iron)
         box(x,y+.248,s,.174,.019,.172,0x515549)
         box(x,y+1.128,s,.158,.106,.17,soot)
         box(x,y+1.209,s,.193,.056,.193,0x3b3d37)
         vert(x,s,y+1.225,y+1.267,.073,iron,6)
         vert(x,s,y+1.265,y+1.326,.066,soot,8)
         finial(x,s,y+1.327,.066,iron)
         for(const d of sides)vert(x-j*.067,s+.063*d,y+.191,y+.211,.014,zinc,4)
         // The repeated ties pick up the narrow highlights below the cap.
         rod(x-j*.061,y+.253,s,x-j*.093,y+.291,s,.017,iron,3)
      }
      if(j<0&&a===15)continue
      const drains=a===9?[12.649]:a===15?[20.748,32.646]:a===42?[45.517,61.012]:[]
      for(const s of drains){
         const x=edge(s)-j*.287
         const pad=(lo,hi,u,v,h,c)=>strip(x-lo,x+hi,s+u,s+v,level(s+u)+h,level(s+v)+h,c)
         pad(.139,.139,-.259,.259,.008,0x4a433c)
         pad(.118,.118,-.235,.235,.011,0x1b1b19)
         for(let d=-5;d<=5;d++)pad(.119,.119,d*.041-.01,d*.041+.01,.015,0x6b655b)
         pad(.009,.009,-.227,.227,.017,0x706b61)
      }
   }
   // DOT-style black and amber object markers protect the exposed
   // noses. Keep every fastener out of the sole eastbound lane.
   const a=route('slip')[0]
   for(let j of sides){
      const x=a.x+j*(a.w-.109)*a.us,s=a.s-j*(a.w-.109)*a.ux
      const p=(u,h,d)=>pt(x+u*a.us+d*a.ux,a.y+h,s-u*a.ux+d*a.us)
      const bar=(h,H,d,c,slant=0,w=.109)=>face(p(-w,h,d),p(w,h+slant,d),p(w,H+slant,d),p(-w,H,d),c)
      bar(.012,.739,-.003,soot,0,.114)
      bar(.074,.707,-.012,0xdd9d22)
      for(let i=0;i<3;i++){
         const h=.115+.186*i
         bar(h+(j<0?.105:0),h+.077+(j<0?.105:0),-.017,0x302e28,j*.105)
      }
      for(const h of [.055,.705])rod(x,a.y+h,s,x,a.y+h,s-.038,.018,zinc,5)
      for(let i=0;i<2;i++){
         const r=route('slip')[i+1],d=j*(r.w-.112)
         const u=r.x+d*r.us,v=r.s-d*r.ux
         box(u,r.y+.787,v,.116,.123,.051,0x292825)
         box(u,r.y+.789,v-.032,.09,.094,.022,j<0?0xd18922:white)
      }
   }
   // The separate cycle arrow faces the plaza. The weight restriction
   // remains legible looking down the rising promenade from the crosswalk.
   for(const [x,s,y,size,i]of [[-4.143,11.957,14.849,.768,6],[3.117,16.728,15.541,.825,7]]){
      vert(x,s,12.221,y+size*.603,.061,i===6?0x425149:zinc,7)
      vert(x,s,12.43,12.871,.137,iron,7)
      vert(x,s,12.87,12.926,.152,zinc,7)
      vert(x,s,y+size*.58,y+size*.631,.078,iron,7)
      sign(f,x,y,s-.084,size,size*(i===6?.931:1.129),0,-1,i)
      for(const d of sides)box(x,y+size*.304*d,s+.017,size*.799,.052,.061,iron)
   }
   // Manhattan-bound interpretation of the two guide blades on the return
   // truss. Its post is behind the protection on the outside of the bend.
   const x=-11.99,s=47.613,y=18.299
   vert(x,s,12.246,y+.57,.146,zinc,7)
   vert(x,s,12.294,13.091,.219,iron,7)
   for(let h of [y-.423,y+.424]){
      for(let d of [-.188,.186])rod(x,h,s+d,-5.881,h,s+d,.071,zinc,4)
   }
   for(let i=0;i<6;i++){
      const u=x+i*1.017
      rod(u,y-.423,s+.186,u+1.012,y+.424,s+.186,.041,zinc,3)
      rod(u,y-.423,s-.188,u+1.012,y+.424,s-.188,.041,iron,3)
      rod(u,y-.43,s-.188,u,y-.43,s+.186,.041,iron,3)
   }
   for(const [u,i] of [[-7.398,8],[-10.382,9]]){
      sign(f,u,y,s+.276,2.531,1.263,0,1,i)
      for(const d of sides){
         vert(u+d*.761,s+.23,y-.584,y+.579,.049,zinc,4)
         rod(u+d*.766,y-.521,s+.234,u+d*.766,y-.546,s+.617,.031,zinc,4)
         box(u+d*.766,y-.494,s+.617,.333,.082,.163,soot)
      }
   }
}
// Two closed food kiosks at the south end of One Centre Street. These
// are surveyed octagons, not the two-storey shops inferred by the general
// frontage renderer. Preserve the original polygons for wall queries.
const plazaBins=['1091024','1091025']
const plazaRings=[
 [[39189,108563],[39037,108540],[38870,108638],[38864,108830],[38989,109014],[39104,109010],[39248,108918],[39297,108734]],
 [[40980,109028],[40828,109005],[40661,109103],[40655,109295],[40780,109479],[40895,109475],[41039,109383],[41089,109200]]
].map(ring=>ring.map(([x,z])=>[x*.01,z*.01]))
function plazaWalls(members){
   if(members)for(let i=0;i<2;i++)members[plazaBins[i]]??=plazaRings[i]
}
function kioskEnamel(f){
   const {m,k}=f
   if(m.kiosk)return m.kiosk
   const T=k.T,rng=k.rng(19900314)
   const map=typeof document==='undefined'?null:k.tex(512,512,c=>{
      // Brushed enamel, tide marks and old tape around the roll-down
      // shutters. Four variations share a single small material page.
      for(let k=0;k<4;k++){
         c.save();c.translate(k%2*256,(k>>1)*256)
         c.beginPath();c.rect(0,0,256,256);c.clip()
         const grad=c.createLinearGradient(0,5,0,251)
         grad.addColorStop(0,'#12271f');grad.addColorStop(.27,'#384e3e')
         grad.addColorStop(.68,'#465c47');grad.addColorStop(1,'#253427')
         c.fillStyle=grad;c.fillRect(0,0,256,256)
         for(let j=0;j<236;j++){
            c.fillStyle=j%3?'#17291b0b':'#d5bf9520'
            c.fillRect(rng()*256,rng()*256,.42+rng()*3.24,6+rng()*126)
         }
         c.lineWidth=4;c.strokeStyle='#1b3029';c.strokeRect(8,6,240,241)
         c.lineWidth=1.6;c.strokeStyle='#a8ad806e';c.strokeRect(10,7,236,241)
         if(k>0){
           // Nonverbal scrawls and fragments of pasted paper. Placement
           // is illustrative, with no copied artwork or legible adverts.
           for(let j=0;j<4+k;j++){
              c.save()
              c.translate(12+163*rng(),35+191*rng());c.rotate(-.47+rng()*.674)
              c.scale(.27+rng()*.66,.281+rng()*.43)
              c.strokeStyle=['#d2cbad9f','#182624bf','#e2ebd6ce','#838e8399'][j%4]
              c.lineWidth=1.2+rng()*3.8;c.beginPath();c.moveTo(0,0)
              for(let i=0;i<5;i++){
                 const u=i*16
                 c.bezierCurveTo(u-14,-15-26*rng(),u+40,-16+41*rng(),u+13,24*rng())
                 c.lineTo(u+12,8*rng())
              }
              c.bezierCurveTo(107,16,12,22,33,21)
              c.stroke();c.restore()
           }
         }
         if(k===2){
            c.fillStyle='#e0d3b034';c.fillRect(36,82,193,127)
            for(let i=0;i<14;i++){
               c.save();c.translate(26+rng()*178,94+rng()*101);c.rotate(rng()*.24-.12)
               const w=9+rng()*42,h=13+rng()*34
               c.fillStyle=['#abc3ae','#c55e49','#2c2e2c','#e7dec5'][i%4];c.fillRect(0,0,w,h)
               c.fillStyle=i%4===2?'#e7e9d7':'#333729';c.fillRect(2,3,w-4,1.45)
               for(let n=8;n<h;n+=4)c.fillRect(2,n,(w-4)*(.63+.3*rng()),.82)
               c.restore()
            }
         }
         if(k===3){
            c.fillStyle='#41443e';c.fillRect(0,0,256,256)
            for(let i=0;i<256;i+=8){
               c.fillStyle=i%32?'#637166':'#737b6d';c.fillRect(i,0,5,256)
               c.fillStyle='#c4ae7a';c.fillRect(i+1,0,1,256)
            }
            for(let i=0;i<250;i++){
               c.fillStyle=i%2?'#262b2226':'#ecd9bd1c'
               c.fillRect(rng()*256,rng()*256,1+rng()*4,5+rng()*63)
            }
         }
         c.restore()
      }
   })
   return m.kiosk=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.716,metalness:.145})
}
function municipalKiosk(f,id){
   const {near,far,pt,face,line,vert,finial}=f
   const ring=plazaRings[id].map(([x,z])=>local(x,z))
   const u=ring.reduce((v,p)=>v+p[0]/8,0),s=ring.reduce((v,p)=>v+p[1]/8,0)
   const grade=12.513
   const evergreen=0x254437,shadow=0x172b22,patina=0x465c46,ridge=0x536552
   const at=(i,r,y)=>{
      const [X,S]=ring[i%8]
      return pt(mix(u,X,r),grade+y,mix(s,S,r))
   }
   function band(h,r,H,R,c){
      for(let i=0;i<8;i++)face(at(i,r,h),at(i+1,r,h),at(i+1,R,H),at(i,R,H),c)
   }
   if(far){
      band(-.19,1,3.37,1,evergreen);band(3.37,1.14,4.46,0,patina)
      return
   }
   const enamel=near?kioskEnamel(f):null
   function panel(a,b,d,c,j){
      face(a,b,d,c,enamel,.49,.49,.005+.5*(j%2),.505-(j>>1)*.5)
   }
   band(-.117,1,.304,1,0x54594c)
   band(.304,1,.361,.982,shadow)
   band(.351,.971,1.161,.971,patina)
   band(1.131,.99,1.183,1,0x4c6650)
   band(1.182,1,1.233,.983,shadow)
   band(1.231,.974,3.256,.974,near?shadow:evergreen)
   band(3.221,1.013,3.298,1.143,shadow)
   band(3.298,1.142,3.446,1.154,evergreen)
   band(3.446,1.162,3.491,1.14,ridge)
   band(3.487,1.138,4.353,.132,0x3a5644)
   band(4.347,.146,4.417,.178,shadow)
   const post=(h,H,r,c,n=8)=>vert(u,s,grade+h,grade+H,r,c,n)
   post(4.397,4.664,.253,shadow)
   post(4.636,4.72,.292,ridge);finial(u,s,grade+4.72,.292,ridge)
   post(4.706,id?4.938:4.763,.066,evergreen)
   if(id)post(4.932,5.12,.039,ridge)
   if(!near){band(2.72,1.334,3.058,.986,patina);return}
   // Octagonal fluted stanchions, panel reveals and the ribbed zinc cap.
   for(let i=0;i<8;i++){
      const j=(i+1)%8
      const point=(p,r,h)=>{
         const a=at(i,r,h),b=at(j,r,h)
         return [mix(a[0],b[0],p),a[1],mix(a[2],b[2],p)]
      }
      const mould=(a,b,r,c)=>line(point(...a),point(...b),r,c,4)
      const plinth=(p,P,h,H,r,col)=>face(point(p,r,h),point(P,r,h),point(P,r,H),point(p,r,H),col)
      const paint=(p,P,h,H,r,n)=>panel(point(p,r,h),point(P,r,h),point(P,r,H),point(p,r,H),n)
      paint(.041,.959,.386,1.098,.983,(i+id)%4?0:1)
      paint(.047,.953,1.233,2.836,.986,(i+4-id)%3)
      for(const [h,H,r,col]of [[.326,.371,.995,patina],[1.073,1.102,.995,shadow],[1.236,1.272,1,ridge],
          [2.603,2.668,1.004,shadow],[3.084,3.223,1,evergreen],[3.406,3.445,1.159,shadow]]){
         plinth(.008,.992,h,H,r,col)
      }
      const arch=t=>[.5-.412*cos(pi*t),.998,1.984+.568*sin(pi*t)]
      for(let v=0;v<10;v++)mould(arch(v/10),arch((v+1)/10),.021,patina)
      for(const t of [.088,.912])mould([t,.998,1.231],[t,.998,1.988],.022,patina)
      line(at(i,.984,.297),at(i,.984,3.263),.079,evergreen,6)
      for(const [h,H,r,c]of [[.315,.429,.111,patina],[.422,.523,.095,shadow],[1.129,1.212,.094,patina],[3.048,3.217,.109,patina]]){
         line(at(i,.984,h),at(i,.984,H),r,c,6)
      }
      line(at(i,1.14,3.492),at(i,.139,4.362),.026,ridge,4)
      for(let t of [.328,.673])mould([t,1.133,3.504],[t,.138,4.359],.014,ridge)
      for(let t of [.181,.842])mould([t,1,2.437],[t,1.318,2.726],.017,shadow)
      // Striped folding cloth and its darker rolled lip.
      panel(at(i,1.341,2.771),at(j,1.341,2.771),at(j,1,3.108),at(i,1,3.108),3)
      panel(at(i,1.34,2.559),at(j,1.34,2.559),at(j,1.341,2.771),at(i,1.341,2.771),3)
      line(at(i,1.339,2.563),at(j,1.339,2.563),.022,shadow,3)
      line(at(i,1.34,2.762),at(i,1,3.101),.021,patina,3)
      const a=pi*i*.25
      for(let off of [0,.376]){
         const X=u+.244*cos(a+off),S=s+.244*sin(a+off)
         vert(X,S,grade+4.407,grade+4.641,.019,patina,4)
      }
   }
   if(!id){
      const x=u-.511,t=s-.423
      for(let [h,H,r,c] of [[3.81,4.52,.232,shadow],[4.512,4.617,.293,zinc],[4.614,4.911,.314,0x908e81],[4.91,4.983,.33,0xb6b6ac]]){
         vert(x,t,grade+h,grade+H,r,c,10)
      }
      finial(x,t,grade+4.981,.33,0xb6b6ac)
   }
}
function southPlaza(f){
   const {face,vert,pt,k,m}=f,T=k.T
   const y=12.513
   const boundary=[[-46.79,44.94],[-43.54,44.81],[-41.82,44.77],[-38.4,44.91],[-34.98,45.31],
      [-31.61,45.97],[-29.96,46.39],[-26.69,47.44],[-25.09,48.05],[-21.97,49.46],
      [-18.95,51.11],[-17.51,52.02],[-16.54,52.51],[-16.54,39.4],[-18.62,34.93],
      [-21.18,30.75],[-24.21,26.87],[-27.66,23.38],[-30.18,21.29],[-34.24,18.52],
      [-38.58,16.26],[-40.09,15.61],[-41.66,15.09],[-41.32,13.08],[-45.56,11.61],
      [-48.21,11.13],[-49.05,16.18]]
   const outline=boundary.map(([x,s])=>new T.Vector2(x,s))
   const paving=new T.BufferGeometry()
   paving.setAttribute('position',new T.Float32BufferAttribute(boundary.flatMap(([x,s])=>pt(x,y,s)),3))
   paving.setAttribute('uv',new T.Float32BufferAttribute(boundary.flat(),2))
   paving.setIndex(T.ShapeUtils.triangulateShape(outline,[]).flat())
   k.add(paving,m.plaza)
   if(!f.near)return
   // Outside edges against the traffic bends, with breaks at the station
   // and on the Municipal Building side. All returns stay on the plaza.
   const rnd=k.rng(55212)
   for(let j=7;j<21;j++){
      if(j===15||j===14)continue
      const [x,s]=boundary[j],[X,S]=boundary[j+1]
      ironwork(f,x,s,y,X,S,y,.783)
      const N=ceil(hypot(X-x,S-s)/.815)
      for(let t=0;t<N;t++){
         const w=(t+.5)/N
         const u=mix(x,X,w),v=mix(s,S,w)
         planting(f,mix(u,-32,.051),y,mix(v,34,.054),.36,.693+rnd()*.584,k.eco?7:12,rnd,t%9===6)
      }
   }
   // Ring benches are centred on the existing street tree survey. The
   // other two slots are smaller tree pits alongside the return ramp.
   for(const [x,s,r]of [[-30.32,31.27,1.413],[-36.42,29.85,1.413],[-24.76,42.08,.97],[-23.28,28.61,.723]]){
      const N=24,seat=r>1,p=(i,R,H)=>pt(x+cos(i*tau/N)*R,y+H,s+sin(i*tau/N)*R)
      const band=(i,r,h,R,H,c,gap=0)=>face(p(i+gap,r,h),p(i+1-gap,r,h),p(i+1-gap,R,H),p(i+gap,R,H),c)
      for(let i=0;i<N;i++){
         band(i,.086,.014,r-.118,.015,m.soil)
         band(i,r-.118,.016,r,.016,0x65584b)
         if(!seat)continue
         for(let j=0;j<4;j++)band(i,r-.414+.105*j,.469,r-.318+.105*j,.469,m.teak,.007)
         for(const u of [r,r-.411])band(i,u,.401,u,.468,m.teak,.004)
         if(i%3===0){
            const a=p(i,r-.214,0)
            vert(a[0],917-a[2],y-.011,y+.423,.078,iron,4)
            f.line(p(i,r-.391,.399),p(i,r-.019,.399),.032,iron,4)
         }
      }
      if(!seat)for(let i=0;i<7;i++){
         const p=tau*i/7
         planting(f,x+.526*r*cos(p),y,s+.526*r*sin(p),.191,.321+rnd()*.381,k.eco?6:11,rnd)
      }
   }
}
function fittings(f){
   f.stage(function eastBank(){dockStreet(f)},function brooklynTurn(){landing(f)})
   for(let i=0;i<2;i++)f.stage(function greenKiosk(){municipalKiosk(f,i)})
   if(!f.far)f.stage(function brickAndSeats(){southPlaza(f)})
   if(f.far)return
   f.stage(function centreSigns(){wayfinding(f)},function bicycleTurn(){crosswalk(f)},function cyclists(){arrows(f)})
   if(f.near)f.stage(function castRail(){promenade(f)})
   for(let i=0;i<beds.length;i++){
      f.stage(function bridgeGarden(){garden(f,i)})
      if(f.near)f.stage(function lateSummerBeds(){summerBeds(f,i)})
   }
}
window.BrooklynApproach={plazaBins,plazaWalls,bridgeLimit,cycle,cycleWalk,get centreLimit(){return centreLimit()},centreLane,bridgeLane,world,local,grade,highway,dockStreet,fittings,route,connect,extendLane,trafficRows,visible,block}
connect(window.SeaportDrive?.ramps)
})()
