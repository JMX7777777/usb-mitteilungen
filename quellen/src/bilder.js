import s500 from '@fontsource/inter/files/inter-latin-500-normal.woff2';
import s600 from '@fontsource/inter/files/inter-latin-600-normal.woff2';
import s800 from '@fontsource/inter/files/inter-latin-800-normal.woff2';
import { DATEN } from './schriften.js';
import { FILM, ladeFilm } from './film.js';
import { familie } from './schriftzug.js';

const geladen = new Set();
// Eigene Schriften; eine unlesbare wird durch die übliche ersetzt
export async function ladeEigene(schriften) {
  for (const { id, daten } of schriften) {
    if (geladen.has(id)) continue;
    geladen.add(id);
    try { document.fonts.add(await new FontFace(familie(id), `url(${daten})`, { weight: '100 900' }).load()); } catch { /* übliche Schrift */ }
  }
}

export async function ladeSchrift() {
  await Promise.all(Object.entries(DATEN).map(async ([k, url]) => document.fonts.add(await new FontFace(familie(k), `url(${url})`, { weight: '100 900' }).load())));
  for (const [gewicht, url] of [[500, s500], [600, s600], [800, s800]]) {
    const f = new FontFace('Ansagen', `url(${url})`, { weight: String(gewicht) });
    document.fonts.add(await f.load());
  }
}

async function dekodiere(url) {
  const bild = new Image();
  bild.src = url;
  await bild.decode();
  return createImageBitmap(bild);
}

const gebraucht = z => new Set([z.logo.bild, z.grund.bild, ...z.themen.filter(t => t.sichtbar).flatMap(t => [...t.fotos, ...t.extra.map(e => e.bild), t.grund?.bild])].filter(Boolean));

// Erst aufrufen, wenn nichts mehr mit dem alten Zustand zeichnet
export function raeumeAuf(z, bilder) {
  const noetig = gebraucht(z);
  for (const [k, b] of bilder) if (!noetig.has(k)) { b.close(); bilder.delete(k); }
}

// Lädt, was der Zustand braucht. Unlesbare Bilder werden übergangen.
export async function ladeBilder(z, bilder) {
  await ladeEigene(z.schriften);
  const noetig = gebraucht(z);
  for (const k of noetig) {
    if (bilder.has(k)) continue;
    try { bilder.set(k, await (k.startsWith(FILM) ? ladeFilm : dekodiere)(k)); } catch { /* Szene zeigt dann die Themenfarbe */ }
  }
}
