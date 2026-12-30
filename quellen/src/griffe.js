// Anfassen im Bild: Jedes Teil bekommt ein unsichtbares Feld über der Vorschau, das gewählte einen Rahmen mit Griffen.
const B = 1920, H = 1080, RAND = 70, FANG = 12, SICHER = 40;
const NAMEN = { logo: 'Logo', gname: 'Gemeindename', gort: 'Ort', spalte: 'Spalte', name: 'Themenname', titel: 'Titel', kontakt: 'Kontakt', qr: 'QR-Code' };
export const nameVon = (o, extra) => NAMEN[o.key] ?? (o.key.startsWith('karte') ? `Foto ${+o.key.slice(5) + 1}` : o.key.startsWith('z') ? `Textzeile ${+o.key.slice(1) + 1}` : extra?.form ? 'Figur' : extra?.bild ? 'Bild' : 'Textfeld');

// Aktuelle Lage als speicherbare Werte
export function festhalten(o) {
  const w = { x: o.x, y: o.y };
  if (o.art === 'text') Object.assign(w, { b: o.b, g: o.g });
  else if (o.art === 'pille') w.g = o.g;
  else if (o.art === 'figur') Object.assign(w, { b: o.b, g: o.g });
  else if (o.art === 'bild') w.b = o.b;
  else w.f = o.f;
  if (o.d) w.d = o.d;
  return w;
}
// Größer oder kleiner um einen Faktor, ausgehend von festgehaltenen Werten
export function skaliere(o, w, k) {
  const grenze = (n, von, bis) => Math.min(bis, Math.max(von, n));
  if (o.art === 'text') { const g = grenze(w.g * k, 20, 400); return { ...w, b: grenze(w.b * g / w.g, 60, B), g }; }
  if (o.art === 'pille') return { ...w, g: grenze(w.g * k, 20, 160) };
  if (o.art === 'figur') { const s = grenze(k, 30 / Math.min(w.b, w.g), 1900 / Math.max(w.b, w.g)); return { ...w, b: w.b * s, g: w.g * s }; }
  if (o.art === 'bild') return { ...w, b: grenze(w.b * k, 40, B) };
  return { ...w, f: grenze(w.f * k, 0.25, 2.5) };
}

// ---- Gruppen: alle Werte in Bildkoordinaten ----
const mitteVon = o => [o.ox + o.x + (o.mitte ? 0 : o.b / 2), o.y + (o.mitte ? 0 : o.h / 2)];
const groesse = w => w.f ?? (w.g && w.b ? w.g : w.g ?? w.b);
// Rechteck um alle Teile, auch um gedrehte
export function umriss(teile) {
  let [l, t, r, u] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const o of teile) {
    const [x, y] = mitteVon(o), w = o.d * Math.PI / 180, c = Math.abs(Math.cos(w)), s = Math.abs(Math.sin(w)), b = (o.b * c + o.h * s) / 2, h = (o.b * s + o.h * c) / 2, my = y + (o.sy ?? 0);
    l = Math.min(l, x - b); r = Math.max(r, x + b); t = Math.min(t, my - h); u = Math.max(u, my + h);
  }
  return { x: l, y: t, b: r - l, h: u - t };
}
// Verschiebt, vergrößert (um anker) und dreht (um mitte) alle Teile gemeinsam. Gibt [Teil, neue Werte] zurück.
export function gemeinsam(teile, { dx = 0, dy = 0, k = 1, anker = [0, 0], d = 0, mitte = [0, 0] }) {
  const alt = teile.map(festhalten);
  // Alle gleich stark: wer zuerst an seine Grenze stößt, bestimmt für die ganze Gruppe
  if (k !== 1) for (const [i, o] of teile.entries()) { const m = groesse(skaliere(o, alt[i], k)) / groesse(alt[i]); k = k > 1 ? Math.max(1, Math.min(k, m)) : Math.min(1, Math.max(k, m)); }
  const w = d * Math.PI / 180, c = Math.cos(w), s = Math.sin(w);
  return teile.map((o, i) => {
    let [x, y] = mitteVon(o);
    x = anker[0] + (x - anker[0]) * k; y = anker[1] + (y - anker[1]) * k;
    [x, y] = [mitte[0] + (x - mitte[0]) * c - (y - mitte[1]) * s + dx, mitte[1] + (x - mitte[0]) * s + (y - mitte[1]) * c + dy];
    const neu = k === 1 ? alt[i] : skaliere(o, alt[i], k), winkel = Math.round((((o.d + d + 540) % 360 + 360) % 360 - 180) * 10) / 10;
    return [o, { ...neu, x: x - o.ox - (o.mitte ? 0 : o.b * k / 2), y: y - (o.mitte ? 0 : o.h * k / 2), ...(d ? { d: winkel } : {}) }];
  });
}

// gruppe(key): alle Schlüssel der Gruppe oder null. mehr(): Auswahl beim Gruppieren oder null.
export function griffe({ leinwand, ebene, waehle, setze, fertig, name, gruppe, mehr, umschalte, setzeViele }) {
  const felder = new Map();
  let gewaehlt = null, orte = [], zieht = null;
  const hx = document.createElement('i'), hy = document.createElement('i'), rand = document.createElement('i');
  hx.className = 'linie senkrecht'; hy.className = 'linie waagrecht'; rand.className = 'randlinie';
  rand.style.inset = `${SICHER / H * 100}% ${SICHER / B * 100}%`;
  hx.hidden = hy.hidden = rand.hidden = true;
  const box = document.createElement('div');
  box.className = 'gruppenrahmen'; box.hidden = true;
  for (const g of ['ecke', 'dreh']) { const s = document.createElement('span'); s.className = 'griff ' + g; s.addEventListener('pointerdown', ev => beginneGruppe(ev, gewaehlt, g)); box.append(s); }
  ebene.append(hx, hy, rand, box);
  const teileDer = key => { const l = gruppe(key), t = l ? orte.filter(o => l.includes(o.key)) : []; return t.length > 1 ? t : null; };

  const mass = () => leinwand.clientWidth / B;
  function passeEbene() {
    Object.assign(ebene.style, { left: leinwand.offsetLeft + 'px', top: leinwand.offsetTop + 'px', width: leinwand.clientWidth + 'px', height: leinwand.clientHeight + 'px' });
    lege();
  }
  new ResizeObserver(passeEbene).observe(leinwand);

  function feld(o) {
    const e = document.createElement('div');
    e.setAttribute('role', 'button'); e.tabIndex = 0; e.dataset.key = o.key;
    e.addEventListener('pointerdown', ev => beginne(ev, e.dataset.key));
    e.addEventListener('focus', () => { if (!zieht && !mehr() && gewaehlt !== e.dataset.key) waehle(e.dataset.key, false); });
    e.addEventListener('dblclick', () => mehr() || waehle(e.dataset.key, true));
    e.addEventListener('keydown', ev => {
      if (mehr() && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); return umschalte(e.dataset.key); }
      const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key] ?? [0, 0];
      if (!x && !y || mehr()) return;
      ev.preventDefault();
      const o = orte.find(o => o.key === e.dataset.key), s = ev.shiftKey ? 40 : 6, w = festhalten(o), alle = teileDer(e.dataset.key);
      if (alle) { setzeViele(gemeinsam(alle, { dx: x * s, dy: y * s })); return fertig(); }
      setze(o, { ...w, x: w.x + x * s, y: w.y + y * s }); fertig();
    });
    ebene.append(e);
    return e;
  }
  function lege() {
    const m = mass();
    for (const [k, e] of felder) if (!orte.some(o => o.key === k)) { e.remove(); felder.delete(k); }
    const mit = teileDer(gewaehlt), viele = mehr();
    box.hidden = !mit || !!viele;
    if (!box.hidden) { const u = umriss(mit); Object.assign(box.style, { left: u.x * m + 'px', top: u.y * m + 'px', width: u.b * m + 'px', height: u.h * m + 'px' }); box.classList.toggle('oben', u.y * m < 44); }
    orte.forEach((o, i) => {
      let e = felder.get(o.key);
      if (!e) felder.set(o.key, e = feld(o));
      const x = o.ox + o.x - (o.mitte ? o.b / 2 : 0), y = o.y + (o.sy ?? 0) - (o.mitte ? o.h / 2 : 0), da = o.key === gewaehlt && !viele && !mit;
      Object.assign(e.style, { left: x * m + 'px', top: y * m + 'px', width: o.b * m + 'px', height: o.h * m + 'px', transform: `rotate(${o.d}deg)`, zIndex: da ? 99 : i });
      e.setAttribute('aria-label', 'Im Bild: ' + name(o));
      const klasse = da ? `teil gewaehlt${y * m < 44 ? ' oben' : ''}` : viele?.has(o.key) || (mit?.includes(o) && !viele) ? 'teil dabei' : 'teil';
      if (e.className === klasse) return;
      e.className = klasse;
      e.replaceChildren(...(da ? ['ecke', ...(o.art === 'text' || o.art === 'figur' ? ['seite'] : []), 'dreh'] : []).map(g => { const s = document.createElement('span'); s.className = 'griff ' + g; s.dataset.griff = g; return s; }));
    });
  }

  // Einrasten an Rand, Mitte und anderen Teilen; malt die Hilfslinien
  function raste(kanten, ziele) {
    let best = null;
    for (const k of kanten) for (const z of ziele) if (Math.abs(z - k) < FANG && (!best || Math.abs(z - k) < Math.abs(best[0]))) best = [z - k, z];
    return best;
  }
  function hilfslinien(rx, ry, m) {
    hx.hidden = !rx; hy.hidden = !ry;
    if (rx) hx.style.left = rx[1] * m + 'px';
    if (ry) hy.style.top = ry[1] * m + 'px';
  }
  function verfolge(e, ev, bewege) {
    e.setPointerCapture(ev.pointerId);
    const ende = abbruch => {
      e.removeEventListener('pointermove', bewege); e.removeEventListener('pointerup', ende); e.removeEventListener('pointercancel', ende);
      hx.hidden = hy.hidden = rand.hidden = true;
      const war = zieht?.an; zieht = null;
      if (war && abbruch !== true) fertig();
    };
    zieht = { an: false, ende: () => ende(true) };
    e.addEventListener('pointermove', bewege); e.addEventListener('pointerup', ende); e.addEventListener('pointercancel', ende);
  }
  function beginneGruppe(ev, key, griff) {
    if (ev.button) return;
    ev.preventDefault(); ev.stopPropagation();
    const teile = teileDer(key), r = ebene.getBoundingClientRect(), m = mass();
    if (!teile) return;
    const u = umriss(teile), mitte = [u.x + u.b / 2, u.y + u.h / 2], punkt = v => [(v.clientX - r.left) / m, (v.clientY - r.top) / m], [sx, sy] = punkt(ev), andere = orte.filter(a => !teile.includes(a) && !a.mitte);
    verfolge(ev.currentTarget, ev, v => {
      const [px, py] = punkt(v); let dx = px - sx, dy = py - sy;
      if (!zieht.an && Math.hypot(dx, dy) * m < 4) return;
      zieht.an = true;
      if (griff === 'dreh') { let d = (Math.atan2(py - mitte[1], px - mitte[0]) - Math.atan2(sy - mitte[1], sx - mitte[0])) * 180 / Math.PI; if (Math.abs(d) < 2) d = 0; return setzeViele(gemeinsam(teile, { d, mitte })); }
      if (griff === 'ecke') return setzeViele(gemeinsam(teile, { k: Math.hypot(px - u.x, py - u.y) / Math.max(1, Math.hypot(sx - u.x, sy - u.y)), anker: [u.x, u.y] }));
      const l = u.x + dx, t = u.y + dy, rx = v.altKey ? null : raste([l, l + u.b / 2, l + u.b], [RAND, B / 2, B - RAND, ...andere.map(a => a.ox + a.x)]), ry = v.altKey ? null : raste([t, t + u.h / 2, t + u.h], [H / 2, ...andere.map(a => a.y)]);
      hilfslinien(rx, ry, m);
      // Nie ganz aus dem Bild verlieren
      dx = Math.min(B - 80, Math.max(80 - u.b, l + (rx?.[0] ?? 0))) - u.x; dy = Math.min(H - 60, Math.max(60 - u.h, t + (ry?.[0] ?? 0))) - u.y;
      setzeViele(gemeinsam(teile, { dx, dy }));
    });
  }
  function beginne(ev, key) {
    if (ev.button) return;
    ev.preventDefault(); ev.stopPropagation();
    if (mehr()) return umschalte(key);
    if ((ev.shiftKey || ev.ctrlKey || ev.metaKey) && gewaehlt && gewaehlt !== key) return umschalte(key);
    if (teileDer(key)) { const e = ev.currentTarget; if (gewaehlt !== key) waehle(key, false); zieht = { an: false, ende() {} }; e.focus({ preventScroll: true }); zieht = null; return beginneGruppe(ev, key); }
    if (gewaehlt !== key) waehle(key, false);
    const o = orte.find(o => o.key === key), e = felder.get(key), r = ebene.getBoundingClientRect(), m = mass();
    if (!o) return;
    e.focus({ preventScroll: true });
    const w = festhalten(o), cx = o.ox + o.x + (o.mitte ? 0 : o.b / 2), cy = o.y + (o.mitte ? 0 : o.h / 2);
    const punkt = v => [(v.clientX - r.left) / m, (v.clientY - r.top) / m], [sx, sy] = punkt(ev), griff = ev.target.dataset.griff;
    verfolge(e, ev, v => {
      const [px, py] = punkt(v), dx = px - sx, dy = py - sy;
      if (!zieht.an && Math.hypot(dx, dy) * m < 4) return;
      zieht.an = true;
      if (griff === 'dreh') {
        let d = ((o.d + (Math.atan2(py - cy, px - cx) - Math.atan2(sy - cy, sx - cx)) * 180 / Math.PI + 540) % 360) - 180;
        for (const fest of [-180, -90, 0, 90, 180]) if (Math.abs(d - fest) < 3) d = fest;
        return setze(o, { ...w, d: Math.round(d * 10) / 10 });
      }
      const bogen = -o.d * Math.PI / 180, lx = dx * Math.cos(bogen) - dy * Math.sin(bogen);
      if (griff === 'seite') return setze(o, { ...w, b: Math.min(B, Math.max(60, w.b + lx)) });
      if (griff === 'ecke') {
        const ax = o.mitte ? cx : o.ox + o.x, ay = o.mitte ? cy : o.y;
        return setze(o, skaliere(o, w, Math.hypot(px - ax, py - ay) / Math.max(1, Math.hypot(sx - ax, sy - ay))));
      }
      // Schieben, mit Einrasten an Rand, Mitte und an anderen Teilen
      let x = w.x + dx, y = w.y + dy;
      const versatz = o.mitte ? [-o.b / 2, -o.h / 2] : [0, 0], links = o.ox + x + versatz[0], oben = y + versatz[1];
      const andere = orte.filter(a => a !== o && !a.mitte);
      const rx = v.altKey ? null : raste([links, links + o.b / 2, links + o.b], [RAND, B / 2, B - RAND, ...andere.map(a => a.ox + a.x)]);
      const ry = v.altKey ? null : raste([oben, oben + o.h / 2, oben + o.h], [H / 2, ...andere.map(a => a.y)]);
      if (rx) x += rx[0]; if (ry) y += ry[0];
      hilfslinien(rx, ry, m);
      // Nie ganz aus dem Bild verlieren
      const l = Math.min(B - 80, Math.max(80 - o.b, o.ox + x + versatz[0])), t = Math.min(H - 60, Math.max(60 - o.h, y + versatz[1]));
      rand.hidden = !(l < SICHER || t < SICHER || l + o.b > B - SICHER || t + o.h > H - SICHER) || ['logo', 'gname', 'gort'].includes(o.key);
      setze(o, { ...w, x: l - versatz[0] - o.ox, y: t - versatz[1] });
    });
  }
  ebene.addEventListener('pointerdown', e => { if (e.target === ebene && !mehr()) waehle(null, false); });
  // Bricht ein laufendes Ziehen ab und sagt, ob schon etwas bewegt war
  const abbruch = () => { const war = !!zieht?.an; zieht?.ende(); return war; };
  return { abbruch, zeige(neu, key, an) { orte = neu; gewaehlt = key; ebene.hidden = !an; if (an) passeEbene(); } };
}
