// Vorschau vergrößern und verschieben: Knöpfe, zwei Finger oder Mausrad. Ändert nur die Ansicht, nie die Ansage.
const MAX = 4;
export function zoom({ buehne, leinwand, minus, plus, stand, abbruch }) {
  let z = 1, basis = null, griff = null;
  const finger = new Map();
  const klemme = n => n < 1.03 ? 1 : Math.min(MAX, n);

  function ganz() {
    z = 1; basis = null;
    buehne.classList.remove('gezoomt');
    buehne.style.height = leinwand.style.width = leinwand.style.height = '';
    buehne.scrollLeft = buehne.scrollTop = 0;
    zeige();
  }
  function zeige() {
    stand.textContent = `${Math.round(z * 100)} %`;
    minus.disabled = z === 1; plus.disabled = z === MAX;
  }
  // Welche Stelle des Bildes liegt unter diesem Punkt? 0 bis 1
  const stelle = (x, y) => { const r = leinwand.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  const mitte = r => [r.left + r.width / 2, r.top + r.height / 2];
  // Vergrößert so, dass die Stelle des Bildes unter dem Punkt liegt
  function setze(neu, [fx, fy], [x, y]) {
    neu = klemme(neu);
    if (neu === 1) return ganz();
    basis ??= { b: leinwand.clientWidth, h: leinwand.clientHeight };
    z = neu;
    buehne.style.height = basis.h + 'px';
    buehne.classList.add('gezoomt');
    leinwand.style.width = basis.b * z + 'px'; leinwand.style.height = basis.h * z + 'px';
    const r = leinwand.getBoundingClientRect();
    buehne.scrollLeft += r.left + fx * r.width - x;
    buehne.scrollTop += r.top + fy * r.height - y;
    zeige();
  }
  // Knöpfe: auf das gewählte Teil zu, sonst auf die Mitte
  function stufe(k) {
    const m = mitte(buehne.getBoundingClientRect()), teil = k > 1 && buehne.querySelector('.teil.gewaehlt');
    setze(z * k, stelle(...(teil ? mitte(teil.getBoundingClientRect()) : m)), m);
  }
  plus.onclick = () => stufe(1.5);
  minus.onclick = () => stufe(1 / 1.5);
  stand.onclick = ganz;

  // ---- Finger und Maus ----
  const lage = () => {
    const [a, b] = [...finger.values()];
    return { mitte: b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a, weit: b ? Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) : 1 };
  };
  const fasse = () => { const l = lage(); griff = { z, weit: l.weit, stelle: stelle(...l.mitte) }; };
  buehne.addEventListener('pointerdown', e => {
    if (document.fullscreenElement || e.button || finger.size >= 2) { if (finger.size >= 2) e.stopPropagation(); return; }
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (finger.size === 2) {
      // Zwei Finger zoomen und schieben die Ansicht; ein angefangenes Ziehen am Text zählt nicht
      e.stopPropagation(); e.preventDefault();
      abbruch();
      for (const id of finger.keys()) try { buehne.setPointerCapture(id); } catch { /* Finger ist schon weg */ }
      fasse();
    } else if (z > 1 && !e.target.closest('.teil')) { buehne.setPointerCapture(e.pointerId); fasse(); }
  }, true);
  buehne.addEventListener('pointermove', e => {
    if (!finger.has(e.pointerId)) return;
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (!griff) return;
    e.stopPropagation();
    const l = lage();
    setze(griff.z * l.weit / griff.weit, griff.stelle, l.mitte);
  }, true);
  const los = e => {
    if (!finger.delete(e.pointerId)) return;
    // Bleibt nach dem Zoomen ein Finger liegen, schiebt er weiter
    if (griff && finger.size && z > 1) fasse(); else griff = null;
  };
  for (const a of ['pointerup', 'pointercancel']) addEventListener(a, los, true);
  buehne.addEventListener('wheel', e => {
    if (document.fullscreenElement) return;
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); setze(z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), stelle(e.clientX, e.clientY), [e.clientX, e.clientY]); }
    else if (z > 1) { e.preventDefault(); buehne.scrollBy(e.shiftKey ? e.deltaY : e.deltaX, e.shiftKey ? 0 : e.deltaY); }
  }, { passive: false });
  // Neue Fenstergröße: neu messen, gleiche Stelle in der Mitte lassen
  addEventListener('resize', () => {
    if (z === 1) return;
    const war = z, s = stelle(...mitte(buehne.getBoundingClientRect()));
    ganz();
    setze(war, s, mitte(buehne.getBoundingClientRect()));
  });
  zeige();
  return { ganz };
}
