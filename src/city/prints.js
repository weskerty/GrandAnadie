'use strict'
// One-shot printing for the large display sheets. The same drawing
// functions serve as the synchronous fallbacks.
;(()=>{
 const sheets={
   theatre:['districts/times.js',2048,2048,'Times Square | House campaigns'],
   five:['districts/times.js',1024,1024,'Seventh Avenue | studio campaigns and marquee'],
   books:['districts/bookshops.js',2048,2048,'Booksellers | Titles, covers and signs'],
   carts:['city/vendors.js',1024,1536,'Carts | Street food']
 }
 if(typeof window==='undefined'){
   self.onmessage=({data:id})=>{
     const [src,width,height]=sheets[id],start=performance.now()
     importScripts('../'+src)
     const page=new OffscreenCanvas(width,height)
     const c=page.getContext('2d',{willReadFrequently:true})
     const insets=[]
     const rng=seed=>{
       let s=seed>>>0
       const next=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
       next.state=()=>s
       return next
     }
     const paint=id==='five'?self.CityFivePainter:self.CitySheetPainter
     paint({rng,insets},c)
     const buffer=c.getImageData(0,0,width,height).data.buffer
     page.width=1
     self.postMessage({buffer,insets,ms:performance.now()-start},[buffer])
   }
   return
 }
 // DataTexture bypasses the GPU-canvas conversion path. Keep the same
 // source orientation and sampling as the original sRGB CanvasTexture.
 function texture(T,id,buffer){
   const [,w,h,name]=sheets[id]
   const tex=new T.DataTexture(new Uint8Array(buffer),w,h)
   tex.name=name;tex.colorSpace=T.SRGBColorSpace
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.anisotropy=4;tex.generateMipmaps=true;tex.flipY=true
   tex.userData.streamedArt=true;tex.needsUpdate=true
   return tex
 }
 function print(k,id,show,fallback){
   const stats=k.printStats||=(Object.create(null))
   const q=stats[id]={status:'starting',ms:0,upload:0}
   if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||
      new URLSearchParams(location.search).has('syncPrint')){
     q.status='local';fallback();return
   }
   let thread,timer
   function close(){thread?.terminate();thread=null;clearTimeout(timer)}
   function local(error){
     error?.preventDefault?.()
     if(q.status!=='starting')return
     close();q.status='fallback';fallback()
   }
   try{
     thread=new Worker('city/prints.js')
     thread.onerror=thread.onmessageerror=local
     thread.onmessage=({data})=>{
       if(!thread)return
       const [,w,h]=sheets[id]
       if(data?.buffer?.byteLength!==w*h*4){local();return}
       close()
       const tex=texture(k.T,id,data.buffer),start=performance.now()
       q.ink=0;q.ms=data.ms
       const stamps=id==='theatre'&&data.insets?.length?window.CityTheatreClips(k,tex.image.data,data.insets):null
       function next(){
         const t=performance.now()
         if(stamps&&!stamps.next().done){
           q.ink=Math.max(q.ink,performance.now()-t)
           requestAnimationFrame(next)
           return
         }
         q.status='queued'
         const finish=()=>{q.status='ready';q.upload=performance.now()-start;show(tex)}
         if(!k.prepare?.queueTexture?.(tex,finish))finish()
       }
       next()
     }
     timer=setTimeout(local,7500)
     thread.postMessage(id)
   }catch{local()}
 }
 print.texture=texture
 window.CityPrint=print
})()
