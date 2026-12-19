import * as T from './three.module.min.js'
import {lens} from "./camera.js"
import {paint,fit,makeCast,act,at,PI,sin,cos} from './cast.js'
import {buildSets,props} from './sets.js'

const root=new T.Scene(),cam=new T.PerspectiveCamera(42,9/16,.12,110)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
const gl=renderer.getContext()
window.graphics={three:T.REVISION,api:gl.getParameter(gl.VERSION)}
renderer.setSize(1080,1920)
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const {lines,cast,signs}=await (await fetch('shots.json')).json()
const stage=buildSets(root,signs),actors=makeCast(root,cast),items=props(root,signs)
const ambient=at(root,new T.HemisphereLight(0xfff4ed,0xbfb2e1,1.7))
const key=at(root,new T.DirectionalLight(0xffedd4,2.1),-6,10,5)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:30})
key.shadow.mapSize.set(2048,2048)
key.shadow.bias=-.00035;key.shadow.normalBias=.018
at(root,new T.DirectionalLight(0xffe3ab,2.86),4,5,-5)
const glow=at(root,new T.PointLight(0x33ffff,0,6),0,3,1.8)
key.shadow.camera.updateProjectionMatrix()
const fill=at(root,new T.PointLight(0xffae64,0,12),-2.2,5.6,2.2)
const contact=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,6,64,64,64)
 g.addColorStop(0,'#10081bbb');g.addColorStop(.62,'#19162755');g.addColorStop(1,'#0c143000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
for(const a of Object.values(actors)){
 const shadow=at(root,new T.Mesh(new T.PlaneGeometry(4.6,2.5),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:contact})))
 shadow.rotation.x=-PI/2;shadow.userData.skip=true;a.shadow=shadow
}
const screen=document.createElement('canvas');screen.width=1080;screen.height=1920
const c=screen.getContext('2d',{alpha:false})
const shade=c.createRadialGradient(540,870,370,540,910,1170)
shade.addColorStop(0,'#110c2600');shade.addColorStop(1,'#15052825')

function compose(t,layouts=false){
 const line=lines.findLast(l=>l.start<=t)||lines[0]
 const {action,face,light,start,end,index:i,hit}=line
 const dt=Math.max(0,t-start),u=Math.min(1,dt/Math.max(.1,end-start)),e=t-hit,jump=e>=0&&!!line.cue
 const actor=jump&&line.afterActor||line.actor,set=jump&&line.afterSet||line.set,prop=!jump&&line.before||line.prop
 const beat=e<0?0:Math.exp(-4*e)*sin(10*e), night=light==='night',flash=light==='memory'
 const duo=!(jump&&line.afterActor)&&actor!==action&&actors[action]
 const actMotion=(jump&&line.afterAction)?line.afterAction:(duo?(line.leadAction||'explain'):(jump&&line.fx==='wait'?'sit':action))
 const run=actMotion==='run'||actMotion==='sprint'||actMotion==='chase', kid=actors[actor].kid
 const continuous=line.moveFrom&&!line.afterAction&&!line.afterActor
 const subDt=continuous?dt:jump?Math.max(0,e):dt
 const subU=continuous?u:jump?Math.min(1,Math.max(0,e/Math.max(.12,end-hit))):Math.min(1,dt/Math.max(.12,(line.cue?hit:end)-start))
 const dir=i%2?1:-1
 stage.town.visible=set==='road'||set==='stop'||set==='station'
 stage.platform.visible=set==='station'
 stage.train.visible=line.train==='parked'||line.train==='depart'
 stage.train.position.x=line.train==='depart'?30*Math.pow(Math.min(1,Math.max(0,e)/Math.max(.1,end-hit)),1.5):0
 stage.stop.visible=set==='stop'
 stage.room.visible=set==='inside';stage.shop.visible=set==='shop'
 stage.bus.position.x=cast&&prop!=='bus'&&line.fx!=='give'?14:prop==='bus'?Math.max(0,10-10*dt):prop==='glow'?Math.max(0,e*10):0
 root.background=new T.Color(night?'#142955':flash?'#ffde96':'#5bd5ff')
 root.fog=new T.FogExp2(night?0x172655:flash?0xf5a266:0x57cbf9,night?.029:.016)
 key.color.set(flash?'#ffcd8d':night?'#ecedff':'#fff5dd')
 ambient.color.set(night?'#7996e5':'#cbe5ff')
 key.intensity=night?2.02:3.35
 fill.intensity=night?(set==='inside'?19:13):set==='shop'?8:0
 stage.bakery.visible=!kid&&((line.shot==='wide'&&!!duo)||(prop==='meal'&&!jump))
 ambient.intensity=night?1.06:1.41
 glow.intensity=prop==='glow'?7:prop==='lantern'?5.5:prop==='box'?1+2*Math.abs(beat):0
 for(const a of Object.values(actors))a.g.visible=false
 const sx=duo?-1.48:prop==='pile'?-1.42:0
 const movingAct=['walk','run','sprint','sneak','chase'].includes(actMotion)
 const moveSpec=movingAct&&line.moveFrom&&line.moveTo?{from:line.moveFrom,to:line.moveTo,autoYaw:line.autoYaw}:null
 const activeFace=(jump&&line.afterFace)?line.afterFace:face
 act(actors[actor],actMotion,activeFace,t,subDt,beat,sx,duo?.48:dir*.18,subU,moveSpec)
 if(!movingAct&&jump&&line.moveTo&&['walk','run','sprint','sneak','chase'].includes(action)){
  actors[actor].g.position.x=line.moveTo[0];actors[actor].g.position.z=line.moveTo[1]
 }
 if(run&&!duo&&!moveSpec&&prop!=='dated'&&!(jump&&line.fx==='wait')){
  actors[actor].g.position.z=(set==='stop'?-.84:-3.25)*(1-u)+.35*u
  actors[actor].g.position.x=dir*(.55-u)*1.25
 }
 if(duo){
  const duoAct=(jump&&line.afterDuoAction)?line.afterDuoAction:(line.duoAction||(line.fx==='chase'?'sprint':'explain'))
  const duoFace=(jump&&line.afterDuoFace)?line.afterDuoFace:(line.duoFace||(face==='wow'?'calm':'grin'))
  const duoMove=line.fx==='chase'
   ? {from:[1.2,-2.2],to:[1.8,2.2],autoYaw:true}
   : (line.duoFrom&&line.duoTo?{from:line.duoFrom,to:line.duoTo}:null)
  act(duo,duoAct,duoFace,t+.57,subDt,beat,1.48,-.56,subU,duoMove)
  if(line.fx==='chase'){
   act(actors[actor],'sprint',activeFace,t,subDt,beat,-1.2,.2,subU,{from:[-1.3,-3.6],to:[.5,.8],autoYaw:true})
  }
 }
 const extras=line.crowd||[]
 extras.forEach((id,n)=>{
  const r=actors[id],side=n%2?1:-1
  const exMotion=n%2?'walk':'explain'
  act(r,exMotion,'calm',t+n*.51,dt,0,side*((duo?4.45:2.85)+.45*sin(dt*1.6+n)),-side*.48,u,null)
  r.g.position.z=-1.68-Math.floor(n/2)*1.5+.35*cos(dt*1.4+n)
  r.g.scale.setScalar((r.kid?.69:1)*.78)
 })
 for(const role of [actors[actor],duo])if(role)role.g.scale.setScalar(role.kid?.69:1)
 if(line.mouth && t<end && line.mouth[Math.floor(dt/line.mouthStep)]){
  const speaking=actors[line.speaker]
  if(speaking?.g.visible) speaking.emote(speaking===actors[actor]?activeFace:
    (jump&&line.afterDuoFace||line.duoFace||'grin'),false,true,Math.floor(t*9))
 }
 const {all,sparks,lid,hand}=items
 lid.userData.address.visible=!!line.readAddress&&jump
 for(const p of Object.values(all))p.visible=false
 const p=all[prop],stack=prop==='pile',shaking=action==='shake',magic=prop==='glow'||(line.fx==='open'&&jump)
 let y=prop==='meal'?2.01:kid?1.66:2.51
 items.post.visible=prop==='lantern'&&!!line.lamp
 if(p){
 p.visible=true
 if(prop==='fridge')actors[actor].g.visible=false
 const ag=actors[actor].g.position, ay=actors[actor].g.rotation.y
 const carry=['walk','run','sprint','sneak','inspect','pickup','think','explain','reach','point','shake','knock'].includes(actMotion)
 if(prop==='ruleboard'){
  p.position.set(duo?0:1.72,2.15,-1.05)
  p.rotation.set(0,duo?0:-.16,0)
  p.scale.setScalar(1.0)
 }else if(prop==='meal'){
  p.position.set(0,2.01,1.37);p.rotation.set(0,0,0);p.scale.setScalar(1)
 }else if(actMotion==='pickup'){
  const lift=Math.max(0,Math.min(1,(subDt-.22)*1.8))
  p.position.set(ag.x+sin(ay)*1.18, .48+lift*(y-.58), ag.z+cos(ay)*1.18)
  p.rotation.set(0,ay+.15*sin(t*4),0)
  p.scale.setScalar(kid?.69:.88)
 }else if(carry&&!duo&&!stack&&prop!=='fridge'&&prop!=='glow'){
  const dist=actMotion==='inspect'?1.12:1.28
  const pyOff=actMotion==='inspect'?.52:(prop==='lantern'?.18:0)
  p.position.set(ag.x+sin(ay)*dist, Math.max(.65,y+ag.y+pyOff+.07*sin(5*t)+beat*.28), ag.z+cos(ay)*dist)
  p.rotation.set(-.08, ay+.16*sin(t*3), shaking?.18*sin(t*18):.045*sin(t*4))
  p.scale.setScalar(kid?.69:prop==='ticket'||prop==='key'||prop==='phone'?.84:.92)
 }else{
  p.position.set(duo?0:stack?1.68:ag.x,y+.09*sin(5*t)+beat*.41,stack?-1.16:ag.z+1.52)
  p.rotation.set(-.09,.18*sin(t*3),shaking?.16*sin(t*17):.055*sin(t*4))
  p.scale.setScalar(kid?.69:duo?.8:1)
 }
 if(prop==='lantern'){
  if(line.lamp){
   p.position.set(-1.28,3.14,1.32);p.rotation.set(0,.35,0);p.scale.setScalar(1)
   if(!duo)actors[actor].head.rotation.y=-.48
  }
  const lit=line.lamp!=='off'&&(line.lamp!=='ignite'||jump)
  items.bulb.material.color.set(lit?'#fff4ac':'#384967')
  glow.position.copy(p.position);glow.color.set('#ffb548')
  glow.intensity=lit?(line.lamp?10+Math.max(0,beat)*12:5.5):0
 }else{glow.color.set('#33ffff');glow.position.set(0,3,1.8)}
 if(line.fx==='listen'){p.position.set(ag.x-.96,3.12+.06*sin(9*t),ag.z+1.02);p.scale.setScalar(.74);actors[actor].head.rotation.z=.32}
 if(line.fx==='drop'&&jump){p.position.y=y=Math.max(.52,3.1-e*4.2);p.rotation.z=.85*e}
 if(prop==='crumbs')p.position.set(ag.x,y+.15+.05*sin(5*t),ag.z+1.18)
 if(prop==='glow')glow.intensity=6+2*sin(8*t)
 }
 if(line.fx==='wait'&&jump){
 actors[actor].g.position.y=-.54
 actors[actor].legs.forEach((leg,n)=>{leg.rotation.x=-1.36;actors[actor].shins[n].rotation.x=1.28})
 all.seat.visible=true;all.seat.scale.x=1;all.seat.position.set(0,0,0)
 }
 if(line.fx==='give'&&duo){
 const transfer=Math.min(1,Math.max(0,1+e/.8))
 p.position.set(-.77+1.62*transfer,2.02+.24*sin(transfer*PI),1.36)
 p.scale.setScalar(.62)
 actors[actor].arms[1].rotation.x=-.95;actors[actor].forearms[1].rotation.x=-.62
 duo.arms[0].rotation.x=-.82;duo.forearms[0].rotation.x=-.55
 if(jump){
 const climb=Math.min(1,e/Math.max(.1,end-hit))
 actors[actor].g.position.set(-1.46-.45*climb,.54*climb,-2.34*climb)
 actors[actor].g.rotation.y=climb*PI
 }
 }
 if(line.fx==='together'&&!jump&&duo){
 for(const who of [actors[actor],duo]){
 who.g.position.y=-.52
 who.legs.forEach((leg,n)=>{leg.rotation.x=-1.34+.08*sin(4*t+n);who.shins[n].rotation.x=1.26-.06*sin(4*t+n)})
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
 // The camera cuts only at the spoken cue. Track moving characters smoothly!
 const agCur=actors[actor].g.position
 let radius=duo?16.9:run?13.2:11.6,targetY=kid?2.29:3.06,targetX=duo?0:agCur.x*.65,z=duo?0:agCur.z*.65
 let pitch=[.085,.19,-.14,.28,-.04,.12][i%6],az=dir*(.25-.27*u)
 if(jump||!line.cue){
 const detail=p&&prop!=='glow'&&(line.shot==='detail'||(!line.shot&&(stack||i%3===1)))
 if(detail){
 targetX=p.position.x;targetY=prop==='ticket'?Math.max(p.position.y,3.15):p.position.y;z=p.position.z
 radius=stack?15:prop==='ruleboard'?6.8:prop==='ticket'?7.8:kid?5.7:prop==='tag'||prop==='dated'?5.3:prop==='fridge'?9.7:7.1;pitch=.14;az=-.15*dir
 }else if(duo){
 targetX=dir*1.48;targetY=dir<0&&kid?2.59:3.72;radius=9.1;az=-dir*.42;pitch=.05
 }else{
 radius=kid?5.67:8.15;targetY=kid?2.72:3.82;targetX=agCur.x*.82;z=agCur.z*.82
 az=dir*(.36-.16*u);pitch=i%3===0?-.18:.14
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
 if(prop==='bus'&&jump&&line.fx==='wait'){radius=10.2;targetY=2.91;az=-.22}
 if(prop==='bus'&&!jump){radius=19;targetY=3.4;pitch=.15}
 if(set==='shop'&&line.shot==='close'&&jump&&!p&&!kid&&actor==='young')radius=9.2
 if(prop==='shop'){radius=15;az=-.38}
 if(cast&&duo&&!extras.length&&(!jump||line.shot==="wide")){az=.04*sin(2*t);radius=17.9;pitch=.06}
 if(extras.length){
 radius=duo?25:18;az=.05*sin(dt*2);pitch=.11;targetY=3.06
 }
 if(cast&&jump&&line.shot==='detail'&&prop==='clock'){
 radius=9.8;targetY=3.13;pitch=.09;az=.09*dir;z=.93
 }
 if(cast&&jump&&line.shot==='close'&&prop==='clock'){
 radius=9.74;targetY=3.38;az=.13*dir
 }
 if(!cast&&actor==='boy'&&jump&&radius<9.6&&!p){radius=9.7;targetY=4.03}
 if(cast&&cast[actor].style==='hero'&&!duo&&line.shot==='close'&&jump){radius=9.85;targetY=4.04}
 if(cast&&kid&&line.shot==='close'&&jump){radius=6.81;targetY=2.65}
 for(const who of Object.values(actors)){
  const {shadow,g}=who;shadow.visible=g.visible
  shadow.position.set(g.position.x,.023,g.position.z);shadow.scale.setScalar(g.scale.x)
 }
 if(duo&&set==='inside')radius=17.3
 if(!cast&&duo&&!jump&&set!=='inside'&&line.fx!=='together'&&prop!=='meal'){
  // Place the listener near lens, looking back at the active speaker.
  duo.g.position.set(2.61,0,2.76)
  duo.g.rotation.y=-2.37;duo.head.rotation.y=.04
  actors[actor].g.rotation.y=.48
  targetX=-.71;targetY=3.23;radius=12.2;az=.43;pitch=.19
 }
 if(!cast&&line.shot==='detail'&&jump&&p&&prop!=='pile'&&prop!=='fridge'){
  radius=Math.max(radius,8.85);targetY=Math.max(targetY,kid?2.04:3.01)
 }
 if(duo&&cast&&!extras.length&&jump&&line.shot!=='wide'){
  targetX=-.88;targetY=3.6;radius=11.72;az=.46;pitch=.05
  duo.g.position.set(2.32,0,2.49);duo.g.rotation.y=-2.34
 }
 if(action==='run'&&line.fx==='wait'&&jump)actors[actor].g.position.z=0
 if(actors[actor].kid&&prop==='bread')p.position.y=1.73
 if(prop==='clock'&&line.fx==='freeze'){
  hand.rotation.z=Math.min(0,e*4.3)
  items.hour.rotation.z=-PI*5/6
 }else items.hour.rotation.z=PI/3
 if(prop==='clock'&&cast&&jump&&line.shot==='detail'){
  radius=8.89;targetY=3.34;pitch=.17;z=1.13
 }
 if(set==='shop'&&action==='sit'&&kid)actors[actor].g.position.y=-.16
 if(prop==='box'&&line.fx!=='listen'&&line.fx!=='open'&&run){
  p.position.z=actors[actor].g.position.z+1.37;p.position.x=actors[actor].g.position.x
  actors[actor].arms.forEach((arm,k)=>{arm.rotation.x=-.82;arm.rotation.z=(1-2*k)*.20;actors[actor].forearms[k].rotation.x=-.62})
 }
 if(!duo&&prop==='clock'&&action!=='sit'&&!run){
  p.scale.multiplyScalar(.89);p.position.y-=.06
  actors[actor].arms.forEach((arm,k)=>{arm.rotation.x=-.78;arm.rotation.z=(1-2*k)*.24;actors[actor].forearms[k].rotation.x=-.64})
 }
 if(items.post.visible&&!duo){
  const insert=jump&&line.shot==='detail'
  targetX=insert?-.83:-.48;targetY=insert?3.56:3.35
  radius=insert?7.8:jump||!line.cue?10.5:12.6
  z=.65;az=.09;pitch=insert?.09:.02
 }
 const cue=lens(cam,line,jump,t,dir,{radius,targetX,targetY,z,pitch,az,duo,extras,run,set,prop})
 if(layouts){root.updateMatrixWorld(true);cam.updateMatrixWorld(true);return line}
 return cue
}
function expose(t){
 if(gl.isContextLost())throw Error('WebGL2 context lost at '+t)
 const {a,b,mode}=compose(t)
 // Integrate a physical 180-degree shutter over the fast part of a move.
 // Every sample re-evaluates the 3D scene. No image from the other shot can leak in.
 const fast=['pan','punch'].includes(mode)&&t-a<.39
 const n=fast?7:1
 for(let i=0;i<n;i++){
  if(n>1)compose(Math.min(b-.0001,Math.max(a,t+(i/6-.5)/60)))
  renderer.render(root,cam)
  c.globalAlpha=1/(i+1);c.drawImage(renderer.domElement,0,0)
 }
 c.globalAlpha=1
 const line=lines.findLast(l=>l.start<=t)||lines[0]
 const {index:i,end}=line,flash=line.light==='memory'
 c.fillStyle=shade;c.fillRect(0,0,1080,1920)
 if(flash){c.fillStyle='#ffac4317';c.fillRect(0,0,1080,1920)}
 const sub=line.captions.findLast(a=>a[0]<=t)
 if(sub&&t<end+.05&&!window.cleanFrame){
 const [f,words,red]=sub
 c.save();c.translate(508,1394)
 const [copy,baseline]=fit(c,words,744,106,83)
 const scale=1-.052*Math.exp(-26*(t-f))
 c.scale(scale,scale)
 c.lineJoin='round';c.lineWidth=13;c.strokeStyle='#14101c'
 c.shadowBlur=8;c.shadowColor='#000b';c.shadowOffsetY=6;c.strokeText(copy,0,baseline)
 c.shadowColor='transparent';c.fillStyle=red&&line.highlight!==false?'#ff3930':'white';c.fillText(copy,0,baseline)
 c.restore()
 }
}
window.cleanShot=t=>{window.cleanFrame=true;expose(t);window.cleanFrame=false;return screen.toDataURL("image/jpeg",.95).split(",")[1]}
window.frame=t=>{expose(t);return screen.toDataURL('image/jpeg',.94).split(',')[1]}
window.batch=async ([a,b])=>{
 for(let i=a;i<b;i++){
 expose(i/30)
 const blob=await new Promise(ok=>screen.toBlob(ok,'image/jpeg',.94))
 const res=await fetch('frame',{method:'POST',body:blob})
 if(!res.ok)throw Error('Stopped at frame '+i)
 }
}
window.ready=true
// Studio bridge. Evaluate rigs directly rather than estimating movement between cuts.
function transform(matrix,axis=false){
 const p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3()
 matrix.decompose(p,r,s)
 if(axis){
  r.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI/2))
  const x=s.x;s.x=s.y;s.y=x
 }
 const m=new T.Matrix4().makeRotationFromQuaternion(r).elements
 return [[...p.toArray(),m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]],s.toArray()]
}
const round=n=>Math.round(n*10000)/10000
window.take=([start,end])=>{
 const first=compose(start,true)
 const parts=[],nodes=[],frames=[]
 const count=Math.max(1,Math.ceil((end-start)*30))
 root.traverseVisible(o=>{
  if(!o.isMesh||o.userData.skip)return
  const {eyes,label,bg,lock,mountain,ink}=o.userData
  const mat=o.material
  const color=bg||mat.userData.base||'#'+mat.color.getHexString()
  if(o.isInstancedMesh){
   // A lighter canopy for Studio, sampled from the same positions.
   for(let k=0;k<o.count;k+=4){
    const m=new T.Matrix4();o.getMatrixAt(k,m);m.premultiply(o.matrixWorld)
    const [cf,size]=transform(m)
    parts.push([o.id+'-'+k,'Ball',color,size.map(v=>v*1.32),cf,'',false,'Grass',''])
   }
   return
  }
  const shape=lock?'Wedge':eyes?'Block':mountain?'Ball':({CylinderGeometry:'Cylinder',SphereGeometry:'Ball'})[o.geometry.type]||'Block'
  let local
  if(eyes)local=new T.Matrix4().makeTranslation(0,0,.924).scale(new T.Vector3(1.54,1.12,.02))
  if(lock){
   const {dx,dy,dz,width}=lock
   const v=new T.Vector3(dx,dy,dz)
   const r=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
   local=new T.Matrix4().compose(v.clone().multiplyScalar(.34),r,new T.Vector3(width*1.57,v.length()*1.19,width*1.69))
  }
  const read=()=>transform(local?o.matrixWorld.clone().multiply(local):o.matrixWorld,shape==='Cylinder')
  const [cf,size]=read()
  const surface=mat.userData.kind||(mat.userData.fabric?'Fabric':mat.isMeshBasicMaterial&&!label?'Neon':'SmoothPlastic')
  const index=parts.length+1
  parts.push([String(o.id),shape,color,size,cf,label||'',!!eyes,surface,ink||''])
  nodes.push({o,read,index,prev:cf.map(round)})
 })
 for(let k=0;k<=count;k++){
  const t=Math.min(start+k/30,end-.00001)
  compose(t,true)
  const changes=[],faces=[]
  for(const node of nodes){
   const {o,index,read,prev}=node
   const [matrix]=read(),cf=matrix.map(round)
   if(cf.some((v,i)=>v!==prev[i])){
    changes.push([index,cf]);node.prev=cf
   }
   if(o.userData.eyes)faces.push([index,o.userData.mood,!!o.userData.talking,!!o.userData.blink])
  }
  frames.push([round(t-start),transform(cam.matrixWorld)[0],cam.fov,changes,faces])
 }
 return JSON.parse(JSON.stringify({parts,frames,light:first.light},(k,v)=>typeof v==='number'?round(v):v))
}
