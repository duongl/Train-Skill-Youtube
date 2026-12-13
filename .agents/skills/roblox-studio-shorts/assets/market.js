import * as T from './three.module.min.js'
import {at,group,box,ball,cyl,mesh,paint,PI,sin,cos} from './cast.js'

// The same market, in metres relative to the stop, in every exterior shot.
export function market(town,shop,room){
 let seed=59
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function surface(base,wood,n,m){
  const map=paint(1024,1024,c=>{
   c.fillStyle=base;c.fillRect(0,0,1024,1024)
   for(let row=0;row<16;row++){
    const y=row*64
    for(let x=wood?0:-80*(row%2);x<1024;x+=wood?1024:128){
     const w=wood?1024:128
     c.globalAlpha=.1+random()*.26;c.fillStyle=random()<.45?'#ffffff':'#222447';c.fillRect(x,y,w,64)
     c.globalAlpha=1;c.fillStyle='#302435';c.fillRect(x,y,w,3);c.fillRect(x,y,3,64)
     c.fillStyle='#ffffffbc';c.fillRect(x+3,y+4,w-4,2);c.fillRect(x+3,y+4,2,58)
     c.fillStyle='#15133265';c.fillRect(x+3,y+59,w-3,5)
    }
   }
   if(wood)for(let i=0;i<2800;i++){
    const x=random()*1024,y=random()*1024
    c.strokeStyle=random()<.45?'#fff5b52e':'#18001443'
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+70,y+6*sin(y),x+random()*290,y);c.stroke()
   }
   const px=c.getImageData(0,0,1024,1024)
   for(let i=0;i<px.data.length;i+=4){
    let v=(random()-.5)*44
    for(let j=0;j<3;j++)px.data[i+j]+=v
   }
   c.putImageData(px,0,0)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(n,m)
  const mat=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.022,shininess:6,specular:0x101013})
  mat.userData.base=base;mat.userData.kind=wood?'WoodPlanks':'Cobblestone';return mat
 }
 const walk=surface('#b0bdcd',false,8,7), timber=surface('#914329',true,1,1),stone=surface('#817b91',false,1,1)
 box(town,walk,0,-.27,0,96,.52,84)
 box(town,'#374358',0,-.045,-7,90,.095,7.45)
 for(let j=-10;j<=10;j++)box(town,'#fff1ae',4*j,.014,-7,2.38,.02,.14)
 const glass=paint(256,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#122142');g.addColorStop(.76,'#599fcb');g.addColorStop(1,'#a8e9ff')
  c.fillStyle=g;c.fillRect(0,0,256,256)
  c.rotate(.46);c.fillStyle='#ffffff31';for(let x of [59,92,204])c.fillRect(x,-140,x===59?21:9,499)
 })
 const pane=new T.MeshPhongMaterial({map:glass});pane.userData.base='#378fbc'
 const roof='#253454',edge='#ffebba'
 for(let n=-4;n<=4;n++){
  let g=group(town,n*9,0,-19-random()*3),h=6+2*(n*n%3)+random()*2
  const facade=[timber,'#0d939a','#e06534','#a12740','#e8b554'][Math.abs(n)%5]
  box(g,facade,0,h/2,0,8.6,h,8)
  box(g,stone,0,.48,0,8.8,.96,8.2)
  box(g,timber,0,2.07,4.1,1.84,4.13,.27)
  ball(g,'#ffbd47',.59,2,4.3,.23,.23,.23)
  for(let j of [-1,1]){
   box(g,roof,j*2.27,h+.78,0,5.5,.33,9.4).rotation.z=-j*.41
   box(g,edge,j*2.27,h+.78,4.71,5.57,.26,.14).rotation.z=-j*.41
   box(g,timber,j*4.11,h/2,4.18,.33,h,.42)
   for(let y=2.8;y<h-.8;y+=3.91){
    box(g,'#14203c',j*2.51,y,4.15,2.32,2.71,.33)
    box(g,pane,j*2.51,y,4.35,2.02,2.4,.13)
    box(g,edge,j*2.51,y-1.34,4.26,2.61,.15,.66)
    box(g,roof,j*2.51,y,4.44,.09,2.45,.12)
    box(g,roof,j*2.51,y+.26,4.44,2.04,.09,.12)
   }
  }
  box(g,timber,2,h+1,-2,1,4,1.2)
  for(let k=-4;k<=4;k++)box(g,facade,k*.91,h+.98-.198*Math.abs(k),3.94,.96,2.03-.396*Math.abs(k),.12)
 }
 // Sculpted skyline and flower beds. Batch foliage to keep draws independent of petal count.
 const clusters=new Map()
 const gem=new T.IcosahedronGeometry(.5,0)
 function leaf(color,x,y,z,w,h,d){
  if(!clusters.has(color))clusters.set(color,[])
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(random(),random(),random());o.updateMatrix()
  clusters.get(color).push(o.matrix)
 }
 for(let n=-5;n<=5;n++){
  const m=mesh(town,new T.ConeGeometry(.63,1,7),'#778ab9',n*10,5,-37,24,26+random()*18,20)
  m.rotation.z=random()*.33-.16;m.castShadow=false;m.userData.mountain=true
 }
 for(let j of [-1,1]){
  const x=j*5.27
  cyl(town,roof,x,3.5,-2.4,.19,7,.19)
  for(let [y,w,h] of [[.39,.58,.78],[.94,.35,.48],[6.42,.84,.17],[7.6,1.03,.22]])cyl(town,roof,x,y,-2.4,w,h,w)
  box(town,'#fff0ac',x,7,-2.4,.69,1.07,.69)
  for(let b of [-1,1])box(town,roof,x+b*.32,7,-2.03,.066,1.23,.075)
  for(let [xx,z] of [[7,-1],[4,-12],[12,-11],[17,-2]]){
   let x=xx*j
   cyl(town,timber,x,3.44,z,.54,7.1,.54).rotation.z=.08*j
   for(let k of [-1,1])cyl(town,timber,x+k*.73,5.37,z,.26,3.4,.32).rotation.z=-k*.55
   for(let i=0;i<182;i++){
    const a=random()*6.28,r=3.68*Math.sqrt(random()),v=random()*3.7-r*.63
    leaf((j<0?['#90283f','#ea455d','#ff8c90','#ffcad2']:['#683229','#dc4714','#ff931e','#ffcc44'])[Math.max(0,Math.min(3,Math.floor(v+1.5)))],x+cos(a)*r,7.1+v,z+sin(a)*r,1.75,.94,1.56)
   }
  }
  for(let [x,z] of [[j*5.91,-.76],[j*3.3,-11.94],[j*9.8,-11.94]]){
   box(town,timber,x,.38,z,4,.76,1.86)
   box(town,'#37402c',x,.79,z,3.98,.09,1.82)
   for(let i=0;i<180;i++){
    const f=x+(random()-.5)*3.94,b=z+(random()-.5)*1.79,h=.88+random()*.47
    leaf(i%2?'#2c8449':'#67a930',f,h,b,.49,.55,.45)
    leaf(['#ff6883','#fff4cc','#ffc2d3','#fb3757'][i%4],f,h+.24,b,.32,.23,.3)
   }
  }
  // Bakery trim and pendants.
  for(let x of [2,5.9]){
   box(shop,timber,j*x,3.21,-2.84,.15,6.4,.17)
   cyl(shop,roof,j*x,6.51,-1.32,.061,1.13,.061)
   cyl(shop,'#bb7729',j*x,5.94,-1.32,.68,.31,.68)
   ball(shop,'#fff7bd',j*x,5.8,-1.32,.43,.4,.43)
  }
  for(let z=-8;z<4;z+=3.4){
   box(room,pane,5.08*j,4.9,z-1,.27,3.12,2.53)
   box(room,'#f5b742',4.6*j,6.72,z-1,.085,1.5,.085)
   cyl(room,'#fff4ca',4.6*j,6.02,z-1,.54,.19,.52)
  }
 }
 for(const [color,ms] of clusters){
  const o=at(town,new T.InstancedMesh(gem,new T.MeshLambertMaterial({color}),ms.length))
  ms.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=true;o.receiveShadow=true
 }
}
