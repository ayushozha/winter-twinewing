import {W,H,point,targets,candidate,position,exit,nectar,radius} from './flight.mjs'
const pi=Math.PI,rad=pi/180
const mix=(a,b,t)=>a+(b-a)*t
const rgb=(hex,a)=>hex+Math.round(255*Math.min(1,Math.max(0,a))).toString(16).padStart(2,'0')
const pale='#ffe9ae',indigo='#171b3f',rose='#ff9da3'
export function painter(c){
 const layer=(x,y,f,r=0,s=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
 const round=(x,y,r,fill,stroke,lw=1)=>{
  c.beginPath();c.arc(x,y,r,0,2*pi)
  finish(fill,stroke,lw)
 }
 const oval=(x,y,w,h,r,fill,stroke,lw=1)=>{
  c.beginPath();c.ellipse(x,y,w,h,r,0,2*pi)
  finish(fill,stroke,lw)
 }
 function finish(fill,stroke,lw){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 function ink(d,fill,stroke,lw=1){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p)}
 }
 const glow=(x,y,r,col,a=.7)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,rgb(col,a));g.addColorStop(.34,rgb(col,a*.48));g.addColorStop(1,rgb(col,0))
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const fade=(y1,y2,a,b)=>{
  const g=c.createLinearGradient(0,y1,0,y2)
  g.addColorStop(0,a);g.addColorStop(1,b)
  return g
 }
 const star=(x,y,r,col)=>layer(x,y,()=>ink('M0 -1 Q.08 -.08 .79 0 Q.08 .08 0 1 Q-.08 .08 -.79 0 Q-.08 -.08 0 -1Z',col),0,r)
 const line=(a,b,col,lw=1)=>{
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);finish(null,col,lw)
 }
 const label=(s,x,y,h,col)=>{
  c.save()
  c.textAlign='center';c.fillStyle=col;c.font='750 '+h+'px Inter, sans-serif'
  c.strokeStyle='#161930ce';c.lineWidth=4;c.strokeText(s,x,y);c.fillText(s,x,y);c.restore()
 }
 function bat(p,t,warm,air=true,small=1,tilt=0){
  const stroke=warm?'#f9d597':'#b9c5fb',outer=warm?'#693446':'#1c2046'
  const inside=warm?'#da6a54':'#65608e',fur=warm?'#ffbb76':'#8e86c1'
  const ear=warm?'#fff0ad':'#ffaea5',chest=warm?'#fff0bf':'#d7d3fc'
  layer(p.x,p.y,()=>{
   const flap=air?Math.sin(13*t):.65
   c.lineWidth=1.3
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    layer(8,0,()=>{
     c.scale(air?1:.59,air?.92+.2*Math.cos(t*13):.92)
     ink('M-2 -6 Q14 -23 37 -13 Q31 -12 30 2 Q20 -4 18 10 Q9 4 4 15 Q-1 11 -2 -6Z',outer,stroke,1.05)
     ink('M2 -6 Q14 -19 32 -12 Q27 -8 28 -2 Q19 -6 17 6 Q10 2 5 10Z',inside)
     ink('M2 -6 Q19 -11 30 1 M2 -6 Q17 -6 18 9 M2 -6 Q11 -2 6 13',null,outer,1.6)
    },air?flap*.48:1.08)
    c.restore()
   }
   oval(0,8,11,13,0,outer,stroke)
   oval(0,7,7,10,0,chest)
   for(const s of [-1,1]){
    c.save();c.scale(s,1)
    ink(warm?'M2 -10 Q13 -26 18 -18 Q20 -10 13 -4Z':'M4 -9 Q8 -21 16 -25 Q22 -15 13 -4Z',outer,stroke,1.2)
    ink(warm?'M7 -10 Q13 -21 16 -17 Q17 -12 12 -8Z':'M8 -12 L15 -21 Q18 -14 12 -8Z',ear)
    c.restore()
   }
   ink('M-15 -2 Q-16 -11 -8 -13 Q-5 -14 -5 -17 Q-1 -16 0 -14 Q2 -19 4 -16 Q6 -14 9 -13 Q16 -9 15 -2 Q15 10 0 11 Q-15 10 -15 -2Z',fade(-12,11,fur,inside),outer,1.6)
   oval(0,4,8,5,0,chest)
   for(const sign of [-1,1]){
    oval(10*sign,3,3.6,2,.2*sign,'#f6958c')
    if((t+(warm?.19:0))%4.37>.1||air){
     oval(7*sign,-2,2.7,3.6,0,indigo)
     round(7*sign+.74,-3.3,.95,'#ffffff')
    }else line({x:7*sign-2,y:-1},{x:7*sign+2,y:-1},indigo,1.7)
    oval(5*sign,19,2.4,2,-.3*sign,outer)
   }
   ink('M-2 1 Q0 0 2 1 Q0 5 -2 1Z',outer)
   ink('M-3 4 Q0 7 3 4',null,outer,1.1)
  },tilt,small)
 }
 function bloom(p,state,t){
  const lit=state==='aim'||state==='catch',ready=state==='catch',used=state==='past'
  layer(p.x,p.y,()=>{
   c.globalAlpha*=used?.53:1
   if(lit)glow(0,0,ready?86:56,ready?'#ffdc72':'#ff9294',.82)
   for(const i of [0,1,2]){
    const v=.4+pi*i*.87+p.x*.034
    layer(0,0,()=>{
     ink('M4 0 Q16 -13 30 -8 Q23 3 4 0Z',used?'#365065':'#4b8386','#172b47',1.2)
     ink('M9 0 Q18 -5 24 -6',null,'#99bc9a',.88)
    },v)
   }
   layer(0,0,()=>{
    for(let i=0;i<5;i++)layer(0,0,()=>{
     ink('M-2 2 C-12 -7 -9 -19 -3 -19 Q0 -18 1 -16 Q3 -20 7 -17 Q12 -8 2 2Z',
     fade(-19,0,used?'#b694a3':ready?'#fff6ba':'#ffccd1',used?'#6c4258':ready?'#ef9337':'#cc5c7d'),'#40243d',1)
     ink('M0 -5 L-2 -11 M0 -4 L3 -10',null,'#fff5db99',.8)
    },i*pi*.4)
   },.12*Math.sin(t*1.2+p.x))
   round(0,0,6,'#ffe480','#9c4b4b',1.4)
   round(-1,-1,2,'#fff9cf')
   if(lit){
    round(0,0,27,null,ready?'#fff9c3':'#ffc8cc',ready?3:1.6)
    for(const s of [-1,1])star(29*s,0,5,pale)
   }
  },0,lit?1.02:.77)
 }
 function lantern(p,t,lit){
  layer(p.x,p.y,()=>{
   glow(0,0,lit?118:86,'#ffb33f',lit?.95:.65)
   ink('M-8 -28 Q0 -51 8 -28 M0 25 L0 48',null,'#ffd990',2.2)
   ink('M-4 44 Q0 39 4 44 L5 59 L0 57 L-5 60Z','#d55042','#ffad61')
   oval(0,0,24,31,0,fade(-31,31,'#ff8060','#e8493a'),'#ffd479',1.5)
   oval(0,0,20,29,0,'#ffad4f')
   oval(0,0,13,29,0,'#ffda76')
   for(let i=-3;i<=3;i++){
    const w=23*Math.sqrt(1-(i*7/30)**2)
    c.beginPath();c.moveTo(-w,i*7)
    c.quadraticCurveTo(0,i*7+6*(1-Math.abs(i)*.24),w,i*7)
    finish(null,'#bd59487d',1.2)
   }
   for(const h of [-29,26]){
    c.fillStyle='#492b43';c.fillRect(-13,h,26,5)
    c.fillStyle='#ed9958';c.fillRect(-12,h+2,24,1.5)
   }
   star(0,0,13,'#fff8c8')
   if(lit)round(0,0,42,null,'#fff6b3',2)
  },Math.sin(t*1.3)*.065)
 }
 function drop(p,t){
  layer(p.x,p.y,()=>{
   glow(0,1,36,'#ffab57')
   ink('M0 -16 C3 -9 12 -1 10 6 C8 16 -8 16 -10 6 C-12 -1 -3 -9 0 -16Z',fade(-17,13,'#fff198','#f48a28'),'#fff1ac',1.8)
   oval(-4.4,1,1.7,3.5,.43,'#ffffcc')
   star(8,-11,4+Math.sin(t*4),'#fff8cc')
  },Math.sin(t*2)*.07)
 }

 function scatter(x,y,t,color){
  for(let k=0;k<13;k++){
   const a=k*2.39,d=(24+9*(k%5))*Math.pow(t,.59)
   star(x+d*Math.cos(a),y+d*Math.sin(a)+26*t*t,1+(1-t)*6,rgb(color,1-t))
  }
 }
 function stem(p,t,alt=false){
  const n=Math.floor(p.x+p.y)
  layer(p.x,p.y,()=>{
   c.globalAlpha*=.9
   if(alt)c.scale(-1,1)
   ink('M-47 71 C-20 52 -27 25 -1 0 Q-19 32 -23 56 Q-7 50 0 45 Q-13 59 -28 63 L-35 72Z','#172338','#2b334a')
   ink('M-18 28 Q-26 25 -29 10 M-24 51 Q-9 49 -8 28',null,'#18283a',3)
   for(const [x,y,r] of [[-28,12,1.2],[-9,27,2.19],[-18,40,.52],[-1,43,2.76]]){
    layer(x,y,()=>ink('M0 0 Q-5 -13 -18 0 Q-11 8 0 0Z',n%2?'#35606a':'#306070','#13273b',1.5),r+.025*Math.sin(t+n))
   }
  },.05*Math.sin(n),.85)
 }
 function orchard(g,t,bg,fx={},calm=false){
  const time=calm?1.17:t
  c.save();c.lineCap='round';c.lineJoin='round'
  c.fillStyle='#202e4c';c.fillRect(0,0,W,H)
  if(bg?.naturalWidth){
   const z=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*z,h=bg.naturalHeight*z
   c.drawImage(bg,(W-w)*.5,(H-h)*.5,w,h)
  }
  c.fillStyle=fade(0,H,'#0c163813','#12193664');c.fillRect(0,0,W,H)
  if(g.course.index%3){
   c.fillStyle=['','#592f5826','#133b4a33'][g.course.index%3];c.fillRect(0,0,W,H)
  }
  for(let k=0;k<70;k++){
   const x=(k*137.647+13*Math.sin(k+time*.28)+W)%W,y=(k*47.128-time*(2+k%6)+H*100)%H
   const opacity=Math.max(.12,.6+.34*Math.sin(k+time*1.3))
   if(k%7===1)glow(x,y,10,pale,.36*opacity)
   if(k%8===0)star(x,y,4,rgb(pale,opacity))
   else round(x,y,.88+k%3*.29,rgb(pale,opacity))
  }
  // Shadow and foreground silhouettes move independently from the orchard sky.
  for(let k=0;k<17;k++){
   const x=k*74-48+Math.cos(time*.26)*10,y=685+Math.sin(k*3.5)*19
   layer(x,y,()=>{
    ink('M-79 72 Q-63 -12 -34 17 Q-36 -26 -11 -2 Q-2 -29 15 -9 Q44 -23 44 10 Q78 -10 82 47 L82 73Z','#0c1637c8')
   },0,.91)
  }
  const pts=g.course.pts,to=targets(g),ready=candidate(g),goal=exit(g)
  const location=(p,i)=>i===g.at?g.anchor:to.find(q=>q.i===i)||p
  const list=pts.map(location)
  for(let i=0;i<goal;i++){
   const p=list[i]
   if(i===g.at)continue
   const near=to.find(v=>v.i===i)
   if(!near)stem(p,time,i%2)
   if(i>g.at)for(const j of pts[i].next){
    const b=list[j]
    c.save();c.setLineDash([1,8]);line(p,b,i+1===j?'#fff3d457':'#f6a5c866',2);c.restore()
   }
  }
  let thread=list[0]
  for(const i of g.chain){
   const b=list[i]
   c.beginPath();c.moveTo(thread.x,thread.y)
   c.quadraticCurveTo((thread.x+b.x)/2,(thread.y+b.y)/2+31,b.x,b.y);finish(null,'#f7bda670',1.6)
   thread=b
  }
  for(let i=0;i<goal;i++)if(i!==g.at&&!to.some(q=>q.i===i))bloom(list[i],i<g.at?'past':'idle',time)
  if(g.at!==goal)lantern(list[goal],time,!!ready&&ready.i===goal)
  const a=g.anchor,at=position(g),r=radius(g),j=fx.jump||0
  const batAt=j>0&&g.last?{x:mix(at.x,g.last.x,j),y:mix(at.y,g.last.y,j)}:at
  if(g.phase==='won'){
   lantern(a,time,true)
   glow(a.x,a.y,168,'#ffce69',.6)
   bat({x:a.x-44,y:a.y-8},time,false,true,1.1,-.05)
   bat({x:a.x+44,y:a.y-7},time+.17,true,true,1.1,.06)
   for(let k=0;k<8;k++)star(a.x+Math.sin(k*2)*73,a.y+Math.cos(k*2)*68,6+Math.sin(time+k)*2,pale)
  }else{
   c.save();c.setLineDash([2.4,8.8]);round(a.x,a.y,r,null,'#fff1d797',1.8);c.restore()
   const dir=pts[g.at].dir
   for(const q of to){
    const w=g.course.window
    const from=point(a,r,q.angle-w),until=point(a,r,q.angle+w)
    c.beginPath();c.arc(a.x,a.y,r,(q.angle-w)*rad,(q.angle+w)*rad)
    finish(null,q.active?'#ffe298':'#fea7b2',6)
    for(const b of [from,until])round(b.x,b.y,4,pale)
    if(q.i!==goal)bloom(q,q.active?'catch':'aim',time)
   }
   const b=point(a,r,g.angle+dir*31)
   layer(b.x,b.y,()=>ink('M-9 -5 L0 0 L-9 5',null,pale,3),rad*(g.angle+dir*121))
   for(const p of nectar(g))drop(p,time)
   for(let k=1;k<7;k++){
    const pos=point(a,r,g.angle-dir*(k*5+6))
    round(pos.x,pos.y,3-k*.31,rgb('#ffe6c2',.65-k*.08))
   }
   const tint=ready?'#ffe28a':'#ffe6d7'
   line(a,batAt,'#2020456e',6)
   line(a,batAt,tint,2.5)
   for(let i=1;i<4;i++)round(mix(a.x,batAt.x,i*.25),mix(a.y,batAt.y,i*.25),2.6,pale)
   glow(a.x,a.y,45,rose,.57)
   round(a.x,a.y,26,'#24314c','#ffb39e',2)
   const odd=g.chain.length%2===1
   bat(a,time,odd,false)
   if(ready){
    glow(ready.x,ready.y,64,pale,.56)
    const above=ready.y>115
    const y=ready.y+(above?-61:68)
    layer(ready.x,y,()=>ink('M-8 -5 L0 2 L8 -5',null,'#fff6c1',3.8),above?0:pi)
    label('CATCH',ready.x,y+(above?-13:25),17,'#fff6be')
   }
   const p=batAt
   bat(p,time+.1,!odd,true,1.09,.23*Math.sin(g.angle*rad)*dir)
   if(fx.miss>0){
    const u=1-fx.miss
    round(p.x,p.y,41+22*u,null,rgb('#ff9281',fx.miss),3.4)
   }
  }
  if(!calm&&fx.spark>0)scatter(fx.x,fx.y,1-fx.spark,pale)
  if(!calm&&fx.honey>0)scatter(fx.hx,fx.hy,1-fx.honey,'#ffbf51')
  c.restore()
 }
 return {orchard,bat,drop,lantern}
}
