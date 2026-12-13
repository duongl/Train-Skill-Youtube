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
const labels=new Map()
export function label(p,text,x,y,z,w,h,bg='#142743',ink='#fff5ca'){
 const k=[text,bg,ink,w/h].join('|')
 if(!labels.has(k))labels.set(k,new T.MeshBasicMaterial({map:paint(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(10,10,W-20,H-20)
 c.fillStyle=ink;c.font='900 '+Math.floor(H*.65)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H*.54,W-55)})}))
 const o=box(p,labels.get(k),x,y,z,w,h,.025);o.userData.label=text;o.userData.ink=ink;o.userData.bg=bg;o.castShadow=false;return o
}
const faces={}
function face(mood,blink,old){
 const k=mood+blink+old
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
 oval(x,183,s?72:61,s?80:64,'white',7)
 oval(x-j*8,188,s?14:24,s?31:41,ink)
 oval(x-j*8-6,169,7,10,'white')
 if(old)oval(x,197,80,75,'#ffffff11',5)
 }
 arc(x-j*50,sad?65:95,x,65,x+j*55,sad?109:g?93:63,11)
 }
 if(mood==='grin'){arc(188,284,260,377,333,275,10);arc(324,264,338,269,344,287,6)}
 else if(mood==='wow'){oval(256,317,40,50,ink);oval(256,342,25,13,'#f2747f')}
 else if(mood==='sad')arc(197,330,256,276,315,330,10)
 else arc(210,308,241,332,304,297,9)
 })
 return faces[k]=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}
const colors={
 boy:['#0374e9','#ff651b','#ffcd7a','#122e61'],kid:['#159bfc','#ff6615','#ffcd7a','#223971'],
 gran:['#bb3050','#dddce6','#ffd69b','#532141'],young:['#c33743','#42233a','#ffd69b','#522140'],
 driver:['#008782','#432a25','#edac67','#202642']}
export function makeCast(root){
 const roster={}
 for(const [id,[coat,hair,skin,pants]] of Object.entries(colors)){
 const g=group(root),kid=id==='kid',grand=['gran','young'].includes(id),cap=id==='driver'
 g.scale.setScalar(kid?.69:1)
 const torso=group(g,0,1.66,0),head=group(torso,0,2.48,0),arms=[],legs=[]
 box(torso,coat,0,.86,0,1.82,1.73,.97)
 box(torso,pants,0,.07,0,1.84,.14,1)
 if(!cap&&!grand){
 ball(torso,coat,0,1.52,-.34,2.06,.7,1.1)
 box(torso,'#00479c',0,.41,.51,1.19,.45,.07)
 label(torso,'HÂY HÔ',0,.84,.51,1.01,.31,'#123068','#ffdf68')
 }else if(grand){
 box(torso,'#ffdda2',0,.65,.51,1.37,1.23,.09)
 box(torso,'#db4e40',0,.45,.576,.9,.38,.05)
 }else label(torso,'12',.41,1.07,.512,.55,.39)
 cyl(torso,skin,0,1.70,0,1.02,.44,.94)
 cyl(head,skin,0,0,0,1.83,1.5,1.73)
 for(let j of [-1,1])ball(head,skin,0,j*.66,0,1.83,.36,1.73)
 const eyes=mesh(head,new T.CylinderGeometry(.934,.934,1.41,48,1,true,-1.14,2.28),face('calm',false,grand),0,0,0,1,1,.959);eyes.castShadow=false;eyes.userData.eyes=true
 for(let j of [-1,1]){
 const leg=group(g,j*.456,1.68,0);legs.push(leg)
 box(leg,pants,0,-.77,0,.9,1.58,.93)
 box(leg,grand?'#6a332b':'#111d38',0,-1.44,.055,.92,.37,1.07)
 box(leg,'#586580',0,-1.61,.055,.94,.14,1.1)
 const arm=group(torso,j*1.34,1.35,0);arms.push(arm)
 box(arm,coat,0,-.25,0,.85,1.27,.95)
 box(arm,grand?'#f6af63':'#e6f6ff',0,-.81,0,.87,.16,.96)
 box(arm,skin,0,-1.135,0,.835,.5,.9)
 if(grand)box(torso,'#ffe5b7',j*.56,1.48,.51,.16,.5,.08)
 else if(!cap)box(torso,'#ffefdf',j*.23,1.4,.525,.047,.5,.048).rotation.z=j*.16
 else box(torso,'#f8be41',j*.62,1.66,.5,.42,.1,.09)
 }
 if(cap){
 cyl(head,'#19334b',0,.756,0,2.05,.42,2)
 box(head,'#182539',0,.6,.83,1.94,.11,.98)
 label(head,'12',0,.83,1.01,.66,.36,'#0f2339','#ffe483')
 }else{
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
 roster[id]={g,head,torso,arms,legs,emote:(m,b)=>eyes.material=face(m,b,grand)}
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
