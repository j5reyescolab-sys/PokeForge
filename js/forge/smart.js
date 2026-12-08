// Forja inteligente (sin DOM): ¿merece la pena guardar lo forjado? No se decide por el IV total,
// sino por los IV de los stats que el ROL de la especie necesita (creatures/roles.js) y su
// naturaleza. Un mixto se valora como atacante físico Y como especial: puede interesar por uno.
// Lo que no mejora a tu mejor ejemplar en ningún rol no ofrece captura (se libera sin parar la forja)

// Grupos de stats relevantes de la especie: uno por rol que puede desempeñar
function roleVariants(s) {
  const k = roleOf(s), slow = roleRel(s).v < 0.85;
  if (k === 'mix') return [[1, 5], [3, 5]].map(g => g.filter(i => i !== 5 || !slow));
  if (k === 'equ') return [[0, 1, 2, 3, 4, 5]];
  if (k === 'vel') return [roleKey(s)];
  return [roleGood(s)];
}
const varScore = (m, idx) => sum(idx.map(i => m.iv[i]));

// {cand, isNew, gains: nombres de los stats que mejoran, nat: mejora la naturaleza}
function smartCheck(m) {
  const line = sameLine(m.s), r = { cand: false, isNew: !line.length, gains: [], nat: false };
  if (!line.length) { // sin ejemplares: manda el perfil de búsqueda activo (si lo hay)
    const p = activeProf();
    r.cand = !p || profEmpty(p) || matchMon(m, p);
    return r;
  }
  roleVariants(m.s).forEach(idx => {
    const best = [...line].sort((a, b) => varScore(b, idx) - varScore(a, idx))[0];
    const d = varScore(m, idx) - varScore(best, idx);
    if (d > 0) {
      r.cand = true;
      idx.filter(i => m.iv[i] > best.iv[i]).forEach(i => { if (!r.gains.includes(i)) r.gains.push(i); });
    } else if (d === 0 && natFit(m.s, m.nat) > natFit(m.s, best.nat)) { r.cand = r.nat = true; }
  });
  if (m.sh && !line.some(x => x.sh)) r.cand = true; // el primer shiny de la línea siempre interesa
  return r;
}

// Texto de lo que mejora: «▲ Atq, Vel» / «▲ naturaleza»
const smartTxt = r => (r.gains.length ? `▲ ${r.gains.map(i => STAT_NAMES[i]).join(', ')}` : '')
  + (r.nat ? '▲ naturaleza' : '');
