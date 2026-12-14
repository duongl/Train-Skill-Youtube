import * as T from './three.module.min.js'
export const {sin,cos,PI}=Math, V=T.Vector3
export function at(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function group(p,...xyz){return at(p,new T.Group(),...xyz)}

const mats=new Map(), pbrCache=new Map(), rboxCache=new Map()
const unit=new T.BoxGeometry(), sphere=new T.SphereGeometry(.5,24,18), tube=new T.CylinderGeometry(.5,.5,1,32)

export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

function getStdMat(col,opts={}){
 if(typeof col!=='string')return col
 const k=col+'|'+(opts.rough??.62)+'|'+(opts.metal??.04)+'|'+(opts.emissive||'')+'|'+(opts.op??1)
 if(!pbrCache.has(k)){
  const cfg={color:col,roughness:opts.rough??.62,metalness:opts.metal??.04}
  if(opts.emissive){cfg.emissive=opts.emissive;cfg.emissiveIntensity=opts.ei??.7}
  if(opts.op!=null&&opts.op<1){cfg.transparent=true;cfg.opacity=opts.op}
  const m=new T.MeshStandardMaterial(cfg)
  m.userData.base=col
  pbrCache.set(k,m)
 }
 return pbrCache.get(k)
}

export function mesh(p,geo,col,x,y,z,w=1,h=1,d=1){
 if(typeof col==='string'&&!mats.has(col)){
  const m=new T.MeshStandardMaterial({color:col,roughness:.66,metalness:.04})
  m.userData.base=col;mats.set(col,m)
 }
 const o=at(p,new T.Mesh(geo,mats.get(col)||col),x,y,z)
 o.scale.set(w,h,d);o.receiveShadow=true;o.castShadow=true;return o
}
export const box=(p,...a)=>mesh(p,unit,...a), ball=(p,...a)=>mesh(p,sphere,...a), cyl=(p,...a)=>mesh(p,tube,...a)

// Procedural Sculpted Beveled Box (Roblox R15-Pro smooth edge bevels with clean [0..1] UVs!)
function makeRoundedBoxGeo(w,h,d,r){
 const b=Math.min(r,w*.32,h*.32,d*.32)
 const key=`${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${b.toFixed(3)}`
 if(rboxCache.has(key))return rboxCache.get(key)
 const iw=Math.max(.004,w-2*b), ih=Math.max(.004,h-2*b), id=Math.max(.004,d-2*b)
 const s=new T.Shape(), hw=iw/2, hh=ih/2, cr=Math.min(b*.55,hw*.45,hh*.45)
 s.moveTo(-hw+cr,-hh);s.lineTo(hw-cr,-hh);s.quadraticCurveTo(hw,-hh,hw,-hh+cr)
 s.lineTo(hw,hh-cr);s.quadraticCurveTo(hw,hh,hw-cr,hh)
 s.lineTo(-hw+cr,hh);s.quadraticCurveTo(-hw,hh,-hw,hh-cr)
 s.lineTo(-hw,-hh+cr);s.quadraticCurveTo(-hw,-hh,-hw+cr,-hh)
 const geo=new T.ExtrudeGeometry(s,{depth:id,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:4})
 geo.center()
 // Normalize UVs cleanly onto [0..1] across front/side/back so clothing textures wrap with zero seams!
 const pos=geo.attributes.position, uv=geo.attributes.uv, nrm=geo.attributes.normal
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i), py=pos.getY(i), pz=pos.getZ(i)
  const nx=Math.abs(nrm.getX(i)), ny=Math.abs(nrm.getY(i)), nz=Math.abs(nrm.getZ(i))
  let u,v
  if(nz>=nx&&nz>=ny){u=px/w+.5;v=py/h+.5}
  else if(nx>=ny){u=pz/d+.5;v=py/h+.5}
  else{u=px/w+.5;v=pz/d+.5}
  uv.setXY(i,Math.max(0,Math.min(1,u)),Math.max(0,Math.min(1,v)))
 }
 geo.computeVertexNormals()
 rboxCache.set(key,geo)
 return geo
}

function rbox(p,col,x,y,z,w,h,d,r=.095,matOpts){
 const geo=makeRoundedBoxGeo(w,h,d,r)
 const mat=typeof col==='string'?getStdMat(col,matOpts):col
 const o=at(p,new T.Mesh(geo,mat),x,y,z)
 o.receiveShadow=true;o.castShadow=true;return o
}

// Smooth continuous sculpted Roblox Classic-Pro Head (ZERO horizontal seam rings!)
const headGeo=(()=>{
 const pts=[]
 const R=.90, H=.80
 // Bottom rounded jaw -> smooth full cheeks -> softly domed crown
 pts.push(new T.Vector2(0,-H))
 pts.push(new T.Vector2(.52,-H))
 pts.push(new T.Vector2(.76,-H*.94))
 pts.push(new T.Vector2(.875,-H*.77))
 pts.push(new T.Vector2(.91,-H*.46))
 pts.push(new T.Vector2(.915,0))
 pts.push(new T.Vector2(.905,H*.48))
 pts.push(new T.Vector2(.85,H*.78))
 pts.push(new T.Vector2(.68,H*.95))
 pts.push(new T.Vector2(.38,H))
 pts.push(new T.Vector2(0,H))
 const g=new T.LatheGeometry(pts,44)
 g.computeVertexNormals()
 return g
})()

const font=await new FontFace('FilmVN','url(./BeVietnamPro-Black.ttf)',{weight:'900'}).load()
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
  c.fillStyle=ink;const [words,y]=fit(c,text,W-72,H*.76,Math.floor(H*.62));c.fillText(words,W/2,H/2+y)
 })}))
 const o=box(p,labels.get(k),x,y,z,w,h,.025);o.userData.label=text;o.userData.ink=ink;o.userData.bg=bg;o.castShadow=false;return o
}

// High-Res 1024x768 Lit Stylized Anime-Roblox Face Texture (Responds to 3D Studio Lighting!)
const faces={}
const eyePalettes={
 hero:   {top:'#1b325f',mid:'#2e6ca8',bot:'#7ce3ff',lash:false,blush:'#ff756b55'},
 bob:    {top:'#3b1838',mid:'#7b3264',bot:'#e07ab2',lash:true, blush:'#ff788868'},
 long:   {top:'#24173b',mid:'#4d3378',bot:'#9b7fe0',lash:true, blush:'#ff7c8458'},
 twins:  {top:'#3f1e10',mid:'#804422',bot:'#e59d52',lash:true, blush:'#ff7b6e72'},
 elder:  {top:'#242024',mid:'#4a4242',bot:'#7f7572',lash:false,blush:'#e8846a40'},
 bun:    {top:'#311d24',mid:'#663c48',bot:'#a67482',lash:true, blush:'#ff807c55'},
 cap:    {top:'#2c1910',mid:'#633820',bot:'#b5733e',lash:false,blush:'#f07d584e'},
 driver: {top:'#1b2236',mid:'#394b6e',bot:'#708cb8',lash:false,blush:'#e37d5c40'},
}

function face(mood,blink,styleKey,talk=false,mouthPhase=0){
 const pal=eyePalettes[styleKey]||eyePalettes.hero
 const mShape=talk?(mouthPhase%3):0
 const k=`${mood}|${blink}|${styleKey}|${talk}|${mShape}`
 if(faces[k])return faces[k]
 const map=paint(1024,768,c=>{
  const ink='#1c1222'
  function oval(x,y,a,b,f,s=0){
   c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI)
   if(f){c.fillStyle=f;c.fill()}
   if(s){c.strokeStyle=ink;c.lineWidth=s;c.stroke()}
  }
  function arc(x,y,a,b,u,v,d,col=ink){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v)
   c.strokeStyle=col;c.lineWidth=d;c.lineCap='round';c.stroke()
  }

  // Soft warm airbrushed rosy cheeks + subtle cute nose shadow
  for(let j of [-1,1]){
   const cx=512+j*274, cy=492
   const bg=c.createRadialGradient(cx,cy,8,cx,cy,82)
   bg.addColorStop(0,pal.blush);bg.addColorStop(1,'rgba(255,120,110,0)')
   c.fillStyle=bg;c.beginPath();c.ellipse(cx,cy,84,42,0,0,2*PI);c.fill()
  }
  // Delicate cute tiny nose bridge hint (gives depth without breaking Roblox charm!)
  const ng=c.createRadialGradient(512,448,2,512,448,26)
  ng.addColorStop(0,'rgba(176,94,58,0.22)');ng.addColorStop(1,'rgba(176,94,58,0)')
  c.fillStyle=ng;c.beginPath();c.ellipse(512,450,24,14,0,0,2*PI);c.fill()

  const isWow=mood==='wow', isSad=mood==='sad', isGrin=mood==='grin', isCalm=mood==='calm'
  for(let j of [-1,1]){
   const ex=512+j*186, ey=356
   if(blink){
    arc(ex-82,ey+14,ex,ey+50,ex+82,ey+14,18)
    if(pal.lash)arc(ex+j*74,ey+12,ex+j*92,ey-2,ex+j*104,ey-10,12)
   }else{
    const rx=isWow?112:102, ry=isWow?124:112
    c.save()
    // Upper eyelid clip for calm/relaxed gaze
    if(isCalm){
     c.beginPath();c.rect(ex-140,ey-86,280,224);c.clip()
    }
    // Sclera with soft upper eyelid shadow
    const sg=c.createLinearGradient(ex,ey-ry,ex,ey+ry)
    sg.addColorStop(0,'#dbe3f0');sg.addColorStop(.26,'#ffffff');sg.addColorStop(1,'#f8f9fc')
    oval(ex,ey,rx,ry,sg,9)

    // Multi-layered stylized anime-Roblox iris
    const ix=ex-j*10, iy=ey+(isWow?6:8), irx=isWow?52:60, iry=isWow?68:76
    const ig=c.createLinearGradient(ix,iy-iry,ix,iy+iry)
    ig.addColorStop(0,pal.top);ig.addColorStop(.52,pal.mid);ig.addColorStop(1,pal.bot)
    oval(ix,iy,irx,iry,ig,4)

    // Deep dark pupil + crescent inner glow at bottom of iris
    oval(ix,iy-2,irx*.52,iry*.50,'#130d1a')
    c.beginPath();c.ellipse(ix,iy+iry*.46,irx*.52,iry*.24,0,0,2*PI)
    c.fillStyle='rgba(255,255,255,0.36)';c.fill()

    // Crisp dual specular catchlights (big jewel + tiny secondary sparkle!)
    oval(ix-irx*.36,iy-iry*.36,irx*.28,iry*.22,'#ffffff')
    oval(ix+irx*.32,iy+iry*.30,irx*.13,iry*.11,'rgba(255,255,255,0.88)')
    c.restore()

    // Thick tapered upper lash arch
    const topY=isCalm?ey-82:ey-ry+6
    c.beginPath()
    c.moveTo(ex-rx-4,topY+28)
    c.quadraticCurveTo(ex,topY-20,ex+rx+4,topY+28)
    c.strokeStyle=ink;c.lineWidth=isCalm?17:16;c.lineCap='round';c.stroke()
    if(pal.lash){
     c.beginPath();c.moveTo(ex+j*(rx-2),topY+22);c.quadraticCurveTo(ex+j*(rx+24),topY+6,ex+j*(rx+32),topY-12)
     c.strokeStyle=ink;c.lineWidth=13;c.lineCap='round';c.stroke()
    }
   }

   // Expressive tapered eyebrows
   const by0=isSad?172:isWow?148:isGrin?176:182
   const byM=isSad?196:isWow?112:142
   const by1=isSad?214:isWow?148:isGrin?186:168
   arc(ex-j*88,by0,ex,byM,ex+j*94,by1,17,'#221628')
  }

  // Expressive Mouths + Multi-Shape Talking Lip-Sync!
  if(talk){
   if(mShape===0){
    // Open energetic 'ah' with upper teeth glint & soft coral tongue
    c.save()
    c.beginPath();c.ellipse(512,584,78,56,0,0,2*PI);c.clip()
    oval(512,584,78,56,'#4d1526')
    oval(512,538,68,20,'#ffffff')
    oval(512,624,54,28,'#ff7486')
    c.restore()
    oval(512,584,78,56,null,11)
   }else if(mShape===1){
    // Rounded 'oh'
    c.save()
    c.beginPath();c.ellipse(512,588,52,58,0,0,2*PI);c.clip()
    oval(512,588,52,58,'#4d1526')
    oval(512,626,38,24,'#ff7486')
    c.restore()
    oval(512,588,52,58,null,11)
   }else{
    // Wide friendly 'ee'
    c.save()
    c.beginPath();c.ellipse(512,580,88,36,0,0,2*PI);c.clip()
    oval(512,580,88,36,'#4d1526')
    oval(512,554,84,18,'#ffffff')
    oval(512,606,58,18,'#ff7486')
    c.restore()
    oval(512,580,88,36,null,10)
   }
  }else if(isGrin){
   c.beginPath();c.moveTo(414,552);c.quadraticCurveTo(512,642,610,552)
   c.strokeStyle=ink;c.lineWidth=15;c.lineCap='round';c.stroke()
   arc(598,538,616,546,624,566,9)
  }else if(isWow){
   c.save()
   c.beginPath();c.ellipse(512,586,44,54,0,0,2*PI);c.clip()
   oval(512,586,44,54,'#4d1526')
   oval(512,622,32,20,'#ff7a8b')
   c.restore()
   oval(512,586,44,54,null,11)
  }else if(isSad){
   arc(428,610,512,540,596,610,15)
  }else{
   arc(434,568,510,612,590,564,14)
  }
 })
 const mat=new T.MeshStandardMaterial({
  map,transparent:true,depthWrite:false,roughness:.54,metalness:.0,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 mat.userData.base='#ffffff'
 return faces[k]=mat
}

const colors={
 boy:['#182745','#e4eeff','#ffcc91','#26355b','hero'],kid:['#159bfc','#e4eeff','#ffcd7a','#223971','hero'],
 gran:['#bb3050','#dddce6','#ffd69b','#532141','bun'],young:['#c33743','#42233a','#ffd69b','#522140','bob'],
 driver:['#008782','#432a25','#edac67','#202642','driver']
}

// Smooth Sculpted UGC Hair Strand (Guaranteed outward-facing normals, silky curved Bezier ribbon — ZERO meatballs or inverted shading!)
function sculptStrand(parent,color,pts,rStart=.22,rMid=.24,rEnd=.02,flatZ=.58){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 const segs=16, ring=12
 const positions=[], normals=[], indices=[]
 const upRef=new T.Vector3(0,0,1)
 for(let i=0;i<=segs;i++){
  const t=i/segs
  const p=curve.getPointAt(t)
  const tang=curve.getTangentAt(t).normalize()
  // Stable non-flipping orthonormal frame around curve tangent
  const ref=Math.abs(tang.dot(upRef))>.92?new T.Vector3(1,0,0):upRef
  const right=new T.Vector3().crossVectors(ref,tang).normalize()
  const up=new T.Vector3().crossVectors(tang,right).normalize()
  const rad=t<.42
   ? rStart+(rMid-rStart)*(t/.42)
   : rMid*(1-((t-.42)/.58)**1.5)+rEnd*((t-.42)/.58)
  for(let j=0;j<=ring;j++){
   const a=(j/ring)*2*PI
   const ca=cos(a)*rad, sa=sin(a)*rad*flatZ
   const dx=right.x*ca+up.x*sa, dy=right.y*ca+up.y*sa, dz=right.z*ca+up.z*sa
   positions.push(p.x+dx,p.y+dy,p.z+dz)
   const len=Math.hypot(dx,dy,dz)||1
   normals.push(dx/len,dy/len,dz/len)
  }
 }
 for(let i=0;i<segs;i++){
  for(let j=0;j<ring;j++){
   const a=i*(ring+1)+j, b=a+ring+1
   indices.push(a,a+1,b, b,a+1,b+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const mat=getStdMat(color,{rough:.46,metal:.04})
 mat.side=T.DoubleSide
 const m=new T.Mesh(geo,mat)
 m.castShadow=true;m.receiveShadow=true
 const p0=pts[0], pLast=pts[pts.length-1]
 m.userData.lock={dx:pLast[0]-p0[0],dy:pLast[1]-p0[1],dz:pLast[2]-p0[2],width:rMid}
 parent.add(m)
 return m
}

// Real 3D Sculpted Wire-Frame Glasses (temples cleanly tucked along sides of head!)
function addGlasses3D(head,frameCol='#d6b05c'){
 const gg=group(head,0,.04,.895)
 const rimMat=getStdMat(frameCol,{rough:.26,metal:.78})
 const lensMat=getStdMat('#eef8ff',{rough:.08,metal:.2,op:.16})
 const tor=new T.TorusGeometry(.245,.022,10,28)
 const disc=new T.CircleGeometry(.235,24)
 for(const j of [-1,1]){
  const rim=at(gg,new T.Mesh(tor,rimMat),j*.33,0,0);rim.castShadow=false
  const lens=at(gg,new T.Mesh(disc,lensMat),j*.33,0,-.005);lens.castShadow=false
  // Hinge + sleek curved temple hugging head cleanly from rim edge (x=0.57, z=0) to ear side (x=0.88, z=-0.52)
  const pts=[new T.Vector3(j*.57,.02,0),new T.Vector3(j*.86,.02,-.18),new T.Vector3(j*.88,.02,-.62)]
  const tg=new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.018,8,false)
  const arm=new T.Mesh(tg,rimMat);arm.castShadow=false;gg.add(arm)
 }
 // Nose bridge
 const br=at(gg,new T.Mesh(new T.TorusGeometry(.09,.018,8,16,PI),rimMat),0,.01,0);br.castShadow=false
}

// Curved 3D Over-Head Gaming Headphones for Rô (connects both glowing cyan earcups cleanly!)
function addHeadphones(head){
 const hg=group(head,0,0,0)
 // Sculpted padded headband arch curving cleanly over hair crown
 const bandPts=[]
 for(let i=0;i<=16;i++){
  const a=PI*(i/16)
  bandPts.push(new T.Vector3(cos(a)*1.04,sin(a)*1.06+.04,-.02))
 }
 const bandCurve=new T.CatmullRomCurve3(bandPts)
 const bandGeo=new T.TubeGeometry(bandCurve,28,.075,12,false)
 const band=new T.Mesh(bandGeo,getStdMat('#14192e',{rough:.38,metal:.25}))
 band.castShadow=true;hg.add(band)
 // Glowing cyan top accent strip along headband
 const stripGeo=new T.TubeGeometry(bandCurve,24,.028,8,false)
 const strip=new T.Mesh(stripGeo,getStdMat('#49efff',{rough:.25,metal:.1,emissive:'#26d9f5',ei:.55}))
 strip.position.y=.045;hg.add(strip)

 for(const j of [-1,1]){
  // Soft ear cushion
  const pad=cyl(hg,getStdMat('#1e243d',{rough:.72,metal:.05}),j*.94,-.02,0,.72,.16,.72)
  pad.rotation.z=PI/2
  // Outer matte shell
  const cup=cyl(hg,getStdMat('#11162b',{rough:.32,metal:.35}),j*1.04,-.02,0,.64,.20,.64)
  cup.rotation.z=PI/2
  // Glowing cyan LED ring
  const led=cyl(hg,getStdMat('#4df5ff',{rough:.2,metal:.1,emissive:'#32e9ff',ei:.85}),j*1.145,-.02,0,.48,.05,.48)
  led.rotation.z=PI/2
  // Center brushed metallic cap
  const cap=cyl(hg,getStdMat('#1f2648',{rough:.28,metal:.55}),j*1.175,-.02,0,.32,.05,.32)
  cap.rotation.z=PI/2
 }
}

// Sculpted Roblox UGC Hair & Tailored Outfit Details for Every Style!
function styleCharacter(head,torso,style,hair,coat,pants){
 const hairDark=new T.Color(hair).offsetHSL(0,.02,-.035).getStyle()
 const hairHi=new T.Color(hair).offsetHSL(0,.03,.025).getStyle()

 if(style==='hero'){
  // Rô Tóc Bạc — Asymmetrical Flowing Anime-UGC Silver-Ice Hair + Over-Head Cyan Headphones + Tech Jacket!
  const pal=['#bccfe8',hair,'#f4f9ff','#d4e3f7']
  const cap=ball(head,getStdMat(pal[0],{rough:.46,metal:.04}),0,.48,-.14,1.94,1.16,1.88)
  cap.castShadow=true
  // Stylish asymmetrical swept-right anime locks (natural, dynamic silhouette!)
  const backLocks=[
   [[-.62,.54,-.18],[-.66,1.02,-.56],[-.42,1.34,-.90]],
   [[-.26,.64,-.16],[-.14,1.18,-.52],[.22,1.48,-.86]],
   [[.14,.66,-.14],[.42,1.16,-.48],[.82,1.44,-.80]],
   [[.52,.58,-.18],[.88,1.00,-.48],[1.22,1.24,-.74]],
   [[.74,.38,-.16],[1.10,.66,-.44],[1.30,.78,-.70]],
   [[-.76,.36,-.18],[-1.02,.58,-.46],[-1.12,.70,-.72]],
   [[-.44,.32,-.66],[-.58,.20,-1.02],[-.62,-.08,-1.14]],
   [[0,.34,-.70],[.08,.20,-1.08],[.16,-.14,-1.18]],
   [[.44,.32,-.66],[.64,.20,-1.02],[.74,-.08,-1.12]],
  ]
  backLocks.forEach((pts,i)=>sculptStrand(head,pal[i%4],pts,.26,.28,.025,.60))
  // Swept layered anime forehead bangs framing Rô's eyes cleanly
  const bangs=[
   [[-.66,.66,.32],[-.84,.42,.70],[-.90,.02,.70]],
   [[-.42,.80,.42],[-.54,.54,.84],[-.66,.26,.92]],
   [[-.12,.84,.48],[-.26,.58,.90],[-.44,.28,.96]],
   [[.16,.84,.46],[.04,.58,.90],[-.12,.28,.97]],
   [[.46,.78,.40],[.54,.52,.86],[.64,.22,.91]],
   [[.68,.64,.30],[.84,.40,.68],[.90,.02,.68]],
  ]
  bangs.forEach((pts,i)=>sculptStrand(head,pal[(i+1)%4],pts,.23,.23,.03,.54))
  addHeadphones(head)

  // Detailed Tech Streetwear Zip Jacket (turned collar, zipper + pull, cyan piping, angled pockets, hem!)
  rbox(torso,'#0d142b',0,.10,0,1.88,.22,1.06,.05) // Waist ribbed hem
  rbox(torso,'#36d8ef',0,.86,.515,.065,1.52,.04,.02,{rough:.35,metal:.2,emissive:'#1fb7d9',ei:.22}) // Center zip track
  rbox(torso,'#cde7f7',0,1.22,.545,.095,.16,.045,.02,{rough:.25,metal:.65}) // Metallic zipper pull
  for(const j of [-1,1]){
   // Vertical glowing tech piping stripes
   rbox(torso,'#28d1eb',j*.68,.86,.505,.075,1.50,.04,.02,{rough:.35,emissive:'#1ab6d9',ei:.25})
   // Angled pocket welt + subtle dark trim
   const pk=rbox(torso,'#2d62b8',j*.40,.48,.515,.42,.085,.055,.02)
   pk.rotation.z=.26*j
   // Sculpted popped jacket lapels with cyan edge highlight
   const lap=rbox(torso,'#091026',j*.46,1.56,.49,.62,.30,.15,.045)
   lap.rotation.z=j*.46;lap.rotation.y=-j*.14
   const trim=rbox(torso,'#62f3ff',j*.46,1.49,.565,.58,.045,.035,.015,{rough:.25,emissive:'#38e8ff',ei:.45})
   trim.rotation.z=j*.46;trim.rotation.y=-j*.14
  }
  // Back hood fold cleanly sculpted behind neck
  rbox(torso,'#0d142c',0,1.48,-.52,1.34,.42,.26,.11)
  return
 }

 if(style==='elder'){
  // Ông Bảy — Refined Combed Silver Hair + 3D Wire Glasses + Sculpted Mustache + Watchmaker Cardigan!
  ball(head,getStdMat(hair,{rough:.52}),0,.52,-.14,1.92,.96,1.82)
  // Smooth combed-back side & top hair waves
  for(const j of [-1,1]){
   sculptStrand(head,hair,[[j*.25,.76,.40],[j*.66,.70,.24],[j*.86,.32,-.26]],.24,.24,.08,.55)
   sculptStrand(head,hairHi,[[j*.52,.52,.32],[j*.86,.36,.10],[j*.88,.02,-.24]],.20,.19,.07,.50)
   // Sculpted curved white mustache (cleanly arched, not flat blobs!)
   sculptStrand(head,'#f7f2ea',[[j*.04,-.24,.88],[j*.20,-.24,.91],[j*.34,-.30,.85]],.075,.072,.02,.72)
  }
  addGlasses3D(head,'#b4c2d6')
  // Knit Cardigan with crisp white collared shirt underneath + golden buttons + pocket
  rbox(torso,'#f3efe6',0,1.52,.44,.64,.36,.16,.05) // Inner shirt collar
  for(const j of [-1,1]){
   const cl=rbox(torso,'#ffffff',j*.26,1.56,.51,.30,.20,.06,.025);cl.rotation.z=j*.35
  }
  rbox(torso,'#104d52',0,.82,.50,.14,1.38,.05,.02) // Placket strip
  for(const y of [.38,.74,1.10])ball(torso,getStdMat('#f5c65c',{rough:.3,metal:.5}),0,y,.535,.13,.13,.07)
  rbox(torso,'#114b51',.48,1.02,.51,.44,.34,.055,.03) // Watchmaker breast pocket
  rbox(torso,'#f3efe6',.48,1.18,.52,.34,.045,.045,.015) // Pocket handkerchief rim
  return
 }

 if(style==='bun'){
  // Bà Tư — Smooth Silver Hair + Braided Chignon Bun + Hairpin + 3D Gold Glasses + Baker's Apron!
  ball(head,getStdMat(hair,{rough:.5}),0,.52,-.14,1.94,1.02,1.86)
  ball(head,getStdMat(hair,{rough:.52}),0,.12,-.52,1.86,1.52,1.18)
  // Smooth parted soft bangs framing forehead (ZERO meatballs!)
  for(const j of [-1,1]){
   sculptStrand(head,hair,[[0,.78,.48],[j*.44,.70,.72],[j*.84,.36,.52]],.24,.24,.08,.54)
   sculptStrand(head,hairHi,[[j*.20,.76,.46],[j*.64,.58,.62],[j*.90,.16,.36]],.22,.22,.07,.54)
  }
  // Tidy high chignon bun + wooden decorative hairpin
  ball(head,getStdMat(hair,{rough:.48}),0,1.18,-.26,.94,.76,.88)
  const pin=cyl(head,getStdMat('#8c4328',{rough:.4,metal:.15}),0,1.22,-.26,.06,1.36,.06)
  pin.rotation.z=1.22
  ball(head,getStdMat('#f5c14e',{rough:.28,metal:.5}),-.64,1.44,-.26,.16,.16,.16)
  addGlasses3D(head,'#dfb55a')
  // Sculpted Baker's Apron (flat crisp bib, shoulder straps, waist tie, front pocket!)
  rbox(torso,'#fff0d4',0,.70,.505,1.32,1.24,.07,.035)
  rbox(torso,'#d64d42',0,.48,.55,.84,.38,.05,.025) // Apron front pocket
  rbox(torso,'#fff0d4',0,.96,0,1.90,.13,1.04,.03) // Apron waist band
  for(const j of [-1,1])rbox(torso,'#ffe7be',j*.50,1.42,.48,.16,.58,.12,.03) // Shoulder straps
  return
 }

 if(style==='cap'||style==='driver'){
  const isDrv=style==='driver'
  // Neat short side hair peeking under cap
  ball(head,getStdMat(hair,{rough:.55}),0,.22,-.32,1.82,1.18,1.56)
  for(const j of [-1,1])sculptStrand(head,hair,[[j*.76,.42,.22],[j*.88,.22,.16],[j*.88,-.04,.02]],.16,.15,.06,.45)
  // Sculpted 3D Cap (curved dome + visor!)
  const capCol=isDrv?'#17314c':coat
  const dome=ball(head,getStdMat(capCol,{rough:.62}),0,.64,-.04,1.98,.86,1.96)
  dome.castShadow=true
  if(isDrv){
   // Structured peaked transit driver cap
   cyl(head,getStdMat('#17314c',{rough:.58}),0,.86,-.02,2.04,.34,1.98)
   cyl(head,getStdMat('#e5ba56',{rough:.35,metal:.45}),0,.64,.02,1.94,.08,1.90) // Gold braid band
   const vis=rbox(head,'#111926',0,.56,.88,1.62,.09,.82,.04,{rough:.22,metal:.25})
   vis.rotation.x=.14
   // Smart transit uniform shirt collar + dark navy tie + golden epaulettes + chest pockets
   for(const j of [-1,1]){
    const cl=rbox(torso,'#e9f3ff',j*.26,1.60,.49,.34,.18,.08,.025);cl.rotation.z=j*.30
    rbox(torso,'#f3be42',j*.64,1.72,0,.44,.085,.44,.03,{rough:.35,metal:.45}) // Epaulette
    rbox(torso,'#144d7e',j*.46,1.06,.505,.40,.32,.05,.02) // Pocket
   }
   rbox(torso,'#12203b',0,1.04,.515,.18,.98,.055,.025) // Uniform necktie
  }else{
   // Sporty courier baseball cap + top button + curved visor
   ball(head,getStdMat(hairDark,{rough:.5}),0,1.07,-.04,.16,.09,.16)
   const vis=rbox(head,'#1c273b',0,.56,.86,1.66,.09,.86,.045,{rough:.52})
   vis.rotation.x=.12
   // Courier jacket collar, front zipper, subtle light reflector bands (NO text/numbers!)
   rbox(torso,'#1d293e',0,.86,.505,.07,1.48,.04,.02)
   rbox(torso,'#ffe699',0,.52,0,1.88,.12,1.04,.025,{rough:.35,metal:.15}) // High-vis reflector band
   for(const j of [-1,1]){
    const cl=rbox(torso,'#1d293e',j*.40,1.62,.46,.48,.22,.14,.04);cl.rotation.z=j*.35
   }
  }
  return
 }

 // Female / Youth Sculpted Layered UGC Hairstyles: 'bob' (Mi), 'long' (Cô Lan), 'twins' (Na)!
 ball(head,getStdMat(hair,{rough:.46,metal:.04}),0,.52,-.12,1.98,1.10,1.90)
 ball(head,getStdMat(hair,{rough:.48,metal:.04}),0,.08,-.52,1.94,1.64,1.22)
 // Full curved forehead fringe base + soft layered swept bangs (rich consistent hair color, ZERO gaps!)
 const fringe=ball(head,getStdMat(hair,{rough:.46,metal:.04}),0,.62,.42,1.76,.62,1.12)
 fringe.castShadow=true
 const frontBangs=[
  [[-.72,.64,.32],[-.88,.34,.64],[-.92,-.08,.60]],
  [[-.48,.76,.48],[-.56,.54,.84],[-.66,.28,.90]],
  [[-.16,.82,.54],[-.26,.58,.90],[-.38,.32,.95]],
  [[.14,.82,.54],[.22,.58,.90],[.34,.30,.95]],
  [[.46,.76,.48],[.58,.54,.84],[.70,.28,.90]],
  [[.72,.64,.32],[.88,.34,.64],[.92,-.08,.60]],
 ]
 frontBangs.forEach((pts,i)=>sculptStrand(head,i%2?hair:hairHi,pts,.24,.25,.05,.52))

 if(style==='long'){
  // Cô Lan — Flowing Long Side Curtains + Full Back Hair Sheet
  for(const j of [-1,1]){
   sculptStrand(head,hair,[[j*.76,.48,.24],[j*.96,-.15,.30],[j*.86,-1.18,.26]],.26,.30,.12,.52)
   sculptStrand(head,hairDark,[[j*.62,.36,-.44],[j*.74,-.36,-.56],[j*.62,-1.28,-.48]],.28,.32,.14,.55)
  }
  sculptStrand(head,hair,[[0,.36,-.64],[0,-.44,-.74],[0,-1.32,-.64]],.46,.52,.22,.46)
 }else if(style==='twins'){
  // Na — Adorable Sculpted Twin Buns with 3D Golden-Yellow Ribbon Bows!
  for(const j of [-1,1]){
   sculptStrand(head,hair,[[j*.76,.46,.22],[j*.92,.02,.28],[j*.84,-.46,.20]],.22,.22,.08,.50)
   ball(head,getStdMat(hair,{rough:.44}),j*1.06,.48,-.18,.68,.76,.68)
   // 3D Cute Ribbon Bow on each twin bun
   const bow=group(head,j*.94,.52,.16);bow.rotation.z=-j*.25;bow.rotation.y=j*.35
   rbox(bow,'#ffca45',0,0,0,.16,.16,.14,.05)
   rbox(bow,'#ffca45',-.18,.04,0,.22,.16,.08,.04).rotation.z=.28
   rbox(bow,'#ffca45',.18,.04,0,.22,.16,.08,.04).rotation.z=-.28
  }
 }else{
  // Mi ('bob') — Sleek Inward-Curling Cheek Bob + 2 Golden Hairclips!
  for(const j of [-1,1]){
   sculptStrand(head,hair,[[j*.78,.48,.22],[j*.94,.02,.26],[j*.82,-.58,.18]],.25,.26,.09,.52)
   sculptStrand(head,hairDark,[[j*.58,.24,-.50],[j*.68,-.22,-.56],[j*.52,-.64,-.46]],.24,.24,.10,.55)
  }
  for(const dy of [0,.14]){
   const clip=rbox(head,'#ffe055',.72,.44+dy,.76,.34,.055,.08,.02,{rough:.25,metal:.55})
   clip.rotation.z=.38;clip.rotation.y=-.35
  }
 }

 // Clean Flat Tailored Peter-Pan Collar + Waist Hem (COMPLETELY replaces the old floating pink ball!)
 for(const j of [-1,1]){
  const colL=rbox(torso,'#fff4dc',j*.34,1.60,.45,.52,.18,.22,.05)
  colL.rotation.z=j*.22;colL.rotation.y=-j*.14
 }
 // Delicate tiny pearl/button detail at center collar + neat waist trim
 ball(torso,getStdMat('#fff6de',{rough:.3,metal:.2}),0,1.46,.52,.13,.13,.07)
 rbox(torso,'#fff2d6',0,.26,0,1.86,.10,1.02,.03) // Crisp shirt bottom hem
}

// Clean High-Res Woven PBR Fabric Texture (NO tacky cardboard dashed box borders!)
const fabrics=new Map()
function fabric(base){
 if(!fabrics.has(base)){
  const map=paint(512,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,512)
   // Subtle soft vertical cylindrical shading + warm top light falloff
   const gH=c.createLinearGradient(0,0,512,0)
   gH.addColorStop(0,'rgba(8,10,24,0.22)')
   gH.addColorStop(.18,'rgba(255,255,255,0.06)')
   gH.addColorStop(.5,'rgba(255,255,255,0.10)')
   gH.addColorStop(.82,'rgba(8,10,24,0.05)')
   gH.addColorStop(1,'rgba(8,10,24,0.24)')
   c.fillStyle=gH;c.fillRect(0,0,512,512)
   const gV=c.createLinearGradient(0,0,0,512)
   gV.addColorStop(0,'rgba(255,255,255,0.10)')
   gV.addColorStop(.75,'rgba(0,0,0,0)')
   gV.addColorStop(1,'rgba(6,10,22,0.22)')
   c.fillStyle=gV;c.fillRect(0,0,512,512)
   // Fine woven cotton micro-texture
   c.fillStyle='rgba(255,255,255,0.035)'
   for(let y=0;y<512;y+=6)c.fillRect(0,y,512,2)
   c.fillStyle='rgba(0,0,0,0.03)'
   for(let x=0;x<512;x+=6)c.fillRect(x,0,2,512)
   // Gentle subtle fabric tension creases near waist
   for(let j of [1,-1]){
    c.save();if(j<0){c.translate(512,0);c.scale(-1,1)}
    c.fillStyle='rgba(8,12,28,0.14)'
    for(let n=0;n<3;n++){
     const y=325+48*n
     c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(44,y-7,96+n*12,y-24);c.lineTo(0,y+8);c.fill()
    }
    c.restore()
   }
  })
  const m=new T.MeshStandardMaterial({map,roughness:.76,metalness:.03})
  m.userData.base=base;m.userData.fabric=true;fabrics.set(base,m)
 }
 return fabrics.get(base)
}

// Detailed 3D Sculpted Sneaker on each foot (sole, toe-cap, upper, heel collar, tongue & laces!)
function addSneaker(shin,shoeCol,accentCol){
 const sg=group(shin,0,-.82,0)
 // Chunky light midsole
 rbox(sg,'#e2ebf5',0,-.16,.08,.90,.15,1.14,.05,{rough:.68})
 // Dark grippy outsole rim
 rbox(sg,'#1c2436',0,-.23,.08,.92,.05,1.16,.02,{rough:.85})
 // Sculpted main shoe upper
 rbox(sg,shoeCol,0,-.01,.05,.86,.28,1.06,.09,{rough:.62})
 // Rounded rubber toe cap
 rbox(sg,'#eef4fb',0,-.06,.48,.76,.18,.30,.08,{rough:.45})
 // Raised padded tongue & accent heel tab
 const tng=rbox(sg,accentCol,0,.11,.32,.46,.16,.18,.04,{rough:.65});tng.rotation.x=-.35
 // Crisp 3 horizontal lace bars
 for(let k=0;k<3;k++)rbox(sg,'#f5f9ff',0,.06-k*.055,.45+k*.035,.38,.032,.04,.012,{rough:.5})
}

export function makeCast(root,cast){
 const roster={}
 const presets=cast||Object.fromEntries(Object.entries(colors).map(([id,[coat,hair,skin,pants,style]])=>[id,{coat,hair,skin,pants,style}]))
 for(const [id,{coat,hair,skin,pants,style}] of Object.entries(presets)){
  const g=group(root)
  const resolvedStyle=style||(id==='driver'?'driver':id==='gran'?'bun':id==='young'?'bob':'hero')
  const kid=id==='kid'||resolvedStyle==='twins'
  const grand=['gran'].includes(id)||resolvedStyle==='bun'
  g.scale.setScalar(kid?.69:1)

  const torso=group(g,0,1.66,0)
  const head=group(torso,0,2.52,0)
  const arms=[], forearms=[], legs=[], shins=[]

  // Sculpted Beveled R15-Pro Torso + Pelvis Belt (crisp studio bevels!)
  rbox(torso,fabric(coat),0,.88,0,1.82,1.66,.96,.085)
  rbox(torso,fabric(pants),0,.08,0,1.82,.22,.98,.055)

  // Apply custom sculpted UGC hair + tailored apparel
  styleCharacter(head,torso,resolvedStyle,hair,coat,pants)

  // Smooth neck + Continuous Lathe-Sculpted Classic Roblox Head (rotate PI so lathe seam hides in back!)
  cyl(torso,getStdMat(skin,{rough:.64}),0,1.76,0,.78,.36,.74)
  const headMesh=at(head,new T.Mesh(headGeo,getStdMat(skin,{rough:.62})),0,0,0)
  headMesh.scale.set(1,1,.94);headMesh.rotation.y=PI;headMesh.castShadow=true;headMesh.receiveShadow=true

  // Lit 1024x768 Face Canvas conforming cleanly to sculpted head front
  const eyesGeo=new T.CylinderGeometry(.922,.922,1.22,48,1,true,-1.08,2.16)
  const eyes=mesh(head,eyesGeo,face('calm',false,resolvedStyle,false,0),0,-.02,0,1,1,.94)
  eyes.castShadow=false;eyes.receiveShadow=true;eyes.userData.eyes=true

  // Articulated 2-Segment R15 Arms & Legs with Crisp Sleek Roblox Bevels + Seamless Joint Hinges!
  const shoeCol=grand?'#6b332d':resolvedStyle==='hero'?'#121d38':'#18233d'
  const shoeAcc=resolvedStyle==='hero'?'#42def2':coat
  const cuffCol=grand?'#f5b16a':resolvedStyle==='hero'?'#e4f7ff':'#f2f7fc'

  for(let j of [-1,1]){
   // Leg (Thigh + Seamless Knee Joint + Shin + 3D Sneaker)
   const leg=group(g,j*.455,1.68,0);legs.push(leg)
   rbox(leg,fabric(pants),0,-.40,0,.86,.86,.90,.062) // Sleek beveled thigh
   const shin=group(leg,0,-.78,0);shins.push(shin)
   cyl(shin,fabric(pants),0,0,0,.82,.78,.82).rotation.z=PI/2 // Smooth knee joint bridge
   rbox(shin,fabric(pants),0,-.37,0,.84,.80,.88,.060) // Sleek beveled shin
   addSneaker(shin,shoeCol,shoeAcc)

   // Arm (UpperArm + Seamless Elbow Joint + Forearm + Cuff + Sculpted Hand!)
   const arm=group(torso,j*1.32,1.38,0);arms.push(arm)
   rbox(arm,fabric(coat),0,-.28,0,.80,.82,.86,.068) // Crisp beveled upper sleeve
   if(resolvedStyle==='hero')rbox(arm,'#3cdcf2',0,-.56,0,.83,.10,.89,.028,{rough:.32,emissive:'#1fb8db',ei:.3})
   const forearm=group(arm,0,-.64,0);forearms.push(forearm)
   cyl(forearm,fabric(coat),0,0,0,.76,.74,.76).rotation.z=PI/2 // Smooth elbow joint bridge
   rbox(forearm,fabric(coat),0,-.22,0,.78,.58,.84,.062) // Crisp beveled lower sleeve
   rbox(forearm,cuffCol,0,-.46,0,.81,.13,.87,.035) // Sleeve cuff
   // Sculpted beveled hand + subtle inner thumb contour
   rbox(forearm,skin,0,-.68,0,.72,.38,.74,.082,{rough:.62})
   rbox(forearm,skin,-j*.34,-.64,.22,.18,.22,.22,.055,{rough:.62})
  }

  roster[id]={
   g,head,torso,arms,forearms,legs,shins,kid,
   emote:(m,b,talk,phase=0)=>{
    eyes.material=face(m,b,resolvedStyle,talk,phase)
    eyes.userData.mood=m;eyes.userData.talking=!!talk;eyes.userData.blink=b
   }
  }
 }
 return roster
}

export function act(r,motion,mood,t,dt,beat,side,angle,u=0,move=null){
 const run=motion==='run'||motion==='sprint'||motion==='chase'
 const walk=motion==='walk', sneak=motion==='sneak', wave=motion==='wave', sit=motion==='sit'
 const inspect=motion==='inspect', pickup=motion==='pickup', knock=motion==='knock'
 const shock=motion==='shock', think=motion==='think', explain=motion==='explain', cheer=motion==='cheer'
 const reach=['reach','point','shake'].includes(motion)
 const moving=run||walk||sneak
 const spd=motion==='sprint'||motion==='chase'?15.5:run?13.2:walk?7.6:sneak?5.2:0
 const idle=sin(t*4.6), step=sin(spd*dt)
 const easeU=u*u*(3-2*u)

 r.g.visible=true
 // Dynamic 3D Locomotion across the scene (ZERO standing frozen in one spot!)
 let px=side, py=0, pz=0, yaw=angle+.07*sin(dt*3.4)
 if(move&&move.from&&move.to){
  px=move.from[0]+(move.to[0]-move.from[0])*easeU
  pz=move.from[1]+(move.to[1]-move.from[1])*easeU
  const dx=move.to[0]-move.from[0], dz=move.to[1]-move.from[1]
  if(Math.hypot(dx,dz)>.25&&move.autoYaw!==false)yaw=Math.atan2(dx,dz)
 }else if(run){
  pz=-3.4*(1-easeU)+.55*easeU
  px=side+sin(u*PI)*.32*(angle>=0?1:-1)
 }else if(walk){
  pz=-2.35*(1-easeU)+.35*easeU
  px=side+(angle>=0?.45:-.45)*(u-.5)
 }else if(sneak){
  px=side+(angle>=0?1.35:-1.35)*(easeU-.5)
  pz=-.7*(1-easeU)+.25*easeU
 }else if(shock){
  pz=-.78*Math.min(1,dt*4.2)
 }else if(explain||think){
  px=side+.26*sin(dt*2.4)
 }else if(pickup){
  pz=.38*Math.sin(Math.min(1,u)*PI)
 }

 if(run)py=.26*Math.abs(step)
 else if(walk)py=.11*Math.abs(step)
 else if(sneak)py=-.22+.07*Math.abs(step)
 else if(cheer)py=.48*Math.abs(sin(dt*9.5))
 else if(shock)py=.30*Math.exp(-5.5*dt)*Math.abs(sin(dt*14))
 else if(pickup){
  const crouch=Math.sin(Math.min(1,dt*1.65)*PI)
  py=-.56*crouch
 }

 r.g.position.set(px,py,pz)
 r.g.rotation.y=yaw

 // Expressive Torso Posture (leans into sprinting, bends to pick up, recoils in shock, sways while talking!)
 const crouchAmt=pickup?Math.sin(Math.min(1,dt*1.65)*PI):0
 r.torso.rotation.x=run?.24:walk?.08:sneak?.26:pickup?.58*crouchAmt:inspect?.18:shock?-.16*Math.exp(-2.8*dt):knock?.12:explain?.06*sin(t*5):.03*idle
 r.torso.rotation.z=walk?.045*step:run?.075*step:explain?.06*sin(t*3.8):think?.04*sin(t*2.2):0
 r.torso.position.y=1.66+(moving?0:.042*idle)

 // Active Head Tracking & Reactions
 const headYaw=sneak?.48*sin(dt*4.5):shock?.16*sin(dt*22):think?.22*sin(dt*2.2):explain?.18*sin(t*4.2):.12*sin(3.4*t)+.15*angle
 const headPitch=pickup?.45*crouchAmt:inspect?.24:motion==='look'?.20:shock?-.18:cheer?-.14:.06*sin(6*t)-beat*.18
 const headRoll=think?.16:explain?.09*cos(t*4.5):inspect?.12*sin(t*3):.07*cos(4*t)+beat*.12
 r.head.rotation.set(headPitch,headYaw,headRoll)
 r.emote(mood,t%2.95<.095&&dt>.16,false,0)

 // Articulated R15 2-Segment Legs (Knees) & Arms (Elbows) for EVERY Physical Action!
 r.legs.forEach((l,i)=>{
  const j=i*2-1, a=r.arms[i], fa=r.forearms[i], sh=r.shins[i]
  if(sit){
   r.g.position.y=-.54
   l.rotation.x=-1.36-.07*sin(4.5*t+i)
   sh.rotation.x=1.28+.06*sin(4.5*t+i)
  }else if(run){
   const sw=j*.86*step
   l.rotation.x=sw
   sh.rotation.x=Math.max(.12,sw*1.05+.38)
  }else if(walk){
   const sw=j*.54*step
   l.rotation.x=sw
   sh.rotation.x=Math.max(.06,sw*.75+.18)
  }else if(sneak){
   const sw=j*.46*step
   l.rotation.x=-.42+sw
   sh.rotation.x=.78+Math.max(0,sw*.5)
  }else if(pickup){
   l.rotation.x=-.95*crouchAmt
   sh.rotation.x=1.35*crouchAmt
  }else if(cheer){
   l.rotation.x=-.22*Math.abs(sin(dt*9.5))
   sh.rotation.x=.38*Math.abs(sin(dt*9.5))
  }else if(shock){
   l.rotation.x=-.22*Math.exp(-2.5*dt)
   sh.rotation.x=.34*Math.exp(-2.5*dt)
  }else{
   // Subtle lively weight shift even when standing & speaking
   l.rotation.x=.05*j*sin(t*3.2)
   sh.rotation.x=.04+.03*Math.abs(sin(t*3.2))
  }

  // Expressive Arms + Bent Elbows matching exact story beat!
  if(shock){
   a.rotation.x=-1.52+.12*sin(dt*18)
   a.rotation.z=j*.36
   fa.rotation.x=-.92
   fa.rotation.z=-j*.26
  }else if(cheer){
   a.rotation.x=-2.58+.18*sin(dt*11+i)
   a.rotation.z=j*.32
   fa.rotation.x=-.25
   fa.rotation.z=0
  }else if(pickup){
   a.rotation.x=i===1?(-1.05*crouchAmt-.65*(1-crouchAmt)):(-.35*crouchAmt-.18)
   a.rotation.z=j*.14
   fa.rotation.x=i===1?(-.22*crouchAmt-.75*(1-crouchAmt)):-.35
   fa.rotation.z=-j*.12
  }else if(inspect){
   a.rotation.x=-.95+.06*sin(t*5)
   a.rotation.z=-j*.26
   fa.rotation.x=-.88
   fa.rotation.z=-j*.18
  }else if(knock){
   const tap=Math.abs(sin(dt*18))
   a.rotation.x=i===1?(-1.22-.36*tap):-.22
   a.rotation.z=i===1?-.16:j*.12
   fa.rotation.x=i===1?(-.75-.45*tap):-.28
   fa.rotation.z=0
  }else if(think){
   a.rotation.x=i===1?-1.18:-.52
   a.rotation.z=i===1?-.34:.28
   fa.rotation.x=i===1?-1.12:-.82
   fa.rotation.z=i===1?-.18:.24
  }else if(explain){
   const ph=sin(t*6.4+i*1.9)
   a.rotation.x=-.74+.28*ph-.16*beat
   a.rotation.z=j*(.26+.16*cos(t*4.8))
   fa.rotation.x=-.72-.22*ph
   fa.rotation.z=-j*.12
  }else if(sneak){
   a.rotation.x=-.62+.18*j*step
   a.rotation.z=j*.22
   fa.rotation.x=-.78
   fa.rotation.z=-j*.14
  }else if(wave&&!i){
   a.rotation.x=-.25
   a.rotation.z=-2.18+.32*sin(dt*12)
   fa.rotation.x=-.45+.34*sin(dt*12)
   fa.rotation.z=-.15
  }else if(run){
   a.rotation.x=-l.rotation.x*.95
   a.rotation.z=j*.14
   fa.rotation.x=-.96
   fa.rotation.z=-j*.08
  }else if(walk){
   a.rotation.x=-l.rotation.x*.85
   a.rotation.z=j*.10
   fa.rotation.x=-.38-.12*Math.max(0,-l.rotation.x)
   fa.rotation.z=0
  }else if(reach){
   a.rotation.x=-.88+.10*sin(t*5.5)-.26*beat
   a.rotation.z=-j*.22
   fa.rotation.x=-.68-.18*beat
   fa.rotation.z=-j*.14
  }else if(motion==='hide'){
   a.rotation.x=.92;a.rotation.z=j*.14;fa.rotation.x=-.35;fa.rotation.z=0
  }else{
   a.rotation.x=-.24+j*.18*sin(t*4.4)
   a.rotation.z=j*(.12+.07*cos(4.2*t)+.14*beat)
   fa.rotation.x=-.32-.09*sin(t*4.4)
   fa.rotation.z=0
  }
 })
}
