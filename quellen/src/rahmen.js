// Fotos in Rahmen: Polaroid, Klebestreifen, Film, Briefmarke, Formen und mehr. Alles hier gezeichnet.
import { herzPfad, sternPfad } from './deko.js';
import { familie } from './schriftzug.js';
export const LUFT = 90; // Platz für den Schatten rund um eine Karte
// Name, Suchwörter, Farbe änderbar?, Platz für Text?
export const FOTORAHMEN = {
  polaroid: ['Polaroid', 'sofortbild', true, true], klebe: ['Polaroid mit Klebeband', 'sofortbild tape pinnwand', true, true], nadel: ['Polaroid mit Pinnnadel', 'sofortbild pinnwand', true, true], stapel: ['Fotostapel', 'mehrere sofortbild', true, false],
  weiss: ['Breiter Rand', 'passepartout', true, false], linie: ['Feine Linie', 'schlicht edel', true, false], gold: ['Goldrahmen', 'edel bilderrahmen hochzeit', false, false], holz: ['Holzrahmen', 'bilderrahmen', false, false], neon: ['Neonlicht', 'leuchten party', true, false],
  film: ['Filmstreifen', 'kino', false, false], marke: ['Briefmarke', 'post', true, false], riss: ['Gerissenes Papier', 'collage', true, false], fenster: ['Internetfenster', 'browser online', false, false], sucher: ['Kamerasucher', 'foto video aufnahme', true, false],
  kreis: ['Kreis', 'rund', true, false], herz: ['Herz', 'liebe', false, false], stern: ['Stern', 'weihnachten', false, false], blume: ['Blume', 'frühling', false, false], fleck: ['Weiche Form', 'modern', false, false], bogen: ['Bogen', 'kirchenfenster tür', true, false],
};
const FORM = ['kreis', 'herz', 'stern', 'blume', 'fleck'], POLAROID = ['polaroid', 'klebe', 'nadel'];
export const rahmenHoehe = (art, b, bild) => FORM.includes(art) ? b : POLAROID.includes(art) ? b * 1.2 : art === 'bogen' ? b * 1.3 : b * Math.min(1.5, Math.max(0.6, bild.height / bild.width));
const zufall = i => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };

// Füllt ein Rechteck mit dem Bild, ohne es zu verzerren
export function fuelle(ctx, bild, x, y, b, h, ausschnitt, zoom = 1) {
  const f = Math.max(b / bild.width, h / bild.height) * zoom;
  ctx.drawImage(bild, x + (b - bild.width * f) / 2, y + (h - bild.height * f) * ausschnitt, bild.width * f, bild.height * f);
}
const dunkel = f => { const n = parseInt(f.slice(1), 16); return (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 < 130; };

// Malt das gerahmte Foto. Rund um das Feld b mal h bleibt LUFT für den Schatten.
export function gerahmt(bild, art, { b, h, ausschnitt = 0.5, farbe, akzent = '#D7FF5F', notiz = '' }) {
  if (FORM.includes(art)) b = h = Math.round((b + h) / 2);
  b = Math.round(b); h = Math.round(h);
  const c = new OffscreenCanvas(b + 2 * LUFT, h + 2 * LUFT), x = c.getContext('2d'), m = Math.min(b, h), f = farbe ?? (art === 'neon' ? akzent : '#FFFFFF');
  x.translate(LUFT, LUFT); x.lineCap = x.lineJoin = 'round';
  const schatten = an => { x.shadowColor = an ? 'rgba(5,5,20,.5)' : 'transparent'; x.shadowBlur = an ? 50 : 0; x.shadowOffsetY = an ? 20 : 0; };
  const flaeche = (farbe, pfad) => { schatten(true); x.fillStyle = farbe; x.beginPath(); pfad(); x.fill(); schatten(false); };
  const foto = (fx, fy, fb, fh, pfad = () => x.rect(fx, fy, fb, fh)) => { x.save(); x.beginPath(); pfad(); x.clip(); x.fillStyle = '#D9D9E3'; x.fillRect(fx, fy, fb, fh); fuelle(x, bild, fx, fy, fb, fh, ausschnitt); x.restore(); };
  const drin = (r, extra = 0) => foto(r, r, b - 2 * r, h - 2 * r - extra);
  if (POLAROID.includes(art) || art === 'stapel') {
    if (art === 'stapel') for (const w of [-7, 5]) { x.save(); x.translate(b / 2, h / 2); x.rotate(w * Math.PI / 180); x.translate(-b / 2, -h / 2); flaeche(f, () => x.rect(0, 0, b, h)); x.restore(); }
    const r = b * 0.06, unten = art === 'stapel' ? 0 : h * 0.13;
    flaeche(f, () => x.roundRect(0, 0, b, h, 6)); drin(r, unten);
    if (notiz.trim() && unten) {
      let g = unten * 0.85; const font = () => { x.font = `700 ${g}px "${familie('caveat')}"`; };
      for (font(); x.measureText(notiz).width > b - 2 * r && g > 10; font()) g *= 0.94;
      x.fillStyle = dunkel(f) ? '#FFFFFF' : '#22222C'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(notiz, b / 2, h - (r + unten) / 2);
    }
    if (art === 'klebe') { x.save(); x.translate(b / 2, 4); x.rotate(-0.05); x.fillStyle = 'rgba(255,236,170,.82)'; x.beginPath(); const l = b * 0.19, k = b * 0.055; for (let i = 0; i <= 8; i++) x.lineTo(l + (i % 2) * 5, -k + 2 * k * i / 8); for (let i = 8; i >= 0; i--) x.lineTo(-l - (i % 2) * 5, -k + 2 * k * i / 8); x.fill(); x.restore(); }
    if (art === 'nadel') { const r = b * 0.042; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 12; x.shadowOffsetX = x.shadowOffsetY = 8; x.fillStyle = '#E5384F'; x.beginPath(); x.arc(b / 2, r * 0.9, r, 0, 7); x.fill(); schatten(false); x.shadowOffsetX = 0; x.fillStyle = '#FFFFFFAA'; x.beginPath(); x.arc(b / 2 - r * 0.3, r * 0.6, r * 0.28, 0, 7); x.fill(); }
  } else if (art === 'weiss') { flaeche(f, () => x.rect(0, 0, b, h)); drin(m * 0.09); }
  else if (art === 'linie') { flaeche('#D9D9E3', () => x.rect(0, 0, b, h)); drin(0); x.strokeStyle = f; x.lineWidth = m * 0.012; x.strokeRect(m * 0.05, m * 0.05, b - m * 0.1, h - m * 0.1); }
  else if (art === 'gold' || art === 'holz') {
    const g = x.createLinearGradient(0, 0, b, h), t = art === 'gold' ? ['#8A6420', '#F6E08E', '#B98A2C', '#FFF3C4', '#94691D'] : ['#6B4023', '#A06A3E', '#7A4A28', '#B07A4B', '#653B20'];
    t.forEach((w, i) => g.addColorStop(i / 4, w)); flaeche(g, () => x.rect(0, 0, b, h));
    const r = m * 0.085; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; for (const [p, q, u, v] of [[0, 0, r, r], [b, 0, b - r, r], [b, h, b - r, h - r], [0, h, r, h - r]]) { x.beginPath(); x.moveTo(p, q); x.lineTo(u, v); x.stroke(); }
    x.fillStyle = '#FFFFFF'; x.fillRect(r, r, b - 2 * r, h - 2 * r); drin(r * 1.55); x.strokeRect(r, r, b - 2 * r, h - 2 * r);
  } else if (art === 'neon') { const r = m * 0.07, w = m * 0.04; foto(r, r, b - 2 * r, h - 2 * r, () => x.roundRect(r, r, b - 2 * r, h - 2 * r, w)); x.shadowColor = f; x.strokeStyle = f; x.lineWidth = m * 0.022; for (const s of [60, 30, 14]) { x.shadowBlur = s; x.beginPath(); x.roundRect(r / 2, r / 2, b - r, h - r, w * 1.5); x.stroke(); } x.shadowBlur = 0; x.strokeStyle = '#FFFFFF'; x.lineWidth = m * 0.008; x.stroke(); }
  else if (art === 'film') { const r = h * 0.12; flaeche('#15151B', () => x.roundRect(0, 0, b, h, 8)); foto(m * 0.03, r, b - m * 0.06, h - 2 * r); x.fillStyle = '#F4F4F8'; const n = Math.max(5, Math.round(b / (r * 0.85))); for (let i = 0; i < n; i++) for (const y of [r * 0.27, h - r * 0.73]) { x.beginPath(); x.roundRect(b * (i + 0.27) / n, y, b / n * 0.46, r * 0.46, 4); x.fill(); } }
  else if (art === 'marke') {
    const p = new Path2D(), r = m * 0.022; const nx = Math.round(b / (r * 3.4)), ny = Math.round(h / (r * 3.4)); p.rect(0, 0, b, h);
    flaeche(f, () => x.rect(r, r, b - 2 * r, h - 2 * r)); x.fillStyle = f; x.fillRect(0, 0, b, h); x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= nx; i++) for (const y of [0, h]) { x.beginPath(); x.arc(b * i / nx, y, r, 0, 7); x.fill(); } for (let i = 0; i <= ny; i++) for (const q of [0, b]) { x.beginPath(); x.arc(q, h * i / ny, r, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over'; drin(m * 0.075);
  } else if (art === 'riss') { const pfad = (e, s) => () => { const n = 26; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const a = e + zufall(k * 99 + i + s) * m * 0.03, t = i / n, q = [[t * b, a], [b - a, t * h], [b - t * b, h - a], [a, h - t * h]][k]; x.lineTo(...q); } x.closePath(); }; flaeche(f, pfad(0, 0)); foto(0, 0, b, h, pfad(m * 0.035, 7)); }
  else if (art === 'fenster') { const k = Math.min(64, h * 0.12); flaeche('#FFFFFF', () => x.roundRect(0, 0, b, h, 20)); foto(0, k, b, h - k, () => x.roundRect(0, k, b, h - k, [0, 0, 20, 20])); ['#FF5F57', '#FEBC2E', '#28C840'].forEach((w, i) => { x.fillStyle = w; x.beginPath(); x.arc(k * (0.55 + i * 0.5), k / 2, k * 0.15, 0, 7); x.fill(); }); x.fillStyle = '#ECECF2'; x.beginPath(); x.roundRect(k * 2, k * 0.24, b - k * 2.5, k * 0.52, k * 0.26); x.fill(); }
  else if (art === 'sucher') { flaeche('#D9D9E3', () => x.rect(0, 0, b, h)); drin(0); x.strokeStyle = f; x.lineWidth = m * 0.014; const e = m * 0.07, l = m * 0.14; for (const [p, q, s, t] of [[e, e, 1, 1], [b - e, e, -1, 1], [b - e, h - e, -1, -1], [e, h - e, 1, -1]]) { x.beginPath(); x.moveTo(p + s * l, q); x.lineTo(p, q); x.lineTo(p, q + t * l); x.stroke(); } x.fillStyle = '#FF3B4E'; x.beginPath(); x.arc(e + m * 0.07, e + m * 0.07, m * 0.022, 0, 7); x.fill(); x.fillStyle = f; x.font = `600 ${m * 0.05}px Ansagen, sans-serif`; x.textBaseline = 'middle'; x.fillText('REC', e + m * 0.11, e + m * 0.072); }
  else {
    const kante = art === 'kreis' || art === 'bogen' ? m * 0.03 : 0, pfad = e => () => {
      if (art === 'kreis') x.arc(b / 2, h / 2, b / 2 - e, 0, 7);
      else if (art === 'bogen') x.roundRect(e, e, b - 2 * e, h - 2 * e, [b / 2, b / 2, 14, 14]);
      else if (art === 'herz') herzPfad(x, b * 0.07, h * 0.02, b * 0.86, h * 0.96);
      else if (art === 'stern') sternPfad(x, b / 2, h * 0.53, b * 0.52, 0.55);
      else for (let i = 0; i <= 180; i++) { const w = i / 90 * Math.PI, k = art === 'blume' ? 0.42 + 0.07 * Math.cos(w * 6) : 0.43 + 0.045 * Math.sin(w * 3 + 1) + 0.025 * Math.cos(w * 2); x.lineTo(b / 2 + b * k * Math.cos(w), h / 2 + h * k * Math.sin(w)); }
    };
    flaeche(f, pfad(0)); foto(0, 0, b, h, pfad(kante));
  }
  return c;
}

// Gerahmte Fotos sind teuer zu malen und ändern sich beim Schieben nicht
const fach = new WeakMap();
export function gerahmtGemerkt(bild, art, o) {
  const k = JSON.stringify([art, o]), m = fach.get(bild) ?? fach.set(bild, new Map()).get(bild);
  if (!m.has(k)) { if (m.size > 5) m.delete(m.keys().next().value); m.set(k, gerahmt(bild, art, o)); }
  return m.get(k);
}
