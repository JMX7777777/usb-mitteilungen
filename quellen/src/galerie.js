// Galerie über den ganzen Schirm: scrollen oder suchen, antippen, einfügen
import { FIGUREN, GRUPPEN } from './figuren.js';
import { DEKO, BILDRAHMEN } from './deko.js';
import { FOTORAHMEN, gerahmt, rahmenHoehe, LUFT } from './rahmen.js';
import { figur } from './schriftzug.js';

export const formName = k => (FIGUREN[k] ?? DEKO[k] ?? BILDRAHMEN[k])?.[0];
export const istBunt = k => k.startsWith('b-');
const glatt = s => s.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
const FOTO = 'Rahmen für Fotos', RUND = 'Rahmen um das ganze Bild';

function musterfoto() {
  const c = new OffscreenCanvas(480, 600), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 300, 600);
  g.addColorStop(0, '#5AA9FF'); g.addColorStop(1, '#FF9CC2'); x.fillStyle = g; x.fillRect(0, 0, 480, 600);
  x.fillStyle = '#FFE59A'; x.beginPath(); x.arc(240, 220, 80, 0, 7); x.fill();
  x.fillStyle = '#4B3FA8'; x.beginPath(); x.moveTo(0, 470); x.lineTo(170, 290); x.lineTo(300, 430); x.lineTo(380, 350); x.lineTo(480, 460); x.lineTo(480, 600); x.lineTo(0, 600); x.fill();
  return c;
}

// nurRahmen: Rahmen eines vorhandenen Fotos wählen (jetzt = bisheriger). Sonst Figuren und Rahmen einfügen.
export function oeffneGalerie({ el, zeichen, start, nurRahmen = false, jetzt = '', foto, farbe, fertig }) {
  const gewaehlt = new Set(nurRahmen ? [jetzt] : []), muster = foto ?? musterfoto(), vorher = document.activeElement;
  const eintraege = Object.entries(FOTORAHMEN).map(([k, d]) => ({ k, art: 'foto', name: d[0], worte: d[1] }));
  const gruppen = nurRahmen ? [[FOTO, [{ k: '', art: 'foto', name: 'Ohne Rahmen', worte: '' }, ...eintraege]]]
    : [...Object.entries(GRUPPEN).map(([n, l]) => [n, l.map(k => ({ k, art: 'figur', name: FIGUREN[k][0], worte: FIGUREN[k][1] }))]),
      ['Deko', Object.entries(DEKO).map(([k, d]) => ({ k, art: 'figur', name: d[0], worte: d[1], mass: [d[2], d[3]] }))],
      [FOTO, eintraege], [RUND, Object.entries(BILDRAHMEN).map(([k, d]) => ({ k, art: 'rund', name: d[0], worte: d[1], mass: [1840, 1000] }))]];

  function male(c, e) {
    const b = c.width = c.clientWidth * Math.min(2, devicePixelRatio || 1), h = c.height = c.clientHeight * Math.min(2, devicePixelRatio || 1), x = c.getContext('2d');
    let q, r = 0;
    if (e.art === 'foto') { if (!e.k) { q = muster; } else { q = gerahmt(muster, e.k, { b: 330, h: rahmenHoehe(e.k, 330, muster), akzent: farbe, notiz: 'Sommerfest' }); r = LUFT - 30; } }
    else if (e.art === 'rund') { q = figur(e.k, 1840, 1000, farbe).bild; }
    else { const m = e.mass ?? [1, 1], f = Math.min(b / m[0], h / m[1]) * 0.94; q = figur(e.k, Math.max(8, m[0] * f), Math.max(8, m[1] * f), farbe).bild; r = 24; }
    const w = q.width - 2 * r, v = q.height - 2 * r, f = Math.min(b / w, h / v);
    x.drawImage(q, r, r, w, v, (b - w * f) / 2, (h - v * f) / 2, w * f, v * f);
  }
  const zu = new Map(), kacheln = [];
  const liste = el('div', { className: 'galerieliste' });
  // Nur malen, was gerade in der Nähe ist; der Rest gibt seinen Speicher wieder frei
  const waechter = new IntersectionObserver(l => { for (const { target, isIntersecting } of l) { if (!isIntersecting) target.width = target.height = 0; else if (!target.width) male(target, zu.get(target)); } }, { root: liste, rootMargin: '250px 0px' });
  const leer = el('p', { className: 'hinweis', hidden: true }, 'Nichts gefunden. Versuch es mit einem anderen Wort.');
  const abschnitte = gruppen.map(([name, l]) => {
    const kopf = el('h3', {}, name), raster = el('div', { className: `figuren${l[0].art === 'figur' ? '' : ' gross'}` });
    for (const e of l) {
      const c = el('canvas', { width: 0, height: 0 }), k = el('button', { className: 'fig', 'aria-label': e.name, title: e.name, 'aria-pressed': gewaehlt.has(e.k), onclick: () => tippe(e) }, c, ...(e.art === 'figur' ? [] : [el('span', {}, e.name)]));
      zu.set(c, e); waechter.observe(c); kacheln.push({ e, k, such: glatt(`${e.name} ${e.worte} ${name}`) }); raster.append(k);
    }
    const s = el('section', {}, kopf, raster);
    return { name, s, kopf };
  });
  liste.append(...abschnitte.map(a => a.s), leer, el('p', { className: 'hinweis' }, 'Alle Figuren und Rahmen sind kostenlos und auch kommerziell nutzbar.'));
  const springe = name => { suche.value = ''; filtere(); const a = abschnitte.find(a => a.name === name); liste.scrollTop += a.s.getBoundingClientRect().top - liste.getBoundingClientRect().top; };
  const suche = el('input', { type: 'search', placeholder: nurRahmen ? 'Suchen' : 'Suchen, zum Beispiel Taube', 'aria-label': 'Suchen', oninput: () => { filtere(); liste.scrollTop = 0; } });
  // Bunte Figuren behalten ihre Farben, alles Einfarbige lässt sich umfärben
  let farben = 'Alle';
  const passt = e => farben === 'Alle' || (e.art !== 'foto' && istBunt(e.k) === (farben === 'Bunt'));
  const schalter = ['Alle', 'Bunt', 'Einfarbig'].map(n => el('button', { 'aria-pressed': n === farben, onclick: () => { farben = n; for (const s of schalter) s.setAttribute('aria-pressed', s.textContent === n); filtere(); liste.scrollTop = 0; } }, n));
  function filtere() {
    const w = glatt(suche.value).split(/\s+/).filter(Boolean);
    for (const { e, k, such } of kacheln) k.hidden = !passt(e) || !w.every(x => such.includes(x));
    for (const a of abschnitte) { a.s.hidden = !a.s.querySelector('.fig:not([hidden])'); if (a.chip) a.chip.hidden = !kacheln.some(({ e, k }) => passt(e) && a.s.contains(k)); }
    leer.hidden = kacheln.some(({ k }) => !k.hidden);
  }
  const los = el('button', { className: 'haupt', onclick: nimm });
  const datei = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { const l = [...datei.files]; if (l.length) schliesse({ rahmen: [...gewaehlt][0], fotos: l }); } });
  const istFoto = k => Object.hasOwn(FOTORAHMEN, k);
  function tippe(e) {
    if (nurRahmen) { gewaehlt.clear(); gewaehlt.add(e.k); }
    else if (gewaehlt.has(e.k)) gewaehlt.delete(e.k);
    else { if (e.art === 'foto' || [...gewaehlt].some(istFoto)) gewaehlt.clear(); gewaehlt.add(e.k); }
    zeige();
  }
  function zeige() {
    for (const { e, k } of kacheln) k.setAttribute('aria-pressed', gewaehlt.has(e.k));
    const n = gewaehlt.size, fotos = !nurRahmen && [...gewaehlt].some(istFoto);
    los.textContent = nurRahmen ? 'Übernehmen' : fotos ? 'Fotos auswählen' : n > 1 ? `${n} Figuren einfügen` : 'Einfügen';
    los.disabled = !n;
  }
  function nimm() { if (nurRahmen) schliesse({ rahmen: [...gewaehlt][0] }); else if ([...gewaehlt].some(istFoto)) datei.click(); else schliesse({ formen: [...gewaehlt] }); }
  function schliesse(ergebnis) { waechter.disconnect(); removeEventListener('keydown', taste, true); fenster.remove(); vorher?.focus?.(); if (ergebnis) fertig(ergebnis); }
  const taste = e => {
    if (e.key === 'Escape') { e.preventDefault(); schliesse(); }
    if (e.key === 'Tab') { const l = [...fenster.querySelectorAll('button:not([disabled]):not([hidden]), input:not([hidden])')].filter(x => x.offsetParent), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } }
    e.stopPropagation();
  };
  const fenster = el('div', { className: 'galerie', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Galerie', tabIndex: -1 },
    el('div', { className: 'galeriekopf' }, suche, el('button', { 'aria-label': 'Schließen', onclick: () => schliesse() }, zeichen('<path d="M6 6l12 12M18 6 6 18"/>'))),
    ...(nurRahmen ? [] : [el('div', { className: 'schalter', role: 'group', 'aria-label': 'Farben' }, ...schalter), el('div', { className: 'chips' }, ...abschnitte.map(a => a.chip = el('button', { onclick: () => springe(a.name) }, a.name)))]),
    liste, datei, el('div', { className: 'galeriefuss' }, los));
  document.body.append(fenster); zeige(); fenster.focus(); addEventListener('keydown', taste, true);
  if (start) springe(start);
}
export const START_RAHMEN = FOTO;
