// KROP · Finest Coffee Club · demo
import { initKit } from '../kit/kit.js?v=1';
import { crearQR, qrSVG } from '../kit/core/qr.js?v=1';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SEDES = window.KROP_SEDES;

/* ---------- menú: la credencial colgada ---------- */
const menu = $('#menu');
let scrollGuardado = 0;
function bloquear(on) {
  if (on) { scrollGuardado = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollGuardado}px;left:0;right:0`; root.classList.add('sin-pill'); }
  else { document.body.style.cssText = ''; scrollTo({ top: scrollGuardado, behavior: 'instant' }); root.classList.remove('sin-pill'); }
}
$('.colgante').addEventListener('click', () => { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('abierto')); bloquear(true); $('.cerrar', menu).focus(); });
function cerrarMenu(ir) { menu.classList.remove('abierto'); bloquear(false); setTimeout(() => { menu.hidden = true; }, 600); if (ir) $(ir)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
$('.cerrar', menu).addEventListener('click', () => cerrarMenu());
$$('a', menu).forEach(a => a.addEventListener('click', e => { e.preventDefault(); cerrarMenu(a.getAttribute('href')); }));

/* ---------- entradas al scrollear ---------- */
const io = new IntersectionObserver((es) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); $$('.grab-tit', en.target).forEach(g => g.classList.add('visto')); io.unobserve(en.target); } }), { threshold: 0.18 });
$$('.rv').forEach(el => io.observe(el));
// stickers escalonados
$$('.muro .sticker').forEach((s, n) => { s.style.transitionDelay = `${(n % 6) * 70}ms`; });

/* ---------- píldora del panel: fuera del hero y del WOW en el celu ---------- */
const enPantalla = new Set();
const pillIO = new IntersectionObserver((es) => {
  es.forEach(en => en.isIntersecting ? enPantalla.add(en.target) : enPantalla.delete(en.target));
  root.classList.toggle('pill-oculta', enPantalla.size > 0);
}, { threshold: 0.1 });
['.heroB', '#carta', '.wow'].forEach(q => pillIO.observe($(q)));

/* ---------- carta: QR por sede ---------- */
const base = location.href.replace(/[#?].*$/, '').replace(/index\.html$/, '');
let sedeActual = 'canitas';
function pintarQR() {
  const url = `${base}carta/?sede=${sedeActual}`;
  try { $('[data-qr]').innerHTML = qrSVG(crearQR(url), { color: '#151311', fondo: '#F3EEE6', margen: 1 }); } catch (e) { console.warn('qr', e); }
  $('[data-qr-link]').href = `carta/?sede=${sedeActual}`;
  $('[data-qr-nombre]').innerHTML = `Carta de<br>${esc(SEDES[sedeActual].nombre)}`;
  $$('.carta-lado [data-sede]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sede === sedeActual));
}
$$('.carta-lado [data-sede]').forEach(b => b.addEventListener('click', () => { sedeActual = b.dataset.sede; pintarQR(); }));
pintarQR();
$$('[data-ver-sede]').forEach(a => a.addEventListener('click', () => { sedeActual = a.dataset.verSede; pintarQR(); }));

/* ---------- kit ---------- */
const TAZA = '<svg viewBox="0 0 100 90" aria-hidden="true"><path d="M8 6h84l-10 74q-1 6-7 6H25q-6 0-7-6Z" fill="none" stroke="currentColor" stroke-width="4"/><text x="50" y="44" text-anchor="middle" font-family="Syncopate,sans-serif" font-weight="700" font-size="14" fill="currentColor">KROP</text></svg>';
const kit = await initKit({
  config: 'cliente.json',
  imagenes: { lqip: 'img/lqip.json' },
  carta: {
    itemClass: 'pc',
    template: (p, ctx) => {
      const tags = p.etiquetas || [];
      return `<figure class="pc-foto">${p.foto ? `<img src="${esc(ctx.asset(p.foto))}" alt="${esc(p.nombre)}" width="560" height="560" loading="lazy" decoding="async">` : `<span class="pc-sinfoto">${TAZA}Foto pronto</span>`}${tags.includes('casa') ? '<span class="pc-casa">De la casa</span>' : ''}</figure>
        <h3 class="pc-nom">${esc(p.nombre)}</h3>
        <p class="pc-desc">${esc(p.descripcion || '')}</p>
        <div class="pc-pie"><span class="pc-precio">${esc(ctx.money(p.precio) || 'Consultar')}</span>${tags.includes('veggie') ? '<span class="pc-tag">Veggie</span>' : ''}</div>`;
    },
  },
  badge: true,
});

/* carta: anterior / siguiente en el celu */
const cartaEl = $('[data-kit="carta"]');
function tabs() { return $$('.kit-tab', cartaEl); }
function pintarNav() {
  const t = tabs(); const i = t.findIndex(x => x.classList.contains('is-on'));
  const [bp, bn] = $$('[data-carta-ir]');
  bp.disabled = i <= 0; bn.disabled = i >= t.length - 1;
  $('[data-carta-prev]').textContent = t[i - 1]?.textContent || 'Anterior';
  $('[data-carta-next]').textContent = t[i + 1]?.textContent || 'Siguiente';
}
document.addEventListener('kit:carta', pintarNav);
cartaEl.addEventListener('click', e => { if (e.target.closest('.kit-tab')) { pintarNav(); e.target.closest('.kit-tab').scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }); } });
$$('[data-carta-ir]').forEach(b => b.addEventListener('click', () => {
  const t = tabs(); const i = t.findIndex(x => x.classList.contains('is-on')); const n = t[i + Number(b.dataset.cartaIr)];
  if (!n) return; n.click(); n.scrollIntoView({ inline: 'center', block: 'nearest' });
  cartaEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}));
if (tabs().length) pintarNav();

function irAProducto(id) {
  const item = $(`.kit-item[data-id="${id}"]`, cartaEl); if (!item) { $('#carta').scrollIntoView({ behavior: 'smooth' }); return; }
  $(`.kit-tab[data-cat="${item.dataset.cat}"]`, cartaEl)?.click(); pintarNav();
  requestAnimationFrame(() => {
    item.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    item.classList.remove('resalta'); void item.offsetWidth; item.classList.add('resalta');
  });
}

/* ---------- WOW: God is a dog ---------- */
const SOCIOS = [
  { n: '001', raza: 'El golden', foto: 'img/wow/perro-golden.webp', pos: '50% 30%', id: 'flatwhite', prod: 'Flat white', pfoto: 'img/carta/flatwhite.webp', desc: 'Doble ristretto y leche sedosa, en la taza de barro de la casa.' },
  { n: '002', raza: 'El frenchie', foto: 'img/wow/perro-frenchie.webp', pos: '50% 45%', id: 'chipa', prod: 'Chipá', pfoto: 'img/carta/chipa.webp', desc: 'Chipá de queso, de los que salen tibios del horno.' },
  { n: '003', raza: 'El caniche', foto: 'img/wow/perro-caniche.webp', pos: '50% 60%', id: 'croissant', prod: 'Croissant', pfoto: 'img/carta/croissant.webp', desc: 'Hojaldre de manteca, crocante por fuera y tierno adentro.' },
  { n: '004', raza: 'El pomerania', foto: 'img/wow/perro-pomerania.webp', pos: '40% 35%', id: 'latte', prod: 'Latte', pfoto: 'img/carta/latte.webp', desc: 'Espresso y bastante leche, con latte art en la taza de barro.' },
  { n: '005', raza: 'El border', foto: 'img/wow/perro-border.webp', pos: '35% 45%', id: 'painchoc', prod: 'Pain au chocolat', pfoto: 'img/carta/painchoc.webp', desc: 'Hojaldre con barritas de chocolate amargo adentro.' },
  { n: '006', raza: 'Los caniches', foto: 'img/wow/perro-caniches.webp', pos: '45% 70%', id: 'icedlatte', prod: 'Iced latte', pfoto: 'img/carta/icedlatte.webp', desc: 'Espresso sobre hielo y leche fría, para la vereda.' },
];
(function () {
  const cred = $('.credencial'); const chapas = $$('.chapita'); let act = 0;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { SOCIOS.forEach(s => { new Image().src = s.foto; new Image().src = s.pfoto; }); o.disconnect(); } }, { rootMargin: '600px' }).observe(cred);
  const set = (sel, v) => $$(sel, cred).forEach(el => { el.textContent = v; });
  function mostrar(k, grabar = true) {
    act = (k + SOCIOS.length) % SOCIOS.length; const s = SOCIOS[act];
    cred.classList.remove('dada');
    const fi = $('.cr-frente img', cred); fi.src = s.foto; fi.style.objectPosition = s.pos; fi.alt = `${s.raza}, socio de KROP`;
    const pi = $('.cr-dorso img', cred); pi.src = s.pfoto; pi.alt = s.prod;
    set('[data-f="n"]', 'Nº ' + s.n); set('[data-f="raza"]', s.raza); set('[data-f="prod"]', s.prod); set('[data-f="desc"]', s.desc);
    set('[data-f="para"]', 'Pedido de la casa para ' + s.raza.toLowerCase());
    chapas.forEach((c, j) => c.setAttribute('aria-pressed', j === act ? 'true' : 'false'));
    if (grabar && !reduce) { cred.classList.remove('graba'); void cred.offsetWidth; cred.classList.add('graba'); }
  }
  chapas.forEach((c, j) => c.addEventListener('click', () => mostrar(j)));
  let x0 = null, movido = false;
  cred.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; x0 = e.clientX; movido = false; });
  cred.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 12) movido = true; });
  cred.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (movido && Math.abs(dx) > 40) mostrar(act + (dx < 0 ? 1 : -1)); else if (!movido) cred.classList.toggle('dada'); });
  cred.addEventListener('pointercancel', () => { x0 = null; });
  cred.addEventListener('dragstart', e => e.preventDefault());
  cred.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === cred) { e.preventDefault(); cred.classList.toggle('dada'); }
    if (e.key === 'ArrowRight') mostrar(act + 1); if (e.key === 'ArrowLeft') mostrar(act - 1);
  });
  $('.cr-volver', cred).addEventListener('click', e => { e.stopPropagation(); cred.classList.remove('dada'); });
  $('[data-ver-carta]', cred).addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); irAProducto(SOCIOS[act].id); });
  mostrar(0, false);
  const wow = $('.wow');
  new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { wow.classList.add('visto'); setTimeout(() => cred.classList.add('graba'), 300); o.disconnect(); } }), { threshold: 0.18 }).observe(wow);
})();

/* ---------- mapa: dos sedes ---------- */
(function () {
  const mapa = $('[data-kit-mapa]'); let pendiente = null;
  const ir = (id) => { const s = SEDES[id]; const api = mapa.__kitMapa; if (api) api.irA({ lat: s.lat, lng: s.lng, nombre: `KROP · ${s.nombre}`, direccion: s.direccion, destino: s.destino }); else pendiente = id; };
  document.addEventListener('kit:mapa', () => { if (pendiente) { const p = pendiente; pendiente = null; setTimeout(() => ir(p), 50); } });
  $$('[data-mapa-sede]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.mapaSede;
    $$('[data-mapa-sede]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-mapa-info]').forEach(x => { x.hidden = x.dataset.mapaInfo !== id; });
    ir(id);
  }));
})();

/* ---------- visor de fotos del muro ---------- */
(function () {
  const visor = $('#visor'); const img = $('img', visor); const cap = $('figcaption', visor);
  const fotos = $$('.sticker img'); let i = 0, abierto = false;
  const pintar = () => { img.src = fotos[i].currentSrc || fotos[i].src; img.alt = fotos[i].alt; cap.textContent = fotos[i].alt; };
  const abrir = (k) => { i = k; pintar(); visor.hidden = false; requestAnimationFrame(() => visor.classList.add('abierto')); abierto = true; bloquear(true); $('.v-cerrar', visor).focus(); };
  const cerrar = () => { visor.classList.remove('abierto'); abierto = false; bloquear(false); setTimeout(() => { visor.hidden = true; }, 300); };
  $$('.sticker').forEach((s, k) => s.addEventListener('click', () => abrir(k)));
  $('.v-cerrar', visor).addEventListener('click', cerrar);
  $('.v-prev', visor).addEventListener('click', () => { i = (i - 1 + fotos.length) % fotos.length; pintar(); });
  $('.v-next', visor).addEventListener('click', () => { i = (i + 1) % fotos.length; pintar(); });
  visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'FIGURE') cerrar(); });
  addEventListener('keydown', e => {
    if (abierto) { if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') $('.v-next', visor).click(); if (e.key === 'ArrowLeft') $('.v-prev', visor).click(); }
    else if (e.key === 'Escape' && !menu.hidden) cerrarMenu();
  });
})();

window.__krop = { kit };

/* ---------- arrastre con mouse en las filas deslizables ---------- */
function arrastrable(el) {
  let x0 = 0, s0 = 0, activo = false, movido = false;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || el.scrollWidth <= el.clientWidth + 2) return;
    activo = true; movido = false; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = 'none'; el.style.cursor = 'grabbing';
  });
  addEventListener('pointermove', e => {
    if (!activo) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) movido = true;
    el.scrollLeft = s0 - dx; e.preventDefault();
  });
  addEventListener('pointerup', () => {
    if (!activo) return; activo = false; el.style.cursor = '';
    const snap = getComputedStyle(el).getPropertyValue('--snap') || ''; el.style.scrollSnapType = snap;
  });
  el.addEventListener('click', e => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  el.addEventListener('dragstart', e => e.preventDefault());
}
function montarArrastre() { $$('.carta-sec .kit-carta__panel, .sedes-fila, .muro').forEach(el => { if (!el.dataset.arr) { el.dataset.arr = '1'; arrastrable(el); } }); }
montarArrastre(); document.addEventListener('kit:carta', montarArrastre);
