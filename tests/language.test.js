'use strict';

const assert = require('assert');

global.location = { href: 'https://ead.senai.br/mod/assign/view.php?id=101&action=grading', pathname: '/mod/assign/view.php', replace() {} };
global.document = { documentElement: { lang: 'en' }, body: { classList: [] } };
global.sessionStorage = { getItem: () => null, setItem() {} };
require('../content/namespace.js');
require('../content/language.js');

const target = MAT.language.getPortugueseUrl();
assert.ok(target.includes('id=101'), target);
assert.ok(target.includes('action=grading'), target);
assert.ok(target.includes('lang=pt_br'), target);
assert.strictEqual(MAT.language.pageUsesEnglish(), true);
assert.strictEqual(MAT.language.hasPortugueseRequest(target), true);
assert.strictEqual(MAT.language.pageUsesEnglish({ documentElement: { lang: 'pt-BR' }, body: { classList: [] } }), false);
console.log('language.test.js: OK');
