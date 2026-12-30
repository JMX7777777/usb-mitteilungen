// Schreibt den Kopf einer MP4-Datei, deren Bilddaten aus einem mehrfach wiederholten Durchlauf bestehen.
const u16 = n => [n >> 8 & 255, n & 255];
const u32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255];
const wort = s => [...s].map(c => c.charCodeAt(0));
const null_ = n => Array(n).fill(0);

function verbinde(teile) {
  const aus = new Uint8Array(teile.reduce((s, t) => s + t.length, 0));
  let p = 0;
  for (const t of teile) { aus.set(t, p); p += t.length; }
  return aus;
}
const kasten = (name, ...teile) => { const t = verbinde(teile); return verbinde([u32(t.length + 8), wort(name), t]); };
const liste = zahlen => { const a = new Uint8Array(zahlen.length * 4), v = new DataView(a.buffer); zahlen.forEach((n, i) => v.setUint32(i * 4, n)); return a; };
const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);
const FARBEN = {
  primaries: { bt709: 1, bt470bg: 5, smpte170m: 6 },
  transfer: { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 },
  matrix: { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 },
};

export function mp4Kopf({ breite, hoehe, fps, groessen, schluessel, male, avcC, farbe }) {
  const n = groessen.length, alle = n * male, JE = fps / 2, takt = fps * 1000;
  const ms = Math.round(alle / fps * 1000), einheiten = alle * 1000;
  const laenge = groessen.reduce((a, b) => a + b, 0), daten = laenge * male;
  if (daten > 4.2e9) throw new Error('Das Video wäre zu groß. Bitte unter „Video“ eine kürzere Länge wählen.');

  // Stücke zu je einer halben Sekunde; das letzte eines Durchlaufs darf kürzer sein
  const stuecke = [];
  for (let i = 0, p = 0; i < n; i += JE) {
    const g = groessen.slice(i, i + JE);
    stuecke.push({ p, anzahl: g.length });
    p += g.reduce((a, b) => a + b, 0);
  }
  const verteilung = [];
  let vorher = 0;
  for (let r = 0; r < male; r++) stuecke.forEach((s, i) => {
    if (s.anzahl !== vorher) verteilung.push(r * stuecke.length + i + 1, s.anzahl, 1);
    vorher = s.anzahl;
  });
  const wiederholt = (werte, je) => Array.from({ length: male }, (_, r) => werte.map(w => w + r * je)).flat();
  const [c1, c2, c3] = Object.keys(FARBEN).map(k => FARBEN[k][farbe?.[k]]);
  const colr = [c1, c2, c3].includes(undefined) ? [] : [kasten('colr', wort('nclx'), u16(c1), u16(c2), u16(c3), [farbe.fullRange ? 128 : 0])];

  const ftyp = kasten('ftyp', wort('isom'), u32(512), wort('isomiso2avc1mp41'));
  const moov = start => kasten('moov',
    kasten('mvhd', null_(12), u32(1000), u32(ms), u32(0x10000), u16(0x100), null_(10), MATRIX, null_(24), u32(2)),
    kasten('trak',
      kasten('tkhd', u32(3), null_(8), u32(1), null_(4), u32(ms), null_(16), MATRIX, u32(breite * 65536), u32(hoehe * 65536)),
      kasten('mdia',
        kasten('mdhd', null_(12), u32(takt), u32(einheiten), u16(0x55C4), u16(0)),
        kasten('hdlr', null_(8), wort('vide'), null_(12), wort('Video'), [0]),
        kasten('minf',
          kasten('vmhd', u32(1), null_(8)),
          kasten('dinf', kasten('dref', null_(4), u32(1), kasten('url ', u32(1)))),
          kasten('stbl',
            kasten('stsd', null_(4), u32(1), kasten('avc1', null_(6), u16(1), null_(16), u16(breite), u16(hoehe),
              u32(0x480000), u32(0x480000), null_(4), u16(1), null_(32), u16(24), u16(0xFFFF), kasten('avcC', avcC), ...colr)),
            kasten('stts', null_(4), u32(1), u32(alle), u32(1000)),
            kasten('stss', ...(k => [null_(4), u32(k.length), liste(k)])(wiederholt(schluessel.flatMap((s, i) => s ? [i + 1] : []), n))),
            kasten('stsc', null_(4), u32(verteilung.length / 3), liste(verteilung)),
            kasten('stsz', null_(8), u32(alle), liste(wiederholt(groessen, 0))),
            kasten('stco', null_(4), u32(stuecke.length * male), liste(wiederholt(stuecke.map(s => start + s.p), laenge))))))));
  const anfang = ftyp.length + moov(0).length + 8;
  return verbinde([ftyp, moov(anfang), u32(daten + 8), wort('mdat')]);
}
