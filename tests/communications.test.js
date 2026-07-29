'use strict';

const assert = require('assert');

global.location = { href: 'https://ead.senai.br/course/view.php?id=1', hostname: 'ead.senai.br', pathname: '/course/view.php', origin: 'https://ead.senai.br' };
global.document = { body: { dataset: {} }, documentElement: { dataset: {} }, querySelector: () => null };
require('../content/namespace.js');
require('../content/utils.js');
require('../content/communications.js');

assert.strictEqual(MAT.communications.normalizeBrazilPhone('(62) 99999-1111'), '5562999991111');
assert.strictEqual(MAT.communications.normalizeBrazilPhone('123'), '');
const message = MAT.communications.buildStudentPendingMessage({
  name: 'Ana Souza',
  assignments: [{ missing: true, name: 'Atividade 1' }],
  lastAccessDays: 8,
  gradeTotal: 50
}, {
  course: { name: 'Curso teste' },
  snapshot: { course: { name: 'Curso teste', activeUcName: 'UC teste' } },
  settings: { noAccessAttentionDays: 7, minimumGrade: 60 }
});
assert.ok(message.includes('Atividade 1'), message);
assert.ok(message.includes('Curso teste'), message);
console.log('communications.test.js: OK');
