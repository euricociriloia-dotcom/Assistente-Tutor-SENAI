'use strict';

const assert = require('assert');

global.location = {
  href: 'https://ead.senai.br/',
  hostname: 'ead.senai.br',
  pathname: '/',
  origin: 'https://ead.senai.br'
};

const classList = { add() {}, remove() {}, toggle() {} };
const launcher = { style: {} };
global.document = {
  body: { classList, dataset: {} },
  documentElement: { classList, dataset: {} },
  getElementById(id) { return id === 'mat-launcher' ? launcher : null; },
  querySelector() { return null; }
};
global.chrome = { runtime: { onMessage: { addListener() {} } } };
global.setInterval = () => 0;

require('../content/namespace.js');
require('../content/utils.js');

let launcherCreated = false;
let panelCreated = false;
MAT.adapters = {
  createAdapter: () => ({
    environment: 'Moodle CTM GO',
    detectCourse: () => ({ id: null, name: 'Contexto nao identificado', url: location.href, environment: 'Moodle CTM GO', host: location.hostname })
  })
};
MAT.storage = {
  loadSettings: async () => ({ showFloatingButton: true, autoOpenPanel: false }),
  loadMoodleMessageDraft: async () => null
};
MAT.ui = {
  makeLauncher() { launcherCreated = true; },
  makePanel() { panelCreated = true; },
  renderAll() {},
  toast() {}
};

require('../content/main.js');

setTimeout(() => {
  assert.strictEqual(launcherCreated, true);
  assert.strictEqual(panelCreated, true);
  assert.strictEqual(MAT.state.course.id, null);
  assert.strictEqual(launcher.style.display, 'flex');
  console.log('main.test.js: OK');
}, 0);
