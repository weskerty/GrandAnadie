// Manhattan street-name blades. Draw into an existing 256 × 64 atlas cell.
// Keep text metrics and face dimensions identical in the compiler and scene.
;((host)=>{
 'use strict'
 const prune=/^(?:UNNAMED ST|CONNECTOR|DSNY MARINE TRANSFER STATION RP|CENTRAL PARK (?:ENTRANCE|EXIT|EN) .+)$/
 const words={BRG:'Bridge',PLZ:'Plaza',BLVD:'Blvd',PKWY:'Pkwy',GDNS:'Gardens',HL:'Hill',
   AVE:'Av',AVENUE:'Av',STREET:'St',LA:'La',ST:'St',OF:'of',THE:'the',FDR:'FDR',DY:'Driveway'}
 function describe(raw){
   if(!raw)return null
   const name=raw.trim().replace(/\s+/g,' ').toUpperCase()
   if(!name||prune.test(name))return null
   const title=name.replace('MAC DOUGAL','MACDOUGAL').replace('LA GUARDIA','LAGUARDIA')
    .split(' ').map(w=>words[w]||w[0]+w.slice(1).toLowerCase()).join(' ')
    .replace(/^Av ([ABCD])$/,'Avenue $1').replace(/^Av of /,'Avenue of ')
    .replace(/^Macdougal/,'MacDougal').replace(/^Laguardia/,'LaGuardia')
   const match=title.match(/^(.+) (St|Av|Pl|Blvd|Dr|Rd|Pkwy|Ter|Ln|Sq|Cir|Ct|Way|Slip)$/)
   const stem=match?match[1]:title,suffix=match?match[2]:''
   // Common DOT stock lengths in six-inch increments. Keep the
   // municipal directional prefix and number together at normal weight.
   const weight=Array.from(stem).reduce((n,ch)=>n+(' iltIr1'.includes(ch)?.51:'MW'.includes(ch)?1.27:1),0)
   const inches=Math.max(24,Math.min(60,6*Math.ceil((9+weight*2.79+suffix.length*2)/6)))
   return {title,stem,suffix,width:inches*.0254,height:.2286}
 }
 function draw(c,name,district){
   const d=describe(name)
   if(!d)return
   c.save()
   c.beginPath();c.rect(0,0,256,64);c.clip()
   c.fillStyle=district?'#75442f':'#006344'
   c.fillRect(0,0,256,64)
   const base=district?17:5
   if(district){
    c.fillStyle='#191917';c.fillRect(0,0,256,15)
    c.fillStyle='#f8f5ec';c.font='bold 10px "Times New Roman",serif'
    c.textAlign='center';c.textBaseline='alphabetic'
    c.fillText(district.toUpperCase()+' HISTORIC DISTRICT',128,12,231)
   }
   // Narrow FHWA-style legend. Most NYC names use a smaller raised
   // street-type suffix. Scale horizontally to keep the x-height stable.
   const size=district?43:50,small=Math.round(.74*size)
   const setFont=n=>{c.font='bold '+n+'px "Arial Narrow",Arial,sans-serif'}
   setFont(size)
   const w=c.measureText(d.stem).width
   setFont(small)
   const sw=d.suffix?c.measureText(d.suffix).width:0
   const span=w+(sw?sw+9:0)
   c.save()
   c.translate(128,district?-5:-2)
   c.scale(Math.min(228/span,1.3*.86/d.width),1)
   c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#f8f7e9'
   setFont(size);c.fillText(d.stem,-span*.5,base+size*.837+4)
   setFont(small);if(sw)c.fillText(d.suffix,-span*.5+w+9,base+small*.842+4)
   c.restore()
   c.strokeStyle='#ffffff42';c.lineWidth=1.34;c.strokeRect(2.5,2.5,251,59)
   // Turn the two painted attachment heads into small countersunk discs.
   for(const x of [8,248]){
     c.beginPath();c.arc(x,36,2.36,0,Math.PI*2);c.fillStyle='#1c282a';c.fill()
     c.beginPath();c.arc(x-.29,35.28,1.74,0,Math.PI*2);c.fillStyle='#c1c2ad';c.fill()
   }
   c.restore()
 }
 host.CityBlades={describe,draw}
})(typeof module!=='undefined'&&module.exports?module.exports:window)

