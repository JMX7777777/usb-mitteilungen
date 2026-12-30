export const ZEILE = 1.15;

function umbrechen(messen, text, breite, groesse, trennen) {
  const zeilen = [];
  let zeile = '';
  for (let wort of text.split(/\s+/)) {
    const versuch = zeile ? zeile + ' ' + wort : wort;
    if (messen(versuch, groesse) <= breite) { zeile = versuch; continue; }
    if (zeile) zeilen.push(zeile);
    if (messen(wort, groesse) > breite) {
      if (!trennen) return null;
      while (messen(wort, groesse) > breite) {
        let n = wort.length - 1;
        while (n > 1 && messen(wort.slice(0, n) + '-', groesse) > breite) n--;
        zeilen.push(wort.slice(0, n) + '-');
        wort = wort.slice(n);
      }
    }
    zeile = wort;
  }
  if (zeile) zeilen.push(zeile);
  return zeilen;
}

// Größte Schrift, bei der der Text ins Feld passt. Wörter werden erst unterhalb der Mindestgröße getrennt.
export function passeText(messen, text, breite, hoehe, max, min) {
  text = text.trim();
  if (!text) return { groesse: max, zeilen: [], zuKlein: false };
  for (let g = max; g >= min; g -= 2) {
    const zeilen = umbrechen(messen, text, breite, g, false);
    if (zeilen && zeilen.length * g * ZEILE <= hoehe) return { groesse: g, zeilen, zuKlein: false };
  }
  const platz = Math.max(1, Math.floor(hoehe / (min * ZEILE)));
  return { groesse: min, zeilen: umbrechen(messen, text, breite, min, true).slice(0, platz), zuKlein: true };
}

// Feste Schriftgröße, die im Bild gewählt wurde: nur umbrechen
export const brecheText = (messen, text, breite, groesse) => text.trim() ? umbrechen(messen, text.trim(), breite, groesse, true) : [];
