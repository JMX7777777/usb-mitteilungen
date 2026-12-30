import { FIGUREN, FELD } from './figuren.js';
import { DEKO, BILDRAHMEN } from './deko.js';
import { ZEILE } from './text.js';
import { mische, kontrast } from './modell.js';

export const familie = s => !s || s === 'inter' ? 'Ansagen' : `U-${s}`;
export const schriftart = (gewicht, g, s) => `${gewicht} ${g}px "${familie(s)}", Ansagen, Arial, sans-serif`;
export const messer = (ctx, gewicht, s) => (text, g) => { ctx.font = schriftart(gewicht, g, s); return ctx.measureText(text).width; };

// Malt einen Textblock der Breite b mit Schrift, Ausrichtung und Effekt auf eine eigene kleine Fläche
export function schriftzug({ zeilen, g, gewicht, schrift, effekt = 'klar', farbe, aus = 'links', b, welt }) {
  const rand = Math.ceil(g * 0.6) + 16, h = zeilen.length * g * ZEILE;
  const bild = new OffscreenCanvas(Math.ceil(b + 2 * rand), Math.ceil(h + 2 * rand)), ctx = bild.getContext('2d');
  ctx.translate(rand, rand);
  ctx.font = schriftart(gewicht, g, schrift);
  ctx.textBaseline = 'middle'; ctx.lineJoin = ctx.lineCap = 'round';
  const breiten = zeilen.map(z => ctx.measureText(z).width);
  const links = i => aus === 'mitte' ? (b - breiten[i]) / 2 : aus === 'rechts' ? b - breiten[i] : 0;
  const alle = tun => zeilen.forEach((z, i) => tun(z, links(i), (i + 0.5) * g * ZEILE, breiten[i]));
  const fuellen = (f, dx = 0, dy = 0) => { ctx.fillStyle = f; alle((z, x, y) => ctx.fillText(z, x + dx, y + dy)); };
  const x0 = Math.min(...zeilen.map((_, i) => links(i))), x1 = Math.max(...zeilen.map((_, i) => links(i) + breiten[i]));
  const akzent = welt.akzent === farbe ? welt.lichter[1] : welt.akzent, aufAkzent = kontrast('#FFFFFF', akzent) >= 3 ? '#FFFFFF' : '#11131A';
  const malen = {
    klar: () => fuellen(farbe),
    schatten() { ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = g * 0.22; ctx.shadowOffsetY = g * 0.08; fuellen(farbe); },
    kontur() { ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(2, g * 0.035); alle((z, x, y) => ctx.strokeText(z, x, y)); },
    verlauf() { const v = ctx.createLinearGradient(x0, 0, x1, 0); v.addColorStop(0, farbe); v.addColorStop(1, akzent); fuellen(v); },
    neon() { ctx.shadowColor = akzent; for (const s of [0.5, 0.25, 0.1]) { ctx.shadowBlur = g * s; fuellen(farbe); } },
    kasten() { ctx.fillStyle = akzent; alle((z, x, y, w) => { ctx.beginPath(); ctx.roundRect(x - g * 0.2, y - g * 0.56, w + g * 0.4, g * 1.12, g * 0.12); ctx.fill(); }); fuellen(aufAkzent); },
    marker() { ctx.fillStyle = akzent; alle((z, x, y, w) => { ctx.beginPath(); ctx.roundRect(x - g * 0.06, y + g * 0.36, w + g * 0.12, g * 0.14, g * 0.07); ctx.fill(); }); fuellen(farbe); },
    glas() {
      ctx.fillStyle = welt.dunkel ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.6)'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x0 - g * 0.3, -g * 0.14, x1 - x0 + g * 0.6, h + g * 0.28, g * 0.25); ctx.fill(); ctx.stroke(); fuellen(farbe);
    },
    doppelt() { fuellen(akzent, g * 0.055, g * 0.055); fuellen(farbe); },
    dreid() { const tief = mische(akzent, '#000000', 0.35); for (let i = 10; i > 0; i--) fuellen(tief, i * g * 0.009, i * g * 0.009); fuellen(farbe); },
    sticker() { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = g * 0.2; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = g * 0.12; alle((z, x, y) => ctx.strokeText(z, x, y)); ctx.shadowColor = 'transparent'; fuellen(kontrast(farbe, '#FFFFFF') >= 3 ? farbe : welt.lichter[0]); },
    glanz() { const v = ctx.createLinearGradient(0, 0, 0, h); v.addColorStop(0, mische(farbe, '#FFFFFF', 0.5)); v.addColorStop(0.5, farbe); v.addColorStop(0.52, mische(farbe, akzent, 0.55)); v.addColorStop(1, mische(farbe, akzent, 0.2)); fuellen(v); },
  };
  malen[effekt]();
  // Wo die einzelnen Buchstaben im Bild liegen, für bewegte Texte. Lückenlos, damit der fertige Text unversehrt ist.
  ctx.font = schriftart(gewicht, g, schrift);
  const stuecke = [];
  let wort = 0;
  zeilen.forEach((z, zeile) => {
    const teile = [...z], y = zeile ? rand + zeile * g * ZEILE : 0, unten = zeile === zeilen.length - 1 ? bild.height : rand + (zeile + 1) * g * ZEILE;
    let bis = '', links_ = 0;
    const neu = teile.map((c, i) => {
      bis += c;
      const rechts = i === teile.length - 1 ? bild.width : Math.round(rand + links(zeile) + ctx.measureText(bis).width), s = { nr: stuecke.length + i, zeile, wort, leer: c === ' ', x: links_, y, b: rechts - links_, h: unten - y };
      links_ = rechts;
      if (c === ' ') wort++;
      return s;
    });
    wort++;
    stuecke.push(...neu);
  });
  for (const s of stuecke) { const w = stuecke.filter(a => a.wort === s.wort && !a.leer), l = w.length ? w : [s]; s.mitte = (Math.max(rand + x0, l[0].x) + Math.min(rand + x1, l.at(-1).x + l.at(-1).b)) / 2; }
  return { bild, rand, h, stuecke: stuecke.filter(s => s.b > 0) };
}

// Figuren im Feld 0..b, 0..h
export function figur(form, b, h, farbe) {
  const eigene = DEKO[form]?.[4] ?? BILDRAHMEN[form]?.[2], aus = Object.hasOwn(FIGUREN, form) && FIGUREN[form][2];
  const rand = 24, bild = new OffscreenCanvas(Math.ceil(b + 2 * rand), Math.ceil(h + 2 * rand)), ctx = bild.getContext('2d');
  ctx.translate(rand, rand);
  ctx.fillStyle = ctx.strokeStyle = farbe; ctx.lineCap = ctx.lineJoin = 'round';
  if (eigene) { eigene(ctx, b, h, farbe); return { bild, rand }; }
  if (aus) {
    const f = FELD[form[0]];
    ctx.scale(b / f, h / f); ctx.lineWidth = 2;
    for (const [w, d, regel] of aus) { if (w) ctx.fillStyle = w; form[0] === 'l' ? ctx.stroke(new Path2D(d)) : ctx.fill(new Path2D(d), regel ? 'evenodd' : 'nonzero'); }
    return { bild, rand };
  }
  const m = Math.min(b, h);
  ctx.beginPath();
  if (form === 'kreis') ctx.ellipse(b / 2, h / 2, b / 2, h / 2, 0, 0, 7);
  else if (form === 'rechteck') ctx.roundRect(0, 0, b, h, m * 0.12);
  else if (form === 'linie') ctx.roundRect(0, h * 0.42, b, h * 0.16, h * 0.08);
  else if (form === 'sprechblase') { ctx.roundRect(0, 0, b, h * 0.8, m * 0.2); ctx.moveTo(b * 0.2, h * 0.78); ctx.lineTo(b * 0.2, h); ctx.lineTo(b * 0.42, h * 0.78); }
  else if (form === 'herz') { ctx.moveTo(b / 2, h); ctx.bezierCurveTo(-b * 0.35, h * 0.45, b * 0.12, -h * 0.25, b / 2, h * 0.25); ctx.bezierCurveTo(b * 0.88, -h * 0.25, b * 1.35, h * 0.45, b / 2, h); }
  else if (form === 'stern') for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.5, w = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(b / 2 + b * r * Math.cos(w), h / 2 + h * r * Math.sin(w)); }
  else if (form === 'pfeil') { ctx.lineWidth = h * 0.16; ctx.moveTo(h * 0.1, h / 2); ctx.lineTo(b - h * 0.1, h / 2); ctx.moveTo(b - h * 0.5, h * 0.1); ctx.lineTo(b - h * 0.1, h / 2); ctx.lineTo(b - h * 0.5, h * 0.9); ctx.stroke(); return { bild, rand }; }
  ctx.fill();
  return { bild, rand };
}
