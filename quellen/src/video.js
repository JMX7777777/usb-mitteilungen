import { mp4Kopf } from './mp4.js';
import { zeichne, bereite, B, H } from './zeichnen.js';
import { zeitplan } from './modell.js';

const FPS = 30, SCHLUESSEL = 60;
export const KEIN_VIDEO = 'Dieser Browser kann kein Video erstellen. Bitte den Browser aktualisieren oder Chrome oder Edge benutzen, auf dem iPhone Safari.';
export const kannVideo = () => typeof VideoEncoder !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
const bytes = b => ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new Uint8Array(b);

async function einstellung() {
  for (const codec of ['avc1.4d0028', 'avc1.42e028', 'avc1.640028']) {
    for (const hardwareAcceleration of ['prefer-software', 'no-preference']) {
      const c = { codec, width: B, height: H, bitrate: 4_000_000, framerate: FPS, hardwareAcceleration, latencyMode: 'realtime', avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { /* nächste Möglichkeit */ }
    }
  }
  throw new Error(KEIN_VIDEO);
}

// Gibt den Browser kurz frei. Anders als setTimeout wird das in verdeckten Fenstern nicht gebremst.
const luft = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

// Berechnet einen Durchlauf. Die Datei verweist dann so oft auf ihn, bis die Gesamtlänge erreicht ist; er belegt nur einmal Speicher.
export async function erstelleVideo(z, bilder, { fortschritt, abbruch }) {
  if (!kannVideo()) throw new Error(KEIN_VIDEO);
  const plan = zeitplan(z), n = Math.round(plan.dauer * FPS);
  const zeit = i => Math.round(i * 1e6 / FPS);
  const pakete = [];
  let meta = null, fehler = null, wecke = null;
  const wecken = () => wecke?.();
  abbruch.addEventListener('abort', wecken);
  const encoder = new VideoEncoder({
    output(p, m) {
      if (m?.decoderConfig?.description) meta ??= { avcC: bytes(m.decoderConfig.description).slice(), farbe: m.decoderConfig.colorSpace };
      const d = new Uint8Array(p.byteLength);
      p.copyTo(d);
      pakete.push({ d, art: p.type });
    },
    error(e) { fehler = e; wecken(); },
  });
  encoder.ondequeue = wecken;
  try {
    encoder.configure(await einstellung());
    const c = new OffscreenCanvas(B, H), ctx = c.getContext('2d', { alpha: false });
    for (let i = 0; i < n; i++) {
      await bereite(z, plan, bilder, i / FPS);
      zeichne(ctx, z, plan, bilder, i / FPS);
      const bild = new VideoFrame(c, { timestamp: zeit(i), duration: zeit(1) });
      encoder.encode(bild, { keyFrame: i % SCHLUESSEL === 0 });
      bild.close();
      do {
        abbruch.throwIfAborted();
        if (fehler) throw fehler;
        if (encoder.encodeQueueSize > 6) await new Promise(r => { wecke = r; });
        else if (i % 6 === 0) await luft();
      } while (encoder.encodeQueueSize > 6);
      if (i % 15 === 0) fortschritt(i / n);
    }
    await encoder.flush();
    if (fehler) throw fehler;
  } finally {
    abbruch.removeEventListener('abort', wecken);
    if (encoder.state !== 'closed') encoder.close();
  }
  if (pakete.length !== n || !meta) throw new Error('Das Video ist unvollständig. Bitte noch einmal versuchen.');
  const kopf = mp4Kopf({ breite: B, hoehe: H, fps: FPS, groessen: pakete.map(p => p.d.length), schluessel: pakete.map(p => p.art === 'key'), male: plan.durchlaeufe, ...meta });
  const durchlauf = new Blob(pakete.map(p => p.d));
  fortschritt(1);
  return new Blob([kopf, ...Array(plan.durchlaeufe).fill(durchlauf)], { type: 'video/mp4' });
}

// Schreibt das fertige Video in kleinen Stücken, damit auch ein langsamer Stick mitkommt
export async function speichereIn(ziel, blob, { fortschritt, abbruch }) {
  const STUECK = 16 * 2 ** 20;
  for (let i = 0; i < blob.size; i += STUECK) {
    abbruch.throwIfAborted();
    await ziel.write(blob.slice(i, i + STUECK));
    fortschritt(Math.min(1, (i + STUECK) / blob.size));
  }
  abbruch.throwIfAborted();
  await ziel.close();
}
