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

/* ---------- intro: el logo se graba en la arcilla ---------- */
const intro = $('#intro');
function terminarIntro() {
  root.classList.add('listo'); document.body.classList.remove('bloqueado');
  if (intro) { intro.classList.add('fin'); setTimeout(() => intro.remove(), 700); }
}
(function correrIntro() {
  if (!root.classList.contains('con-intro') || !intro) { root.classList.add('listo'); return; }
  document.body.classList.add('bloqueado');
  const k = $('.i-krop', intro); const movil = innerWidth < 768;
  Promise.race([
    Promise.all([document.fonts.ready, ...$$('[data-hero-img]').map(i => i.decode ? i.decode().catch(() => {}) : 0)]),
    new Promise(r => setTimeout(r, 2400)),
  ]).then(() => {
    intro.style.setProperty('--ancho', k.offsetWidth + 'px');
    requestAnimationFrame(() => intro.classList.add('grabando'));
    setTimeout(() => intro.classList.add('firmado'), movil ? 850 : 1050);
    setTimeout(() => {
      const dest = $('[data-intro-destino]'); intro.classList.add('cerrando');
      if (dest) { const r = dest.getBoundingClientRect(); intro.style.clipPath = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${dest.dataset.introRadio || '24px'})`; }
      setTimeout(terminarIntro, movil ? 520 : 650);
    }, movil ? 1300 : 1700);
  });
})();

/* ---------- hero: la taza que no para ---------- */
(function () {
  const taza = $('.hb-taza'); const imgs = $$('img', taza); const cont = $('.hb-cont'); let i = 0;
  imgs[0].classList.add('ve');
  if (reduce) return;
  const cargar = () => imgs.forEach(im => { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
  addEventListener('load', () => setTimeout(cargar, 600));
  setInterval(() => {
    if (document.hidden) return;
    const k = (i + 1) % imgs.length; if (imgs[k].dataset.src || !imgs[k].complete) return;
    imgs[i].classList.remove('ve'); i = k; imgs[i].classList.add('ve');
    cont.textContent = `TAZA ${String(i + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
  }, 700);
})();

window.KROP_SEDES = SEDES;
})();
