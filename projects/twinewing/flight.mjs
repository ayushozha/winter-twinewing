// One unit is one degree of flight. Rendering cadence never decides a catch.
const rad=Math.PI/180
export const normalize=deg=>((deg%360)+360)%360
export const gap=(a,b)=>Math.abs(normalize(a-b+180)-180)
export const bearing=(p,q)=>normalize(Math.atan2(q.y-p.y,q.x-p.x)/rad)
export const point=(origin,r,angle)=>({x:origin.x+r*Math.cos(angle*rad),y:origin.y+r*Math.sin(angle*rad)})
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const W=1080,H=700
const trails=[
 // A main path goes in order. An optional fork gives a second landing.
 ['First flight',102,23,[[174,362],[321,362],[469,362],[617,362],[765,362],[913,362]],[[0,315],[2,143],[4,270]]],
 ['Peach path',113,21,[[184,435],[304,335],[435,244],[566,329],[696,421],[816,321],[918,204]],[[1,92],[2,295],[4,108]]],
 ['Upside down',119,19,[[181,276],[321,207],[423,333,-1],[530,447],[661,350,-1],[796,262],[916,367]],[[0,244],[2,85],[5,214]]],
 ['An orchard fork',128,18,[[184,368],[305,265],[446,204],[565,311],[440,410],[584,468],[729,410],[844,301],[914,167]],[[2,287],[4,112],[7,209]],[[1,4]]],
 ['Firefly drift',136,17,[[172,374],[313,306,1,17],[439,217],[567,314,-1,18],[699,405],[818,302,1,22],[914,180]],[[0,240],[2,306],[4,14]]],
 ['Silk spiral',142,17,[[185,426],[336,457,-1],[475,381],[459,226,1,20],[311,186],[330,339,-1],[485,319],[614,235],[740,334,-1,19],[845,443],[937,310]],[[2,63],[5,38],[8,306]],[[2,5]]],
 ['The long way',151,16,[[174,277],[310,199,1,17],[447,284,-1],[449,439,1,18],[308,389],[402,507,-1],[550,467],[689,388,-1,19],[683,226],[830,213,1,17],[932,329]],[[0,88],[3,23],[8,248]],[[2,4]]],
 ['Last lantern',157,15,[[185,387],[316,296,-1,19],[456,215],[599,291,1,19],[469,379,-1],[320,425,1,17],[462,488],[605,431,-1,14],[741,350,1,19],[798,205,-1],[930,277]],[[1,50],[5,118],[9,222]],[[3,7]]]
]
export const levels=trails.map(([title,speed,window,nodes,fruit,forks=[]],index)=>{
 const pts=nodes.map(([x,y,dir=1,drift=0],i)=>({x:54+x*.9,y:35+y*.9,dir,drift:drift*.9,next:i===nodes.length-1?[]:[i+1]}))
 for(const [from,to] of forks)pts[from].next.push(to)
 return {title,speed,window,index,pts,fruit}
})
export const exit=g=>g.course.pts.length-1
export function radius(g){
 const next=g.course.pts[g.at].next[0]
 return next===undefined?0:distance(g.anchor,g.course.pts[next])
}
export function start(index=0,precision=false){
 if(!Number.isInteger(index)||!levels[index])throw RangeError('Unknown orchard')
 const course=levels[index],{x,y}=course.pts[0]
 return {course,precision,at:0,anchor:{x,y},angle:228,turn:0,elapsed:0,advanceRemainder:0,
  moved:0,misses:0,combo:0,earned:0,fruit:0,chain:[],phase:'play',last:null}
}
export function targets(g){
 // A holding bat can tighten the silk slightly to catch a second route.
 return g.course.pts[g.at].next.map(i=>{
  const {x,y,drift}=g.course.pts[i]
  const wiggle=drift*Math.sin((g.turn*2+i*53)*rad)
  const aim={x:x+.42*wiggle,y:y+wiggle}
  const a=bearing(g.anchor,aim)
  const diff=gap(a,g.angle)
  const reach=distance(g.anchor,aim)
  const active=diff<=g.course.window && Math.abs(reach-radius(g))<=70
  return {...aim,i,angle:a,diff,active,reach}
 })
}
export const candidate=g=>targets(g).filter(e=>e.active).sort((a,b)=>a.diff-b.diff||a.i-b.i)[0]||null
export function position(g){
 if(g.phase==='won')return {x:g.anchor.x+38,y:g.anchor.y-15}
 return point(g.anchor,radius(g),g.angle)
}
export function nectar(g){
 return g.course.fruit.flatMap(([at,degrees],i)=>at===g.at&&!(g.fruit&(1<<i))?[{...point(g.anchor,radius(g),degrees),degrees,i}]:[])
}
export const collected=g=>Number(Boolean(g.fruit&1))+Number(Boolean(g.fruit&2))+Number(Boolean(g.fruit&4))
export const score=g=>Math.max(g.phase==='won'?1:0,g.earned+collected(g)*250+(g.phase==='won'?200:0)-g.misses*12)
export const rating=g=>g.phase!=='won'?0:collected(g)===3&&g.misses===0?3:collected(g)>0?2:1
export function toggle(g){
 if(g.phase==='won')return
 g.phase=g.phase==='play'?'paused':'play'
 g.advanceRemainder=0
}
export function setPrecision(g,active){
 g.precision=!!active
 g.advanceRemainder=0
}
function degree(g,step){
 g.turn=normalize(g.turn+step)
 g.angle=normalize(g.angle+step*g.course.pts[g.at].dir)
 g.moved++
 for(let i=0;i<g.course.fruit.length;i++){
  const [at,angle]=g.course.fruit[i]
  if(g.at===at && gap(angle,g.angle)<=7)g.fruit|=1<<i
 }
}
export function advance(g,ms){
 if(g.phase!=='play'||g.precision||!Number.isFinite(ms)||ms<=0||ms>86400000)return
 g.elapsed+=ms
 g.advanceRemainder+=ms*g.course.speed
 const steps=Math.floor((g.advanceRemainder+1e-8)/1000)
 if(steps>4000){
  // A game loop pauses after a hidden tab. Large active deltas still need at most a full pickup orbit.
  const skip=360*Math.floor((steps-360)/360)
  g.moved+=skip
  for(let i=skip;i<steps;i++)degree(g,1)
 }else for(let i=0;i<steps;i++)degree(g,1)
 g.advanceRemainder-=steps*1000
}
export function nudge(g,d=1){
 if(g.phase!=='play'||!g.precision)return
 for(let k=0;k<5;k++)degree(g,d<0?-1:1)
}
export function clasp(g){
 if(g.phase!=='play')return 'inactive'
 const chosen=candidate(g)
 if(!chosen){
  g.combo=0;g.misses++
  return 'miss'
 }
 const prev=g.anchor
 g.at=chosen.i
 g.anchor={x:chosen.x,y:chosen.y}
 g.angle=bearing(g.anchor,prev)
 g.last=prev
 g.chain.push(g.at)
 g.combo++
 g.earned+=100+15*Math.min(g.combo,6)
 if(g.at===exit(g)){g.phase='won';return 'win'}
 return 'catch'
}
export function remember(raw){
 const empty=()=>levels.map(()=>({points:0,drops:0}))
 try{
  const saved=JSON.parse(raw)
  if(!Array.isArray(saved))return empty()
  return empty().map((_,i)=>{
   const {points,drops}=saved[i]||{}
   return Number.isSafeInteger(points)&&points>0&&points<=4000&&Number.isInteger(drops)&&drops>=0&&drops<=3?{points,drops}:_
  })
 }catch{return empty()}
}
export function saveResult(arr,g){
 if(g.phase!=='won')return arr
 return arr.map((r,i)=>i===g.course.index?{points:Math.max(r.points,score(g)),drops:Math.max(r.drops,collected(g))}:r)
}
