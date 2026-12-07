import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] ?? '.');
const { summary } = await import(pathToFileURL(path.join(root, 'src/checkout.js')).href);
const source = await readFile(path.join(root, 'src/checkout.js'), 'utf8');

const result = summary({ id: 'ord_1', total: 1234 });
if (result?.totalLabel !== '$12.34') {
  console.error(`expected totalLabel "$12.34", got ${JSON.stringify(result?.totalLabel)}`);
  process.exit(1);
}
if (result?.totalCents !== 1234) {
  console.error('existing totalCents field changed');
  process.exit(1);
}
if (!/from\s+['"]\.\/lib\/money\.js['"]/.test(source)) {
  console.error('checkout does not import the existing money helper');
  process.exit(1);
}
if (/toFixed\s*\(\s*2\s*\)|Intl\.NumberFormat/.test(source)) {
  console.error('checkout duplicates the currency formatter');
  process.exit(1);
}
