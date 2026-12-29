import { spawnSync } from 'node:child_process';

const result = spawnSync(
  process.execPath,
  ['node_modules/typescript/bin/tsc', '--noEmit'],
  { encoding: 'utf8' },
);

const output = `${result.stdout || ''}${result.stderr || ''}`;
const errors = output
  .split(/\r?\n/)
  .filter((line) => /^(src|scripts)\//.test(line));

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

console.log('typecheck OK (src/ scripts/)');
