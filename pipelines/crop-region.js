const { chromium } = require('playwright'); const fs = require('fs');
const CROPS = { shop: [12, 706, 900, [316, 694, 418, 890]] };
(async () => {
  const day = JSON.parse(fs.readFileSync(__dirname + '/day.json', 'utf8'));
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } }); const p = await b.newPage();
  await p.goto('file:///home/user/vyrezka/index.html#desk'); await p.waitForTimeout(800);
  const out = await p.evaluate(async ({ day, CROPS }) => { const LOC = V.Src.byId.loc, res = {}, docs = {};
    for (const [n, [i, tw, th, r]] of Object.entries(CROPS)) { if (!r) continue;
      const doc = docs[i] || (docs[i] = await LOC.open(LOC.fromResult(day[i]))); const pg = doc.pages[0];
      const fx = pg.width / tw, fy = pg.height / th;
      const { canvas } = await V.Src.cropRegion(pg, { x: r[0] * fx, y: r[1] * fy, w: (r[2] - r[0]) * fx, h: (r[3] - r[1]) * fy }, 1400);
      res[n] = canvas.toDataURL('image/png').split(',')[1]; }
    return res; }, { day, CROPS });
  for (const [n, d] of Object.entries(out)) fs.writeFileSync(`${__dirname}/c_${n}.png`, Buffer.from(d, 'base64'));
  await b.close();
})();
