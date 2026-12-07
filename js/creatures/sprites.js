// Generador procedural de sprites pixel art (originales, deterministas por especie)
const SPR_CACHE = {};
function lineRoot(id){ while(id>1 && SPECIES[id-1] && SPECIES[id-1].e) id--; return id; }
function stageOf(id){ return id - lineRoot(id); }
function rngFrom(seed){
  let s = seed*9301+49297;
  return ()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
}
function hexToHsl(h){
  let r=parseInt(h.substr(1,2),16)/255, g=parseInt(h.substr(3,2),16)/255;
  let b=parseInt(h.substr(5,2),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b); let H=0,S=0,L=(mx+mn)/2;
  if(mx!==mn){const d=mx-mn;S=L>.5?d/(2-mx-mn):d/(mx+mn);
    H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60;}
  return [H,S*100,L*100]; }
const clamp100=v=>Math.max(0,Math.min(100,v));
const hsl=(h,s,l)=>`hsl(${(h+360)%360},${clamp100(s)}%,${clamp100(l)}%)`;

function sprite(id, shiny){
  const key = id+(shiny?'s':''); if(SPR_CACHE[key]) return SPR_CACHE[key];
  const sp = SPECIES[id], st = stageOf(id), R = rngFrom(lineRoot(id)*7919);
  const N=20, H=10, g=[];
  for(let y=0;y<N;y++) g.push(new Array(N).fill(0));
  // cuerpo: elipse que crece con la evolución + ruido
  const rx = 3.2+st*1.3, ry = 4.2+st*1.4, cy = 12-st*0.6;
  const horn = R()<.6, legs = R()<.7, wing = sp.t.includes('volador')||R()<.15;
  for(let y=1;y<N-1;y++) for(let x=0;x<H;x++){
    const dx=(H-1-x)/rx, dy=(y-cy)/ry, d=dx*dx+dy*dy;
    let p = d<0.75?1 : d<1.15? 0.55 : d<1.5? 0.12:0;
    if(R()<p) g[y][x]=1;
  }
  // cabeza
  const hy = cy-ry+1, hr = 2.2+st*0.5;
  for(let y=0;y<N;y++) for(let x=0;x<H;x++){
    const dx=(H-1-x)/hr, dy=(y-hy)/hr;
    if(dx*dx+dy*dy<1.1) g[y][x]=2;
  }
  if(horn){
    const hx=H-2-Math.floor(R()*3);
    for(let k=1;k<=2+st;k++){ const y=Math.round(hy-hr-k+1); if(y>=0) g[y][hx-(k>2?1:0)]=3; }
  }
  if(wing){
    for(let k=0;k<3+st;k++){
      const y=Math.round(cy-1+k*0.5), x=Math.max(0,Math.round(H-1-rx-1-k*0.6));
      g[y][x]=3; if(y>0) g[y-1][x]=3;
    }
  }
  if(legs){
    const lx=H-2-Math.floor(rx/2);
    for(let y=Math.round(cy+ry-1);y<N-1;y++) g[y][lx]=1;
  }
  // espejo
  for(let y=0;y<N;y++) for(let x=0;x<H;x++) g[y][N-1-x]=g[y][x];
  // paleta
  let [h1,s1,l1] = hexToHsl(TYPES[sp.t[0]]);
  let [h2,s2,l2] = hexToHsl(TYPES[sp.t[1]||sp.t[0]]);
  if(sp.t.length===1){ h2+= (R()-.5)*50; l2-=15; }
  if(shiny){ h1+=150; h2+=150; }
  const C = {1:hsl(h1,s1,l1), 2:hsl(h1,s1,l1+8), 3:hsl(h2,s2,l2),
    belly:hsl(h1,s1-20,l1+25), out:hsl(h1,40,14)};
  const cv = document.createElement('canvas'); cv.width=cv.height=N; const c=cv.getContext('2d');
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const v=g[y][x];
    if(v){
      let col=C[v]; if(v===1 && Math.abs(x-9.5)<2 && y>cy-1) col=C.belly;
      c.fillStyle=col; c.fillRect(x,y,1,1);
    } else if((g[y-1]&&g[y-1][x])||(g[y+1]&&g[y+1][x])||g[y][x-1]||g[y][x+1]){
      c.fillStyle=C.out; c.fillRect(x,y,1,1);
    }
  }
  // ojos
  const ey=Math.round(hy); c.fillStyle='#fff'; c.fillRect(7,ey,2,2); c.fillRect(11,ey,2,2);
  c.fillStyle='#111'; c.fillRect(8,ey,1,2); c.fillRect(11,ey,1,2);
  return SPR_CACHE[key]=cv.toDataURL();
}
