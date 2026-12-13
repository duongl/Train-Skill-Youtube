import * as T from './three.module.min.js'
export const {sin,cos,PI}=Math, V=T.Vector3
export function at(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function group(p,...xyz){return at(p,new T.Group(),...xyz)}
const mats=new Map(), unit=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,20,14),tube=new T.CylinderGeometry(.5,.5,1,32)
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export function mesh(p,geo,col,x,y,z,w,h,d){
 if(typeof col==='string'&&!mats.has(col))mats.set(col,new T.MeshPhongMaterial({color:col,shininess:22,specular:0x17151b}))
 const o=at(p,new T.Mesh(geo,mats.get(col)||col),x,y,z)
 o.scale.set(w,h,d);o.receiveShadow=true;o.castShadow=true;return o
}
export const box=(p,...a)=>mesh(p,unit,...a),ball=(p,...a)=>mesh(p,sphere,...a),cyl=(p,...a)=>mesh(p,tube,...a)
const font = await new FontFace('FilmVN','url(./BeVietnamPro-Black.ttf)',{weight:'900'}).load()
document.fonts.add(font)
export function fit(c,text,w,h,px){
 const words=text.normalize('NFC')
 c.textAlign='center';c.textBaseline='alphabetic'
 do{
  c.font='900 '+px+'px FilmVN'
  const m=c.measureText(words),up=m.actualBoundingBoxAscent,down=m.actualBoundingBoxDescent
  if(m.width<=w && up+down<=h)return [words,(up-down)*.5]
 }while(--px>0)
 throw Error('Text overflow '+words)
}
const labels=new Map()
export function label(p,text,x,y,z,w,h,bg='#142743',ink='#fff5ca'){
 const k=[text,bg,ink,w/h].join('|')
 if(!labels.has(k))labels.set(k,new T.MeshBasicMaterial({map:paint(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(10,10,W-20,H-20)
 c.fillStyle=ink;const [words,y]=fit(c,text,W-72,H*.76,Math.floor(H*.62));c.fillText(words,W/2,H/2+y)})}))
 const o=box(p,labels.get(k),x,y,z,w,h,.025);o.userData.label=text;o.userData.ink=ink;o.userData.bg=bg;o.castShadow=false;return o
}
const faces={}
function face(mood,blink,old,talk=false){
 const k=mood+blink+old+talk
 if(faces[k])return faces[k]
 const map=paint(512,404,c=>{
 const ink='#211323'
 function oval(x,y,a,b,f,s=0){c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=f;c.fill();if(s){c.strokeStyle=ink;c.lineWidth=s;c.stroke()}}
 function arc(x,y,a,b,u,v,d){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);c.strokeStyle=ink;c.lineWidth=d;c.lineCap='round';c.stroke()}
 for(let j of [-1,1]){
 const x=256+j*99,s=mood==='wow',sad=mood==='sad',g=mood==='grin'
 oval(x+j*41,258,49,18,'#fc6d4c70')
 if(blink)arc(x-46,201,x,213,x+46,201,12)
 else{
 if(mood==='calm'){
  c.save();c.beginPath();c.rect(x-75,157,150,121);c.clip()
  oval(x,181,62,71,'white',7)
  oval(x-j*9,175,17,42,ink)
  c.restore();arc(x-62,156,x,165,x+62,156,9)
 }else{
 oval(x,183,s?72:61,s?80:64,'white',7)
 oval(x-j*8,188,s?14:24,s?31:41,ink)
 oval(x-j*8-6,169,7,10,'white')
 }
 if(old)oval(x,197,80,75,'#ffffff11',5)
 }
 arc(x-j*50,sad?65:95,x,65,x+j*55,sad?109:g?93:63,11)
 }
 if(talk){oval(256,307,47,29,ink);oval(256,321,27,9,'#ff7580')}
 else if(mood==='grin'){arc(188,284,260,377,333,275,10);arc(324,264,338,269,344,287,6)}
 else if(mood==='wow'){arc(208,321,221,274,257,302,10);arc(257,302,288,330,300,297,10)}
 else if(mood==='sad')arc(197,330,256,276,315,330,10)
 else arc(210,308,241,332,304,297,9)
 })
 return faces[k]=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}
const colors={
 boy:['#182745','#e4eeff','#ffcc91','#26355b','hero'],kid:['#159bfc','#e4eeff','#ffcd7a','#223971','hero'],
 gran:['#bb3050','#dddce6','#ffd69b','#532141'],young:['#c33743','#42233a','#ffd69b','#522140'],
 driver:['#008782','#432a25','#edac67','#202642']}
// A tapered sweep, with a curved spine so the fringe reads in silhouette.
function lock(head,color,x,y,z,dx,dy,dz,width){
 const geo=new T.CylinderGeometry(.015,width,1,12,9)
 const pos=geo.attributes.position
 for(let n=0;n<pos.count;n++){
  const t=pos.getY(n)+.5
  const bulge=Math.min(1.16,Math.sqrt(t*6+.015))
  const rise=t-.21*(1-t)**5
  pos.setXYZ(n,pos.getX(n)*bulge+dx*t*t,dy*rise+.14*dx*pos.getX(n),
              pos.getZ(n)*bulge*Math.sign(dy)+dz*t)
 }
 geo.computeVertexNormals()
 mesh(head,geo,color,x,y,z,1,1,1).userData.lock={dx,dy,dz,width}
}
function hairdo(head,torso,style,hair,coat){
 const silver=['#a7bad7',hair,'#f9fbff','#ceddf5']
 if(style==='hero'){
  ball(head,silver[0],0,.77,-.14,2.07,1.18,2)
  for(let n=0;n<13;n++){
   const a=n*2*PI/13,x=.7*cos(a),z=.6*sin(a)
   lock(head,silver[n%4],x,.66,z,.52+x*.15,.64+.27*sin(n*5),-.58+z*.44,.43)
  }
  for(let j=-2;j<=2;j++){
   lock(head,silver[(j+4)%4],j*.29,.89,.02,.53,.98-.06*Math.abs(j),-.6,.42)
   lock(head,silver[(j+5)%4],j*.32,.97,.58,-.31,-.54+.095*sin(j*2),.345,.297)
  }
  for(let j of [-1,1]){
   cyl(head,'#16192e',j*.969,-.02,0,.72,.29,.72).rotation.z=PI/2
   cyl(head,'#55f1f3',j*1.12,-.02,0,.51,.07,.51).rotation.z=PI/2
   cyl(head,'#21204b',j*1.165,-.02,0,.36,.07,.36).rotation.z=PI/2
   box(torso,'#28cfe5',j*.79,.81,.509,.095,1.56,.05)
   box(torso,'#3165be',j*.4,.48,.52,.48,.08,.069).rotation.z=.27*j
  }
  box(torso,'#4793a6',0,.8,.517,.063,1.54,.065)
  for(const j of [-1,1]){
   box(torso,'#070d25',j*.48,1.49,.551,.67,.33,.14).rotation.z=j*.58
   box(torso,'#6df5fd',j*.48,1.42,.627,.65,.052,.034).rotation.z=j*.58
  }
  box(torso,'#bdd9ea',0,1.06,.602,.12,.21,.055)
  box(torso,'#12203c',0,.08,0,1.88,.22,1.045)
  return
 }
 if(style==='elder'){
  ball(head,hair,0,.71,-.28,2.03,.72,1.67)
  for(let j of [-1,1]){
   ball(head,hair,j*.82,.45,0,.48,.94,1.07)
   ball(head,'#f6efe7',j*.162,-.245,.862,.39,.12,.098).rotation.z=-j*.27
  }
  for(let y of [.36,.75,1.15])ball(torso,'#facb63',0,y,.51,.14,.14,.08)
  box(torso,'#194555',.54,1,.51,.47,.36,.05)
  return
 }
 ball(head,hair,0,.76,-.15,2.2,.92,2)
 ball(head,hair,0,.16,-.49,2.09,1.88,1.38)
 for(let j of [-1,1]){
  ball(head,hair,j*.9,style==='long'?-.49:.04,.14,.45,style==='long'?2.59:1.53,1.02)
  if(style==='twins'){
   ball(head,hair,j*1.1,.45,-.31,.7,.87,.75)
   ball(head,'#ffcb49',j*.96,.48,.12,.31,.28,.27)
  }
 }
 for(let i=0;i<6;i++)ball(head,hair,-.75+i*.3,.71+.1*sin(i),.6,.52,.57,.64).rotation.z=.58
 if(style==='bob'){
  for(const dy of [0,.16])box(head,'#ffdf55',.77,.46+dy,.74,.39,.073,.16).rotation.z=.42
 }
 ball(torso,'#fff2cb',0,1.36,.477,.92,.66,.12)
 ball(torso,coat,0,1.49,.524,.8,.58,.11)
 box(torso,'#fff2cd',0,.28,.51,1.78,.12,.07)
}
const fabrics=new Map()
function fabric(base){
 if(!fabrics.has(base)){
  const map=paint(512,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,512)
   const shade=c.createLinearGradient(0,0,512,56)
   for(const [x,col] of [[0,'#0306179a'],[.05,'#ffffff18'],[.21,'#000b2914'],[.7,'#ffffff1c'],[.93,'#06122742'],[1,'#00041590']])shade.addColorStop(x,col)
   c.fillStyle=shade;c.fillRect(0,0,512,512)
   for(let i=-512;i<512;i+=4){
    c.strokeStyle='#ffffff11';c.beginPath();c.moveTo(i,0);c.lineTo(i+512,512);c.stroke()
   }
   for(let j of [1,-1]){
    c.save();if(j<0){c.translate(512,0);c.scale(-1,1)}
    c.fillStyle='#060d2650'
    for(let n=0;n<4;n++){
     let y=285+54*n;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(48,y-8,124+n*15,y-38);c.lineTo(0,y+11);c.fill()
    }
    c.strokeStyle='#ffffff69';c.lineWidth=3;c.setLineDash([7,6]);c.strokeRect(16,13,480,486);c.restore()
   }
  })
  const m=new T.MeshPhongMaterial({map,shininess:9,specular:0x111522})
  m.userData.base=base;m.userData.fabric=true;fabrics.set(base,m)
 }
 return fabrics.get(base)
}
export function makeCast(root,cast){
 const roster={}
 const presets=cast||Object.fromEntries(Object.entries(colors).map(([id,[coat,hair,skin,pants,style]])=>[id,{coat,hair,skin,pants,style}]))
 for(const [id,{coat,hair,skin,pants,style}] of Object.entries(presets)){
 const g=group(root),kid=id==='kid'||style==='twins',grand=['gran','young'].includes(id)||style==='bun',cap=id==='driver'||['driver','cap'].includes(style)
 const glasses=grand||style==='elder'
 g.scale.setScalar(kid?.69:1)
 const torso=group(g,0,1.66,0),head=group(torso,0,2.48,0),arms=[],legs=[]
 box(torso,fabric(coat),0,.86,0,1.82,1.73,.97)
 box(torso,pants,0,.07,0,1.84,.14,1)
 if(style&&!cap&&!grand){
 hairdo(head,torso,style,hair,coat)
 }else if(!cap&&!grand){
 ball(torso,coat,0,1.52,-.34,2.06,.7,1.1)
 box(torso,'#00479c',0,.41,.51,1.19,.45,.07)

 }else if(grand){
 box(torso,'#ffdda2',0,.65,.51,1.37,1.23,.09)
 box(torso,'#db4e40',0,.45,.576,.9,.38,.05)
 }else box(torso,'#122949',.41,1.07,.512,.55,.1,.04)
 cyl(torso,skin,0,1.70,0,1.02,.44,.94)
 cyl(head,skin,0,0,0,1.83,1.5,1.73)
 for(let j of [-1,1])ball(head,skin,0,j*.66,0,1.83,.36,1.73)
 const eyes=mesh(head,new T.CylinderGeometry(.934,.934,1.41,48,1,true,-1.14,2.28),face('calm',false,glasses),0,0,0,1,1,.959);eyes.castShadow=false;eyes.userData.eyes=true
 for(let j of [-1,1]){
 const leg=group(g,j*.456,1.68,0);legs.push(leg)
 box(leg,fabric(pants),0,-.77,0,.9,1.58,.93)
 box(leg,grand?'#6a332b':'#111d38',0,-1.44,.055,.92,.37,1.07)
 for(let k=0;k<3;k++)box(leg,'#afc7da',0,-1.32-k*.065,.595,.46,.032,.027).rotation.z=.14*(k%2?1:-1)
 box(leg,'#94aecc',0,-1.61,.055,.94,.14,1.1)
 const arm=group(torso,j*1.34,1.35,0);arms.push(arm)
 box(arm,fabric(coat),0,-.25,0,.85,1.27,.95)
 box(arm,grand?'#f6af63':'#e6f6ff',0,-.81,0,.87,.16,.96)
 box(arm,skin,0,-1.135,0,.835,.5,.9)
 if(grand)box(torso,'#ffe5b7',j*.56,1.48,.51,.16,.5,.08)
 else if(!cap&&style!=='hero')box(torso,'#ffefdf',j*.23,1.4,.525,.047,.5,.048).rotation.z=j*.16
 else if(cap)box(torso,'#f8be41',j*.62,1.66,.5,.42,.1,.09)
 }
 if(cap){
 cyl(head,style==='cap'?coat:'#19334b',0,.756,0,2.05,.42,2)
 box(head,'#182539',0,.6,.83,1.94,.11,.98)
 box(head,'#e3b563',0,.71,1.01,1.13,.05,.051)
 }else if(!style||grand){
 ball(head,hair,0,.83,-.1,2.16,.9,2.03)
 if(grand){ball(head,hair,0,1.27,-.35,.99,.87,1);ball(head,hair,0,.18,-.48,2.03,1.67,1.25)}
 for(let i=0;i<14;i++){
 const a=i*PI/7,x=.77*sin(a),z=.73*cos(a)
 const c=grand?hair:['#eb4c10','#ff6718','#ff8623'][i%3]
 const curl=ball(head,c,x,.8+.11*sin(i*4),z,.63,grand?.65:.83,.63)
 curl.rotation.z=.35+.18*sin(i)
 }
 if(!grand)for(let j of [-1,1]){
 cyl(head,'#102743',j*.97,-.02,0,.79,.31,.79).rotation.z=PI/2
 cyl(head,'#ffaf25',j*1.14,-.02,0,.54,.09,.54).rotation.z=PI/2
 }
 }
 if(style==='hero')for(const a of arms)box(a,'#40dcf0',0,-.52,0,.87,.12,.97)
 roster[id]={g,head,torso,arms,legs,kid,emote:(m,b,talk)=>{eyes.material=face(m,b,glasses,talk);eyes.userData.mood=m;eyes.userData.talking=!!talk;eyes.userData.blink=b}}
 }
 return roster
}
export function act(r,motion,mood,t,dt,beat,side,angle){
 const run=motion==='run',wave=motion==='wave',idle=sin(t*4),step=sin(12*dt),reach=['reach','point','shake'].includes(motion)
 r.g.visible=true;r.g.rotation.y=angle+.065*sin(dt*3)
 r.g.position.set(side,run?.21*Math.abs(step):0,run?-2.8*Math.exp(-2.9*dt):0)
 r.torso.rotation.x=run?.19:.025*idle
 r.torso.position.y=1.66+.037*idle
 r.head.rotation.set(.055*sin(6*t)+(motion==='look'?.22:0)-beat*.18,.11*sin(3*t)+.14*angle,.066*cos(4*t)+beat*.12)
 r.emote(mood,t%3.17<.102&&dt>.17)
 r.legs.forEach((l,i)=>{
 const j=i*2-1,a=r.arms[i]
 if(motion==='sit'){
 r.g.position.y=-.56
 l.rotation.x=-1.06-.13*sin(5*t+i)
 }else l.rotation.x=run?j*.74*step:.035*j*idle
 a.rotation.x=motion==='hide'?.96:run?-l.rotation.x:reach?(-1.16+.1*sin(t*5)-.34*beat):-.19+j*.15*idle
 a.rotation.z=reach?-j*.29:wave&&!i?-2.17+.35*sin(dt*10):j*(.09+.06*cos(4*t)+.15*beat)
 })
}
