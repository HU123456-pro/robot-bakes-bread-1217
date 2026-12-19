import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const N = 1024
const S = 2
const W = N*S
const pixels = new Uint8ClampedArray(W*W*3)
const tau = Math.PI*2
const clamp = t => Math.max(0, Math.min(1,t))
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t)
const rgb = h => [h>>16,(h>>8)&255,h&255]
const gradient = (y,h,a,b) => {
  const top=rgb(a), bottom=rgb(b)
  return (_,v)=>mix(top,bottom,clamp((v-y)/h))
}
function fill(x,y,w,h,inside,color,opacity=1) {
  const flat = typeof color==='number' ? rgb(color) : null
  const right=Math.min(W,Math.ceil((x+w)*S))
  const end=Math.min(W,Math.ceil((y+h)*S))
  for(let j=Math.max(0,Math.floor(y*S));j<end;j++){
    const v=(j+.5)/S
    for(let i=Math.max(0,Math.floor(x*S));i<right;i++){
      const u=(i+.5)/S
      const t=inside(u,v)*opacity
      if(!t) continue
      const c=flat || color(u,v)
      let k=(j*W+i)*3
      for(let q=0;q<3;q++,k++)
        pixels[k]+=(c[q]-pixels[k])*t
    }
  }
}
function oval(x,y,a,b,c,t=1,soft=false){
  fill(x-a,y-b,2*a,2*b,(u,v)=>{
    const d=((u-x)/a)**2+((v-y)/b)**2
    return soft ? Math.max(0,1-d)**2 : d<=1
  },c,t)
}
const dot=(x,y,r,c,t=1)=>oval(x,y,r,r,c,t)
const glow=(x,y,a,b,c,t)=>oval(x,y,a,b,c,t,true)
function box(x,y,w,h,r,c,t=1){
  fill(x,y,w,h,(u,v)=>{
    const a=Math.max(x+r-u,0,u-x-w+r)
    const b=Math.max(y+r-v,0,v-y-h+r)
    return a*a+b*b<=r*r
  },c,t)
}
function poly(p,c,t=1){
  const xs=p.map(a=>a[0]), ys=p.map(a=>a[1])
  const x=Math.min(...xs), y=Math.min(...ys)
  let row, crossings
  fill(x,y,Math.max(...xs)-x,Math.max(...ys)-y,(u,v)=>{
    if(row!==v){
      row=v
      crossings=[]
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const [a,b]=p[i], [d,e]=p[j]
        if((b>v)!=(e>v))
          crossings.push(a+(v-b)*(d-a)/(e-b))
      }
      crossings.sort((a,b)=>b-a)
    }
    while(crossings.at(-1)<=u) crossings.pop()
    return crossings.length%2
  },c,t)
}
function line(x,y,X,Y,r,c){
  const n=Math.ceil(Math.hypot(X-x,Y-y)/Math.max(1,r*.4))
  for(let i=0;i<=n;i++)
    dot(x+(X-x)*i/n,y+(Y-y)*i/n,r,c)
}
let seed=231
function rand(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
}
const ink=0x382337, cream=0xfff8df, white=0xffffff
const steel=0x436075, aqua=0x53cabf
const porcelain=(y,h)=>gradient(y,h,cream,0xa6c7cd)
const teal=(y,h)=>gradient(y,h,0x95f2dc,0x168394)

// Sunlit tiles and a recessed window
box(0,0,N,N,0,gradient(0,830,0xd57852,0xffd292))
for(let i=0;i<9;i++){
  box(125*i,0,5,830,0,cream,.24)
  box(0,125*i,1024,5,0,cream,.24)
}
box(-65,-80,520,785,40,0xab5840)
box(-65,-80,505,766,36,0xffda95)
box(-60,-60,475,720,20,gradient(0,600,0x85dace,0xfff8c6))
for(let i=0;i<36;i++)
  dot(rand()*400,635-rand()*95,20+rand()*55,0xa9cf80,.5)
box(106,0,23,660,0,cream)
box(0,317,420,22,0,cream)
box(-30,647,504,42,12,0xffefb5)
glow(96,320,510,570,0xfffcd5,.76)
poly([[0,295],[355,295],[885,840],[320,840]],cream,.17)
// Shelf and spice pots
for(const x of [772,900]){
  box(x,12,104,123,26,0xffd494)
  box(x+5,0,94,28,8,0x9a4838)
}
box(715,125,340,38,7,0x984735)
box(715,122,340,14,6,0xffbc73)
for(const x of [878,962]){
  dot(x,195,12,0xa05036)
  box(x-8,190,16,128,8,0xb5643d)
  oval(x,318,27,45,0xb5643d)
  oval(x-4,309,17,30,0xe18a4e)
}
// Cutting boards
for(const [x,y,c] of [[845,519,0xb65f40],[771,602,0xe49752]]){
  box(x+65,y-95,57,155,27,c)
  dot(x+94,y-68,11,0xf9bb80)
  box(x,y,192,316,44,c)
  box(x+9,y+8,174,292,39,cream,.15)
}
box(0,789,N,235,0,gradient(789,235,0xffcd80,0xe58854))
for(let i=0;i<96;i++)
  oval(rand()*1024,795+rand()*240,rand()*110,1.5,0xa74d3b,.17)
glow(510,927,450,86,0x832f32,.8)
// Flour on the bench
for(let i=0;i<480;i++){
  const x=rand()*1024
  const y=924+Math.sin(x/110)*35+(rand()-rand())*75
  oval(x,y,rand()**4*21+1,rand()*4,cream,.75)
}
// Boots and apron
for(const x of [427,597]){
  box(x-46,851,92,80,18,ink)
  box(x-66,883,132,68,31,ink)
  box(x-57,888,114,49,24,teal(887,48))
  oval(x-24,901,15,5,cream,.8)
}
box(365,721,294,192,75,ink)
box(375,731,274,172,65,teal(731,170))
box(421,766,182,128,32,0x286877)
box(428,770,168,119,26,porcelain(795,125))
function heart(x,y,r,c){
  dot(x-r*.43,y,r*.58,c)
  dot(x+r*.43,y,r*.58,c)
  poly([[x-r*.89,y+r*.35],[x,y+r*1.21],
    [x+r*.89,y+r*.35],[x,y]],c)
}
heart(512,837,27,0xe84a43)
// Raised articulated arms
for(const s of [-1,1]){
  const X=d=>512+s*d
  for(const [a,b,d,e] of [[132,784,321,666],[321,666,307,389]]){
    line(X(a),b,X(d),e,41,ink)
    line(X(a),b,X(d),e,31,steel)
    line(X(a)-12,b,X(d)-12,e,8,0x82a3af)
  }
  for(let i=0;i<5;i++){
    const y=470+i*35
    line(X(280+i*2),y,X(343+i*2),y,5,ink)
  }
  for(const [r,c] of [[53,ink],[44,aqua],[27,steel],[17,cream]])
    dot(X(321),666,r,c)
  box(X(307)-55,356,110,108,35,ink)
  box(X(307)-46,365,92,90,28,teal(365,87))
  oval(X(307),365,85,59,ink)
  oval(X(307),360,76,54,porcelain(332,86))
}
// Enamel shell
for(const x of [268,756]){
  box(x-44,559,88,149,39,ink)
  box(x-35,569,70,129,32,teal(569,129))
  box(x-21,593,42,72,16,steel)
}
box(258,466,508,335,127,ink)
box(268,476,488,315,117,porcelain(540,237))
box(280,483,464,284,108,cream)
box(303,517,418,234,92,ink)
box(312,527,400,214,84,gradient(530,200,0x142037,0x315265))
glow(396,552,209,90,0x85dedc,.3)
for(const s of [-1,1]){
  const x=512+s*98
  oval(x,622,53,68,0x12172c)
  oval(x,618,48,61,white)
  oval(x,611,39,53,0x192039)
  oval(x,639,29,20,0x237c91)
  oval(x,609,32,43,0x15172d)
  dot(x-14,590,14,white)
  dot(x+16,612,6,white)
  const a=x+s*32
  glow(a,695,63,34,0xff7971,.75)
  oval(a,695,31,14,0xff9584)
  for(let i=-1;i<=1;i++)
    line(a+i*12-2,698,a+i*12+2,692,2,0xffded0)
}
oval(512,683,33,32,0x141328)
box(474,644,76,32,14,0x274357)
oval(512,696,21,12,0xff7776)
line(478,673,546,673,5,0x141328)
// Chef's toque
box(372,393,280,126,29,ink)
box(381,397,262,113,21,porcelain(430,90))
for(const pad of [9,0]){
  for(const [x,y,r] of [[397,420,63],[627,418,65],[510,401,88]])
    oval(x,y,r+pad,60+pad,pad?ink:cream)
}
box(390,398,235,79,15,cream)
for(const x of [425,468,550,593])
  oval(x,454,5,22,0xe7d7bd)
box(382,475,260,29,12,cream)
// A buckled crust, with one enormous bubble
const knots=[
  [116,282],[123,155],[204,54],[332,26],
  [457,45],[519,162],[620,155],[714,193],
  [753,252],[841,262],[892,314],[866,353],
  [751,381],[578,363],[413,349],[242,348],[157,330]
]
function smooth(points){
  for(let n=0;n<4;n++){
    points=points.flatMap((a,i)=>{
      const b=points[(i+1)%points.length]
      return [mix(a,b,.25),mix(a,b,.75)]
    })
  }
  return points
}
const loaf=smooth(knots)
for(let i=0;i<loaf.length;i++){
  const [x,y]=loaf[i], [u,v]=loaf[(i+1)%loaf.length]
  line(x,y,u,v,10,ink)
}
poly(loaf,gradient(180,187,0xe58929,0x8e3517))
poly(loaf.map(([x,y])=>[x, y-Math.max(0,y-276)*.42]),
  gradient(77,244,0xffdb77,0xd96518))
glow(304,138,178,120,0xffefae,.73)
glow(623,232,104,62,0xffdc77,.77)
for(let i=0;i<440;i++){
  const x=180+rand()*572
  const y=189+rand()*133
  if(x>680 && y<264) continue
  oval(x,y,1+rand()*5,1+rand()*3,i%3?0x9b3814:cream,.27)
}
// Curved scoring with toasted edges
for(const [x,y,w,h] of [[224,84,73,159],[347,65,88,196],
  [473,156,73,131],[601,190,58,105],[697,245,43,66]]){
  const cut=(dx,dy,k,c)=>{
    poly(smooth([[0,0],[.93,.21],[1,.66],[.67,1],
      [.54,.55],[.22,.21]].map(([u,v])=>
        [x+dx+w*u*k,y+dy+h*v*k])),c)
  }
  cut(-14,-7,1.18,0xffdf86)
  cut(0,0,1,0x953317)
  cut(5,12,.78,0x642321)
  cut(6,33,.56,0xf59329)
}
for(let i=0;i<560;i++){
  const x=160+rand()*314
  const y=57+(x-309)**2*.0034+rand()**2*82
  dot(x,y,rand()*3,cream,.61)
}
for(const x of [154,817]){
  for(let i=0;i<3;i++){
    const a=x+i*29, b=320+Math.abs(i-1)*12+(x>500?20:0)
    box(a-19,b,39,63,19,ink)
    box(a-13,b+6,27,51,13,porcelain(b+9,47))
  }
}
// Airborne flour and smudges
for(const [x,y,r] of [[58,725,68],[949,720,63],[85,420,28],
  [919,485,33],[318,531,19],[649,747,18],[397,838,14]]){
  glow(x,y,r*2,r*2,white,.62)
  for(let i=0;i<17;i++){
    const a=rand()*tau
    dot(x+r*Math.cos(a)*rand(),y+r*Math.sin(a)*rand(),
      r*(.2+rand()*.52),white,.52)
  }
  for(let i=0;i<56;i++){
    const a=rand()*tau,d=r*(.6+rand()*1.9)
    dot(x+d*Math.cos(a),y+d*Math.sin(a),rand()*4,white,.8)
  }
}
for(const [x,y,r] of [[70,206,32],[584,52,23],[799,94,34],
  [103,516,34],[305,408,18],[713,448,21],[922,582,37],
  [286,843,22],[752,827,30]]){
  glow(x,y,r*2,r*2,0xffe766,.84)
  poly([[0,-1.4],[.22,-.25],[1,0],[.22,.25],[0,1.4],
    [-.22,.25],[-1,0],[-.22,-.25]].map(([a,b])=>[x+a*r,y+b*r]),white)
  dot(x+r,y-r,4,cream)
}

// Average four samples and apply PNG's Sub filter.
const raw=Buffer.alloc(N*(N*3+1))
let offset=0
for(let y=0;y<N;y++){
  raw[offset++]=1
  const prev=[0,0,0]
  for(let x=0;x<N;x++){
    let k=(2*y*W+2*x)*3
    for(let q=0;q<3;q++,k++){
      const sum=pixels[k]+pixels[k+3]
        +pixels[k+3*W]+pixels[k+3*W+3]
      const v=Math.round(sum/4)
      raw[offset++]=v-prev[q]
      prev[q]=v
    }
  }
}
function word(n){
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n>>>0)
  return b
}
function chunk(name,data){
  const bytes=Buffer.concat([Buffer.from(name),data])
  let crc=-1
  for(const b of bytes){
    crc^=b
    for(let i=0;i<8;i++)
      crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  return Buffer.concat([word(data.length),bytes,word(~crc)])
}
const png=Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([word(N),word(N),Buffer.from([8,2,0,0,0])])),
  chunk('IDAT',deflateSync(raw,{level:9})),
  chunk('IEND',Buffer.alloc(0))
])
const dir=process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/entry.png',png)
