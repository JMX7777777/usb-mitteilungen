// Wie Teile auftreten und sich danach bewegen. phase läuft in ganzen Runden, zeit ist die Zeit seit Beginn der Szene.
const grenze = x => Math.min(1, Math.max(0, x));
export const raus = x => 1 - (1 - grenze(x)) ** 4; // schnell los, sanft ankommen
export const feder = x => { x = grenze(x) - 1; return 1 + 2.3 * x ** 3 + 1.3 * x ** 2; }; // schwingt leicht über

// Dauerhafte Bewegung eines ganzen Teils: Versatz, Vergrößerung, Drehung in Grad
export function schwung(bew, phase, k) {
  const s = Math.sin(phase * 3 + k * 1.9);
  if (bew === 'schweben') return [0, 18 * Math.sin(phase * 2 + k * 2.1), 1, 0];
  if (bew === 'pulsieren') return [0, 0, 1 + 0.06 * s, 0];
  if (bew === 'drehen') return [0, 0, 1, phase * 180 / Math.PI];
  if (bew === 'wandern') return [60 * Math.sin(phase + k), 0, 1, 0];
  if (bew === 'wippen') return [0, 0, 1, 5 * s];
  return [0, 0, 1, 0];
}

// Auftritt eines ganzen Teils. da läuft von 0 bis 1.
export function auftritt(rein, da) {
  const r = 1 - da;
  return { links: [-420 * r, 0, 1, 0], rechts: [420 * r, 0, 1, 0], oben: [0, -320 * r, 1, 0], unten: [0, 320 * r, 1, 0], zoom: [0, 0, 0.3 + 0.7 * da, 0], wirbel: [0, 0, 0.2 + 0.8 * da, -200 * r] }[rein] ?? [0, 0, 1, 0];
}

export const STUECKWEISE = ['tippen', 'buchstaben', 'woerter', 'zeilen', 'aufdecken'];
export const JE_ZEICHEN = ['welle', 'huepfen', 'leuchten'];

// Malt einen Text aus einzelnen Stücken seines fertigen Bildes. Der Ursprung liegt links oben im Textfeld.
export function malStueckweise(ctx, { bild, rand, stuecke, g }, rein, bew, seit, phase, deckung) {
  const alle = stuecke.length, je = rein === 'woerter' ? 'wort' : rein === 'zeilen' ? 'zeile' : 'nr', anzahl = 1 + stuecke[alle - 1]?.[je];
  const abstand = Math.min({ tippen: 0.07, buchstaben: 0.05, woerter: 0.22, zeilen: 0.35, aufdecken: 0.03 }[rein] ?? 0, 2 / Math.max(1, anzahl));
  for (const s of stuecke) {
    const u = STUECKWEISE.includes(rein) ? seit - s[je] * abstand : 9;
    if (u <= 0) continue;
    let dx = 0, dy = 0, zoom = 1, d = 0, sicht = 1;
    if (rein === 'buchstaben') { const f = feder(u / 0.6); dy = (1 - f) * g * 1.1; d = (1 - f) * 25; sicht = grenze(u / 0.2); }
    else if (rein === 'woerter') { const f = feder(u / 0.6); zoom = 0.4 + 0.6 * f; sicht = grenze(u / 0.25); }
    else if (rein === 'zeilen') { const f = raus(u / 0.8); dx = (1 - f) * (s.zeile % 2 ? 500 : -500); sicht = grenze(u / 0.4); }
    else if (rein === 'aufdecken') { const f = raus(u / 0.5); dy = (1 - f) * g * 0.35; sicht = f; }
    if (bew === 'welle') dy += g * 0.12 * Math.sin(phase * 5 - s.nr * 0.55);
    else if (bew === 'huepfen') dy -= g * 0.3 * Math.max(0, Math.sin(phase * 6 - s.nr * 0.4)) ** 6;
    else if (bew === 'leuchten') sicht *= 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(phase * 5 - s.nr * 0.45));
    ctx.globalAlpha = deckung * sicht;
    if (zoom === 1 && !d) { ctx.drawImage(bild, s.x, s.y, s.b, s.h, s.x - rand + dx, s.y - rand + dy, s.b, s.h); continue; }
    // Wörter wachsen als Ganzes um ihre eigene Mitte
    const mx = (zoom !== 1 ? s.mitte : s.x + s.b / 2) - rand, my = s.y + s.h / 2 - rand;
    ctx.save(); ctx.translate(mx + dx, my + dy); ctx.rotate(d * Math.PI / 180); ctx.scale(zoom, zoom);
    ctx.drawImage(bild, s.x, s.y, s.b, s.h, s.x - rand - mx, s.y - rand - my, s.b, s.h);
    ctx.restore();
  }
}
