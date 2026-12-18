import {mkdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {deflateSync,crc32} from 'node:zlib'

const N=1024, pixels=Buffer.alloc(N*N*3)
let seed=482
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const clamp=(t:number)=>Math.min(1,Math.max(0,t))
function paint(x,y,a,b=a,t=0,opacity=1){
 if(x<0||x>=N||y<0||y>=N)return
 let i=3*(y*N+x)
 for(let k=16;k>=0;k-=8){
 const u=a>>k&255,v=b>>k&255
 pixels[i]=Math.round(pixels[i]*(1-opacity)+(u+(v-u)*clamp(t))*opacity);i++
 }
}
// Local coordinates for both the silhouette and the key light
function shape(x,y,w,h,r,a,b=a,angle=0,alpha=1){
 const c=Math.cos(angle),s=Math.sin(angle),dx=Math.abs(c*w)+Math.abs(s*h),dy=Math.abs(c*h)+Math.abs(s*w)
 for(let j=Math.floor(y-dy);j<=y+dy;j++)for(let i=Math.floor(x-dx);i<=x+dx;i++){
 let u=(i-x)*c+(j-y)*s,v=(j-y)*c-(i-x)*s
 let d=r<0?(1-Math.hypot(u/w,v/h))*Math.min(w,h):r-Math.hypot(Math.max(0,Math.abs(u)-w+r),Math.max(0,Math.abs(v)-h+r))
 if(d>0)paint(i,j,a,b,.32+.38*v/h+.21*u/w+.32*Math.exp(-d/9),alpha*clamp(d))
 }
}
const oval=(x,y,w,h,a,b=a,angle=0,alpha=1)=>shape(x,y,w,h,-1,a,b,angle,alpha)
const milk=0xfff8dc,ink=0x212239,teal=0x166479,mint=0x72e4d2,red=0xe24a32
shape(512,512,520,520,1,0xffe4a4,0xc26249)
for(let y=85;y<860;y+=130)for(let x=30;x<1150;x+=160)shape(x,y,78,63,8,0xffdf98,0xe38a58)
shape(100,320,230,350,40,0xfff6bd,0xf4a857)
shape(100,320,208,326,26,0xa4e6ec,0xfff8c6)
shape(110,320,12,330,2,milk);shape(100,355,220,12,2,milk)
shape(895,315,149,335,18,0xaf5136,0x673145)
for(let y of [260,535]){
 for(let x of [810,950]){
 shape(x,y-78,54,78,25,0xffc47f,0xc55b41)
 shape(x,y-148,55,13,9,0x65b9a1,teal)
 oval(x,y-72,32,32,milk)
 }
 shape(900,y,184,15,9,0xffbb68,0x8e4233)
}
// Party flags above the window
for(let x=0;x<520;x++){
 let y=67-((x-144)/41)**2
 let h=61*(1-Math.abs(x%93-46)/46)
 for(let j=0;j<h;j++)paint(x,Math.floor(y+j),[red,0x31958c,0xffb126][Math.floor(x/93)%3],milk,j/170)
 oval(x,y,3,3,0x965038)
}
shape(512,910,520,150,2,0xffce80,0xbc5937)
for(let y of [795,875,997])shape(512,y,521,2,1,0x963e30)
oval(515,924,340,52,0x82382f,0x652439,0,.45)
for(let i=0;i<350;i++)oval(rand()*1024,800+rand()*215,rand()*9+1,rand()*4+1,milk,milk,0,.8)
// feet and hydraulic arms
for(let s of [-1,1]){
 shape(512+s*81,876,34,59,19,ink)
 shape(512+s*96,916,77,42,35,ink)
 shape(512+s*96,907,71,34,30,mint,teal)
 for(let j=0;j<=15;j++){
 let t=j/15,x=512+s*(113+195*Math.sin(t*1.65)),y=766-365*t
 oval(x,y,38,38,ink);oval(x,y-5,34,31,0x94acb1,0x34314b)
 }
 oval(512+s*254,676,42,42,0xffbc54,red)
}
shape(512,775,142,108,75,ink)
shape(512,775,135,101,69,mint,teal)
shape(512,787,95,87,32,milk,0xe0976d)
for(let s of [-1,1])oval(512+s*18,789,17,32,red,0x98253c,s*.72)
// toaster head
for(let s of [-1,1]){
 oval(512+s*220,563,57,76,ink)
 oval(512+s*225,559,48,65,0xffcd68,red)
}
shape(512,555,236,170,119,ink)
shape(512,552,229,161,113,mint,teal)
shape(512,559,201,128,99,0x114356,mint)
shape(512,557,191,118,94,0x284157,0x100f24)
for(let s of [-1,1]){
 let x=512+s*92
 oval(x,473,25,6,mint,milk,s*.26)
 oval(x,534,43,54,0x060e20)
 oval(x,531,34,46,milk,0x68faff)
 oval(x-8,515,17,18,0xffffff)
 oval(x+s*29,603,32,14,0xffac91,red)
}
oval(512,599,37,29,0x080b19)
oval(512,614,25,11,0xff8475)
oval(512,577,46,17,0x1e2d43)
oval(503,681,95,3,milk,mint,0,.4)
for(let s of [-1,1]){
 oval(512+s*225,533,12,25,0xffeb94,0xffb747,s*.2)
 oval(512+s*100,900,34,6,milk,mint,s*.08,.63)
}
shape(469,397,116,42,21,milk,0xd69677,-.1)
for(let j=-1;j<=1;j++)oval(465+78*j,349+18*Math.abs(j)-9*j,69,58,milk,0xefbc8d)
// striped oven mitts
for(let s of [-1,1]){
 let x=512+315*s
 shape(x,426,63,41,19,0xffe4ab,0xbd6034,s*.23)
 oval(x,364,73,85,0xff8254,0xa71e32,s*.3)
 for(let j=-1;j<=1;j++)oval(x+j*39,321,30,48,0xff9261,red,s*.19)
}
// A dough bubble lifts the entire right shoulder of the crust.
function crust(x){
 const t=(x-512)/401,q=Math.sqrt(Math.max(0,1-t*t))
 const bump=Math.exp(-((t-.57)**2)/.14)
 return [257-q*(110+161*bump+17*Math.cos(8*t))+3*Math.sin(t*31),257+q*(81+39*bump)+12*Math.sin(5*t)]
}
for(let x=111;x<914;x++){
 const [top,base]=crust(x)
 for(let y=Math.floor(top);y<=base;y++){
 let t=(y-top)/(base-top),light=clamp(t+.08*(rand()-.5)+.16*Math.sin(x*.021+t*4))
 if(light<.5)paint(x,y,0xffd46b,0xe36b18,light*2)
 else paint(x,y,0xe36b18,0x68212a,2*light-1)
 }
}
for(let j=0;j<5;j++){
 let x=239+j*128,y=crust(x)[0]+74
 let slope=.54+j*.065
 oval(x,y,29,69,0xffe697,0xf38c30,slope)
 oval(x+6,y-2,19,62,0x70202a,0xde5e19,slope)
 for(let i=0;i<55;i++){
 let t=rand()*110-55
 oval(x+7+t*Math.sin(slope)+rand()*15-8,y-t*Math.cos(slope),rand()*4,rand()*3,0xffba51,undefined,0,.42)
 }
}
for(let i=0;i<1250;i++){
 let x=138+rand()*750,[a,b]=crust(x),y=a+rand()*(b-a)
 oval(x,y,rand()*3+1,rand()*2+1,i%2?milk:0x80271c,undefined,0,rand()*.57)
}
for(let s of [-1,1])oval(512+257*s,349,35,56,0xff9162,0xc12a28,s*.72)
for(let i=0;i<420;i++){
 const [x,y]=[[344,470],[668,659],[436,826],[217,375],[775,354]][i%5]
 let r=rand()**4*10+1
 oval(x+(rand()+rand()-1)*85,y+(rand()+rand()-1)*52,r,r*.8,milk,milk,0,.82)
}
for(let i=0;i<3800;i++){
 let [x,y]=[[333,467],[666,665],[439,836],[194,380],[792,359]][i%5]
 oval(x+(rand()+rand()-1)*109,y+(rand()+rand()-1)*76,rand()*2+.6,rand()*2+.6,milk,undefined,0,rand())
}
for(let [x,y,h] of [[93,206,40],[353,103,28],[893,102,47],[932,153,18],[85,488,20],[826,602,24]]){
 for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++)
 if(Math.sqrt(Math.abs(i)*1.45)+Math.sqrt(Math.abs(j))<Math.sqrt(h))paint(x+i,y+j,0xfffee1)
}
function word(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,data){
 const body=Buffer.concat([Buffer.from(type),data])
 return Buffer.concat([word(data.length),body,word(crc32(body))])
}
const rows=Buffer.alloc(N*(3*N+1))
for(let y=0;y<N;y++){
 const start=y*(3*N+1)
 rows[start]=1
 for(let i=0;i<3*N;i++){
 let k=y*3*N+i
 rows[start+1+i]=pixels[k]-(i<3?0:pixels[k-3])
 }
}
const out=process.env.MAKEFUN_OUTPUT_DIR||'/output'
mkdirSync(out,{recursive:true})
writeFileSync(join(out,'entry.png'),Buffer.concat([
 Buffer.from('89504e470d0a1a0a','hex'),
 chunk('IHDR',Buffer.concat([word(N),word(N),Buffer.from([8,2,0,0,0])])),
 chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))
]))
