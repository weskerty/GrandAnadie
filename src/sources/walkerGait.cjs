'use strict'
// Offline motion analysis. The 100STYLE Dataset by Ian Mason, CC BY 4.0.
// https://www.ianxmason.com/100style/
// https://creativecommons.org/licenses/by/4.0/
// This converter extracts stride-aligned averages of several joint
// angles and translations. It does not download the multi-GB archive.
// Original motion is read into memory and discarded after each clip.
const io=require('./peopleInputs.cjs')
const assert=require('node:assert/strict')
const files={Neutral:'Neutral_FW.bvh',Rushed:'Rushed_FW.bvh',HandsInPockets:'HandsInPockets_FW.bvh',Jog:'Neutral_FR.bvh'}
io.options({extra:['--inspect'],names:Object.keys(files)})
if(io.list){
 console.log(JSON.stringify({title:'The 100STYLE Dataset',author:'Ian Mason',url:'https://www.ianxmason.com/100style/',
    license:'https://creativecommons.org/licenses/by/4.0/',files},null,2))
}else{
const T=require('../three.js')
const {PI,min,max,sin,cos,atan2,hypot,asin,abs,floor}=Math
const sources={
  Neutral:['1-TqZdIJvpr-QVvAmYJREUZkuAgpAQSfd',327,7445],
  Rushed:['1s_m3nWB7IZ5D38_aLbZ4Fo62IPeJqIJa',343,3265],
  HandsInPockets:['1ZmmQaCi-Nfm7_qDHT3-cwWcdVqIjgkMA',421,6936],
  Jog:['1vkA3jzorKZ-8UsLGFxKur8imqhyFfnXR',357,4227] // Neutral_FR.bvh
}
function load(name){
  const [id,first,last]=sources[name]
  const url='https://drive.google.com/uc?id='+id+'&export=download'
  const bytes=io.fetch?io.remote(url,{max:12000000}):require('node:fs').readFileSync(io.input(files[name]))
  const bvh=bytes.toString('utf8')
  if(io.verify)console.log(files[name],io.digest(bytes))
  if(!bvh.startsWith('HIERARCHY')||!bvh.includes('MOTION'))throw Error('Expected '+files[name]+'. Get the matching BVH from the 100STYLE site and use --input.')
  const [header,frameText]=bvh.split('MOTION')
  assert(header.startsWith('HIERARCHY')&&frameText.includes('Frame Time: 0.016667'))
  const skeleton=[],stack=[]
  let cursor=0
  for(const line of header.split(/\r?\n/)){
    const [kind,...arg]=line.trim().split(/\s+/)
    if(kind==='ROOT'||kind==='JOINT'||kind==='End'){
      const joint={name:kind==='End'?stack.at(-1).name+'End':arg[0],parent:stack.at(-1)}
      stack.push(joint)
      skeleton.push(joint)
    }else if(kind==='}')stack.pop()
    else if(kind==='OFFSET')stack.at(-1).offset=arg.map(q=>.01*Number(q))
    else if(kind==='CHANNELS'){
      assert.equal(arg.slice(-3).join(','),'Yrotation,Xrotation,Zrotation')
      cursor+=Number(arg[0])
      stack.at(-1).index=cursor-3
    }
  }
  const m=new T.Matrix4(),euler=new T.Euler(),d=PI/180
  const rows=frameText.trim().split(/\r?\n/).slice(2+first,2+last)
  for(const p of skeleton)p.world=new T.Matrix4()
  const frames=rows.map(line=>{
    const a=line.trim().split(/\s+/).map(Number)
    assert.equal(a.length,cursor)
    const frame={}
    for(const p of skeleton){
      const i=p.index
      if(i==null)m.identity()
      else m.makeRotationFromEuler(euler.set(d*a[i+1],d*a[i],d*a[i+2],'YXZ'))
      if(p.parent){
        m.setPosition(...p.offset)
        p.world.multiplyMatrices(p.parent.world,m)
      }else p.world.copy(m.setPosition(.01*a[0],.01*a[1],.01*a[2]))
      const v=p.world.elements
      frame[p.name]=[v[12],v[13],v[14]]
    }
    return frame
  })
  return frames
}
const dot=(a,b)=>a[0]*b[0]+a[2]*b[2]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
const mix=(a,b,u)=>a+(b-a)*u
function extract(frames,jog){
  const axes=[],hits=[]
  for(let i=31;i<frames.length-31;i++){
    const d=delta(frames[i+30].Hips,frames[i-30].Hips)
    const speed=hypot(d[0],d[2])
    const z=[d[0]/speed,0,d[2]/speed],x=[z[2],0,-z[0]]
    const q=frames[i],ankle=q.RightAnkle
    const rolling=dot(z,delta(frames[i+2].RightAnkle,frames[i-2].RightAnkle))*15
    const contact=rolling-(jog?.28:.32)*speed
    axes[i]={x,z,speed,contact}
    if(i<=32||contact>0||speed<.515||axes[i-1].contact<=0)continue
    if(dot(z,delta(ankle,q.Hips))<.115||ankle[1]>.202)continue
    const prior=axes[i-1].contact
    hits.push(i-1+prior/(prior-contact))
  }
  const accepted=[]
  for(let j=1;j<hits.length;j++){
    const lo=hits[j-1],hi=hits[j],mid=Math.round((lo+hi)/2)
    if(hi-lo<(jog?27:34)||hi-lo>126)continue
    const {x,z,speed}=axes[mid]
    const deltaYaw=dot(axes[Math.floor(lo)].z,axes[Math.floor(hi)].z)
    if(deltaYaw<.904||speed>(jog?5.2:2.8))continue
    const stride=dot(z,delta(frames[floor(hi)].Hips,frames[floor(lo)].Hips))
    if(stride<(jog?1.01:.785)||stride>(jog?3.7:2.24))continue
    const channels=[]
    function frame(i,sideSign){
      const q=frames[i]
      const root=q.Hips
      const column=delta(q.Neck,root)
      const shoulder=delta(q.LeftShoulder,q.RightShoulder)
      const hip=delta(q.LeftHip,q.RightHip)
      const neck=delta(q.HeadEnd,q.Neck)
      const limb=sideSign>0?'Right':'Left'
      const femur=delta(q[limb+'Knee'],q[limb+'Hip'])
      const shin=delta(q[limb+'Ankle'],q[limb+'Knee'])
      const upper=delta(q[limb+'Elbow'],q[limb+'Shoulder'])
      const fore=delta(q[limb+'Wrist'],q[limb+'Elbow'])
      const palm=delta(q[limb+'WristEnd'],q[limb+'Wrist'])
      const ankle=delta(q[limb+'Ankle'],root)
      const foot=delta(q[limb+'Toe'],q[limb+'Ankle'])
      const phase=(i-lo)/(hi-lo)
      const sway=dot(x,root)-mix(dot(x,frames[floor(lo)].Hips),dot(x,frames[floor(hi)].Hips),phase)
      const side=d=>-sideSign*asin(dot(x,d)/hypot(...d))
      const angle=d=>atan2(-dot(z,d),-d[1])
      return [
        sideSign*sway,root[1],sideSign*atan2(-dot(z,hip),dot(x,hip)),sideSign*atan2(hip[1],dot(x,hip)),
        sideSign*atan2(-dot(z,shoulder),dot(x,shoulder)),sideSign*atan2(shoulder[1],dot(x,shoulder)),
        atan2(dot(z,column),column[1]),atan2(dot(z,neck),neck[1]),
        angle(upper),side(upper),angle(fore),side(fore),angle(palm),
        dot(z,ankle)/stride,q[limb+'Ankle'][1],atan2(-foot[1],dot(z,foot))-.471,
        angle(shin)-angle(femur),sideSign*atan2(dot(x,foot),dot(z,foot)),sideSign*(dot(x,ankle)+sway)
      ]
    }
    for(let k=0;k<32;k++){
      // The ankle reaches its forward limit about 6% of a cycle
      // before the heel stops. This places that roll at phase zero
      // in the city solver. Reflect the other step about the midline.
      function sample(step,side){
        const fi=mix(lo,hi,step/32),i=floor(fi)
        const a=frame(i,side),b=frame(i+1,side)
        return a.map((v,c)=>mix(v,b[c],fi-i))
      }
      const right=sample((k+30)%32,1),left=sample((k+14)%32,-1)
      channels.push(right.map((v,c)=>(v+left[c])*.5))
    }
    for(const ch of [0,1,6,7]){
      const offset=mean(channels.map(row=>row[ch]))
      for(const row of channels)row[ch]-=offset
    }
    accepted.push({lo,hi,speed,stride,channels})
  }
  assert(accepted.length>=4,'Not enough straight strides')
  const average=accepted[0].channels.map((row,k)=>row.map((_,n)=>{
    const a=accepted.map(s=>s.channels[k][n]).sort((x,y)=>x-y),trim=floor(.16*a.length)
    return mean(a.slice(trim,a.length-trim))
  }))
  return {accepted,average}
}
function report(name,{accepted,average}){
  const names='sway lift hipYaw hipRoll shoulderYaw shoulderRoll pitch head upper side fore fSide palm reach ankle toe knee yaw footX'.split(' ')
  console.log(name,'cycles',accepted.length,'speed',mean(accepted.map(s=>s.speed)).toFixed(3),
    'length',mean(accepted.map(s=>s.stride)).toFixed(3),'frames',mean(accepted.map(s=>s.hi-s.lo)).toFixed(2))
  names.forEach((label,i)=>console.log(label.padEnd(14),average.filter((_,k)=>k%2===0).map(a=>String(Math.round(a[i]*1000)).padStart(6)).join('')))
}
function coefficients({average}){
  // Four harmonics keep the gait periodic without a contact seam. Store
  // linear channels in 0.1 mm and angular channels in 0.1 milliradians.
  return average[0].slice(0,17).map((_,j)=>Array.from({length:9},(_,k)=>{
    const a=mean(average.map((v,i)=>{
      const t=2*PI*i/average.length
      return v[j]*(k===0?1:k%2===1?2*cos(t*(k+1)/2):2*sin(t*k/2))
    }))
    const n=Math.round(a*10000)
    return n===0?0:n // serialized tables have a single zero
  }))
}
const names=io.argv.filter(n=>Object.hasOwn(files,n))
for(const name of names.length?names:Object.keys(sources)){
  const stats=extract(load(name),name==='Jog')
  if(io.has('inspect'))report(name,stats)
  const row=coefficients(stats)
  if(io.verify){
    const id=Object.keys(files).indexOf(name)
    assert.deepEqual(row,io.table('strideLibrary')[id],name+' differs from strideLibrary row '+id)
    console.log(name,'matches',row.length,'channels')
  }else if(!io.has('inspect'))console.log(name,JSON.stringify(row))
}
}
