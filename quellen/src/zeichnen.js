import qrcode from 'qrcode-generator';
import { passeText, brecheText, ZEILE } from './text.js';
import { farbwelt, kontrast, qrLink, stilVon, reihenfolge, BREITEN } from './modell.js';
import { filmBild } from './film.js';
import { malHintergrund, verlauf, weich } from './hintergrund.js';
import { raus, feder, schwung, auftritt, malStueckweise, STUECKWEISE, JE_ZEICHEN } from './bewegung.js';
import { LUFT, fuelle, gerahmtGemerkt, rahmenHoehe } from './rahmen.js';
import { schriftzug, figur, messer, schriftart as schrift } from './schriftzug.js';

export const B = 1920, H = 1080;
const KOPF = 170, RAND = 70, MIN = 34, BLENDE = 1.5, SCHATTEN = '#07080F';

// Einteilung des Bildes: L ist die Breite des Bereichs für die Ansagen, ox sein linker Rand, sx der linke Rand der Spalte
function einteilung({ seite, breite }) {
  if (seite === 'ohne') return { L: B, ox: 0, sx: null, foto: B };
  const s = BREITEN[breite], L = B - s;
  return { L, ox: seite === 'links' ? s : 0, sx: seite === 'links' ? 0 : L, s, foto: L + 80 };
}
const flaeche = (b, h) => new OffscreenCanvas(b, h);
function schreibe(ctx, gewicht, r, x, y, farbe, art) {
  ctx.font = schrift(gewicht, r.groesse, art);
  ctx.fillStyle = farbe;
  ctx.textBaseline = 'middle';
  r.zeilen.forEach((z, i) => ctx.fillText(z, x, y + (i + 0.5) * r.groesse * ZEILE));
  return r.zeilen.length * r.groesse * ZEILE;
}

// Schwarz wird weiß und umgekehrt, Durchsichtiges bleibt
function negativ(bild) {
  const c = flaeche(bild.width, bild.height), ctx = c.getContext('2d');
  ctx.drawImage(bild, 0, 0);
  ctx.globalCompositeOperation = 'difference';
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(bild, 0, 0);
  return c;
}

// Sorgt dafür, dass jedes freigestellte Logo zu sehen ist: Einfarbiges wird umgekehrt, Farbiges bekommt eine Fläche
function passendesLogo(bild, dunkel) {
  const n = 64, c = flaeche(n, n), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bild, 0, 0, n, n);
  const d = ctx.getImageData(0, 0, n, n).data;
  let deckend = 0, bunt = 0, licht = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    deckend++;
    if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 40) bunt++;
    licht += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  }
  if (!deckend || deckend > 0.98 * n * n) return bild;
  licht /= deckend;
  if (bunt < 0.03 * deckend) return (licht < 128) === dunkel ? negativ(bild) : bild;
  if (dunkel ? licht > 70 : licht < 200) return bild;
  const rand = Math.round(0.12 * Math.min(bild.width, bild.height)), f = flaeche(bild.width + 2 * rand, bild.height + 2 * rand), g = f.getContext('2d');
  g.fillStyle = dunkel ? '#FFFFFF' : '#11131A';
  g.beginPath(); g.roundRect(0, 0, f.width, f.height, rand * 1.5); g.fill();
  g.drawImage(bild, rand, rand);
  return f;
}

// Ein Teil ist alles, was sich im Bild anfassen lässt: key, Lage (x, y, b, h), Drehung d und sein fertiges Bild mit Rand
const probe = () => flaeche(8, 8).getContext('2d');

// Logo, Name und Ort: anfangs als Block oben, jedes für sich zu verschieben.
// teile.marke ist die Lage des ganzen Blocks aus Ständen, in denen er noch ein einziges Teil war.
function gemeindeTeile(z, bild, welt, E, melde) {
  const { logo, teile } = z, a = teile.marke ?? {}, f = a.f ?? 1, x0 = a.x ?? E.ox + RAND, y0 = a.y ?? 18, m = probe(), fertig = [];
  const lf = bild ? Math.min(134 / bild.height, 520 / bild.width) : 0, lb = bild ? bild.width * lf : 0, tx = bild ? lb + 34 : 0;
  const texte = [['gname', 800, logo.name, 54], ['gort', 500, logo.ort, logo.name.trim() ? 40 : 48]].filter(t => t[2].trim()).map(([key, gewicht, roh, max]) => {
    const st = teile[key] ?? {}, text = st.gross ? roh.trim().toUpperCase() : roh.trim(), mm = messer(m, gewicht, st.schrift), r = passeText(mm, text, E.L - 2 * RAND - tx, max * ZEILE, max, MIN);
    if (r.zuKlein && st.x === undefined) melde('Name der Gemeinde');
    return { key, gewicht, st, text, mm, r, breit: zeilen => g => Math.max(40, ...zeilen.map(t => mm(t, g))) };
  });
  const block = Math.max(40, tx + Math.max(0, ...texte.map(t => t.breit(t.r.zeilen)(t.r.groesse))));
  // Platz im Block, samt dessen Größe und Drehung
  const lege = (x, y, b, h) => {
    const w = (a.d ?? 0) * Math.PI / 180, mx = x0 + block * f / 2, my = y0 + 67 * f, dx = x0 + (x + b / 2) * f - mx, dy = y0 + (y + h / 2) * f - my;
    return { x: mx + dx * Math.cos(w) - dy * Math.sin(w) - b * f / 2, y: my + dx * Math.sin(w) + dy * Math.cos(w) - h * f / 2 };
  };
  if (bild) {
    const st = teile.logo ?? {}, k = st.f ?? f, h = bild.height * lf, o = lege(0, (134 - h) / 2, lb, h), c = flaeche(Math.ceil(lb * k), Math.ceil(h * k));
    c.getContext('2d').drawImage(bild, 0, 0, lb * k, h * k);
    fertig.push({ key: 'logo', art: 'logo', x: st.x ?? o.x, y: st.y ?? o.y, b: lb * k, h: h * k, f: k, d: st.d ?? a.d ?? 0, bild: c, rand: 0 });
  }
  let y = (134 - texte.reduce((s, { r }) => s + r.zeilen.length * r.groesse * ZEILE, 0)) / 2;
  for (const { key, gewicht, st, text, mm, r, breit } of texte) {
    // Verschobenes ist nicht mehr an den Platz im Block gebunden und bleibt möglichst in einer Zeile
    const frei = st.x !== undefined, g = frei ? st.g : r.groesse * f, zeilen = frei ? brecheText(mm, text, B - 2 * RAND, g) : r.zeilen;
    const h = r.zeilen.length * r.groesse * ZEILE, o = lege(tx, y, breit(r.zeilen)(r.groesse), h), b = breit(zeilen)(g);
    fertig.push({ key, art: 'pille', x: st.x ?? o.x, y: st.y ?? o.y, b, g, d: st.d ?? a.d ?? 0, ...schriftzug({ zeilen, g, gewicht, schrift: st.schrift, effekt: st.effekt, farbe: st.farbe ?? welt.text, aus: 'links', b, welt }) });
    y += h;
  }
  return fertig;
}

function spaltenTeil(z, welt, E, melde) {
  const { titel, pfeil } = z.rechts;
  if (E.sx === null || !titel.trim()) return null;
  const st = stilVon(z, null, 'spalte'), m = messer(probe(), 800, st.schrift), text = st.gross ? titel.toUpperCase() : titel;
  let b = st.b ?? E.s - 100, x = st.x ?? E.sx + 56, y = st.y, g = st.g, zeilen;
  if (st.x === undefined) {
    const r = passeText(m, text, b, 460, 132, MIN);
    if (r.zuKlein) melde('Text der Spalte');
    g = r.groesse; zeilen = r.zeilen;
    y = (H - zeilen.length * g * ZEILE - (pfeil ? 150 : 0)) / 2;
  } else zeilen = brecheText(m, text, b, g);
  const aus = st.aus ?? 'links', zug = schriftzug({ zeilen, g, gewicht: 800, schrift: st.schrift, effekt: st.effekt, farbe: st.farbe ?? welt.text, aus, b, welt });
  return { key: 'spalte', art: 'text', x, y, b, g, d: st.d ?? 0, aus, ...zug, pfeil: pfeil ? [x + (aus === 'mitte' ? (b - 200) / 2 : aus === 'rechts' ? b - 200 : 0), y + zug.h + 90] : null };
}

function malPfeil(ctx, welt, [px, py], phase) {
  const x = px + 16 + 16 * Math.sin(phase * 5);
  ctx.strokeStyle = welt.akzent; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 8, py); ctx.lineTo(x + 170, py);
  ctx.moveTo(x + 120, py - 50); ctx.lineTo(x + 170, py); ctx.lineTo(x + 120, py + 50);
  ctx.stroke();
}

// Gibt zurück, ob die Kästchen groß genug für eine Handykamera sind
function qr(ctx, link, x, y, groesse) {
  const q = qrcode(0, 'L');
  q.addData(link, 'Byte');
  q.make();
  const n = q.getModuleCount(), s = Math.floor(groesse / (n + 8)), rand = Math.floor((groesse - n * s) / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(x, y, groesse, groesse, 22); ctx.fill();
  ctx.fillStyle = '#000000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + rand + c * s, y + rand + r * s, s, s);
  return s >= 5;
}

function karte(b, h, rund, malen) {
  const c = flaeche(b + 2 * LUFT, h + 2 * LUFT), ctx = c.getContext('2d');
  ctx.save();
  ctx.shadowColor = 'rgba(5,5,20,.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(LUFT, LUFT, b, h, rund); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(LUFT, LUFT, b, h, rund); ctx.clip();
  ctx.translate(LUFT, LUFT);
  malen(ctx);
  ctx.restore();
  return c;
}

const glatteKarte = (bild, b, h, rund, ausschnitt) => karte(b, h, rund, ctx => fuelle(ctx, bild, 0, 0, b, h, ausschnitt));
const kreisKarte = (bild, d, ausschnitt) => karte(d, d, d / 2, ctx => {
  ctx.beginPath(); ctx.arc(d / 2, d / 2, d / 2 - 10, 0, 7); ctx.clip();
  fuelle(ctx, bild, 0, 0, d, d, ausschnitt);
});

function handyKarte(bild, logo, name, ausschnitt, welt) {
  const b = 410, h = 830;
  return karte(b, h, 62, ctx => {
    ctx.fillStyle = '#0B0B0D'; ctx.fillRect(0, 0, b, h);
    ctx.beginPath(); ctx.roundRect(13, 13, b - 26, h - 26, 50); ctx.clip();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, b, h);
    ctx.fillStyle = '#0B0B0D'; ctx.beginPath(); ctx.roundRect(b / 2 - 55, 28, 110, 30, 15); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(62, 118, 28, 0, 7); ctx.clip();
    ctx.fillStyle = logo ? '#E9E9EE' : welt.lichter[0]; ctx.fillRect(30, 86, 64, 64);
    if (logo) { const f = Math.min(56 / logo.width, 56 / logo.height); ctx.drawImage(logo, 62 - logo.width * f / 2, 118 - logo.height * f / 2, logo.width * f, logo.height * f); }
    ctx.restore();
    const r = passeText(messer(ctx, 600), name, b - 140, 34, 28, 14);
    schreibe(ctx, 600, { ...r, zeilen: r.zeilen.slice(0, 1) }, 104, 118 - r.groesse * ZEILE / 2, '#11131A');
    ctx.save();
    ctx.beginPath(); ctx.rect(13, 166, b - 26, 470); ctx.clip();
    if (bild) fuelle(ctx, bild, 13, 166, b - 26, 470, ausschnitt);
    else {
      const g = ctx.createLinearGradient(0, 166, b, 636);
      welt.lichter.forEach((f, i) => g.addColorStop(i / 2, f));
      ctx.fillStyle = g; ctx.fillRect(0, 166, b, 470);
    }
    ctx.restore();
    ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#11131A';
    ctx.fillStyle = '#FF3B64';
    ctx.beginPath(); ctx.moveTo(58, 706); ctx.bezierCurveTo(18, 678, 36, 652, 58, 670); ctx.bezierCurveTo(80, 652, 98, 678, 58, 706); ctx.fill();
    ctx.beginPath(); ctx.arc(122, 681, 19, 0.75 * Math.PI, 2.6 * Math.PI); ctx.lineTo(106, 703); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(166, 664); ctx.lineTo(208, 664); ctx.lineTo(182, 702); ctx.lineTo(178, 680); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#E4E4EA';
    for (const [y, l] of [[732, 270], [762, 190]]) { ctx.beginPath(); ctx.roundRect(38, y, l, 14, 7); ctx.fill(); }
  });
}

// Karten einer Szene: Bild, Mittelpunkt, Drehung in Grad, Nummer des Fotos. Die letzte liegt oben.
function rohkarten(szene, bilder, logo, name, welt) {
  const { art, ausschnitt: a, rahmen, teile } = szene.thema;
  // Mit Rahmen, wenn das Thema oder das einzelne Foto einen hat
  const mit = (bild, nr, b, h, sonst) => { const s = teile['karte' + nr] ?? {}, r = s.rahmen ?? rahmen; return r && r !== 'ohne' ? gerahmtGemerkt(bild, r, { b, h, ausschnitt: a, farbe: s.farbe, akzent: welt.akzent, notiz: s.notiz }) : sonst(); };
  const fotoKarte = (bild, b, h, rund, a, nr) => mit(bild, nr, b, h, () => glatteKarte(bild, b, h, rund, a)), rundeKarte = (bild, d, a, nr) => mit(bild, nr, d * 0.86, d, () => kreisKarte(bild, d, a));
  const fotos = szene.fotos.map(f => bilder.get(f)).filter(Boolean), [p, q, r] = fotos;
  if (art === 'handy') {
    const liste = [];
    if (q) liste.push([fotoKarte(q, 330, 420, 30, a, 1), 880, 400, -9, 1]);
    if (r) liste.push([fotoKarte(r, 330, 400, 30, a, 2), 1290, 760, 10, 2]);
    liste.push([handyKarte(p, logo, name, a, welt), q ? 1075 : 1060, 560, 4, 0]);
    return liste;
  }
  if (art === 'collage') {
    if (fotos.length === 1) return [[fotoKarte(p, 600, 720, 36, a, 0), 1060, 580, 3, 0]];
    if (fotos.length === 2) return [[fotoKarte(q, 420, 520, 32, a, 1), 1210, 390, 6, 1], [fotoKarte(p, 480, 600, 32, a, 0), 960, 660, -4, 0]];
    if (r) return [[fotoKarte(q, 400, 480, 32, a, 1), 1215, 370, 7, 1], [fotoKarte(r, 400, 340, 32, a, 2), 1200, 850, -5, 2], [fotoKarte(p, 440, 580, 32, a, 0), 930, 590, -4, 0]];
  }
  if (art === 'kreise') {
    if (fotos.length === 1) return [[rundeKarte(p, 700, a, 0), 1050, 570, 0, 0]];
    if (fotos.length === 2) return [[rundeKarte(q, 420, a, 1), 1210, 330, 0, 1], [rundeKarte(p, 560, a, 0), 1010, 710, 0, 0]];
    if (r) return [[rundeKarte(q, 400, a, 1), 1215, 330, 0, 1], [rundeKarte(r, 340, a, 2), 1255, 850, 0, 2], [rundeKarte(p, 540, a, 0), 960, 620, 0, 0]];
  }
  return [];
}

// Neben Karten bleibt dem Text diese Breite. Bei wenig Platz werden beide schmaler, bei viel rücken die Karten nach rechts.
const enge = L => Math.min(1, L / 1440), schub = L => Math.max(0, (L - 1440) / 2);
const textBreite = L => Math.round(600 * enge(L) + 0.7 * schub(L));

// Laufschrift: eine einzige lange Zeile, die durch ihr Textfeld zieht
function laufband(m, gewicht, st, inhalt, g, f, welt) {
  const lang = Math.min(9000, messer(m, gewicht, st.schrift)(inhalt.trim(), g) + 4);
  return { ...schriftzug({ zeilen: [inhalt.trim()], g, gewicht, schrift: st.schrift, effekt: st.effekt, farbe: st.farbe ?? f, b: lang, welt }), lang };
}

// Karten an ihrem Platz: automatisch angeordnet oder dort, wo sie jemand hingeschoben hat. x und y meinen die Mitte.
function karten(szene, bilder, logo, name, welt, { L }) {
  const f = enge(L), mitteY = (H + KOPF) / 2 - 50, t = szene.thema, um = t.platz === 'rechts';
  return rohkarten(szene, bilder, logo, name, welt).map(([bild, x, y, grad, nr]) => {
    // Links liegt das Logo darüber, deshalb sind die Karten dort etwas kleiner und tiefer
    const key = 'karte' + nr, k = f * 0.86, auto = um ? { x: 60 + schub(L) / 2 + (1440 - x) * k, y: 590 + (y - 560) * k, f: k, d: -grad } : { x: schub(L) + x * f, y: mitteY + (y - mitteY) * f, f, d: grad };
    const p = { ...auto, ...t.teile[key] };
    return { key, art: 'karte', bild, ...p, b: (bild.width - 2 * LUFT) * p.f, h: (bild.height - 2 * LUFT) * p.f };
  });
}

// Texte, QR-Code, Figuren und freie Bilder einer Szene. Über großen Fotos ist Text weiß, sonst richtet er sich nach der Farbwelt.
function textTeile(szene, index, plan, z, bilder, welt, { L }, melde) {
  const t = szene.thema, breit = t.art === 'gross' || (t.art !== 'handy' && !szene.fotos.length), m = probe();
  const aufFoto = t.art === 'gross' && szene.fotos.length > 0, um = t.platz === 'rechts', wo = breit ? t.platz : 'standard';
  const farbe = aufFoto ? '#FFFFFF' : welt.text, akzent = aufFoto && !welt.dunkel ? '#FFFFFF' : welt.akzent;
  const link = t.link.trim(), QR = breit ? 270 : 240, UNTEN = H - 95;
  const breite = breit ? L - 2 * RAND - (link ? QR + 110 : 0) : textBreite(L), x0 = um ? L - RAND - breite : RAND;
  const richtung = wo === 'mitte' || wo === 'untenmitte' ? 'mitte' : breit && um ? 'rechts' : 'links';
  const zeilen = t.zeilen.map((text, i) => [text, i]).filter(([text]) => text.trim()), fertig = [];
  const qrUnten = link && !breit ? QR + 40 : 0, platz = UNTEN - KOPF - 120 - qrUnten;

  // Erst jedes Feld für sich, dann alle gemeinsam kleiner, bis der ganze Block passt
  const setzen = skala => {
    const teile = [], eng = [];
    const setze = (key, feld, text, gewicht, h, max, abstand, f = farbe) => {
      const st = stilVon(z, t, key), inhalt = st.gross ? text.toUpperCase() : text;
      const luft = ['kasten', 'glas'].includes(st.effekt) ? 0.3 : 0; // Kästen ragen über die Schrift hinaus
      const r = passeText(messer(m, gewicht, st.schrift), inhalt, breite * (1 - luft * 0.2), Math.max(h * skala, MIN * ZEILE + 1), Math.max(MIN, Math.round(max * skala)), MIN);
      if (r.zuKlein) eng.push(feld);
      if (r.zeilen.length) teile.push({ key, st, inhalt, r, gewicht, abstand: abstand + luft * r.groesse, feld, f, h: r.zeilen.length * r.groesse * ZEILE + luft * r.groesse });
    };
    setze('titel', 'Titel', t.titel, 800, breit ? 250 : 330, breit ? 112 : 96, 0);
    zeilen.forEach(([text, nr], i) => setze('z' + nr, 'Textzeile', text, i ? 500 : 600, Math.min(120, 280 / zeilen.length), i ? 46 : 54, i ? 4 : 24, i ? farbe : akzent));
    setze('kontakt', 'Kontakt', t.kontakt, 600, 90, 42, 24);
    return { teile, eng, summe: teile.reduce((s, p, i) => s + p.h + (i ? p.abstand : 0) + (p.feld === 'Kontakt' ? 26 : 0), 0) };
  };
  const erster = setzen(1);
  let satz = erster;
  for (let skala = 0.95; satz.summe > platz && skala >= 0.35; skala -= 0.05) satz = setzen(skala);
  const { teile, summe } = satz;
  if (satz.eng.length || summe > platz) for (const f of new Set((erster.eng.length ? erster : satz).eng.concat(summe > platz ? 'Text' : []))) melde(`${t.name}: ${f}`);
  let y = wo === 'oben' ? KOPF + 130 : breit && wo !== 'mitte' ? UNTEN - summe : KOPF + 120 + Math.max(0, platz - summe) / 2;

  // Ein Text an seinem automatischen oder selbst gewählten Platz
  const text = (key, { inhalt, gewicht, st, r, x, y, b, f, folge }) => {
    const frei = st.x !== undefined, g = frei ? st.g : r.groesse, breiteFeld = frei ? st.b : b;
    const zug = schriftzug({ zeilen: frei ? brecheText(messer(m, gewicht, st.schrift), inhalt, breiteFeld, g) : r.zeilen, g, gewicht, schrift: st.schrift, effekt: st.effekt, farbe: st.farbe ?? f, aus: st.aus ?? richtung, b: breiteFeld, welt });
    if (st.bew === 'laufschrift') return fertig.push({ key, art: 'text', x: frei ? st.x : x, y: frei ? st.y : y, b: breiteFeld, g, d: st.d ?? 0, aus: 'links', folge, ...laufband(m, gewicht, st, inhalt, g, f, welt) });
    fertig.push({ key, art: 'text', x: frei ? st.x : x, y: frei ? st.y : y, b: breiteFeld, g, d: st.d ?? 0, aus: st.aus ?? richtung, folge, ...zug });
  };

  if (link) {
    const st = t.teile.qr ?? {}, G = Math.round(QR * (st.f ?? 1)), ziel = qrLink(link);
    const [qx, qy] = breit ? [um ? RAND + 60 : L - RAND - QR - 60, wo === 'oben' ? KOPF + 50 : UNTEN - QR] : [x0, Math.min(y + summe + 40, UNTEN - QR + 40)];
    let gut = false;
    if (ziel) try {
      const c = flaeche(G, G);
      gut = qr(c.getContext('2d'), ziel, 0, 0, G);
      fertig.push({ key: 'qr', art: 'qr', x: st.x ?? qx, y: st.y ?? qy, b: G, h: G, f: st.f ?? 1, d: st.d ?? 0, folge: 5, bild: c, rand: 0 });
    } catch { /* zu lang für einen QR-Code */ }
    if (!gut) melde(`${t.name}: ${!ziel ? 'Link ist nicht gültig' : st.f < 1 ? 'QR-Code ist zu klein' : 'Link ist zu lang für den QR-Code'}`);
  }
  if (t.name.trim() && t.name.trim() !== t.titel.trim()) {
    const st = stilVon(z, t, 'name'), wort = st.gross ? t.name.trim().toUpperCase() : t.name.trim(), r = passeText(messer(m, 600, st.schrift), wort, breite - 48, 46, 36, MIN);
    const g = st.x !== undefined ? st.g : r.groesse, k = g / 36, erste = st.x !== undefined ? wort : r.zeilen[0];
    const b = messer(m, 600, st.schrift)(erste, g) + 48 * k, h = 60 * k, hell = welt.dunkel || aufFoto, c = flaeche(Math.ceil(b), Math.ceil(h)), ctx = c.getContext('2d');
    const grund = st.farbe ?? (hell ? '#FFFFFF' : welt.text);
    ctx.fillStyle = grund;
    ctx.beginPath(); ctx.roundRect(0, 0, b, h, h / 2); ctx.fill();
    schreibe(ctx, 600, { groesse: g, zeilen: [erste] }, 24 * k, h / 2 - g * ZEILE / 2 + 2, kontrast('#FFFFFF', grund) >= 3 ? '#FFFFFF' : '#11131A', st.schrift);
    const x = richtung === 'mitte' ? x0 + (breite - b) / 2 : richtung === 'rechts' ? x0 + breite - b : x0;
    fertig.push({ key: 'name', art: 'pille', x: st.x ?? x, y: st.y ?? y - 82, b, h, g, d: st.d ?? 0, folge: 0, bild: c, rand: 0 });
  }
  teile.forEach((p, i) => {
    if (i) y += p.abstand;
    if (p.feld === 'Kontakt') {
      if (p.st.x === undefined) {
        const b = Math.min(420, breite), c = flaeche(b, 3), ctx = c.getContext('2d');
        ctx.globalAlpha = 0.5; ctx.fillStyle = farbe; ctx.fillRect(0, 0, b, 3);
        fertig.push({ key: 'kontakt', deko: true, x: richtung === 'mitte' ? x0 + (breite - b) / 2 : richtung === 'rechts' ? x0 + breite - b : x0, y, b, h: 3, d: 0, folge: i + 1, bild: c, rand: 0 });
      }
      y += 26;
    }
    text(p.key, { ...p, x: x0, y, b: breite, folge: i + 1 });
    y += p.h;
  });
  const hinten = [];
  t.extra.forEach((e, i) => {
    const key = 'e' + e.id, st = { ...stilVon(z, t, key) }, folge = teile.length + 1 + i;
    if (e.form) {
      const zug = figur(e.form, st.b, st.g, st.farbe ?? welt.akzent);
      fertig.push({ key, art: 'figur', x: st.x, y: st.y, b: st.b, h: st.g, g: st.g, d: st.d ?? 0, folge, ...zug });
    } else if (e.bild) {
      const b = bilder.get(e.bild);
      if (b && st.rahmen && st.rahmen !== 'ohne') {
        const roh = Math.min(1200, Math.max(300, Math.ceil(st.b / 300) * 300)), h = rahmenHoehe(st.rahmen, roh, b), c = gerahmtGemerkt(b, st.rahmen, { b: roh, h, ausschnitt: st.ausschnitt, farbe: st.farbe, akzent: welt.akzent, notiz: st.notiz }), k = st.b / (c.width - 2 * LUFT);
        fertig.push({ key, art: 'bild', x: st.x, y: st.y, b: st.b, h: (c.height - 2 * LUFT) * k, d: st.d ?? 0, folge, bild: c, rand: 0, strecken: true, luft: LUFT * k });
      } else if (b) fertig.push({ key, art: 'bild', x: st.x, y: st.y, b: st.b, h: st.b * b.height / b.width, d: st.d ?? 0, folge, bild: b, rand: 0, strecken: true });
    } else if (e.text.trim()) text(key, { inhalt: st.gross ? e.text.toUpperCase() : e.text, gewicht: 700, st, f: farbe, folge });
    if (st.hinten && fertig.at(-1)?.key === key) hinten.push(fertig.pop());
  });

  const n = plan.szenen.length;
  if (n > 1) {
    const s = Math.min(34, (L - 2 * RAND) / n), c = flaeche(L, 60), ctx = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      ctx.globalAlpha = i === index ? 1 : 0.35;
      ctx.fillStyle = farbe;
      ctx.beginPath(); ctx.arc(RAND + 8 + i * s, 18, Math.min(8, s / 3), 0, 7); ctx.fill();
    }
    fertig.push({ key: null, x: 0, y: H - 60, b: L, h: 60, d: 0, folge: -1, bild: c, rand: 0 });
  }
  return [...hinten, ...fertig];
}

// Ein großes Foto ist so breit wie E.foto und geht zur Spalte hin im Hintergrund auf
function schleier(welt, FOTO) {
  const c = flaeche(FOTO, H), ctx = c.getContext('2d');
  ctx.fillStyle = verlauf(ctx.createLinearGradient(0, H * 0.28, 0, H), SCHATTEN, 0, 0.86);
  ctx.fillRect(0, 0, FOTO, H);
  ctx.fillStyle = verlauf(ctx.createLinearGradient(0, KOPF * 0.4, 0, KOPF * 2.2), welt.grund, welt.dunkel ? 0.8 : 0.94, 0);
  ctx.fillRect(0, 0, FOTO, H);
  return c;
}

function maske({ foto: FOTO, sx }) {
  const c = flaeche(FOTO, H), ctx = c.getContext('2d');
  ctx.fillStyle = verlauf(sx ? ctx.createLinearGradient(FOTO - 420, 0, FOTO, 0) : ctx.createLinearGradient(420, 0, 0, 0), '#000000', 1, sx === null ? 1 : 0);
  ctx.fillRect(0, 0, FOTO, H);
  return c;
}

// Feste Teile werden je Zeitplan nur einmal gemalt. Nach jeder Änderung braucht es daher einen neuen Zeitplan.
const vorrat = new WeakMap();
function vorbereiten(z, plan, bilder) {
  let v = vorrat.get(plan);
  if (v) return v;
  const zuKlein = new Set(), melde = f => zuKlein.add(f), E = einteilung(z.rechts);
  const original = bilder.get(z.logo.bild), imHandy = original && passendesLogo(original, false);
  // Jede Farbwelt braucht eigenes Logo, eigene Spalte und eigenen Schatten über Fotos
  const welten = new Map();
  const weltVon = name => {
    let w = welten.get(name);
    if (w) return w;
    const welt = farbwelt({ ...z, farbwelt: name });
    w = { name, welt, gemeinde: gemeindeTeile(z, original && passendesLogo(original, welt.dunkel), welt, E, melde), spalte: spaltenTeil(z, welt, E, melde), schleier: null };
    welten.set(name, w);
    return w;
  };
  const wie = i => { const t = plan.szenen[i]?.thema; return { w: weltVon(t?.farbwelt || z.farbwelt), grund: t?.grund ?? z.grund }; };
  const texte = plan.szenen.map((s, i) => textTeile(s, i, plan, z, bilder, wie(i).w.welt, E, melde).map(t => [t.x, t.y, t.b, t.h, t.folge]));
  // Fertig gemalte Szenen brauchen viel Speicher, deshalb bleiben nur die letzten acht liegen
  const fertig = new Map();
  const szene = i => {
    let e = fertig.get(i);
    if (e) return e;
    const s = plan.szenen[i], t = s?.thema, { w, grund } = wie(i), name = z.logo.name.trim() || z.logo.ort;
    const text = s ? textTeile(s, i, plan, z, bilder, w.welt, E, () => {}) : [], fotos = s ? karten(s, bilder, imHandy, name, w.welt, E) : [];
    fotos.forEach((k, nr) => Object.assign(k, { nr, von: fotos.length }));
    const alle = [...w.gemeinde, w.spalte].filter(Boolean), je = new Map();
    const lege = (teile, gemeinsam) => { for (const x of teile) if (x.key) je.set(x.key, [...(je.get(x.key) ?? []), { ...x, gemeinsam, ein: (gemeinsam ? z : t).teile[x.key] ?? {} }]); };
    const hinten = text.filter(x => x.key && t.teile[x.key]?.hinten);
    lege(fotos); lege(alle, true); lege(hinten); lege(text.filter(x => !hinten.includes(x)));
    const ebenen = reihenfolge(t?.ordnung ?? [], [...je.keys()]);
    e = { w, grund, ebenen: ebenen.map(k => je.get(k)), punkte: text.find(x => !x.key), foto: t?.art === 'gross' ? bilder.get(s.fotos[0]) : null };
    if (fertig.size >= 8) fertig.delete(fertig.keys().next().value);
    fertig.set(i, e);
    return e;
  };
  v = { E, bilder, szene, texte, maske: null, puffer: null, zweiter: null, zuKlein: null, meldungen: zuKlein };
  if (!plan.szenen.length) wie(0);
  v.zuKlein = [...zuKlein];
  vorrat.set(plan, v);
  return v;
}

// Steht die Spalte links, wandert auch das Licht dorthin
function gespiegelt(ctx, E, malen) {
  ctx.save();
  if (E.sx === 0) { ctx.translate(B, 0); ctx.scale(-1, 1); }
  malen();
  ctx.restore();
}

function malGrund(ctx, v, s, phase, deckung, lauf) {
  const male = ziel => {
    const tun = () => malHintergrund(ziel, s.grund, s.w.welt, phase, v.bilder, lauf);
    ['foto', 'film'].includes(s.grund.art) ? tun() : gespiegelt(ziel, v.E, tun); // ein eigenes Bild nie spiegeln
  };
  if (deckung === 1) return male(ctx);
  v.zweiter ??= flaeche(B, H);
  const c = v.zweiter.getContext('2d');
  c.globalAlpha = 1; male(c);
  ctx.globalAlpha = deckung; ctx.drawImage(v.zweiter, 0, 0); ctx.globalAlpha = 1;
}

function malFoto(ctx, plan, v, i, zeit, deckung) {
  const { foto, w } = v.szene(i), { E } = v, FOTO = E.foto, thema = plan.szenen[i].thema;
  if (!foto) return;
  v.puffer ??= flaeche(FOTO, H); v.maske ??= maske(E); w.schleier ??= schleier(w.welt, FOTO);
  const m = v.puffer.getContext('2d');
  m.globalCompositeOperation = 'copy';
  m.fillStyle = SCHATTEN; m.fillRect(0, 0, FOTO, H);
  m.globalCompositeOperation = 'source-over';
  // Kamerafahrt: abwechselnd nach links und rechts, dabei langsam näher heran
  const weg = (zeit + BLENDE) / (plan.szenen[i].dauer + BLENDE), seite = i % 2 ? 1 : -1;
  fuelle(m, foto, 45 * seite * (1 - 2 * weg), 0, FOTO, H, thema.ausschnitt, 1.07 + 0.12 * weg);
  m.drawImage(w.schleier, 0, 0);
  // Steht der Text oben oder in der Mitte, braucht auch dort das Foto etwas Schatten
  if (thema.platz === 'oben' || thema.platz === 'mitte') { m.globalAlpha = 0.45; m.fillRect(0, 0, FOTO, H); m.globalAlpha = 1; }
  m.globalCompositeOperation = 'destination-in';
  m.drawImage(v.maske, 0, 0);
  ctx.globalAlpha = deckung; ctx.drawImage(v.puffer, E.sx === 0 ? B - FOTO : 0, 0); ctx.globalAlpha = 1;
}

const schweben = (phase, k) => [14 * Math.sin(phase * 2 + k * 2.1), 1.3 * Math.sin(phase + k)];

// Malt ein Teil um seine Mitte
function setze(ctx, t, ox, dx, dy, zoom, drehung, malen) {
  const { x, y, b, h } = t, karte = t.art === 'karte';
  ctx.save();
  ctx.translate(ox + x + (karte ? 0 : b / 2) + dx, y + (karte ? 0 : h / 2) + dy);
  if (t.d + drehung) ctx.rotate((t.d + drehung) * Math.PI / 180);
  if (zoom !== 1) ctx.scale(zoom, zoom);
  if (!karte) ctx.translate(-b / 2, -h / 2);
  malen();
  ctx.restore();
}

// still: beim Bearbeiten steht alles dort, wo die Griffe sind. fotos und texte: Deckung beim Übergang.
function malTeil(ctx, v, t, { zeit, fotos, texte, phase, still }) {
  const { ein } = t, deck = ein.deck ?? 1, rein = ein.rein ?? 'auto', bew = still ? 'ruhig' : ein.bew, ox = t.gemeinsam ? 0 : v.E.ox;
  if (ein.weg) return;
  if (t.art === 'karte') {
    const k = t.nr, u = still ? 9 : (zeit + BLENDE * 0.6 - k * 0.22) / 1.1, da = feder(u), alt = !ein.bew;
    const [sy, sd] = alt ? schweben(phase, k) : [0, 0], [mx, my, mz, md] = schwung(bew, phase, k);
    const [vx, vy] = [[260, -420], [420, 300], [-160, 520]][(k + 3 - t.von) % 3], [ax, ay, az, ad] = rein === 'auto' ? [(1 - da) * vx, (1 - da) * vy, 1, (1 - da) * 22] : auftritt(rein, da);
    ctx.globalAlpha = deck * fotos * raus(u * 1.6);
    setze(ctx, t, ox, ax + mx, ay + sy + my, t.f * az * mz, sd + ad + md, () => ctx.drawImage(t.bild, -t.bild.width / 2, -t.bild.height / 2));
    ctx.globalAlpha = 1;
    return;
  }
  const folge = t.folge ?? 0, start = zeit + BLENDE / 2 - folge * 0.14, stueckweise = STUECKWEISE.includes(rein) && t.stuecke && !t.lang;
  const da = t.gemeinsam || still ? 1 : raus(start / 0.9), deckung = t.gemeinsam ? fotos : texte;
  if (!deckung || start <= 0 && !t.gemeinsam && !still) return;
  const [mx, my, mz, md] = schwung(bew, phase, folge), her = v.E.sx === 0 ? -1 : 1;
  const [ax, ay, az, ad] = stueckweise ? [0, 0, 1, 0] : rein === 'auto' || (STUECKWEISE.includes(rein)) ? [-her * (1 - da) * 140, 0, 1, 0] : auftritt(rein, da);
  const alpha = deck * deckung * (stueckweise ? 1 : Math.min(1, da * 1.2)), dx = t.gemeinsam ? 0 : -her * (1 - deckung) * 60;
  ctx.globalAlpha = alpha;
  setze(ctx, t, ox, ax + mx + dx, ay + my, az * mz, ad + md, () => {
    if (t.lang) {
      // Von rechts herein, links hinaus, dann wieder von vorn
      const weg = still ? 0 : t.b - ((Math.max(0, start) * 240) % (t.b + t.lang));
      ctx.beginPath(); ctx.rect(0, -t.rand, t.b, t.h + 2 * t.rand); ctx.clip();
      ctx.drawImage(t.bild, weg - t.rand, -t.rand);
    } else if (t.stuecke && !still && (stueckweise || JE_ZEICHEN.includes(bew))) malStueckweise(ctx, t, t.gemeinsam ? '' : stueckweise ? rein : '', bew, start, phase, alpha);
    else if (t.strecken) { const l = t.luft ?? 0; ctx.drawImage(t.bild, -l, -l, t.b + 2 * l, t.h + 2 * l); }
    else ctx.drawImage(t.bild, -t.rand, -t.rand);
    if (t.pfeil) malPfeil(ctx, v.szene(v.jetzt).w.welt, [t.pfeil[0] - t.x, t.pfeil[1] - t.y], phase);
  });
  ctx.globalAlpha = 1;
}

// Wo gerade was liegt, für das Anfassen im Bild. Die Lage ist die gespeicherte, ox der linke Rand des Ansagenbereichs.
function orte(v, s, phase) {
  return s.ebenen.flatMap(e => e.filter(t => !t.deko && !t.ein.weg).map(t => ({
    key: t.key, art: t.art, x: t.x, y: t.y, b: t.b, h: t.h, g: t.g, f: t.f, d: t.d, aus: t.aus,
    ...(t.gemeinsam ? { alle: true, ox: 0 } : { ox: v.E.ox }), ...(t.art === 'karte' ? { mitte: true, sy: t.ein.bew ? 0 : schweben(phase, t.nr)[0] } : {}),
  })));
}

// Vor dem genauen Zeichnen aufrufen: lädt die Bilder eigener Hintergrundvideos, die zur Zeit t gebraucht werden
export async function bereite(z, plan, bilder, t) {
  t = ((t % plan.dauer) + plan.dauer) % plan.dauer;
  const i = plan.szenen.findIndex(s => t < s.start + s.dauer), lauf = { anteil: t / plan.dauer, dauer: plan.dauer };
  for (const s of [plan.szenen[i], plan.szenen[(i + 1) % plan.szenen.length]]) {
    const g = s?.thema.grund ?? z.grund, film = g.art === 'film' && bilder.get(g.bild);
    if (film) await film.hole(filmBild(film, g.tempo, lauf));
  }
}

export function zeichne(ctx, z, plan, bilder, t, { still = false } = {}) {
  const v = vorbereiten(z, plan, bilder), n = plan.szenen.length;
  t = n ? ((t % plan.dauer) + plan.dauer) % plan.dauer : 0;
  const phase = n ? 2 * Math.PI * Math.max(1, Math.round(plan.dauer / 20)) * t / plan.dauer : 0;
  const i = n ? plan.szenen.findIndex(s => t < s.start + s.dauer) : 0, s = plan.szenen[i], zeit = n ? t - s.start : 9;
  const rest = n ? s.dauer - zeit : 9, anteil = !still && rest < BLENDE ? 1 - rest / BLENDE : 0, naechste = n ? (i + 1) % n : 0;
  const a = v.szene(i), b = v.szene(naechste), blende = weich(anteil), spaeter = anteil >= 0.5;
  const gleich = a.w === b.w && ['art', 'bild', 'staerke', 'tempo'].every(k => a.grund[k] === b.grund[k]), lauf = n ? { anteil: t / plan.dauer, dauer: plan.dauer } : null;
  malGrund(ctx, v, a, phase, 1, lauf);
  if (anteil && !gleich) malGrund(ctx, v, b, phase, blende, lauf);
  if (n) malFoto(ctx, plan, v, i, zeit, 1 - (b.foto ? 0 : blende));
  if (anteil) malFoto(ctx, plan, v, naechste, -rest, blende);

  // Die Bilder blenden ineinander, die Texte nacheinander, damit sie nie übereinander liegen. Logo und Spalte bleiben stehen
  // und wechseln nur, wenn sich die Farbwelt ändert.
  const wechsel = a.w === b.w ? 1 : spaeter ? weich(2 * anteil - 1) : weich(1 - 2 * anteil), vorn = spaeter ? b : a;
  const alt = { zeit, fotos: 1 - blende, texte: spaeter ? 0 : weich(1 - 2 * anteil), phase, still }, neu = { zeit: -rest, fotos: blende, texte: spaeter ? 1 : 0, phase };
  v.jetzt = spaeter ? naechste : i;
  const grenze = s => { const g = s.ebenen.findIndex(e => e[0].gemeinsam); return g < 0 ? s.ebenen.length : g; };
  const male = (ebenen, wie) => { for (const e of ebenen) for (const x of e) malTeil(ctx, v, x, x.gemeinsam ? { ...wie, fotos: anteil ? wechsel : 1 } : wie); };
  const ga = grenze(a), gb = grenze(b), oben = (s, g, mit) => s.ebenen.slice(g).filter(e => mit || !e[0].gemeinsam);
  male(a.ebenen.slice(0, ga), alt);
  if (anteil) male(b.ebenen.slice(0, gb), neu);
  male(oben(a, ga, !spaeter), alt);
  if (anteil) male(oben(b, gb, spaeter), neu);
  const punkte = vorn.punkte;
  if (punkte) { ctx.globalAlpha = spaeter ? 1 : alt.texte; ctx.drawImage(punkte.bild, v.E.ox + punkte.x, punkte.y); ctx.globalAlpha = 1; }
  return { zuKlein: v.zuKlein, flaechen: v.texte, orte: orte(v, vorn, phase), ebenen: vorn.ebenen.map(e => ({ key: e[0].key, alle: !!e[0].gemeinsam, weg: !!e[0].ein.weg })) };
}

// Findet zu lange Texte und schlechte Links in allen Themen des Zeitplans, ohne zu zeichnen
export function pruefeTexte(z, plan, bilder) {
  const zuKlein = new Set(), melde = f => zuKlein.add(f), E = einteilung(z.rechts), welt = farbwelt(z), bild = bilder.get(z.logo.bild);
  spaltenTeil(z, welt, E, melde);
  gemeindeTeile(z, bild && passendesLogo(bild, welt.dunkel), welt, E, melde);
  plan.szenen.forEach((s, i) => { if (s.thema !== plan.szenen[i - 1]?.thema) textTeile(s, i, plan, z, bilder, farbwelt({ ...z, farbwelt: s.thema.farbwelt || z.farbwelt }), E, melde); });
  return [...zuKlein];
}
