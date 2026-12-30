import { LOOKS, lookAnwenden, istLook, standardZustand, neuesThema, zeitplan, ARTEN, FARBWELTEN, SEITEN as SPALTE, PLAETZE, PLAETZE_KARTEN, SCHRIFTEN, EFFEKTE, STILE, FORMEN, HINTERGRUENDE, QUELLEN, BEWEGUNGEN, TEXTBEWEGUNGEN, AUFTRITTE, TEXTAUFTRITTE, stilVon, neueId, farbwelt, PLATZHALTER } from './modell.js';
import { zeichne, pruefeTexte } from './zeichnen.js';
import { ladeBilder, raeumeAuf, ladeSchrift } from './bilder.js';
import { ladeStand, sichereStand, alsDatei, ausDatei, fotoAufnehmen, logoAufnehmen, bildAufnehmen, schriftAufnehmen, filmAufnehmen } from './speicher.js';
import { griffe, festhalten, skaliere, nameVon } from './griffe.js';
import { zoom } from './zoom.js';
import { oeffneGalerie, formName, istBunt, START_RAHMEN } from './galerie.js';
import { FOTORAHMEN, rahmenHoehe } from './rahmen.js';
import { DEKO } from './deko.js';
import { familie } from './schriftzug.js';
import { malHintergrund } from './hintergrund.js';
import { erstelleVideo, speichereIn, kannVideo, KEIN_VIDEO } from './video.js';

const $ = s => document.querySelector(s);
const ctx = $('#leinwand').getContext('2d', { alpha: false });
const bilder = new Map();
let z, gewaehlt, reiter = 'Thema', plan, sicht, start = null, exportiert = null, ungespeichert = false, einbau = null;
let ohneRegler = false, probe = null, auswahl = null, orte = [], ebenen = []; // im Bild gewähltes Teil und wo gerade alles liegt

function el(art, eigenschaften = {}, ...kinder) {
  const e = document.createElement(art);
  for (const [k, w] of Object.entries(eigenschaften)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), w);
    else if (k in e && k !== 'list') e[k] = w;
    else e.setAttribute(k, w);
  }
  e.append(...kinder);
  return e;
}
const zeichen = pfad => { const s = el('span'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${pfad}</svg>`; return s.firstChild; };
const ZEICHEN = {
  gruppe: '<path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4"/><rect x="7" y="7" width="6" height="6" rx="1"/><path d="M16 11h1v6h-6v-1"/>',
  loesen: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="m15 5 4 4M19 5l-4 4"/>',
  galerie: '<circle cx="7" cy="7" r="4"/><path d="m17 3 1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4zM3 14h8v7H3zM17 21l-3.5-3.6a2 2 0 0 1 3.5-2.2 2 2 0 0 1 3.5 2.2z"/>',
  rahmen: '<path d="M4 3h16v18H4zM7 6h10v9H7z"/>',
  auf: '<path d="m6 15 6-6 6 6"/>', ab: '<path d="m6 9 6 6 6-6"/>',
  an: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  aus: '<path d="M4 4l16 16M9 5.500A9 9 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.600M6 7.500A17 17 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4-1"/>',
};
Object.assign(ZEICHEN, {
  play: '<path d="M7 4.500v15l13-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  Thema: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10h10M7 14h6"/>', Ebenen: '<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>',
  Aussehen: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>', Gemeinde: '<path d="M4 21V10l8-6 8 6v11zM9.500 21v-6h5v6"/>', Video: '<rect x="2.500" y="6" width="13" height="12" rx="3"/><path d="m15.500 11 6-3.500v9l-6-3.500"/>',
  wuerfel: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.800"/>',
  foto: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 18 5.500-5 4 3.500 2.500-2 4 3.500"/>', grund: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 14c3-3 6-3 9 0s6 3 9 0M3 9c3-3 6-3 9 0s6 3 9 0"/>', schrift: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
  kreis: '<circle cx="12" cy="12" r="8"/>', rechteck: '<rect x="4" y="6" width="16" height="12" rx="2"/>', linie: '<path d="M4 12h16"/>', pfeil: '<path d="M4 12h16M14 6l6 6-6 6"/>', herz: '<path d="M12 20S4 15 4 9.300A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 1.800C20 15 12 20 12 20z"/>', stern: '<path d="m12 3 2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>', sprechblase: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',
});
ZEICHEN.muell = '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>';
const kachel = (bild, name, tun, mehr = {}) => el('button', { className: 'kachel', onclick: tun, ...mehr }, zeichen(bild), el('span', {}, name));
const thema = () => z.themen.find(t => t.id === gewaehlt);
const melde = text => { $('#meldung').textContent = text; };
const datum = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---- Speichern ----
let uhr = null, schreibt = 0, gesperrt = false;
let dauerhaft = false;
async function speichern() {
  clearTimeout(uhr); uhr = null;
  if (gesperrt) return;
  schreibt++;
  // Der Browser soll die Ansagen nicht von selbst wegräumen
  if (!dauerhaft) { dauerhaft = true; navigator.storage?.persist?.().catch(() => {}); }
  try { await sichereStand(z); } catch { melde('Speichern im Browser klappt nicht. Bitte oben auf „Sichern“ klicken.'); }
  schreibt--;
}
// Beim Verlassen eines Feldes und beim Wegklicken sofort sichern
addEventListener('change', () => { if (uhr) speichern(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && uhr) speichern(); });
addEventListener('beforeunload', e => {
  if (uhr) speichern();
  if (exportiert || schreibt || ungespeichert) e.preventDefault();
});

// Nur ein Fenster darf bearbeiten, sonst überschreiben sich zwei gegenseitig
function einzigesFenster() {
  if (!navigator.locks) return Promise.resolve(true);
  return new Promise(ok => {
    navigator.locks.request('ansagen-werkzeug', { signal: AbortSignal.timeout(1500) }, () => { ok(true); return new Promise(() => {}); })
      .catch(e => ok(e.name !== 'TimeoutError' && e.name !== 'AbortError'));
  });
}

// ---- Vorschau ----
let laeuft = false, nochmal = false;
async function aktualisiere() {
  if (laeuft) { nochmal = true; return; }
  laeuft = true;
  let neu;
  do {
    nochmal = false;
    // Beim Abspielen der ganze Ablauf, sonst nur das gewählte Thema, auch wenn es ausgeblendet ist
    neu = start === null && thema() ? { ...z, themen: [{ ...thema(), sichtbar: true }] } : z;
    await ladeBilder(neu, bilder);
  } while (nochmal);
  laeuft = false;
  sicht = neu;
  plan = zeitplan(neu);
  // Kommt ein Bild eines Hintergrundvideos später an, die stehende Vorschau neu malen
  for (const b of bilder.values()) if (b.nimm) b.neu = () => { if (start === null && probe === null) male(); };
  male();
  raeumeAuf(neu, bilder);
  // Ein neues Teil hat erst jetzt eine Lage, vorher fehlten seine Regler
  if (ebenenOffen() && $('#ebenen') && !$('#ebenen').contains(document.activeElement)) zeigeEbenen();
  if (ohneRegler && orte.some(o => o.key === auswahl)) { zeigeFelder(); if (extraVon(auswahl)?.text !== undefined) $('#felder input').select(); }
}
function male() {
  // Kurze Probe einer Bewegung: beginnt mit dem Übergang, damit der Auftritt zu sehen ist
  if (probe !== null && performance.now() - probe > 5500) probe = null;
  const t = start !== null ? (performance.now() - start) / 1000 : probe !== null ? plan.dauer - 0.8 + (performance.now() - probe) / 1000 : Math.min(3, plan.dauer / 2);
  const still = start === null && probe === null, e = zeichne(ctx, sicht, plan, bilder, t, { still }), { zuKlein } = e;
  ebenen = e.ebenen;
  if (still) orte = e.orte;
  anfassen.zeige(orte, auswahl, still);
  $('#warnung').textContent = zuKlein.length ? `Bitte kürzen oder prüfen: ${zuKlein.join(', ')}` : '';
}
(function takt() {
  requestAnimationFrame(takt);
  if ((start !== null || probe !== null) && plan && !exportiert) male();
})();

// ---- Rückgängig ----
// Fotos sind lange Texte; sie werden nur verwiesen, nicht kopiert
const kopie = o => Array.isArray(o) ? o.map(kopie) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, w]) => [k, kopie(w)])) : o;
const frueher = [], spaeter = [];
let letzter = null, wann = -1e9;
// Jeder neue Klick oder Griff beginnt einen eigenen Schritt
for (const a of ['pointerdown', 'click']) addEventListener(a, () => { wann = -1e9; }, true);
function merke() {
  // Schnelle Folgen, etwa beim Tippen oder Ziehen, zählen als ein Schritt
  if (performance.now() - wann > 700) { frueher.push(letzter); if (frueher.length > 80) frueher.shift(); }
  wann = performance.now(); spaeter.length = 0; letzter = kopie(z);
  zeigeSchritte();
}
function zeigeSchritte() { $('#zurueck').disabled = !frueher.length; $('#vor').disabled = !spaeter.length; }
function schritt(von, nach) {
  if (!von.length) return;
  nach.push(letzter);
  letzter = von.pop(); z = kopie(letzter); wann = -1e9;
  if (!z.themen.some(t => t.id === gewaehlt)) gewaehlt = z.themen[0]?.id;
  zeigeListe(); zeigeFelder(); zeigeSchritte();
  geaendert(false);
}
// Die Ansicht vergrößern. War beim zweiten Finger schon ein Teil verschoben, kommt es zurück.
let vorFinger = null;
addEventListener('pointerdown', e => { if (e.isPrimary) vorFinger = auswahl; }, true);
const lupe = zoom({
  buehne: $('#buehne'), leinwand: $('#leinwand'), minus: $('#kleiner'), plus: $('#groesser'), stand: $('#ganz'),
  abbruch: () => { if (anfassen.abbruch()) { schritt(frueher, spaeter); spaeter.pop(); zeigeSchritte(); } if (auswahl !== vorFinger) waehleTeil(vorFinger); },
});
$('#zurueck').onclick = () => schritt(frueher, spaeter);
$('#vor').onclick = () => schritt(spaeter, frueher);
addEventListener('keydown', e => {
  if (!$('#export').hidden) return;
  if (e.key === 'Escape' && (auswahl || mehrere)) return waehleTeil(null);
  if (e.target.matches?.('input:not([type=range])')) return;
  if ((e.key === 'Delete' || e.key === 'Backspace') && auswahl && auswahl !== 'grund' && !$('.tour')) { e.preventDefault(); return inGruppe(auswahl) ? loescheGruppe(auswahl) : loesche(auswahl); }
  if (!(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k === 'g' && thema() && !$('.tour')) { e.preventDefault(); if (e.shiftKey) { if (auswahl) loeseAuf(auswahl); } else if (mehrere) gruppiere(); else sammle(auswahl === 'grund' ? null : auswahl); return; }
  if (k === 'z' || k === 'y') { e.preventDefault(); k === 'y' || e.shiftKey ? schritt(spaeter, frueher) : schritt(frueher, spaeter); }
});

// ---- Anfassen im Bild ----
const extraVon = key => key?.startsWith('e') ? thema()?.extra.find(e => 'e' + e.id === key) : null;
const alleKeys = ['logo', 'gname', 'gort', 'spalte'], GEMEINDE = { gname: 'name', gort: 'ort' };
const teileVon = key => alleKeys.includes(key) ? z.teile : thema().teile;
const setzeTeil = (key, werte) => { const alle = teileVon(key); alle[key] = { ...alle[key], ...werte }; };
const anfassen = griffe({
  leinwand: $('#leinwand'), ebene: $('#ebene'), name: o => nameVon(o, extraVon(o.key)),
  waehle: (key, schreiben) => { if (key !== null || auswahl !== 'grund') waehleTeil(key); if (schreiben) $('#felder input:not([type])')?.select(); },
  setze: (o, werte) => { setzeTeil(o.key, werte); geaendert(); },
  gruppe: key => gruppeVon(key), mehr: () => mehrere, umschalte: key => umschalten(key),
  setzeViele: l => { for (const [o, werte] of l) setzeTeil(o.key, werte); geaendert(); },
  fertig: () => zeigeFelder(),
});
// ---- Gruppen ----
// Was in allen Themen steht (Logo, Name, Ort, Spalte), hat eigene Gruppen; mit Teilen eines Themas lässt es sich nicht mischen
let mehrere = null;
const gruppenVon = key => alleKeys.includes(key) ? z.gruppen : thema()?.gruppen ?? [];
const gruppeVon = key => key ? gruppenVon(key).find(g => g.includes(key)) ?? null : null;
const inGruppe = key => { const g = gruppeVon(key), n = g ? orte.filter(o => g.includes(o.key)).length : 0; return n > 1 ? n : 0; };
function sammle(key) {
  if (start !== null) spiele(false);
  waehleTeil(null);
  mehrere = new Set(key ? gruppeVon(key) ?? [key] : []);
  zeigeFelder(); male();
}
const passtDazu = key => !mehrere?.size || alleKeys.includes(key) === alleKeys.includes([...mehrere][0]);
function umschalten(key) {
  if (!mehrere) sammle(auswahl);
  if (!passtDazu(key)) return melde('Logo, Name, Ort und Spalte stehen in allen Themen. Sie lassen sich nur miteinander gruppieren.');
  melde('');
  const da = mehrere.has(key);
  for (const k of gruppeVon(key) ?? [key]) da ? mehrere.delete(k) : mehrere.add(k);
  zeigeFelder(); male();
}
function gruppiere() {
  const keys = [...mehrere].filter(k => orte.some(o => o.key === k));
  if (keys.length < 2) return;
  const alle = gruppenVon(keys[0]);
  alle.splice(0, alle.length, ...alle.filter(g => !g.some(k => keys.includes(k))), keys);
  waehleTeil(keys[0]); geaendert();
}
function loeseAuf(key) {
  const alle = gruppenVon(key), g = gruppeVon(key);
  if (!g) return;
  alle.splice(alle.indexOf(g), 1);
  zeigeFelder(); geaendert();
}
function sammelSeite() {
  const n = mehrere.size;
  return [el('div', { className: 'teilkopf' }, el('strong', {}, 'Mehrere auswählen'), el('button', { onclick: () => waehleTeil(null) }, 'Abbrechen')),
    el('p', { className: 'hinweis oben' }, 'Tippe im Bild oder hier alles an, was zusammengehört.'),
    el('button', { className: 'haupt breit abstand', disabled: n < 2, onclick: gruppiere }, n < 2 ? 'Teile gruppieren' : `${n} Teile gruppieren`),
    el('div', { className: 'auswahlliste' }, ...[...ebenen].reverse().filter(e => !e.weg).map(e => { const klein = extraVon(e.key)?.text ?? unterName(e.key); return el('button', { 'aria-pressed': mehrere.has(e.key), 'aria-label': nameKey(e.key), disabled: !passtDazu(e.key), onclick: () => umschalten(e.key) }, nameKey(e.key), ...(klein ? [el('small', {}, klein)] : [])); }))];
}
// Bei Fotos und Textzeilen steckt die Nummer im Schlüssel: nach dem Löschen eines Fotos rücken die übrigen auf
function ohneInGruppen(key) {
  const alle = gruppenVon(key), nr = key.startsWith('karte') ? +key.slice(5) : -1;
  const neu = alle.map(g => g.filter(k => k !== key).map(k => nr >= 0 && k.startsWith('karte') && +k.slice(5) > nr ? 'karte' + (k.slice(5) - 1) : k)).filter(g => g.length > 1);
  alle.splice(0, alle.length, ...neu);
}
// Löschen: Eigenes verschwindet ganz, Texte werden geleert, was zu jedem Thema gehört, wird nur ausgeblendet
function loesche(key) {
  const t = thema(), extra = extraVon(key), n = nameVon({ key }, extra);
  let hinweis = '';
  if (extra) { t.extra.splice(t.extra.indexOf(extra), 1); delete t.teile[key]; ohneInGruppen(key); }
  else if (key.startsWith('karte')) { t.fotos.splice(+key.slice(5), 1); ohneInGruppen(key); }
  else if (/^z\d/.test(key)) t.zeilen[+key.slice(1)] = '';
  else if (key === 'titel' || key === 'kontakt') t[key] = '';
  else if (key === 'qr') t.link = '';
  else { setzeTeil(key, { weg: true }); hinweis = `${n} ist ausgeblendet${key === 'name' ? '' : ', in allen Themen'}. Unter „Ebenen“ holst du es mit dem Auge zurück.`; }
  probe = null; if (auswahl === key) auswahl = null;
  zeigeFelder(); geaendert();
  if (hinweis) melde(hinweis);
}
function loescheGruppe(key) {
  // Von hinten nach vorn, damit die Nummern der Fotos stimmen
  const keys = [...gruppeVon(key)].sort((a, b) => b.localeCompare(a, 'de', { numeric: true }));
  for (const k of keys) if (ebenen.some(e => e.key === k && !e.weg)) loesche(k);
  waehleTeil(null);
}
const muelleimer = (n, key, className) => el('button', { className, title: 'Löschen', 'aria-label': `${n} löschen`, onclick: e => { e.stopPropagation(); loesche(key); } }, zeichen(ZEICHEN.muell));
function waehleTeil(key) {
  probe = null; mehrere = null;
  auswahl = key;
  zeigeFelder();
  if (plan) male();
}

function geaendert(merken = true) {
  if (merken) merke();
  melde('');
  clearTimeout(uhr);
  uhr = setTimeout(speichern, 200);
  zeigeDauer();
  aktualisiere();
  kleinSpaeter();
}
function zeigeDauer() {
  $('#versteckt').hidden = !thema() || thema().sichtbar;
  const p = zeitplan(z), n = z.themen.filter(t => t.sichtbar).length;
  $('#dauer').textContent = n ? `${n} ${n === 1 ? 'Thema' : 'Themen'}, ${Math.round(p.dauer)} Sekunden` : 'Kein Thema eingeblendet';
}
function spiele(an) {
  if (an && !zeitplan(z).szenen.length) return melde('Bitte mindestens ein Thema einblenden.');
  start = an ? performance.now() : null; probe = null;
  if (an && (auswahl || mehrere)) waehleTeil(null);
  zeigeSpiel();
  aktualisiere();
}
function zeigeSpiel() {
  const an = start !== null, k = $('#spielen');
  k.setAttribute('aria-label', an ? 'Anhalten' : 'Vorschau abspielen');
  k.replaceChildren(zeichen(an ? ZEICHEN.pause : ZEICHEN.play), el('span', {}, an ? 'Anhalten' : 'Abspielen'));
}

// ---- Themenliste ----
function zeigeListe() {
  $('#liste').replaceChildren(...z.themen.map((t, i) => {
    const name = t.name.trim() || 'Ohne Namen';
    const tausche = d => e => { e.stopPropagation(); [z.themen[i], z.themen[i + d]] = [z.themen[i + d], z.themen[i]]; zeigeListe(); geaendert(); };
    const knopf = (was, bild, tun, disabled = false) => el('button', { className: 'klein', title: was, 'aria-label': `${name} ${was}`, disabled, onclick: tun }, zeichen(bild));
    return el('div', { className: `thema${t.id === gewaehlt ? ' gewaehlt' : ''}${t.sichtbar ? '' : ' aus'}`, onclick: () => waehle(t.id) },
      kleinbild(t), el('button', { className: 'name' }, name),
      knopf('nach oben', ZEICHEN.auf, tausche(-1), i === 0),
      knopf('nach unten', ZEICHEN.ab, tausche(1), i === z.themen.length - 1),
      knopf(t.sichtbar ? 'ausblenden' : 'einblenden', t.sichtbar ? ZEICHEN.an : ZEICHEN.aus, e => { e.stopPropagation(); t.sichtbar = !t.sichtbar; zeigeListe(); geaendert(); }));
  }));
}
// ---- Kleine Bilder der Themen und Looks ----
// Sie werden nacheinander in Ruhepausen gemalt, damit das Bedienen flüssig bleibt
const kleine = new Map(), gross = document.createElement('canvas'); gross.width = 1920; gross.height = 1080;
const neueKleine = () => el('canvas', { width: 256, height: 144, 'aria-hidden': 'true' });
const kurz = o => JSON.stringify(o, (_, w) => typeof w === 'string' && w.length > 200 ? w.length + w.slice(-40) : w);
function kleinbild(t) {
  if (!kleine.has(t.id)) kleine.set(t.id, { bild: neueKleine(), stand: '' });
  return kleine.get(t.id).bild;
}
const pause = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 300 }) : setTimeout(r, 40));
async function maleKlein(ziel, t) {
  const stand = { ...z, themen: [{ ...t, sichtbar: true }] }, m = new Map(bilder), vorher = new Set(m.keys());
  await ladeBilder(stand, m);
  try {
    const p = zeitplan(stand);
    zeichne(gross.getContext('2d', { alpha: false }), stand, p, m, Math.min(3, p.dauer / 2), { still: true });
    const x = ziel.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(gross, 0, 0, ziel.width, ziel.height);
  } finally { for (const [k, b] of m) if (!vorher.has(k)) b.close(); }
}
let kleinUhr = null, kleinLauf = 0;
function kleinSpaeter(ms = 450) { clearTimeout(kleinUhr); kleinUhr = setTimeout(maleKleine, ms); }
async function maleKleine() {
  const lauf = ++kleinLauf, t = thema(), rest = (({ themen, minuten, sekunden, ...r }) => r)(z), auftraege = [];
  for (const x of [...(t ? [t] : []), ...z.themen.filter(x => x !== t)]) if (kleine.has(x.id)) auftraege.push([kleine.get(x.id), x]);
  if (t && $('.looks')) LOOKS.forEach((l, i) => auftraege.push([lookBilder[i], lookAnwenden(kopie(t), l)]));
  for (const [e, x] of auftraege) {
    const { sichtbar, ...inhalt } = x, stand = kurz([rest, inhalt]);
    if (e.stand === stand) continue;
    await pause();
    if (lauf !== kleinLauf) return;
    if (start !== null || probe !== null || exportiert) return kleinSpaeter(1500);
    try { await maleKlein(e.bild, x); e.stand = stand; } catch { kleinSpaeter(800); return; }
  }
}
const lookBilder = LOOKS.map(() => ({ bild: neueKleine(), stand: '' }));
const nimmLook = l => { lookAnwenden(thema(), l); zeigeFelder(); geaendert(); probe = performance.now(); };
const looks = t => el('div', { className: 'gruppe' }, 'Looks', el('div', { className: 'looks', 'data-leiste': 'looks' },
  kachel(ZEICHEN.wuerfel, 'Überrasch mich', () => { const frei = LOOKS.filter(l => !istLook(t, l)); nimmLook(frei[Math.floor(Math.random() * frei.length)]); }, { className: 'kachel wuerfel' }),
  ...LOOKS.map((l, i) => el('button', { className: 'look', 'aria-pressed': istLook(t, l), onclick: () => nimmLook(l) }, lookBilder[i].bild, el('span', {}, l.name)))));
// Zeigt schon auf dem Knopf, wie sich etwas bewegt oder aussieht
const zeig = (klasse, schrift) => el('span', { className: `zeig ${klasse}`, 'aria-hidden': 'true', ...(schrift ? { style: `font-family:"${familie(schrift)}"` } : {}) }, 'Aa');
const mitZeig = (o, art) => Object.entries(o).map(([k, n]) => [k, n, zeig(`${art}-${k}`)]);

function waehle(id) {
  if (id !== gewaehlt) lupe.ganz();
  gewaehlt = id; reiter = 'Thema'; auswahl = null; mehrere = null; probe = null;
  if (start !== null) spiele(false);
  zeigeListe(); zeigeFelder(); zeigeDauer(); aktualisiere();
  holeThema();
}
// Auf dem Handy liegen die Themen nebeneinander: das gewählte ins Bild holen
function holeThema() {
  const chip = $('.thema.gewaehlt'), leiste = $('nav');
  if (chip && leiste.scrollWidth > leiste.clientWidth) leiste.scrollTo({ left: chip.offsetLeft - leiste.offsetLeft - 20, behavior: 'smooth' });
}

// ---- Felder ----
const feld = (name, wert, setze, mehr = {}) => el('label', {}, name, el('input', { value: wert, oninput: e => { setze(e.target.value); geaendert(); }, ...mehr }));
function wahl(name, eintraege, jetzt, setze, klasse = '') {
  return el('div', { className: 'gruppe', role: 'group', 'aria-label': name }, name, el('div', { className: `wahl ${klasse}`, 'data-leiste': name },
    ...eintraege.map(([wert, text, ...bild]) => el('button', { 'aria-pressed': wert === jetzt, onclick: () => { setze(wert); zeigeFelder(); geaendert(); } }, ...bild, text))));
}
async function nimmFotos(dateien) {
  const t = thema();
  let fehler = '';
  for (const d of dateien) { try { t.fotos.push(await fotoAufnehmen(d)); } catch (e) { fehler = e.message; } }
  zeigeFelder(); geaendert();
  melde(fehler);
}
const neutral = () => { const v = standardZustand().logo; return z.logo.name === v.name || z.logo.ort === v.ort; };
// Angebot, U.M wie eine App auf das Gerät zu legen
function einbauen() {
  if (!location.protocol.startsWith('http') || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return [];
  if (einbau) return [el('button', { className: 'breit', onclick: async () => { const e = einbau; einbau = null; await e.prompt(); zeigeFelder(); } }, 'U.M als App installieren')];
  const apfel = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return apfel ? [el('p', { className: 'hinweis' }, 'Als App benutzen: in Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.')] : [];
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); einbau = e; if (z && reiter === 'Gemeinde') zeigeFelder(); });
const quellen = () => el('details', { className: 'quellen' }, el('summary', {}, 'Kostenlose Bilder und Videos finden'),
  el('p', { className: 'hinweis' }, 'Auf der Seite herunterladen, dann hier auswählen. Dafür braucht es Internet.'),
  el('p', { className: 'gruppenname' }, 'Kostenlos, auch kommerziell nutzbar, ohne Namensnennung'),
  ...QUELLEN.map(([name, was, href]) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, name, el('small', {}, was))),
  el('p', { className: 'gruppenname' }, 'Bitte beachten'),
  el('ul', { className: 'hinweis' }, ...['Nicht nehmen: „Unsplash+“ und Anzeigen. Die kosten Geld.', 'Vorsicht bei erkennbaren Personen, Marken und Kunstwerken. Dafür kann eine eigene Erlaubnis nötig sein.', 'Bilder und Videos nicht unverändert weiterverkaufen.'].map(x => el('li', {}, x))));
const SEITEN = {
  Thema() {
    const t = thema();
    if (!t) return [el('p', { className: 'hinweis' }, 'Links ein Thema wählen oder ein neues anlegen.')];
    const dateien = el('input', { type: 'file', id: 'fotowahl', accept: 'image/*', multiple: true, hidden: true, onchange: e => nimmFotos([...e.target.files]) });
    const zeilen = el('div', { className: 'gruppe' }, 'Textzeilen (die erste wird hervorgehoben)',
      ...[0, 1, 2, 3].map(i => el('input', { value: t.zeilen[i] ?? '', 'aria-label': `Textzeile ${i + 1}`, oninput: e => { while (t.zeilen.length <= i) t.zeilen.push(''); t.zeilen[i] = e.target.value; geaendert(); } })));
    return [
      looks(t),
      feld('Titel', t.titel, w => { t.titel = w; }),
      zeilen,
      feld('Kontakt', t.kontakt, w => { t.kontakt = w; }, { placeholder: 'z. B. Anmeldung bei …' }),
      el('div', { className: 'gruppe' }, 'Fotos', el('div', { id: 'ablage',
        ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('drueber'); },
        ondragleave: e => e.currentTarget.classList.remove('drueber'),
        ondrop: e => { e.preventDefault(); e.currentTarget.classList.remove('drueber'); nimmFotos([...e.dataTransfer.files]); } },
      el('div', { id: 'fotos' }, ...t.fotos.map((f, i) => el('div', { className: 'foto' }, el('img', { src: f, alt: `Foto ${i + 1}` }),
        el('button', { 'aria-label': `Foto ${i + 1} entfernen`, onclick: () => { t.fotos.splice(i, 1); ohneInGruppen('karte' + i); zeigeFelder(); geaendert(); } }, zeichen(ZEICHEN.muell))))),
      dateien, el('button', { onclick: () => dateien.click() }, 'Fotos auswählen'), el('p', { className: 'hinweis nurmaus' }, 'oder hierher ziehen'))),
      dazu(true),
      quellen(),
      wahl('Anordnung', Object.entries(ARTEN), t.art, w => { t.art = w; if (w === 'gross') t.rahmen = ''; }),
      ...(t.fotos.length ? [el('button', { className: 'breit abstand', onclick: () => galerie({ nurRahmen: true, jetzt: t.rahmen, fertig: e => { t.rahmen = e.rahmen; if (e.rahmen && t.art === 'gross') t.art = 'collage'; zeigeFelder(); geaendert(); } }) }, `Rahmen der Fotos: ${FOTORAHMEN[t.rahmen]?.[0] ?? 'ohne'}`)] : []),
      feld('Name des Themas', t.name, w => { t.name = w; zeigeListe(); }),
      wahl('Textvariante', Object.entries(STILE).map(([k, s]) => [k, s.name, zeig('e-' + s.titel.effekt, s.titel.schrift)]), t.stil || z.stil, w => { t.stil = w; }, 'drei stile'),
      el('button', { className: 'breit abstand', onclick: () => { z.stil = t.stil || z.stil; for (const x of z.themen) x.stil = ''; geaendert(); melde('Diese Textvariante gilt jetzt für alle Themen.'); } }, 'Textvariante für alle Themen nehmen'),
      wahl('Wo steht der Text?', Object.entries(t.art === 'gross' || (t.art !== 'handy' && !t.fotos.length) ? PLAETZE : PLAETZE_KARTEN), t.platz, w => { t.platz = w; }),
      wahl('Welcher Teil der Fotos ist wichtig?', [[0.2, 'Oben'], [0.5, 'Mitte'], [0.9, 'Unten']], t.ausschnitt, w => { t.ausschnitt = w; }, 'drei'),
      feld('Link für QR-Code', t.link, w => { t.link = w; }, { placeholder: 'https://…', type: 'url' }),
      el('button', { className: 'breit abstand', onclick: () => { const n = kopie(t); n.id = 't' + neueId(); n.name += ' (Kopie)'; z.themen.splice(z.themen.indexOf(t) + 1, 0, n); waehle(n.id); geaendert(); } }, 'Thema kopieren'),
      el('button', { className: 'loeschen', onclick: () => {
        if (!confirm(`„${t.name}“ wirklich löschen?`)) return;
        const i = z.themen.indexOf(t);
        z.themen.splice(i, 1);
        waehle(z.themen[Math.min(i, z.themen.length - 1)]?.id);
        geaendert();
      } }, zeichen(ZEICHEN.muell), 'Thema löschen'),
    ];
  },
  Ebenen: () => thema() ? [
    el('p', { className: 'hinweis oben' }, 'Oben in der Liste liegt vorn. Anklicken, um eine Ebene zu bearbeiten.'),
    el('button', { className: 'breit abstand', onclick: () => sammle() }, 'Mehrere auswählen'), el('div', { id: 'ebenen' }), dazu(),
  ] : [el('p', { className: 'hinweis' }, 'Links ein Thema wählen oder ein neues anlegen.')],
  Aussehen() {
    const probe = w => el('span', { className: 'probe', style: `background:linear-gradient(120deg, ${w.grund} 20%, ${w.lichter[0]}, ${w.lichter[1]})` });
    const farbe = (name, k) => feld(name, z.farben[k], w => { z.farben[k] = w; }, { type: 'color' });
    return [
      feld('Text der Spalte', z.rechts.titel, w => { z.rechts.titel = w; }, { placeholder: 'z. B. Next Steps, Willkommen, Mach mit' }),
      wahl('Wo steht die Spalte?', Object.entries(SPALTE), z.rechts.seite, w => { z.rechts.seite = w; }, 'drei'),
      ...(z.rechts.seite === 'ohne' ? [] : [
        wahl('Breite der Spalte', [['schmal', 'Schmal'], ['normal', 'Normal'], ['breit', 'Breit']], z.rechts.breite, w => { z.rechts.breite = w; }, 'drei'),
        wahl('Pfeil unter dem Text', [[true, 'Mit Pfeil'], [false, 'Ohne Pfeil']], z.rechts.pfeil, w => { z.rechts.pfeil = w; }),
      ]),
      wahl('Farbwelt für alle Themen', [...Object.entries(FARBWELTEN).map(([k, w]) => [k, w.name, probe(w)]), ['eigene', 'Eigene Farben', probe(farbwelt({ ...z, farbwelt: 'eigene' }))]], z.farbwelt, w => { z.farbwelt = w; }),
      ...(z.farbwelt === 'eigene' ? [el('div', { className: 'farben' }, farbe('Hintergrund', 'grund'), farbe('Farbe 1', 'licht1'), farbe('Farbe 2', 'licht2'), farbe('Betonung', 'akzent')),
        el('p', { className: 'hinweis' }, 'Farben, auf denen man die Schrift schlecht lesen könnte, werden automatisch angepasst.')] : []),
    ];
  },
  Gemeinde() {
    const datei = el('input', { type: 'file', id: 'logowahl', accept: 'image/*', hidden: true, onchange: async e => {
      try { z.logo.bild = await logoAufnehmen(e.target.files[0]); zeigeFelder(); geaendert(); } catch (f) { melde(f.message); }
    } });
    return [
      ...(neutral() ? [el('p', { className: 'tipp' }, 'Hier anfangen: Name, Ort und Logo eurer Gemeinde eintragen.')] : []),
      feld('Name der Gemeinde', z.logo.name, w => { z.logo.name = w; }),
      feld('Ort', z.logo.ort, w => { z.logo.ort = w; }),
      el('p', { className: 'hinweis' }, 'Logo, Name und Ort lassen sich im Bild einzeln antippen und verschieben. Das gilt für alle Themen.'),
      el('div', { className: 'gruppe' }, 'Logo',
        ...(z.logo.bild ? [el('img', { id: 'logobild', src: z.logo.bild, alt: 'Euer Logo' })] : []),
        el('div', { className: 'wahl' }, el('button', { onclick: () => datei.click() }, z.logo.bild ? 'Logo ändern' : 'Logo auswählen'),
          ...(z.logo.bild ? [el('button', { onclick: () => { z.logo.bild = ''; zeigeFelder(); geaendert(); } }, 'Logo entfernen')] : [])), datei,
        el('p', { className: 'hinweis' }, 'Am besten ein PNG mit durchsichtigem Hintergrund. Ein schwarzes oder weißes Logo passt sich der Farbwelt an.')),
      ...einbauen(),
    ];
  },
  Video() {
    const zahl = (name, k, min, max) => feld(name, z[k], w => { if (w && Number(w) >= min && Number(w) <= max) z[k] = Number(w); },
      { type: 'number', min, max, onchange: e => { if (e.target.value) z[k] = Math.min(max, Math.max(min, Number(e.target.value))); e.target.value = z[k]; geaendert(); } });
    return [zahl('Länge des Videos in Minuten', 'minuten', 1, 120), zahl('Sekunden je Bild', 'sekunden', 4, 60),
      el('p', { className: 'hinweis' }, 'Alle eingeblendeten Themen laufen nacheinander und wiederholen sich, bis die Länge erreicht ist.')];
  },
};
// ---- Zusätzliche Teile ----
const spalteB = () => z.rechts.seite === 'ohne' ? 0 : { schmal: 360, normal: 480, breit: 600 }[z.rechts.breite];
// Freie Fläche neben der Spalte: linker Rand und Breite
const flaeche = () => [z.rechts.seite === 'links' ? spalteB() : 0, 1920 - spalteB()];
function legeTeil(mehr, lage) {
  const t = thema(), id = neueId(), [links, L] = flaeche();
  t.extra.push({ id, ...mehr });
  t.teile['e' + id] = { x: links + (L - lage.b) / 2, y: 420, ...lage };
  auswahl = 'e' + id;
}
function neuesTeil(mehr, lage) { legeTeil(mehr, lage); zeigeFelder(); geaendert(); }
function fuegeFormenEin(formen) {
  const [links, L] = flaeche(), n = formen.length;
  formen.forEach((form, i) => {
    if (form.startsWith('r-')) return legeTeil({ form }, { x: 14, y: 14, b: 1892, g: 1052, hinten: true });
    const [b, g] = DEKO[form]?.slice(2, 4) ?? [260, 260], je = Math.min(n, 4);
    legeTeil({ form }, { b, g, x: links + L * (i % 4 + 0.5) / je - b / 2, y: Math.min(1060 - g, 540 - g / 2 + (n > 4 ? (Math.floor(i / 4) - 0.5) * 280 : 0)) });
  });
  if (n > 1) auswahl = null;
  zeigeFelder(); geaendert();
}
async function fuegeFotosEin(rahmen, dateien) {
  const bilderNeu = []; let fehler = '';
  for (const d of dateien) { try { bilderNeu.push(await fotoAufnehmen(d)); } catch (e) { fehler = e.message; } }
  const n = bilderNeu.length;
  if (n) {
    // Locker verstreut wie auf einer Pinnwand
    const [links, L] = flaeche(), reihen = n < 4 ? 1 : n < 13 ? 2 : 3, spalten = Math.ceil(n / reihen), b = Math.round(Math.min(n === 1 ? 460 : 420, L / spalten * 0.8, 900 / reihen / 1.3));
    await ladeBilder({ ...z, themen: [{ ...thema(), sichtbar: true, extra: bilderNeu.map(bild => ({ bild })) }] }, bilder);
    bilderNeu.forEach((bild, i) => {
      const h = rahmenHoehe(rahmen, b, bilder.get(bild) ?? { width: 1, height: 1 }), r = Math.floor(i / spalten), inReihe = Math.min(spalten, n - r * spalten);
      legeTeil({ bild }, { b, rahmen, x: Math.round(links + L * (i % spalten + 0.5) / inReihe - b / 2), y: Math.round(1080 * (r + 0.5) / reihen - h / 2 + (i % 2 ? 18 : -18)), d: n === 1 ? -4 : [-7, 4, -3, 6, 5, -5][i % 6] });
    });
    if (n > 1) auswahl = null;
    zeigeFelder(); geaendert();
  }
  melde(fehler);
}
const galerie = mehr => oeffneGalerie({ el, zeichen, foto: bilder.get(thema().fotos[0]), farbe: farbwelt(z, thema()).akzent, ...mehr });
const einfuegen = start => galerie({ start, fertig: e => e.fotos ? fuegeFotosEin(e.rahmen, e.fotos) : fuegeFormenEin(e.formen) });
function dazu(mitGrund = false) {
  const datei = el('input', { type: 'file', id: 'bildwahl', accept: 'image/*', hidden: true, onchange: async e => {
    try { const bild = await bildAufnehmen(e.target.files[0]); neuesTeil({ bild }, { b: 420 }); } catch (f) { melde(f.message); }
  } });
  return el('div', { className: 'gruppe', role: 'group', 'aria-label': 'Hinzufügen' }, 'Hinzufügen', datei, el('div', { className: 'kacheln', 'data-leiste': 'dazu' },
    ...(mitGrund ? [kachel(ZEICHEN.grund, 'Hintergrund', () => waehleTeil('grund'), { 'aria-label': 'Hintergrund ändern' })] : []),
    kachel(ZEICHEN.schrift, 'Text', () => neuesTeil({ text: 'Neuer Text' }, { b: 600, g: 64 }), { 'aria-label': 'Textfeld hinzufügen' }),
    kachel(ZEICHEN.foto, 'Bild', () => datei.click(), { 'aria-label': 'Bild hinzufügen' }),
    kachel(ZEICHEN.galerie, 'Figuren', () => einfuegen(), { 'aria-label': 'Figuren öffnen' }),
    kachel(ZEICHEN.rahmen, 'Rahmen', () => einfuegen(START_RAHMEN), { 'aria-label': 'Rahmen öffnen' }),
    ...Object.entries(FORMEN).map(([k, n]) => kachel(ZEICHEN[k], n, () => neuesTeil({ form: k }, { b: k === 'linie' || k === 'pfeil' ? 360 : 260, g: k === 'linie' ? 60 : k === 'pfeil' ? 140 : 240, hinten: true })))));
}

// ---- Ebenen ----
const ebenenOffen = () => reiter === 'Ebenen' && !auswahl && !mehrere;
const nameKey = key => nameVon({ key }, extraVon(key));
const unterName = key => { const x = extraVon(key); return x?.form ? formName(x.form) : FOTORAHMEN[thema().teile[key]?.rahmen]?.[0]; };
function zeigeEbenen() {
  const t = thema(), liste = $('#ebenen');
  if (!t || !liste) return;
  const tausche = (i, d) => { const k = ebenen.map(e => e.key); [k[i], k[i + d]] = [k[i + d], k[i]]; t.ordnung = k; [ebenen[i], ebenen[i + d]] = [ebenen[i + d], ebenen[i]]; zeigeEbenen(); geaendert(); };
  const knopf = (name, was, bild, tun, disabled = false) => el('button', { className: 'klein', title: was, 'aria-label': `${name} ${was}`, disabled, onclick: tun }, zeichen(bild));
  liste.replaceChildren(...ebenen.map((e, i) => {
    const n = nameKey(e.key), text = extraVon(e.key)?.text;
    return el('div', { className: `ebene${e.weg ? ' aus' : ''}` },
      el('button', { className: 'name', onclick: () => waehleTeil(e.key) }, n, ...(text ? [el('small', {}, text)] : unterName(e.key) ? [el('small', {}, unterName(e.key))] : e.alle ? [el('small', {}, 'in allen Themen')] : []), ...(gruppeVon(e.key) ? [el('small', { className: 'marke' }, 'Gruppe')] : [])),
      knopf(n, 'nach vorn', ZEICHEN.auf, () => tausche(i, 1), i === ebenen.length - 1), knopf(n, 'nach hinten', ZEICHEN.ab, () => tausche(i, -1), i === 0),
      knopf(n, e.weg ? 'einblenden' : 'ausblenden', e.weg ? ZEICHEN.aus : ZEICHEN.an, () => { e.weg = !e.weg; setzeTeil(e.key, { weg: e.weg }); zeigeEbenen(); geaendert(); }),
      ...(extraVon(e.key) || e.key.startsWith('karte') ? [muelleimer(n, e.key, 'klein')] : []));
  }).reverse(), el('div', { className: 'ebene' }, el('button', { className: 'name', onclick: () => waehleTeil('grund') }, 'Hintergrund')));
}

function grundSeite() {
  const t = thema(), g = t.grund ?? z.grund, welt = t.farbwelt || z.farbwelt;
  const setze = werte => { t.grund = { ...(t.grund ?? z.grund), ...werte }; };
  const datei = el('input', { type: 'file', id: 'grundwahl', accept: 'image/*,video/*', hidden: true, onchange: async e => {
    const d = e.target.files[0], film = /^video\//.test(d?.type) || /\.(mp4|m4v|mov|webm)$/i.test(d?.name);
    if (!d) return;
    melde('');
    try {
      if (film) {
        spiele(false);
        exportiert = new AbortController();
        zeigeBalken('Hintergrundvideo wird vorbereitet …');
      }
      const bild = film ? await filmAufnehmen(d, { fortschritt: x => { $('#balken').value = x; }, abbruch: exportiert.signal }) : await fotoAufnehmen(d);
      setze({ art: film ? 'film' : 'foto', bild });
      await ladeBilder({ ...z, themen: [{ ...t, sichtbar: true }] }, bilder); // sonst wäre das kleine Bild in der Auswahl leer
    } catch (f) { if (f.name !== 'AbortError') melde(f.message); }
    if (film) { exportiert = null; schliesseExport(); }
    zeigeFelder(); geaendert();
  } });
  const eigenes = g.art === 'foto' || g.art === 'film';
  const klein = (art, w) => { const c = el('canvas', { width: 160, height: 90, className: 'probe' }), x = c.getContext('2d'); x.scale(1 / 12, 1 / 12); malHintergrund(x, { art, staerke: g.staerke, tempo: 1, bild: g.bild }, farbwelt({ ...z, farbwelt: w }), 1, bilder); return c; };
  const arten = wahl('Art', Object.entries(HINTERGRUENDE).map(([k, n]) => [k, n, klein(k, welt)]), g.art, w => { if (w === g.art) return; if (w === 'foto' || w === 'film') datei.click(); else setze({ art: w, bild: '' }); }, 'drei');
  return [
    el('div', { className: 'teilkopf' }, el('strong', {}, 'Hintergrund'), el('button', { onclick: () => waehleTeil(null) }, 'Fertig')),
    el('p', { className: 'hinweis oben' }, t.grund || t.farbwelt ? 'Dieses Thema hat einen eigenen Hintergrund.' : 'Bisher wie in allen Themen. Eine Änderung hier gilt nur für dieses Thema.'),
    arten, datei, quellen(),
    ...(eigenes ? [el('button', { className: 'breit abstand', onclick: () => datei.click() }, 'Anderes Bild oder Video wählen'),
      el('label', {}, 'Abdunkeln', el('input', { type: 'range', min: 0, max: 90, value: Math.round(g.staerke * 100), oninput: e => { setze({ staerke: e.target.value / 100 }); geaendert(); } }))] : []),
    ...(g.art === 'papier' ? [] : [wahl('Tempo', [[0, 'Steht'], [1, 'Langsam'], [2, 'Lebhaft']], g.tempo, w => { setze({ tempo: w }); }, 'drei')]),
    wahl('Farben', [...Object.entries(FARBWELTEN).map(([k, w]) => [k, w.name, klein(eigenes ? 'licht' : g.art, k)]), ['eigene', 'Eigene Farben', klein(eigenes ? 'licht' : g.art, 'eigene')]], welt, w => { t.farbwelt = w; }, 'drei'),
    el('button', { className: 'breit abstand', onclick: () => { z.grund = { ...g }; z.farbwelt = welt; for (const x of z.themen) { x.grund = null; x.farbwelt = ''; } zeigeFelder(); geaendert(); melde('Dieser Hintergrund gilt jetzt für alle Themen.'); } }, 'Für alle Themen nehmen'),
    ...(t.grund || t.farbwelt ? [el('button', { className: 'breit', onclick: () => { t.grund = null; t.farbwelt = ''; zeigeFelder(); geaendert(); } }, 'Wieder wie in allen Themen')] : []),
  ];
}

// ---- Einstellungen für das im Bild gewählte Teil ----
const hexfarbe = /^#[0-9a-f]{6}$/i;
function teilSeite() {
  if (auswahl === 'grund') return grundSeite();
  const key = auswahl, o = orte.find(o => o.key === key), extra = extraVon(key), t = thema(), alle = teileVon(key), st = key === 'logo' ? z.teile.logo ?? {} : GEMEINDE[key] ? { schrift: 'inter', effekt: 'klar', ...z.teile[key] } : stilVon(z, key === 'spalte' ? null : t, key);
  const setze = werte => { setzeTeil(key, werte); geaendert(); }, neu = werte => { setze(werte); zeigeFelder(); };
  const text = extra ? extra.text !== undefined : key !== 'logo' && key !== 'qr' && !key.startsWith('karte'), zeile = /^z\d/.test(key) ? +key.slice(1) : -1;
  const schreibe = extra ? w => { extra.text = w; } : key === 'spalte' ? w => { z.rechts.titel = w; } : GEMEINDE[key] ? w => { z.logo[GEMEINDE[key]] = w; } : zeile >= 0 ? w => { t.zeilen[zeile] = w; } : w => { t[key] = w; if (key === 'name') zeigeListe(); };
  const inhalt = extra ? extra.text : key === 'spalte' ? z.rechts.titel : GEMEINDE[key] ? z.logo[GEMEINDE[key]] : zeile >= 0 ? t.zeilen[zeile] : t[key];
  const regler = (name, min, max, wert, tun) => el('label', {}, name, el('input', { type: 'range', min, max, step: 1, value: Math.round(wert), oninput: e => tun(Number(e.target.value)) }));
  const jetzt = () => orte.find(o => o.key === key), groesse = o => o.g && o.art !== 'figur' ? o.g : o.art === 'figur' || o.art === 'bild' ? o.b / 4 : o.f * 100;
  const seite = [el('div', { className: 'teilkopf' }, el('strong', {}, nameVon({ key }, extra)), el('button', { className: 'rund', title: inGruppe(key) ? 'Gruppe auflösen' : 'Gruppieren', 'aria-label': inGruppe(key) ? 'Gruppe auflösen' : 'Gruppieren', onclick: () => inGruppe(key) ? loeseAuf(key) : sammle(key) }, zeichen(inGruppe(key) ? ZEICHEN.loesen : ZEICHEN.gruppe)), muelleimer(nameVon({ key }, extra), key, 'muell'), el('button', { onclick: () => waehleTeil(null) }, 'Fertig'))];
  if (inGruppe(key)) seite.push(el('div', { className: 'gruppenfeld' }, el('p', {}, `Gruppe mit ${inGruppe(key)} Teilen. Im Bild bewegt sich alles zusammen, hier änderst du nur dieses Teil.`), el('div', { className: 'zeile' }, el('button', { onclick: () => loeseAuf(key) }, 'Gruppe auflösen'), el('button', { onclick: () => loescheGruppe(key) }, 'Ganze Gruppe löschen'))));
  const rahmbar = !!extra?.bild || (key.startsWith('karte') && !(t.art === 'handy' && key === 'karte0')), rahmen = rahmbar ? st.rahmen ?? (extra ? '' : t.rahmen) : '';
  if (rahmbar) {
    seite.push(el('button', { className: 'breit', 'aria-label': 'Rahmen ändern', onclick: () => galerie({ nurRahmen: true, jetzt: rahmen === 'ohne' ? '' : rahmen, foto: bilder.get(extra ? extra.bild : t.fotos[+key.slice(5)]), fertig: e => neu({ rahmen: e.rahmen || 'ohne' }) }) }, `Rahmen: ${FOTORAHMEN[rahmen]?.[0] ?? 'ohne'}`));
    if (FOTORAHMEN[rahmen]?.[3]) seite.push(feld('Text auf dem Rahmen', st.notiz ?? '', w => setze({ notiz: w }), { maxLength: 60, placeholder: 'z. B. Sommerfest' }));
    if (extra && FOTORAHMEN[rahmen]) seite.push(wahl('Welcher Teil des Fotos ist wichtig?', [[0, 'Oben'], [0.5, 'Mitte'], [1, 'Unten']], st.ausschnitt ?? 0.5, w => setzeTeil(key, { ausschnitt: w }), 'drei'));
  }
  if (text) {
    const datei = el('input', { type: 'file', id: 'schriftwahl', accept: '.ttf,.otf,.woff,.woff2', hidden: true, onchange: async e => {
      try { const s = await schriftAufnehmen(e.target.files[0]); z.schriften.push(s); await ladeBilder(z, bilder); neu({ schrift: s.id }); } catch (f) { melde(f.message); }
    } });
    const eigene = z.schriften.find(s => s.id === st.schrift);
    seite.push(feld('Text', inhalt, schreibe),
      el('div', { className: 'gruppe', role: 'group', 'aria-label': 'Schrift' }, 'Schrift', el('div', { className: 'wahl schriften', 'data-leiste': 'schriften' },
        ...[...z.schriften.map(s => [s.id, s.name]), ...Object.entries(SCHRIFTEN)].map(([k, n]) => el('button', { 'aria-pressed': st.schrift === k, style: `font-family:"${familie(k)}"`, onclick: () => neu({ schrift: k }) }, n))),
      el('button', { className: 'breit', onclick: () => datei.click() }, 'Eigene Schrift hinzufügen'), datei,
      ...(eigene ? [el('button', { className: 'breit', onclick: () => { z.schriften.splice(z.schriften.indexOf(eigene), 1); for (const l of [z.teile, ...z.themen.map(t => t.teile)]) for (const w of Object.values(l)) if (w.schrift === eigene.id) delete w.schrift; zeigeFelder(); geaendert(); } }, `„${eigene.name}“ entfernen`)] : []),
      el('p', { className: 'hinweis' }, 'Auch gekaufte Schriften (TTF, OTF, WOFF). Bitte prüfen, ob die Lizenz Videos erlaubt.')),
      ...(key === 'name' ? [] : [wahl('Effekt', mitZeig(EFFEKTE, 'e'), st.effekt, w => setzeTeil(key, { effekt: w }), 'drei'),
        ...(GEMEINDE[key] ? [] : [wahl('Ausrichtung', [['links', 'Linksbündig'], ['mitte', 'Zentriert'], ['rechts', 'Rechtsbündig']], st.aus ?? o?.aus, w => setzeTeil(key, { aus: w }), 'drei')])]),
      wahl('Schreibweise', [[false, 'Normal'], [true, 'GROSS']], !!st.gross, w => setzeTeil(key, { gross: w })));
  }
  if (text || (extra?.form && !istBunt(extra.form)) || FOTORAHMEN[rahmen]?.[2]) seite.push(el('div', { className: 'gruppe zeile' },
    el('label', {}, 'Farbe', el('input', { type: 'color', value: hexfarbe.test(st.farbe) ? st.farbe : '#ffffff', oninput: e => setze({ farbe: e.target.value }) })),
    el('button', { disabled: !st.farbe, onclick: () => { delete alle[key].farbe; zeigeFelder(); geaendert(); } }, 'Automatisch')));
  ohneRegler = !o;
  if (o) seite.push(
    regler('Größe', o.g && o.art !== 'figur' ? 20 : 10, o.art === 'text' ? 300 : 250, groesse(o), n => { const a = jetzt(); if (a) setze(skaliere(a, festhalten(a), n / groesse(a))); }),
    regler('Drehen', -180, 180, o.d, n => { const a = jetzt(); if (a) setze({ ...festhalten(a), d: n }); }));
  const roh = alle[key] ?? {}, bewege = werte => { setzeTeil(key, werte); probe = performance.now(); };
  if (!alleKeys.includes(key)) seite.push(wahl('Auftritt', mitZeig({ ...AUFTRITTE, ...(text && key !== 'name' ? TEXTAUFTRITTE : {}) }, 'a'), roh.rein ?? 'auto', w => bewege({ rein: w }), 'drei'));
  const bewegungen = { ...BEWEGUNGEN, ...(text && key !== 'name' ? TEXTBEWEGUNGEN : {}) };
  if (alleKeys.includes(key)) delete bewegungen.laufschrift;
  seite.push(wahl('Bewegung', mitZeig(bewegungen, 'b'), roh.bew ?? (key.startsWith('karte') ? 'schweben' : 'ruhig'), w => bewege({ bew: w }), 'drei'),
    el('button', { className: 'breit abstand', onclick: () => { probe = performance.now(); } }, 'Bewegung ansehen'),
    el('label', {}, 'Deckkraft', el('input', { type: 'range', min: 5, max: 100, value: Math.round((roh.deck ?? 1) * 100), oninput: e => setze({ deck: e.target.value / 100 }) })));
  if (!extra) seite.push(el('button', { className: 'breit', onclick: () => { for (const k of ['x', 'y', 'b', 'g', 'f', 'd']) if (alle[key]) delete alle[key][k]; zeigeFelder(); geaendert(); } }, 'Automatisch anordnen'));
  return seite;
}

let letzteSeite = '';
function zeigeFelder() {
  // Beim Tippen in die Felder verschwundene Teile (leerer Text) nicht weiter bearbeiten
  if (auswahl && !thema() && !alleKeys.includes(auswahl)) auswahl = null;
  if (auswahl?.startsWith('e') && !extraVon(auswahl)) auswahl = null;
  // Wer eine Leiste zur Seite gewischt hat, soll nach dem Antippen dort bleiben
  const weg = new Map([...document.querySelectorAll('#felder [data-leiste]')].map(e => [e.dataset.leiste, [e.scrollLeft, e.scrollTop]])), seite = mehrere ? 'mehrere' : auswahl ?? reiter, oben = seite === letzteSeite ? $('#felder').scrollTop : 0;
  letzteSeite = seite;
  $('#reiter').replaceChildren(...Object.keys(SEITEN).map(n => el('button', { role: 'tab', 'aria-selected': n === reiter && !auswahl && !mehrere, onclick: () => { reiter = n; waehleTeil(null); } }, zeichen(ZEICHEN[n]), el('span', {}, n))));
  $('#felder').replaceChildren(...(mehrere ? sammelSeite() : auswahl ? teilSeite() : SEITEN[reiter]()));
  for (const e of document.querySelectorAll('#felder [data-leiste]')) { const w = weg.get(e.dataset.leiste); if (w) [e.scrollLeft, e.scrollTop] = w; }
  $('#felder').scrollTop = oben;
  if ($('.looks')) kleinSpaeter(60);
  if (ebenenOffen()) zeigeEbenen();
}

// ---- Dateien ----
function herunterladen(blob, name) {
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
$('#sichern').onclick = () => herunterladen(alsDatei(z), `Ansagen Sicherung ${datum()}.ansagen`);
// Geht die Tastatur auf, muss das Feld sichtbar bleiben
addEventListener('resize', () => { const f = document.activeElement; if (f?.matches?.('#felder input')) f.scrollIntoView({ block: 'center' }); });
const menue = an => { document.body.classList.toggle('menue', an); $('#mehr').setAttribute('aria-expanded', an); };
$('#mehr').onclick = e => { e.stopPropagation(); menue(!document.body.classList.contains('menue')); };
addEventListener('click', () => menue(false));
$('#laden').onclick = () => $('#ladewahl').click();
$('#ladewahl').onchange = async e => {
  const [d] = e.target.files;
  e.target.value = '';
  if (!d) return;
  try {
    const neu = await ausDatei(d);
    if (!confirm('Die geladenen Ansagen ersetzen alles, was jetzt hier steht. Fortfahren?')) return;
    z = neu;
    const seite = reiter;
    waehle(z.themen[0]?.id);
    reiter = seite; zeigeFelder(); geaendert();
  } catch (f) { melde(f.message); }
};

// ---- Video ----
function zeigeExport(titel, knoepfe, ...inhalt) {
  $('#export').hidden = false;
  $('#exporttitel').textContent = titel;
  $('#exporttext').replaceChildren(...inhalt);
  $('#exportmeldung').textContent = '';
  $('#exportknoepfe').replaceChildren(...knoepfe.map(([text, tun], i) => el('button', { onclick: tun, className: i ? '' : 'haupt' }, text)));
  $('#exportknoepfe button').focus();
}
function zeigeBalken(titel) {
  $('#balken').hidden = false; $('#balken').value = 0;
  zeigeExport(titel, [['Abbrechen', () => exportiert?.abort()]], el('p', { className: 'hinweis' }, 'Bitte U.M so lange geöffnet lassen.'));
}
const schliesseExport = () => { $('#export').hidden = true; };
// Vor dem Speichern zeigen, was ins Video kommt und was noch nicht stimmt
$('#erstellen').onclick = () => {
  const ganz = zeitplan(z);
  if (!ganz.szenen.length) return melde('Bitte mindestens ein Thema einblenden.');
  melde('');
  spiele(false);
  const drin = z.themen.filter(t => t.sichtbar), fehlt = z.themen.filter(t => !t.sichtbar), name = t => t.name.trim() || 'Ohne Namen';
  const achtung = [...(neutral() ? ['Unter „Gemeinde“ fehlt noch der Name oder der Ort'] : []), ...pruefeTexte(z, ganz, bilder), ...drin.flatMap(t => t.zeilen.filter(x => PLATZHALTER.includes(x)).map(x => `${name(t)}: Hier steht noch „${x}“`))];
  const liste = l => el('ul', {}, ...l.map(x => el('li', {}, x)));
  $('#balken').hidden = true;
  zeigeExport('Kommt ins Video', [['Jetzt erstellen', erstelle], ['Zurück', schliesseExport]], liste(drin.map(name)),
    ...(fehlt.length ? [el('p', { className: 'hinweis' }, `Ausgeblendet: ${fehlt.map(name).join(', ')}`)] : []),
    ...(achtung.length ? [el('h3', { className: 'achtung' }, 'Bitte noch prüfen'), liste(achtung)] : []));
};
async function erstelle() {
  if (!kannVideo()) { schliesseExport(); return melde(KEIN_VIDEO); }
  exportiert = new AbortController();
  zeigeBalken('Video wird erstellt …');
  const stand = kopie(z), eigene = new Map();
  // Ein Handy würde sonst den Bildschirm ausschalten und die Arbeit anhalten
  const wach = await navigator.wakeLock?.request('screen').catch(() => null);
  try {
    await ladeBilder(stand, eigene);
    const blob = await erstelleVideo(stand, eigene, { fortschritt: x => { $('#balken').value = x; }, abbruch: exportiert.signal });
    ungespeichert = true;
    zeigeFertig(new File([blob], `Ansagen ${datum()}.mp4`, { type: 'video/mp4' }));
  } catch (e) {
    schliesseExport();
    if (e.name !== 'AbortError') melde(`Das Video konnte nicht erstellt werden. ${e.message}`);
  } finally {
    exportiert = null;
    wach?.release().catch(() => {});
    for (const b of eigene.values()) b.close();
  }
}
function zeigeFertig(datei, meldung = '') {
  $('#balken').hidden = true;
  const teilbar = navigator.canShare?.({ files: [datei] });
  const knoepfe = [
    ['Speichern', () => speichereVideo(datei)],
    ...(teilbar ? [['Teilen', () => teile(datei)]] : []),
    ['Fertig', () => { if (!ungespeichert || confirm('Das Video ist noch nicht gespeichert. Trotzdem schließen?')) { ungespeichert = false; schliesseExport(); } }],
  ];
  if (!ungespeichert) knoepfe.unshift(knoepfe.pop());
  else if (!meldung) konfetti();
  zeigeExport(ungespeichert ? 'Das Video ist fertig' : 'Das Video ist gespeichert', knoepfe, el('p', { className: 'hinweis' }, `${datei.name}, ${Math.max(1, Math.round(datei.size / 1e6))} MB`), el('ol', {},
    el('li', {}, 'Das Video auf den USB-Stick speichern oder danach dorthin kopieren.'),
    el('li', {}, 'Den Stick sicher entfernen und in den Fernseher stecken.'),
    el('li', {}, 'Das Video starten und am Fernseher „Wiederholen“ einschalten. Dann beginnt es von selbst neu.')));
  $('#exportmeldung').textContent = meldung;
}
function konfetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const e = el('div', { className: 'konfetti', 'aria-hidden': 'true' }, ...Array.from({ length: 40 }, (_, i) => el('i', { style: `left:${Math.random() * 100}%;background:${['#7c4dff', '#ff4fa3', '#d7ff5f', '#38c6ff'][i % 4]};animation-delay:${Math.random() * 0.5}s;animation-duration:${1.6 + Math.random()}s` })));
  document.body.append(e);
  setTimeout(() => e.remove(), 3600);
}
async function teile(datei) {
  try { await navigator.share({ files: [datei] }); ungespeichert = false; zeigeFertig(datei); }
  catch (e) { if (e.name !== 'AbortError') zeigeFertig(datei, 'Teilen klappt auf diesem Gerät nicht. Bitte „Speichern“ benutzen.'); }
}
async function speichereVideo(datei) {
  if (!window.showSaveFilePicker) {
    herunterladen(datei, datei.name);
    ungespeichert = false;
    return zeigeFertig(datei);
  }
  let ziel = null, meldung = '';
  try {
    const h = await showSaveFilePicker({ suggestedName: datei.name, types: [{ description: 'Video', accept: { 'video/mp4': ['.mp4'] } }] });
    ziel = await h.createWritable();
    exportiert = new AbortController();
    zeigeBalken('Video wird gespeichert …');
    await speichereIn(ziel, datei, { fortschritt: x => { $('#balken').value = x; }, abbruch: exportiert.signal });
    ungespeichert = false;
  } catch (e) {
    await ziel?.abort().catch(() => {});
    if (e.name === 'QuotaExceededError') meldung = 'Der Speicherplatz reicht nicht für das Video. Bitte Platz schaffen oder einen anderen Stick nehmen.';
    else if (e.name !== 'AbortError') meldung = 'Hier konnte nicht gespeichert werden. Bitte einen anderen Ordner wählen.';
  } finally { exportiert = null; }
  zeigeFertig(datei, meldung);
}

$('#zeigen').onclick = () => { thema().sichtbar = true; zeigeListe(); geaendert(); };

// Ein kleines Zittern beim Antippen, wo das Handy es kann
addEventListener('click', e => { if (e.target.closest?.('button') && matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(8); });
// ---- Kurze Tour beim ersten Öffnen ----
const TOUR = [
  ['#buehne', 'Das ist dein Bild', 'So sieht es später auf dem Fernseher aus. Tippe einen Text an und schieb ihn, wohin du willst. Vertan? Der Pfeil oben macht es rückgängig.'],
  ['#liste .gewaehlt', 'Deine Themen', 'Jedes Thema ist eine Ansage. Nur Themen mit offenem Auge kommen ins Video.'],
  ['.looks', 'Such dir einen Look aus', 'Ein Tipp, und alles sieht anders aus. Keine Idee? Dann „Überrasch mich“.'],
  ['#reiter', 'Hier findest du alles', 'Texte und Fotos unter „Thema“, Farben unter „Aussehen“, euren Namen und euer Logo unter „Gemeinde“.'],
  ['#erstellen', 'Fertig? Video erstellen!', 'Dann auf den USB-Stick speichern und am Fernseher „Wiederholen“ einschalten.'],
];
function tour() {
  if ($('.tour') || !thema()) return;
  const vorher = reiter, licht = el('div', { className: 'tourlicht' }), karte = el('div', { className: 'tourkarte' }), alles = el('div', { className: 'tour', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kurze Tour' }, licht, karte);
  let i = 0;
  const lege = () => {
    const ziel = $(TOUR[i][0]);
    if (!ziel) return;
    const r = ziel.getBoundingClientRect(), rand = 5, x = Math.max(3, r.left - rand), y = Math.max(3, r.top - rand), rechts = Math.min(innerWidth - 3, r.right + rand), unten = Math.min(innerHeight - 3, r.bottom + rand);
    Object.assign(licht.style, { left: x + 'px', top: y + 'px', width: rechts - x + 'px', height: unten - y + 'px' });
    const b = karte.offsetWidth, h = karte.offsetHeight, mitte = Math.min(innerWidth - b - 12, Math.max(12, (x + rechts - b) / 2));
    const [kx, ky] = unten + h + 24 <= innerHeight ? [mitte, unten + 12] : y - h - 12 >= 8 ? [mitte, y - h - 12] : [x - b - 12 >= 8 ? x - b - 12 : rechts + 12, Math.max(12, Math.min(innerHeight - h - 12, y))];
    Object.assign(karte.style, { left: kx + 'px', top: ky + 'px' });
  };
  const ende = () => {
    alles.remove(); removeEventListener('resize', lege); removeEventListener('keydown', taste, true);
    try { localStorage.setItem('um-tour', '1'); } catch { /* dann kommt sie beim nächsten Mal wieder */ }
    reiter = neutral() ? 'Gemeinde' : vorher; zeigeFelder();
  };
  const taste = e => { if (e.key === 'Escape') { e.stopPropagation(); ende(); } };
  const zeige = () => {
    const letzter = i === TOUR.length - 1, weiter = el('button', { className: 'haupt', onclick: () => { if (letzter) return ende(); i++; zeige(); } }, letzter ? 'Los geht’s' : 'Weiter');
    karte.replaceChildren(el('h2', {}, TOUR[i][1]), el('p', {}, TOUR[i][2]), el('div', { className: 'tourfuss' }, ...(letzter ? [] : [el('button', { className: 'still', onclick: ende }, 'Überspringen')]), el('span', {}, `${i + 1} von ${TOUR.length}`), weiter));
    lege(); weiter.focus();
  };
  reiter = 'Thema'; waehleTeil(null); spiele(false);
  document.body.append(alles);
  addEventListener('resize', lege); addEventListener('keydown', taste, true);
  zeige();
}
$('#tour').onclick = tour;
$('#anleitung').href = location.protocol.startsWith('http') ? 'anleitung/' : 'https://jmx7777777.github.io/usb-mitteilungen/anleitung/';
$('#neu').onclick = () => { const t = neuesThema(); z.themen.push(t); waehle(t.id); geaendert(); $('#felder input').select(); };
$('#spielen').onclick = () => spiele(start === null);
$('#voll').hidden = !document.fullscreenEnabled;
$('#voll').onclick = () => { lupe.ganz(); $('#buehne').requestFullscreen(); };
// Ein danebengefallenes Foto darf die Seite nicht verlassen
for (const a of ['dragover', 'drop']) addEventListener(a, e => e.preventDefault());

(async () => {
  let hinweis = '';
  if (!await einzigesFenster()) {
    gesperrt = true;
    document.body.replaceChildren(el('div', { id: 'export' }, el('div', { className: 'kasten' }, el('h2', {}, 'U.M ist schon in einem anderen Fenster geöffnet'),
      el('p', {}, 'Bitte dort weiterarbeiten. Oder das andere Fenster schließen und hier neu laden.'), el('button', { onclick: () => location.reload() }, 'Neu laden'))));
    return;
  }
  let erstesMal = false;
  try { z = await ladeStand(); erstesMal = !z; } catch { hinweis = 'Der letzte Stand konnte nicht gelesen werden. Falls es eine Sicherung gibt, bitte oben auf „Laden“ klicken.'; }
  z ??= globalThis.VORGABE?.start(standardZustand()) ?? standardZustand();
  letzter = kopie(z);
  if (neutral()) reiter = 'Gemeinde';
  gewaehlt = (z.themen.find(t => t.sichtbar) ?? z.themen[0])?.id;
  await ladeSchrift();
  zeigeSpiel(); zeigeListe(); zeigeFelder(); zeigeDauer(); holeThema();
  await aktualisiere();
  kleinSpaeter(100);
  melde(hinweis);
  try { if (erstesMal && !localStorage.getItem('um-tour')) tour(); } catch { /* ohne Tour weiter */ }
})();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
