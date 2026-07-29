'use strict';

const assert = require('assert');

const store = {};
global.location = { hostname: 'ead.senai.br', href: 'https://ead.senai.br/course/view.php?id=1' };
global.chrome = {
  storage: {
    local: {
      get(keys, callback) {
        if (keys === null) return callback({ ...store });
        const list = Array.isArray(keys) ? keys : [keys];
        const result = {};
        list.forEach((key) => { if (Object.prototype.hasOwnProperty.call(store, key)) result[key] = store[key]; });
        callback(result);
      },
      set(items, callback) { Object.assign(store, items); callback?.(); },
      remove(keys, callback) {
        (Array.isArray(keys) ? keys : [keys]).forEach((key) => delete store[key]);
        callback?.();
      }
    }
  }
};

require('../content/namespace.js');
MAT.state.course = { id: 1 };
require('../content/storage.js');

(async () => {
  const normalized = MAT.storage.normalizeSettings({
    analysisMode: 'invalid', maxAssignments: -5, maxParticipants: 9000,
    requestConcurrency: 99, noAccessAttentionDays: 20, noAccessHighDays: 5,
    noAccessImmediateDays: 10, recoveryMin: 70, recoveryMax: 20,
    showFloatingButton: false
  });
  assert.strictEqual(normalized.analysisMode, 'complete');
  assert.strictEqual(normalized.maxAssignments, 1);
  assert.strictEqual(normalized.maxParticipants, 5000);
  assert.strictEqual(normalized.requestConcurrency, 6);
  assert.strictEqual(normalized.noAccessHighDays, 20);
  assert.strictEqual(normalized.noAccessImmediateDays, 20);
  assert.strictEqual(normalized.recoveryMax, 70);
  assert.strictEqual(normalized.showFloatingButton, false);

  await MAT.storage.saveStudentCommunication('id:10', { phone: '5562999999999' }, 1);
  await MAT.storage.saveStudentCommunication('id:10', { phone: '5562888888888' }, 2);
  assert.strictEqual((await MAT.storage.loadStudentCommunication('id:10', 1)).phone, '5562999999999');
  assert.strictEqual((await MAT.storage.loadStudentCommunication('id:10', 2)).phone, '5562888888888');
  assert.ok(store.mat_ead_senai_br_1_student_communication_id_10);

  store.mat_ead_senai_br_1_communication_id_11 = { phone: '5562777777777' };
  assert.strictEqual((await MAT.storage.loadStudentCommunication('id:11', 1)).phone, '5562777777777');

  const draft = await MAT.storage.saveMoodleMessageDraft({ host: 'ead.senai.br', studentId: 10, message: 'Teste' }, 1);
  MAT.state.course = { id: null };
  const recovered = await MAT.storage.loadMoodleMessageDraft(10);
  assert.strictEqual(recovered.message, 'Teste');
  assert.strictEqual(recovered.storageKey, draft.storageKey);
  assert.strictEqual(await MAT.storage.loadMoodleMessageDraft(11), null);

  MAT.state.course = { id: 1 };
  await MAT.storage.clearCourseData(1);
  assert.strictEqual(store.mat_ead_senai_br_1_student_communication_id_10, undefined);
  assert.strictEqual(store[draft.storageKey], undefined);
  assert.strictEqual(store.mat_ead_senai_br_sem_curso_moodle_message_draft_index_10, undefined);
  assert.ok(store.mat_ead_senai_br_2_student_communication_id_10);

  global.chrome = {};
  await MAT.storage.saveSettings({ analysisMode: 'quick' });
  assert.strictEqual((await MAT.storage.loadSettings()).analysisMode, 'quick');
  console.log('storage.test.js: OK');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
