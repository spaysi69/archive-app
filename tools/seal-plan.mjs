/*
 * Puts a streetlight plan in the next update, encrypted: the repository is public, the plan is not.
 *   node tools/seal-plan.mjs <plan.json> <source folder> [an earlier plan.json ...]
 * The archives that hold this plan or one of the earlier ones open it by themselves (src/main/lights-sealed.js).
 * Raise "rev" in the plan each time: an archive takes a plan only when its number is higher than its own.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const [plan, dir, ...earlier] = process.argv.slice(2);
if (!plan || !dir) { console.error('node tools/seal-plan.mjs <plan.json> <source folder> [an earlier plan.json ...]'); process.exit(1); }
const read = f => JSON.parse(fs.readFileSync(f, 'utf8')), p = read(plan), round = l => l.map(x => x.map(v => Math.round(v * 1e6) / 1e6));
if (!(Number.isInteger(p.rev) && p.rev > 0)) { console.error('the plan needs a "rev": 1, 2, 3...'); process.exit(1); }
const { seal, open } = createRequire(import.meta.url)(path.resolve(dir, 'src/main/lights-sealed.js'));
const limits = [...new Map([p, ...earlier.map(read)].map(x => [JSON.stringify(round(x.limit)), round(x.limit)])).values()];
const text = seal(p, limits);
for (const l of limits) if (JSON.stringify(open(JSON.parse(text), l)) !== JSON.stringify(p)) throw new Error('the sealed plan does not open');
fs.writeFileSync(path.join(dir, 'src/main/lights-plan.sealed'), text);
console.log(`plan ${p.rev} sealed for ${limits.length} outline(s), ${Math.round(text.length / 1000)} kB`);
