const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

test('server configuration reads database and JWT settings from environment', () => {
  const child = spawnSync(process.execPath, ['-e', `
    const config = require('config');
    process.exit(config.get('moongose') === 'mongodb://127.0.0.1:27017/example' &&
      config.get('slovo') === 'example-test-secret' ? 0 : 1);
  `], { cwd: require('node:path').join(__dirname, '..'), env: { ...process.env,
    MONGODB_URI: 'mongodb://127.0.0.1:27017/example', JWT_SECRET: 'example-test-secret' }, encoding: 'utf8' });
  assert.equal(child.status, 0, 'Server configuration did not use environment variables');
});
