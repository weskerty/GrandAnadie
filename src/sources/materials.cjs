'use strict'
// The 13 Poly Haven materials, including both skies. Use the downloaded
// CC0 asset files. No previews, screenshots or gallery pages are inputs.
// --online is opt-in. It uses the official API only for named inputs,
// makes one request at a time, and does not persist any remote bytes.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const {dep,root,command,digest}=require('./artwork.cjs')
const receipts=[
 ["kloofendal_48d_partly_cloudy_puresky","hdri","kloofendal_48d_partly_cloudy_puresky_2k.hdr",5451493,"5244534e9cf5b606f2ff513aa00ddb161b0a4826ffd88a0d3bd03ac29247d198"],
 ["overcast_soil_puresky","hdri","overcast_soil_puresky_1k.hdr",1195816,"2dbbbbb1323a8e8989db2e8306bd13099b215539e5adba41b85738a250a7904e"],
 ["brick_wall_006","Diffuse","brick_wall_006_diff_1k.jpg",1107155,"4af90c68ddaee080daaa41f3c3d974d47d7549fdf33014d756dd0d6d75622819"],
 ["brick_wall_006","nor_gl","brick_wall_006_nor_gl_1k.jpg",1052217,"de73dbb74d1f686ea79f0d6d150af2aa73b95937cc019b9f37a2db60c4b8e074"],
 ["brick_wall_006","AO","brick_wall_006_ao_1k.jpg",705633,"3dbf091dd098cd296651ef2a27c70c5e934e7d7fdc216f8e3646cb867d1ee5b8"],
 ["red_brick","Diffuse","red_brick_diff_1k.jpg",766044,"6dea3a2b5a3185ff48d299d182c405a9f787129d79677792db6de4afd81c47f6"],
 ["red_brick","nor_gl","red_brick_nor_gl_1k.jpg",1052038,"99bd2c60dfdb02b011cc3551bd9ab51d9b0be2807e3ba8f7a53c8a4c945b2f87"],
 ["red_brick","AO","red_brick_ao_1k.jpg",749544,"cce94207a108753618c7b44fd8298eef0390764235529c8fbff3d92f2075d48b"],
 ["sandstone_blocks_08","Diffuse","sandstone_blocks_08_diff_1k.jpg",242776,"0cac65461ba33003b8a27b03c2b87f3393a824a9a98036c4c8de6182a1449369"],
 ["sandstone_blocks_08","nor_gl","sandstone_blocks_08_nor_gl_1k.jpg",167040,"1203d5300dfc717db67220531fcdad75214d48b98d21114a155b3f01d54ab012"],
 ["sandstone_blocks_08","AO","sandstone_blocks_08_ao_1k.jpg",118123,"7d6ab7fd45598cca3742687c7acf886f3e496794d9eb53b6a46660ccaefed6d0"],
 ["concrete_floor_02","Diffuse","concrete_floor_02_diff_1k.jpg",776097,"6db84a6d87dc50508b9d134d6fbd2b7e876b8081a5f43a118a249ca18de73af5"],
 ["concrete_floor_02","nor_gl","concrete_floor_02_nor_gl_1k.jpg",192757,"fcda391b57a816d646ae15544688be53790478da5cd48dbe514b3c6901415e61"],
 ["concrete_floor_02","AO","concrete_floor_02_ao_1k.jpg",376977,"93bcfcebe7adcca531d0dfdc69f08e6b26b3005f15ce7879d099289233b0ace6"],
 ["asphalt_04","Diffuse","asphalt_04_diff_1k.jpg",880083,"837a78bb1e94864c221f847c85480484e953a9ee958772481dd2c501e18def2e"],
 ["asphalt_04","nor_gl","asphalt_04_nor_gl_1k.jpg",986045,"18b91c2a6d83a8fbaa8d7fe84e80a66bd6451e4ec2774a09bf4429498c8f3912"],
 ["grass_ground","Diffuse","grass_ground_diff_1k.jpg",876584,"a79cc5ed65af0f80261b39a383b64a8c5272c5144d724deb43dbc29f0e4cd19b"],
 ["grass_ground","nor_gl","grass_ground_nor_gl_1k.jpg",1310516,"7000e2ccd479bb7b66dcdf4faef7b47554324566886314ca620cbf03e274e826"],
 ["old_wooden_floor_02","Diffuse","old_wooden_floor_02_diff_1k.jpg",845402,"c8ee5ae89179dd787a3c2ccdf1be1cb6bb3f33414bddf68f28d3b75654d58bb5"],
 ["old_wooden_floor_02","nor_gl","old_wooden_floor_02_nor_gl_1k.jpg",526712,"40f1684cd664cae017b312278440703b01a1dcbe3b6f3de84fc882b9588c7e75"],
 ["bark_willow_02","Diffuse","bark_willow_02_diff_1k.jpg",998966,"95e1380566834aab220bd8ea9a5287f3bfff46910c18017fcb46ebbbe832024f"],
 ["bark_willow_02","nor_gl","bark_willow_02_nor_gl_1k.jpg",1358916,"7d6f905fe7225d96741d191f6ee61c0681603570d28f14e7678df6a3019bc48d"],
 ["bark_platanus","Diffuse","bark_platanus_diff_1k.jpg",906704,"4e302eeb6a66d50880484a08bd2c6e43974eb1636397d94d9c8bc54d508c2c1b"],
 ["bark_platanus","nor_gl","bark_platanus_nor_gl_1k.jpg",1290168,"af36a887dc9cac3ea70902bc6e26b1d3f2608f39f96880f6e7766d93fefe43f5"],
 ["cobblestone_square","Diffuse","cobblestone_square_diff_1k.jpg",646791,"cd86b70654034629c7f93bd50f49d2e822af16181f378a6ddea788c3cc829999"],
 ["cobblestone_square","nor_gl","cobblestone_square_nor_gl_1k.jpg",548630,"9e5ea468118f30b96d9e7aa3c494e81efabe91a17723ead9db1a7cc9e72323e6"],
 ["cobblestone_square","Displacement","cobblestone_square_disp_1k.jpg",169750,"c4453cbc2182e76a3f81aa197515af1287a50cd07c0988afdb066a0db4efb5c4"],
 ["gravel_concrete","Diffuse","gravel_concrete_diff_1k.jpg",1058972,"3d4a5160e8f5b6c88d039a2fbd5c529a16c54b7c878bc9bef91133124040230e"],
 ["cobblestone_square","arm","cobblestone_square_arm_1k.jpg",286143,"e806fa2c3c7ed6776a2c4caf6df1aa69d0889b9b347df5e79cfbea99b540a865"]
].map(([id,channel,filename,bytes,sha256])=>({id,channel,filename,bytes,sha256,source:'https://polyhaven.com/a/'+id}))
assert(receipts.every(r=>/^[a-f0-9]{64}$/.test(r.sha256)&&r.bytes>0))
const records=new Map()
const headers={'User-Agent':'ManhattanWalk/1.1 (offline material verification for a desktop game)'}
async function get(url){
 const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(60000)})
 if(!response.ok)throw Error('Poly Haven returned '+response.status+' for '+url)
 return response
}
async function material(source,{id,channel,filename,bytes,sha256}){
 let b
 if(source===true){
   if(!records.size)console.log('Material downloads powered by Poly Haven. See https://polyhaven.com/license')
   if(!records.has(id))records.set(id,await (await get('https://api.polyhaven.com/files/'+id)).json())
   const hdr=channel==='hdri',size=filename.endsWith('_2k.hdr')?'2k':'1k'
   const entry=records.get(id)?.[channel]?.[size]?.[hdr?'hdr':'jpg']
   assert(entry&&entry.size===bytes&&entry.url.startsWith('https://dl.polyhaven.org/file/ph-assets/')&&entry.url.endsWith('/'+filename),'Review upstream revision for '+filename)
   b=Buffer.from(await (await get(entry.url)).arrayBuffer())
 }else{
   const file=path.join(source,filename)
   assert(fs.lstatSync(file).isFile(),'Need a regular input file for '+filename)
   b=fs.readFileSync(file)
 }
 assert.equal(b.length,bytes,'Check size of '+filename)
 assert.equal(digest(b),sha256,'Check revision of '+filename)
 return b
}
const collection=[]
function add(name,files,requirements,rows,make){
 const inputs=rows.map(([id,c])=>{
   const record=receipts.find(q=>q.id===id&&q.channel===c)
   assert(record,'Unrecognized input '+id+' '+c)
   return record
 })
 collection.push({name,files,requirements,inputs,online:inputs.length>0,async build(input){
   const materials=[]
   for(const r of inputs)materials.push(await material(input,r))
   return make(...materials)
 }})
}

// Compact upper-hemisphere encodings from skylight and cloudlight.
function decode(buf){
 const header=buf.subarray(0,500).toString('latin1')
 const dims=/-Y (\d+) \+X (\d+)\n/.exec(header)
 if(!dims||!header.includes('FORMAT=32-bit_rle_rgbe'))throw Error('Unknown radiance header')
 const H=+dims[1],W=+dims[2],energy=new Float32Array(W*H*3)
 let i=dims.index+dims[0].length,lumMax=-1,sunX=0,sunY=0
 for(let y=0;y<H;y++){
  if(buf[i++]!==2||buf[i++]!==2||buf[i++]*256+buf[i++]!==W)throw Error('Bad row '+y)
  const row=new Uint8Array(4*W)
  for(let ch=0;ch<4;ch++)for(let p=0;p<W;){
    let n=buf[i++],run=n>128
    if(run)n-=128
    if(!n||p+n>W)throw Error('Corrupt RLE')
    if(run)row.fill(buf[i++],ch*W+p,ch*W+p+n)
    else{row.set(buf.subarray(i,i+n),ch*W+p);i+=n}
    p+=n
  }
  for(let x=0;x<W;x++){
   const scale=2**(row[x+W*3]-136)
   let idx=3*(x+y*W)
   const r=energy[idx]=scale*row[x],g=energy[idx+1]=scale*row[x+W],b=energy[idx+2]=scale*row[x+W*2],l=.21*r+.72*g+.07*b
   if(l>lumMax){lumMax=l;sunX=x;sunY=y}
  }
 }
 return {H,W,energy,lumMax,sunX,sunY}
}
function daylight(source){
 const {W,H,energy,sunX,sunY}=decode(source)
 assert(W===2048&&H===1024)
 // Store log-radiance planes with horizontal differencing. The intense
 // solar disc is reconstructed by the shader, independent of resolution.
 const n=W*H/2,channels=Buffer.alloc(n*3),head=Buffer.alloc(12)
 head.write('PH01');head.writeUInt16LE(W,4);head.writeUInt16LE(H/2,6)
 head.writeUInt16LE(sunX,8);head.writeUInt16LE(sunY,10)
 for(let c=0;c<3;c++)for(let y=0;y<H/2;y++){
   let prev=0
   for(let x=0;x<W;x++){
    const i=y*W+x,j=i*3+c
    const code=Math.min(255,Math.round(42.5*Math.log2(1+4*energy[j])))
    channels[c*n+i]=code-prev;prev=code
   }
 }
 const bytes=Buffer.concat([head,zlib.deflateSync(channels,{level:9})])
 return bytes
}
function encode({W,H,energy}){
 if(W!==1024||H!==512)throw Error('Unexpected overcast sky dimensions')
 const height=H/2,head=Buffer.alloc(8),map=Buffer.alloc(W*height)
 head.write('CLD1')
 head.writeUInt16LE(W,4)
 head.writeUInt16LE(height,6)
 for(let y=0;y<height;y++){
   // Compress the range between the bright breaks in the clouds and
   // the dark underside. Keep the elevation gradient of the photograph.
   let last=0
   for(let j=y*W;j<(y+1)*W;j++){
     const p=j*3
     const value=.2126*energy[p]+.7152*energy[p+1]+.0722*energy[p+2]
     if(!(value>=0))throw Error('Invalid overcast radiance')
     const code=Math.max(0,Math.min(255,Math.round(105+72*Math.log2(.127+value))))
     map[j]=code-last
     last=code
   }
 }
 const body=zlib.deflateSync(map,{level:9})
 if(!map.equals(zlib.inflateSync(body)))throw Error('Overcast encoding mismatch')
 return Buffer.concat([head,body])
}
add('day',['daylight.bin'],'Node 24',[['kloofendal_48d_partly_cloudy_puresky','hdri']],
 source=>({'daylight.bin':daylight(source)}))
add('rain',['cloudlight.bin'],'Node 24',[['overcast_soil_puresky','hdri']],
 source=>({'cloudlight.bin':encode(decode(source))}))

// Keep this separate. It can be checked without acquiring either HDR.
add('reflection',['irradiance.bin'],'Local daylight.bin, Playwright, Chrome and WebGL2 with float targets',[],async()=>{
 const {chromium}=dep('playwright')
 const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--enable-gpu']})
 try{
  const context=await browser.newContext({offline:true}),p=await context.newPage()
  p.on('console',e=>{if(e.type()==='error')console.error(e.text())})
  await p.addScriptTag({path:path.join(root,'three.js')})
  await p.addScriptTag({path:path.join(root,'city/daylight.js')})
  const encoded=fs.readFileSync(path.join(root,'data/daylight.bin')).toString('base64')
  const result=await p.evaluate(async encoded=>{
    const T=THREE,r=new T.WebGLRenderer(),gl=r.getContext()
    if(!r.extensions.has('EXT_color_buffer_float'))throw Error('No fp16 render target support')
    const k={T,scene:new T.Scene()}
    const sky={material:new T.ShaderMaterial({uniforms:{sun:{value:new T.Vector3(-.395,1.18,.84).normalize()}}})}
    const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
    const signature=await CityDaylight(k,sky,data.buffer,true,true)
    const gen=new T.PMREMGenerator(r),target=gen.fromEquirectangular(k.scene.environment)
    const w=target.width,h=target.height
    if(w!==336||h!==256)throw Error('New Three PMREM shape '+w+' x '+h)
    const floats=new Float32Array(w*h*4)
    r.setRenderTarget(target)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,floats)
    if(gl.getError()||floats.some(v=>!Number.isFinite(v)||v>1.1||v<0))throw Error('Invalid PMREM')
    const u16=Uint16Array.from(floats,T.DataUtils.toHalfFloat)
    let nonzero=0,maxError=0,bytes=''
    for(let i=0;i<u16.length;i++){
      if(i%4!==3&&u16[i])nonzero++
      maxError=Math.max(maxError,Math.abs(floats[i]-T.DataUtils.fromHalfFloat(u16[i])))
      bytes+=String.fromCharCode(u16[i]&255,u16[i]>>>8)
    }
    if(maxError!==0||nonzero<w*h)throw Error('Incomplete PMREM or precision loss')
    r.setRenderTarget(null)
    target.dispose();gen.dispose();r.dispose()
    return {w,h,revision:+T.REVISION,signature,nonzero,maxError,pixels:btoa(bytes)}
  },encoded)
  const {pixels,...info}=result
  const header=Buffer.alloc(16)
  header.write('CIV1')
  header.writeUInt16LE(info.w,4);header.writeUInt16LE(info.h,6)
  header.writeUInt32LE(info.revision,8);header.writeUInt32LE(info.signature,12)
  const body=zlib.deflateSync(Buffer.from(pixels,'base64'),{level:9})
  return {'irradiance.bin':Buffer.concat([header,body])}
 }finally{await browser.close()}
})

// Derive compact masonry fields in linear shader channel order.
const scans=[
 ['brick_wall_006','wall-clinker.webp',1024,90],
 ['red_brick','wall-common.webp',640,91],
 ['sandstone_blocks_08','wall-ashlar.webp',768,91],
 ['concrete_floor_02','wall-mineral.webp',1024,89]
]
const clip=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clip(t)**2*(3-2*clip(t))
scans.forEach(([id,name,N,quality],variant)=>{
 add(name.slice(5,-5),[name],'sharp 0.35.6',['Diffuse','nor_gl','AO'].map(c=>[id,c]),async(...layers)=>{
 const sharp=dep('sharp')
 const read=async(i,gray=false)=>{
    let img=sharp(layers[i]).resize(N,N)
    if(gray)img=img.greyscale()
    return img.removeAlpha().raw().toBuffer()
 }
 const [albedo,normal,ao]=await Promise.all([read(0),read(1),read(2,true)])
 const pixels=N*N,buf=Buffer.allocUnsafe(4*pixels)
 let meanL=0,meanX=0,meanY=0,meanA=0
 const luma=Buffer.allocUnsafe(pixels)
 for(let i=0;i<pixels;i++){
   const j=3*i
   luma[i]=Math.round(albedo[j]*.299+albedo[j+1]*.587+albedo[j+2]*.114)
   meanL+=luma[i];meanX+=normal[j];meanY+=normal[j+1];meanA+=ao[i]
 }
 meanL/=pixels;meanX/=pixels;meanY/=pixels;meanA/=pixels
 // Suppress camera gradients across an entire repeat, but retain local
 // firing variation and porosity. This reduces visible repetition.
 const radius=Math.round(N*.034)
 const blurred=await sharp(luma,{raw:{width:N,height:N,channels:1}}).blur(radius).greyscale().raw().toBuffer()
 let joints=0
 for(let i=0;i<pixels;i++){
   const k=i*4,j=i*3,sat=albedo[j]-albedo[j+1]
   const chalk=variant===0?smooth((53-sat)/29)*smooth((luma[i]-117)/49):
               variant===1?smooth((35-sat)/29):0
   const relief=(ao[i]-meanA)/[155,155,31,26][variant]
   const blur=variant===3?.92:.59
   const detail=(luma[i]-blur*blurred[i]-(1-blur)*meanL)/[62,33,19,34][variant]
   const y=Math.min(.794,Math.max(.176,.5+.248*detail+.182*relief))
   // Encode centred tangent normals as chroma axes. WebP's 4:2:0
   // subsampling preserves the high-resolution luminance and joint masks.
   const amount=[.00343,.00462,.0081,.015][variant]
   const dx=clip(.5+(normal[j]-meanX)*amount)-.5
   const dy=clip(.5+(normal[j+1]-meanY)*amount)-.5
   buf[k]=Math.round(255*clip(y+dx))
   buf[k+1]=Math.round(255*clip(y-.50937*dx-.19420*dy))
   buf[k+2]=Math.round(255*clip(y+dy))
   // Nonzero alpha prevents browsers from discarding RGB in mortar.
   // The fourth texture stores slowly varying mineral stain separately.
   buf[k+3]=variant===3?32+12*Math.round(16*clip(.5+(blurred[i]-meanL)/83)):255-34*Math.round(chalk*6)
   joints+=chalk
 }
 const data=await sharp(buf,{raw:{width:N,height:N,channels:4}}).webp({quality,alphaQuality:100,effort:5,smartSubsample:true}).toBuffer()
 const meta=await sharp(data).metadata()
 if(meta.width!==N||meta.height!==N)throw Error('Invalid output')
 return {[name]:data}
 })
})

// Preserve FFmpeg's JPEG-to-libwebp conversion and channel-specific quality.
function convert(input,edge,quality){
 const tool=require('node:child_process').spawnSync('ffmpeg',[
   '-v','error','-threads','1','-i','pipe:0','-vf','scale='+edge+':'+edge,
   '-c:v','libwebp','-compression_level','6','-quality',String(quality),
   '-frames:v','1','-f','webp','pipe:1'
 ],{input,windowsHide:true,maxBuffer:5e6,timeout:60000})
 if(tool.error)throw tool.error
 assert.equal(tool.status,0,tool.stderr.toString())
 return tool.stdout
}
for(const [id,group,name,edge,q,n] of [
 ['asphalt_04','asphalt','city-pave-asphalt',512,89,94],
 ['grass_ground','grass','city-pave-grass',512,89,94],
 ['old_wooden_floor_02','parquet','parquet',1024,87,92]
]){
 const d=name+'-diff.webp',normal=name+'-nor_gl.webp'
 add(group,[d,normal],'FFmpeg with libwebp',[[id,'Diffuse'],[id,'nor_gl']],(rgb,vectors)=>
   ({[d]:convert(rgb,1024,q),[normal]:convert(vectors,edge,n)}))
}

// Each quadrant gets a 16 pixel wrap of the opposite margin. Keep colour
// and normal tiles separate when resampling or neighbouring trees bleed.
const trees=['bark_willow_02','bark_platanus']
add('bark',['city-bark.webp'],'sharp 0.35.6',trees.flatMap(id=>[[id,'Diffuse'],[id,'nor_gl']]),async(...images)=>{
 const sharp=dep('sharp')
 const tiles=[]
 for(const b of images)tiles.push(await sharp(b).resize(480,480,{kernel:'lanczos3'}).ensureAlpha().raw().toBuffer())
 const dst=Buffer.alloc(1024*1024*3)
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
    const src=tiles[2*(x>>9)+(y>>9)]
    const i=4*(480*(((y%512)+464)%480)+((x%512)+464)%480)
    const j=3*(1024*y+x)
    for(let c=0;c<3;c++)dst[j+c]=src[i+c]
 }
 const out=await sharp(dst,{raw:{width:1024,height:1024,channels:3}}).webp({quality:73,effort:4,smartSubsample:true}).toBuffer()
 return {'city-bark.webp':out}
})

// Greene Street uses the packed scan's AO and roughness. The blue
// channel is displaced height. Never substitute raw ARM for this sheet.
const stones='cobblestone_square'
const block=['pave','normal','slab','aoh'].map(key=>'greene-street-'+key+'.jpg')
add('greene',block,'@napi-rs/canvas 0.1.100',[
 [stones,'Diffuse'],[stones,'nor_gl'],['gravel_concrete','Diffuse'],
 [stones,'arm'],[stones,'Displacement']
],async(...layers)=>{
 const {createCanvas,loadImage}=dep('@napi-rs/canvas')
 const scene=createCanvas(1024,1024),c=scene.getContext('2d')
 const paint=async b=>c.drawImage(await loadImage(b),0,0)
 const result={}
 for(const [i,q] of [88,93,87].entries()){
   await paint(layers[i])
   result[block[i]]=await scene.encode('jpeg',q)
 }
 await paint(layers[3])
 const target=c.getImageData(0,0,1024,1024)
 await paint(layers[4])
 const height=c.getImageData(0,0,1024,1024).data
 for(let i=0;i<height.length;i+=4)target.data[i+2]=height[i]
 c.putImageData(target,0,0)
 result[block[3]]=await scene.encode('jpeg',85)
 return result
})
assert.equal(new Set(collection.flatMap(q=>q.inputs)).size,receipts.length)
if(require.main===module)command(process.argv.slice(2),collection).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={collection}
