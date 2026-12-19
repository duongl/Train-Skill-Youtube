import {sin,cos,PI} from './cast.js'
const clamp=u=>Math.max(0,Math.min(1,u))
const ease=u=>u*u*(3-2*u)
// Each move starts at a spoken boundary. Hold the last pose during breathing space.
export function lens(cam,line,jump,t,dir,subject){
 const {targetX:x,targetY:y,z,radius,az,pitch,duo,extras,run,set,prop}=subject
 const a=jump?line.hit:line.start,b=!jump&&line.cue?line.hit:line.end
 const u=clamp((t-a)/Math.max(.14,b-a)),q=ease(u)
 const mode=(jump?line.reveal:line.move)||
   (jump&&line.afterActor?'pan':jump&&line.shot==='detail'?'punch':run?'track':
   extras.length?'crane':duo?'arc':jump?'push':'pull')
 let r=radius,h=pitch,angle=az,tx=x,ty=y,roll=0,fov=42
 const safe=set==='inside'?.28:1
 const pan=ease(clamp((t-a)/Math.min(.24,Math.max(.12,(b-a)*.36))))
 if(mode==='dutch'){
  roll=dir*(.21-.14*q)
  r*=1.06-.12*q
 }else if(mode==='tiltUp'||mode==='tiltDown'){
  ty+=(mode==='tiltUp'?q:1-q)*2.6-1.55
  h+=(mode==='tiltUp'?1-q:q)*.35-.14
 }else if(mode==='pan'){
  tx+=dir*r*.24*(1-pan)
  angle+=dir*(.28-.40*pan)*safe
  r*=1.22-.20*pan
  roll=.062*dir*sin(pan*PI)
 }else if(mode==='punch'){
  fov+=13*(1-pan)-1.0*q
  angle+=dir*.08*(1-q)
 }else if(mode==='track'){
  angle+=dir*safe*(.48-.68*q);h+=-.22+.36*q
  r*=1.10-.14*q;ty+=.32*(1-q)
 }else if(mode==='crane'){
  h+=.58-.56*q;angle+=dir*safe*(.30-.38*q)
  r*=1.04-.18*q
 }else if(mode==='arc'){
  angle+=dir*safe*(.44-.76*q)
  h+=.14-.22*q;r*=1.06-.12*q
 }else if(mode==='pull'){
  fov-=6*(1-q);r*=1+.24*q
  h+=safe*(-.14+.22*q)
 }else if(mode==='push'){
  fov+=8*(1-q);r*=1.08-.12*q
  angle+=dir*.18*safe*(1-q)
 }
 if(duo&&duo.g.position.z>2){
  tx=x+.44*(1-pan);angle=.45+.09*(1-pan)
 }
 if(set==='inside')h=Math.max(-.17,Math.min(.2,h))
 if(set==='shop')h=Math.min(.46,h)
 if(mode==='track'&&prop==='none'&&set!=='inside')angle+=.33*dir
 if(mode==='crane'&&set!=='inside')h+=.47*(1-q)
 if(set==='inside'&&duo)angle*=.16
 h=Math.max(h,(1.1-ty)/r)
 if(prop==='meal'&&jump&&line.shot==='table')h=.87-.25*q
 cam.fov=fov;cam.updateProjectionMatrix()
 cam.position.set(tx+sin(angle)*r,ty+h*r,z+cos(angle)*r)
 cam.lookAt(tx,ty,z);cam.rotateZ(roll+.009*dir*sin(PI*u))
 return {a,b,mode}
}
