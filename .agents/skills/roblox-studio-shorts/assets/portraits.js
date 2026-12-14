import * as T from './three.module.min.js'
import {makeCast,act,at} from './cast.js'
const {cast}=await (await fetch('shots.json')).json()
const scene=new T.Scene(),people=makeCast(scene,cast)
const cam=new T.OrthographicCamera(-3.5,3.5,3.5,-3.5,.1,45)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(840,840)
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.06
at(scene,new T.HemisphereLight(0xfff9f1,0xb0c8ff,1.55))
at(scene,new T.DirectionalLight(0xfff2e2,2.15),4,7,6)
at(scene,new T.DirectionalLight(0x88e8ff,2.35),-5,4,-6)
at(scene,new T.DirectionalLight(0xffffff,.58),-2,1.5,5.5)
window.portrait=([id,index])=>{
 for(const r of Object.values(people))r.g.visible=false
 const r=people[id]
 const mood=['grin','calm','wow','sad','grin'][index]
 const yaw=[-.24,0,.43,-.46,.16][index]
 act(r,'idle',mood,1.48,.43,0,0,yaw)
 r.g.scale.setScalar(1)
 r.head.rotation.set(-.018,-yaw*.31,index===0?.074:.015)
 r.arms[0].rotation.z=index===0?-.21:-.08
 r.arms[1].rotation.z=index===0?.22:.08
 const y=index?4.47:2.92
 cam.zoom=index?1.84:1.04;cam.updateProjectionMatrix()
 cam.position.set(0,y+.62,12);cam.lookAt(0,y,0)
 renderer.render(scene,cam)
 return renderer.domElement.toDataURL().split(',')[1]
}
window.ready=true
