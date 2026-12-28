// KROP · arranque: estado en vivo, intro y hero (sin esperar al kit)
(function(){
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEDES = {
  canitas: { nombre: 'Las Cañitas', lat: -34.5648287, lng: -58.4366539, direccion: 'Migueletes 1041, Las Cañitas', destino: 'KROP CAFE Cañitas, Migueletes 1041',
    horario: { 0: ['9:30', '19:00'], 1: ['8:00', '20:00'], 2: ['8:00', '20:00'], 3: ['8:00', '20:00'], 4: ['8:00', '20:00'], 5: ['8:00', '20:00'], 6: ['9:00', '20:00'] } },
  viaviva: { nombre: 'ViaViva', lat: -34.5561306, lng: -58.4534763, direccion: '11 de Septiembre de 1888 2387, Paseo ViaViva', destino: 'KROP CAFE VIAVIVA', horario: null },
};

/* ---------- estado en vivo ---------- */
function ahoraBA() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.find(x => x.type === 'weekday').value];
  return { d, min: (+p.find(x => x.type === 'hour').value % 24) * 60 + +p.find(x => x.type === 'minute').value };
}
const aMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
function estado(h) {
  const { d, min } = ahoraBA(); const [a, c] = h[d];
  if (min >= aMin(a) && min < aMin(c)) return { abierto: true, txt: `Abierto hasta las ${c} hs` };
  const antes = min < aMin(a);
  return { abierto: false, txt: `Cerrado · abre ${antes ? 'hoy' : 'mañana'} a las ${antes ? a : h[(d + 1) % 7][0]} hs` };
}
function pintarEstados() {
  $$('[data-estado]').forEach(el => { const s = SEDES[el.dataset.estado]; if (!s?.horario) return; const e = estado(s.horario); el.textContent = e.txt; el.classList.add('estado'); el.classList.toggle('cerrado', !e.abierto); });
}
pintarEstados(); setInterval(pintarEstados, 60000);

/* ---------- intro: el logo se graba y la arcilla toma la forma del vaso ---------- */
const intro = $('#intro');
const esperar = ms => new Promise(r => setTimeout(r, ms));
// misma silueta que #forma-taza, en píxeles; con el recuadro completo da la pantalla entera
function silueta(x, y, w, h, f) {
  const p = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * h).toFixed(1)}`;
  const v = (vaso, pantalla) => pantalla + (vaso - pantalla) * f;
  return `path("M${p(v(.02, 0), 0)} L${p(v(.98, 1), 0)} Q${p(1, 0)} ${p(v(.995, 1), v(.03, 0))} L${p(v(.88, 1), v(.93, 1))} Q${p(v(.87, 1), 1)} ${p(v(.8, 1), 1)} L${p(v(.2, 0), 1)} Q${p(v(.13, 0), 1)} ${p(v(.12, 0), v(.93, 1))} L${p(v(.005, 0), v(.03, 0))} Q${p(0, 0)} ${p(v(.02, 0), 0)} Z")`;
}
const frenar = e => e.preventDefault();
let introLista;
const finIntro = new Promise(r => { introLista = r; });
(async function correrIntro() {
  if (!root.classList.contains('con-intro') || !intro) { root.classList.add('listo'); introLista(); return; }
  ['wheel', 'touchmove'].forEach(t => intro.addEventListener(t, frenar, { passive: false }));
  try {
    const k = $('.i-krop', intro), dest = $('[data-intro-destino]'), movil = innerWidth < 768;
    await Promise.race([Promise.all([document.fonts.ready, $('[data-hero-img]').decode().catch(() => {})]), esperar(2400)]);
    intro.style.setProperty('--ancho', k.offsetWidth + 'px');
    requestAnimationFrame(() => intro.classList.add('grabando'));
    await esperar(movil ? 800 : 1000); intro.classList.add('firmado');
    await esperar(movil ? 450 : 650); intro.classList.add('cerrando');
    await esperar(160);
    const r = dest.getBoundingClientRect(), W = intro.clientWidth, H = intro.clientHeight;
    const op = { easing: 'cubic-bezier(.65,0,.15,1)', fill: 'forwards' };
    await intro.animate({ clipPath: [silueta(0, 0, W, H, 0), silueta(r.left, r.top, r.width, r.height, 1)] }, { ...op, duration: movil ? 620 : 760 }).finished;
    root.classList.add('listo');               // KROP y los textos entran mientras la arcilla deja ver la foto
    await intro.animate({ opacity: [1, 0] }, { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished;
  } catch (e) { /* sin soporte: se abre directo */ }
  root.classList.add('listo'); intro.remove(); introLista();
})();

/* ---------- hero: la taza que no para (fundido entre tazas alineadas) ---------- */
(async function () {
  const taza = $('.hb-taza'), imgs = $$('img', taza), cont = $('.hb-cont'); let i = 0, aLaVista = true;
  if (reduce) return;
  new IntersectionObserver(es => { aLaVista = es[0].isIntersecting; }).observe(taza);
  await finIntro;
  for (;;) {
    const k = (i + 1) % imgs.length, sig = imgs[k];
    if (sig.dataset.src) { sig.src = sig.dataset.src; sig.removeAttribute('data-src'); }
    const [ok] = await Promise.all([sig.decode().then(() => true, () => false), esperar(2600)]);
    if (!ok) { sig.remove(); imgs.splice(k, 1); if (k < i) i--; if (imgs.length < 2) return; continue; }
    while (document.hidden || !aLaVista) await esperar(400);
    imgs.forEach(im => im.classList.remove('antes'));
    imgs[i].classList.replace('ve', 'antes'); sig.classList.add('ve'); i = k;
    cont.textContent = `TAZA ${String(i + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
  }
})();

window.KROP_SEDES = SEDES;
})();
