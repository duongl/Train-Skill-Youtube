import {market} from './market.js'
import * as T from './three.module.min.js'
import {at,group,box,ball,cyl,label,paint,PI,sin,cos} from './cast.js'
let seed=121
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function surface(color,kind,repeat){
 const map=paint(512,512,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,512)
 for(let i=0;i<19000;i++){
 c.fillStyle=rand()<.5?'#00000014':'#ffffff12'
 c.fillRect(rand()*512,rand()*512,kind==='wood'?rand()*52:3,2)
 }
 c.fillStyle='#23192760'
 for(let j=0;j<8;j++){
 c.fillRect(0,j*64,512,3)
 if(kind!=='wood')for(let i=0;i<4;i++)c.fillRect(i*128+j%2*64,j*64,3,64)
 }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat)
 const mat=new T.MeshPhongMaterial({map});mat.userData.base=color;return mat
}
const wood=surface('#9e4e29','wood',[2,1]),road=surface('#656883','tile',[7,8]),brick=surface('#b94829','wall',[3,3])
const lamp=new T.MeshBasicMaterial({color:'#fff4ac'}),mint=new T.MeshBasicMaterial({color:'#5dffec'})
function loaf(p,x,y,z,size=1){
 const g=group(p,x,y,z);g.scale.setScalar(size)
 ball(g,'#b55213',0,-.15,0,2.31,.57,.87)
 for(const [i,c] of ['#5fba32','#ec4723','#f2c969'].entries())ball(g,c,.05,.015+i*.07,.045,2.21-.05*i,.24,.97)
 ball(g,'#ff9d25',0,.26,0,2.36,.66,.97)
 for(let j=-1;j<=1;j++)ball(g,'#ffe391',j*.49,.47,.24,.118,.26,.46).rotation.z=-.57
 return g
}
function parcel(p,x,y,z,fancy=false,name='RÔ'){
 const q=group(p,x,y,z)
 box(q,'#0377c8',0,0,0,1.86,1.24,1.27)
 box(q,'#03aee4',0,.03,.642,1.7,1.05,.03)
 box(q,'#f59f16',0,0,0,.25,1.28,1.33)
 const lid=group(q,0,.66,0)
 box(lid,'#0657a4',0,.02,0,1.99,.23,1.38)
 box(lid,'#ffca36',0,.02,0,.29,.25,1.4)
 if(fancy){lid.userData.address=label(q,name,0,.025,.686,1.29,.48,'#fff4c8','#522422');box(q,mint,0,.56,0,1.85,.07,1.31)}
 return lid
}
function vehicle(p,signs){
 const g=group(p,0,0,-6)
 box(g,'#ed411a',0,3.35,0,14,5.5,4.6)
 box(g,'#ffb612',0,5.11,0,14.12,2.56,4.65)
 box(g,'#ede3c3',0,6.4,0,14.2,.26,4.77)
 box(g,'#ffe7b4',0,2.34,2.31,14,.44,.08)
 for(let i=-2;i<=2;i++){
 box(g,'#132136',i*2.65,4.32,2.36,2.53,2.32,.12)
 box(g,'#155274',i*2.65,4.32,2.46,2.25,2.04,.1)
 box(g,'#4783a0',i*2.65-.6,4.33,2.524,.24,2.09,.025).rotation.z=-.35
 }
 for(let j of [-1,1]){
 for(const [r,z,col] of [[2.34,2.36,'#141625'],[1.33,2.61,'#93abbd'],[.64,2.76,'#152a47']])cyl(g,col,4.47*j,1.18,z,r,.32,r).rotation.x=PI/2
 box(g,lamp,6.7*j,1.65,2.38,.32,.9,.15)
 }
 label(g,signs.bus||'12   •   ĐỒ THẤT LẠC',0,5.89,2.41,6.9,.86)
 return g
}
export function buildSets(root,signs={}){
 const room=group(root),shop=group(root),stop=group(root),town=group(root)
 market(town,shop,room)
 const bus=vehicle(stop,signs)
 label(stop,'12',-3.48,5,-1.55,1.07,1.06,'#006866')
 cyl(stop,'#c8dae2',-3.48,2.5,-1.63,.15,5,.15)
 box(stop,wood,0,.89,-1.53,6,.26,1.26)
 for(let x of [-2.5,2.5])box(stop,'#1f253e',x,.42,-1.53,.21,.84,1.08)
 box(shop,brick,0,7.5,-5,35,18,1)
 box(shop,wood,0,-.222,2,38,.44,41)
 for(let x of [-4,0,4]){
 box(shop,'#73331e',x,3.45,-4,3.95,6.44,.78)
 box(shop,'#371a20',x,3.45,-3.58,3.64,6.05,.19)
 for(let y=1;y<6;y+=1.34){
 box(shop,wood,x,y,-3.14,3.93,.18,.88)
 for(let j of [-1,1])loaf(shop,x+j*.91,y+.36,-3.1,.73)
 }}
 for(let i=-9;i<=9;i++){
 const col=i%2?'#ed4435':'#ffebc4'
 box(shop,col,i*.91,7.31,-2,.91,.17,4.2).rotation.x=.16
 box(shop,col,i*.91,6.54,.07,.909,.99,.12)
 }
 const bakery=label(shop,signs.shop||'BÁNH MÌ',0,6.55,.21,4.1,.93,'#971d25')
 for(let j of [-1,1]){
 box(shop,wood,4.4*j,2,-.9,1.5,4,2)
 for(let i=0;i<6;i++)loaf(shop,4.4*j+rand()-.5,4.46+rand()*.75,-1+rand(),.85).rotation.z=j*1.16
 }
 box(room,wood,0,-.16,0,19,.31,40)
 box(room,'#234566',0,4,-11,15,10,1)
 box(room,'#ecdbb6',0,7.9,0,16,.34,24)
 for(let j of [-1,1]){
 const x=5.4*j
 box(room,'#e3b063',x,3.9,0,.5,7.9,23)
 for(let z=-9;z<5;z+=3.4){
 box(room,'#17406a',x*.94,4.9,z,.23,3.47,2.95)
 box(room,'#b42b28',x*.65,1.28,z,2.87,.45,2)
 box(room,'#a93730',x*.65,2.13,z-1,2.88,2.24,.38)
 if(z<0)cyl(room,'#f3ad20',x*.72,4,z-1,.1,8,.1)
 }
 box(room,lamp,2*j,7.69,-4,.52,.09,13)
 }
 for(let i=-2;i<=2;i++)for(let y=0;y<4;y++)parcel(room,i*2.02,.63+1.55*y,-8.9)
 label(room,'KHO ĐỒ THẤT LẠC',0,6.93,-9,7.65,1)
 const platform=group(town), train=group(platform,0,0,-7)
 box(platform,'#24304a',0,.045,-7,80,.08,7.2)
 box(platform,'#ffc34f',0,.025,-2.8,80,.05,.26)
 for(const z of [-8.2,-5.8])box(platform,'#94a4ba',0,.2,z,80,.22,.16)
 for(const x of [-7,7]){
  cyl(platform,'#243751',x,4,-2,.3,8,.3)
  box(platform,lamp,x,6.8,-1.77,.9,.44,.32)
 }
 box(platform,'#213350',0,8,-2,22,.28,4)
 label(platform,signs.station||'SÂN GA',0,6.94,-1.88,4.1,1.08,'#155568','#fff8db')
 for(const x of [-8,8]){
  box(train,'#236e88',x,3.45,0,15.8,5.4,4.2)
  box(train,'#ecd6ae',x,4.58,.05,15.85,2.62,4.22)
  box(train,'#cf4937',x,2.88,2.14,15.8,.36,.15)
  box(train,'#18324e',x,6.12,0,15.9,.42,4.3)
  for(const j of [-6,-3,0,3,6]){
   box(train,'#14233e',x+j,4.62,2.23,2.56,2.08,.14)
   box(train,j===0?lamp:'#6aa0bc',x+j,4.62,2.32,2.28,1.82,.06)
   box(train,'#21314b',x+j,4.62,2.36,.09,1.92,.08)
  }
  for(const j of [-6,-4,4,6])cyl(train,'#121b29',x+j,.83,1.48,1.36,.42,1.36).rotation.x=PI/2
 }
 return {bakery,room,town,shop,stop,bus,platform,train}
}
export function props(root,signs={}){
 const all={}
 for(const k of ['bread','clock','key','phone','box','glow','pile'])all[k]=group(root)
 loaf(all.bread,0,0,0)
 const lid=parcel(all.box,0,0,0,true,signs.parcel)
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)parcel(all.pile,i*2.04,1.54*j-1.53,0)
 const key=all.key
 at(key,new T.Mesh(new T.TorusGeometry(.38,.109,12,26),new T.MeshPhongMaterial({color:'#ffba16'})),0,.59,0)
 box(key,'#ffbb18',0,-.41,0,.25,1.35,.22)
 for(let y of [-.92,-.51])box(key,'#ffbb18',.2,y,0,.5,.24,.21)
 box(all.phone,'#111a33',0,0,0,1.01,1.82,.16)
 box(all.phone,'#38a28b',0,0,.091,.9,1.65,.04)
 label(all.phone,'NGOẠI',0,.26,.12,.84,.32,'#147660')
 ball(all.phone,lamp,0,-.49,.12,.26,.26,.09)
 const clock=all.clock
 cyl(clock,'#ec3d18',0,0,0,2.16,.34,2.16).rotation.x=PI/2
 cyl(clock,'#fff0bc',0,0,.19,1.94,.085,1.94).rotation.x=PI/2
 for(let i=0;i<12;i++)box(clock,'#43232a',sin(i*PI/6)*.84,cos(i*PI/6)*.84,.25,.069,.176,.05).rotation.z=-i*PI/6
 const hand=group(clock,0,0,.31);box(hand,'#ea2410',0,.33,0,.085,.84,.09)
 const hour=group(clock,0,0,.27)
 box(hour,'#292038',0,.24,0,.095,.54,.05)
 cyl(clock,'#f9ac3a',0,0,.37,.18,.08,.18).rotation.x=PI/2
 for(let k=0;k<60;k++)if(k%5)box(clock,'#725744',sin(k*PI/30)*.86,cos(k*PI/30)*.86,.245,.024,.053,.03)
 const sparks=Array.from({length:52},(_,i)=>box(all.glow,i%2?lamp:mint,0,0,0,.1,.18,.1))
 const meal=all.meal=group(root)
 box(meal,wood,0,-.55,0,6,.28,1.86)
 for(const j of [-1,1]){
 box(meal,wood,2.44*j,-1.64,0,.32,2.12,1.22)
 cyl(meal,'#f8ead0',1.31*j,-.37,0,2.37,.084,1.65)
 loaf(meal,j*1.31,0,0,.95).rotation.y=.14*j
 }
 const crumbs=all.crumbs=group(root)
 for(const j of [-1,1])ball(crumbs,'#ffcf61',.97*j,.52,0,.61,.56,.62)
 for(const [id,text] of [['tag','MẤT  •  THỜI GIAN'],['dated',(signs.parcel||'RÔ')+'   05 / 12']]){
 const q=all[id]=group(root)
 parcel(q,0,0,0)
 label(q,text,0,0,.693,1.82,.52,'#fff3cf','#391523')
 }
 const fridge=all.fridge=group(root)
 box(fridge,'#cde0ed',0,.11,0,2.31,4.42,1.88)
 box(fridge,'#24334c',0,.63,.95,2.31,.09,.08)
 box(fridge,'#354a52',-.77,-.11,1,.14,1,.18)
 label(fridge,'ĐÔNG LẠNH',0,1.51,.98,1.76,.48)
 box(fridge,'#f8b729',.54,-.4,1,.17,1.87,.12).rotation.z=-.27
 const seat=all.seat=group(root)
 box(seat,wood,0,.93,0,2.54,.18,1.82)
 for(let j of [-1,1])box(seat,wood,1.1*j,.49,0,.21,.96,1.65)
 const cases=all.cases=group(root),tops=[]
 for(let x=-2;x<=2;x++)tops.push(parcel(cases,x*2.09,0,0,false))

 // New Interactive Rule-Story Props: Red/Gold Rule Notice Board, Glowing Ticket/Note Slip, Warm Lantern!
 const ruleboard=all.ruleboard=group(root)
 box(ruleboard,'#522416',0,-1.15,0,.22,2.4,.22)
 box(ruleboard,'#7a1820',0,.45,0,2.72,1.52,.18)
 label(ruleboard,signs.rule||'LUẬT  •  KHÔNG QUAY ĐẦU',0,.45,.11,2.48,1.24,'#961922','#fff3c4')

 const ticket=all.ticket=group(root)
 box(ticket,'#f8d354',0,0,0,1.58,.86,.08)
 label(ticket,signs.ticket||'VÉ  •  1 LẦN NÓI DỐI',0,0,.055,1.44,.72,'#fff3c4','#7a1a1f')

 const lantern=all.lantern=group(root)
 cyl(lantern,'#2a2232',0,.62,0,.78,.18,.78)
 cyl(lantern,'#2a2232',0,-.56,0,.84,.18,.84)
 const bulb=cyl(lantern,lamp.clone(),0,.03,0,.64,1.02,.64)
 const post=group(root,-1.28,0,1.32)
 cyl(post,'#27334a',0,1.22,0,.16,2.48,.16)
 cyl(post,'#141d32',0,.09,0,.78,.18,.78)
 cyl(post,'#bc7b31',0,2.44,0,.94,.14,.94)
 for(let a=0;a<4;a++)box(lantern,'#2a2232',sin(a*PI/2)*.34,.03,cos(a*PI/2)*.34,.07,1.12,.07)
 at(lantern,new T.Mesh(new T.TorusGeometry(.26,.045,8,18,PI),new T.MeshStandardMaterial({color:'#e8b84b',metalness:.6,roughness:.3})),0,.72,0)

 return {all,hour,hand,lid,sparks,tops,bulb,post}
}
