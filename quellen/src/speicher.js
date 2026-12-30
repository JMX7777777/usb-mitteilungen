import { FILM } from './film.js';
export { filmAufnehmen } from './film.js';
import { FIGUREN } from './figuren.js';
import { DEKO, BILDRAHMEN } from './deko.js';
import { FOTORAHMEN } from './rahmen.js';
import { ARTEN, FARBWELTEN, SEITEN, BREITEN, PLAETZE, STILE, EFFEKTE, FORMEN, HINTERGRUENDE, BEWEGUNGEN, TEXTBEWEGUNGEN, AUFTRITTE, TEXTAUFTRITTE, neueId, standardZustand } from './modell.js';

const DB = 'ansagen-werkzeug', FACH = 'stand';

let verbindung = null;
function oeffne() {
  return verbindung ??= new Promise((ok, nein) => {
    const auf = indexedDB.open(DB, 1);
    auf.onupgradeneeded = () => auf.result.createObjectStore(FACH);
    auf.onsuccess = () => { auf.result.onclose = () => { verbindung = null; }; ok(auf.result); };
    auf.onerror = () => { verbindung = null; nein(auf.error); };
  });
}
async function mitDb(modus, tun) {
  const db = await oeffne();
  return new Promise((ok, nein) => {
    const tx = db.transaction(FACH, modus), a = tun(tx.objectStore(FACH));
    tx.oncomplete = () => ok(a.result);
    tx.onerror = tx.onabort = () => nein(tx.error);
  });
}

export const sichereStand = z => mitDb('readwrite', f => f.put(z, 'aktuell')).then(() => {});
export async function ladeStand() {
  const z = heutig(await mitDb('readonly', f => f.get('aktuell')));
  if (z === undefined) return null;
  if (gueltig(z)) return z;
  await mitDb('readwrite', f => f.put(z, 'unlesbar')); // aufheben statt überschreiben
  throw new Error('Der letzte Stand konnte nicht gelesen werden.');
}

export const alsDatei = z => new Blob([JSON.stringify(z)], { type: 'application/json' });

const text = (...w) => w.every(x => typeof x === 'string');
const bild = b => typeof b === 'string' && b.startsWith('data:image/');
const zahl = (n, von, bis) => typeof n === 'number' && n >= von && n <= bis;
const texte = l => Array.isArray(l) && text(...l);
// Früher stand statt des Logos nur sein Name im Stand
function heutig(z) {
  const b = z?.logo?.bild;
  if (typeof b === 'string' && b && !bild(b)) z.logo.bild = globalThis.VORGABE?.alt[b] ?? '';
  // Einstellungen, die es früher noch nicht gab, bekommen den üblichen Wert
  if (z?.rechts && z.themen) {
    const v = standardZustand();
    z.rechts = { ...v.rechts, ...z.rechts };
    for (const k of ['farben', 'stil', 'teile', 'schriften', 'grund', 'gruppen']) z[k] ??= v[k];
    // Früher waren Logo, Name und Ort ein Teil: Lage merken, Aussehen an alle drei weitergeben
    if (z.teile && typeof z.teile === 'object' && !z.teile.marke) {
      const { x, y, f, d, ...aussehen } = z.teile.logo ?? {}, marke = Object.fromEntries(Object.entries({ x, y, f, d }).filter(([, w]) => w !== undefined));
      z.teile = { ...z.teile, marke };
      if (z.teile.logo) { const { schrift, farbe, ...bild } = aussehen; Object.assign(z.teile, { logo: bild, gname: { ...aussehen }, gort: { ...aussehen } }); }
    }
    if (Array.isArray(z.themen)) for (const t of z.themen) if (t && typeof t === 'object') { t.platz ??= 'standard'; t.stil ??= ''; t.teile ??= {}; t.extra ??= []; t.ordnung ??= []; t.grund ??= null; t.farbwelt ??= ''; t.rahmen ??= ''; t.gruppen ??= []; }
  }
  return z;
}
const ZAHLEN = ['x', 'y', 'b', 'g', 'f', 'd'];
const teile = o => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(e => e && typeof e === 'object' && Object.entries(e).every(([k, w]) =>
  ZAHLEN.includes(k) ? zahl(w, -5000, 5000)
    : k === 'effekt' ? Object.hasOwn(EFFEKTE, w)
    : k === 'schrift' ? /^[\w-]{1,40}$/.test(w)
    : k === 'farbe' ? /^#[0-9a-f]{6}$/i.test(w)
    : k === 'aus' ? ['links', 'mitte', 'rechts'].includes(w)
    : k === 'deck' ? zahl(w, 0.05, 1)
    : k === 'rahmen' ? w === 'ohne' || Object.hasOwn(FOTORAHMEN, w)
    : k === 'notiz' ? text(w) && w.length <= 200
    : k === 'ausschnitt' ? zahl(w, 0, 1)
    : k === 'bew' ? Object.hasOwn(BEWEGUNGEN, w) || Object.hasOwn(TEXTBEWEGUNGEN, w)
    : k === 'rein' ? Object.hasOwn(AUFTRITTE, w) || Object.hasOwn(TEXTAUFTRITTE, w)
    : ['gross', 'hinten', 'weg'].includes(k) && typeof w === 'boolean'));
const gruppen = l => Array.isArray(l) && l.every(g => texte(g) && g.length > 1);
const extras = l => Array.isArray(l) && l.every(e => e && text(e.id) && (e.form !== undefined ? [FORMEN, FIGUREN, DEKO, BILDRAHMEN].some(l => Object.hasOwn(l, e.form)) : e.bild !== undefined ? bild(e.bild) : text(e.text)));
const grund = g => g && Object.hasOwn(HINTERGRUENDE, g.art) && (g.bild === '' || (g.art === 'film' ? typeof g.bild === 'string' && g.bild.startsWith(FILM) : bild(g.bild))) && zahl(g.staerke, 0, 1) && [0, 1, 2].includes(g.tempo);
const welt = w => w === 'eigene' || Object.hasOwn(FARBWELTEN, w);
const eigene = l => Array.isArray(l) && l.every(s => s && text(s.id, s.name, s.daten) && /^[\w-]{1,40}$/.test(s.id) && s.daten.startsWith('data:font/'));
function gueltig(z) {
  return z?.version === 1
    && text(z.logo?.bild, z.logo?.name, z.logo?.ort) && welt(z.farbwelt) && grund(z.grund)
    && ['grund', 'licht1', 'licht2', 'akzent'].every(k => /^#[0-9a-f]{6}$/i.test(z.farben?.[k]))
    && text(z.rechts?.titel) && Object.hasOwn(SEITEN, z.rechts.seite) && Object.hasOwn(BREITEN, z.rechts.breite) && typeof z.rechts.pfeil === 'boolean'
    && Object.hasOwn(STILE, z.stil) && teile(z.teile) && gruppen(z.gruppen) && eigene(z.schriften)
    && zahl(z.sekunden, 4, 60) && zahl(z.minuten, 1, 120)
    && (z.logo.bild === '' || bild(z.logo.bild))
    && Array.isArray(z.themen) && z.themen.every(t => t && text(t.id, t.name, t.titel, t.kontakt, t.link) && texte(t.zeilen) && Array.isArray(t.fotos) && t.fotos.every(bild) && Object.hasOwn(ARTEN, t.art) && zahl(t.ausschnitt, 0, 1) && typeof t.sichtbar === 'boolean'
      && Object.hasOwn(PLAETZE, t.platz) && (t.stil === '' || Object.hasOwn(STILE, t.stil)) && (t.rahmen === '' || Object.hasOwn(FOTORAHMEN, t.rahmen)) && teile(t.teile) && gruppen(t.gruppen) && extras(t.extra) && texte(t.ordnung) && (t.grund === null || grund(t.grund)) && (t.farbwelt === '' || welt(t.farbwelt)));
}

export async function ausDatei(datei) {
  let z = null;
  try { z = heutig(JSON.parse(await datei.text())); } catch { /* unten gemeldet */ }
  if (!gueltig(z)) throw new Error('Das ist keine Ansagen-Datei.');
  return z;
}

async function verkleinern(datei, laenge, typ) {
  let bild;
  try { bild = await createImageBitmap(datei, { imageOrientation: 'from-image' }); }
  catch { throw new Error('Dieses Foto kann nicht gelesen werden. Bitte als JPG oder PNG speichern.'); }
  const f = Math.min(1, laenge / Math.max(bild.width, bild.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bild.width * f); c.height = Math.round(bild.height * f);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (typ === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(bild, 0, 0, c.width, c.height);
  bild.close();
  return c.toDataURL(typ, 0.88);
}

export const fotoAufnehmen = datei => verkleinern(datei, 1920, 'image/jpeg');
export const logoAufnehmen = datei => verkleinern(datei, 900, 'image/png');
export const bildAufnehmen = datei => verkleinern(datei, 1200, 'image/png');

export async function schriftAufnehmen(datei) {
  const NEIN = 'Diese Schrift kann nicht gelesen werden. Möglich sind TTF, OTF, WOFF und WOFF2.';
  if (datei.size > 8e6) throw new Error('Diese Schrift ist zu groß.');
  const inhalt = await datei.arrayBuffer();
  try { await new FontFace('Probe', inhalt).load(); } catch { throw new Error(NEIN); }
  const daten = await new Promise((ok, nein) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = () => nein(new Error(NEIN)); l.readAsDataURL(new Blob([inhalt], { type: 'font/ttf' })); });
  return { id: 'eigen-' + neueId(), name: datei.name.replace(/\.[^.]+$/, ''), daten };
}
