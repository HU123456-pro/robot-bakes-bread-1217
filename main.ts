const {mkdirSync,writeFileSync} = require('node:fs')
const {crc32,deflateSync} = require('node:zlib')

const S=3, W=1024*S, pixels=new Uint8ClampedArray(W*W*3)
const {sin,cos,PI,ceil,min,max}=Math
let seed=71
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function rgb(c){return [c>>16,(c>>8)&255,c&255]}

// Intersect each scanline with the contour and fill alternating spans.
function shape(c,p,opacity=1){
  const stops=Array.isArray(c)?c:[c,c]
  const colors=stops.map(rgb)
  let lo=Infinity,hi=-Infinity
  const spans=[]
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    let x=p[j]*S,y=p[j+1]*S,u=p[i]*S,v=p[i+1]*S
    if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
    lo=min(lo,y); hi=max(hi,v)
    for(let r=max(0,ceil(y-.5));r<min(W,v-.5);r++)
      (spans[r]??=[]).push(x+(u-x)*(r+.5-y)/(v-y))
  }
  spans.forEach((xs,y)=>{
    xs.sort((a,b)=>a-b)
    const t=(y+.5-lo)/(hi-lo)*(colors.length-1),k=Math.floor(t)
    const [a,b,d]=colors[k].map((v,i)=>v+(colors[k+1][i]-v)*(t-k))
    for(let n=0;n<xs.length;n+=2){
      let i=(y*W+max(0,ceil(xs[n]-.5)))*3
      const end=(y*W+min(W,ceil(xs[n+1]-.5)))*3
      for(;i<end;i+=3){
        pixels[i]+=(a-pixels[i])*opacity
        pixels[i+1]+=(b-pixels[i+1])*opacity
        pixels[i+2]+=(d-pixels[i+2])*opacity
      }
    }
  })
}
function oval(c,x,y,w,h=w,angle=0,alpha=1){
  const p=[],steps=max(20,ceil(Math.sqrt(max(w,h))*7))
  for(let i=0;i<steps;i++){
    const a=i*2*PI/steps,u=w*cos(a),v=h*sin(a)
    p.push(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle))
  }
  shape(c,p,alpha)
}
function box(c,x,y,w,h,r=0){
  const p=[]
  for(let i=0;i<4;i++)for(let j=0;j<=22;j++){
    const a=(i+j/22)*PI/2
    p.push(x+(i===0||i===3?w-r:r)+r*cos(a),y+(i<2?h-r:r)+r*sin(a))
  }
  shape(c,p)
}
function line(c,w,...p){
  for(let i=0;i<p.length;i+=2){
    let x=p[i],y=p[i+1]
    oval(c,x,y,w/2)
    if(i){
      let u=p[i-2],v=p[i-1],a=Math.atan2(y-v,x-u),dx=w*sin(a)/2,dy=-w*cos(a)/2
      shape(c,[x+dx,y+dy,u+dx,v+dy,u-dx,v-dy,x-dx,y-dy])
    }
  }
}
function smooth(c,...p){
  const q=[],n=p.length
  for(let i=0;i<n;i+=2)for(let j=0;j<20;j++)for(let h=i;h<=i+1;h++){
    const a=p[(h+n-2)%n],b=p[h],d=p[(h+2)%n],e=p[(h+4)%n],t=j/20
    q.push(b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*b-a-3*d+e))))
  }
  shape(c,q)
}
function star(c,x,y,r){
  shape(c,[x,y-r,x+r*.19,y-r*.21,x+r*.8,y,x+r*.19,y+r*.21,x,y+r,x-r*.19,y+r*.21,x-r*.8,y,x-r*.19,y-r*.21])
}

const dark=0x243044,cream=0xfff6d9,flour=0xfffdf1
const enamel=[0xd0fff1,0x57d8ca,0x1d959c,0x12607b],red=[0xffc068,0xff6550,0xb03039]
box([0xbe6344,0xffcd83,0xffecbf],0,0,1024,1024)
for(let i=0;i<9;i++){
  line(0xf9ba77,5,0,300+i*87,1024,300+i*87)
  line(0xf9ba77,5,i*142,300,i*142,830)
}
box([0xfffbd4,0xffdc8c],688,-25,380,501,32)
box(0xffedb9,845,0,23,480)
box(0xffedb9,689,196,335,22)
box(0xce784b,659,458,404,35,12)
box(0x894038,-40,213,400,42,12)
for(let x of [43,173,303]){
  box([0xffcc84,0xffebbd,0xed9f67],x-49,70,98,143,26)
  box(0x954539,x-44,48,88,31,10)
  oval(0xdf8a55,x,140,30)
}
box([0xb85838,0xe59051,0xffbe70],0,754,1024,270)
for(let y of [801,881,994])line(0xb95b3a,4,0,y,1024,y)
for(let i=0;i<90;i++){
  let x=random()*1024,y=657-random()*200
  oval(flour,x,y,15+random()*83,23+random()*67,0,.13)
}
oval(0x943c31,521,889,371,58,0,.55)
for(let s of [-1,1]){
  let x=451+s*106
  box(dark,x-60,739,120,140,23)
  box(dark,x-98,817,196,93,43)
  box(enamel,x-90,815,180,78,38)
  oval(cream,x-39,832,23,6,-.18)
}
box(dark,277,408,351,390,92)
box(enamel,291,422,323,360,80)
line(dark,23,436,172,394,65)
oval(dark,394,65,40)
oval(red,394,65,33)
oval(cream,382,51,10)
for(let x of [196,706]){
  box(dark,x-43,218,86,155,38)
  box(red,x-34,229,68,130,29)
}
box(dark,187,114,528,371,130)
box(enamel,198,125,506,348,121)
box(0xaff6dc,229,172,445,271,101)
box([0x111932,0x1b3347,0x255467],228,163,445,269,102)
for(let s of [-1,1]){
  let x=451+s*107
  line(0x85ffec,24,x-36,301,x-28,277,x-14,264,x,260,x+14,264,x+28,277,x+36,301)
  oval(0xff8271,x+20*s,341,33,16)
}
smooth(0x090f26,396,318,451,322,506,318,492,356,450,376,411,355)
oval(0xff7065,451,356,29,14)
function dust(x,y,w,h,n){
  for(let i=0;i<n;i++){
    let r=random()**3*13+1
    oval(flour,x+(random()-.5)*w,y+(random()-.5)*h,r,r*.78,0,.78)
  }
}
dust(337,144,169,47,115)
dust(254,226,84,120,46)
dust(615,386,100,53,27)
for(let x of [217,707])oval(dark,x,634,85,111)
// One overenthusiastic bubble stretches the crust.
smooth([0x773021,0x532335],144,657,198,589,421,531,629,374,789,348,909,449,914,606,817,721,550,770,242,745)
smooth([0xffdb7b,0xf79834,0xc5531d,0x872722],152,647,211,592,413,527,621,368,782,340,897,437,902,594,811,695,537,741,247,720)
for(let [x,y,w,h] of [[334,594,43,70],[487,544,58,101],[654,466,64,115],[793,443,40,83]]){
  function score(c,offset,width){
    const p=[]
    for(let i=0;i<=44;i++){
      let t=i/44,a=PI*2*t
      let u=sin(a)*width*(.6+random()*.24)+offset-18*(1-cos(a)**2),v=cos(a)*h*.88
      p.push(x+.86*u-.51*v,y+.51*u+.86*v)
    }
    shape(c,p)
  }
  score(0xffe89f,0,w*.86)
  score([0x8d3518,0xec8429,0xffce65],6,w*.59)
  for(let i=0;i<76;i++){
    let v=(random()-.5)*h*1.43,u=-w*(.7+random()*.5)
    oval(cream,x+.86*u-.51*v,y+.51*u+.86*v,random()*3,2,0,.63)
  }
}
for(let i=0;i<176;i++){
  let x=271+random()*541,y=617+random()*87-(x-271)*.084
  oval(i%3?0xffcb6b:0x692525,x,y,random()*5+1,2,-.44,.53)
}
for(let s of [-1,1]){
  let x=479+s*276
  oval(dark,x,709,87,76)
  oval(enamel,x,710,77,65)
  for(let i=-1;i<=1;i++){
    let u=x+i*41,v=678-i*s*14
    oval(dark,u,v,30,52,-s*.4)
    oval(enamel,u,v,24,46,-s*.4)
    oval(flour,u-9,v-23,8,12,-s*.4)
  }
}
dust(511,956,995,78,144)
dust(225,697,90,48,26)
dust(816,388,68,35,25)
for(let i=0;i<95;i++){
  const x=random()*1024
  if(x<148||x>928)oval(flour,x,390+random()*347,random()*6)
}
oval(0x98472c,951,875,111,20,0,.48)
smooth(red,855,749,944,757,1073,750,1026,853,922,872)
oval(0xffdc98,972,749,129,24)
oval(0x983031,974,748,112,16)
line(0x8c4631,19,961,747,1014,625)
oval(0xd58846,1007,637,24,50,.43)
dust(961,740,168,20,89)
for(let [x,y,r] of [[851,293,42],[915,334,23],[143,436,32]])star(flour,x,y,r)

// Box-filter subpixels, then apply PNG Sub prediction.
const rows=Buffer.alloc(1024*3073)
for(let y=0;y<1024;y++) {
  let pos=y*3073
  rows[pos++]=1
  const prev=[0,0,0]
  for(let x=0;x<1024;x++)for(let k=0;k<3;k++){
    let sum=0
    for(let j=0;j<S;j++)for(let i=0;i<S;i++)sum+=pixels[((y*S+j)*W+x*S+i)*3+k]
    const value=Math.round(sum/(S*S))
    rows[pos++]=value-prev[k]
    prev[k]=value
  }
}
function uint(x){const b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
function chunk(name,data){
  const block=Buffer.concat([Buffer.from(name),data])
  return Buffer.concat([uint(data.length),block,uint(crc32(block))])
}
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([uint(1024),uint(1024),Buffer.from([8,2,0,0,0])])),
  chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))])
const dir=process.env.OUTPUT_DIR || '/output'
mkdirSync(dir,{recursive:true})
writeFileSync(dir+'/entry.png',png)
