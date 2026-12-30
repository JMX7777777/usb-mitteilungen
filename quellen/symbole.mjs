// Malt die App-Symbole nach src/app. Nur nötig, wenn sich das Aussehen ändern soll.
import { chromium } from 'playwright-core';
import fs from 'fs';
const f = fs.readFileSync('node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2', 'base64');
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage();
for (const [name, g, rund, schrift] of [['icon-192', 192, 0.22, 0.36], ['icon-512', 512, 0.22, 0.36], ['icon-rund', 512, 0, 0.29], ['icon-apfel', 180, 0, 0.36]]) {
  await p.setViewportSize({ width: g, height: g });
  await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${f})}body{margin:0}div{width:${g}px;height:${g}px;border-radius:${g * rund}px;display:grid;place-items:center;font:800 ${g * schrift}px A;letter-spacing:-.04em;color:#fff;background:radial-gradient(circle at 85% 15%,#5B2EFF,transparent 65%),radial-gradient(circle at 95% 100%,#E0409A,transparent 60%),radial-gradient(circle at 5% 100%,#1E8BFF99,transparent 60%),#0D0A24}i{font-style:normal;color:#D7FF5F}</style><div><span>U<i>.</i>M</span></div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/app/${name}.png`, omitBackground: true });
}
await b.close();
