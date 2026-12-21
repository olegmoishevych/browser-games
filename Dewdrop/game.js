'use strict'
const $ = selector => document.querySelector(selector)
const canvas = $('canvas')
let ctx = canvas.getContext('2d')
const {sin,cos,PI,exp,min,max,abs} = Math
const clamp = (x,a,b) => min(b,max(a,x))
const random = i => abs(sin(i*75.123+19)*4251.53)%1
let width,height,scale,viewX,viewY
function resize(){
  const w=canvas.clientWidth, h=canvas.clientHeight
  const ratio=min(devicePixelRatio,2,2400/max(w,h))
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  scale=min(canvas.height/600,canvas.width/510)
  width=canvas.width/scale
  height=canvas.height/scale
}
resize()
window.addEventListener('resize',resize)

function paint(fill,stroke,line){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
}
function path(d,fill,stroke,line=2){
  const shape=new Path2D(d)
  if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke(shape)}
}
function oval(x,y,w,h,fill,stroke,line=2,angle=0){
  ctx.beginPath()
  ctx.ellipse(x,y,w,h,angle,0,2*PI)
  paint(fill,stroke,line)
}
function gradient(y,end,...colors){
  const g=ctx.createLinearGradient(0,y,0,end)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
}
function at(x,y,size,draw,angle=0){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.scale(size,size)
  draw()
  ctx.restore()
}
function artwork(w,h,draw,density=2){
  const sheet=document.createElement('canvas')
  sheet.width=w*density
  sheet.height=h*density
  const main=ctx
  ctx=sheet.getContext('2d')
  ctx.scale(density,density)
  ctx.lineCap=ctx.lineJoin='round'
  draw()
  ctx=main
  return (x,y)=>ctx.drawImage(sheet,x,y,w,h)
}
function flower(x,y,size,color){
  for(let i=0;i<5;i++){
    const a=i*2*PI/5
    oval(x+cos(a)*size,y+sin(a)*size,size*.85,size*.8,color)
  }
  oval(x,y,size*.75,size*.75,'#ffb728')
}
function bush(x,y,r,light,dark){
  const fill=gradient(y-r,y,light,dark)
  for(let i=0;i<5;i++){
    const a=i*.64+.3
    oval(x+cos(a)*r*.66,y-sin(a)*r*.55,r*.46,r*.5,fill)
  }
  for(let i=0;i<8;i++){
    oval(x+r*(random(i)-.5)*1.65,y-r*(.2+.5*random(i+3)),r*.06,r*.12,'#ecff8840',null,0,i)
  }
}
function vine(x,y,length,color){
  path('M'+x+' '+y+'q-9 '+length*.5+' 0 '+length,null,color,2.8)
  for(let i=11;i<length;i+=13){
    const side=i%2?1:-1
    oval(x-3+side*5,y+i,4.6,8,color,null,0,-side*.75)
  }
  oval(x,y+length,4.5,8,color)
}
const cloud=artwork(276,105,()=>{
  path('M25 99C-5 99-4 56 31 59Q39 24 79 39C103 -18 179 -4 189 50Q227 29 239 67C277 60 287 99 248 99Z',gradient(30,100,'#fffef2','#def9ff'))
  oval(116,98,106,5,'#d6f6ff')
  oval(239,101,26,2,'#edfcff')
})
const horizon=artwork(1200,550,()=>{
  for(let i=0;i<12;i++){
    const x=i*110,y=80+random(i)*175
    const color=gradient(y,520,'#59bfca','#a7ebdb')
    oval(x,y+250,85,250,color)
    bush(x,y+30,62,'#90ddbc','#5fc7c5')
    for(let j=0;j<5;j++)oval(x-47+random(j+i)*92,y+100+j*32,6,30,'#c5f8de40')
  }
  for(let i=0;i<17;i++){
    const x=i*75,y=355+sin(i*.86)*55
    oval(x,y+130,95,170,'#40b4ab')
    bush(x,y,85,'#6ad192','#27aa9e')
  }
  for(let i=0;i<22;i++)bush(i*59,530+sin(i)*29,110,'#31ae8d','#188184')
},1)
function background(t){
  ctx.fillStyle=gradient(0,height*.84,'#389ce7','#73d8fa','#d9f9df')
  ctx.fillRect(0,0,width,height)
  const sunX=width*.71-viewX*.035
  const glow=ctx.createRadialGradient(sunX,129,20,sunX,129,190)
  glow.addColorStop(0,'#fffabd9c')
  glow.addColorStop(1,'#fffac000')
  oval(sunX,129,190,190,glow)
  oval(sunX,129,45,45,'#fffbd0')
  for(let i=-1;i<width/300+2;i++){
    const offset=viewX*.1+t*4
    const j=i+Math.floor(offset/300)
    at(i*300-offset%300,80+random(j)*height*.27,.47+random(j+1)*.58,()=>cloud(0,0))
  }
  const horizonY=height*.38-viewY*.12
  for(let x=-(viewX*.24)%1200;x<width;x+=1200)horizon(x,horizonY)
  ctx.fillStyle='#188184'
  if(height>horizonY+550)ctx.fillRect(0,horizonY+549,width,height-horizonY-548)
  for(let i=0;i<26;i++){
    const x=((random(i)*width+t*(6+i%5)-viewX*.46)%width+width)%width
    oval(x,random(i+2)*height+sin(t+i)*13,2,2,'#ffffbcba')
  }
}
function tree(){
  path('M-10 545C134 398 30 221 40 -20H-100V545Z','#125350')
  path('M-60 450Q81 341 17 152Q-4 286 -60 313Z','#24725b')
  path('M21 259Q118 252 165 84Q137 204 8 208Z','#125350')
  for(let i=0;i<6;i++)vine(54+i*43,-8,62+random(i)*110,'#126152')
  for(let i=0;i<9;i++){
    bush(285-i*38,-37+i*9,62+i*5,'#139566','#105d50')
    bush(250-i*38,-53+i*9,69+i*4,'#8ce543','#20ae54')
  }
  for(let i=0;i<6;i++)flower(28+i*35,32-i*8,5,'#ff8d81')
}
const treeArt=artwork(440,580,()=>at(75,10,1,tree))
function mushroom(x,y,s){
  at(x,y,s,()=>{
    oval(0,-10,7,15,'#ffeab4','#874526',2)
    path('M-20 -14C-28 -24 -9 -43 0 -42C16 -42 29 -16 19 -13Q0 -8 -20 -14Z',gradient(-42,-12,'#ff9963','#ed3f3a'),'#973731',2)
    oval(-7,-31,5,4,'#fff6ce')
    oval(11,-23,4,4,'#fff6ce')
  })
}
function islandArt(w,seed,base){
  const depth=base?305:112
  return artwork(w+80,depth+210,()=>{
    ctx.translate(40,100)
    for(let i=0;i<w/44;i++){
      const x=21+i*43
      if(random(i+seed)>.54)bush(x,1,19+random(i+1)*29,'#a1ec42','#169947')
      if(i%4===1)mushroom(x+3,1,.54+random(i)*.43)
      if(i%3===0)flower(x,-10,5,'#fff6c7')
      if(i%3===2)vine(x,39,54+random(i)*88,'#11644a')
    }
    const d='M0 19 Q0 3 18 3 H'+(w-18)+'Q'+w+' 5 '+w+' 22 L'+(w-13)+' '+(depth-45)+'Q'+(w-22)+' '+depth+' '+w*.55+' '+depth+'Q23 '+depth+' 13 '+(depth-41)+'Z'
    path(d,gradient(0,depth,'#27815b','#10574d','#0b4246'),'#103f42',4)
    ctx.save()
    ctx.clip(new Path2D(d))
    for(let i=0;i<w*depth/600;i++){
      const x=random(i+seed)*w,y=30+random(i+12)*depth
      oval(x,y,5+random(i+2)*14,6+random(i+4)*12,i%2?'#052e383b':'#58bb7222',null,0,i)
    }
    ctx.restore()
    const n=Math.ceil(w/41),step=w/n
    let edge='M-3 14Q-4 0 11 0H'+(w-11)+'Q'+(w+5)+' 0 '+(w+3)+' 17'
    for(let i=n;i>0;i--){
      const x=(i-1)*step
      edge+=' Q'+(x+step*.5)+' '+(35+random(i+seed)*25)+' '+x+' 19'
    }
    edge+='Z'
    at(0,8,1,()=>path(edge,'#137848','#0a563d',4))
    path(edge,gradient(0,32,'#cffe53','#71db23','#39b32c'),'#248b2c',3)
    path('M8 6H'+(w-8),null,'#deff69',5)
    for(let i=0;i<w-10;i+=11){
      const x=i+6
      oval(x,2,3,5+random(i+seed)*6,'#c5fc4b',null,0,random(i)*1.55-.65)
      oval(x,12+random(i)*8,3,2,'#efff795c')
    }
  })
}

const islands=[
  [-150,500,650],[530,263,235],[838,175,226],[1136,274,221],
  [1430,370,242],[1710,147,240],[2020,47,218],[2300,-45,226],
  [2580,-265,228],[2880,-345,190],[3140,-318,405]
].map(([x,y,w],i)=>({x,y,w,draw:islandArt(w,i*12,!i)}))
const leaves=[
  {x:403,ground:islands[0]},{x:1590,ground:islands[4]},{x:2440,ground:islands[7]}
]
const flags=[{x:170,y:500},{x:940,y:175},{x:1835,y:147},{x:2700,y:-265}]
const drops=[
  [249,465],[307,465],[401,370],[427,283],[444,205],[551,177],
  [649,226],[714,226],[801,112],[883,139],[1007,139],
  [1101,159],[1184,236],[1289,236],[1394,260],[1484,333],
  [1589,239],[1620,112],[1745,60],[1898,109],[1984,-7],
  [2111,9],[2190,9],[2267,-104],[2356,-82],[2442,-206],
  [2578,-341],[2845,-398],[2990,-382],[3216,-356]
].map(([x,y])=>({x,y,got:false}))
const ballArt=artwork(60,60,()=>{
  const g=ctx.createRadialGradient(23,16,1,30,29,24)
  g.addColorStop(0,'#ff9c73')
  g.addColorStop(.4,'#ff5137')
  g.addColorStop(.8,'#f51c2b')
  g.addColorStop(1,'#ac1330')
  oval(30,30,22,22,g,'#722036',3)
  path('M13 36Q28 53 46 39Q28 60 13 36','#ff6060')
  oval(23,18,6,4,'white',null,0,-.58)
  oval(16,26,2,2,'#ffeddb')
})
const dropArt=artwork(48,54,()=>{
  path('M24 6C21 10 8 23 8 31a16 16 0 0 0 32 0Q40 22 24 6',gradient(8,47,'#fff49b','#ffdc33','#ff910e'),'#ac6010',2.6)
  path('M11 30Q23 54 37 30Q35 44 24 44Q12 44 11 30','#ffea67')
  oval(19,24,3.5,6,'white',null,0,.52)
  oval(15,32,1.6,1.6,'white')
})
function leaf(){
  path('M-6 4Q-3 -16 -22 -21L-13 -29Q10 -22 7 4','#64cb2a','#13582b',3)
  path('M-58 -22Q-14 -68 60 -26Q37 -26 10 -16Q-25 -4 -58 -22Z',gradient(-43,-12,'#dbff50','#71dc18','#2bb733'),'#146833',3)
  path('M-45 -26Q-7 -52 46 -30',null,'#edff80',4)
  path('M-45 -23Q-16 -21 25 -29',null,'#339b24',2)
}
function sign(){
  path('M-5 0L-7 -76H6L7 0Z','#a76432','#663f26',3)
  path('M-37 -75H15V-84L47 -58L15 -32V-41H-37Z',gradient(-80,-38,'#ffcd67','#d78937'),'#7c4825',4)
  path('M-24 -58H24M12 -68L24 -58L12 -48',null,'#fff6b0',7)
}
function arch(t){
  path('M-61 0V-73A61 61 0 0 1 61 -73V0',gradient(-145,0,'#fffa9b99','#fffed266'),'#105f4d',20)
  path('M-61 0V-73A61 61 0 0 1 61 -73V0',null,'#6cb538',12)
  for(let i=0;i<9;i++){
    const a=i*PI/8
    flower(cos(a)*61,-73-sin(a)*61,9,i%2?'#fffac5':'#ff7564')
  }
  at(0,-70+sin(t*3)*5,1.35,()=>dropArt(-24,-27))
}
let audio,muted=false
function enableAudio(){
  if(muted||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
}
function tone(from,to,length=.16){
  if(!audio||muted)return
  const osc=audio.createOscillator(),volume=audio.createGain(),now=audio.currentTime
  osc.frequency.setValueAtTime(from,now)
  osc.frequency.exponentialRampToValueAtTime(to,now+length)
  volume.gain.setValueAtTime(.001,now)
  volume.gain.exponentialRampToValueAtTime(.1,now+.014)
  volume.gain.exponentialRampToValueAtTime(.001,now+length)
  osc.connect(volume).connect(audio.destination)
  osc.start()
  osc.stop(now+length)
}
const dialog=$('dialog'),keys=new Set(),touches=new Map()
const player={radius:22}
let checkpoint,score,elapsed,started,won,buffer,grace,animation=0,particles=[]
function refreshCount(){
  $('#count').textContent=score+' / '+drops.length
}
function clock(){
  const seconds=Math.floor(elapsed)
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function cameraX(){return clamp(player.x-width*.36,0,max(0,3545-width))}
function cameraY(){
  const feet=player.y+player.radius
  const startOffset=clamp((feet-370)/130,0,1)
  const framing=height>width ? .72 : .81
  return feet-height*(.68+(framing-.68)*startOffset)
}
function spawn(){
  const flag=flags[checkpoint]
  Object.assign(player,{x:flag.x,y:flag.y-22,vx:0,vy:0,grounded:true,squish:0})
  buffer=0
  grace=.13
  viewX=cameraX()
  viewY=cameraY()
}
function reset(){
  checkpoint=score=elapsed=0
  started=won=false
  particles=[]
  for(const d of drops)d.got=false
  for(const l of leaves)l.pulse=0
  spawn()
  refreshCount()
  $('#time').textContent=clock()
  $('footer').style.opacity=1
}
function clearInput(){
  keys.clear()
  touches.clear()
  buffer=0
  for(const button of $('nav button'))button.classList.remove('down')
}
function showMenu(){
  clearInput()
  $('h1').textContent=won?(score===drops.length?'Все капли собраны!':'Финиш!'):'Пауза'
  $('p').textContent='Капли '+score+' / '+drops.length+' · '+clock()
  $('#resume').style.display=won?'none':'block'
  dialog.showModal()
}
function resume(){
  dialog.close()
  document.activeElement.blur()
}
function togglePause(){
  if(won)return
  if(dialog.open)resume()
  else showMenu()
}
function press(key){
  enableAudio()
  if(key==='Space'||key==='KeyW'||key==='ArrowUp')buffer=.16
  started=true
  $('footer').style.opacity=0
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='KeyP'||e.code==='Escape'){
    e.preventDefault()
    togglePause()
    return
  }
  if(dialog.open||!['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowUp','KeyW','Space'].includes(e.code))return
  e.preventDefault()
  keys.add(e.code)
  press(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
for(const button of $('nav').children){
  const key=button.dataset.key
  button.onpointerdown=e=>{
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,key)
    button.classList.add('down')
    press(key)
  }
  button.onlostpointercapture=e=>{
    touches.delete(e.pointerId)
    if(!Array.from(touches.values()).includes(key))button.classList.remove('down')
  }
}
window.onblur=()=>{
  if(started&&!dialog.open)showMenu()
  else clearInput()
}
$('#sound').onclick=e=>{
  muted=!muted
  e.currentTarget.classList.toggle('off',muted)
  e.currentTarget.setAttribute('aria-pressed',String(!muted))
  e.currentTarget.blur()
  enableAudio()
  tone(480,720)
}
$('#pause').onclick=togglePause
dialog.oncancel=e=>e.preventDefault()
$('#resume').onclick=resume
$('#restart').onclick=()=>{reset();resume()}

function burst(x,y,color){
  for(let i=0;i<11;i++){
    particles.push({x,y,vx:cos(i*2.4)*78,vy:sin(i*2.4)*88-55,life:.48,color})
  }
}
const gravity=810
function spring(leaf){
  leaf.pulse=.45
  const compression=max(0,player.y+player.radius-(leaf.ground.y-35))
  player.vy=-Math.sqrt(700**2+2*gravity*compression)
  player.grounded=false
  player.squish=-.18
  grace=buffer=0
  burst(player.x,player.y+20,'#e6ff72')
  tone(210,830,.31)
}
function move(dt){
  const p=player
  const held=key=>keys.has(key)||(touches.size>0&&Array.from(touches.values()).includes(key))
  const dir=Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'))
  p.vx+=(dir*178-p.vx)*(1-exp(-dt*(dir?10:14)))
  p.x=clamp(p.x+p.vx*dt,28,3515)
  const feet=p.y+p.radius
  grace=p.grounded ? .13 : max(0,grace-dt)
  if(buffer>0&&grace>0){
    p.vy=-460
    grace=buffer=0
    tone(260,450)
  }
  buffer=max(0,buffer-dt)
  p.vy=min(655,p.vy+gravity*dt)
  p.y+=p.vy*dt
  p.grounded=false
  p.squish*=exp(-dt*13)
  if(p.vy<0)return
  for(const l of leaves){
    const top=l.ground.y-35
    if(abs(p.x-l.x)<46&&feet<=l.ground.y+1&&p.y+p.radius>=top){
      spring(l)
      return
    }
  }
  for(const platform of islands){
    if(p.x<platform.x-5||p.x>platform.x+platform.w+5)continue
    if(feet<=platform.y+.01&&p.y+p.radius>=platform.y){
      if(p.vy>200)p.squish=.18
      p.y=platform.y-p.radius
      p.vy=0
      p.grounded=true
      break
    }
  }
}
function update(dt){
  animation+=dt
  if(!started){viewX=cameraX();viewY=cameraY();return}
  elapsed+=dt
  for(const leaf of leaves)leaf.pulse=max(0,leaf.pulse-dt)
  move(dt)
  const p=player
  for(const d of drops){
    if(d.got||Math.hypot(d.x-p.x,d.y-p.y)>42)continue
    d.got=true
    score++
    refreshCount()
    burst(d.x,d.y,'#ffef62')
    tone(610,930+score%4*90)
  }
  for(const [i,flag] of flags.entries()){
    if(i>checkpoint&&p.x>=flag.x&&p.y<flag.y){
      checkpoint=i
      burst(flag.x,flag.y-60,'#fffccc')
      tone(380,940,.4)
    }
  }
  for(const s of particles){
    s.x+=s.vx*dt
    s.y+=s.vy*dt
    s.vy+=260*dt
    s.life-=dt
  }
  particles=particles.filter(s=>s.life>0)
  const floor=flags[checkpoint].y+(checkpoint===1?195:0)
  if(p.y>floor+160){
    tone(340,120,.32)
    spawn()
    return
  }
  viewX+=(cameraX()-viewX)*(1-exp(-dt*5.5))
  const targetY=min(floor-height*.59,cameraY()+min(82,max(0,-p.vy*.2)))
  viewY+=(targetY-viewY)*(1-exp(-dt*(p.grounded?4:3.3)))
  if(p.x>=3400&&p.grounded){
    won=true
    tone(420,1360,.7)
    showMenu()
  }
}
function draw(){
  const t=animation,p=player
  ctx.setTransform(scale,0,0,scale,0,0)
  ctx.lineJoin=ctx.lineCap='round'
  background(t)
  ctx.save()
  ctx.translate(-viewX,-viewY)
  treeArt(-75,viewY-10)
  for(const island of islands){
    if(island.x>viewX+width+40||island.x+island.w<viewX-40)continue
    island.draw(island.x-40,island.y-100)
  }
  at(78,499,.84,sign,-.06)
  at(1207,273,.82,sign,.05)
  at(3400,-318,1,()=>arch(t))
  for(const [i,f] of flags.entries()){
    if(!i)continue
    at(f.x,f.y,1,()=>{
      path('M0 0V-91',null,'#785334',6)
      oval(0,-92,6,6,'#ffe579','#986734')
      const wave=sin(t*3)*4
      path('M3 -87Q22 '+(-92+wave)+' 49 -80L35 -67L49 -54Q21 '+(-65+wave)+' 3 -58Z',i<=checkpoint?'#12bda6':'#ff6053','#99452c',2)
      flower(18,-73,4,'white')
    })
  }
  for(const l of leaves){
    const bounce=l.pulse*sin(l.pulse*26)
    at(l.x,l.ground.y-2,1,()=>{
      ctx.scale(1-bounce*.19,1+bounce*.55+sin(t*2)*.04)
      leaf()
    })
  }
  for(const d of drops){
    if(d.got||d.x<viewX-40||d.x>viewX+width+40)continue
    const phase=t*2.3+d.x*.015
    at(d.x,d.y+sin(phase)*4,1,()=>{
      oval(0,0,24,24,'#fff8a42e')
      dropArt(-24,-27)
      at(15,-14,.7+.29*sin(phase*1.8),()=>path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9','white'))
    })
  }
  for(const ground of islands){
    const distance=ground.y-p.y-22
    if(p.x>=ground.x&&p.x<ground.x+ground.w&&distance>=0&&distance<150){
      oval(p.x,ground.y+1,21-distance*.08,4,'#16483063')
    }
  }
  at(p.x,p.y+22*p.squish,1,()=>{
    ctx.scale(1+p.squish,1-p.squish)
    ballArt(-30,-30)
  },p.vx*.00065)
  for(const s of particles)oval(s.x,s.y,s.life*8,s.life*8,s.color)
  ctx.restore()
  if($('#time').textContent!==clock())$('#time').textContent=clock()
}
reset()
let last=performance.now()
function frame(now){
  let dt=min(.05,(now-last)/1000)
  last=now
  if(!dialog.open){
    while(dt>0){
      const step=min(dt,1/120)
      update(step)
      dt-=step
      if(won)break
    }
    draw()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
