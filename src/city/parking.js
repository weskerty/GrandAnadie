'use strict'
// Curbs are measured once against the packed geometry. Only the records
// belonging to a resident traffic lane ever become live vehicle objects.
;((host)=>{
 const {round,PI}=Math
 const colors=[
   0x12161d,0x32383d,0x565e66,0x252b35,0x909599,0xc1c4c5,0xe6e6e4,0xf6f4ed,
   0x101317,0x181b21,0x3e4c58,0x25374d,0x102b46,0x355974,0x546d83,0x708a96,
   0x112f2d,0x324b3e,0x51635a,0x93988c,0x413630,0x756256,0xa6a193,0xc2b39f,
   0x561521,0x6e2023,0x94362a,0xaf231c,0x93492c,0xb97938,0x6d625a,0x9c9b9a,
   0xe4e6e4,0xeeeae3,0xd8d8d0,0xbbbdbb,0x233c58,0x413228,0xffb000,0x202d3b
 ]
 const hash=(x,z)=>(round(x*100)*37+round(z*100))&65535
 const key=id=>id>=93000?16384+id-93000:id
 function decode(data){
   const view=ArrayBuffer.isView(data)?new DataView(data.buffer,data.byteOffset,data.byteLength):new DataView(data)
   if(view.getUint32(0,true)!==0x31465243)throw Error('Unknown curb survey format')
   const offset=new Uint32Array(17408)
   let count=0
   for(let at=4;at<view.byteLength;){
     const id=view.getUint16(at,true),n=view.getUint8(at+4)
     if(!n||!id||id>=offset.length||offset[id])throw Error('Invalid curb group')
     offset[id]=at+2;count+=n;at+=5+8*n
     if(at>view.byteLength)throw Error('Truncated curb survey')
   }
   return {count,has:id=>!!offset[key(id)],each(r,visit){
     const code=key(r.id),at=offset[code]
     if(!at||view.getUint16(at,true)!==hash(r.x,r.z))return
     const n=view.getUint8(at+2)
     for(let i=0,p=at+3;i<n;i++,p+=8){
       const shell=view.getUint8(p+6),color=colors[view.getUint8(p+7)]
       const x=r.x+view.getInt16(p,true)*.01,z=r.z+view.getInt16(p+2,true)*.01
       const a=view.getInt16(p+4,true)*PI/32768
       if(shell>13||color===undefined)continue
       visit(r,x,z,a,shell,color,i)
     }
   }}
 }
 function nightTracks(data){
   const view=ArrayBuffer.isView(data)?new DataView(data.buffer,data.byteOffset,data.byteLength):new DataView(data)
   if(view.getUint32(0,true)!==0x31474c4e)throw Error('Unknown night track format')
   const count=view.getUint16(4,true)
   if(!count||view.byteLength!==6+count*9)throw Error('Incomplete night tracks')
   return {count,each(visit){
     for(let i=0,p=6;i<count;i++,p+=9){
       const x=view.getInt16(p,true)*.125,z=view.getInt16(p+2,true)*.4-7300
       const dx=view.getInt16(p+4,true)*.125,dz=view.getInt16(p+6,true)*.125
       visit(x,z,dx,dz,view.getUint8(p+8),i)
     }
   }}
 }
 let request,avenues
 async function read(file,parse){
   const data=await fetch('data/'+file+'.bin')
   if(!data.ok)throw Error(file+'.bin '+data.status)
   const plain=data.body.pipeThrough(new DecompressionStream('gzip'))
   return parse(await new Response(plain).arrayBuffer())
 }
 const api={decode,load:()=>request??=read('curb-fleet',decode),hash,key,colors,
   nightTracks,avenues:()=>avenues??=read('night-lanes',nightTracks)}
 host.CityParking=api
 if(typeof module==='object')module.exports=api
})(typeof window==='undefined'?globalThis:window)
