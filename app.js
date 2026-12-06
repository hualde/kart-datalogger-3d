import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============================================================================
// 0. VERSION CONFIGURATION (v0.0 · v1.0 Slim Cost-Down · v1.1 Correcciones · v1.2 Auditoría · v1.3 Final)
// ============================================================================
const _urlParams = new URLSearchParams(window.location.search);
const _vParam = (_urlParams.get('v') || '').toLowerCase();
const ACTIVE_VER = (_vParam === '0' || _vParam === 'v0') ? 'v0'
  : (_vParam === '1' || _vParam === 'v1' || _vParam === '1.0') ? 'v1'
  : (_vParam === '11' || _vParam === 'v11' || _vParam === '1.1') ? 'v11'
  : (_vParam === '12' || _vParam === 'v12' || _vParam === '1.2') ? 'v12'
  : (_vParam === '13' || _vParam === 'v13' || _vParam === '1.3') ? 'v13'
  : (_vParam === '14' || _vParam === 'v14' || _vParam === '1.4') ? 'v14'
  : (_vParam === '15' || _vParam === 'v15' || _vParam === '1.5') ? 'v15'
  : 'v16'; // por defecto: última revisión hardware v1.6
const VER_PARAM = { v0: '0', v1: '1', v11: '11', v12: '12', v13: '13', v14: '14', v15: '15', v16: '16' };
const IS_V16 = ACTIVE_VER === 'v16';
const IS_V15P = ACTIVE_VER === 'v15' || IS_V16; // v1.6 = v1.5.8 + capuchones de silicona en los botones
const IS_V1X = ACTIVE_VER === 'v11' || ACTIVE_VER === 'v12' || ACTIVE_VER === 'v13' || ACTIVE_VER === 'v14' || IS_V15P;

const VER_CFG = ACTIVE_VER === 'v0' ? {
  ver: 'v0',
  assetBase: './assets/v0',
  brandTitle: 'KART DATA LOGGER v0.0 (Estado 0) — Visor 3D',
  brandSub: '144,0 × 92,0 × 36,0 mm · 144,9 g PA12 · PCB 4L 2-Caras ENIG · €353,75 merc.',
  drcBadge: '✓ 0 Errores DRC · 141 SMD (2 Caras)',
  pcbBtnLabel: 'PCB Bot',
  zRoot: -18.0,
  zPcbBot: 25.2, zPcbTop: 26.8,
  zLcd: 27.2,
  zOring: 19.2, oringR: 1.0, oringHW: (144.0 - 6.0) / 2, oringHH: (92.0 - 6.0) / 2, oringCornerR: 6.2,
  zBat: 3.7, zGps: 3.6,
  btnCoords: [[-54.5, 8.0], [-54.5, -20.0], [54.5, 8.0], [54.5, -20.0]],
  pcbCamPos: [18, -175, 35], pcbCamTgt: [0, 4, 0],
  icSideLabel: 'Cara Inferior (B.Cu)',
  icSubLabel: 'PCB 4 Capas ENIG (134 × 82 mm)',
  icList: ['U1', 'U2', 'U5', 'U6', 'PS1', 'U8', 'U10', 'U12', 'J4', 'J6'],
} : {
  ver: 'v1',
  assetBase: './assets/v1',
  brandTitle: 'KART DATA LOGGER v1.0 SLIM — Visor 3D',
  brandSub: '143,2 × 91,2 × 29,5 mm · 108,2 g PA12 · PCB 4L 1-Cara HASL · €278,51 merc. v1.5.5 (-21 %)',
  drcBadge: '✓ 0 Errores DRC · 135 SMD Top',
  pcbBtnLabel: 'PCB Top',
  zRoot: -14.75,
  zPcbBot: 16.0, zPcbTop: 17.6,
  zLcd: 21.4,
  zOring: 15.7, oringR: 0.75, oringHW: (143.2 - 3.6) / 2, oringHH: (91.2 - 3.6) / 2, oringCornerR: 7.0,
  zBat: 2.6, zGps: 2.6,
  btnCoords: [[-54.5, 16.0], [-54.5, -21.0], [54.5, 16.0], [54.5, -21.0]],
  pcbCamPos: [18, 175, 45], pcbCamTgt: [0, 2, 0],
  icSideLabel: 'Cara Superior (F.Cu · Top Only)',
  icSubLabel: 'PCB 4L LeadFree HASL 1-Cara (134 × 82 mm)',
  icList: ['U1', 'U2', 'U5', 'U6', 'PS1', 'U8', 'U10', 'U7', 'J4', 'J6'],
};
// v1.1/v1.2 = misma mecánica Slim que v1.0; v1.3 = frontal ranura FPC; v1.4 = trasera ojal RPM + 2× Binder 4p
if (IS_V15P) {
  Object.assign(VER_CFG, {
    ver: 'v15',
    assetBase: './assets/v15',
    meshBase: './assets/v1',
    frontMesh: './assets/v15/front_housing.stl?v=41',
    rearMesh: './assets/v15/rear_cover.stl?v=42',
    insertM8: true,
    btnMesh: './assets/v15/button_single.stl',
    flapMesh: './assets/v15/usb_flap.stl?v=41',
    brandTitle: 'LASARTE · KART DATA LOGGER v1.5.8 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm · ≈104 g nylon PA12 (3201PA-F) · USB-C estanco IPX8 con tapa abatible · inserto latón M8 · faldones de botón 1,5 mm · tapa trasera aligerada',
    drcBadge: '✓ 0 Errores DRC + Paridad Esq. · 178 SMD Top (62 lín.)',
  });
  if (IS_V16) Object.assign(VER_CFG, {
    ver: 'v16',
    assetBase: './assets/v16', // misma PCB que v1.5.8; BOM con R27/R29 Yageo 0,1 %
    frontMesh: './assets/v16/front_housing.stl?v=45',
    bootMesh: './assets/v16/button_boot.stl?v=45',
    brandTitle: 'LASARTE · KART DATA LOGGER v1.6.1 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm (+0,8 en las teclas) · botones estancos · puertos de temperatura con pinout AiM MyChron 5 · USB-C IPX8 con tapa · inserto latón M8',
  });
} else if (ACTIVE_VER === 'v14') {
  Object.assign(VER_CFG, {
    ver: 'v14',
    assetBase: './assets/v14',
    meshBase: './assets/v1',
    frontMesh: './assets/v13/front_housing.stl',
    rearMesh: './assets/v14/rear_cover.stl',
    brandTitle: 'KART DATA LOGGER v1.4 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm · 109,1 g PA12 · Ojal RPM 13×5,5 (AiM/Alfano) + 2× Binder 4p · J5 2p',
    drcBadge: '✓ 0 Errores DRC + Paridad Esq. · 145 SMD Top (54 lín.)',
  });
} else if (ACTIVE_VER === 'v13') {
  Object.assign(VER_CFG, {
    ver: 'v13',
    assetBase: './assets/v13',
    meshBase: './assets/v1',
    frontMesh: './assets/v13/front_housing.stl',
    brandTitle: 'KART DATA LOGGER v1.3 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm · 108,1 g PA12 (ranura FPC) · PCB 4L 1-Cara HASL · J6 Top + DW01A',
    drcBadge: '✓ 0 Errores DRC + Paridad Esq. · 146 SMD Top',
  });
} else if (ACTIVE_VER === 'v12') {
  Object.assign(VER_CFG, {
    ver: 'v12',
    assetBase: './assets/v12',
    meshBase: './assets/v1',
    brandTitle: 'KART DATA LOGGER v1.2 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm · 108,2 g PA12 · PCB 4L 1-Cara HASL · LCD 3,4" corregida + auditoría de pines',
    drcBadge: '✓ 0 Errores DRC + Paridad Esq. · 141 SMD Top',
  });
} else if (ACTIVE_VER === 'v11') {
  Object.assign(VER_CFG, {
    ver: 'v11',
    assetBase: './assets/v11',
    meshBase: './assets/v1',
    brandTitle: 'KART DATA LOGGER v1.1 SLIM — Visor 3D',
    brandSub: '143,2 × 91,2 × 29,5 mm · 108,2 g PA12 · PCB 4L 1-Cara HASL · 5 correcciones eléctricas',
    drcBadge: '✓ 0 Errores DRC + Paridad Esq. · 135 SMD Top',
  });
}

// Update topbar UI & tab state immediately
document.getElementById('brand-title').textContent = VER_CFG.brandTitle;
document.getElementById('brand-sub').textContent = VER_CFG.brandSub;
document.getElementById('badge-drc').textContent = VER_CFG.drcBadge;
document.getElementById('btn-cam-pcb').textContent = VER_CFG.pcbBtnLabel;
document.querySelectorAll('.vtab[data-ver]').forEach((btn) => {
  btn.classList.toggle('active', btn.dataset.ver === ACTIVE_VER);
  btn.addEventListener('click', () => {
    if (btn.dataset.ver === ACTIVE_VER) return;
    const next = new URLSearchParams(window.location.search);
    next.set('v', VER_PARAM[btn.dataset.ver] || '11');
    next.delete('diff');
    next.delete('prices');
    if (targetExplode > 0.05) next.set('explode', targetExplode.toFixed(2));
    else next.delete('explode');
    window.location.search = next.toString();
  });
});

// Changelog modal (v0.0 -> v1.0)
const diffModal = document.getElementById('diff-modal');
function setDiffModal(open) {
  diffModal.classList.toggle('hidden', !open);
}
document.getElementById('btn-open-diff').addEventListener('click', () => setDiffModal(true));
document.getElementById('btn-close-diff').addEventListener('click', () => setDiffModal(false));
document.getElementById('btn-diff-done').addEventListener('click', () => setDiffModal(false));
diffModal.addEventListener('click', (e) => { if (e.target === diffModal) setDiffModal(false); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDiffModal(false); });
document.getElementById('btn-diff-go-v0').addEventListener('click', () => {
  if (ACTIVE_VER === 'v0') { setDiffModal(false); return; }
  window.location.search = '?v=0&explode=1';
});
document.getElementById('btn-diff-go-v1').addEventListener('click', () => {
  if (ACTIVE_VER === 'v1') { setDiffModal(false); return; }
  window.location.search = '?v=1&explode=1';
});
document.getElementById('btn-diff-go-v11').addEventListener('click', () => {
  if (ACTIVE_VER === 'v11') { setDiffModal(false); return; }
  window.location.search = '?v=11&explode=1';
});
document.getElementById('btn-diff-go-v12').addEventListener('click', () => {
  if (ACTIVE_VER === 'v12') { setDiffModal(false); return; }
  window.location.search = '?v=12&explode=1';
});
document.getElementById('btn-diff-go-v13').addEventListener('click', () => {
  if (ACTIVE_VER === 'v13') { setDiffModal(false); return; }
  window.location.search = '?v=13&explode=1';
});
document.getElementById('btn-diff-go-v15').addEventListener('click', () => {
  if (ACTIVE_VER === 'v15') { setDiffModal(false); return; }
  window.location.search = '?v=15&explode=1';
});
document.getElementById('btn-diff-go-v14').addEventListener('click', () => {
  if (ACTIVE_VER === 'v14') { setDiffModal(false); return; }
  window.location.search = '?v=14&explode=1';
});
if (_urlParams.get('diff') === '1') setDiffModal(true);

// Dedicated Pricing & Volume Scaling Modal
const priceModal = document.getElementById('price-modal');
function setPriceModal(open) {
  priceModal.classList.toggle('hidden', !open);
}
document.getElementById('btn-open-price').addEventListener('click', () => { setDiffModal(false); setPriceModal(true); });
document.getElementById('btn-close-price').addEventListener('click', () => setPriceModal(false));
document.getElementById('btn-price-done').addEventListener('click', () => setPriceModal(false));
document.getElementById('btn-price-go-diff').addEventListener('click', () => { setPriceModal(false); setDiffModal(true); });
priceModal.addEventListener('click', (e) => { if (e.target === priceModal) setPriceModal(false); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPriceModal(false); });
if (_urlParams.get('prices') === '1') setPriceModal(true);

// Gráfico de queso: desglose de costes de la unidad central (pestaña Precios).
// Mismos importes que la tabla de abajo; el color va con el bloque, no con su posición.
(function buildCostPie() {
  const svg = document.getElementById('cost-pie-svg');
  if (!svg) return;
  const root = svg.closest('.cost-pie');
  const legend = document.getElementById('cost-pie-legend');
  const tip = document.getElementById('cost-pie-tip');
  const totalEl = document.getElementById('cost-pie-total');
  const VOL = ['1 ud (prototipo)', '100 uds (serie)', '1000 uds (industrial)'];
  const PARTS = [
    { name: 'PCB + montaje (PCBA) + envío', v: [127.99, 45.28, 31.20] },
    { name: 'Carcasa impresa (frontal, trasera, botones)', v: [26.10, 26.14, 4.50] },
    { name: 'Pantalla LCD 3,4"', v: [15.50, 10.20, 8.20] },
    { name: 'Batería LiPo 3000 mAh', v: [13.00, 6.50, 4.60] },
    { name: 'Antena GPS activa', v: [12.59, 10.37, 6.20] },
    { name: '2× conectores Binder + cableado interno', v: [22.50, 12.40, 8.90] },
    { name: 'Lámina, guías LED, junta, tornillos, tapas, inserto', v: [18.00, 5.70, 2.90] },
    { name: '4× capuchones de silicona', v: [8.00, 1.20, 0.40] },
  ];
  const fmt = (x) => '€' + x.toFixed(2).replace('.', ',');
  const pct = (x) => (x * 100).toFixed(1).replace('.', ',') + ' %';
  const NS = 'http://www.w3.org/2000/svg';
  const R = 104;
  let vol = 0;

  const paths = PARTS.map((p, i) => {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('fill', `var(--series-${i + 1})`);
    el.dataset.i = i;
    svg.appendChild(el);
    return el;
  });
  const rows = PARTS.map((p, i) => {
    const li = document.createElement('li');
    li.dataset.i = i;
    li.innerHTML = `<span class="sw" style="background:var(--series-${i + 1})"></span><span class="nm"></span><span class="eur"></span><span class="pct"></span>`;
    li.querySelector('.nm').textContent = p.name;
    legend.appendChild(li);
    return li;
  });

  const arc = (a0, a1) => {
    const p = (a) => [R * Math.sin(a), -R * Math.cos(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    if (a1 - a0 >= 2 * Math.PI - 1e-6) return `M0,${-R}A${R},${R} 0 1 1 0,${R}A${R},${R} 0 1 1 0,${-R}Z`;
    return `M0,0L${x0.toFixed(2)},${y0.toFixed(2)}A${R},${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}Z`;
  };
  let mids = [];
  function render() {
    const total = PARTS.reduce((s, p) => s + p.v[vol], 0);
    totalEl.innerHTML = `${VOL[vol]} · total <strong>${fmt(total)}</strong> por unidad`;
    let a = 0;
    mids = [];
    PARTS.forEach((p, i) => {
      const da = (p.v[vol] / total) * 2 * Math.PI;
      paths[i].setAttribute('d', arc(a, a + da));
      mids[i] = a + da / 2;
      a += da;
      rows[i].querySelector('.eur').textContent = fmt(p.v[vol]);
      rows[i].querySelector('.pct').textContent = pct(p.v[vol] / total);
    });
    svg.setAttribute('aria-label', 'Desglose de costes, ' + VOL[vol] + ': ' +
      PARTS.map((p) => `${p.name} ${fmt(p.v[vol])} (${pct(p.v[vol] / total)})`).join('; '));
  }
  function focus(i) {
    root.classList.toggle('has-focus', i != null);
    paths.forEach((el, k) => el.classList.toggle('on', k === i));
    rows.forEach((el, k) => el.classList.toggle('on', k === i));
    if (i == null) { tip.hidden = true; return; }
    const total = PARTS.reduce((s, p) => s + p.v[vol], 0);
    const p = PARTS[i];
    tip.innerHTML = `<div class="t-name"><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--series-${i + 1})"></span></div><div class="t-val"></div>`;
    tip.querySelector('.t-name').append(p.name);
    tip.querySelector('.t-val').textContent = `${fmt(p.v[vol])} · ${pct(p.v[vol] / total)}`;
    const box = svg.getBoundingClientRect(), s = box.width / 220;
    const rr = R * 0.62;
    tip.hidden = false;
    const x = box.width / 2 + rr * Math.sin(mids[i]) * s;
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half + 2, x) + 'px'; // que no se salga por la izquierda de la tarjeta
    tip.style.top = (box.height / 2 - rr * Math.cos(mids[i]) * s) + 'px';
  }
  paths.forEach((el, i) => {
    el.addEventListener('pointerenter', () => focus(i));
    el.addEventListener('pointerleave', () => focus(null));
    el.addEventListener('click', () => focus(i));
  });
  rows.forEach((el, i) => {
    el.addEventListener('pointerenter', () => focus(i));
    el.addEventListener('pointerleave', () => focus(null));
  });
  root.querySelectorAll('.cost-pie-tabs button').forEach((b) => {
    b.addEventListener('click', () => {
      vol = +b.dataset.vol;
      root.querySelectorAll('.cost-pie-tabs button').forEach((x) => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
      focus(null);
      render();
    });
  });
  render();
})();


// ============================================================================
// 1. MASTER ENGINEERING CATALOG (Real Models, LCSC Codes & CAD Coordinates)
// ============================================================================
const PART_CATALOG = ACTIVE_VER === 'v0' ? {
  front_lens: {
    name: 'Carátula Frontal Policarbonato + 7 Guías LED',
    sub: 'Lexan 134,5 × 82,5 × 1,0 mm · 3M 468MP · IP67',
    swatch: '#7dd3fc', tag: 'EXTERNO · Óptica IP67', tagClass: 'tag-ext', explodeZ: 64,
    desc: 'Lámina continua de policarbonato transparente (Lexan 1,0 mm) serigrafiada por detrás con adhesivo estanco 3M 468MP. Encaja a ras en el rebaje frontal de 135×83×1 mm y sella de una sola pieza la ventana LCD y las 7 guías de luz PMMA de los LEDs RGB.',
    specs: [
      ['Material lámina', 'Policarbonato (Lexan) 134,5 × 82,5 × 1,0 mm'],
      ['Adhesivo estanco', '3M 468MP / 467MP perimetral IP67'],
      ['Guías de luz LED', '7× varilla PMMA transparente (5× Ø4 mm + 2× Ø5 mm)'],
      ['Función', 'Protege LCD y cierra los 7 taladros LED'],
    ],
  },
  front_housing: {
    name: 'Carcasa Frontal v0.0 MJF PA12',
    sub: '144,0 × 92,0 × 16,5 mm · 54,0 g · €17,99',
    swatch: '#3a4252', tag: 'JLC3DP · PA12', tagClass: 'tag-3d', explodeZ: 46,
    desc: 'Carcasa frontal histórica Estado 0 (v0.0.0) en MJF PA12 Negro. Incorpora ventana LCD, 7 guías LED, 4 guías cautivas para botones, ranura USB-C lateral y 4 torres de cierre directo sin insertos metálicos.',
    specs: [
      ['Versión', 'v0.0.0 (Estado 0 congelado)'],
      ['Material', 'MJF PA12-HP Nylon Negro (0 % metal)'],
      ['Masa / Precio real', '54,0 g · €17,99 en JLC3DP'],
      ['Dimensiones', '144,0 × 92,0 × 16,5 mm (total 36,0 mm)'],
      ['Sellado', 'Lengüeta compresión junta Ø2,0 mm'],
    ],
  },
  buttons: {
    name: '4× Botones Cautivos (Guantes)',
    sub: 'SW1 MENU/« · SW2 »/OFF · SW3 MEM/OK · SW4 ON/VIEW',
    swatch: '#ff5252', tag: 'JLC3DP · PA12', tagClass: 'tag-3d', explodeZ: 68,
    desc: 'Juego de 4 pulsadores cautivos de 15 × 15 mm con bisel ergonómico para operar con guantes de karting sobre los 4 pulsadores SMD TS-1187A.',
    specs: [
      ['Posiciones v0.0', 'SW1/SW3 (±54,5, +8) · SW2/SW4 (±54,5, -20)'],
      ['Masa / Precio real', '4,7 g totales · €3,50 (4 uds JLC3DP)'],
      ['Pulsador PCB', '4× XKB TS-1187A-B-A-B (LCSC C318884)'],
    ],
  },
  lcd: {
    name: 'Pantalla LCD 2,9" Transflectiva',
    sub: 'ERC240160FS-2 · 240×160 · FPC 25p',
    swatch: '#94c5a3', tag: 'EXTERNO · BuyDisplay', tagClass: 'tag-ext', explodeZ: 22,
    desc: 'Pantalla monocromo FSTN transflectiva legible a pleno sol sin retroiluminación (<2 mA). En v0.0 apoya a +0,4 mm sobre F.Cu con la electrónica montada en B.Cu.',
    specs: [
      ['Modelo real', 'EastRising ERC240160FS-2 (3,3 V SPI)'],
      ['Dimensiones', '85,0 × 62,8 × 4,4 mm (Z = 27,2..31,6 mm)'],
      ['Interfaz', 'SPI 4 hilos + FPC 25p paso 0,5 mm → J6'],
    ],
  },
  pcb: {
    name: 'PCB 4L ENIG — 2 Caras (141 SMD)',
    sub: '134 × 82 × 1,6 mm · Standard 2 Caras · €301,83',
    swatch: '#1f8a4c', tag: 'JLCPCB · v0.0 ENIG', tagClass: 'tag-jlcpcb', explodeZ: 0,
    desc: 'Placa histórica v0.0.0 de 4 capas ENIG con montaje Standard PCBA a 2 caras (60 líneas LCSC, 141 piezas, BQ24075 + TPS63020 + MAX17048 + W25Q256 32 MB).',
    specs: [
      ['Presupuesto real', '€46,66 (5 PCB ENIG) + €255,16 (2 PCBA 2 caras)'],
      ['MCU + Flash ext.', 'ESP32-S3-N16R8 + Winbond W25Q256 32 MB'],
      ['Energía', 'BQ24075 + TPS63020 + MAX17048 + AP2112K'],
      ['Aislamiento EGT', 'PS1 B0303XT + U6 CA-IS3741HB + MAX31856'],
    ],
  },
  oring: {
    name: 'Junta Tórica Perimetral IP67',
    sub: 'Cordón silicona Ø2,0 mm · Canal 2,2×1,6 mm',
    swatch: '#e53935', tag: 'EXTERNO · IP67', tagClass: 'tag-ext', explodeZ: -18,
    desc: 'Junta perimetral de silicona Ø2,0 mm alojada en el canal de Z = 19,5 mm de la carcasa v0.0.',
    specs: [['Especificación', 'Cordón silicona Ø2,0 mm · Perímetro ~445 mm']],
  },
  battery: {
    name: 'Batería LiPo 1S 3000 mAh (3 hilos)',
    sub: 'LP103665 · PCM + NTC 10 kΩ · JST-PH 3p',
    swatch: '#c0cad6', tag: 'EXTERNO · LiPo 3 hilos', tagClass: 'tag-ext', explodeZ: -32,
    desc: 'Pack LiPo 3,7 V 3000 mAh con PCM y NTC 10 kΩ integrado (13–15 h de autonomía real de día).',
    specs: [['Modelo', 'LP103665 3-wire NTC 10K · 65×36×10 mm'], ['Cargador v0.0', 'TI BQ24075 + Fuel Gauge MAX17048']],
  },
  gps_patch: {
    name: 'Antena GPS/GNSS Activa 25×25 mm',
    sub: 'Taoglas AP.25F.07.0078A · U.FL 78 mm',
    swatch: '#d9c598', tag: 'EXTERNO · DigiKey', tagClass: 'tag-ext', explodeZ: -32,
    desc: 'Antena cerámica patch activa 2-stage LNA + SAW, sintonizada en 1575,42 MHz (GPS L1 + Galileo E1).',
    specs: [['Modelo', 'Taoglas AP.25F.07.0078A (25×25×8 mm)'], ['Bias-Tee PCB', '3,3 V vía L_BT (C12100) + R51']],
  },
  binders: {
    name: '2× Conectores IP67 Binder 712 + Cables',
    sub: 'RPM 3p (Izq) · Temperaturas 4p/7p (Der)',
    swatch: '#9ca3af', tag: 'EXTERNO · Mouser', tagClass: 'tag-ext', explodeZ: -50,
    desc: 'Dos conectores circulares M9×0,5 IP67 montados simétricamente en la tapa trasera con latiguillos JST GH.',
    specs: [['RPM (3p)', 'Binder 09-0408-00-03 → J3_INT'], ['Temps (4p)', 'Binder 09-0412-00-04 → J2A + J2B']],
  },
  rear_cover: {
    name: 'Tapa Trasera v0.0 PA12 + Rosca M8',
    sub: '144,0 × 92,0 × 19,5 mm · 86,2 g · €30,43',
    swatch: '#2c3340', tag: 'JLC3DP · PA12', tagClass: 'tag-3d', explodeZ: -70,
    desc: 'Tapa trasera histórica Estado 0 (19,5 mm de alto para alojar componentes en B.Cu) con rosca ciega ISO M8×1,25 integral en PA12 + 6 nervios.',
    specs: [
      ['Masa / Precio real', '86,2 g · €30,43 en JLC3DP'],
      ['Anclaje volante', 'Rosca helicoidal ciega M8×1,25 × 11,5 mm'],
    ],
  },
} : {
  front_lens: {
    name: 'Carátula Frontal Policarbonato + 7 Guías LED',
    sub: 'Lexan 134,5 × 82,5 × 1,0 mm · 3M 468MP · IP67',
    swatch: '#7dd3fc', tag: 'EXTERNO · Óptica IP67', tagClass: 'tag-ext', explodeZ: 64,
    desc: 'Lámina continua de policarbonato transparente (Lexan 1,0 mm) serigrafiada por detrás con adhesivo estanco 3M 468MP. Encaja a ras en el rebaje frontal de 135×83×1 mm y sella de una sola pieza la ventana LCD y las 7 guías de luz PMMA de los LEDs RGB.',
    specs: [
      ['Material lámina', 'Policarbonato (Lexan) 134,5 × 82,5 × 1,0 mm'],
      ['Adhesivo estanco', '3M 468MP / 467MP perimetral IP67'],
      ['Guías de luz LED', '7× varilla PMMA transparente (5× Ø4 mm + 2× Ø5 mm)'],
      ['Función', 'Protege LCD y cierra los 7 taladros LED'],
      IS_V16
        ? ['Serigrafía v1.6', 'Logo LASARTE píxel lima · damero lima 3×3 · reborde lima 0,6 mm en los 4 botones (hueco 18,6 mm r3,6; la lámina pisa la pestaña de los capuchones) · textos a 12,0 mm bajo cada botón']
        : ['Serigrafía v1.5.5', 'Logo LASARTE píxel lima · damero lima 3×3 · reborde lima 0,6 mm en los 4 botones (hueco 15,8 mm r3,0)'],
    ],
  },
  front_housing: {
    name: 'Carcasa Frontal Slim PA12 (SLS 3201PA-F)',
    sub: IS_V16 ? '143,2 × 91,2 × 13,5 mm · 39,4 cm³ · alojamiento de capuchones' : '143,2 × 91,2 × 13,5 mm · 40,2 cm³ · €9,15',
    swatch: '#3a4252',
    tag: 'JLC3DP · PA12',
    tagClass: 'tag-3d',
    explodeZ: 42,
    desc: 'Carcasa frontal Slim v1.0 en MJF PA12 Negro (-25 % masa frente a v0.0, labios DFM ≥1,0 mm). Incorpora ventana LCD elevada (+3,8 mm sobre F.Cu para montaje 1 cara), 7 guías LED, 4 guías cautivas para botones, ranura USB-C en F.Cu y 4 torres de cierre directo sin metal.',
    specs: [
      ['Archivo STL/STEP', '01_Front_Housing_MJF_PA12.stl'],
      ['Material / Precio real', 'SLS 3201PA-F Nylon Negro · €9,15 (1 ud, JLC3DP 2026-12-05) · antes MJF PA12-HP €13,84'],
      ['Volumen', IS_V16 ? '39,4 cm³ (v1.6: alojamiento de los capuchones; faldones 1,5 mm; alivio sobre PS1)' : '40,2 cm³ (faldones de los 4 botones 0,9 → 1,5 mm; alivio sobre PS1)'],
      ...(IS_V16 ? [['Botones v1.6', 'Alrededor de cada hueco: rebaje 22,4 mm r4,2 × 0,6 mm para la pestaña del capuchón + ranura 0,6 × 0,3 mm para su labio (pared bajo la ranura ≥ 1,35 mm)']] : []),
      ['Ventana LCD', '79,0 × 53,0 mm (elevada Z = 21,4..25,8 mm)'],
      ['USB-C v1.5.7', 'Rebaje 18 × 6,8 mm para la tapa · boca a ras (Y = -43,95) · junta del conector comprimida 0,1 mm en hueco 9,84 × 4,06 · taladro ciego Ø2 para la espiga'],
      ['Sellado', 'Lengüeta compresión tórica estándar 135×1,5 mm'],
    ],
  },
  usb_flap: {
    name: 'Tapa abatible USB-C (estilo MyChron 6)',
    sub: 'TPU 95A (prototipo) · silicona 60 Shore A (serie)',
    swatch: '#111418',
    tag: 'TPU · Silicona',
    tagClass: 'tag-3d',
    explodeZ: 42,
    desc: 'Tapa de goma que se aloja enrasada en el rebaje de 1 mm alrededor del USB-C. Un tubo hueco entra en la boca del conector (rodea la lengüeta de contactos) y una espiga Ø2,2 mm se ancla a presión en un taladro ciego Ø2,0 mm de la carcasa, así la tapa se abre pero no se pierde. El conector USB-C ya es estanco (IPX8): la tapa protege los contactos del barro y del agua del lavado.',
    specs: [
      ['Archivo STL/STEP', '04_USB_Flap_TPU.stl / .step'],
      ['Medidas', '17,6 × 6,4 × 1,0 mm + tubo 8,2 × 2,4 × 2,0 mm + espiga Ø2,2 × 1,2 mm'],
      ['Material', 'TPU 95A impreso (prototipos) · silicona/elastómero colado 60 Shore A (serie)'],
      ['Conector', 'SHOU HAN TYPE-C 16PFS 2J-H7.45 IPX8 (LCSC C3020050), junta de silicona contra la pared'],
      ['Carga', 'Cualquier cargador USB 5 V ≥ 1 A (móvil, tablet, portátil) · ~580 mA · ~6 h carga completa'],
    ],
  },
  button_boots: {
    name: '4× Capuchones de silicona (botones estancos)',
    sub: 'Silicona 40–50 Shore A · 22 × 22 mm · v1.6',
    swatch: '#3b3f46',
    tag: 'Silicona',
    tagClass: 'tag-3d',
    explodeZ: 58,
    desc: 'Capuchón de silicona sobre cada pulsador. La pestaña va en un rebaje de la carcasa frontal y la lámina de policarbonato la pisa; un labio de 0,4 mm bajo la pestaña entra en una ranura y queda comprimido 0,1 mm. La junta es fija: al pulsar solo se deforma el cono de 0,45 mm, sin nada que roce. El pulsador PA12 sigue igual por debajo.',
    specs: [
      ['Archivo STL/STEP', '05_Button_Boot_Silicone.stl / .step (×4)'],
      ['Medidas', 'Pestaña 22,0 × 22,0 × 0,6 mm r4,0 · tecla 14,4 × 14,4 × 1,0 mm · cono 0,45 mm · 0,39 cm³'],
      ['Sellado', 'Labio 0,4 × 0,4 mm en ranura de 0,3 mm (compresión 0,1 mm, 25 %) bajo la lámina'],
      ['Tecla', 'Sobresale 0,8 mm de la lámina (se encuentra con guantes) · 0,1 mm de holgura sobre el pulsador'],
      ['Material', 'Silicona 40–50 Shore A: colada en molde impreso (prototipo) · LSR inyectada (serie)'],
      ['Coste estimado', '~€2,00/ud prototipo · ~€0,30 a 100 uds · ~€0,10 a 1000 uds'],
    ],
  },
  insert_m8: {
    name: 'Inserto roscado latón M8 (anclaje volante)',
    sub: 'ruthex RX-M8x12.7 · Ø10,1 × 12,7 mm · heat-set',
    swatch: '#c9a227',
    tag: 'Compra externa',
    tagClass: 'tag-ext',
    explodeZ: -86,
    desc: 'Inserto de latón M8 que se mete en caliente (soldador con punta M8, ~250 °C) en el taladro liso Ø9,6 × 13,5 mm de la tapa trasera, desde fuera. Sustituye a la rosca impresa en el nylon: no se desgasta al montar y desmontar del volante y no cede con la vibración. El taladro es ciego (1,8 mm de fondo), así que la tapa sigue siendo estanca.',
    specs: [
      ['Referencia', 'ruthex RX-M8x12.7 (GE-M8x127-001), latón · bolsa de 20 ≈ €10 (≈ €0,50/ud)'],
      ['Medidas', 'Ø exterior 10,1 mm · largo 12,7 mm · rosca interior M8×1,25'],
      ['Alojamiento', 'Taladro Ø9,6 × 13,5 mm + chaflán 0,5 mm en el jefe Ø22 (pared ≈ 6 mm > 4,5 mín.)'],
      ['Montaje', 'A ras o 0,2 mm por debajo de la cara exterior · tornillo M8 × 16–20 inox + Grower'],
      ['Serie (colada)', 'Inserto de latón colado en la pieza o puesto en caliente/ultrasonidos tras colar'],
    ],
  },
  buttons: {
    name: '4× Botones Cautivos (Guantes)',
    sub: 'SW1 ▲ · SW2 ▼ · SW3 OK · SW4 ON',
    swatch: '#ff5252',
    tag: 'JLC3DP · PA12',
    tagClass: 'tag-3d',
    explodeZ: 52,
    desc: 'Juego de 4 pulsadores cautivos de 14,8 × 14,8 mm con bisel ergonómico para operar con guantes de karting. Posicionados en Y = +16 / -21 mm para abrir bahías laterales de conectores fuera de la LCD y reducir la altura total de la caja a 29,5 mm.',
    specs: [
      ['Archivo STL/STEP', '03_Button_Plunger_Single_PA12.stl (×4)'],
      ['Posiciones v1.0', 'SW1/SW3 (±54,5, +16) · SW2/SW4 (±54,5, -21)'],
      ['Masa / Precio real', '4 × 1,01 cm³ · €3,50 (4 uds, MJF PA12-HP Gris Natural) · pestaña 16,4 mm (libra PS1 al pulsar ON)'],
      ['Pulsador PCB', '4× XKB TS-1187A-B-A-B (LCSC C318884)'],
      ['Recorrido libre', '0,20 mm nominal sobre actuador 1,5 mm'],
    ],
  },
  lcd: {
    name: 'Pantalla LCD 3,4" FSTN Amarillo-Verde',
    sub: 'ERC240160FYG-2 · 240×160 · FPC 25p + BL 2p',
    swatch: '#b8d838',
    tag: 'EXTERNO · BuyDisplay',
    tagClass: 'tag-ext',
    explodeZ: 20,
    desc: 'Pantalla monocromo FSTN positiva amarillo-verde (dígitos negros sobre fondo amarillo-verde, estilo pista) legible a pleno sol sin retroiluminación (<2 mA). En v1.3 va montada girada 180° con el FPC doblado en "U" a J6 (contacto superior) y cable backlight 2p a J7.',
    specs: [
      ['Modelo elegido', 'EastRising ERC240160FYG-2 (FSTN Positiva Amarillo-Verde)'],
      ['Alternativas drop-in', 'ERC240160FS-2 (blanco) · ERC240160FAM-2 (ámbar)'],
      ['Dimensiones', '85,0 × 62,8 × 4,4 mm (Z = 21,4..25,8 mm)'],
      ['Interfaz', 'SPI 4 hilos (ST7586S) · FPC 25p → J6 · BL 2p → J7'],
      ['Proveedor', 'BuyDisplay.com (EastRising)'],
    ],
  },
  pcb: {
    name: 'PCB 4L 1 Cara HASL (178 SMD Top)',
    sub: '134 × 82 × 1,6 mm · Top Only · 2 muescas de paso de cables · €238,20',
    swatch: '#1f8a4c',
    tag: 'JLCPCB · v1.5.5 1-CARA',
    tagClass: 'tag-jlcpcb',
    explodeZ: 0,
    desc: 'Placa comercial v1.5.5 de 4 capas LeadFree HASL (stackup JLC04161H-3313) con el 100 % de los 178 componentes SMD en la cara superior F.Cu (0 piezas en B.Cu, 62 líneas BOM, rotaciones verificadas en la vista previa JLCPCB). Mantiene GPS 25 Hz, IMU BMI270, aislamiento galvánico EGT 1500 V (≥2,5 mm) y 0 errores DRC.',
    specs: [
      ['Presupuesto real', '€34,96 (5 PCB HASL) + €203,24 (2 PCBA 1 cara, 62 líneas / 178 piezas)'],
      ['MCU + Flash', 'ESP32-S3-WROOM-1-N16R8 (16 MB Flash interna)'],
      ['GNSS 25 Hz', 'u-blox MAX-M10S-00B (C4153167) + L_BT (C12100)'],
      ['IMU 6 ejes', 'Bosch BMI270 (C2836813) · 3,3 V digital'],
      ['Energía Basic', 'TP4056 + Power-Path (SS34/AO3401A) + SY8089AAC'],
      ['Aislamiento EGT', 'PS1 B0303XT + U6 CA-IS3741HB + MAX31856'],
      ['Conectores Top', (IS_V15P ? 'USB-C IPX8 C3020050' : 'USB-C C165948') + ' · FPC 25p · 4× JST (fuera LCD)'],
    ],
  },
  oring: {
    name: 'Junta Tórica Estándar 135×1,5 mm',
    sub: 'Silicona VMQ / NBR · Sin cortar ni pegar',
    swatch: '#e53935',
    tag: 'EXTERNO · IP67',
    tagClass: 'tag-ext',
    explodeZ: -16,
    desc: 'Junta tórica circular estándar métrica 135 × 1,5 mm (~€0,50/ud) que encaja pretensada en el canal perimetral de 442,4 mm (1,6 × 1,3 mm, labios DFM 1,00 mm) sin necesidad de cortar ni pegar.',
    specs: [
      ['Medida estándar', 'Junta tórica redonda 135 × 1,5 mm (VMQ/NBR)'],
      ['Alternativa', 'Cordón silicona Ø1,5 mm (442 mm + Loctite 401)'],
      ['Alojamiento', 'Canal 1,6 × 1,3 mm (labios 1,00 mm) en Z = 16,0 mm'],
      ['Compresión', '30 % nominal (estanqueidad IP67 estática)'],
    ],
  },
  battery: {
    name: 'Batería LiPo 1S 3000 mAh (2 hilos)',
    sub: 'LP103665 · JST-PH 2,0 mm 2p estándar',
    swatch: '#c0cad6',
    tag: 'EXTERNO · LiPo 2 hilos',
    tagClass: 'tag-ext',
    explodeZ: -30,
    desc: 'Pack LiPo prismático estándar de 3,7 V y 3000 mAh con conector JST-PH 2,0 mm de 2 pines (Pin 1: +, Pin 2: −). Protección DW01A + FS8205 integrada en placa y carga USB-C TP4056 + Power-Path. Autonomía de 13–15 h reales de día.',
    specs: [
      ['Modelo real', 'LP103665 3,7 V 3000 mAh JST-PH 2,0 mm 2p'],
      ['Medidas pack', '65–67 × 36 × 10 mm (cuna 70,0 × 38,5 mm)'],
      ['Pinout J5', 'Pin 1: VBAT(+) · Pin 2: NTC · Pin 3: GND(-)'],
      ['Autonomía real', '13–15 h día (sin backlight) / 9–10 h noche'],
      ['Cargador PCB', 'TP4056 (800 mA) + Power-Path SS34/AO3401A'],
    ],
  },
  gps_patch: {
    name: 'Antena GPS/GNSS Activa 25×25 mm',
    sub: 'Taoglas AP.25F.07.0078A · U.FL 78 mm',
    swatch: '#d9c598',
    tag: 'EXTERNO · DigiKey / Mouser',
    tagClass: 'tag-ext',
    explodeZ: -30,
    desc: 'Antena cerámica patch activa de 2 etapas LNA + filtro SAW, sintonizada en 1575,42 MHz (GPS L1 + Galileo E1; recomendado 18–20 Hz). Alojada en su cuna dedicada de 25,8 × 25,8 mm en la tapa trasera plástica.',
    specs: [
      ['Modelo real', 'Taoglas AP.25F.07.0078A (o alt. Abracon ~€9)'],
      ['Dimensiones', '25,0 × 25,0 × 8,0 mm (cuna 25,8 × 25,8 mm)'],
      ['Alimentación RF', '3,3 V por coaxial vía L_BT (C12100) + R51'],
    ],
  },
  binders: {
    name: IS_V16 ? '2× Conectores IP67 Binder 712 3p (pinout MyChron 5)' : '2× Conectores IP67 Binder 712 4p + latiguillos',
    sub: 'Agua (izq.) · EGT escape (der.)',
    swatch: '#9ca3af',
    tag: 'EXTERNO · Mouser / DigiKey',
    tagClass: 'tag-ext',
    explodeZ: -48,
    desc: 'Dos bases hembra subminiatura Binder serie 712 (M9×0,5, IP67) en la tapa trasera: tuerca hexagonal de panel por fuera, brida con junta tórica y copas de soldadura por dentro. El de agua se muestra con su latiguillo enchufado; el de escape destapado, con ' + (IS_V16 ? '3' : '4') + ' contactos dorados y la chaveta de codificación.' + (IS_V16 ? ' Desde v1.6.1 los dos puertos copian el conector TEMP del AiM MyChron 5 (3 polos: pin 1 termopar, pin 2 masa, pin 3 termorresistencia), así que las sondas AiM se conectan con sus latiguillos de siempre.' : '') + ' Cableado interno a los JST GH J2B/J2A de la PCB. Incluye el electrodo de cobre del RPM sin contacto, pegado por dentro de la tapa detrás del ojal.',
    specs: [
      ...(IS_V16 ? [
        ['Agua (izq.)', 'Binder 09-0408-00-03 (3p) · pin 3 → J2B.1 (TR1_IN) · pin 2 → GND · pin 1 NC'],
        ['EGT escape (der.)', 'Binder 09-0408-00-03 (3p) · pin 1 → J2A.1 (TC+) · pin 2 → J2A.2 (TC−) · pin 3 NC'],
        ['Sondas AiM', 'Termopar K con Binder 712 3p directo al EGT · termorresistencia X05TRM10A4512BPS con latiguillo V02PCB15BTR al H2O'],
        ['Alfano / genéricas', 'Conector propio: cortar y soldar un macho Binder 99-0405-00-03 (3p)'],
      ] : [
        ['Agua (izq.)', 'Binder 09-0412-00-04 → J2B (PT100 AiM / NTC 10k Alfano)'],
        ['EGT escape (der.)', 'Binder 09-0412-00-04 → J2A (termopar K aislado)'],
        ['Latiguillo exterior', 'Binder 79-1409-12-04 · macho 4p · 2 m PUR'],
      ]),
      ['RPM (sin conector)', 'Cable AiM MC-004 / Alfano A1600 por el ojal exterior → electrodo de cobre 20 × 10 mm por dentro → J3_INT.1'],
    ],
  },
  rear_cover: {
    name: IS_V15P ? 'Tapa Trasera Slim PA12 + inserto M8' : 'Tapa Trasera Slim PA12 + Rosca M8',
    sub: IS_V15P ? '143,2 × 91,2 × 16,0 mm · 59,3 cm³ · €13,54' : '143,2 × 91,2 × 16,0 mm · 59,5 cm³ · €13,54',
    swatch: '#2c3340',
    tag: 'JLC3DP · PA12',
    tagClass: 'tag-3d',
    explodeZ: -64,
    desc: 'Tapa trasera Slim v1.0 100 % Nylon PA12 (-26 % masa frente a v0.0 gracias a B.Cu plana, con paredes DFM ≥1,0 mm y fondo 2,4 mm). Conserva el jefe monolítico Ø22 mm con 6 nervios radiales y ' + (IS_V15P ? 'taladro ciego Ø9,6 mm para el inserto de latón M8 (v1.5.8).' : 'rosca helicoidal ciega ISO M8×1,25.'),
    specs: [
      ['Archivo STL/STEP', '02_Rear_Cover_MJF_PA12.stl'],
      ['Volumen / Precio real', '59,5 cm³ (−4,7 cm³: pared perimetral 3,6 → 2,4 mm bajo la tórica) · €13,54 en SLS 3201PA-F (1 ud, JLC3DP 2026-12-05) · antes MJF PA12-HP €22,34'],
      ['Anclaje volante', IS_V15P ? 'Inserto latón M8 ruthex RX-M8x12.7 en taladro ciego Ø9,6 × 13,5 mm (fondo 1,8 mm, estanco)' : 'Rosca helicoidal ciega ISO M8×1,25 × 11,5 mm'],
      ['Refuerzo estructural', IS_V15P ? 'Base 4,4 mm + jefe Ø22 mm (sube a z = 15,3, 0,7 mm bajo B.Cu) + 6 nervios radiales' : 'Base 4,4 mm + jefe Ø22 mm + 6 nervios radiales'],
      ['Cunas integradas', 'LiPo 70,0×38,5 mm + GPS 25,8×25,8 mm'],
      ['Cierre', '4× tornillos plástico Ø2,9×10 mm en H1,H2,H3,H6'],
    ],
  },
};

if (ACTIVE_VER === 'v12') {
  Object.assign(PART_CATALOG.pcb, {
    name: 'PCB 4L 1 Cara HASL v1.2 (141 SMD Top)',
    tag: 'JLCPCB · v1.2 AUDITADA',
    desc: 'Revisión v1.2: incluye las 5 correcciones de v1.1 y, tras auditar pin a pin contra datasheets, corrige el conexionado completo del FPC de la LCD ERC240160FS-2 (3,4", ST7586S, SPI 4 hilos) que estaba mal en todas las versiones anteriores, añade el conector J7 del backlight, el filtro de RPM para pinzas inductivas, R29 al 0,1 %, el clamp D8 de la isla del termopar, el hard-reset con margen y el feed de antena activa según u-blox. DRC KiCad 8.0.9 con paridad: 0 errores, 0 sin conectar.',
  });
  PART_CATALOG.pcb.specs = [
    ['Revisión', 'v1.2 (tag v1.2.0) · BOM 53 líneas · 141 SMD'],
    ['LCD (crítico)', 'J6 re-pineado al FPC real ERC240160-2 + C36/C37/C38/C40/C41'],
    ['Backlight', 'J7 JST PH 2P (C295747) · cable propio de la LCD'],
    ['RPM', 'C26 1 nF → 100 pF C0G (C14858) · τ ≈ 3,6 µs'],
    ['PT100', 'R29 1 kΩ 0,1 % 25 ppm (C190613)'],
    ['Isla EGT', 'D8 BZT52C3V6 (C2113) clamp ISO_3V3'],
    ['Antena GPS', 'R55 10 Ω + C42 10 nF (ref. u-blox)'],
    ['Hard-Reset', 'R53 1 M → 2,2 M (C22938) · ~2,3–7 s'],
    ...PART_CATALOG.pcb.specs.filter(([k]) => k !== 'Presupuesto real'),
  ];
} else if (ACTIVE_VER === 'v11') {
  Object.assign(PART_CATALOG.pcb, {
    name: 'PCB 4L 1 Cara HASL v1.1 (135 SMD Top)',
    tag: 'JLCPCB · v1.1 CORREGIDA',
    desc: 'Revisión v1.1 de la placa v1.0: corrige 5 fallos eléctricos críticos (masas sin conectar en MAX31856/BMI270/MAX-M10S/U.FL/CA-IS3741, contención en SPI3_MISO, Hard-Reset que no disparaba, corte de carga del TP4056 a ~30 °C y SK6812 alimentados a 3,3 V). DRC KiCad 8.0.9 con paridad esquemático↔PCB: 0 errores, 0 sin conectar.',
  });
  PART_CATALOG.pcb.specs = [
    ['Revisión', 'v1.1 (tag v1.1.0) · BOM 49 líneas (+1 Basic)'],
    ['Masas', 'U5 DGND · U3 GND · U2 GND×2 · J1 GND · U6 GNDA/GNDB'],
    ['MISO termopar', 'Nueva red TC_MISO → GPIO13 (SPI3_MISO solo IMU)'],
    ['Hard-Reset', 'Q6 2N7002 → AO3400A (C20917) · 2,5–11 s'],
    ['Carga TP4056', 'R3 10 k → 5,6 k (C23189) · ventana ≈ 5–45 °C'],
    ['Shift-LEDs', 'Q3/R50 → VSYS (SK6812 VDD ≥ 3,5 V)'],
    ...PART_CATALOG.pcb.specs.filter(([k]) => k !== 'Presupuesto real'),
  ];
}

// Detailed descriptions for clicking directly on major PCB ICs
const IC_DETAILS = {
  U1:  ['ESP32-S3-WROOM-1-N16R8', 'C2913202', ACTIVE_VER === 'v0' ? 'MCU Dual-Core 240 MHz + BLE 5.0 + Wi-Fi + 16 MB Flash + 8 MB PSRAM.' : 'MCU Dual-Core 240 MHz + BLE 5.0 + Wi-Fi + 16 MB Flash interna (~12 MB telemetría = 5–8 h a 25 Hz) + 8 MB PSRAM.'],
  U2:  ['u-blox MAX-M10S-00B', 'C4153167', 'Receptor GNSS multiconstelación con LNA y filtro SAW internos: 18–20 Hz con GPS+Galileo (25 Hz con una sola constelación).'],
  U3:  ['Bosch BMI270', 'C2836813', 'IMU 6 ejes (acelerómetro ±16 g + giroscopio ±2000 °/s) para fuerzas G laterales/longitudinales y mapa de circuito.'],
  U5:  ['MAX31856MUD+', 'C116632', 'Conversor de termopar tipo K (EGT escape hasta 1000 °C) con compensación de unión fría, en isla aislada 1500 V.'],
  U6:  ['CA-IS3741HB', 'C3647120', 'Aislador digital SPI de 4 canales (3,75 kVrms) cruzando la barrera galvánica de ≥2,5 mm.' + (IS_V1X ? ' v1.1+: salida VO4 en red dedicada TC_MISO → GPIO13 y GNDA/GNDB conectadas.' : '')],
  U7:  ['TI ADS1115IDGSR', 'C37593', 'ADC de 16 bits I2C para lectura de precisión de sonda de temperatura de agua (NTC / PT100).'],
  U8:  ACTIVE_VER === 'v0' ? ['TI BQ24075RGTR', 'C15464', 'Cargador LiPo 1S 1,5 A con Power-Path integrado y NTC (v0.0).'] : ['TP4056-42-ESOP8', 'C16581', 'Cargador LiPo 1S 800 mA Promotional Extended ($0 fee) con monitorización NTC y Power-Path hardware (SS34 + AO3401A).'],
  U9:  ['MAX17048G+T10', 'C2682616', 'Fuel-Gauge I2C ModelGauge (solo en v0.0; sustituido por divisor ADC Basic en v1.0).'],
  U10: ACTIVE_VER === 'v0' ? ['TI TPS63020DSJR', 'C15483', 'Convertidor Buck-Boost 3,3 V / 3 A (solo en v0.0).'] : ['Silergy SY8089AAC', 'C78988', 'Convertidor Buck 3,3 V / 2 A JLCPCB Basic (eficiencia ~94 %, $0 fee).'],
  U12: ['Winbond W25Q256JVEIQ', 'C179173', 'Flash NOR QSPI 32 MB externa (solo en v0.0; en v1.0 se usa la Flash interna 16 MB del ESP32-S3).'],
  PS1: ['Mornsun B0303XT-1WR3', 'C22388256', 'Convertidor DC-DC aislado 3,3 V → 3,3 V (1500 VDC) para alimentar la isla galvánica del sensor EGT.'],
  J4:  [IS_V15P ? 'SHOU HAN TYPE-C 16PFS 2J-H7.45 IPX8' : 'HRO TYPE-C-31-M-12', IS_V15P ? 'C3020050' : 'C165948', IS_V15P ? 'USB-C 16 pines estanco IPX8 con junta frontal de silicona; boca a ras de la carcasa (carga 5 V + USB-Serial/JTAG).' : 'Conector USB-C 16 pines reversible (carga 5 V + programación/debug nativo USB-Serial/JTAG).'],
  J6:  ['Jushuo AFD01-S25FCC-00', 'C18198547', 'Conector FPC ZIF 25 pines paso 0,5 mm para la LCD con 36 mm libres delante de la boca.'],
  J5:  ['JST S2B-PH-SM4-TB', 'C295747', 'Conector de batería LiPo 2 pines paso 2,0 mm estándar (Pin 1 abajo: VBAT+, Pin 2 arriba: BAT_N−).'],
  TP_DBG: ['Header Debug 6P (DNP)', 'DNP', '6 taladros 2,54 mm despejados sobre LED2 (3V3, TX0, RX0, GND, EN, GPIO0/BOOT) como consola serie de respaldo.'],
};

// ============================================================================
// 2. SCENE, RENDERER, LIGHTS & CONTROLS
// ============================================================================
const wrap = document.getElementById('canvas-wrap');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 1400);
camera.position.set(145, 115, 165);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 45;
controls.maxDistance = 480;
controls.target.set(0, 0, 0);

// Studio 3-point + subtle hemisphere lighting for dark PA12 & metallic ENIG pop
const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.05);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.05);
keyLight.position.set(120, 180, 140);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 20;
keyLight.shadow.camera.far = 500;
const d = 140;
keyLight.shadow.camera.left = -d; keyLight.shadow.camera.right = d;
keyLight.shadow.camera.top = d; keyLight.shadow.camera.bottom = -d;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x88ccff, 0.95);
fillLight.position.set(-140, 70, -100);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0x00d285, 0.55);
rimLight.position.set(0, -140, -110);
scene.add(rimLight);

// Mapa de entorno (estudio) solo para los metales de conectores: sin él, metalness ~0,9 se ve negro
const pmremGen = new THREE.PMREMGenerator(renderer);
const studioEnv = pmremGen.fromScene(new RoomEnvironment(), 0.04).texture;

// Subtle engineering grid far below
const grid = new THREE.GridHelper(340, 34, 0x263248, 0x151c29);
grid.position.y = -95;
scene.add(grid);

// Root container rotated so CAD Z (0..36mm) maps vertically UP (+Y in Three.js)
// CAD (X, Y, Z) -> Three.js (X, Z - 18, -Y)
const assemblyRoot = new THREE.Group();
assemblyRoot.rotation.x = -Math.PI / 2;
assemblyRoot.position.set(0, VER_CFG.zRoot, 0);
scene.add(assemblyRoot);

// ============================================================================
// 3. PROCEDURAL SUB-ASSEMBLIES & REAL CAD LOADING
// ============================================================================
const groups = {};        // partId -> THREE.Group (animated along CAD Z)
const pickables = [];     // clickable meshes with userData.partId / userData.icRef
const shellMaterials = []; // front & rear PA12 mats for X-Ray toggle
const ledMeshes = [];     // 7x SK6812 emissive LED meshes
const guideLines = [];    // vertical alignment guides shown during explosion

function registerGroup(partId) {
  const g = new THREE.Group();
  g.userData.partId = partId;
  g.userData.baseZ = 0;
  g.userData.explodeZ = PART_CATALOG[partId].explodeZ;
  assemblyRoot.add(g);
  groups[partId] = g;
  return g;
}

function tagPickable(obj, partId, icRef = null) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.partId = partId;
      if (icRef) child.userData.icRef = icRef;
      pickables.push(child);
    }
  });
}

// Helper: rounded rectangle THREE.Shape
function makeRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

// Contorno PCB v1.5.6: rectángulo 134 × 82 r4 con 2 muescas de paso de cables
// (der. y -6,15..-8,35 hasta x 64 → cables Binder a J2A/J2B · izq. y -2,5..-5,5 hasta x -64 → electrodo RPM + batería)
function makePcbShapeNotched() {
  const s = new THREE.Shape(), r = 4.0, f = 0.5;
  s.moveTo(-63, -41);
  s.lineTo(63, -41); s.quadraticCurveTo(67, -41, 67, -37);
  s.lineTo(67, -8.35); s.lineTo(64 + f, -8.35); s.quadraticCurveTo(64, -8.35, 64, -8.35 + f);
  s.lineTo(64, -6.15 - f); s.quadraticCurveTo(64, -6.15, 64 + f, -6.15); s.lineTo(67, -6.15);
  s.lineTo(67, 37); s.quadraticCurveTo(67, 41, 63, 41);
  s.lineTo(-63, 41); s.quadraticCurveTo(-67, 41, -67, 37);
  s.lineTo(-67, -2.5); s.lineTo(-64 - f, -2.5); s.quadraticCurveTo(-64, -2.5, -64, -2.5 - f);
  s.lineTo(-64, -5.5 + f); s.quadraticCurveTo(-64, -5.5, -64 - f, -5.5); s.lineTo(-67, -5.5);
  s.lineTo(-67, -37); s.quadraticCurveTo(-67, -41, -63, -41);
  return s;
}
const pcbOutline = () => (IS_V15P ? makePcbShapeNotched() : makeRoundedRectShape(134.0, 82.0, 4.0));

// Helper: live kart telemetry LCD canvas texture
function createLcdCanvasTexture() {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 320;
  const ctx = c.getContext('2d');

  // Authentic ERC240160FYG-2 FSTN Positive Yellow-Green background (high contrast in direct sun)
  const grad = ctx.createLinearGradient(0, 0, 480, 320);
  grad.addColorStop(0, '#c8e43e');
  grad.addColorStop(1, '#a9c928');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 320);

  // Subtle pixel grid
  ctx.strokeStyle = 'rgba(20,34,8,0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 480; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke(); }

  ctx.fillStyle = '#132008';
  // Top status bar
  ctx.fillRect(0, 0, 480, 34);
  ctx.fillStyle = '#c8e43e';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('GPS 20Hz · 14 SAT', 12, 23);
  ctx.fillText('LAP 08', 225, 23);
  ctx.fillText('BAT 94%', 392, 23);

  // RPM Bar
  ctx.fillStyle = '#132008';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('RPM', 14, 58);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i < 20 ? '#132008' : 'rgba(19,32,8,0.18)';
    const bh = 12 + i * 0.7;
    ctx.fillRect(54 + i * 17, 66 - bh, 12, bh);
  }
  ctx.fillStyle = '#132008';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('14,250', 368, 96);

  // Main Lap Time (left) + predictive DELTA immediately to its right (same line, key info at a glance)
  ctx.font = 'bold 70px monospace';
  ctx.fillText('0:48.32', 14, 176);
  const lapW = ctx.measureText('0:48.32').width;
  const dx = Math.ceil(14 + lapW + 10), dw = 470 - dx;
  ctx.fillRect(dx, 116, dw, 66);
  ctx.fillStyle = '#c8e43e';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('DELTA', dx + 8, 132);
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('-0.24', dx + dw - 8, 172);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#132008';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('BEST 0:48.56', 16, 224);
  ctx.fillText('LAST 0:48.71', 262, 224);

  // Bottom Telemetry Row (EGT / H2O / SPD)
  ctx.strokeStyle = '#132008';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(10, 248); ctx.lineTo(470, 248); ctx.stroke();

  ctx.font = 'bold 13px monospace';
  ctx.fillText('EXHAUST EGT', 18, 268);
  ctx.fillText('WATER TEMP', 202, 268);
  ctx.fillText('SPEED', 345, 268);

  ctx.font = 'bold 34px monospace';
  ctx.fillText('612°C', 18, 305);
  ctx.fillText('54°C', 202, 305);
  ctx.fillText('118', 345, 305);
  ctx.font = 'bold 16px monospace';
  ctx.fillText('km/h', 415, 305);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Build Front Polycarbonate Lens (Lexan 134.5 x 82.5 x 1.0 mm) + 7x PMMA LED Light Pipes
function buildFrontLens() {
  const g = registerGroup('front_lens');
  const zTop = ACTIVE_VER === 'v0' ? 35.85 : 29.35; // sits flush in the 1.0 mm front bezel recess (28.5..29.5 mm)
  const w = 134.5, h = 82.5;

  // High-res graphic overlay texture with transparent LCD & 7 LED windows + silkscreened black frame
  const c = document.createElement('canvas');
  c.width = 1345; c.height = 825;
  const ctx = c.getContext('2d');
  const px = (x) => (x + w / 2) * 10;
  const py = (y) => (h / 2 - y) * 10;

  // Matte black silkscreened back-printed polycarbonate border
  ctx.fillStyle = 'rgba(18, 22, 28, 0.94)';
  ctx.fillRect(0, 0, c.width, c.height);

  // Marco lima (#BEF20A, lima del logo) de 0,5 mm alrededor de la ventana LCD
  ctx.strokeStyle = '#BEF20A';
  ctx.lineWidth = 5;
  ctx.strokeRect(px(-40.5), py(21.5), 810, 550);

  // Clear transparent LCD viewing window (79 x 53 mm centered at 0, -6)
  ctx.clearRect(px(-39.5), py(20.5), 790, 530);
  ctx.fillStyle = 'rgba(220, 245, 255, 0.08)';
  ctx.fillRect(px(-39.5), py(20.5), 790, 530);

  // Trazado de rectángulo redondeado en px de lienzo (centro cx,cy en mm; lado a en mm; radio r en mm)
  const rrect = (cx, cy, a, r) => {
    const x0 = px(cx - a / 2), y0 = py(cy + a / 2), s = a * 10, rr = r * 10;
    ctx.beginPath();
    ctx.moveTo(x0 + rr, y0);
    ctx.arcTo(x0 + s, y0, x0 + s, y0 + s, rr);
    ctx.arcTo(x0 + s, y0 + s, x0, y0 + s, rr);
    ctx.arcTo(x0, y0 + s, x0, y0, rr);
    ctx.arcTo(x0, y0, x0 + s, y0, rr);
    ctx.closePath();
  };
  // Reborde lima (#BEF20A, lima del logo) de 0,6 mm alrededor de cada botón, copiando el perfil del pulsador
  // (pulsador 14,8 mm r2,5 · hueco carcasa 15,4 mm r2,8 · hueco lámina 15,8 mm r3,0 · exterior 17,0 mm r3,6)
  if (ACTIVE_VER !== 'v0') {
    ctx.fillStyle = '#BEF20A';
    for (const [bx, by] of VER_CFG.btnCoords) { if (IS_V16) rrect(bx, by, 19.8, 4.2); else rrect(bx, by, 17.0, 3.6); ctx.fill(); }
  }

  // Clear transparent 7 LED circles
  const ledX = ACTIVE_VER === 'v0'
    ? [[-51, 30.4, 2.6], [-28, 30.4, 2.2], [-14, 30.4, 2.2], [0, 30.4, 2.2], [14, 30.4, 2.2], [28, 30.4, 2.2], [51, 30.4, 2.6]]
    : [[-51, 30.4, 2.6], [-28, 30.4, 2.2], [-14, 30.4, 2.2], [0, 30.4, 2.2], [14, 30.4, 2.2], [28, 30.4, 2.2], [57.5, 30.4, 2.6]];
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (const [lx, ly, lr] of ledX) {
    ctx.beginPath();
    ctx.arc(px(lx), py(ly), lr * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cutouts for 4 buttons
  for (const [bx, by] of VER_CFG.btnCoords) {
    if (ACTIVE_VER === 'v0') ctx.fillRect(px(bx - 7.9), py(by + 7.9), 158, 158);
    else { if (IS_V16) rrect(bx, by, 18.6, 3.6); else rrect(bx, by, 15.8, 3.0); ctx.fill(); } // hueco con el perfil del botón (v1.6: deja salir el capuchón)
  }
  ctx.restore();

  // Crisp white button & alarm silkscreen labels
  ctx.fillStyle = 'rgba(235, 242, 248, 0.88)';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  // Textos propios LASARTE (izq. arriba, izq. abajo, der. arriba, der. abajo): ▲ / ▼ como triángulos sólidos 1,9 × 1,6 mm, OK / ON en texto
  const btnLabels = ACTIVE_VER === 'v0' ? ['MENU/«', '»/OFF', 'MEM/OK', 'ON/VIEW'] : ['▲', '▼', 'OK', 'ON'];
  VER_CFG.btnCoords.forEach(([bx, by], i) => {
    const lab = btnLabels[i];
    if (lab === '▲' || lab === '▼') {
      const cx = px(bx), cy = py(by - (IS_V16 ? 11.25 : 9.85)), hw = 9.5, hh = 8; // centro a la altura de las mayúsculas de OK/ON
      ctx.beginPath();
      if (lab === '▲') { ctx.moveTo(cx, cy - hh); ctx.lineTo(cx + hw, cy + hh); ctx.lineTo(cx - hw, cy + hh); }
      else { ctx.moveTo(cx - hw, cy - hh); ctx.lineTo(cx + hw, cy - hh); ctx.lineTo(cx, cy + hh); }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillText(lab, px(bx), py(by - (IS_V16 ? 12.0 : 10.6)));
    }
  });
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#BEF20A'; // números de alarma en el lima del logo
  ctx.fillText('1', px(ledX[0][0]), py(ledX[0][1] - 4.4)); // LED de alarma 1
  ctx.fillText('2', px(ledX[6][0]), py(ledX[6][1] - 4.4)); // LED de alarma 2
  ctx.fillStyle = 'rgba(220, 228, 238, 0.72)';
  ctx.font = 'bold 17px monospace';
  if (ACTIVE_VER === 'v0') ctx.fillText('KART DATA LOGGER · IP67', px(0), py(-36.2));


  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  // Logo LASARTE (definitivo, propuesta D · Píxel, lima #BEF20A) centrado bajo la ventana LCD: alto 4,6 mm (27,4 mm de ancho), centro y = -37,5 mm
  if (ACTIVE_VER !== 'v0') {
    const logo = new Image();
    logo.onload = () => {
      const hL = 46, wL = hL * logo.width / logo.height;
      ctx.drawImage(logo, px(0) - wL / 2, py(-37.5) - hL / 2, wL, hL);
      tex.needsUpdate = true;
    };
    logo.src = './assets/lasarte_logo.png?v=31';

    // Patrón sutil 3x3 recto (0°) en lima (#BEF20A), cuadros de 2,8 mm (8,4 x 8,4 mm),
    // centrado entre el borde izquierdo (-67,25) y el borde del LED 1 (-53,6) -> X = -60,425, subido a Y = +34,4 (~2,6 mm de margen superior e izquierdo)
    const flag = new Image();
    flag.onload = () => {
      ctx.drawImage(flag, px(-60.425 - 4.2), py(34.4 + 4.2), 84, 84);
      tex.needsUpdate = true;
    };
    flag.src = './assets/bandera_lima.png?v=31';
  }

  // Polycarbonate sheet mesh (with rounded corners)
  const sheetGeo = new THREE.PlaneGeometry(w, h);
  const sheetMat = new THREE.MeshPhysicalMaterial({
    map: tex,
    transparent: true,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sheet = new THREE.Mesh(sheetGeo, sheetMat);
  sheet.position.set(0, 0, zTop);
  g.add(sheet);

  // 7x Transparent PMMA Cylindrical Light Pipes bridging SK6812 LEDs to the front lens
  // Each pipe syncs live with its SK6812 RGB color in ledMeshes so RPM shift-lights glow flush at the lens!
  const ledNames = ['LED6', 'LED1', 'LED2', 'LED3', 'LED4', 'LED5', 'LED7'];
  const pipeH = 7.4;
  ledX.forEach(([lx, ly, lr], i) => {
    const r = lr - 0.15;
    const pipeMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0.0,
      transparent: true,
      opacity: 0.88,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
    });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(r, r, pipeH, 20), pipeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(lx, ly, zTop - pipeH / 2 + 0.05);
    pipe.userData.ledName = ledNames[i];
    ledMeshes.push(pipe);
    g.add(pipe);
  });

  tagPickable(g, 'front_lens');
}

// Build LCD 3.4" (ERC240160FYG-2) + FPC Ribbon Cable
function buildLcdAssembly() {
  const g = registerGroup('lcd');
  const lcdZ = VER_CFG.zLcd;
  const cx = 0, cy = -6.0;

  // Metallic reflector frame (85.0 x 62.8 x 4.4 mm)
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(85.0, 62.8, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 0.45, roughness: 0.35 })
  );
  frame.position.set(cx, cy, lcdZ + 2.0);
  g.add(frame);

  // Black inner bezel + active transflective glass
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(82.4, 59.0, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.55 })
  );
  bezel.position.set(cx, cy, lcdZ + 4.15);
  g.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(78.0, 52.0),
    new THREE.MeshStandardMaterial({
      map: createLcdCanvasTexture(),
      roughness: 0.25,
      metalness: 0.05,
    })
  );
  screen.position.set(cx, cy, lcdZ + 4.42);
  g.add(screen);

  // Copper/Kapton 25-pin FPC ribbon wrapping gently toward J6 (-8, -1.0 on B.Cu)
  const fpcMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.35, side: THREE.DoubleSide });
  const fpcTop = new THREE.Mesh(new THREE.BoxGeometry(13.0, 14.0, 0.25), fpcMat);
  fpcTop.position.set(-8.0, -32.0, lcdZ + 0.15);
  g.add(fpcTop);

  // Thin foam tape underneath
  const foam = new THREE.Mesh(
    new THREE.BoxGeometry(80.0, 58.0, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.9 })
  );
  foam.position.set(cx, cy, lcdZ - 0.18);
  g.add(foam);

  tagPickable(g, 'lcd');
}

// Build PCB 4-Layer (v0.0 2-Sided ENIG or v1.0 1-Sided HASL)
function buildPcbAssembly(topTex, botTex, components) {
  const g = registerGroup('pcb');
  const pcbZBot = VER_CFG.zPcbBot, pcbH = 1.6, pcbZTop = VER_CFG.zPcbTop;

  // FR4 PCB substrate with rounded 4 mm corners & 6 mounting holes
  const shape = pcbOutline();
  const holes = [[-61.5, 35.5], [61.5, 35.5], [-61.5, -35.5], [-18.0, -35.5], [18.0, -35.5], [61.5, -35.5]];
  for (const [hx, hy] of holes) {
    const p = new THREE.Path();
    p.absarc(hx, hy, 1.5, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }
  const pcbGeo = new THREE.ExtrudeGeometry(shape, { depth: pcbH, bevelEnabled: false, curveSegments: 16 });
  const pcbEdgeMat = new THREE.MeshStandardMaterial({ color: 0x204d2f, roughness: 0.65, metalness: 0.08 });
  const pcbBody = new THREE.Mesh(pcbGeo, pcbEdgeMat);
  pcbBody.position.z = pcbZBot;
  g.add(pcbBody);

  // High-res Top (F.Cu) & Bottom (B.Cu) real ENIG copper+silkscreen planes
  topTex.colorSpace = THREE.SRGBColorSpace;
  botTex.colorSpace = THREE.SRGBColorSpace;
  topTex.anisotropy = 8;
  botTex.anisotropy = 8;

  // Clip rounded corners neatly using a ShapeGeometry with exact 0..1 UVs
  function makePcbFaceGeo() {
    const faceShape = pcbOutline();
    for (const [hx, hy] of holes) {
      const p = new THREE.Path();
      p.absarc(hx, hy, 1.5, 0, Math.PI * 2, true);
      faceShape.holes.push(p);
    }
    const geo = new THREE.ShapeGeometry(faceShape, 16);
    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + 67.0) / 134.0;
      uvs[i * 2 + 1] = (pos.getY(i) + 41.0) / 82.0;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  const topFace = new THREE.Mesh(
    makePcbFaceGeo(),
    new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.38, metalness: 0.18 })
  );
  topFace.position.z = pcbZTop + 0.02;
  g.add(topFace);

  const botFace = new THREE.Mesh(
    makePcbFaceGeo(),
    new THREE.MeshStandardMaterial({ map: botTex, roughness: 0.38, metalness: 0.18 })
  );
  botFace.rotation.y = Math.PI;
  botFace.position.z = pcbZBot - 0.02;
  g.add(botFace);

  tagPickable(pcbBody, 'pcb');
  tagPickable(topFace, 'pcb');
  tagPickable(botFace, 'pcb');

  // Shared materials for realistic SMD components
  const matIcDark   = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.45, metalness: 0.15 });
  const matShield   = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
  const matCeramic  = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.05 });
  const matJst      = new THREE.MeshStandardMaterial({ color: 0xf5f0dc, roughness: 0.55, metalness: 0.02 });
  const matCap      = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.4, metalness: 0.25 });
  const matRes      = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 });
  const matSteel    = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.22, metalness: 0.9 });
  const matGold     = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.25, metalness: 0.88 });

  // Place ALL 142 real SMD footprints in 3D at exact CAD coordinates!
  for (const c of components) {
    if (c.ref === 'TP_DBG') continue; // DNP header (already visible on texture!)
    const isTop = c.side === 'top';
    const dir = isTop ? 1 : -1;
    const zSurf = isTop ? pcbZTop : pcbZBot;
    const cg = new THREE.Group();
    cg.position.set(c.x, c.y, zSurf);
    if (c.rot) cg.rotation.z = THREE.MathUtils.degToRad(isTop ? c.rot : -c.rot);

    const ref = c.ref;
    if (ref === 'U1') {
      // ESP32-S3-WROOM-1: dark PCB base (18x25.5x0.8) + silver RF shield (18x18x2.3) + gold antenna trace
      const base = new THREE.Mesh(new THREE.BoxGeometry(18.0, 25.5, 0.8), matIcDark);
      base.position.z = dir * 0.4;
      cg.add(base);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(17.4, 17.6, 2.4), matShield);
      shield.position.set(0, -3.5, dir * 1.9);
      cg.add(shield);
      const ant = new THREE.Mesh(new THREE.BoxGeometry(14.5, 4.8, 0.12), matGold);
      ant.position.set(0, 9.2, dir * 0.86);
      cg.add(ant);
    } else if (ref === 'U2') {
      // u-blox MAX-M10S white ceramic shield
      const body = new THREE.Mesh(new THREE.BoxGeometry(9.7, 10.1, 2.4), matCeramic);
      body.position.z = dir * 1.2;
      cg.add(body);
    } else if (ref === 'PS1') {
      // Mornsun B0303XT-1WR3 isolated DC-DC converter
      const body = new THREE.Mesh(new THREE.BoxGeometry(13.2, 8.5, 7.2), matIcDark);
      body.position.z = dir * 3.6;
      cg.add(body);
    } else if (ref === 'J4') {
      if (IS_V15P) {
        // SHOU HAN TYPE-C 16PFS 2J-H7.45 IPX8: steel body + black silicone ring, mouth 2.95 mm past the board edge
        const shell = new THREE.Mesh(new THREE.BoxGeometry(9.64, 7.45, 3.86), matSteel);
        shell.position.z = dir * 1.93;
        cg.add(shell);
        const ring = new THREE.Mesh(new THREE.BoxGeometry(10.04, 1.5, 4.26), matIcDark);
        ring.position.set(0, -1.975, dir * 1.93);
        cg.add(ring);
        const mouth = new THREE.Mesh(new THREE.BoxGeometry(8.34, 0.3, 2.56), matIcDark);
        mouth.position.set(0, -3.6, dir * 1.93);
        cg.add(mouth);
      } else {
      // HRO TYPE-C-31-M-12 brushed stainless USB-C shell
      const shell = new THREE.Mesh(new THREE.BoxGeometry(8.94, 7.3, 3.16), matSteel);
      shell.position.z = dir * 1.58;
      cg.add(shell);
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.4, 2.3), matIcDark);
      mouth.position.set(0, -3.65, dir * 1.58);
      cg.add(mouth);
      }
    } else if (ref === 'J6') {
      // 25-pin FPC ZIF connector (beige body + black flip-lock facing -Y)
      const beige = new THREE.Mesh(new THREE.BoxGeometry(17.6, 4.2, 1.9), matJst);
      beige.position.set(0, 0.6, dir * 0.95);
      cg.add(beige);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.8, 2.0), matIcDark);
      latch.position.set(0, -2.0, dir * 1.0);
      cg.add(latch);
    } else if (ref === 'J5') {
      // JST PH 3-pin battery connector
      const body = new THREE.Mesh(new THREE.BoxGeometry(7.9, 6.0, 4.5), matJst);
      body.position.z = dir * 2.25;
      cg.add(body);
    } else if (ref === 'J2A' || ref === 'J2B' || ref === 'J3_INT') {
      // JST GH 2p/3p vertical connectors
      const w = ref === 'J3_INT' ? 5.75 : 4.5;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, 4.2), matJst);
      body.position.z = dir * 2.1;
      cg.add(body);
    } else if (ref === 'J1') {
      // U.FL coaxial connector
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.6), matJst);
      base.position.z = dir * 0.3;
      cg.add(base);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.9, 16), matGold);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.z = dir * 0.9;
      cg.add(cyl);
    } else if (ref.startsWith('LED')) {
      // SK6812 5050 RGB LED with glowing emissive lens!
      const housing = new THREE.Mesh(new THREE.BoxGeometry(5.0, 5.0, 1.5), matCeramic);
      housing.position.z = dir * 0.75;
      cg.add(housing);
      const lensMat = new THREE.MeshStandardMaterial({
        color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 1.8, roughness: 0.2
      });
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.3, 20), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.z = dir * 1.55;
      lens.userData.ledName = ref;
      ledMeshes.push(lens);
      cg.add(lens);
    } else if (ref.startsWith('SW')) {
      // XKB TS-1187A-B-A-B (5.1 x 5.1 x 1.5 mm)
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.1, 5.1, 1.1), matCeramic);
      body.position.z = dir * 0.55;
      cg.add(body);
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.45, 18), matGold);
      dome.rotation.x = Math.PI / 2;
      dome.position.z = dir * 1.3;
      cg.add(dome);
    } else if (ref === 'L1') {
      // Power inductor 4x4x2mm
      const ind = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.0, 2.0), new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.6 }));
      ind.position.z = dir * 1.0;
      cg.add(ind);
    } else if (ref.startsWith('U') || ref.startsWith('Q') || ref.startsWith('D')) {
      const h = ref.startsWith('D1') || ref.startsWith('D6') ? 2.1 : (ref.startsWith('U5') || ref.startsWith('U6') ? 1.4 : 0.95);
      const body = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.4, c.w - 0.6), Math.max(1.2, c.h - 0.6), h), matIcDark);
      body.position.z = dir * (h / 2);
      cg.add(body);
    } else {
      // 0603 / 0805 passive R / C / L_BT
      const isCap = ref.startsWith('C');
      const h = c.w > 2.3 ? 0.85 : 0.65;
      const body = new THREE.Mesh(new THREE.BoxGeometry(c.w * 0.72, c.h * 0.68, h), isCap ? matCap : matRes);
      body.position.z = dir * (h / 2);
      cg.add(body);
    }

    tagPickable(cg, 'pcb', IC_DETAILS[ref] ? ref : null);
    g.add(cg);
  }
}

// Build IP67 Silicone O-Ring sitting in the rear cover groove
function buildORing() {
  const g = registerGroup('oring');
  const hw = VER_CFG.oringHW, hh = VER_CFG.oringHH, r = VER_CFG.oringCornerR;
  const pts = [];
  const segs = 12;
  const corners = [
    [hw - r, hh - r, 0, Math.PI / 2],
    [-hw + r, hh - r, Math.PI / 2, Math.PI],
    [-hw + r, -hh + r, Math.PI, Math.PI * 1.5],
    [hw - r, -hh + r, Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = a0 + (a1 - a0) * (i / segs);
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, VER_CFG.zOring));
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 140, VER_CFG.oringR, 12, true),
    new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.45, metalness: 0.05 })
  );
  g.add(tube);
  tagPickable(g, 'oring');
}

// Build LiPo 103665 Battery Pack (65 x 36 x 10 mm) with 3-wire JST-PH cable
function buildBattery() {
  const g = registerGroup('battery');
  const bx = 7.0, by = 14.0, bz = VER_CFG.zBat;

  // Brushed silver LiPo pouch
  const pouch = new THREE.Mesh(
    new THREE.BoxGeometry(65.0, 36.0, 10.0),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.28 })
  );
  pouch.position.set(bx, by, bz + 5.0);
  g.add(pouch);

  // Amber Kapton PCM tape end
  const kapton = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 35.6, 10.1),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.15, transparent: true, opacity: 0.9 })
  );
  const batLeft = IS_V15P; // v1.5.6: salida de cables a la izquierda (J5 en -48,5 / -2,5)
  kapton.position.set(batLeft ? bx - 33.0 : bx + 33.0, by, bz + 5.0);
  g.add(kapton);

  // Label decal on battery
  const lc = document.createElement('canvas');
  lc.width = 256; lc.height = 128;
  const lctx = lc.getContext('2d');
  lctx.fillStyle = '#d4dde8'; lctx.fillRect(0, 0, 256, 128);
  lctx.fillStyle = '#1e293b'; lctx.font = 'bold 22px sans-serif';
  lctx.fillText('LiPo 103665 · 3.7V', 20, 44);
  lctx.font = 'bold 28px sans-serif';
  lctx.fillText('3000 mAh · 11.1 Wh', 16, 82);
  lctx.font = '14px monospace';
  lctx.fillText('JST-PH 2.0mm (2-WIRE)', 28, 110);
  const ltex = new THREE.CanvasTexture(lc);
  ltex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(54, 27), new THREE.MeshStandardMaterial({ map: ltex, roughness: 0.45 }));
  label.position.set(bx - 2, by, bz + 10.05);
  g.add(label);

  if (batLeft) {
    // 2 hilos JST-PH (rojo +, negro −) desde el PCM izquierdo, por la muesca izquierda de la PCB, hasta J5
    [0xef4444, 0x1e293b].forEach((col, i) => {
      const dy = (i - 0.5) * 1.2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx - 34.0, by + 8.0 + dy, bz + 6.5), new THREE.Vector3(-40, 12 + dy, bz + 10.5),
        new THREE.Vector3(-56, 0 + dy, 14.6), new THREE.Vector3(-65.8, -3.4 + dy * 0.5, 15.0),
        new THREE.Vector3(-65.8, -3.4 + dy * 0.5, 18.4), new THREE.Vector3(-58, -2.5 + dy, 20.4),
        new THREE.Vector3(-51.0, -2.5 + dy, 19.6),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 90, 0.55, 8, false), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })));
    });
    tagPickable(g, 'battery');
    return;
  }
  // 3-wire harness (Red +, White NTC, Black -) going out towards J5 (+57.5, +24.5)
  const wireColors = [0xef4444, 0xf8fafc, 0x1e293b];
  wireColors.forEach((col, i) => {
    const dy = (i - 1) * 1.4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx + 34.0, by + 8.0 + dy, bz + 6.5),
      new THREE.Vector3(bx + 44.0, by + 9.5 + dy, bz + 9.5),
      new THREE.Vector3(54.5, 24.5 + dy, 21.0),
    ]);
    g.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.55, 8, false),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
    ));
  });

  tagPickable(g, 'battery');
}

// Build Active Taoglas AP.25F.07.0078A GPS Patch (25 x 25 x 8 mm) + Coax U.FL
function buildGpsPatch() {
  const g = registerGroup('gps_patch');
  const gx = -44.5, gy = 19.0, gz = VER_CFG.zGps;

  // LNA PCB bottom shield
  const lna = new THREE.Mesh(
    new THREE.BoxGeometry(25.0, 25.0, 3.8),
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5, metalness: 0.2 })
  );
  lna.position.set(gx, gy, gz + 1.9);
  g.add(lna);

  // Beige ceramic 25x25x4mm patch
  const ceramic = new THREE.Mesh(
    new THREE.BoxGeometry(25.0, 25.0, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xd8c39e, roughness: 0.4, metalness: 0.05 })
  );
  ceramic.position.set(gx, gy, gz + 5.8);
  g.add(ceramic);

  // Silver top radiating electrode + center feed dot
  const elec = new THREE.Mesh(
    new THREE.BoxGeometry(20.5, 20.5, 0.15),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  elec.position.set(gx, gy, gz + 7.86);
  g.add(elec);

  // Thin black Ø1.13 mm coax pigtail towards J1 (-52.5, +22.0)
  const coax = new THREE.CatmullRomCurve3([
    new THREE.Vector3(gx - 12.5, gy + 2.5, gz + 3.0),
    new THREE.Vector3(gx - 15.5, gy + 3.0, gz + 9.0),
    new THREE.Vector3(-52.5, 22.0, 22.0),
  ]);
  g.add(new THREE.Mesh(
    new THREE.TubeGeometry(coax, 20, 0.55, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 })
  ));

  tagPickable(g, 'gps_patch');
}

// Build 2x Rear IP67 Binder 712 Connectors + internal JST GH harnesses
function buildBinders() {
  const g = registerGroup('binders');
  const metal = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.25 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.6, roughness: 0.4 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

  const positions = [
    { x: -46.0, y: -19.0, pins: 3, wireTarget: [-55.5, -10.0] },
    { x: +46.0, y: -19.0, pins: 4, wireTarget: [+42.5, -19.0] },
  ];

  for (const b of positions) {
    const bg = new THREE.Group();
    bg.position.set(b.x, b.y, 0);

    // Outer flange & knurled M9 barrel extending out the back (-Z)
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 2.2, 24), metal);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = -1.1;
    bg.add(flange);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 11.5, 24), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = -7.0;
    bg.add(barrel);

    const ins = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.0, 20), darkMetal);
    ins.rotation.x = Math.PI / 2;
    ins.position.z = -12.4;
    bg.add(ins);

    // Internal threaded rear body + locking nut inside rear cover (+Z = 0..10.5)
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 10.0, 24), metal);
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 5.0;
    bg.add(inner);

    const nut = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 2.5, 6), metal);
    nut.rotation.x = Math.PI / 2;
    nut.position.z = 5.2;
    bg.add(nut);

    // Gold contact pins
    for (let p = 0; p < b.pins; p++) {
      const a = (p / b.pins) * Math.PI * 2;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.5, 10), gold);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 11.2);
      bg.add(pin);
    }

    // Short internal JST GH harness curving up to PCB B.Cu
    const cols = [0xef4444, 0x38bdf8, 0xfacc15, 0x1e293b];
    for (let p = 0; p < b.pins; p++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(b.x + (p - 1) * 1.1, b.y, 11.5),
        new THREE.Vector3((b.x + b.wireTarget[0]) / 2 + (p - 1) * 1.2, (b.y + b.wireTarget[1]) / 2, 16.5),
        new THREE.Vector3(b.wireTarget[0] + (p - 1) * 0.9, b.wireTarget[1], 21.5),
      ]);
      g.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.42, 6, false),
        new THREE.MeshStandardMaterial({ color: cols[p % cols.length], roughness: 0.55 })
      ));
    }
    g.add(bg);
  }
  tagPickable(g, 'binders');
}

// v1.4+ : 2× Binder 712 4p IP67 (09-0412-00-04) — modelo detallado. v1.6.1: 3p 09-0408-00-03 (pinout MyChron 5).
const BINDER_PINS = IS_V16 ? 3 : 4;
//   Izq. (-46,-19) = Agua → J2B · Der. (+46,-19) = EGT escape → J2A.
//   Exterior (-Z): tuerca hexagonal de panel + casquillo roscado M9×0,5. El de agua lleva enchufado su
//   latiguillo 79-1409-12-04 (tuerca moleteada + cuerpo + manguito estriado + cable PUR); el de escape va
//   destapado para ver la cara de contactos. Interior (+Z): brida + tórica, cuerpo roscado, aislante, copas
//   de soldadura con termorretráctil y cableado hasta J2A/J2B por la muesca derecha del borde de la PCB (v1.5.6).
function buildBinders712() {
  const g = registerGroup('binders');
  const env = { envMap: studioEnv, envMapIntensity: 1.0 };
  const nickel = new THREE.MeshStandardMaterial({ color: 0xc9cdd3, metalness: 0.92, roughness: 0.28, ...env });
  const nickelDark = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.38, ...env });
  const pbt = new THREE.MeshStandardMaterial({ color: 0x17191e, metalness: 0.05, roughness: 0.72, envMap: studioEnv, envMapIntensity: 0.35 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0d0e10, metalness: 0.0, roughness: 0.9 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a93a, metalness: 0.95, roughness: 0.22, ...env });
  const pur = new THREE.MeshStandardMaterial({ color: 0x1c1e23, metalness: 0.05, roughness: 0.82, envMap: studioEnv, envMapIntensity: 0.45 });
  const shrink = new THREE.MeshStandardMaterial({ color: 0x101114, metalness: 0.1, roughness: 0.55 });

  // Sólido de revolución a partir de un perfil [[r, z], ...] (eje Z)
  const lathe = (prof, mat, seg = 64) => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), seg), mat);
    m.rotation.x = Math.PI / 2; // eje Y de la revolución → eje Z del ensamblaje
    m.material.side = THREE.DoubleSide;
    return m;
  };
  // Perfil roscado (dientes de sierra) entre z0 y z1
  const threadProf = (rIn, rOut, z0, z1, pitch) => {
    const pts = [[0, z0], [rIn, z0]];
    const n = Math.max(1, Math.round(Math.abs(z1 - z0) / pitch));
    const dz = (z1 - z0) / n;
    for (let i = 0; i < n; i++) { pts.push([rOut, z0 + dz * (i + 0.5)]); pts.push([rIn, z0 + dz * (i + 1)]); }
    pts.push([0, z1]);
    return pts;
  };
  // Prisma moleteado (engranaje fino) extruido en Z
  const knurl = (r, depth, z0, mat, teeth = 40) => {
    const sh = new THREE.Shape();
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rr = i % 2 ? r : r - 0.32;
      if (i === 0) sh.moveTo(rr * Math.cos(a), rr * Math.sin(a)); else sh.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 }), mat);
    m.position.z = z0;
    return m;
  };
  const hexNut = (rc, h, zc, mat) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rc, rc, h, 6), mat);
    m.rotation.x = Math.PI / 2; m.position.z = zc; return m;
  };

  const CONNS = [
    { x: -46.0, y: -19.0, mated: true, wires: [0xf2f2f2, 0xd62828], path: [[-40, -14, 14.6], [0, -6.5, 14.9], [56, -7.0, 14.9], [65.9, -7.25, 15.0], [65.9, -7.25, 18.4], [63.5, -4.0, 20.8]], target: [61.5, -2.0] },
    { x: +46.0, y: -19.0, mated: false, wires: [0xf4d03f, 0xd62828], path: [[54, -15.0, 14.6], [62, -9.0, 14.9], [64.9, -7.25, 15.0], [64.9, -7.25, 18.4], [63.2, -10.0, 20.8]], target: [61.5, -11.6] },
  ];

  for (const c of CONNS) {
    const bg = new THREE.Group();
    bg.position.set(c.x, c.y, 0);

    // ── Exterior (fuera de la tapa trasera, z < 0)
    bg.add(hexNut(6.35, 2.0, -1.0, nickel));                                  // tuerca de panel SW11
    bg.add(lathe(threadProf(4.22, 4.5, -2.0, -8.2, 0.5), nickel));            // casquillo roscado M9×0,5
    const lip = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.28, 10, 48), nickelDark);
    lip.position.z = -8.2; bg.add(lip);                                       // labio de la boca

    if (c.mated) {
      // Latiguillo 79-1409-12-04 enchufado
      bg.add(knurl(5.3, 7.6, -10.6, nickel));                                 // tuerca moleteada (z -10,6..-3,0)
      bg.add(lathe([[0, -10.6], [4.7, -10.6], [4.6, -12.5], [4.1, -15.5], [3.7, -17.2], [0, -17.2]], nickelDark));
      const boot = [[0, -17.2], [3.35, -17.2]];
      for (let i = 0; i < 9; i++) { const z = -17.2 - i * 1.1; const r = 3.35 - i * 0.09; boot.push([r - 0.32, z - 0.55]); boot.push([r, z - 1.1]); }
      boot.push([2.35, -28.0]); boot.push([0, -28.0]);
      bg.add(lathe(boot, rubber));                                            // manguito estriado
      const cab = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, -27.5), new THREE.Vector3(0, -1.5, -37), new THREE.Vector3(0, -9, -45),
        new THREE.Vector3(0, -22, -49), new THREE.Vector3(0, -40, -50.5),
      ]);
      bg.add(new THREE.Mesh(new THREE.TubeGeometry(cab, 48, 2.2, 16, false), pur)); // cable PUR 4×0,25
    } else {
      // Boca destapada: aislante con 4 contactos hembra dorados + chaveta de codificación
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.8, 40, 1, true), pbt);
      bore.material = pbt.clone(); bore.material.side = THREE.BackSide;
      bore.rotation.x = Math.PI / 2; bore.position.z = -7.85; bg.add(bore);
      const face = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), pbt);
      face.rotation.x = Math.PI; face.position.z = -7.45; bg.add(face);
      for (let k = 0; k < BINDER_PINS; k++) {
        const a = BINDER_PINS === 3 ? -Math.PI / 2 + k * 2 * Math.PI / 3 : Math.PI / 4 + k * Math.PI / 2;
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.58, 20), gold);
        ring.rotation.x = Math.PI; ring.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, -7.47); bg.add(ring);
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16), rubber);
        hole.rotation.x = Math.PI; hole.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, -7.46); bg.add(hole);
      }
      const key = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.9), pbt);
      key.position.set(0, 3.25, -7.85); bg.add(key);
    }

    // ── Interior (dentro de la tapa, suelo z = 0..2,4)
    const flange = lathe([[0, 2.4], [5.6, 2.4], [5.6, 3.3], [4.6, 3.6], [0, 3.6]], nickel);
    bg.add(flange);
    const oring = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.32, 10, 48), rubber);
    oring.position.z = 2.72; bg.add(oring);
    bg.add(lathe(threadProf(4.05, 4.3, 3.6, 9.6, 0.5), nickelDark));         // cuerpo trasero
    bg.add(lathe([[0, 9.6], [3.9, 9.6], [3.9, 10.7], [0, 10.7]], pbt));       // aislante trasero
    for (let k = 0; k < BINDER_PINS; k++) {
      const a = BINDER_PINS === 3 ? -Math.PI / 2 + k * 2 * Math.PI / 3 : Math.PI / 4 + k * Math.PI / 2;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.0, 12, 1, true), gold);
      cup.material.side = THREE.DoubleSide;
      cup.rotation.x = Math.PI / 2; cup.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 11.7); bg.add(cup);
    }
    g.add(bg);

    // Cableado interno (2 hilos usados) con termorretráctil en las copas
    c.wires.forEach((col, i) => {
      const a = Math.PI / 4 + i * Math.PI / 2;
      const sx = c.x + Math.cos(a) * 1.55, sy = c.y + Math.sin(a) * 1.55;
      const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.8, 12), shrink);
      hs.rotation.x = Math.PI / 2; hs.position.set(sx, sy, 13.4); g.add(hs);
      const off = (i - 0.5) * 0.95;
      const pts = [new THREE.Vector3(sx, sy, 12.2), new THREE.Vector3(sx, sy, 14.0)]
        .concat(c.path.map(([x, y, z]) => new THREE.Vector3(x, y + off, z)))
        .concat([new THREE.Vector3(c.target[0] + off, c.target[1], 22.6)]);
      const curve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.42, 8, false),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })));
    });
  }

  // Electrodo RPM sin contacto: parche de cinta de cobre 20 × 10 mm pegado por dentro de la tapa (z = 2,4),
  // justo detrás del ojal exterior (-46, -2,5), con hilo blindado corto hasta J3_INT.1 (RPM_RAW).
  const copper = new THREE.MeshStandardMaterial({ color: 0xc77b4a, metalness: 0.95, roughness: 0.3, envMap: studioEnv, envMapIntensity: 1.0 });
  const patch = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 0.08), copper);
  patch.position.set(-46, -2.5, 2.44); g.add(patch);
  const solder = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10), new THREE.MeshStandardMaterial({ color: 0xb9bdc4, metalness: 0.9, roughness: 0.35, envMap: studioEnv }));
  solder.scale.z = 0.45; solder.position.set(-53.5, -2.5, 2.7); g.add(solder);
  const rpmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-53.5, -2.5, 2.9), new THREE.Vector3(-58, -3.2, 6.5), new THREE.Vector3(-64.6, -4.6, 12.5),
    new THREE.Vector3(-64.9, -4.7, 15.0), new THREE.Vector3(-64.9, -4.7, 18.4), new THREE.Vector3(-62, -3.0, 21.0),
    new THREE.Vector3(-59.6, -2.5, 22.6),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(rpmCurve, 90, 0.5, 10, false), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 })));
  tagPickable(g, 'binders');
}

// Build subtle vertical explosion alignment rails
function buildGuideLines() {
  const mat = new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 2.5, gapSize: 2.0, transparent: true, opacity: 0 });
  for (const [hx, hy] of [[-61.5, 35.5], [61.5, 35.5], [-61.5, -35.5], [61.5, -35.5]]) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(hx, hy, -68),
      new THREE.Vector3(hx, hy, 95),
    ]);
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    assemblyRoot.add(line);
    guideLines.push(line);
  }
}

// ============================================================================
// 4. LOAD ALL REAL CAD STLs & PCB TEXTURES ASYNCHRONOUSLY
// ============================================================================
const stlLoader = new STLLoader();
const texLoader = new THREE.TextureLoader();

const loadSTL = (url) => new Promise((res, rej) => stlLoader.load(url, res, undefined, rej));
const loadTex = (url) => new Promise((res, rej) => texLoader.load(url, res, undefined, rej));

async function initAssembly() {
  const status = document.getElementById('loader-status');
  try {
    status.textContent = `Cargando mallas STL OpenCASCADE (${IS_V16 ? 'V1.6' : ACTIVE_VER === 'v15' ? 'V1.5' : ACTIVE_VER === 'v14' ? 'V1.4' : ACTIVE_VER === 'v13' ? 'V1.3' : ACTIVE_VER === 'v12' ? 'V1.2' : ACTIVE_VER === 'v11' ? 'V1.1' : ACTIVE_VER.toUpperCase()} MJF PA12)…`;
    const base = VER_CFG.assetBase;
    const meshBase = VER_CFG.meshBase || base;
    const [frontGeo, rearGeo, btnGeo, topTex, botTex, compsResp] = await Promise.all([
      loadSTL(VER_CFG.frontMesh || `${meshBase}/front_housing.stl`),
      loadSTL(VER_CFG.rearMesh || `${meshBase}/rear_cover.stl`),
      loadSTL(VER_CFG.btnMesh || `${meshBase}/button_single.stl`),
      loadTex(`${base}/pcb_top.png?v=1567`),
      loadTex(`${base}/pcb_bot.png?v=1567`),
      fetch(`${base}/pcb_components.json`),
    ]);
    const comps = await compsResp.json();
    status.textContent = `Ensamblando ${comps.length - 1} componentes SMD y módulos internos…`;

    frontGeo.computeVertexNormals();
    rearGeo.computeVertexNormals();
    btnGeo.computeVertexNormals();

    // 0. Front Polycarbonate Lens + 7x PMMA Light Pipes
    buildFrontLens();

    // 1. Front Housing (real PA12 MJF mesh)
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0x262c36, roughness: 0.62, metalness: 0.08, side: THREE.DoubleSide
    });
    shellMaterials.push(frontMat);
    const frontGroup = registerGroup('front_housing');
    frontGroup.add(new THREE.Mesh(frontGeo, frontMat));
    tagPickable(frontGroup, 'front_housing');

    // 1b. USB-C rubber flap (v1.5.7, MyChron-6 style)
    if (VER_CFG.flapMesh && PART_CATALOG.usb_flap) {
      const flapGeo = await loadSTL(VER_CFG.flapMesh);
      flapGeo.computeVertexNormals();
      const flapMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.85, metalness: 0.0 });
      const flapGroup = registerGroup('usb_flap');
      flapGroup.add(new THREE.Mesh(flapGeo, flapMat));
      tagPickable(flapGroup, 'usb_flap');
    }

    // 2. 4x Individual Glove Buttons (cloned from real PA12 single plunger STL — Natural Gray PA12-HP)
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0xb2bac6, roughness: 0.50, metalness: 0.06
    });
    const btnsGroup = registerGroup('buttons');
    const btnCoords = VER_CFG.btnCoords;
    for (const [bx, by] of btnCoords) {
      const bm = new THREE.Mesh(btnGeo, btnMat.clone());
      bm.position.set(bx, by, 0);
      btnsGroup.add(bm);
    }
    tagPickable(btnsGroup, 'buttons');

    // 2b. v1.6: 4× capuchones de silicona sobre los pulsadores (junta estática bajo la lámina)
    if (VER_CFG.bootMesh && PART_CATALOG.button_boots) {
      const bootGeo = await loadSTL(VER_CFG.bootMesh);
      bootGeo.computeVertexNormals();
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b2f35, roughness: 0.9, metalness: 0.0 });
      const bootsGroup = registerGroup('button_boots');
      for (const [bx, by] of btnCoords) {
        const m = new THREE.Mesh(bootGeo, bootMat);
        m.position.set(bx, by, 0);
        bootsGroup.add(m);
      }
      tagPickable(bootsGroup, 'button_boots');
    }

    // 3. LCD + FPC
    buildLcdAssembly();

    // 4. Real 4-Layer PCB + 141 SMD 3D parts
    buildPcbAssembly(topTex, botTex, comps);

    // 5. Silicone O-Ring
    buildORing();

    // 6. LiPo 103665 Battery
    buildBattery();

    // 7. Active Taoglas GPS Patch
    buildGpsPatch();

    // 8. 2x Binder 712 + JST GH harnesses
    if (ACTIVE_VER === 'v14' || IS_V15P) buildBinders712(); else buildBinders();

    // 9. Rear Cover (real PA12 MJF mesh with integral helical M8x1.25 blind thread!)
    const rearMat = new THREE.MeshStandardMaterial({
      color: 0x1f252e, roughness: 0.65, metalness: 0.08, side: THREE.DoubleSide
    });
    shellMaterials.push(rearMat);
    const rearGroup = registerGroup('rear_cover');
    rearGroup.add(new THREE.Mesh(rearGeo, rearMat));
    tagPickable(rearGroup, 'rear_cover');

    // 9b. Brass M8 heat-set insert (v1.5.8) in the Ø9.6 blind hole at (0, -19)
    if (VER_CFG.insertM8 && PART_CATALOG.insert_m8) {
      const prof = [];
      const z0 = 0.2, L = 12.7, ri = 3.4;
      prof.push(new THREE.Vector2(ri, z0));
      for (let i = 0; i <= 16; i++) {
        const z = z0 + (L * i) / 16;
        const ro = (i === 0 || i === 16) ? 4.8 : (i % 2 ? 5.05 : 4.75);
        prof.push(new THREE.Vector2(ro, z));
      }
      prof.push(new THREE.Vector2(ri, z0 + L));
      prof.push(new THREE.Vector2(ri, z0));
      const insGeo = new THREE.LatheGeometry(prof, 36);
      insGeo.rotateX(Math.PI / 2);
      insGeo.translate(0, -19, 0);
      const brass = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.9, roughness: 0.32, side: THREE.DoubleSide });
      const insGroup = registerGroup('insert_m8');
      insGroup.add(new THREE.Mesh(insGeo, brass));
      tagPickable(insGroup, 'insert_m8');
    }

    buildGuideLines();
    buildSidebar();
    setCameraPreset('iso', true);

    const params = new URLSearchParams(window.location.search);
    if (params.get('explode')) {
      const ev = THREE.MathUtils.clamp(parseFloat(params.get('explode')) || 1, 0, 1);
      setExplode(ev);
      currentExplode = ev;
      for (const g of Object.values(groups)) g.position.z = g.userData.baseZ + g.userData.explodeZ * currentExplode;
      for (const l of guideLines) l.material.opacity = currentExplode * 0.32;
    }

    document.getElementById('loader').classList.add('hidden');
  } catch (err) {
    console.error(err);
    status.textContent = 'Error cargando assets 3D: ' + err.message;
  }
}

// ============================================================================
// 5. INTERACTION: EXPLODE, RAYCAST CLICK, ISOLATE, X-RAY, CAMERA PRESETS
// ============================================================================
let targetExplode = 0;
let currentExplode = 0;
let selectedPartId = null;
let isolatedPartId = null;
let xrayEnabled = false;
let ledsEnabled = true;

// Smooth camera tween
let camTween = null;
function flyCameraTo(pos, target) {
  camTween = {
    t: 0,
    p0: camera.position.clone(),
    p1: pos.clone(),
    t0: controls.target.clone(),
    t1: target.clone(),
  };
}

// Portrait phones: widen the FOV a bit and pull the camera back so the whole unit fits horizontally
const BASE_FOV = 40;
function viewportFit() {
  const aspect = window.innerWidth / window.innerHeight;
  const refHalfW = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) * 1.12; // horizontal extent kept on narrow screens
  let fov = BASE_FOV;
  if (aspect < 1.35) fov = Math.min(56, BASE_FOV + (1.35 - aspect) * 22);
  const halfW = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect;
  return { fov, dist: Math.max(1, refHalfW / halfW) };
}
function applyViewportFov() {
  const { fov, dist } = viewportFit();
  camera.fov = fov;
  camera.aspect = window.innerWidth / window.innerHeight;
  controls.maxDistance = 480 * dist;
  camera.updateProjectionMatrix();
  return dist;
}
function fitPresetToViewport(p, t) {
  const dist = applyViewportFov();
  return t.clone().add(p.clone().sub(t).multiplyScalar(dist));
}
const isCompact = () => window.matchMedia('(max-width: 900px), (max-height: 520px) and (orientation: landscape)').matches;
function updateHeaderVar() {
  const h = document.querySelector('header.topbar');
  if (h) document.documentElement.style.setProperty('--hdr-h', `${Math.ceil(h.getBoundingClientRect().bottom + 8)}px`);
}

function setCameraPreset(mode, instant = false) {
  const presets = {
    iso:   [new THREE.Vector3(170, 128, 198), new THREE.Vector3(0, -4, 0)],
    front: [new THREE.Vector3(0, 230, 18),    new THREE.Vector3(0, 0, 0)],
    rear:  [new THREE.Vector3(0, -235, -18),  new THREE.Vector3(0, -10, 0)],
    pcb:   [new THREE.Vector3(...VER_CFG.pcbCamPos), new THREE.Vector3(...VER_CFG.pcbCamTgt)],
    side:  [new THREE.Vector3(235, 18, 0),    new THREE.Vector3(0, -4, 0)],
  };
  let [p, t] = presets[mode] || presets.iso;
  p = fitPresetToViewport(p, t);
  if (instant) {
    camera.position.copy(p);
    controls.target.copy(t);
    controls.update();
  } else {
    flyCameraTo(p, t);
  }
}

// Sidebar Tree
function buildSidebar() {
  const list = document.getElementById('part-list');
  list.innerHTML = '';
  const order = ['front_lens', 'button_boots', 'buttons', 'front_housing', 'usb_flap', 'lcd', 'pcb', 'oring', 'battery', 'gps_patch', 'binders', 'rear_cover', 'insert_m8'];

  for (const id of order) {
    const info = PART_CATALOG[id];
    if (!info || !groups[id]) continue;
    const row = document.createElement('div');
    row.className = 'part-item';
    row.dataset.id = id;
    row.innerHTML = `
      <span class="part-swatch" style="background:${info.swatch}"></span>
      <div class="part-meta">
        <div class="part-name">${info.name}</div>
        <div class="part-sub">${info.sub}</div>
      </div>
      <button class="eye-btn" title="Mostrar / Ocultar capa">👁</button>
    `;
    row.addEventListener('click', (e) => {
      if (e.target.classList.contains('eye-btn')) {
        const g = groups[id];
        g.visible = !g.visible;
        e.target.classList.toggle('off', !g.visible);
        return;
      }
      selectPart(id, null, true);
      if (isCompact()) document.getElementById('sidebar').classList.remove('open');
    });
    list.appendChild(row);
  }

  // Quick shortcuts to key PCB ICs
  const sep = document.createElement('div');
  sep.className = 'section-sep';
  sep.textContent = 'Integrados Clave (PCB)';
  list.appendChild(sep);

  for (const ref of VER_CFG.icList) {
    const [title, lcsc] = IC_DETAILS[ref];
    const row = document.createElement('div');
    row.className = 'part-item';
    row.dataset.ic = ref;
    row.innerHTML = `
      <span class="part-swatch" style="background:#eab308"></span>
      <div class="part-meta">
        <div class="part-name">${ref} · ${title}</div>
        <div class="part-sub">LCSC ${lcsc} · ${VER_CFG.icSideLabel}</div>
      </div>
    `;
    row.addEventListener('click', () => {
      if (targetExplode < 0.5) setExplode(0.85);
      selectPart('pcb', ref, false);
      setCameraPreset('pcb');
      if (isCompact()) document.getElementById('sidebar').classList.remove('open');
    });
    list.appendChild(row);
  }
}

function updateInspector(partId, icRef = null) {
  const insp = document.getElementById('inspector');
  if (!partId) {
    insp.classList.add('empty');
    return;
  }
  const info = PART_CATALOG[partId];
  insp.classList.remove('empty');

  const tagEl = document.getElementById('insp-tag');
  const titleEl = document.getElementById('insp-title');
  const descEl = document.getElementById('insp-desc');
  const specsEl = document.getElementById('insp-specs');

  if (icRef && IC_DETAILS[icRef]) {
    const [mpn, lcsc, desc] = IC_DETAILS[icRef];
    tagEl.textContent = `JLCPCB PCBA · ${icRef}`;
    tagEl.className = 'insp-tag tag-jlcpcb';
    titleEl.textContent = `${icRef} — ${mpn}`;
    descEl.textContent = desc;
    specsEl.innerHTML = [
      ['Designador PCB', icRef],
      ['Código LCSC', lcsc],
      ['Capa montaje', VER_CFG.icSideLabel],
      ['Subensamblaje', VER_CFG.icSubLabel],
    ].map(([k, v]) => `<div class="spec-row"><span class="spec-k">${k}</span><span class="spec-v">${v}</span></div>`).join('');
  } else {
    tagEl.textContent = info.tag;
    tagEl.className = `insp-tag ${info.tagClass}`;
    titleEl.textContent = info.name;
    descEl.textContent = info.desc;
    specsEl.innerHTML = info.specs
      .map(([k, v]) => `<div class="spec-row"><span class="spec-k">${k}</span><span class="spec-v">${v}</span></div>`)
      .join('');
  }

  document.getElementById('btn-isolate-part').classList.toggle('active', isolatedPartId === partId);
}

function selectPart(partId, icRef = null, focusCam = false) {
  selectedPartId = partId;
  document.querySelectorAll('.part-item').forEach((el) => {
    const match = icRef ? el.dataset.ic === icRef : el.dataset.id === partId;
    el.classList.toggle('active', match);
  });
  updateInspector(partId, icRef);

  // Subtle emissive highlight on selected group
  for (const [id, g] of Object.entries(groups)) {
    const isSel = id === partId;
    g.traverse((ch) => {
      if (ch.isMesh && ch.material && 'emissive' in ch.material && !ch.userData.ledName) {
        if (!ch.userData._origEmissive) ch.userData._origEmissive = ch.material.emissive.clone();
        ch.material.emissive.copy(isSel ? new THREE.Color(0x0b3b29) : ch.userData._origEmissive);
      }
    });
  }

  if (focusCam && groups[partId]) {
    const box = new THREE.Box3().setFromObject(groups[partId]);
    const center = box.getCenter(new THREE.Vector3());
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = Math.max(95, box.getSize(new THREE.Vector3()).length() * 1.15) * viewportFit().dist;
    flyCameraTo(center.clone().addScaledVector(dir, dist), center);
  }
}

function setExplode(val) {
  targetExplode = THREE.MathUtils.clamp(val, 0, 1);
  const pct = Math.round(targetExplode * 100);
  document.getElementById('explode-slider').value = pct;
  document.getElementById('explode-val').textContent = `${pct}%`;
  const btn = document.getElementById('btn-explode');
  btn.textContent = targetExplode > 0.1 ? '🧩 Ensamblar' : '💥 Explotar';
}

function toggleIsolate(partId) {
  isolatedPartId = (isolatedPartId === partId) ? null : partId;
  for (const [id, g] of Object.entries(groups)) {
    g.visible = !isolatedPartId || id === isolatedPartId;
    const row = document.querySelector(`.part-item[data-id="${id}"] .eye-btn`);
    if (row) row.classList.toggle('off', !g.visible);
  }
  document.getElementById('btn-isolate-part').classList.toggle('active', !!isolatedPartId);
}

// Raycaster (hover tooltip + click to inspect + double-click to explode)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('tooltip');
let downPos = { x: 0, y: 0 };

function hitTest(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const vis = pickables.filter((m) => {
    let p = m;
    while (p) { if (!p.visible) return false; p = p.parent; }
    return true;
  });
  const hits = raycaster.intersectObjects(vis, false);
  return hits.length ? hits[0].object : null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
  camTween = null; // user takes control immediately
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const hit = hitTest(e.clientX, e.clientY);
  if (hit && hit.userData.partId) {
    const ic = hit.userData.icRef;
    const label = ic ? `${ic} · ${IC_DETAILS[ic][0]}` : PART_CATALOG[hit.userData.partId].name;
    tooltip.textContent = label;
    tooltip.style.left = `${e.clientX + 14}px`;
    tooltip.style.top = `${e.clientY + 14}px`;
    tooltip.style.opacity = '1';
    wrap.style.cursor = 'pointer';
  } else {
    tooltip.style.opacity = '0';
    wrap.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return; // dragged orbit
  const hit = hitTest(e.clientX, e.clientY);
  if (hit && hit.userData.partId) {
    selectPart(hit.userData.partId, hit.userData.icRef || null, false);
    if (isCompact()) document.getElementById('sidebar').classList.remove('open');
  }
});

renderer.domElement.addEventListener('dblclick', () => {
  setExplode(targetExplode > 0.2 ? 0 : 1);
});

// UI Wiring
document.getElementById('btn-explode').addEventListener('click', () => {
  setExplode(targetExplode > 0.2 ? 0 : 1);
});
document.getElementById('explode-slider').addEventListener('input', (e) => {
  setExplode(Number(e.target.value) / 100);
});
document.getElementById('btn-xray').addEventListener('click', (e) => {
  xrayEnabled = !xrayEnabled;
  e.currentTarget.classList.toggle('active', xrayEnabled);
  for (const m of shellMaterials) {
    m.transparent = xrayEnabled;
    m.opacity = xrayEnabled ? 0.28 : 1.0;
    m.depthWrite = !xrayEnabled;
    m.needsUpdate = true;
  }
});
document.getElementById('btn-leds').addEventListener('click', (e) => {
  ledsEnabled = !ledsEnabled;
  e.currentTarget.classList.toggle('active', ledsEnabled);
});
document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
});
document.getElementById('insp-close').addEventListener('click', () => {
  if (isolatedPartId) toggleIsolate(isolatedPartId);
  selectPart(null);
});
document.getElementById('btn-focus-part').addEventListener('click', () => {
  if (selectedPartId) selectPart(selectedPartId, null, true);
});
document.getElementById('btn-isolate-part').addEventListener('click', () => {
  if (selectedPartId) toggleIsolate(selectedPartId);
});
document.getElementById('toggle-sidebar').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); setExplode(targetExplode > 0.2 ? 0 : 1); }
  if (e.code === 'Escape') { if (isolatedPartId) toggleIsolate(isolatedPartId); selectPart(null); }
});
let _lastFitDist = viewportFit().dist;
function onViewportChange() {
  const prev = _lastFitDist;
  const dist = applyViewportFov();
  _lastFitDist = dist;
  // keep the framing when rotating the phone
  if (Math.abs(dist - prev) > 1e-3) {
    camera.position.copy(controls.target.clone().add(camera.position.clone().sub(controls.target).multiplyScalar(dist / prev)));
    controls.update();
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateHeaderVar();
}
window.addEventListener('resize', onViewportChange);
window.addEventListener('orientationchange', () => setTimeout(onViewportChange, 250));
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderVar).observe(document.querySelector('header.topbar'));
updateHeaderVar();
applyViewportFov();
{
  const vt = document.querySelector('.version-tabs'), act = vt && vt.querySelector('.vtab.active');
  if (vt && act && vt.scrollWidth > vt.clientWidth) vt.scrollLeft = act.offsetLeft - (vt.clientWidth - act.offsetWidth) / 2;
}

// ============================================================================
// 6. RENDER LOOP (Spring Explosion + Camera Glide + Shift-Light RPM Demo)
// ============================================================================
const clock = new THREE.Clock();
const shiftOrder = ['LED1', 'LED2', 'LED3', 'LED4', 'LED5'];

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Smoothly interpolate explosion factor
  if (Math.abs(currentExplode - targetExplode) > 0.0005) {
    currentExplode += (targetExplode - currentExplode) * Math.min(1, dt * 7.5);
    for (const g of Object.values(groups)) {
      g.position.z = g.userData.baseZ + g.userData.explodeZ * currentExplode;
    }
    for (const l of guideLines) {
      l.material.opacity = currentExplode * 0.32;
    }
  }

  // Smooth camera preset glide
  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 2.2);
    const k = 1 - Math.pow(1 - camTween.t, 3);
    camera.position.lerpVectors(camTween.p0, camTween.p1, k);
    controls.target.lerpVectors(camTween.t0, camTween.t1, k);
    if (camTween.t >= 1) camTween = null;
  }

  // Realistic kart shift-light RPM animation on LED1..LED7
  if (ledMeshes.length) {
    const rpmPhase = (elapsed * 0.65) % 1.25; // 0..1 ramp + shift flash
    for (const m of ledMeshes) {
      const name = m.userData.ledName;
      if (!ledsEnabled) {
        m.material.emissiveIntensity = 0.05;
        m.material.color.setHex(0x334155);
        continue;
      }
      if (name === 'LED6' || name === 'LED7') {
        // Side alarm LEDs 1 & 2: always PURPLE — dim glow when normal, bright purple flash on alarm
        const alarm = rpmPhase > 1.0 && Math.floor(elapsed * 14) % 2 === 0;
        m.material.color.setHex(0x6a1bff);
        m.material.emissive.setHex(0x6a1bff);
        m.material.emissiveIntensity = alarm ? 2.6 : 0.5;
      } else {
        const idx = shiftOrder.indexOf(name);
        const lit = rpmPhase > (idx + 0.3) * 0.18;
        const flash = rpmPhase > 1.0 && Math.floor(elapsed * 14) % 2 === 0;
        const col = idx < 2 ? 0x00e676 : (idx < 4 ? 0xffc400 : 0xff1744);
        m.material.color.setHex(lit ? col : 0x1e293b);
        m.material.emissive.setHex(lit ? col : 0x000000);
        m.material.emissiveIntensity = flash ? 3.5 : (lit ? 2.1 : 0.0);
      }
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

initAssembly();
animate();
