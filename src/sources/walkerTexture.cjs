'use strict'
// The registered RGB sheet is a single 4 by 4 grid. See docs/people.md.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const io=require('./peopleInputs.cjs')
const atlas=path.resolve(__dirname,'../data/street-faces.webp')
async function bake(){
  if(io.list&&io.argv.length===1){
    console.log(JSON.stringify({file:'street-faces.webp',input:'1254 x 1254 RGB grid, 4 by 4, opaque',guide:'docs/people.md'}))
    return
  }
  if(io.argv.length>1||io.argv[0]?.startsWith('--')&&!io.verify)
    throw Error('Choose --list, --verify or a single image file')
  const sharp=io.dep('sharp')
  if(io.argv[0]&&!io.verify){
    const source=sharp(io.argv[0])
    const {width,height,channels}=await source.metadata()
    if(width!==1254||height!==1254||channels!==3)throw Error('Expected 1254 by 1254 opaque RGB pixels')
    const bytes=await source.webp({quality:89,effort:6,smartSubsample:true}).toBuffer()
    fs.writeFileSync(atlas,bytes,{flag:'wx'})
    console.log(bytes.length,'bytes')
  }
  const {data,info}=await sharp(atlas).raw().toBuffer({resolveWithObject:true})
  assert(info.width===1254&&info.height===1254&&info.channels===3,'Unexpected sheet geometry')
  const markers=io.table('faceRegister')
  if(markers.length!==16)throw Error('Incomplete face registration')
  // Measure the diffuse skin colour on the forehead and both cheeks
  // outside the eyes, nose, eyebrows, hairline and lips.
  const swatches=[]
  for(const [l,r,y,Y] of markers){
    const cx=(l+r)*.5,cy=(y+Y)*.5
    const samples=[[],[],[]]
    for(const [sx,sy,w,h] of [[0,-64,25,15],[61,32,14,9],[-61,32,14,9]]){
      for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++){
        if(Math.round(cx+sx+i)<0||Math.round(cx+sx+i)>=info.width||Math.round(cy+sy+j)<0||Math.round(cy+sy+j)>=info.height)throw Error('Check face marker positions')
        const k=3*(Math.round(cx+sx+i)+Math.round(cy+sy+j)*info.width)
        for(let c=0;c<3;c++)samples[c].push(data[k+c])
      }
    }
    swatches.push(samples.map(q=>q.sort((a,b)=>a-b)[q.length>>1]))
  }
  if(io.verify){
    assert.deepEqual(swatches,io.table('faceSwatches'),'Sheet colours differ from faceSwatches')
    console.log('All',swatches.length,'faces match the registered colours.')
  }else console.log(JSON.stringify(swatches))
}
bake().catch(e=>{console.error(e.message);process.exitCode=1})
