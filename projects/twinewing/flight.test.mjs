import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,nudge,targets,candidate,exit,clasp,toggle,levels,remember,score,rating,
 position,radius,nectar,collected,normalize,gap,bearing,distance,point,saveResult,setPrecision,W,H} from './flight.mjs'

// Counts of 5° advances before each clasp. These are executable playthroughs.
const traces=[[26,35,107,35,35],
 [18,108,49,36,92,33],
 [20,51,36,19,35,50],
 [18,39,48,55,83,27,31,32],
 [19,36,49,37,95,30],
 [28,43,94,22,13,53,30,50,106,15],
 [91,49,24,57,6,49,32,47,52,47],
 [18,32,46,59,32,79,27,38,27,87]]
function run(index,early=false,timed=false){
 const g=start(index,!timed)
 while(g.phase==='play'){
  const next=g.course.pts[g.at].next.at(early?-1:0)
  let budget=950
  while(budget-->0 && (nectar(g).length||candidate(g)?.i!==next||candidate(g).diff>6)){
   if(timed)advance(g,1000/g.course.speed)
   else nudge(g)
  }
  assert.ok(budget>0,'No window at '+g.course.title+' / '+g.at)
  const at=position(g)
  const old={...g.anchor}
  assert.equal(clasp(g),next===exit(g)?'win':'catch')
  assert.ok(distance(at,g.anchor)<76)
  assert.deepEqual(g.last,old)
  if(g.phase!=='won')assert.ok(gap(bearing(g.anchor,old),g.angle)<1e-7)
 }
 return g
}

test('angles around the seam, points in all quadrants and invalid level numbers',()=>{
 assert.equal(normalize(-721),359)
 assert.equal(gap(356,2),6)
 assert.equal(gap(180,0),180)
 const p={x:10,y:15}
 for(const angle of [0,35,90,133,180,234,270,337]){
  const q=point(p,23,angle)
  assert.ok(gap(bearing(p,q),angle)<1e-8)
  assert.ok(Math.abs(distance(p,q)-23)<1e-8)
 }
 for(const x of [NaN,1.5,-1,8,'3'])assert.throws(()=>start(x),RangeError)
})
test('all eight orchards are winnable with every pickup in real time and precision mode',()=>{
 assert.equal(levels.length,8)
 for(const i of levels.keys()){
  const a=run(i),b=run(i,false,true)
  assert.deepEqual(a.chain,b.chain)
  assert.equal(a.phase,'won')
  assert.equal(a.chain.length,exit(a))
  assert.equal(a.misses,0)
  assert.equal(a.fruit,7)
  assert.equal(b.fruit,7)
  assert.equal(rating(a),3)
  assert.equal(rating(b),3)
  assert.equal(score(a),score(b))
  assert.equal(candidate(b),null)
  assert.equal(radius(b),0)
  assert.deepEqual(position(a),{x:a.anchor.x+38,y:a.anchor.y-15})
  assert.deepEqual(targets(a),[])
 }
})
test('a keyboard-only trace solves every course without a timer or aim assist',()=>{
 for(const [index,counts] of traces.entries()){
  const g=start(index,true)
  for(const count of counts){
   for(let i=0;i<count;i++)nudge(g)
   const expected=g.at+1
   assert.equal(candidate(g).i,expected)
   clasp(g)
  }
  assert.equal(g.phase,'won')
  assert.equal(collected(g),3)
 }
})
test('all four side routes shorten the flight',()=>{
 const forks=levels.filter(c=>c.pts.some(p=>p.next.length>1))
 assert.equal(forks.length,4)
 for(const course of forks){
  const g=run(course.index,true)
  assert.ok(g.chain.length<exit(g))
  assert.equal(g.phase,'won')
  assert.ok(rating(g)>=2)
 }
})
test('even the largest branch drift leaves the orbit and fruit in frame',()=>{
 for(const course of levels)for(const [i,p] of course.pts.entries()){
  if(p.next.length===0)continue
  for(let d=-1;d<=1;d+=.01){
   const anchor={x:p.x+.42*p.drift*d,y:p.y+p.drift*d}
   const r=distance(anchor,course.pts[i+1])
   assert.ok(Math.min(anchor.x,W-anchor.x,anchor.y,H-anchor.y)-r>38)
  }
 }
})
test('consistent pickups with different refresh rates and very large deltas',()=>{
 const a=start(),b=start()
 advance(a,2000)
 for(let n=0;n<288;n++)advance(b,1000/144)
 assert.equal(a.angle,b.angle)
 assert.equal(a.fruit,b.fruit)
 assert.equal(collected(b),1)
 const c=start(),d=start()
 advance(c,123456)
 for(let i=0;i<123456;i+=3)advance(d,3)
 assert.equal(c.angle,d.angle)
 assert.equal(c.moved,d.moved)
 assert.equal(c.fruit,d.fruit)
 const before=structuredClone(a)
 for(const t of [0,-3,NaN,Infinity,Number.MAX_VALUE])advance(a,t)
 assert.deepEqual(a,before)
})
test('manual steps, pause and mode changes do not accumulate time',()=>{
 const g=start()
 nudge(g)
 assert.equal(g.moved,0)
 advance(g,1)
 toggle(g)
 assert.equal(g.phase,'paused')
 assert.equal(clasp(g),'inactive')
 nudge(g);advance(g,3000)
 assert.equal(g.moved,0)
 toggle(g)
 setPrecision(g,true)
 advance(g,2000)
 assert.equal(g.moved,0)
 nudge(g,-1)
 assert.equal(g.angle,223)
 nudge(g)
 assert.equal(g.angle,228)
 setPrecision(g,false)
 assert.equal(g.advanceRemainder,0)
})
test('a miss breaks the streak without changing the branch or losing nectar',()=>{
 const g=start()
 assert.equal(rating(g),0)
 assert.equal(clasp(g),'miss')
 assert.equal(score(g),0)
 advance(g,1300)
 assert.equal(clasp(g),'catch')
 assert.equal(g.combo,1)
 assert.equal(score(g),353)
 assert.equal(clasp(g),'miss')
 assert.equal(g.at,1)
 assert.equal(g.combo,0)
 assert.equal(g.misses,2)
 assert.equal(collected(g),1)
 assert.equal(score(g),341)
})
test('the catch window includes its edge and gives priority to the closest target',()=>{
 const g=start()
 g.angle=23
 assert.equal(candidate(g)?.i,1)
 g.angle=23.1
 assert.equal(candidate(g),null)
 const next={x:g.anchor.x+136,y:g.anchor.y,dir:1,drift:0,next:[]}
 g.course={...g.course,pts:[{...g.course.pts[0],next:[1,2]},next,{...next,y:next.y+20}]}
 g.angle=7
 assert.equal(candidate(g).i,2)
 g.course.pts[2]={...next}
 assert.equal(candidate(g).i,1)
})
test('a cleared game stays cleared and each rating is reachable',()=>{
 const g=run(0)
 const before=structuredClone(g)
 toggle(g);advance(g,30);nudge(g)
 assert.equal(clasp(g),'inactive')
 assert.deepEqual(g,before)
 assert.equal(score(g),1675)
 assert.equal(rating({...g,misses:1}),2)
 assert.equal(rating({...g,misses:200}),2)
 g.fruit=2
 assert.equal(rating(g),2)
 g.fruit=0
 assert.equal(rating(g),1)
 g.misses=200
 assert.equal(score(g),1)
})
test('save data tolerates invalid JSON, missing arrays and unexpected values',()=>{
 const blank=remember(null)
 assert.equal(blank.length,8)
 assert.deepEqual(remember('{bad'),blank)
 assert.deepEqual(remember('[null,{},{"points":-3,"drops":0}]'),blank)
 assert.deepEqual(remember('[{"points":5700,"drops":1},{"points":5,"drops":4}]'),blank)
 assert.equal(saveResult(blank,start()),blank)
 const saved=saveResult(blank,run(1))
 assert.equal(saved[1].drops,3)
 assert.equal(blank[1].points,0)
 const late=run(1);late.misses=5;late.fruit=2
 assert.deepEqual(saveResult(saved,late),saved)
 assert.deepEqual(remember(JSON.stringify(saved)),saved)
})
