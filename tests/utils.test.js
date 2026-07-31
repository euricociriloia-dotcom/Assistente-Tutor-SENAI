'use strict';

const assert = require('assert');
global.document = { body: { classList: [], dataset: {} }, documentElement: { dataset: {} }, querySelector: () => null };
global.location = { href: 'https://ead.senai.br/course/view.php?id=456', hostname: 'ead.senai.br', pathname: '/course/view.php', origin: 'https://ead.senai.br' };
require('../content/namespace.js');
require('../content/utils.js');

assert.strictEqual(MAT.utils.parseRelativeDays('Há 12 dias'), 12);
assert.strictEqual(MAT.utils.isCourseRoute(), true);

global.location = { href: 'https://ead.senai.br/course/view.php/456', hostname: 'ead.senai.br', pathname: '/course/view.php/456', origin: 'https://ead.senai.br' };
assert.strictEqual(MAT.utils.isCourseRoute(), true);

global.location = { href: 'https://ead.senai.br/course/edit.php?id=456', hostname: 'ead.senai.br', pathname: '/course/edit.php', origin: 'https://ead.senai.br' };
assert.strictEqual(MAT.utils.isCourseRoute(), false);
assert.strictEqual(MAT.utils.isMoodleEditing({ body: { classList: ['editing'], dataset: {} }, querySelector: () => null }), true);
assert.strictEqual(MAT.utils.isMoodleEditing({ body: { classList: [], dataset: {} }, querySelector: () => null }), false);
assert.strictEqual(MAT.utils.isMoodleAuthoringPage({ body: { classList: [], dataset: {} }, querySelector: () => null }), true);
assert.strictEqual(MAT.utils.parseRelativeDays('2 semanas 3 dias'), 17);
assert.strictEqual(MAT.utils.parseRelativeDays('Nunca'), 9999);
assert.strictEqual(MAT.utils.parseNumber('48,5 pontos'), 48.5);
assert.strictEqual(MAT.utils.parseNumber(''), null);
assert.strictEqual(MAT.utils.parseNumber('-'), null);
assert.strictEqual(MAT.utils.parseGrade(''), null);
assert.strictEqual(MAT.utils.parseGrade('-1'), null);
assert.strictEqual(MAT.utils.parseGrade('Sem nota'), null);
assert.strictEqual(MAT.utils.parseGrade('0'), 0);
assert.strictEqual(MAT.utils.cleanStudentName('ACAna Cecilia da Silva'), 'Ana Cecilia da Silva');
assert.strictEqual(MAT.utils.cleanStudentName('Acacio Carvalho'), 'Acacio Carvalho');
assert.strictEqual(MAT.utils.isAllowedMoodleUrl('https://ead.senai.br/course/view.php?id=456'), true);
assert.strictEqual(MAT.utils.isAllowedMoodleUrl('https://example.com/course/view.php?id=456'), false);
assert.strictEqual(MAT.utils.isAllowedNavigationUrl('https://wa.me/5562000000000'), true);
assert.strictEqual(MAT.utils.isAllowedNavigationUrl('javascript:alert(1)'), false);

global.location = { href: 'https://ead.senai.br/mod/assign/view.php?id=77', hostname: 'ead.senai.br', pathname: '/mod/assign/view.php', origin: 'https://ead.senai.br' };
assert.strictEqual(MAT.utils.parseCourseId({ body: { classList: ['course-123'], dataset: {} }, documentElement: { dataset: {} }, querySelector: () => null }), 123);

global.location = { href: 'https://ead.senai.br/user/index.php?id=44', hostname: 'ead.senai.br', pathname: '/user/index.php', origin: 'https://ead.senai.br' };
assert.strictEqual(MAT.utils.parseCourseId({
  body: { classList: [], dataset: {} }, documentElement: { dataset: {} },
  querySelector: (selector) => selector.includes('/course/view.php') ? { href: 'https://ead.senai.br/course/view.php?id=321' } : null
}), 321);
assert.strictEqual(MAT.utils.daysUntil(new Date(Date.now() + 2 * 86400000)), 2);
const range = MAT.utils.parseDateRange('Período de execução: 20/07/2026 a 10/08/2026');
assert.ok(range.complete);
assert.strictEqual(range.start.slice(0, 10), '2026-07-20');
assert.strictEqual(range.end.slice(0, 10), '2026-08-10');
const onlyEnd = MAT.utils.parseDateRange('Término: 31/08/2026');
assert.strictEqual(onlyEnd.start, null);
assert.strictEqual(onlyEnd.end.slice(0, 10), '2026-08-31');
console.log('utils.test.js: OK');
