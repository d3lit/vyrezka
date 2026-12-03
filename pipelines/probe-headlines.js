const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const day = JSON.parse(fs.readFileSync(__dirname + '/day.json', 'utf8'));
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } }); const p = await b.newPage();
  await p.goto('file:///home/user/vyrezka/index.html#desk'); await p.waitForTimeout(800);
  const out = await p.evaluate(async (picks) => { const LOC = V.Src.byId.loc, res = {};
    for (const [i, r] of picks) { const doc = await LOC.open(LOC.fromResult(r)); const pg = doc.pages[0];
      const hs = await V.Src.headlines(pg, { limit: 80, minRatio: 1.5 });
      res[i] = { w: pg.width, h: pg.height, hs: hs.map((h) => [Math.round(h.size), Math.round(h.x / pg.width * 1000), Math.round(h.y / pg.height * 1000), h.text.slice(0, 70)]) }; }
    return res; }, [0, 1, 2, 4, 5, 6, 11, 12].map((i) => [i, day[i]]));
  fs.writeFileSync(__dirname + '/heads.json', JSON.stringify(out));
  for (const [i, o] of Object.entries(out)) console.log('== p' + i, o.w + 'x' + o.h + '\n  ' + o.hs.slice(0, 22).map((h) => h.join(' ')).join('\n  '));
  await b.close();
})();
