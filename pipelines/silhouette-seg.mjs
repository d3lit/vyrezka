import { removeBackground } from '@imgly/background-removal-node';
import fs from 'fs';
for (const f of process.argv.slice(2)) {
  const t0 = Date.now();
  const blob = await removeBackground('file://' + process.cwd() + '/' + f, { model: process.env.M || 'medium', output: { format: 'image/png' } });
  fs.writeFileSync(f.replace('.png', '_cut' + (process.env.M || '') + '.png'), Buffer.from(await blob.arrayBuffer()));
  console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
