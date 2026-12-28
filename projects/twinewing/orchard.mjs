import {start,levels,advance,nudge,toggle,setPrecision,clasp,exit,saveResult,remember,score,collected,nectar,candidate,rating,W,H} from './flight.mjs'
import {painter} from './paint.mjs'

const $=s=>document.getElementById(s)
const field=$('field'),ctx=field.getContext('2d'),paint=painter(ctx),sky=new Image()
const panel=$('panel'),key='twinewing-v1'
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
let saved,storage=true,sound=false,audio=null
try{saved=remember(localStorage.getItem(key))}catch{saved=remember(null);storage=false}
let g=start(),mode='ready',loaded=false,prev=0,clock=0,fx={},clickMode=''
let dirty=true,lastTime=0,tick=0,prior='',col=-1
const effects=['miss','spark','jump','honey']
function chirp(type){
 if(!sound||!audio)return
 const notes={step:[460,.036],honey:[1110,.15],catch:[740,.11],start:[515,.12],win:[880,.41],miss:[209,.089]}
 const [hz,d]=notes[type],t=audio.currentTime
 try{
  const a=audio.createOscillator(),v=audio.createGain()
  a.type=type==='miss'?'triangle':'sine'
  a.frequency.setValueAtTime(hz,t);a.frequency.exponentialRampToValueAtTime(hz*(type==='miss'?.65:1.2),t+d)
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.08,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  a.connect(v);v.connect(audio.destination);a.start();a.stop(t+d+.01)
 }catch{}
}
$('audio').onclick=async()=>{
 if(!sound){
  try{audio??=new AudioContext();await audio.resume()}catch{$('audio').disabled=true;return}
 }
 sound=!sound
 $('audio').setAttribute('aria-pressed',String(sound))
 $('audio').querySelector('use').setAttribute('href',sound?'#sound':'#silent')
 chirp('step')
}
function icons(n){
 return [1,2,3].map(k=>'<svg aria-hidden="true" class="'+(k<=n?'full':'')+'"><use href="#drop"/></svg>').join('')
}
function note(markup){
 if(markup!==prior){$('coach').innerHTML=markup;prior=markup}
}
function sync(){
 const count=collected(g),i=g.course.index
 if(col!==count){$('drops').innerHTML=icons(count);$('drops').setAttribute('aria-label',count+' of 3 collected');col=count}
 const hot=!!candidate(g)&&mode==='flight',manual=g.precision
 const value=(name,v)=>{if($(name).textContent!==String(v))$(name).textContent=v}
 value('levelId','Grove '+String(i+1).padStart(2,'0')+' / 08')
 value('name',g.course.title)
 value('points',score(g));value('streak',g.combo)
 const best=saved[i].points?'Best '+saved[i].points+' · '+saved[i].drops+'/3 nectar':'Best flight awaits'
 value('best',storage?best:best+'  ·  Session only')
 $('go').classList.toggle('hot',hot)
 $('go').disabled=!loaded
 $('pause').disabled=mode!=='flight'
 $('mode').setAttribute('aria-checked',String(manual))
 $('nudge').hidden=!manual
 $('back').disabled=$('forward').disabled=!loaded
 const next=g.course.pts[g.at].next
 const near=next.includes(exit(g))
 field.dataset.state=mode
 field.dataset.at=g.at
 field.dataset.ready=hot?'yes':'no'
 field.dataset.fruit=count
 document.querySelector('.progress div').style.width=(100*g.at/exit(g))+'%'
 if(mode==='ready'){
  note(manual?'Use <strong>← and →</strong> to swing in small steps. Catch when the flower lights up.':'Swing to the <strong>next blossom</strong>. Catch it when the bats line up, then fly on to the lantern.')
  value('go',manual?'Start in step mode':'Take flight')
 }else if(mode==='flight'){
  value('go',hot?'Catch now!':near?'Catch lantern':'Catch')
  if(fx.miss>0)note('Just missed. Wait for the <strong>gold ring</strong> and try again.')
  else if(hot)note(near?'<strong>Catch the lantern</strong> to finish this grove.':'<strong>In reach!</strong> Catch the blossom now to trade places.')
  else if(manual)note('Step with <strong>← or →</strong>. Press Space when you see <strong>Catch now!</strong>')
  else if(near)note('One last swing. <strong>Catch the lantern</strong> to bring both bats home.')
  else if(next.length>1)note('Two routes ahead. A shortcut can mean <strong>missing a drop</strong>.')
  else if(g.chain.length===0)note('Wait for <strong>Catch now!</strong> Then tap the orchard or press Space.')
  else if(remaining())note('Swing past the <strong>golden drop</strong> before the next catch for 250 extra points.')
  else note('Follow the silk to the next blossom. <strong>Every clean catch</strong> builds your streak.')
 }
}
const remaining=()=>nectar(g).length!==0
function begin(index=g.course.index,play=true){
 g=start(index,g.precision);mode=play?'flight':'ready';fx={};lastTime=0
 if(play)chirp('start')
 sync();frame()
}
function frame(){
 if(!loaded)return
 paint.orchard(g,clock,sky,fx,quiet.matches)
}
const winner=()=>{
 mode='won';chirp('win')
 const before=saved[g.course.index].points
 saved=saveResult(saved,g)
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{storage=false}
 sync();frame()
 show('won',before)
}
function go(){
 if(!loaded||panel.open)return
 if(mode==='ready'){begin();return}
 if(mode!=='flight')return
 const result=clasp(g)
 if(result==='win')return winner()
 if(result==='catch'){
  fx={...fx,x:g.anchor.x,y:g.anchor.y,spark:1,miss:0,jump:quiet.matches?0:1}
 }else fx.miss=1
 chirp(result)
 sync();frame()
}
function move(fn){
 const old=nectar(g)[0],count=g.fruit
 fn()
 if(g.fruit!==count&&old){
  fx={...fx,hx:old.x,hy:old.y,honey:1};chirp('honey')
 }
}
function step(d){
 if(panel.open||!loaded||!g.precision)return
 if(mode==='ready')begin()
 if(mode!=='flight')return
 move(()=>nudge(g,d))
 sync();dirty=true
}
function animate(now){
 const delta=lastTime?Math.min(180,now-lastTime):0
 lastTime=now
 if(!panel.open&&loaded){
  clock+=delta/1000
  if(mode==='flight')move(()=>advance(g,delta))
  for(const [i,k] of effects.entries())if(fx[k]>0)fx[k]=Math.max(0,fx[k]-delta/[830,490,130,510][i])
  if(prev!==g.moved||tick++%9===0){prev=g.moved;sync()}
  if(dirty||(!quiet.matches&&mode==='ready')||(mode==='flight'&&(!g.precision||!quiet.matches||effects.some(k=>fx[k]>0)))){frame();dirty=false}
 }
 requestAnimationFrame(animate)
}
function hide(){
 panel.close()
 if(g.phase==='paused')toggle(g)
 lastTime=0
 sync();frame()
 $('go').focus({preventScroll:true})
}
function show(kind,before=0){
 if(panel.open||!loaded)return
 if(g.phase==='play'&&mode==='flight')toggle(g)
 const i=g.course.index,final=i===levels.length-1,won=kind==='won'
 clickMode=kind
 $('kicker').textContent=won?(score(g)>before?'Personal best':'Grove complete'):'Twinewing'
 $('heading').textContent=({won:final?'Home by dawn':'Lantern reached',paused:'Flight paused',map:'Choose a grove',guide:'How to fly'})[kind]
 $('stay').textContent=won?(final?'Play again':'Next grove'):mode==='ready'?'Back to orchard':'Resume flight'
 $('replay').hidden=!won
 $('replay').textContent=final?'Groves':'Replay'
 const names=['','Lantern keeper','Nectar scout','Orchard master']
 const copy=$('copy')
 copy.innerHTML=({
  won:'<div class="prize">'+icons(collected(g))+'</div><strong>'+names[rating(g)]+'</strong> · '+score(g)+' points<p>'+collected(g)+' of 3 drops · '+g.misses+(g.misses===1?' missed catch':' missed catches')+'</p>'+(final?'<p>Eight lanterns lit together. Your best flights collected '+saved.reduce((a,x)=>a+x.drops,0)+' of 24 drops.</p>':'')+(storage?'':'<p>Best scores last for this session only.</p>'),
  map:'Reach the lantern to unlock the next grove.',
  paused:g.course.title+' · '+score(g)+' points · '+collected(g)+' of 3 drops',
  guide:'<p>One bat holds on while the other swings. <strong>Tap the orchard</strong> or press Space when a blossom lights up. The bats trade places.</p><p>Circle through each nectar drop for 250 extra points. A miss costs 12 points and resets the streak. The top rating requires all three drops and no misses. Catch the lantern to finish.</p><p>Turn on <strong>Step mode</strong> to stop the clock. Use the arrows to move five degrees at a time. Press Space to catch.</p><p>Press P to pause and R to restart. Sound effects are optional.</p>'
 })[kind]
 $('choices').replaceChildren()
 if(kind==='map'){
  levels.forEach((l,j)=>{
   const el=document.createElement('button')
   el.disabled=j>0&&!saved[j-1].points
   if(i===j)el.className='here'
   el.innerHTML='<span>'+(j+1)+'. '+l.title+'</span><small>'+(el.disabled?'Locked':saved[j].points?saved[j].points+' pts · '+saved[j].drops+'/3':i===j?'Current':'Play')+'</small>'
   el.onclick=()=>{hide();begin(j,false)}
   $('choices').append(el)
  })
 }
 panel.showModal()
 $('stay').focus({preventScroll:true})
}
$('stay').onclick=()=>{
 if(clickMode==='won'){
  const next=(g.course.index+1)%levels.length
  hide();begin(next,false)
 }else hide()
}
$('replay').onclick=()=>{
 const final=g.course.index===levels.length-1
 hide();begin(g.course.index,!final)
 if(final)show('map')
}
panel.oncancel=e=>{e.preventDefault();if(clickMode!=='won')hide()}
$('mode').onclick=()=>{setPrecision(g,!g.precision);sync();frame();$('go').focus({preventScroll:true})}
$('go').onclick=field.onclick=go
$('pause').onclick=()=>show('paused')
$('levels').onclick=()=>show('map')
$('how').onclick=()=>show('guide')
$('reset').onclick=()=>{if(loaded)begin();$('go').focus({preventScroll:true})}
function clickStep(dir){step(dir);$('go').focus({preventScroll:true})}
$('back').onclick=()=>clickStep(-1)
$('forward').onclick=()=>clickStep(1)
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(panel.open){
  if(e.key.toLowerCase()==='p'&&clickMode==='paused')hide()
  return
 }
 if(!loaded)return
 const k=e.key.toLowerCase()
 if(k==='p'||k==='escape'){
  if(mode==='flight'){e.preventDefault();show('paused')}
 }else if(k==='r'){begin();$('go').focus({preventScroll:true})}
 else if(g.precision&&(k==='arrowleft'||k==='arrowright')){
  e.preventDefault();step(k==='arrowleft'?-1:1);$('go').focus({preventScroll:true})
 }else if(k===' '||k==='enter'){
  if(document.activeElement instanceof HTMLButtonElement&&document.activeElement!==$('go'))return
  e.preventDefault();go()
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&mode==='flight'&&!panel.open)show('paused')
})
function size(){
 const scale=Math.min(2,Math.max(1,field.clientWidth*devicePixelRatio/W))
 field.width=Math.round(W*scale);field.height=Math.round(H*scale)
 ctx.setTransform(field.width/W,0,0,field.height/H,0,0)
 frame()
}
new ResizeObserver(size).observe(field)
sky.onload=sky.onerror=()=>{
 loaded=true;$('splash').hidden=true
 size();sync();frame();requestAnimationFrame(animate)
}
sky.src='./assets/orchard.png'
sync()
