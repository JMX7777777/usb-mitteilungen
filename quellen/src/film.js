// Eigene Hintergrundvideos. Sie werden beim Aufnehmen in Einzelbilder zerlegt, damit jedes Bild des
// fertigen Videos genau berechnet werden kann. Aufbau: Länge des Kopfes (4 Byte), Kopf (JSON), JPEG-Bilder.
export const FILM = 'data:video/x-um;base64,';
const FPS = 30, LAENGSTENS = 12, B = 1280, H = 720, HOECHSTENS = 24e6, VORRAT = 10;
const NEIN = 'Dieses Video kann nicht gelesen werden. Bitte als MP4 herunterladen.';

const warte = (v, was, tun, ms = 20000) => new Promise((ok, nein) => {
  const weg = f => () => { clearTimeout(uhr); v.removeEventListener(was, gut); v.removeEventListener('error', schlecht); f(); };
  const gut = weg(ok), schlecht = weg(() => nein(new Error(NEIN))), uhr = setTimeout(schlecht, ms);
  v.addEventListener(was, gut); v.addEventListener('error', schlecht);
  tun();
});
const alsUrl = blob => new Promise((ok, nein) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = () => nein(new Error(NEIN)); l.readAsDataURL(blob); });

// Ruft bild() für jedes gezeigte Bild auf, bis es false meldet, das Video endet oder nichts mehr kommt.
// Kommt das Gerät mit dem Packen nicht nach, hält das Video kurz an.
function spieleAb(v, { bild, abbruch }) {
  return new Promise((ok, nein) => {
    let offen = 0, fertig = false, zu = false, uhr = null;
    const ende = fehler => {
      if (fehler) { zu = fertig = true; }
      fertig = true; clearTimeout(uhr); v.pause();
      v.removeEventListener('ended', schluss); abbruch.removeEventListener('abort', halt);
      if (fehler) nein(fehler); else if (!offen && !zu) { zu = true; ok(); }
    };
    const schluss = () => ende(), halt = () => ende(abbruch.reason);
    const wache = () => { clearTimeout(uhr); uhr = setTimeout(schluss, 3000); };
    const naechstes = (_, { mediaTime }) => {
      if (fertig) return;
      wache(); offen++;
      bild(mediaTime).then(weiter => {
        offen--;
        if (!weiter || fertig) ende();
        else if (v.paused && offen < 4) v.play().catch(schluss);
      }, ende);
      if (offen > 10) v.pause();
      v.requestVideoFrameCallback(naechstes);
    };
    v.addEventListener('ended', schluss); abbruch.addEventListener('abort', halt);
    wache();
    v.requestVideoFrameCallback(naechstes);
    v.currentTime = 0;
    v.play().catch(schluss);
  });
}

export async function filmAufnehmen(datei, { fortschritt, abbruch }) {
  abbruch.throwIfAborted();
  const v = document.createElement('video'), quelle = URL.createObjectURL(datei);
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  try {
    await warte(v, 'loadeddata', () => { v.src = quelle; v.load(); });
    if (!v.videoWidth) throw new Error(NEIN);
    // Manche Videos nennen ihre Länge erst, wenn man ans Ende springt
    if (!Number.isFinite(v.duration)) await warte(v, 'seeked', () => { v.currentTime = 1e7; });
    const lang = Number.isFinite(v.duration) ? v.duration : v.currentTime;
    if (!(lang >= 0.5)) throw new Error('Dieses Video ist zu kurz.');
    const hole = async i => { abbruch.throwIfAborted(); await warte(v, 'seeked', () => { v.currentTime = Math.min(lang - 0.001, (i + 0.5) / FPS); }); };
    const f = Math.max(B / v.videoWidth, H / v.videoHeight), b = v.videoWidth * f, h = v.videoHeight * f;
    const leinwand = () => { const c = document.createElement('canvas'); c.width = B; c.height = H; c.getContext('2d').imageSmoothingQuality = 'high'; return c; };
    const male = c => { c.getContext('2d').drawImage(v, (B - b) / 2, (H - h) / 2, b, h); return c; };

    // Passt das letzte Bild schon zum ersten, ist es eine fertige Schleife. Sonst blendet das Ende in den Anfang.
    const ganz = Math.floor(lang * FPS), n = Math.min(ganz, LAENGSTENS * FPS);
    const k = document.createElement('canvas'); k.width = 64; k.height = 36;
    const kx = k.getContext('2d', { willReadFrequently: true });
    const klein = async i => { await hole(i); kx.drawImage(v, 0, 0, 64, 36); return kx.getImageData(0, 0, 64, 36).data; };
    const anders = (p, q) => { let s = 0; for (let i = 0; i < p.length; i++) s += Math.abs(p[i] - q[i]); return s / p.length; };
    const erstes = await klein(0), vorletztes = await klein(n - 2), letztes = await klein(n - 1);
    const blende = anders(letztes, erstes) <= 2 * anders(vorletztes, letztes) + 0.5 ? 0 : Math.min(24, Math.floor(n / 4));

    const m = n - blende, teile = Array(n);
    let guete = 0.8;
    const alsJpeg = (c, g) => new Promise((ok, nein) => c.toBlob(p => p ? ok(p) : nein(new Error(NEIN)), 'image/jpeg', g));
    const packe = async c => {
      for (;;) {
        const p = await alsJpeg(c, guete);
        if (p.size * m <= HOECHSTENS * 1.1 || guete < 0.35) return p;
        guete -= 0.1;
      }
    };
    // Anfang und Ende werden noch gemischt und bleiben bis dahin in hoher Güte
    const lege = async (i, c) => { teile[i] = await (blende && (i < blende || i >= m) ? alsJpeg(c, 0.95) : packe(c)); };

    // Einmal abspielen und mitschreiben. Einzeln anspringen wäre bei großen Videos zehnmal so langsam.
    await hole(0); await lege(0, male(leinwand()));
    if (v.requestVideoFrameCallback) await spieleAb(v, {
      abbruch, bild: async (zeit, i = Math.round(zeit * FPS)) => {
        if (i >= n) return false;
        if (!teile[i]) { teile[i] = true; const c = male(leinwand()); fortschritt(0.95 * i / n); await lege(i, c); }
        return true;
      },
    });
    // Ein einzelnes fehlendes Bild ist bei 24 oder 25 Bildern je Sekunde normal, größere Lücken nachholen
    for (let i = 1; i < n; i++) if (!teile[i]) {
      if (teile[i + 1] || i === n - 1) teile[i] = teile[i - 1];
      else { await hole(i); await lege(i, male(leinwand())); }
      fortschritt(0.95 * i / n);
    }
    for (let j = 0; j < blende; j++) {
      abbruch.throwIfAborted();
      const c = leinwand(), x = c.getContext('2d'), [ende, anfang] = await Promise.all([createImageBitmap(teile[m + j]), createImageBitmap(teile[j])]);
      x.drawImage(ende, 0, 0); x.globalAlpha = (j + 1) / (blende + 1); x.drawImage(anfang, 0, 0);
      ende.close(); anfang.close();
      teile[j] = await packe(c);
    }
    teile.length = m;
    fortschritt(1);
    const kopf = new TextEncoder().encode(JSON.stringify({ fps: FPS, groessen: teile.map(t => t.size) }));
    const url = await alsUrl(new Blob([new Uint32Array([kopf.length]), kopf, ...teile]));
    return FILM + url.slice(url.indexOf(',') + 1);
  } finally {
    v.pause();
    v.removeAttribute('src'); v.load(); URL.revokeObjectURL(quelle);
  }
}

export async function ladeFilm(url) {
  const roh = Uint8Array.from(atob(url.slice(FILM.length)), c => c.charCodeAt(0)), l = new DataView(roh.buffer).getUint32(0, true);
  const { fps, groessen } = JSON.parse(new TextDecoder().decode(roh.subarray(4, 4 + l)));
  const alle = new Blob([roh]), ab = [];
  groessen.reduce((s, g) => { ab.push(s); return s + g; }, 4 + l);
  const da = new Map(), unterwegs = new Map();
  let zu = false;
  const film = {
    n: groessen.length, dauer: groessen.length / fps, width: B, height: H, neu: null,
    async hole(i) {
      if (da.has(i)) { const b = da.get(i); da.delete(i); da.set(i, b); return b; }
      if (!unterwegs.has(i)) unterwegs.set(i, createImageBitmap(alle.slice(ab[i], ab[i] + groessen[i], 'image/jpeg')).then(b => {
        if (zu) { b.close(); return null; }
        da.set(i, b);
        // Das erste Bild bleibt immer da, es springt ein, solange ein anderes noch geladen wird
        for (const [k, alt] of da) { if (da.size <= VORRAT) break; if (k) { alt.close(); da.delete(k); } }
        return b;
      }).finally(() => unterwegs.delete(i)));
      return unterwegs.get(i);
    },
    // Für die Vorschau: sofort das beste vorhandene Bild, fehlende kommen nach
    nimm(i) {
      if (!da.has(i)) this.hole(i).then(() => this.neu?.(), () => {});
      for (let j = 1; j <= 4; j++) if (!da.has((i + j) % this.n)) this.hole((i + j) % this.n).catch(() => {});
      for (let j = 0; j < VORRAT; j++) { const b = da.get((i - j + this.n) % this.n); if (b) return b; }
      return da.get(0);
    },
    close() { zu = true; for (const b of da.values()) b.close(); da.clear(); },
  };
  await film.hole(0);
  return film;
}

// lauf: Anteil am Durchlauf und dessen Dauer. Der Film läuft je Durchlauf in ganzen Runden.
export function filmBild(film, tempo, lauf) {
  if (!tempo || !lauf) return 0;
  const runden = Math.max(1, Math.round(lauf.dauer * (tempo === 2 ? 1.6 : 1) / film.dauer));
  return Math.floor(lauf.anteil * runden * film.n) % film.n;
}
