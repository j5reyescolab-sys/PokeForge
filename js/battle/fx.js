// Efectos de los ataques básicos (solo visuales, con la Web Animations API): cada tipo tiene su
// estilo —bola, ráfaga, rayo, tajo, roca, pinchos, onda o golpe cuerpo a cuerpo— y al impactar
// salen un destello, partículas y el temblor del que recibe (más fuerte si es súper eficaz).
// k: estilo · e: símbolo del proyectil · f: filtro CSS opcional · spin: gira · hit: símbolo del impacto
const ATK = {
  normal: { k: 'melee', hit: '💥' }, lucha: { k: 'melee', hit: '👊' },
  fuego: { k: 'ball', e: '🔥' }, fantasma: { k: 'ball', e: '👻' },
  dragon: { k: 'ball', e: '🔥', f: 'hue-rotate(190deg) saturate(1.6)' },
  agua: { k: 'multi', e: '🫧' }, planta: { k: 'multi', e: '🍃', spin: 1 }, hielo: { k: 'multi', e: '❄️', spin: 1 },
  veneno: { k: 'multi', e: '🟣' }, bicho: { k: 'multi', e: '🐝' }, hada: { k: 'multi', e: '✨', spin: 1 },
  electrico: { k: 'bolt' }, psiquico: { k: 'ring', e: '🔮' }, roca: { k: 'arc', e: '🪨', spin: 1 },
  tierra: { k: 'pop', e: '⛰️' }, siniestro: { k: 'slash', hit: '🌑' }, acero: { k: 'slash', hit: '⚙️' },
  volador: { k: 'slash', hit: '💨' },
};

function fxEl(arena, css, html = '') {
  const d = document.createElement('div');
  d.className = 'fx'; d.style.cssText = css; d.innerHTML = html;
  arena.append(d);
  return d;
}
const fxEnd = (el, ms) => setTimeout(() => el.remove(), ms);

// Impacto: destello + anillo + partículas + temblor. Súper eficaz (e≥2) = más grande
function fxImpact(arena, tgt, x, y, type, e, sym) {
  const col = TYPES[type] || '#fff', big = e >= 2 ? 1.5 : e < 1 ? 0.7 : 1;
  const ring = fxEl(arena, `left:${x}px;top:${y}px;width:20px;height:20px;border:3px solid ${col};
    border-radius:50%;translate:-50% -50%`);
  ring.animate([{ scale: 0.3, opacity: 1 }, { scale: 3 * big, opacity: 0 }], pace(320)).onfinish = () => ring.remove();
  for (let k = 0, n = Math.round(7 * big); k < n; k++) {
    const a = k / n * 6.283 + Math.random(), d = (16 + Math.random() * 16) * big;
    const p = fxEl(arena, `left:${x}px;top:${y}px;width:6px;height:6px;background:${col};
      border:1px solid #000;border-radius:50%`);
    p.animate([{ translate: '-50% -50%', opacity: 1 },
      { translate: `calc(-50% + ${Math.cos(a) * d}px) calc(-50% + ${Math.sin(a) * d}px)`, opacity: 0 }],
    { duration: pace(340), easing: 'ease-out' }).onfinish = () => p.remove();
  }
  if (sym) {
    const s = fxEl(arena, `left:${x}px;top:${y - 8}px;font-size:${28 * big}px;translate:-50% -50%`, sym);
    s.animate([{ scale: 0.4, opacity: 1 }, { scale: 1.3, opacity: 0 }], pace(360)).onfinish = () => s.remove();
  }
  tgt.animate([{ translate: '0 0', filter: 'brightness(2.4)' }, { translate: `${5 * big}px 0` },
    { translate: `${-5 * big}px 0` }, { translate: '0 0', filter: 'none' }], pace(240));
}

// Un proyectil de x0,y0 a x1,y1 (dur ms, retraso, arco opcional); al llegar llama a done
function fxFly(arena, st, p, sym, dur, delay, arc, done) {
  const el = fxEl(arena, `left:${p.x0}px;top:${p.y0}px;font-size:24px;${st.f ? 'filter:' + st.f : ''}`, sym);
  const t = n => `translate(calc(-50% + ${(p.x1 - p.x0) * n}px),calc(-50% + ${(p.y1 - p.y0) * n - arc * Math.sin(n * Math.PI)}px)`;
  el.animate([0, .25, .5, .75, 1].map(n => ({ transform: `${t(n)}) scale(${0.5 + n * 0.6}) rotate(${st.spin ? n * 540 : 0}deg)`,
    opacity: 1, offset: n })), { duration: pace(dur), delay: pace(delay), easing: 'ease-in', fill: 'both' })
    .onfinish = () => { el.remove(); done && done(); };
}

function fxBolt(arena, p, col) { // rayo en zigzag con brillo
  const pts = [[p.x0, p.y0]];
  for (let k = 1; k < 6; k++) pts.push([p.x0 + (p.x1 - p.x0) * k / 6 + (Math.random() - .5) * 26,
    p.y0 + (p.y1 - p.y0) * k / 6 + (Math.random() - .5) * 26]);
  pts.push([p.x1, p.y1]);
  const l = pts.map(q => q.join(',')).join(' ');
  const s = fxEl(arena, 'left:0;top:0;width:100%;height:100%', `<svg width="100%" height="100%"
    style="overflow:visible"><polyline points="${l}" fill="none" stroke="${col}" stroke-width="9"
    stroke-linejoin="round" opacity=".5"/><polyline points="${l}" fill="none" stroke="#fff"
    stroke-width="3" stroke-linejoin="round"/></svg>`);
  s.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0 }], pace(220));
  fxEnd(s, pace(230));
}

function fxSlash(arena, x, y, col) { // dos tajos cruzados
  [-35, 35].forEach((r, i) => {
    const b = fxEl(arena, `left:${x}px;top:${y}px;width:54px;height:5px;background:linear-gradient(90deg,
      transparent,#fff,${col});border-radius:3px;translate:-50% -50%;rotate:${r}deg`);
    b.animate([{ scale: '0 1', opacity: 1 }, { scale: '1 1', opacity: 1, offset: .5 }, { scale: '1 1', opacity: 0 }],
      { duration: pace(260), delay: pace(i * 90), fill: 'both' }).onfinish = () => b.remove();
  });
}

function fireShot(from, to, type, e = 1) {
  const arena = $('#arena'), a = $('#' + from + ' .spr'), b = $('#' + to + ' .spr');
  if (!a || !b) return;
  const r = arena.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const p = { x0: ra.left + ra.width / 2 - r.left, y0: ra.top + ra.height / 2 - r.top,
    x1: rb.left + rb.width / 2 - r.left, y1: rb.top + rb.height / 2 - r.top };
  const st = ATK[type] || ATK.normal, col = TYPES[type] || '#fff';
  const dx = p.x1 - p.x0, dy = p.y1 - p.y0;
  const hit = (sym, ms = 0) => setTimeout(() => fxImpact(arena, b, p.x1, p.y1, type, e, sym), ms);
  const lunge = f => a.animate([{ translate: '0 0' }, { translate: `${dx * f}px ${dy * f}px`, offset: .45 },
    { translate: '0 0' }], pace(300));
  if (st.k === 'melee') { lunge(0.8); hit(st.hit, pace(130)); }
  else if (st.k === 'slash') { lunge(0.55); setTimeout(() => fxSlash(arena, p.x1, p.y1, col), pace(110)); hit(st.hit, pace(220)); }
  else if (st.k === 'bolt') { a.animate([{ translate: '0 0' }, { translate: `${dx > 0 ? -8 : 8}px 0` }, { translate: '0 0' }], pace(180));
    fxBolt(arena, p, col); hit('', pace(90)); }
  else if (st.k === 'pop') { // pinchos de tierra bajo el rival
    const s = fxEl(arena, `left:${p.x1}px;top:${p.y1 + 24}px;font-size:34px;translate:-50% -100%`, st.e + st.e + st.e);
    s.animate([{ scale: '1 0', opacity: 1 }, { scale: '1 1.2', opacity: 1, offset: .4 }, { scale: '1 1', opacity: 0 }], pace(420))
      .onfinish = () => s.remove();
    hit('', pace(120));
  } else {
    const n = st.k === 'multi' ? 3 : 1, arc = st.k === 'arc' ? 46 : st.k === 'multi' ? 16 : 0;
    a.animate([{ translate: '0 0' }, { translate: `${dx > 0 ? 18 : -18}px 0` }, { translate: '0 0' }], pace(200));
    if (st.k === 'ring') fxImpact(arena, a, p.x0, p.y0, type, 0.7, ''); // onda al lanzar
    for (let k = 0; k < n; k++) {
      fxFly(arena, st, p, st.e, 290, k * 70, arc * (k % 2 ? -1 : 1), k === n - 1 ? () => hit('') : null);
    }
  }
}
