'use strict'
;(()=>{
 // One lazy top-layer dialog. The focused editor receives real typing,
 // composition and paste. Only the original field owns search/results.
 const letters=['1234567890','qwertyuiop','asdfghjkl-',['shift',...'zxcvbnm\'','erase']]
 const symbols=['1234567890','@#&$%?!*+=','()/":;,.\'_',[...'[]{}<>\\|~','erase']]
 const controls=[['mode',2],['clear',2],['space',4],['done',2]]
 const names={erase:'Backspace',space:'Space',done:'Done',clear:'Clear',shift:'Shift',mode:'Symbols'}
 const labels=[[20,'Move'],[0,'Select'],[2,'Erase'],[3,'Space'],[9,'Done']]
 const hot=[0,1,2,3,4,5,9]
 let dialog,editor,heading,rows,selected,session=null,segmenter
 const glyphs=[]
 function add(parent,tag,cls,caption){
   const el=document.createElement(tag)
   if(cls)el.className=cls
   if(caption)el.textContent=caption
   parent.append(el)
   return el
 }
 function badge(parent,i){
   glyphs.push([add(parent,'kbd'),i])
 }
 function glyphsFor(p){
   for(const [el,index] of glyphs)el.textContent=p.label(index)
   session.kind=p.kind
 }
 function create(){
   dialog=add(document.body,'dialog')
   dialog.id='pad-keys'
   dialog.setAttribute('aria-labelledby','pk-title')
   heading=add(dialog,'h2')
   heading.id='pk-title'
   const back=add(dialog,'button','pk-back')
   back.type='button'
   badge(back,1)
   add(back,'span','','Back')
   back.onclick=()=>finish('back')
   const line=add(dialog,'div','pk-field')
   editor=add(line,'input')
   editor.id='pk-editor'
   editor.type='text'
   editor.autocomplete='off'
   editor.spellcheck=false
   editor.autofocus=true
   editor.inputMode='none'
   editor.setAttribute('aria-labelledby','pk-title')
   editor.setAttribute('aria-controls','pk-grid')
   const caret=add(line,'span','pk-cursor')
   badge(caret,4);badge(caret,5);add(caret,'span','','Cursor')
   const grid=add(dialog,'div','pk-grid')
   grid.id='pk-grid'
   grid.setAttribute('role','group')
   grid.setAttribute('aria-label','On-screen keyboard')
   rows=Array.from({length:5},(_,r)=>{
     let start=0
     return Array.from({length:r===4?4:10},(_,i)=>{
       const width=r===4?controls[i][1]:1,el=add(grid,'button')
       el.type='button';el.tabIndex=-1;el.id='pk-'+r+'-'+i
       if(width>1)el.style.gridColumn='span '+width
       const key={el,row:r,index:i,start,width}
       start+=width
       el.onfocus=()=>choose(key)
       el.onclick=()=>{if(session){choose(key);activate(key.action)}}
       return key
     })
   })
   const tips=add(dialog,'div','pk-tips')
   for(const [index,caption] of labels){
     const item=add(tips,'span')
     badge(item,index);add(item,'span','',caption)
   }
   // No window listeners. The map/menu never sees an Enter or Escape
   // for this dialog. In particular, Enter cannot dispatch a destination.
   dialog.onkeydown=e=>{
     e.stopPropagation()
     if(!session||e.isComposing||session.composing)return
     if(e.key==='Escape'||e.key==='Enter'&&e.target===editor){
       e.preventDefault()
       if(!e.repeat)finish(e.key==='Escape'?'back':'set')
     }
   }
   dialog.onkeyup=e=>e.stopPropagation()
   dialog.oncancel=e=>{e.preventDefault();finish('back')}
   dialog.onclose=()=>{if(!dialog.open)hide()}
   dialog.onpointerdown=e=>{
     if(e.target.closest('button'))e.preventDefault()
   }
   dialog.onclick=e=>{
     if(e.target!==dialog)return
     const b=dialog.getBoundingClientRect()
     if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)finish('back')
   }
   editor.oncompositionstart=()=>{if(session)session.composing=true}
   editor.oncompositionend=()=>{
     if(!session)return
     session.composing=false
     commit('insertCompositionText',null)
   }
   editor.oninput=e=>{
     e.stopPropagation()
     if(!session||session.composing||e.isComposing)return
     commit(e.inputType||'insertText',e.data??null)
     // A physical keystroke has already edited the focused control. Hand
     // it back after copying the change, so the first character survives.
     if(e.isTrusted&&e.inputType!=='insertCompositionText')hide()
   }
 }
 function layout(){
   const {punctuation,upper}=session
   const page=punctuation?symbols:letters
   const caps={shift:'⇧',erase:'⌫',mode:punctuation?'ABC':'#+='}
   for(const row of rows)for(const key of row){
     const {el,row:r,index:i}=key
     const a=r===4?controls[i][0]:page[r][i]
     key.action=a.length===1&&upper?a.toUpperCase():a
     el.textContent=caps[a]||names[a]||key.action
     el.dataset.padKey=a
     if(names[a])el.setAttribute('aria-label',a==='mode'&&punctuation?'Letters':names[a])
     else el.removeAttribute('aria-label')
     if(a==='shift')el.setAttribute('aria-pressed',String(upper))
     else el.removeAttribute('aria-pressed')
   }
 }
 function choose(key,column){
   if(!session)return
   session.column=column??key.start+Math.floor((key.width-1)/2)
   if(selected===key)return
   if(selected){
     selected.el.removeAttribute('data-picked')
     selected.el.tabIndex=-1
   }
   selected=key
   key.el.dataset.picked=''
   key.el.tabIndex=0
   editor.setAttribute('aria-activedescendant',key.el.id)
 }
 function nav(x,y){
   const {row,index}=selected
   if(y){
     const next=rows[(row+(y>0?1:4))%5],col=session.column
     choose(next.find(k=>col>=k.start&&col<k.start+k.width),col)
   }else{
     const line=rows[row]
     choose(line[(index+(x>0?1:-1)+line.length)%line.length])
   }
   session.p.feedback('point')
 }
 function valid(o){
   return o.input.isConnected!==false&&!o.input.disabled&&!o.input.readOnly&&(!o.owner||o.owner.open)
 }
 function copyFrom(input){
   const end=input.value.length
   editor.value=input.value
   editor.setSelectionRange(input.selectionStart??end,input.selectionEnd??end,input.selectionDirection||'none')
 }
 function show(input,p){
   if(!input||!p||typeof input.setSelectionRange!=='function')return false
   const next={input,p,owner:input.closest('dialog'),held:hot.filter(i=>p.down(i)),upper:false,punctuation:false}
   if(!valid(next))return false
   if(session?.input===input&&dialog.open)return true
   if(session)hide()
   if(!dialog)create()
   session=next
   heading.textContent=input.id==='activity-search'?'Find an activity':'Search the map'
   editor.placeholder=input.placeholder||input.getAttribute('aria-label')||'Search'
   editor.maxLength=input.maxLength>=0?input.maxLength:524288
   glyphsFor(p);layout();choose(rows[1][0])
   try{dialog.showModal()}catch{session=null;return false}
   editor.focus({preventScroll:true})
   copyFrom(input)
   return true
 }
 function hide(){
   if(!session)return
   const o=session
   session=null
   const a=editor.selectionStart,b=editor.selectionEnd,direction=editor.selectionDirection
   if(dialog.open)dialog.close()
   if(valid(o)){
     o.input.focus({preventScroll:true})
     o.input.setSelectionRange(a,b,direction)
   }
   editor.value=''
 }
 function finish(tone){
   if(!session)return
   const p=session.p
   hide()
   p.feedback(tone)
 }
 function commit(type,data){
   const o=session
   if(!o||!valid(o))return hide()
   if(o.input.value===editor.value)return
   o.input.value=editor.value
   o.input.setSelectionRange(editor.selectionStart,editor.selectionEnd,editor.selectionDirection)
   o.input.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:type,data}))
   if(session===o&&editor.value!==o.input.value)copyFrom(o.input)
 }
 function boundary(i,step){
   const t=editor.value
   if(step<0?i<=0:i>=t.length)return i
   // Addresses can contain composed accents, emoji or flags from a paste.
   if(/[^\x00-\x7f]/.test(t)&&typeof Intl.Segmenter==='function'){
     segmenter??=new Intl.Segmenter(undefined,{granularity:'grapheme'})
     const g=segmenter.segment(t).containing(step<0?i-1:i)
     return step<0?g.index:g.index+g.segment.length
   }
   if(step<0)return /[\uDC00-\uDFFF]/.test(t[i-1])&&i>1?i-2:i-1
   return i+(t.codePointAt(i)>65535?2:1)
 }
 function cursor(step){
   const a=editor.selectionStart,b=editor.selectionEnd
   const i=a===b?boundary(a,step):step<0?a:b
   editor.setSelectionRange(i,i)
   if(a!==i||b!==i)session.p.feedback('point')
 }
 function activate(key){
   if(key==='done')return finish('set')
   const o=session
   if(document.activeElement!==editor)editor.focus({preventScroll:true})
   if(key==='mode'||key==='shift'){
     if(key==='mode'){o.punctuation=!o.punctuation;o.upper=false}
     else o.upper=!o.upper
     layout();o.p.feedback('select')
     return
   }
   const text=key==='space'?' ':key==='erase'||key==='clear'?'':key
   let a=editor.selectionStart,b=editor.selectionEnd
   if(key==='clear'){a=0;b=editor.value.length}
   else if(key==='erase'&&a===b)a=boundary(a,-1)
   if(a===b&&!text||editor.value.length-b+a+text.length>editor.maxLength)return
   editor.setRangeText(text,a,b,'end')
   if(o.upper&&/[A-Z]/.test(text)){o.upper=false;layout()}
   commit(text?'insertText':'deleteContentBackward',text||null)
   o.p.feedback(text?'select':'back')
 }
 function press(i,repeat=false){
   const {p,held}=session
   return !held.includes(i)&&(p.hit(i)||repeat&&p.repeat(i))
 }
 function update(p){
   const o=session
   if(!o)return false
   if(!dialog.open||!valid(o)||!p||p.active===false&&!o.composing){
     hide()
     return true
   }
   if(o.composing)return true
   o.p=p
   if(p.kind!==o.kind)glyphsFor(p)
   if(o.held.length)o.held=o.held.filter(i=>p.down(i))
   if(press(1))finish('back')
   else if(press(9))finish('set')
   else if(press(2,true))activate('erase')
   else if(press(3))activate('space')
   else if(press(4,true))cursor(-1)
   else if(press(5,true))cursor(1)
   else {
     const {x,y}=p.nav
     if(x||y)nav(x,y)
     if(press(0,selected.action==='erase'))activate(selected.action)
   }
   return true
 }
 // Warm a closed keyboard under the loading card. No active editor,
 // modal, keyboard focus, autocomplete or synthesized user input.
 function preview(on){
   if(session||dialog?.open)return
   if(!on){
     if(dialog?.classList.contains('preparing')){
       dialog.classList.remove('preparing')
       dialog.inert=false
       dialog.removeAttribute('aria-hidden')
       editor.autofocus=true
     }
     return
   }
   const p=window.CityPad
   if(!p||!p.label)return
   if(!dialog)create()
   editor.autofocus=false
   dialog.inert=true
   dialog.setAttribute('aria-hidden','true')
   dialog.classList.add('preparing')
   session={p,upper:false,punctuation:false}
   try{
     heading.textContent='Find an activity'
     editor.placeholder=document.getElementById('activity-search')?.placeholder||'Search'
     glyphsFor(p);layout();choose(rows[1][0])
   }finally{session=null}
 }
 window.CityPadKeys={show,hide,preview,get active(){return !!session},update}
})()
