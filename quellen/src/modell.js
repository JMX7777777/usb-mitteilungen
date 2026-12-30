const thema = (id, name, mehr = {}) => ({ id, name, titel: name, zeilen: ['Tag und Uhrzeit eintragen'], kontakt: '', link: '', sichtbar: false, fotos: [], ausschnitt: 0.2, art: 'gross', platz: 'standard', stil: '', teile: {}, extra: [], ordnung: [], grund: null, farbwelt: '', rahmen: '', gruppen: [], ...mehr });

// Jede Farbwelt: Grund, drei wandernde Lichter, Schrift und Akzent
export const FARBWELTEN = {
  aurora: { name: 'Aurora', grund: '#0D0A24', lichter: ['#5B2EFF', '#E0409A', '#1E8BFF'], text: '#FFFFFF', akzent: '#D7FF5F', dunkel: true },
  meer: { name: 'Meer', grund: '#04142E', lichter: ['#0A5CFF', '#12D6C5', '#2B7BFF'], text: '#FFFFFF', akzent: '#8BF7E6', dunkel: true },
  hell: { name: 'Hell', grund: '#F6F4F0', lichter: ['#A9C8FF', '#FFC4DD', '#CDBFFF'], text: '#11131A', akzent: '#3B2BFF', dunkel: false },
  nacht: { name: 'Nacht', grund: '#0C0C0F', lichter: ['#3A3A46', '#24242C', '#4A4A58'], text: '#FFFFFF', akzent: '#D7FF5F', dunkel: true },
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function helligkeit(h) {
  const [r, g, b] = rgb(h).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const kontrast = (a, b) => { const x = helligkeit(a), y = helligkeit(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mische = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

// Eigene Farben werden nur so weit abgedunkelt oder aufgehellt, bis die Schrift darauf gut zu lesen ist
export function farbwelt(z) {
  if (z.farbwelt !== 'eigene') return FARBWELTEN[z.farbwelt];
  const { grund, licht1, licht2, akzent } = z.farben;
  const dunkel = kontrast('#FFFFFF', grund) >= 3, text = dunkel ? '#FFFFFF' : '#11131A';
  const lesbar = f => { for (let t = 0; t < 1; t += 0.05) { const m = t ? mische(f, dunkel ? '#000000' : '#FFFFFF', t) : f; if (kontrast(text, m) >= 3) return m; } return grund; };
  return { name: 'Eigene Farben', grund, lichter: [lesbar(licht1), lesbar(licht2), lesbar(licht1)], text, akzent: kontrast(akzent, grund) >= 3 ? akzent : text, dunkel };
}

// Wo die Spalte steht, zum Beispiel mit „Next Steps“
export const SEITEN = { rechts: 'Rechts', links: 'Links', ohne: 'Ohne Spalte' };
export const BREITEN = { schmal: 360, normal: 480, breit: 600 };

// Wie Fotos und Text angeordnet sind
export const ARTEN = { gross: 'Großes Foto', collage: 'Collage', kreise: 'Runde Fotos', handy: 'Handy' };

// Wo der Text steht. Neben Karten gibt es nur links und rechts.
export const PLAETZE = { standard: 'Unten links', oben: 'Oben links', mitte: 'Mittig', untenmitte: 'Unten mittig', rechts: 'Unten rechts' };
export const PLAETZE_KARTEN = { standard: 'Text links', rechts: 'Text rechts' };

export const SCHRIFTEN = {
  inter: 'Inter', montserrat: 'Montserrat', poppins: 'Poppins', raleway: 'Raleway', space: 'Space Grotesk', josefin: 'Josefin Sans',
  archivo: 'Archivo Black', anton: 'Anton', bebas: 'Bebas Neue', oswald: 'Oswald', righteous: 'Righteous', shrikhand: 'Shrikhand',
  playfair: 'Playfair', dmserif: 'DM Serif', abril: 'Abril Fatface', cinzel: 'Cinzel',
  pacifico: 'Pacifico', lobster: 'Lobster', caveat: 'Caveat', dancing: 'Dancing Script', greatvibes: 'Great Vibes', marker: 'Permanent Marker', amatic: 'Amatic',
};
export const EFFEKTE = { klar: 'Schlicht', schatten: 'Schatten', kontur: 'Kontur', verlauf: 'Verlauf', neon: 'Neon', kasten: 'Kasten', marker: 'Unterstrichen', glas: 'Glas', doppelt: 'Doppelt', dreid: '3D', sticker: 'Sticker', glanz: 'Glanz' };
const s = (schrift, effekt = 'klar', gross = false) => ({ schrift, effekt, gross });
export const STILE = {
  modern: { name: 'Modern', titel: s('inter'), rest: s('inter') },
  plakat: { name: 'Plakat', titel: s('anton', 'klar', true), rest: s('oswald') },
  elegant: { name: 'Elegant', titel: s('playfair'), rest: s('josefin') },
  handschrift: { name: 'Handschrift', titel: s('caveat', 'marker'), rest: s('poppins') },
  neon: { name: 'Leuchtschrift', titel: s('righteous', 'neon'), rest: s('space') },
  retro: { name: 'Retro', titel: s('shrikhand', 'doppelt'), rest: s('poppins') },
  kino: { name: 'Kino', titel: s('bebas', 'schatten', true), rest: s('bebas') },
  jugend: { name: 'Jugend', titel: s('marker', 'dreid'), rest: s('montserrat') },
  fest: { name: 'Festlich', titel: s('greatvibes', 'schatten'), rest: s('cinzel') },
  magazin: { name: 'Magazin', titel: s('abril'), rest: s('raleway') },
  kasten: { name: 'Blockschrift', titel: s('archivo', 'kasten'), rest: s('montserrat') },
  sticker: { name: 'Aufkleber', titel: s('lobster', 'sticker'), rest: s('poppins') },
  verlauf: { name: 'Farbverlauf', titel: s('montserrat', 'verlauf'), rest: s('montserrat') },
  umriss: { name: 'Umriss', titel: s('archivo', 'kontur', true), rest: s('space') },
  glas: { name: 'Milchglas', titel: s('poppins', 'glas'), rest: s('poppins') },
  klassisch: { name: 'Klassisch', titel: s('dmserif'), rest: s('dmserif') },
  kinder: { name: 'Kinder', titel: s('pacifico', 'sticker'), rest: s('caveat') },
  schmal: { name: 'Schmal', titel: s('amatic', 'klar', true), rest: s('josefin') },
};
// Fertige Kombinationen für ein Thema: Textvariante, Hintergrund, Farbwelt, Auftritt und Bewegung des Titels
const l = (name, stil, art, farbwelt, rein, bew = 'ruhig', tempo = 1) => ({ name, stil, art, farbwelt, rein, bew, tempo });
export const LOOKS = [
  l('Klar', 'modern', 'licht', 'aurora', 'auto'),
  l('Party', 'jugend', 'formen', 'aurora', 'buchstaben', 'huepfen', 2),
  l('Clubnacht', 'neon', 'strahlen', 'aurora', 'zoom', 'pulsieren'),
  l('Ozean', 'verlauf', 'wellen', 'meer', 'aufdecken'),
  l('Premiere', 'kino', 'streifen', 'nacht', 'buchstaben', 'leuchten'),
  l('Festival', 'retro', 'ringe', 'aurora', 'wirbel', 'wippen'),
  l('Sternenhimmel', 'elegant', 'sterne', 'nacht', 'blende', 'leuchten'),
  l('Tagebuch', 'handschrift', 'kreise', 'hell', 'tippen'),
  l('Straße', 'umriss', 'streifen', 'meer', 'links', 'ruhig', 2),
  l('Knallig', 'sticker', 'punkte', 'aurora', 'zoom', 'schweben'),
  l('Traum', 'glas', 'kreise', 'meer', 'woerter', 'schweben'),
  l('Titelblatt', 'magazin', 'verlauf', 'hell', 'zeilen'),
  l('Laut', 'plakat', 'strahlen', 'meer', 'buchstaben', 'welle', 2),
];
export function lookAnwenden(t, look) {
  t.stil = look.stil; t.farbwelt = look.farbwelt;
  // Ein eigenes Bild oder Video im Hintergrund bleibt
  if (!['foto', 'film'].includes(t.grund?.art)) t.grund = { art: look.art, bild: '', staerke: 0.5, tempo: look.tempo };
  const teile = {};
  for (const [k, w] of Object.entries(t.teile)) { const { schrift, effekt, farbe, gross, ...rest } = w; teile[k] = k.startsWith('e') ? w : rest; }
  teile.titel = { ...teile.titel, rein: look.rein, bew: look.bew };
  t.teile = teile;
  return t;
}
export const istLook = (t, look) => t.stil === look.stil && t.farbwelt === look.farbwelt && t.teile.titel?.rein === look.rein && (t.grund?.art === look.art || ['foto', 'film'].includes(t.grund?.art));

export const FORMEN = { kreis: 'Kreis', rechteck: 'Rechteck', linie: 'Linie', pfeil: 'Pfeil', herz: 'Herz', stern: 'Stern', sprechblase: 'Sprechblase' };

// Aussehen und Lage eines Textes: erst die Textvariante, dann was im Bild eigens eingestellt wurde
export function stilVon(z, t, key) {
  const stil = STILE[t?.stil || z.stil] ?? STILE.modern;
  return { ...(key === 'titel' || key === 'spalte' ? stil.titel : stil.rest), ...(t ?? z).teile[key] };
}

export const HINTERGRUENDE = { licht: 'Lichter', verlauf: 'Farbverlauf', wellen: 'Wellen', kreise: 'Lichtpunkte', formen: 'Formen', strahlen: 'Strahlen', streifen: 'Streifen', punkte: 'Raster', sterne: 'Funken', ringe: 'Ringe', papier: 'Einfarbig', foto: 'Eigenes Bild', film: 'Eigenes Video' };
// Nur Seiten, deren Lizenz kostenlose, kommerzielle und bearbeitete Nutzung ohne Namensnennung erlaubt.
// Vollständige Bedingungen gelesen am 30.12.2026. Nicht aufgenommen: Pixabay (Download nicht bestätigt, bezahlte Angebote dazwischen) und, weil enger, Church Motion Graphics, CreationSwap, StoryLoop, ProContent.
export const QUELLEN = [
  ['Unsplash', 'Fotos', 'https://unsplash.com/de'],
  ['Pexels', 'Fotos', 'https://www.pexels.com/de-de/'],
  ['Pexels', 'Videos', 'https://www.pexels.com/de-de/videos/'],
];
export const BEWEGUNGEN = { ruhig: 'Ruhig', schweben: 'Schweben', pulsieren: 'Pulsieren', drehen: 'Dauerdrehung', wandern: 'Wandern', wippen: 'Wippen' };
export const TEXTBEWEGUNGEN = { welle: 'Welle', huepfen: 'Hüpfen', leuchten: 'Lichtlauf', laufschrift: 'Laufschrift' };
export const AUFTRITTE = { auto: 'Üblich', links: 'Von links', rechts: 'Von rechts', oben: 'Von oben', unten: 'Von unten', zoom: 'Zoom', wirbel: 'Wirbel', blende: 'Einblenden' };
export const TEXTAUFTRITTE = { tippen: 'Tippen', buchstaben: 'Buchstaben', woerter: 'Wörter', zeilen: 'Zeilen', aufdecken: 'Aufdecken' };

// Reihenfolge der Ebenen von hinten nach vorn. Was nicht einsortiert wurde, kommt hinter seinen üblichen Vorgänger.
export function reihenfolge(ordnung, ueblich) {
  const aus = ordnung.filter(k => ueblich.includes(k));
  ueblich.forEach((k, i) => {
    if (aus.includes(k)) return;
    const vor = ueblich.slice(0, i).findLast(v => aus.includes(v));
    aus.splice(vor ? aus.indexOf(vor) + 1 : 0, 0, k);
  });
  return aus;
}

export const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function neuesThema() {
  return thema('t' + neueId(), 'Neues Thema', { sichtbar: true, zeilen: [] });
}

export function standardZustand() {
  return {
    version: 1,
    logo: { bild: '', name: 'Eure Gemeinde', ort: 'Euer Ort' },
    farbwelt: 'aurora',
    farben: { grund: '#0D0A24', licht1: '#5B2EFF', licht2: '#E0409A', akzent: '#D7FF5F' },
    rechts: { titel: 'Next Steps', seite: 'rechts', breite: 'normal', pfeil: true },
    grund: { art: 'licht', bild: '', staerke: 0.5, tempo: 1 },
    stil: 'modern',
    gruppen: [], // Gruppen aus Logo, Name, Ort und Spalte
    teile: { marke: {} }, // Lage und Aussehen von Logo, Gemeindename, Ort und Spalte
    schriften: [], // eigene Schriften: id, name, daten
    themen: [
      thema('kleingruppen', 'Kleingruppen', { art: 'kreise' }),
      thema('youth', 'Youth Ministries', { art: 'collage' }),
      thema('alpha', 'Alpha-Kurs', { titel: 'Hat das Leben mehr zu bieten?', sichtbar: true }),
      thema('getfree', 'Get Free'),
      thema('gebet', 'Gebetszeit'),
      thema('instagram', 'Instagram', { art: 'handy', titel: 'Folge uns auf Instagram', zeilen: ['Link eintragen, dann erscheint der QR-Code'] }),
    ],
    sekunden: 10,
    minuten: 30,
  };
}

export function zeitplan(z) {
  const szenen = [];
  let start = 0;
  for (const t of z.themen) {
    if (!t.sichtbar) continue;
    const je = t.art === 'gross' ? 1 : 3;
    for (let i = 0; i < Math.max(1, t.fotos.length); i += je) {
      szenen.push({ thema: t, fotos: t.fotos.slice(i, i + je), start, dauer: z.sekunden });
      start += z.sekunden;
    }
  }
  return { szenen, dauer: start, durchlaeufe: start ? Math.max(1, Math.round(z.minuten * 60 / start)) : 0 };
}

// Macht aus der Eingabe einen Link, den jedes Handy öffnet. Unbrauchbares ergibt null.
export function qrLink(text) {
  text = text.trim();
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : 'https://' + text);
    return /^https?:$/.test(u.protocol) && !u.hostname.includes('.') ? null : u.href;
  } catch { return null; }
}

export const PLATZHALTER = ['Tag und Uhrzeit eintragen', 'Link eintragen, dann erscheint der QR-Code'];
