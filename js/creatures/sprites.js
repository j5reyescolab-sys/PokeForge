// Sprites pixel art 20x20 originales: arquetipo + rasgos por especie (js/creatures/pixel/)
// El tamaño crece con la etapa evolutiva; el color sale de los tipos. Deterministas.
const SPR_CACHE = {};
function lineRoot(id){ while(id>1 && SPECIES[id-1] && SPECIES[id-1].e) id--; return id; }
function stageOf(id){ return id - lineRoot(id); }
// Nº de etapas de la línea evolutiva (1-3)
function lineLen(id){ const r = lineRoot(id); let n = 1; while(SPECIES[r+n-1] && SPECIES[r+n-1].e) n++; return n; }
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

// Colores base propios para tipos cuyo tono oficial sale apagado: [matiz, saturación, luz]
const PX_BASE = { normal:[26,46,62], roca:[32,22,52], tierra:[34,48,52] };

function sprite(id, shiny){
  const key = id+(shiny?'s':''); if(SPR_CACHE[key]) return SPR_CACHE[key];
  const sp = SPECIES[id], root = lineRoot(id), st = stageOf(id);
  const len = lineLen(id);
  const k = len > 1 ? 0.8 + 0.2 * st / (len - 1) : 0.95; // escala por etapa
  const d = DESIGN[id] || DESIGN_DEF;
  const has = n => d.feats.some(f => f.n === n && st >= f.min);
  PX.init();
  const a = ARCH[d.arch](k, has);
  d.feats.forEach(f => { if (st >= f.min && FEAT[f.n]) FEAT[f.n](a, k); });
  return SPR_CACHE[key] = pxPaint(sp, root, shiny);
}

// Colorea la rejilla: sombreado (luz arriba, sombra abajo) y contorno oscuro
function pxPaint(sp, root, shiny){
  const R = rngFrom(root*7919);
  const t0 = sp.t[0], ov = PX_BASE[t0];
  let [h1,s1,l1] = ov || hexToHsl(TYPES[t0]);
  h1 += (R()-.5)*(ov ? 50 : 24);
  if(!ov){ s1 = Math.max(s1, 55); l1 = Math.min(Math.max(l1, 46), 62); }
  let [h2,s2,l2] = sp.t[1] ? hexToHsl(TYPES[sp.t[1]]) : [h1+(ov?-20:35), s1, l1-8];
  if(shiny){ h1+=150; h2+=150; }
  const tone = (h,s,l) => [hsl(h,s,l-14), hsl(h,s,l), hsl(h,s,l+9)];
  const C = { 1:tone(h1,s1,l1), 2:tone(h1,s1-30,l1+24), 3:tone(h2,Math.max(s2,50),l2),
    4:hsl(h1,35,20), 5:'#ffd84a', 6:'#1a1a2e', 7:'#f6f6ff', 8:'#ff7a2a', 9:'#4cc04a',
    10:'#c4f1ff' };
  const out = hsl(h1,35,13);
  const cv = document.createElement('canvas'); cv.width=cv.height=GN; const c=cv.getContext('2d');
  for(let y=0;y<GN;y++) for(let x=0;x<GN;x++){
    const m = PX.at(x,y);
    if(m){
      const col = Array.isArray(C[m]) ? C[m][!PX.at(x,y-1)?2:!PX.at(x,y+1)?0:1] : C[m];
      c.fillStyle = col; c.fillRect(x,y,1,1);
    } else if(PX.at(x,y-1)||PX.at(x,y+1)||PX.at(x-1,y)||PX.at(x+1,y)){
      c.fillStyle = out; c.fillRect(x,y,1,1);
    }
  }
  return cv.toDataURL();
}
