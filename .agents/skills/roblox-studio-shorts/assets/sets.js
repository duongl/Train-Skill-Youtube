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
function parcel(p,x,y,z,fancy=false,name='HÂY HÔ'){
 const q=group(p,x,y,z)
 box(q,'#0377c8',0,0,0,1.86,1.24,1.27)
 box(q,'#03aee4',0,.03,.642,1.7,1.05,.03)
 box(q,'#f59f16',0,0,0,.25,1.28,1.33)
 const lid=group(q,0,.66,0)
 box(lid,'#0657a4',0,.02,0,1.99,.23,1.38)
 box(lid,'#ffca36',0,.02,0,.29,.25,1.4)
 if(fancy){label(q,name,0,.025,.686,1.29,.48,'#fff4c8','#522422');box(q,mint,0,.56,0,1.85,.07,1.31)}
 return lid
}
function street(p){
 box(p,road,0,-.24,0,110,.47,100)
 box(p,'#243456',0,-.082,-7,98,.16,8)
 for(let i=-5;i<=5;i++){
 const x=6.7*i,h=10+rand()*12
 box(p,'#ffc948',x,.017,-7,3,.01,.21)
 box(p,[brick,'#30989d','#e28040','#b55550','#524778'][Math.abs(i)%5],x,h/2,-16,6.56,h,9)
 for(let j=0;j<h-2;j+=4){
 box(p,'#f9dca1',x,j+.2,-11.48,6.7,.27,.59)
 for(let l of [-1,1]){
 box(p,'#192538',x+1.5*l,j+2.17,-11.47,2.38,3,.19)
 box(p,rand()<.53?lamp:'#3481ad',x+1.5*l,j+2.17,-11.32,1.97,2.6,.15)
 box(p,'#24253c',x+1.5*l,j+2.17,-11.2,.1,2.6,.12)
 }}
 if(i%2){
 cyl(p,'#6a392b',x,2.35,-9,.5,4.7,.5)
 for(let j=0;j<10;j++)ball(p,j%2?'#27874c':'#7ab434',x+sin(j)*1.5,4.6+rand()*2,-9+cos(j),3,3.1,3)
 }}
 for(const x of [-4.8,4.8]){
 cyl(p,'#163344',x,3.47,-2.5,.14,6.94,.14)
 cyl(p,'#162837',x,.68,-2.5,.48,1.35,.48)
 ball(p,lamp,x,7,-2.5,.94,1.28,.94)
 cyl(p,'#133246',x,7.61,-2.5,1.12,.18,1.12)
 }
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
 street(town)
 const bus=vehicle(stop,signs)
 label(stop,'TRẠM 12',-2.7,5,-1.55,2.5,.87,'#006866')
 cyl(stop,'#c8dae2',-2.7,2.5,-1.63,.15,5,.15)
 box(stop,wood,0,.89,-1.53,6,.26,1.26)
 for(let x of [-2.5,2.5])box(stop,'#1f253e',x,.42,-1.53,.21,.84,1.08)
 box(shop,brick,0,4.4,-5,24,12,1)
 box(shop,wood,0,-.222,1,26,.44,25)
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
 label(shop,signs.shop||'BÁNH MÌ NGOẠI',0,6.3,.21,6.82,1.03,'#971d25')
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
 return {room,town,shop,stop,bus}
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
 box(clock,'#2b2431',-.21,.09,.26,.58,.105,.05).rotation.z=-.42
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
 for(const [id,text] of [['tag','MẤT  •  THỜI GIAN'],['dated',(signs.parcel||'HÂY HÔ')+'   05 / 12']]){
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
 for(let x=-2;x<=2;x++)tops.push(parcel(cases,x*2.09,0,0,true,signs.parcel))
 return {all,hand,lid,sparks,tops}
}
