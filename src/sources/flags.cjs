'use strict'
// Build the source-edition flag walk from a local MIT icon release.
// Does not use the full game's existing atlas, access the network or
// execute any code from the package. Writes only a new output.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const zlib=require('node:zlib'),crypto=require('node:crypto')
const integrity='sha512-xI+DWCqwN7gDPcy9at1KzCOge0u3hIXKLEGmS81HYX62Vt5UCnIcp79OEWR+Y82ph8qdxags+llZfJPoEOuwRg=='
const url='https://registry.npmjs.org/flag-icons/-/flag-icons-7.9.0.tgz'
// 193 members in approximate English roll order followed by the two
// observer states. The final, taller mast has its own neutral textile.
const codes=`af al dz ad ao ag ar am au at az bs bh bd bb by be bz bj bt bo ba bw br bn
bg bf bi cv kh cm ca cf td cl cn co km cg cr ci hr cu cy cz kp cd dk dj dm
do ec eg sv gq er ee sz et fj fi fr ga gm ge de gh gr gd gt gn gw gy ht hn
hu is in id ir iq ie il it jm jp jo kz ke ki kw kg la lv lb ls lr ly li lt
lu mg mw my mv ml mt mh mr mu mx fm mc mn me ma mz mm na nr np nl nz ni ne
ng mk no om pk pw pa pg py pe ph pl pt qa kr md ro ru rw kn lc vc ws sm st
sa sn rs sc sl sg sk si sb so za ss es lk sd sr se ch sy tj th tl tg to tt
tn tr tm tv ug ua ae gb tz us uy uz vu ve vn ye zm zw va ps`.trim().split(/\s+/)
assert(codes.length===195&&new Set(codes).size===195&&codes.every(c=>/^[a-z]{2}$/.test(c)&&c!=='un'))
function vectors(tgz){
 assert.equal('sha512-'+crypto.createHash('sha512').update(tgz).digest('base64'),integrity,'Expected flag-icons v7.9.0')
 const raw=zlib.gunzipSync(tgz,{maxOutputLength:8000000}),table=new Map()
 for(let i=0;i+512<=raw.length;){
   const name=raw.toString('ascii',i,i+100).split('\0')[0]
   if(!name)break
   const n=parseInt(raw.toString('ascii',i+124,i+136),8)
   assert(Number.isSafeInteger(n)&&n>=0&&n<=raw.length-i-512)
   const code=name.match(/^package\/flags\/4x3\/([a-z]{2})\.svg$/)?.[1]
   if(code&&codes.includes(code)){
     assert(!table.has(code)&&raw[i+156]===48)
     table.set(code,raw.subarray(i+512,i+512+n))
   }
   i+=512+Math.ceil(n/512)*512
 }
 return codes.map(c=>{assert(table.has(c),'Missing '+c);return table.get(c)})
}
const M=14,W=106,H=74
async function paint(tgz){
 const sharp=require(require.resolve('sharp',{paths:[__dirname,path.resolve(path.dirname(process.execPath),'..')]}))
 const shapes=vectors(tgz)
 shapes.push(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><path fill="#16385d" d="M0 0h96v64H0z"/><path fill="#eca740" d="M0 0h12v64H0z"/><path fill="#e5dfc9" d="M15 0h3v64h-3z"/></svg>'))
 const out=Buffer.alloc(W*M*H*M*4)
 for(const [i,shape] of shapes.entries()){
   const b=await sharp(shape,{density:144}).resize(96,64,{fit:'fill'})
     .extend({top:5,bottom:5,left:5,right:5,extendWith:'copy'})
     .ensureAlpha().raw().toBuffer()
   assert.equal(b.length,W*H*4)
   const x=i%M*W,y=Math.floor(i/M)*H
   for(let j=0;j<H;j++)b.copy(out,((y+j)*W*M+x)*4,j*W*4,(j+1)*W*4)
 }
 return sharp(out,{raw:{width:W*M,height:H*M,channels:4}}).webp({lossless:true,effort:4}).toBuffer()
}
async function main(args){
 if(args.length===1&&args[0]==='--list'){
   console.log(url+'\n'+integrity+'\n'+codes.join(' ')+'\nSlot 196 is a navy and gold pennant.')
   return
 }
 assert.equal(args.length,2,'node sources/flags.cjs FLAG_ICONS_TGZ NEW_WEBP')
 assert(/\.webp$/i.test(args[1])&&!fs.existsSync(args[1]),'Use a new WebP filename')
 const data=await paint(fs.readFileSync(args[0]))
 fs.writeFileSync(args[1],data,{flag:'wx'})
 console.log(data.length,'bytes',crypto.createHash('sha256').update(data).digest('hex'))
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={codes,url,vectors,paint}
