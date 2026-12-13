import * as T from './three.module.min.js'
import {makeCast,act,at,PI,sin,cos} from './cast.js'
import {buildSets,props} from './sets.js'

const root=new T.Scene(),cam=new T.PerspectiveCamera(42,9/16,.12,110)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.setSize(1080,1920)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const {lines,cast,signs}=await (await fetch('shots.json')).json()
const stage=buildSets(root,signs),actors=makeCast(root,cast),items=props(root,signs)
const ambient=at(root,new T.HemisphereLight(0xfff4ed,0xbfb2e1,1.7))
const key=at(root,new T.DirectionalLight(0xffedd4,2.1),5,9,6)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:30})
key.shadow.mapSize.set(1024,1024)
key.shadow.bias=-.00035;key.shadow.normalBias=.018
at(root,new T.DirectionalLight(0xffb779,1.65),-4,5,-5)
const glow=at(root,new T.PointLight(0x33ffff,0,6),0,3,1.8)
const screen=document.createElement('canvas');screen.width=1080;screen.height=1920
const c=screen.getContext('2d',{alpha:false})
const shade=c.createRadialGradient(540,870,370,540,910,1170)
shade.addColorStop(0,'#110c2600');shade.addColorStop(1,'#15052865')

function compose(t,layouts=false){
 const line=lines.findLast(l=>l.start<=t)||lines[0]
 const {action,face,light,start,end,index:i,hit}=line
 const dt=t-start,u=dt/Math.max(.1,end-start),e=t-hit,jump=e>=0&&!!line.cue
 const actor=jump&&line.afterActor||line.actor,set=jump&&line.afterSet||line.set,prop=!jump&&line.before||line.prop
 const beat=e<0?0:Math.exp(-4*e)*sin(10*e), night=light==='night',flash=light==='memory'
 const duo=!(jump&&line.afterActor)&&actor!==action&&actors[action],run=action==='run',kid=actors[actor].kid
 const dir=i%2?1:-1
 stage.town.visible=set==='road'||set==='stop'
 stage.stop.visible=set==='stop'
 stage.room.visible=set==='inside';stage.shop.visible=set==='shop'
 stage.bus.position.x=prop==='bus'?Math.max(0,10-10*dt):prop==='glow'?Math.max(0,e*10):0
 root.background=new T.Color(night?'#172950':flash?'#ffd47d':'#47aff9')
 root.fog=new T.FogExp2(night?0x172655:flash?0xf5a266:0x57cbf9,night?.025:.014)
 key.color.set(flash?'#ffcd8d':night?'#ecedff':'#fff5dd')
 ambient.color.set(night?'#b2caff':'#fff6e9')
 key.intensity=night?2.42:2.31
 ambient.intensity=night?1.55:1.74
 glow.intensity=prop==='glow'?7:prop==='box'?1+2*Math.abs(beat):0
 for(const a of Object.values(actors))a.g.visible=false
 const sx=duo?-1.46:prop==='pile'?-1.42:0
 act(actors[actor],duo?'look':action,face,t,dt,beat,sx,duo?.47:dir*.18)
 if(duo)act(duo,'look',face==='wow'?'calm':'grin',t+.57,dt,beat,1.46,-.57)
 const extras=line.crowd||[]
 extras.forEach((id,n)=>{
  const r=actors[id],side=n%2?1:-1
  act(r,n%2?'look':'wave','calm',t+n*.51,dt,0,side*((duo?4.55:2.86)+.2*sin(dt+n)),-side*.53)
  r.g.position.z=-1.68-Math.floor(n/2)*1.5
  r.g.scale.setScalar((r.kid?.69:1)*.78)
 })
 for(const role of [actors[actor],duo])if(role)role.g.scale.setScalar(role.kid?.69:1)
 if(line.mouth && t<end && line.mouth[Math.floor(dt/line.mouthStep)]){
  const speaking=actors[line.speaker]
  if(speaking.g.visible)speaking.emote(speaking===actors[actor]?face:'grin',false,true)
 }
 const {all,sparks,lid,hand}=items
 for(const p of Object.values(all))p.visible=false
 const p=all[prop],stack=prop==='pile',shaking=action==='shake',magic=prop==='glow'||(line.fx==='open'&&jump)
 let y=prop==='meal'?2.01:kid?1.66:2.51
 if(p){
 p.visible=true
 if(prop==='fridge')actors[actor].g.visible=false
 p.position.set(duo?0:stack?1.68:0,y+.09*sin(5*t)+beat*.41,stack?-1.16:1.57)
 p.rotation.set(-.09,.18*sin(t*3),shaking?.16*sin(t*17):.055*sin(t*4))
 p.scale.setScalar(kid?.69:duo?.8:1)
 if(prop==='meal'){p.position.set(0,2.01,1.37);p.rotation.set(0,0,0)}
 if(line.fx==='listen'){p.position.set(-1.03,3.12+.06*sin(9*t),1.03);p.scale.setScalar(.74);actors[actor].head.rotation.z=.32}
 if(line.fx==='drop'&&jump){p.position.y=y=Math.max(.98,3.5-e*3);p.rotation.z=.7*e}
 if(prop==='crumbs')p.position.set(0,y+.15+.05*sin(5*t),1.18)
 if(prop==='glow')glow.intensity=6+2*sin(8*t)
 }
 if(line.fx==='wait'&&jump){
 actors[actor].g.position.y=-.54
 actors[actor].legs.forEach(leg=>leg.rotation.x=-1.12)
 all.seat.visible=true;all.seat.scale.x=1;all.seat.position.set(0,0,0)
 }
 if(line.fx==='give'&&duo){
 const transfer=Math.min(1,Math.max(0,1+e/.8))
 p.position.set(-.77+1.62*transfer,2.02+.24*sin(transfer*PI),1.36)
 p.scale.setScalar(.62)
 actors[actor].arms[1].rotation.x=-1.5
 duo.arms[0].rotation.x=-1.25
 if(jump){
 const climb=Math.min(1,e/Math.max(.1,end-hit))
 actors[actor].g.position.set(-1.46-.45*climb,.54*climb,-2.34*climb)
 actors[actor].g.rotation.y=climb*PI
 }
 }
 if(line.fx==='together'&&!jump&&duo){
 for(const who of [actors[actor],duo]){
 who.g.position.y=-.52
 who.legs.forEach((leg,n)=>leg.rotation.x=-1.11+.13*sin(4*t+n))
 }
 all.seat.visible=true;all.seat.scale.x=2.6;all.seat.position.set(0,0,0)
 }
 if(line.fx==='release'&&!jump){
 all.cases.visible=true;all.cases.position.set(0,.63,1.45)
 items.tops.forEach((top,k)=>{
 const rise=Math.min(1,Math.max(0,(dt-.31-.072*k)*2))
 top.position.y=.66+1.15*rise;top.rotation.x=-rise*1.45
 })
 }
 if(action==='sit'){
 all.seat.scale.x=1
 all.seat.visible=true;all.seat.position.set(0,kid?-.49:0,0)
 if(p)p.position.z=2
 }
 hand.rotation.z=line.fx==='freeze'?-Math.min(dt,Math.max(0,hit-start))*4.3:
  line.fx==='reverse'&&cast?Math.min(1,Math.max(0,e))*2*PI:(line.fx==='reverse'?1:-1)*dt*4.3
 lid.position.y=.66+(magic?Math.min(3,e*4):0)
 lid.rotation.x=magic?-e*2:0
 all.glow.visible=magic
 if(magic){
 all.glow.position.set(0,2.65,1.5)
 sparks.forEach((o,k)=>{
 const a=3.7*k+t,r=.26+((.54*dt+k*.061)%1)*3.5
 o.position.set(sin(a)*r,r*1.2-.68,cos(a)*r*.65)
 o.rotation.set(t*6,k,t*3)
 })
 }
 // The camera cuts only at the spoken cue. Alternate details, reactions and two-shots.
 let radius=duo?16.9:run?13.9:11.9,targetY=kid?2.29:3.06,targetX=0,z=0
 let pitch=[.085,.19,-.16,.32,-.045,.12][i%6],az=dir*(.25-.27*u)
 if(jump||!line.cue){
 const detail=p&&prop!=='glow'&&(line.shot==='detail'||(!line.shot&&(stack||i%3===1)))
 if(detail){
 targetX=p.position.x;targetY=y;z=p.position.z
 radius=stack?15:kid?5.7:prop==='tag'||prop==='dated'?5.33:prop==='fridge'?9.7:7.25;pitch=.19;az=-.17*dir
 }else if(duo){
 targetX=dir*1.48;targetY=dir<0&&kid?2.59:3.72;radius=9.1;az=-dir*.42;pitch=.05
 }else{
 radius=kid?5.67:8.27;targetY=kid?2.72:3.89
 az=dir*(.38-.16*u);pitch=i%3===0?-.21:.15
 }
 }
 if(line.shot==='wide'){
 radius=duo?20.3:action==='sit'?12.2:14.8;targetY=action==='sit'?2.36:3.14;az=.19*dir*cos(dt*1.8);pitch=jump?.23:-.085
 }
 if(duo&&line.shot==='wide'){az=.085*sin(dt*1.76);pitch=jump?.145:.02}
 if(line.shot==='table'&&jump){radius=13.7;targetY=2.07;pitch=.66;z=1.65;az=-.24}
 if(prop==='tag'||prop==='dated'){az=0;if(jump)radius=6.15}
 if(stack&&jump){targetX=.15;az=.035;radius=16.4;pitch=.07}
 if(set==='inside'){az*=.55;if(duo||stack)az=0}
 if(jump&&line.shot==='close'&&p&&['tag','box'].includes(prop))p.position.y-=.59
 if(prop==='glow'&&set==='stop'){radius=21.9;targetY=3.01;pitch=.11}
 if(action==='sit'&&line.shot==='wide'){az=.54;pitch=.19;targetY=kid?1.73:2.27}
 if(prop==='fridge'){targetX=0;targetY=2.64;radius=jump?10.1:14;pitch=jump?.05:.35;az=.015}
 if(prop==='bus'&&!jump){radius=19;targetY=3.4;pitch=.15}
 if(prop==='shop'){radius=15;az=-.38}
 if(cast&&duo&&!extras.length){az=.04*sin(2*t);radius=21.2;pitch=.06}
 if(extras.length){
 radius=duo?29:22;az=.05*sin(dt*2);pitch=.11;targetY=3.06
 }
 if(cast&&jump&&line.shot==='detail'&&prop==='clock'){
 radius=9.8;targetY=3.13;pitch=.09;az=.09*dir;z=.93
 }
 if(cast&&jump&&line.shot==='close'&&prop==='clock'){
 radius=9.74;targetY=3.38;az=.13*dir
 }
 if(cast&&cast[actor].style==='hero'&&!duo&&line.shot==='close'&&jump){radius=9.85;targetY=4.04}
 if(cast&&kid&&line.shot==='close'&&jump){radius=6.81;targetY=2.65}
 radius*=1-.054*u-.035*beat
 cam.position.set(targetX+sin(az)*radius,targetY+pitch*radius,z+cos(az)*radius)
 cam.lookAt(targetX,targetY,z);cam.rotateZ((face==='wow'?.06:.014)*dir+.014*sin(4*dt))
 if(layouts){root.updateMatrixWorld(true);cam.updateMatrixWorld(true);return line}
 renderer.render(root,cam)
 c.drawImage(renderer.domElement,0,0)
 c.fillStyle=shade;c.fillRect(0,0,1080,1920)
 if(flash){c.fillStyle='#ffac4317';c.fillRect(0,0,1080,1920)}
 const sub=line.captions.findLast(a=>a[0]<=t)
 if(sub&&t<end+.05&&!window.cleanFrame){
 const [f,words,red]=sub
 c.save();c.translate(498,1397)
 c.font='900 91px "Arial Black", Arial, sans-serif'
 const scale=Math.min(1,805/c.measureText(words).width)*(1-.105*Math.exp(-24*(t-f)))
 c.scale(scale,scale);c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round';c.lineWidth=18;c.strokeStyle='#100d18'
 c.shadowBlur=12;c.shadowColor='#000c';c.shadowOffsetY=8;c.strokeText(words,0,0)
 c.shadowColor='transparent';c.fillStyle=red&&i%3!==2?'#ff4538':'white';c.fillText(words,0,0)
 c.restore()
 }
}
window.cleanShot=t=>{window.cleanFrame=true;compose(t);window.cleanFrame=false;return screen.toDataURL("image/jpeg",.95).split(",")[1]}
window.frame=t=>{compose(t);return screen.toDataURL('image/jpeg',.94).split(',')[1]}
window.batch=async ([a,b])=>{
 for(let i=a;i<b;i++){
 compose(i/30)
 const blob=await new Promise(ok=>screen.toBlob(ok,'image/jpeg',.94))
 const res=await fetch('frame',{method:'POST',body:blob})
 if(!res.ok)throw Error('Stopped at frame '+i)
 }
}
window.ready=true
/* Export Studio blocking from the same rig, without shipping external assets. */
window.layout=t=>{
 const l=compose(t,true),parts=[]
 function frame(o){
  const pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3()
  o.matrixWorld.decompose(pos,rot,scale)
  if(o.geometry?.type==='CylinderGeometry'&&!o.userData.eyes){
   rot.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI/2))
   const x=scale.x;scale.x=scale.y;scale.y=x
  }
  const m=new T.Matrix4().makeRotationFromQuaternion(rot).elements
  return [[...pos.toArray(),m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]],scale.toArray()]
 }
 root.traverseVisible(o=>{
  if(!o.isMesh)return
  const {eyes,label,bg}=o.userData
  let [cf,size]=frame(o)
  let shape=({CylinderGeometry:'Cylinder',SphereGeometry:'Ball'})[o.geometry.type]||'Block'
  let color=bg||o.material.userData.base||'#'+o.material.color.getHexString()
  let tag=label||''
  if(eyes){
   shape='Block';tag=({grin:'◕‿◕',calm:'•‿•',wow:'⊙O⊙',sad:'•︵•'})[l.face]
   cf[0]+=.9*size[0]*cf[5];cf[1]+=.9*size[0]*cf[8];cf[2]+=.9*size[0]*cf[11]
   size=[size[0]*1.24,size[1]*.76,.02]
  }
  if(o.geometry.type==='TorusGeometry')size=[.74,.74,.14]
  parts.push([o.id,shape,color,size,cf,tag,!!eyes])
 })
 return JSON.parse(JSON.stringify({cam:frame(cam)[0],parts},(k,x)=>typeof x==='number'?+x.toFixed(5):x))
}
