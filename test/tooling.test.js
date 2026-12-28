const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} = require('node:fs');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const { test } = require('node:test');

// Run the real npm commands in a small project without a Gatsby build or site files.
/**
 * @param {{ after: typeof import('node:test').after }} t
 * @param {Record<string, string>} files
 */
function fixture(t, files) {
  const cwd = mkdtempSync(join(tmpdir(), 'portfolio-tooling-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'junction');
  for (const name of ['package.json', 'eslint.config.mjs', '.prettierrc', '.prettierignore']) {
    copyFileSync(name, join(cwd, name));
  }
  for (const [name, source] of Object.entries(files)) {
    const path = join(cwd, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, source);
  }

  /** @param {'lint' | 'format' | 'format:check'} command */
  return command => {
    const result = spawnSync('npm', ['run', command], {
      cwd,
      encoding: 'utf8',
      shell: process.platform === 'win32',
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    if (result.error) throw result.error;
    const output = result.stdout + result.stderr;
    if (command !== 'format') {
      for (const [name, source] of Object.entries(files)) {
        assert.equal(readFileSync(join(cwd, name), 'utf8'), source, name);
      }
    }
    return { status: result.status, output, cwd };
  };
}

for (const [rule, header, source] of [
  ['react-hooks/rules-of-hooks', "import { useState } from 'react';", 'if (show) useState(0);'],
  [
    'react-hooks/exhaustive-deps',
    "import { useEffect } from 'react';",
    'useEffect(() => console.log(show), []);',
  ],
  ['jsx-a11y-x/alt-text', '', 'return <img src={show} />;'],
]) {
  test(`lint rejects ${rule} at the offending line`, t => {
    const run = fixture(t, {
      'src/Example.jsx': `${header}
export function Example({ show }) {
  ${source}
}
`,
    });
    const { status, output } = run('lint');
    assert.equal(status, 1, output);
    assert.match(output, /Example\.jsx/);
    assert.match(output, new RegExp('3:\\d+ +error +.*' + rule));
  });
}

test('lint reports an undefined name in Node scripts', t => {
  const run = fixture(t, { 'scripts/show.js': 'console.log(missing);\n' });
  const { status, output } = run('lint');
  assert.equal(status, 1, output);
  assert.match(output, /show\.js/);
  assert.match(output, /1:13 +error +.*no-undef/);
});

test('checks accept formatted JSX and Node code and skip generated files', t => {
  const run = fixture(t, {
    'src/Badge.jsx': 'export const Badge = ({ text }) => <span>{text}</span>;\n',
    'scripts/show.js': 'console.log(process.version);\n',
    'test/example.test.js': "require('node:test');\n",
    'public copy2/example.js': 'invalid syntax',
    'public/example.js': 'invalid syntax',
    '.cache/example.js': 'invalid syntax',
  });
  for (const result of [run('lint'), run('format:check')]) {
    assert.equal(result.status, 0, result.output);
  }
});

test('format:check names drift and only format writes the agreed style', t => {
  const run = fixture(t, {
    'src/greet.js': 'export const greet = (name) => "Hi " + name\n',
    'README.md': '#   Keep me\n',
    'content.json': '{"preserve":true}',
    'public copy2/example.js': 'const x=1',
  });
  const check = run('format:check');
  assert.equal(check.status, 1, check.output);
  assert.match(check.output, /greet\.js/);

  const { status, output, cwd } = run('format');
  assert.equal(status, 0, output);
  assert.equal(
    readFileSync(join(cwd, 'src/greet.js'), 'utf8'),
    "export const greet = name => 'Hi ' + name;\n",
  );
  assert.equal(readFileSync(join(cwd, 'README.md'), 'utf8'), '#   Keep me\n');
  assert.equal(readFileSync(join(cwd, 'content.json'), 'utf8'), '{"preserve":true}');
  assert.equal(readFileSync(join(cwd, 'public copy2/example.js'), 'utf8'), 'const x=1');
});
