import { mische } from './modell.js';
import { filmBild } from './film.js';
const B = 1920, H = 1080, TAU = 2 * Math.PI;
export const hex = d => Math.round(Math.min(1, Math.max(0, d)) * 255).toString(16).padStart(2, '0');
export const weich = x => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

// Verlauf ohne sichtbaren Anfang und ohne sichtbares Ende
export function verlauf(g, farbe, von, bis) {
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, farbe + hex(von + (bis - von) * weich(i / 12)));
  return g;
}

// Feste Zufallszahlen, damit jedes Bild des Videos gleich gerechnet wird
const zufall = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rund = x => x - Math.floor(x);

function lichter(ctx, welt, p, staerke = 1) {
  ctx.fillStyle = welt.grund; ctx.fillRect(0, 0, B, H);
  const s = Math.sin(p), c = Math.cos(p), [eins, zwei, drei] = welt.lichter;
  for (const [f, x, y, r, d] of [
    [drei, 260 + 160 * c, 1000 + 90 * s, 980, 0.5],
    [eins, 1560 + 150 * s, 300 + 110 * c, 1050, 0.95],
    [zwei, 1900 + 100 * c, 1120 - 130 * s, 880, 0.95],
  ]) {
    ctx.fillStyle = verlauf(ctx.createRadialGradient(x, y, 0, x, y, r), f, d * staerke, 0);
    ctx.fillRect(0, 0, B, H);
  }
}

// Der Lichtstrahl des Leuchtturms: ein weicher Kegel, der hin und her schwenkt
function strahl(ctx, welt, p) {
  const x = B + 60, y = 150, mitte = Math.PI * (0.86 + 0.1 * Math.sin(p)), breite = 0.17;
  const g = ctx.createConicGradient(mitte - breite, x, y), staerke = welt.dunkel ? 0.18 : 0.5;
  for (let i = 0; i <= 16; i++) g.addColorStop(i / 16 * breite / Math.PI, '#FFFFFF' + hex(staerke * weich(1 - Math.abs(i / 8 - 1))));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, B, H);
}

const form = (ctx, art, r) => {
  ctx.beginPath();
  if (art === 0) ctx.arc(0, 0, r, 0, 7);
  else if (art === 1) ctx.roundRect(-r, -r, 2 * r, 2 * r, r * 0.3);
  else if (art === 2) for (let i = 0; i < 3; i++) ctx.lineTo(r * 1.2 * Math.cos(i * TAU / 3), r * 1.2 * Math.sin(i * TAU / 3));
  else ctx.roundRect(-r * 1.5, -r * 0.3, 3 * r, 0.6 * r, r * 0.3);
  ctx.closePath();
};

const abdunkeln = (ctx, w, staerke) => { ctx.fillStyle = mische(w.grund, w.dunkel ? '#000000' : '#FFFFFF', 0.3) + hex(staerke); ctx.fillRect(0, 0, B, H); };

// p läuft je Durchlauf in ganzen Runden. Jede Bewegung muss nach einer Runde wieder am Anfang stehen, sonst springt das Video.
const ARTEN = {
  licht(ctx, w, p) { lichter(ctx, w, p); strahl(ctx, w, p); },
  verlauf(ctx, w, p) {
    const a = 0.6 + 0.5 * Math.sin(p), x = 1200 * Math.cos(a), y = 1200 * Math.sin(a), g = ctx.createLinearGradient(B / 2 - x, H / 2 - y, B / 2 + x, H / 2 + y);
    g.addColorStop(0, w.grund); g.addColorStop(0.45 + 0.08 * Math.sin(p), w.lichter[0]); g.addColorStop(1, w.lichter[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, B, H);
  },
  wellen(ctx, w, p) {
    lichter(ctx, w, p, 0.45);
    for (let i = 0; i < 5; i++) {
      const y = 470 + i * 125, hoch = 95 - i * 9;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= B; x += 24) ctx.lineTo(x, y + hoch * Math.sin(x / (420 - i * 34) + (i % 2 ? -p : p) + i * 1.7) + 30 * Math.sin(x / 190 + p * (i % 2 ? 1 : -1) + i));
      ctx.lineTo(B, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, B, 0);
      g.addColorStop(0, w.lichter[2] + hex(0.2)); g.addColorStop(1, w.lichter[i % 2] + hex(0.5));
      ctx.fillStyle = g; ctx.fill();
    }
  },
  kreise(ctx, w, p) {
    lichter(ctx, w, p, 0.7);
    for (let i = 0; i < 26; i++) {
      const r = 40 + 120 * zufall(i), x = zufall(i + 50) * B + 90 * Math.sin(p + i), y = zufall(i + 90) * H + 90 * Math.cos(p + i * 2), a = 0.1 + 0.08 * Math.sin(p * 2 + i);
      const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r), f = i % 3 ? w.lichter[i % 2] : '#FFFFFF';
      g.addColorStop(0, f + hex(a)); g.addColorStop(0.85, f + hex(a * 1.7)); g.addColorStop(1, f + '00');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  },
  formen(ctx, w, p) {
    lichter(ctx, w, p, 0.55);
    for (let i = 0; i < 16; i++) {
      const richtung = i % 2 ? 1 : -1;
      ctx.save();
      ctx.translate(zufall(i + 7) * B + 70 * Math.sin(p + i * 1.3), zufall(i + 31) * H + 80 * Math.cos(p + i));
      ctx.rotate(richtung * p + i);
      form(ctx, i % 4, 34 + 62 * zufall(i + 3));
      const f = [w.lichter[0], w.lichter[1], w.akzent][i % 3];
      if (i % 5 === 0) { ctx.strokeStyle = f + hex(0.7); ctx.lineWidth = 7; ctx.stroke(); } else { ctx.fillStyle = f + hex(i % 3 === 2 ? 0.3 : 0.55); ctx.fill(); }
      ctx.restore();
    }
  },
  strahlen(ctx, w, p) {
    lichter(ctx, w, p, 0.8);
    const n = 14, x = B * 0.72, y = H * 0.45;
    for (let i = 0; i < n; i++) {
      const a = p / n * 2 + i * TAU / n; // nach einer Runde liegt jeder Strahl genau auf einem anderen
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2200 * Math.cos(a), y + 2200 * Math.sin(a)); ctx.lineTo(x + 2200 * Math.cos(a + Math.PI / n), y + 2200 * Math.sin(a + Math.PI / n)); ctx.closePath();
      const g = ctx.createRadialGradient(x, y, 40, x, y, 1500);
      g.addColorStop(0, w.lichter[1] + hex(0.42)); g.addColorStop(1, w.lichter[0] + hex(0.12));
      ctx.fillStyle = g; ctx.fill();
    }
  },
  streifen(ctx, w, p) {
    lichter(ctx, w, p, 0.6);
    const b = 150, weg = rund(p / TAU) * 2 * b;
    ctx.save(); ctx.translate(B / 2, H / 2); ctx.rotate(-0.5);
    for (let x = -1700; x < 1700; x += 2 * b) {
      const g = ctx.createLinearGradient(0, -1200, 0, 1200);
      g.addColorStop(0, w.lichter[0] + hex(0.05)); g.addColorStop(0.5, w.lichter[1] + hex(0.38)); g.addColorStop(1, w.lichter[0] + hex(0.1));
      ctx.fillStyle = g; ctx.fillRect(x + weg, -1300, b, 2600);
    }
    ctx.restore();
  },
  punkte(ctx, w, p) {
    lichter(ctx, w, p, 0.8);
    ctx.fillStyle = (w.dunkel ? '#FFFFFF' : w.lichter[0]) + hex(w.dunkel ? 0.2 : 0.6);
    ctx.beginPath();
    for (let y = 24; y < H; y += 48) for (let x = 24; x < B; x += 48) {
      const r = 2 + 9 * weich((Math.sin(x / 260 + p) + Math.cos(y / 210 - p) + 0.6 * Math.sin((x + y) / 330 + p)) / 2.6);
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7);
    }
    ctx.fill();
  },
  sterne(ctx, w, p) {
    lichter(ctx, w, p, 0.75);
    for (let i = 0; i < 110; i++) {
      const mal = 1 + (i % 2), y = H + 40 - rund(zufall(i) + mal * p / TAU) * (H + 80), x = zufall(i + 200) * B + 26 * Math.sin(p * 2 + i), r = 1.5 + 5 * zufall(i + 400) ** 2;
      ctx.fillStyle = (i % 4 ? (w.dunkel ? '#FFFFFF' : w.lichter[0]) : w.akzent) + hex(0.35 + 0.35 * Math.sin(p * 3 + i));
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  },
  ringe(ctx, w, p) {
    lichter(ctx, w, p, 0.6);
    const x = B * 0.78, y = H * 0.5;
    for (let i = 0; i < 9; i++) {
      const u = rund(i / 9 + p / TAU), r = 60 + 1500 * u;
      ctx.strokeStyle = w.lichter[i % 2] + hex(0.6 * Math.sin(Math.PI * u)); ctx.lineWidth = 10 + 60 * u;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    }
  },
  papier(ctx, w) { ctx.fillStyle = w.grund; ctx.fillRect(0, 0, B, H); },
  foto(ctx, w, p, { bild, staerke }) {
    ctx.fillStyle = w.grund; ctx.fillRect(0, 0, B, H);
    if (!bild || bild.nimm) return; // ein Video ist kein Foto, in der Auswahl werden beide gemalt
    const f = Math.max(B / bild.width, H / bild.height) * (1.1 + 0.05 * Math.sin(p)), b = bild.width * f, h = bild.height * f;
    ctx.drawImage(bild, (B - b) / 2 + 0.04 * B * Math.cos(p), (H - h) / 2, b, h);
    abdunkeln(ctx, w, staerke);
  },
  film(ctx, w, p, { bild, staerke, tempo, lauf }) {
    ctx.fillStyle = w.grund; ctx.fillRect(0, 0, B, H);
    if (!bild?.nimm) return;
    ctx.drawImage(bild.nimm(filmBild(bild, tempo, lauf)), 0, 0, B, H);
    abdunkeln(ctx, w, staerke);
  },
};

export function malHintergrund(ctx, grund, welt, phase, bilder, lauf) {
  ARTEN[grund.art](ctx, welt, phase * grund.tempo, { bild: bilder?.get(grund.bild), staerke: grund.staerke, tempo: grund.tempo, lauf });
}
