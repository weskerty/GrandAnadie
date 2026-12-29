// Keep the first map open responsive. The worker parses the 5 MB atlas
// once, normalises every street address, then transfers compact columns.
// No long-lived worker, no cloned 73,000-row graph and no search round trip.
;(()=>{
'use strict'
const fmt=q=>q.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\b/g,m=>String(1+'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ').indexOf(m))).replace(/\b(?:east|e)[ .]+/g,'e ').replace(/\b(?:west|w)[ .]+/g,'w ').replace(/\bavenue\b/g,'ave').replace(/\bstreet\b/g,'st').replace(/(\d)(st|th|nd|rd)\b/g,'$1').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()
const stride=6
function pack(d){
 const queries=[],titles=[],index=new Int32Array((d.places.length+1)*stride)
 let n=0,raw=0,normal=0
 for(const p of d.places){
   const title=p[0],query=fmt(title)
   index[n++]=p[1];index[n++]=p[2];index[n++]=p[3];index[n++]=p[5]||0
   index[n++]=raw;index[n++]=normal
   titles.push(title);queries.push(query)
   raw+=title.length+1;normal+=query.length+1
 }
 index[n+4]=raw;index[n+5]=normal
 const street=new Float64Array(d.street)
 const shapes=new Float64Array(d.shapes.reduce((total,a)=>total+1+a[1].length,0))
 n=0
 for(const [water,p] of d.shapes){
   shapes[n++]=water?-p.length:p.length
   shapes.set(p,n);n+=p.length
 }
 return {index,street,shapes,titles:titles.join('\n'),queries:queries.join('\n')}
}
function addresses({index,titles,queries},text,limit=35){
 const matches=[]
 if(!text||text.includes('\n'))return matches
 // Preserve the source order, exact prefix matches before substrings.
 const rows=index.length/stride-1
 for(let pass=0;pass<2&&matches.length<limit;pass++){
   const needle=pass?text:'\n'+text
   let from=0
   function find(row){
     const i=row*stride
     matches.push([titles.slice(index[i+4],index[i+stride+4]-1),index[i],index[i+1],index[i+2],index[i+3]])
     return index[i+stride+5]
   }
   if(pass===0&&queries.startsWith(text))from=find(0)-1
   while(from<queries.length&&matches.length<limit){
     const at=queries.indexOf(needle,from)
     if(at<0)break
     const start=pass?at:at+1
     let l=0,h=rows
     while(l+1<h){
       const mid=(l+h)>>>1
       if(index[mid*stride+5]<=start)l=mid
       else h=mid
     }
     const i=l*stride
     if(pass&&queries.startsWith(text,index[i+5])){from=index[i+stride+5];continue}
     from=find(l)-(pass?0:1)
   }
 }
 return matches
}
if(typeof module==='object'&&module.exports){module.exports={pack,addresses,fmt};return}
if(typeof document==='undefined'){
 self.onmessage=async()=>{
   try{
     const response=await fetch('../data/atlas.json')
     if(!response.ok)throw Error('Atlas '+response.status)
     const data=pack(await response.json())
     postMessage(data,[data.index.buffer,data.street.buffer,data.shapes.buffer])
   }catch(e){postMessage({error:String(e)})}
 }
 return
}
async function read(){
 let worker
 try{
   worker=new Worker('city/atlas.js')
   return await new Promise((resolve,reject)=>{
     worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data)
     worker.onerror=e=>{e.preventDefault();reject(Error('Map worker unavailable'))}
     worker.postMessage('load')
   })
 }catch{
   return pack(await (await fetch('data/atlas.json')).json())
 }finally{worker?.terminate()}
}
window.CityAtlas={fmt,read,addresses}
})()
