// Aventura → vista «Mapa»: imagen de la región + un punto por zona (estado) + tarjeta de la zona elegida
let MAPVIEW = 'map';    // 'map' | 'list' (se recuerda al reabrir)
let MAPSEL = -1;        // zona tocada en el mapa

function mapState(i) {
  return i > modeMax() ? 'lock' : i === S.zone ? 'cur' : i < modeMax() ? 'done' : 'open';
}

function mapNodesHtml() {
  return ZONES.map((z, i) => {
    const n = mapNode(i), st = mapState(i);
    const ic = st === 'lock' ? '🔒' : st === 'cur' ? '📍' : st === 'done' ? '✔' : i + 1;
    return `<button class="mnode ${st} ${i === MAPSEL ? 'sel' : ''}" data-z="${i}"
      style="left:${n.x / MAP_W * 100}%;top:${n.y / MAP_H * 100}%"><i>${ic}</i>
      <span>${st === 'lock' ? '' : z.n}</span></button>`;
  }).join('');
}

// Tarjeta fija abajo con la zona elegida: datos y botones de entrar / repetir
function mapCardHtml() {
  const i = MAPSEL >= 0 ? MAPSEL : S.zone, z = ZONES[i], lock = i > modeMax();
  const btns = lock ? '<div class="small">🔒 Vence al jefe de la zona anterior</div>'
    : `<div class="row zbtn"><button data-z="${i}" data-r="0">▶ Entrar</button>
       <button class="rep" data-z="${i}" data-r="1">🔁 Repetir</button></div>`;
  return `<div class="mapcard"><b>${lock ? '🔒 ' : ''}${z.n}</b>
    <span class="small">Nv. ${z.lv[0]}-${z.lv[1]} · ${z.boss.n}</span>${bossInfo(z)}
    <div class="mapmons">${zoneMons(z)}</div>${btns}</div>`;
}

function mapViewHtml() {
  return `<div class="mapwrap"><img class="mapimg" src="${mapImage()}" alt="">
    <div class="mapban">REGIÓN DE VALDORA</div>${mapNodesHtml()}</div>
    ${mapCardHtml()}`;
}

function mapViewBind() {
  $$('#panel .mnode').forEach(b => b.onclick = () => {
    MAPSEL = +b.dataset.z;
    $('#panel .mapcard').outerHTML = mapCardHtml();
    $$('#panel .mnode').forEach(x => x.classList.toggle('sel', +x.dataset.z === MAPSEL));
    bindZoneButtons(); bindMinis();
  });
  // al abrir, la zona actual queda a la vista
  const cur = $(`#panel .mnode[data-z="${S.zone}"]`);
  const p = $('#panel'), img = $('#panel .mapimg');
  const center = () => { if (cur) p.scrollTop = Math.max(0, cur.getBoundingClientRect().top
    - p.getBoundingClientRect().top + p.scrollTop - p.clientHeight / 2); };
  center();
  if (!img.complete) img.onload = center; // la imagen aún no tiene alto: centrar al cargar
}
