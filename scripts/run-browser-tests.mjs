import { spawnSync } from 'node:child_process';

const python = process.env.PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
const tests = [
  'tests/browser_smoke.py',
  'tests/responsive_context_browser.py',
  'tests/gradebook_browser.py',
  'tests/gradebook_pagination_browser.py',
  'tests/assignment_pagination_browser.py',
  'tests/quick_import_browser.py',
  'tests/edit_mode_browser.py',
  'tests/communication_browser.py',
  'tests/fixtures_browser.py'
];

for (const test of tests) {
  const result = spawnSync(python, [test], { stdio: 'inherit' });
  if (result.error) {
    console.error(`Nao foi possivel executar ${test}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status || 1);
}
