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
  assert.strictEqual(MAT.main.isSnapshotFresh({ schemaVersion: MAT.main.SNAPSHOT_SCHEMA_VERSION, meta: { collectedAt: new Date().toISOString() } }), true);
  assert.strictEqual(MAT.main.isSnapshotFresh({ schemaVersion: 4, meta: { collectedAt: new Date().toISOString() } }), false);
  assert.strictEqual(MAT.main.isSnapshotFresh({ schemaVersion: MAT.main.SNAPSHOT_SCHEMA_VERSION, meta: { collectedAt: new Date(Date.now() - MAT.main.COURSE_CACHE_MAX_AGE_MS).toISOString() } }), false);
  const cached = { participants: [{ name: 'ACAna Cecilia da Silva' }], assignments: [{ gradingRows: [{ studentName: 'AGAlinne Gomes' }] }] };
  MAT.main.normalizeCachedStudentNames(cached);
  assert.strictEqual(cached.participants[0].name, 'Ana Cecilia da Silva');
  assert.strictEqual(cached.assignments[0].gradingRows[0].studentName, 'Alinne Gomes');
  console.log('main.test.js: OK');
}, 0);
