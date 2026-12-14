import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('the SCSS token and Gutenberg preset agree on Light Blue', () => {
  const scss = read('frontend/src/styles/_variables.scss');
  const plugin = read('backend/plugins/alohaalpha-core/alohaalpha-core.php');
  const token = scss.match(/^\$light-blue:\s*(#[\da-f]{6});/im)?.[1];
  const preset = plugin.match(/'slug'\s*=>\s*'light-blue',\s*'color'\s*=>\s*'(#[\da-f]{6})'/i)?.[1];

  assert.equal(token?.toLowerCase(), '#98dbe9');
  assert.equal(preset?.toLowerCase(), token.toLowerCase());
});

function* sourceFiles(directory) {
  for (const entry of readdirSync(new URL(directory, root), { withFileTypes: true })) {
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory() && !['dist', 'generated', 'node_modules', 'vibe'].includes(entry.name)) {
      yield* sourceFiles(`${path}/`);
    } else if (entry.isFile() && !/\.test\./.test(entry.name) && /\.(?:[cm]?js|jsx|[cm]?ts|tsx|json|scss|css|php|html|svg)$/.test(entry.name)) {
      yield path;
    }
  }
}

test('the retired Light Blue stays out of runtime source', () => {
  const retiredColour = /(?:#|%23|0x)93b7be|rgba?\(\s*147(?:\s*,\s*|\s+)183(?:\s*,\s*|\s+)190\b/i;
  const directories = ['frontend/src/', 'backend/themes/', 'backend/plugins/', 'demo/'];
  for (const directory of directories) {
    for (const file of sourceFiles(directory)) {
      assert.doesNotMatch(read(file), retiredColour, file);
    }
  }
});
