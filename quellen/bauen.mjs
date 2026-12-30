// Baut die App in den Ordner ../App
import { build } from 'esbuild';
import { createHash } from 'crypto';
import fs from 'fs';
const r = await build({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', write: false, loader: { '.woff2': 'dataurl' } });
const sicher = js => js.replaceAll('</script', '<\\/script');
const lies = f => fs.readFileSync(f, 'utf8'), b64 = f => fs.readFileSync(f, 'base64');
const seite = (kopf, vorgabe) => lies('src/index.html').replace('<!--KOPF-->', () => kopf).replace('<!--VORGABE-->', () => vorgabe)
  .replace('/*CSS*/', () => lies('src/app.css')).replace('/*JS*/', () => sicher(r.outputFiles[0].text));

// Wer eine vorbelegte Fassung für die eigene Gemeinde möchte, legt eine Datei eigene.mjs daneben
if (fs.existsSync('eigene.mjs')) (await import('./eigene.mjs')).default({ seite, b64 });

const app = seite(`<meta name="description" content="Ansagen der Gemeinde als Video für den Fernseher">
<meta name="theme-color" content="#0D0A24">
<meta name="apple-mobile-web-app-title" content="U.M">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-apfel.png">`, '');
fs.mkdirSync('../App', { recursive: true });
fs.writeFileSync('../App/index.html', app);
for (const f of fs.readdirSync('src/app')) if (f !== 'sw.js') fs.copyFileSync('src/app/' + f, '../App/' + f);
const stand = createHash('sha256').update(app).update(lies('src/app/manifest.json')).digest('hex').slice(0, 12);
fs.writeFileSync('../App/sw.js', lies('src/app/sw.js').replace('/*STAND*/', stand));
const pakete = [...lies('src/schriften.js').matchAll(/@fontsource\/([\w-]+)/g)].map(m => m[1]);
fs.writeFileSync('../App/lizenzen.txt', [['U.M', '../LICENSE'], ['qrcode-generator', 'src/qrcode-lizenz.txt'], ['Bunte Figuren: Fluent Emoji', 'src/lizenzen/fluent-emoji.txt'], ['Linien-Symbole: Lucide', 'src/lizenzen/lucide.txt'], ['Gefüllte Symbole: Phosphor', 'src/lizenzen/phosphor.txt'], ...['inter', ...pakete].map(p => ['Schrift ' + p, `node_modules/@fontsource/${p}/LICENSE`])].map(([n, f]) => `${n}\n\n${lies(f)}`).join('\n\n----------\n\n'));
console.log(`App/index.html ${Math.round(app.length / 1024)} KB, Stand ${stand}`);
