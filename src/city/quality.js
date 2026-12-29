'use strict'
// The graphics choice is made before any world buffers or shaders are built.
// One small canvas is reused by Three. Device hints never leave the page.
;(()=>{
 const order=['low','balanced','high'],choices=['auto',...order]
 const presets={
   high:{pixels:2700000,dpr:1.6,shadow:4096,floor:.65,slow:24,fast:18},
   balanced:{pixels:1200000,dpr:1.25,shadow:2048,floor:.65,slow:29,fast:21},
   low:{pixels:640000,dpr:1,shadow:1024,floor:.63,slow:36,fast:27}
 }
 const label=x=>x[0].toUpperCase()+x.slice(1)
 function recommend({gpu='',threads=0,memory=0,size=0,coarse=false}={}){
   const software=/swiftshader|software rasterizer|llvmpipe|basic render|warp\b/i.test(gpu)
   const tiny=memory&&memory<=4||threads&&threads<5||size&&size<8192
   const limited=/intel.*(?:hd |uhd|iris|graphics (?:5|6)\d\d)|vega [368]|radeon\(tm\) (?:graphics|[356]\d0m)|geforce (?:mx|gt )|gtx (?:[67]\d\d|9[25]0|10[35]0)|quadro k|adreno|mali|powervr/i.test(gpu)
   if(tiny||software||limited)return 'low'
   const strong=/(?:geforce )?rtx (?:20[678]|30[6789]|40[56789]|50[56789])\d|radeon.*rx (?:5[67]|6[6789]|7[6789]|9[06789])\d\d|apple m[2345].*(?:pro|max|ultra)|intel.*arc.*(?:a7|b5)/i.test(gpu)
   if(coarse||threads&&threads<8||memory&&memory<6||!strong)return 'balanced'
   return 'high'
 }
 // A window counts the typical presented frame, with no time charged for
 // loading, overlays, tab changes or a single long streaming hitch.
 function adapt(tier){
   const p=presets[tier],samples=new Float32Array(160)
   let prev=0,n=0,elapsed=0,down=0,up=0,hold=0,poor=0,scale=1
   function reset(){prev=elapsed=n=down=up=poor=0}
   function tick(time){
     const ms=time-prev,skip=!prev||ms<=0
     prev=time
     if(skip)return
     if(ms>600){reset();return}
     elapsed+=ms
     if(n<samples.length)samples[n++]=Math.min(180,ms)
     if(elapsed<1200||n<8)return
     const window=samples.subarray(0,n)
     window.sort()
     const d=window[n>>1]
     const bad=d>p.slow,good=d<p.fast&&window[Math.floor(n*.8)]<p.slow
     down=bad?down+1:0
     up=good?up+1:0
     n=elapsed=0
     if(hold){hold--;return}
     if(down>=2&&scale>p.floor+.001){
       scale=Math.max(p.floor,+(scale-.12).toFixed(3))
       down=0;hold=1
       return scale
     }
     if(up>=7&&scale<1){
       scale=Math.min(1,+(scale+.06).toFixed(3))
       up=poor=0;hold=2
       return scale
     }
     poor=bad&&scale<=p.floor+.001?poor+1:0
   }
   return {tick,reset,get scale(){return scale},get constrained(){return poor>=6}}
 }
 // Expose only the pure policy and the timing controller in node tests.
 if(typeof window==='undefined'){module.exports={recommend,adapt,presets};return}
 const read=(key,alt)=>{try{return localStorage.getItem('mhn.'+key)??alt}catch{return alt}}
 const write=(key,value)=>{try{if(value===null)localStorage.removeItem('mhn.'+key);else localStorage.setItem('mhn.'+key,value)}catch{}}
 const params=new URLSearchParams(location.search),url=params.get('quality')?.toLowerCase()
 const key=choices.includes(url)?url:params.has('eco')?'balanced':null
 let choice=key||read('quality','auto')
 if(!choices.includes(choice))choice='auto'
 let canvas,detected=false,caps='balanced',recommended='balanced',locked=null,controller=null,signal=false
 let fps=read('fps','0')==='1'
 function detect(){
   if(detected)return recommended
   detected=true
   let gpu='',size=0
   const coarse=matchMedia('(pointer:coarse)').matches
   try{
     canvas=document.createElement('canvas')
     canvas.width=canvas.height=2
     const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',stencil:true,alpha:true,antialias:false})
     if(gl){
       const ext=gl.getExtension('WEBGL_debug_renderer_info')
       if(ext)gpu=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'')
       size=gl.getParameter(gl.MAX_TEXTURE_SIZE)
     }else canvas=null
   }catch{canvas=null}
   caps=recommend({gpu,size,coarse,threads:navigator.hardwareConcurrency,memory:navigator.deviceMemory})
   recommended=caps
   // Recheck periodically. A temporary overload or an old machine should
   // never leave a permanent downgrade attached to someone's browser.
   const [from,to,until]=read('adapt','').split(',')
   if(from===caps&&order.includes(to)&&order.indexOf(to)<order.indexOf(from)&&+until>Date.now())recommended=to
   return recommended
 }
 const resolve=mode=>mode==='auto'?detect():mode
 function choose(mode){
   if(!choices.includes(mode))return
   choice=mode
   write('quality',mode)
   if(mode==='auto'&&signal){signal=false;recommended=caps;write('adapt',null)}
   const u=new URL(location.href)
   if(u.searchParams.has('quality')||u.searchParams.has('eco')){
     u.searchParams.delete('quality');u.searchParams.delete('eco')
     try{history.replaceState(history.state,'',u)}catch{}
   }
 }
 function lock(){
   detect()
   locked=resolve(choice)
   controller=choice==='auto'?adapt(locked):null
   return {canvas,tier:locked,...presets[locked]}
 }
 function tick(time,render){
   if(!controller)return
   const next=controller.tick(time)
   if(next!==undefined)render()
   if(controller.constrained&&!signal&&locked!=='low'){
     signal=true
     const nextTier=order[order.indexOf(locked)-1]
     write('adapt',[caps,nextTier,Date.now()+3*24*3600000].join(','))
   }
 }
 window.CityQuality={read,write,detect,resolve,label,choose,lock,tick,reset:()=>controller?.reset(),
   get fps(){return fps},set fps(value){fps=!!value;write('fps',fps?'1':'0')},
   get scale(){return controller?.scale??1},get choice(){return choice},get tier(){return locked||resolve(choice)},
   get constrained(){return signal},get auto(){return !!controller}}
})()
