// Erstellt die Anleitung mit Bildern aus der gebauten App: ../App/anleitung/index.html und ../README.md
import { chromium, devices } from 'playwright-core';
import { execFileSync } from 'child_process';
import { pathToFileURL } from 'url';
import fs from 'fs';
const APP = 'https://jmx7777777.github.io/usb-mitteilungen/', ZIEL = '../App/anleitung', BILDER = ZIEL + '/bilder', TMP = '.arbeit/anl';
fs.mkdirSync(BILDER, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });

// ---- Bilder ----
const b = await chromium.launch({ channel: process.env.BROWSER_KANAL ?? 'msedge', headless: true }), { defaultBrowserType, ...pixel } = devices['Pixel 7'];
const U = pathToFileURL('../App/index.html').href;
const oeffne = async o => { const k = await b.newContext({ locale: 'de-DE', ...o }); await k.addInitScript(() => { localStorage.setItem('um-tour', '1'); delete window.showSaveFilePicker; }); const p = await k.newPage(); p.setDefaultTimeout(15000); await p.goto(U); await p.locator('.thema').nth(5).waitFor(); await p.waitForTimeout(1800); return p; };
async function bild(p, name, ...marken) {
  await p.waitForTimeout(500);
  for (const [i, m] of marken.entries()) {
    const r = await m.boundingBox();
    await p.evaluate(([r, n]) => {
      const e = document.createElement('div'), x = Math.max(2, r.x - 3), y = Math.max(2, r.y - 2); e.className = 'anl';
      e.style.cssText = `position:fixed;z-index:99;left:${x}px;top:${y}px;width:${Math.min(innerWidth - x - 2, r.width + 6)}px;height:${Math.min(innerHeight - y - 2, r.height + 4)}px;border:4px solid #d7ff5f;border-radius:18px;box-shadow:0 0 0 3px #0c0b14,0 0 24px #d7ff5faa;pointer-events:none`;
      if (n) { const s = document.createElement('b'); s.textContent = n; s.style.cssText = `position:absolute;right:-4px;${y < 16 ? 'bottom' : 'top'}:-14px;width:30px;height:30px;border-radius:50%;background:#d7ff5f;color:#14121e;display:grid;place-items:center;font:800 17px sans-serif;box-shadow:0 0 0 3px #0c0b14`; e.append(s); }
      document.body.append(e);
    }, [r, marken.length > 1 ? i + 1 : 0]);
  }
  await p.screenshot({ path: `${TMP}/${name}.png` });
  await p.evaluate(() => document.querySelectorAll('.anl').forEach(e => e.remove()));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${TMP}/${name}.png`, '-vf', `scale=${name.startsWith('laptop') ? 1366 : 560}:-1:flags=lanczos`, '-c:v', 'libwebp', '-quality', '84', `${BILDER}/${name}.webp`]);
}
const knopf = (p, n) => p.getByRole('button', { name: n, exact: true }), reiter = (p, n) => p.getByRole('tab', { name: n });
// Selbst gemaltes Beispielfoto, damit keine fremden Rechte im Spiel sind
const foto = async () => { const s = await b.newPage({ viewport: { width: 1200, height: 900 } }); await s.setContent('<body style="margin:0"><svg viewBox="0 0 1200 900" width="1200" height="900"><defs><linearGradient id="h" x2="0" y2="1"><stop stop-color="#3b2a8c"/><stop offset=".55" stop-color="#e0609a"/><stop offset="1" stop-color="#ffc08a"/></linearGradient></defs><rect width="1200" height="900" fill="url(#h)"/><circle cx="760" cy="430" r="95" fill="#fff3d6"/><path d="M0 620 260 380 470 590 700 420 960 640 1200 480V900H0z" fill="#4b2a7a"/><path d="M0 740 330 590 640 760 930 640 1200 770V900H0z" fill="#26164f"/></svg>'); await s.screenshot({ path: TMP + '/foto.jpg', quality: 90, type: 'jpeg' }); await s.close(); };
await foto();
await Promise.all([(async () => {
  const p = await oeffne(pixel);
  await p.getByLabel('Name der Gemeinde').fill('Gemeinde am Park'); await p.getByLabel('Ort', { exact: true }).fill('Musterstadt'); await p.getByLabel('Ort', { exact: true }).blur();
  await p.getByRole('button', { name: 'Logo auswählen' }).evaluate(e => e.scrollIntoView({ block: 'center' }));
  await bild(p, 'gemeinde', reiter(p, 'Gemeinde'), p.getByLabel('Name der Gemeinde'), p.getByRole('button', { name: 'Logo auswählen' }));
  await p.locator('.thema .name').nth(1).tap(); await p.waitForTimeout(700);
  await bild(p, 'thema', p.locator('.thema.gewaehlt'), knopf(p, 'Einblenden'));
  await knopf(p, 'Einblenden').tap(); await p.waitForTimeout(6500);
  await bild(p, 'looks', p.locator('.looks'));
  await p.locator('.look', { hasText: 'Party' }).tap(); await p.waitForTimeout(6500);
  await p.getByLabel('Titel', { exact: true }).fill('Youth Night'); await p.getByRole('textbox', { name: 'Textzeile 1' }).fill('Freitag, 19:00 Uhr'); await p.getByRole('textbox', { name: 'Textzeile 1' }).blur(); await p.waitForTimeout(1500);
  await bild(p, 'text', p.getByLabel('Titel', { exact: true }), p.getByRole('textbox', { name: 'Textzeile 1' }));
  await p.locator('#fotowahl').setInputFiles(TMP + '/foto.jpg'); await p.locator('.foto img').waitFor(); await p.waitForTimeout(1500); await p.locator('#ablage').scrollIntoViewIfNeeded();
  await bild(p, 'foto', p.locator('#ablage'));
  await p.getByRole('button', { name: 'Im Bild: Titel', exact: true }).tap(); await p.waitForTimeout(400);
  await bild(p, 'schieben', p.locator('#buehne'));
  await bild(p, 'loeschen', p.locator('.teilkopf .muell'));
  await knopf(p, 'Vergrößern').tap(); await bild(p, 'zoom', p.locator('.schritte'), p.locator('.lupe')); await knopf(p, 'Ganzes Bild zeigen').tap();
  await p.getByRole('group', { name: 'Bewegung' }).scrollIntoViewIfNeeded(); await bild(p, 'bewegung', p.getByRole('group', { name: 'Bewegung' }));
  await p.locator('.teilkopf button:last-child').tap(); await p.locator('.kacheln').scrollIntoViewIfNeeded(); await bild(p, 'hinzufuegen', p.locator('.kacheln'));
  await knopf(p, 'Figuren öffnen').tap(); await p.waitForTimeout(500); await p.locator('.fig').nth(2).tap(); await bild(p, 'figuren', p.getByRole('searchbox'), p.locator('.fig').nth(2), p.locator('.galeriefuss .haupt')); await knopf(p, 'Schließen').tap();
  await knopf(p, 'Rahmen öffnen').tap(); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Polaroid', exact: true }).tap(); await bild(p, 'rahmen', p.getByRole('button', { name: 'Polaroid', exact: true }), p.locator('.galeriefuss .haupt')); await knopf(p, 'Schließen').tap();
  await knopf(p, 'Hintergrund ändern').tap(); await bild(p, 'hintergrund', p.getByRole('group', { name: 'Art' }));
  await p.locator('.quellen summary').tap(); await p.locator('.quellen').evaluate(e => e.scrollIntoView({ block: 'start' })); await bild(p, 'freie-bilder');
  await p.locator('.teilkopf button:last-child').tap(); await reiter(p, 'Ebenen').tap(); await bild(p, 'ebenen', reiter(p, 'Ebenen'), p.locator('.ebene').first());
  await knopf(p, 'Mehrere auswählen').tap(); for (const n of ['Titel', 'Textzeile 1']) await p.locator('.auswahlliste').getByRole('button', { name: n, exact: true }).tap();
  await bild(p, 'gruppe', p.locator('.auswahlliste').getByRole('button', { name: 'Titel', exact: true }), knopf(p, '2 Teile gruppieren')); await knopf(p, 'Abbrechen').tap();
  await reiter(p, 'Aussehen').tap(); await bild(p, 'aussehen', reiter(p, 'Aussehen'), p.getByLabel('Text der Spalte'));
  await reiter(p, 'Video').tap(); await bild(p, 'video', reiter(p, 'Video'), p.getByLabel('Länge des Videos in Minuten'), p.locator('#erstellen'));
  await p.locator('#mehr').tap(); await bild(p, 'menue', p.locator('#menue')); await p.locator('h1').tap();
  await p.getByLabel('Länge des Videos in Minuten').fill('1'); await p.locator('#erstellen').tap(); await knopf(p, 'Jetzt erstellen').tap(); await p.getByText('Das Video ist fertig').waitFor({ timeout: 60000 }); await p.waitForTimeout(3600); await bild(p, 'fertig', knopf(p, 'Speichern'));
})(), (async () => {
  const p = await oeffne({ viewport: { width: 1366, height: 768 } });
  await p.getByLabel('Name der Gemeinde').fill('Gemeinde am Park'); await p.getByLabel('Ort', { exact: true }).fill('Musterstadt');
  await p.locator('.thema .name').nth(2).click(); await p.locator('.look', { hasText: 'Ozean' }).click(); await p.waitForTimeout(8500); await bild(p, 'laptop');
})()]);
await b.close();

// ---- Text ----
// Ein Schritt: Überschrift, Bild, nummerierte Punkte, Tipp
const S = [
  ['U.M öffnen', null, [`Öffne **[${APP.replace('https://', '')}](${APP})** im Browser. Mehr brauchst du nicht, es gibt keine Anmeldung und kein Konto.`, '**Android:** In Chrome auf ⋮ tippen, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.', '**iPhone:** In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.', '**Laptop:** In Chrome oder Edge rechts in der Adresszeile auf das Symbol zum Installieren klicken.'], 'Die Bilder hier zeigen das Handy. Am Laptop sind es dieselben Knöpfe, nur stehen die fünf Symbole Thema, Ebenen, Aussehen, Gemeinde und Video rechts oben statt unten. Nach dem ersten Öffnen läuft U.M auch ohne Internet, nur diese Anleitung braucht eine Verbindung.'],
  ['Name und Logo eurer Gemeinde', 'gemeinde', ['Unten auf **Gemeinde** tippen.', 'Name und Ort eintragen.', '**Logo auswählen** und ein Bild vom Gerät nehmen.'], 'Am besten ist ein PNG mit durchsichtigem Hintergrund. Das machst du nur einmal, U.M merkt es sich. Logo, Name und Ort kannst du danach im Bild einzeln antippen, verschieben und größer oder kleiner ziehen.'],
  ['Ein Thema wählen', 'thema', ['Oben in der Reihe ein Thema antippen, zum Beispiel Youth Ministries. Mit **+** am Ende der Reihe kommt ein neues dazu.', 'Auf **Einblenden** tippen. Nur Themen mit offenem Auge kommen ins Video.'], 'Mit den Pfeilen neben dem Auge änderst du die Reihenfolge.'],
  ['Einen Look aussuchen', 'looks', ['Unten auf **Thema** tippen und die Looks zur Seite wischen.', 'Einen antippen. Das Bild ändert sich sofort, deine Texte bleiben.'], 'Keine Idee? **Überrasch mich** sucht einen aus. Mit dem Pfeil nach links ganz oben nimmst du jeden Schritt zurück.'],
  ['Texte schreiben', 'text', ['Bei **Titel** steht das Große, zum Beispiel „Youth Night“.', 'Darunter kommen Tag, Uhrzeit und Ort. Die erste Zeile wird farbig hervorgehoben.'], 'Kurz ist besser. Von hinten im Raum liest man höchstens vier Zeilen gut.'],
  ['Fotos einladen', 'foto', ['Etwas nach unten wischen bis **Fotos**.', '**Fotos auswählen** antippen und ein oder mehrere Bilder nehmen.', 'Darunter bei **Anordnung** aussuchen, wie sie erscheinen: groß, als Collage, rund oder im Handy.'], 'Frag die Menschen auf den Fotos vorher, ob sie einverstanden sind. Bei Kindern und Jugendlichen fragst du die Eltern.'],
  ['Alles verschieben, größer ziehen und drehen', 'schieben', ['Direkt im Bild auf einen Text, ein Foto oder das Logo tippen und mit dem Finger schieben.', 'Am **weißen Punkt** an der Ecke ziehst du größer oder kleiner.', 'Am **grünen Punkt** drehst du.'], 'Etwas verrutscht? Ganz unten auf **Automatisch anordnen** tippen, dann steht es wieder richtig.'],
  ['Rückgängig machen und zoomen', 'zoom', ['Oben nimmt der **Pfeil nach links** den letzten Schritt zurück. Der **Pfeil nach rechts** holt ihn wieder.', 'Unter dem Bild vergrößerst du mit **+** und verkleinerst mit **−**. Auf dem Handy geht es auch mit zwei Fingern: auseinanderziehen zum Vergrößern.', 'Mit zwei Fingern verschiebst du auch den Ausschnitt.', 'Auf die **Prozentzahl** tippen zeigt wieder das ganze Bild.'], 'Zoomen ändert nur deine Ansicht. Im Video bleibt alles, wie es ist. Am Laptop geht es auch mit Strg und dem Mausrad.'],
  ['Etwas löschen', 'loeschen', ['Im Bild antippen, was weg soll.', 'Auf den **Mülleimer** neben „Fertig“ tippen.'], 'Aus Versehen gelöscht? Der Pfeil nach links ganz oben holt es zurück. Am Laptop geht auch die Taste Entf. Logo und „Next Steps“ verschwinden in allen Themen, unter **Ebenen** holst du sie mit dem Auge zurück. Ein ganzes Thema löschst du unten bei **Thema** mit **Thema löschen**.'],
  ['Schrift, Effekt und Bewegung', 'bewegung', ['Einen Text im Bild antippen. Unten erscheinen seine Einstellungen.', '**Schrift** und **Effekt** auswählen, zum Beispiel Neon oder 3D.', '**Auftritt** bestimmt, wie der Text hereinkommt, **Bewegung**, was er danach macht.', 'Zum Schluss auf **Fertig** tippen.'], 'Die Knöpfe zeigen schon, was passiert. Mit **Eigene Schrift hinzufügen** lädst du eine Schrift dazu. Prüfe vorher, ob ihre Lizenz Videos erlaubt.'],
  ['Texte, Bilder und Figuren dazusetzen', 'hinzufuegen', ['Bei **Hinzufügen** auf Text, Bild oder eine Figur wie Herz oder Stern tippen.', 'Das neue Teil liegt in der Mitte. Schieb es, wohin du willst.'], null],
  ['Aus über 700 Figuren aussuchen', 'figuren', ['Bei **Hinzufügen** auf **Figuren** tippen. Die Galerie öffnet sich über den ganzen Bildschirm.', 'Einfach scrollen oder oben suchen, zum Beispiel „Taube“, „Kaffee“ oder „Pfeil“. Mit **Bunt** oder **Einfarbig** siehst du nur eine Sorte.', 'Eine oder mehrere Figuren antippen, dann **Einfügen**.'], 'Bunte Figuren behalten ihre Farben. Bei einfarbigen und bei der Deko kannst du die Farbe ändern. Alle sind kostenlos und auch kommerziell nutzbar.'],
  ['Fotos in Polaroids und Rahmen setzen', 'rahmen', ['Bei **Hinzufügen** auf **Rahmen** tippen und einen aussuchen, zum Beispiel Polaroid, Filmstreifen oder Herz.', 'Auf **Fotos auswählen** tippen. Du kannst mehrere auf einmal nehmen, U.M verteilt sie im Bild.', 'Ein Foto antippen, um es zu verschieben, den Rahmen zu ändern oder auf ein Polaroid zu schreiben.'], 'Weiter unten in der Galerie stehen Rahmen um das ganze Bild, zum Beispiel mit Konfetti oder Lichtern. Auch die Fotos des Themas bekommen einen Rahmen: unter „Thema“ auf **Rahmen der Fotos** tippen.'],
  ['Den Hintergrund ändern', 'hintergrund', ['Bei **Hinzufügen** auf **Hintergrund** tippen.', 'Eine Art aussuchen, zum Beispiel Wellen oder Formen.', 'Für ein eigenes Foto **Eigenes Bild**, für einen bewegten Hintergrund **Eigenes Video** antippen. U.M nimmt die ersten 12 Sekunden und macht daraus eine Schleife.', 'Mit **Abdunkeln** wird die Schrift auf eigenen Bildern besser lesbar.'], 'Ein eigenes Video braucht etwa 20 Sekunden zum Vorbereiten, auf dem Handy auch länger. Ein oder zwei reichen, sonst wird es viel zu speichern.'],
  ['Kostenlose Bilder und Videos finden', 'freie-bilder', ['Auf **Kostenlose Bilder und Videos finden** tippen.', 'Unsplash hat Fotos, Pexels hat Fotos und Videos. Dort herunterladen, danach in U.M auswählen.'], 'Beide erlauben die kostenlose Nutzung, auch bearbeitet. Nimm nichts von „Unsplash+“ und keine Anzeigen, die kosten Geld. Vorsicht bei erkennbaren Personen, Marken und Kunstwerken.'],
  ['Ebenen: was liegt vorn, was hinten?', 'ebenen', ['Unten auf **Ebenen** tippen. Was oben in der Liste steht, liegt vorn.', 'Mit den Pfeilen nach vorn oder hinten holen, mit dem Auge ausblenden. Antippen öffnet die Einstellungen.'], null],
  ['Teile gruppieren', 'gruppe', ['Ein Teil im Bild antippen, dann oben auf das Zeichen für **Gruppieren** links neben dem Mülleimer. Oder unter **Ebenen** auf **Mehrere auswählen** tippen.', 'Alles antippen, was zusammengehört, dann **Teile gruppieren**.', 'Jetzt lässt sich alles gemeinsam verschieben, am weißen Punkt größer ziehen und am grünen drehen.', 'Mit **Gruppe auflösen** ist wieder jedes Teil für sich.'], 'Am Laptop geht es auch mit Umschalt-Klick und Strg+G, auflösen mit Strg+Umschalt+G. Logo, Name, Ort und Spalte stehen in allen Themen und lassen sich nur miteinander gruppieren.'],
  ['„Next Steps“ und die Farben ändern', 'aussehen', ['Unten auf **Aussehen** tippen.', 'Bei **Text der Spalte** etwas Eigenes schreiben, zum Beispiel „Willkommen“.', 'Darunter die Spalte rechts, links oder ganz weglassen, und die Farbwelt für alle Themen wählen.'], 'Mit **Eigene Farben** nimmst du die Farben eurer Gemeinde.'],
  ['Das Video erstellen', 'video', ['Unten auf **Video** tippen.', 'Die Länge eintragen. 30 Minuten passen gut vor und nach dem Gottesdienst.', 'Oben auf **Erstellen** tippen. U.M zeigt, was ins Video kommt und was noch fehlt. Dann **Jetzt erstellen**.'], 'Mit dem Dreieck unter dem Bild siehst du dir vorher alles an. Lass U.M offen, bis das Video fertig ist.'],
  ['Auf den USB-Stick speichern', 'fertig', ['**Laptop:** Stick einstecken, **Speichern** antippen und den Stick als Ort wählen.', '**Android:** **Speichern** antippen. Dann einen USB-C-Stick einstecken und das Video in der Dateien-App vom Ordner „Downloads“ auf den Stick kopieren.', '**iPhone:** **Teilen** antippen, dann „In Dateien sichern“, und den Stick wählen.', 'Den Stick immer erst auswerfen, dann abziehen.'], 'Ein Video von 30 Minuten ist ungefähr 0,8 GB groß. Ein Stick mit 8 GB reicht locker.'],
  ['Am Fernseher abspielen', null, ['Den Stick in den Fernseher stecken.', 'Mit der Fernbedienung die Quelle **USB** öffnen und das Video starten.', 'Im Menü des Players **Wiederholen** einschalten (manchmal „Loop“, „Repeat“ oder ein Symbol mit zwei Pfeilen). Dann beginnt es von selbst neu.'], 'Probier das einmal in Ruhe aus, bevor der Gottesdienst beginnt. Das Video hat keinen Ton.'],
  ['Sichern und auf ein anderes Gerät mitnehmen', 'menue', ['Oben auf ⋮ tippen, dann auf **Sichern**. Du bekommst eine Datei.', 'Diese Datei auf das andere Gerät schicken.', 'Dort U.M öffnen, ⋮ antippen und mit **Laden** die Datei auswählen.'], 'Sichere auch ab und zu ohne Gerätewechsel. Wer im Browser alle Daten löscht, löscht sonst auch die Ansagen. Am Laptop stehen die Knöpfe direkt oben.'],
];
const FRAGEN = [
  ['Der Fernseher zeigt den Stick oder das Video nicht.', 'Probiere einen anderen USB-Anschluss am Fernseher. Hilft das nicht, den Stick am Laptop neu formatieren, als FAT32 oder exFAT. **Achtung:** Dabei wird alles auf dem Stick gelöscht.'],
  ['Das Video hört auf, statt neu zu beginnen.', 'Am Fernseher ist „Wiederholen“ nicht an. Hat er das nicht, erstelle ein längeres Video. Bis 120 Minuten sind möglich.'],
  ['Kann ich etwas kaputt machen?', 'Nein. Mit dem Pfeil nach links ganz oben geht jeder Schritt zurück, mit dem Pfeil daneben kommt er wieder.'],
  ['Es heißt, U.M sei schon in einem anderen Fenster geöffnet.', 'Schließe das andere Fenster und tippe auf „Neu laden“. So überschreibt sich nichts gegenseitig.'],
  ['Dieser Browser kann kein Video erstellen.', 'Aktualisiere den Browser oder nimm Chrome oder Edge, auf dem iPhone Safari mit einem aktuellen iOS.'],
  ['Wo landen meine Fotos und Texte?', 'Nur auf deinem Gerät, im Speicher deines Browsers. U.M schickt sie nirgendwohin. Die Seite selbst liegt bei GitHub, das beim Öffnen wie jede Website technische Daten wie die IP-Adresse sieht.'],
  ['Was kostet U.M?', 'Nichts, und das bleibt so.'],
  ['Darf ich U.M weitergeben oder verbessern?', 'Ja, gern. Jeder darf die App und den Programmcode haben, weitergeben und verbessern, solange alles kostenlos bleibt. Verkaufen ist nicht erlaubt. Deine fertigen Videos darfst du frei verwenden. Genau steht es in der [Lizenz](https://github.com/JMX7777777/usb-mitteilungen/blob/main/LICENSE).'],
];
const STAND = 'Getestet ist U.M mit automatischen Tests in Microsoft Edge auf Windows, auch mit nachgestellten Handys. Auf echten Android-Handys, iPhones, Macs, Linux-Rechnern und verschiedenen Fernsehern ist es noch nicht getestet. Wenn etwas nicht klappt, [melde es hier](https://github.com/JMX7777777/usb-mitteilungen/issues).';
const anker = i => `schritt-${i + 1}`;

// ---- README ----
const r = [`# U.M – USB-Mitteilungen`, '', '**Ansagen für die Gemeinde als bewegtes Video, in ein paar Minuten auf dem Handy oder Laptop gemacht.** Auf den USB-Stick speichern, in den Fernseher stecken, fertig. Kostenlos, ohne Anmeldung und nach dem ersten Öffnen auch ohne Internet.', '',
  `## ▶ [U.M jetzt öffnen](${APP})`, '', `📖 [Anleitung auch als Seite fürs Handy](${APP}anleitung/)`, '', '![U.M am Laptop](docs/anleitung/bilder/laptop.webp)', '', '## In 5 Schritten zum ersten Video', '',
  '1. [U.M öffnen](#schritt-1) und Name und Logo eurer Gemeinde eintragen', '2. Ein Thema wählen und auf „Einblenden“ tippen', '3. Einen Look aussuchen und die Texte schreiben', '4. Auf „Erstellen“ tippen', '5. Auf den USB-Stick speichern und am Fernseher „Wiederholen“ einschalten', '',
  '## Anleitung', '', ...S.map(([t], i) => `${i + 1}. [${t}](#${anker(i)})`), `${S.length + 1}. [Hilfe, wenn etwas nicht klappt](#hilfe)`, '',
  ...S.flatMap(([t, bild, punkte, tipp], i) => [`<a id="${anker(i)}"></a>`, '', `### ${i + 1}. ${t}`, '', ...punkte.map((p, j) => `${j + 1}. ${p}`), '', ...(tipp ? [`> 💡 ${tipp}`, ''] : []), ...(bild ? [`<img src="docs/anleitung/bilder/${bild}.webp" width="300" alt="${t}">`, ''] : [])]),
  '<a id="hilfe"></a>', '', '## Hilfe, wenn etwas nicht klappt', '', ...FRAGEN.flatMap(([f, a]) => [`**${f}**  `, a, '']), '## Stand', '', STAND, '',
  '## Mitmachen und weitergeben', '', '**Jeder darf die App und den Code haben, verändern und verbessern, solange alles kostenlos angeboten wird.** Das gilt auch für verbesserte Fassungen. Die Einzelheiten stehen in der [Lizenz](LICENSE).', '', 'Ideen und Fehler gern [hier melden](https://github.com/JMX7777777/usb-mitteilungen/issues), Verbesserungen am Code als Pull Request.', '', '## Für Entwickler', '', 'Die fertige App liegt in `docs`, die Quellen in `quellen`. Bauen: `cd quellen`, `npm install`, `node bauen.mjs`. Das Ergebnis landet in `App`.', '', 'Die enthaltenen Schriften stehen unter der SIL Open Font License oder der Apache License. Die Figuren kommen aus Fluent Emoji (MIT, Microsoft), Phosphor Icons (MIT) und Lucide (ISC); Deko und Rahmen sind selbst gezeichnet. `node sammlung.mjs` stellt sie zusammen. Alle Lizenzen: [lizenzen.txt](docs/lizenzen.txt).', ''];
fs.writeFileSync('../README.md', r.join('\n'));

// ---- Seite in der App ----
const h = t => t.replace(/&/g, '&amp;').replace(/\*\*(\[.+?\]\(.+?\)|.+?)\*\*/g, '<b>$1</b>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
fs.writeFileSync(ZIEL + '/index.html', `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anleitung – U.M</title><meta name="description" content="Schritt für Schritt: Ansagen der Gemeinde als Video"><link rel="icon" href="../icon-192.png">
<style>
:root{color-scheme:dark}*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}body{margin:0;background:#0c0b14;color:#f6f5fb;font:17px/1.6 "Segoe UI",system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;background:#0c0b14ee;padding:12px 18px;display:flex;align-items:center;justify-content:space-between}header b{font-size:22px;color:#b79cff}.k{background:linear-gradient(100deg,#6a35ff,#d42c85);color:#fff;text-decoration:none;font-weight:700;border-radius:99px;padding:10px 20px}
main{max-width:940px;margin:auto;padding:10px 18px 80px}h1{font-size:clamp(30px,6vw,46px);line-height:1.15;margin:26px 0 10px}h2{font-size:26px;line-height:1.25;margin:0 0 12px}a{color:#c0adff}
.lap{width:100%;border-radius:18px;margin:20px 0}nav{background:#16151f;border-radius:22px;padding:18px 24px}nav ol{margin:8px 0 0;padding-left:26px;columns:2 300px}nav a{display:inline-block;padding:5px 0}
section{background:#16151f;border-radius:24px;padding:26px;margin-top:22px;display:grid;grid-template-columns:1fr 270px;gap:28px;align-items:start}section.ohne{display:block}section img{width:100%;height:auto;border-radius:20px;border:1px solid #38354b}
.n{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#d7ff5f;color:#14121e;font-weight:800;margin-right:10px;font-size:19px}section ol{padding-left:24px;margin:0}section li{margin-bottom:9px}.t{background:#2d2a3e;border-radius:14px;padding:12px 16px;margin:16px 0 0}
dt{font-weight:700;margin-top:16px}dd{margin:2px 0 0;color:#cfcddd}@media(max-width:680px){section{grid-template-columns:1fr;padding:20px}section img{max-width:300px;margin:auto;display:block}}
</style></head><body><header><b>U.M</b><a class="k" href="../">U.M öffnen</a></header><main>
<h1>So machst du deine Ansagen</h1><p>Vom ersten Tippen bis zum Fernseher, Schritt für Schritt. Du musst nichts auswendig lernen, spring einfach zu dem, was du gerade brauchst.</p>
<img class="lap" src="bilder/laptop.webp" width="1366" height="768" alt="U.M am Laptop">
<nav aria-label="Inhalt"><b>Inhalt</b><ol>${S.map(([t], i) => `<li><a href="#${anker(i)}">${h(t)}</a></li>`).join('')}<li><a href="#hilfe">Hilfe, wenn etwas nicht klappt</a></li></ol></nav>
${S.map(([t, bild, punkte, tipp], i) => `<section id="${anker(i)}"${bild ? '' : ' class="ohne"'}><div><h2><span class="n">${i + 1}</span>${h(t)}</h2><ol>${punkte.map(p => `<li>${h(p)}</li>`).join('')}</ol>${tipp ? `<p class="t"><b>Tipp:</b> ${h(tipp)}</p>` : ''}</div>${bild ? `<img loading="lazy" src="bilder/${bild}.webp" width="560" alt="${h(t)}">` : ''}</section>`).join('\n')}
<section id="hilfe" class="ohne"><h2>Hilfe, wenn etwas nicht klappt</h2><dl>${FRAGEN.map(([f, a]) => `<dt>${h(f)}</dt><dd>${h(a)}</dd>`).join('')}</dl></section>
<section class="ohne"><h2>Stand</h2><p>${h(STAND)}</p></section></main></body></html>`);
console.log('Anleitung:', S.length, 'Schritte');
