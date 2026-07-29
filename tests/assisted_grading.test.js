'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
global.location = { href: 'https://ead.senai.br/course/view.php?id=123', hostname: 'ead.senai.br', pathname: '/course/view.php', origin: 'https://ead.senai.br' };

require('../content/namespace.js');
require('../content/utils.js');
require('../content/assisted-grading.js');

const assignment = {
  cmid: 101,
  name: 'Atividade avaliativa',
  sectionName: 'UC 01',
  dueText: '30/07/2026',
  metrics: { expected: 2, coverageComplete: true },
  gradingRows: [
    { studentId: 7, studentKey: 'id:7', studentName: 'Ana Silva', submitted: true, graded: false, requiresGrading: true, statusText: 'Enviado para avaliacao', files: [{ name: 'resposta.pdf', url: 'https://ead.senai.br/pluginfile.php/1/resposta.pdf' }] },
    { studentId: 8, studentKey: 'id:8', studentName: 'Bruno Souza', submitted: true, graded: true, requiresGrading: false, statusText: 'Avaliado', files: [{ name: 'entrega.docx' }] }
  ]
};

const availability = MAT.assistedGrading.getAvailability(assignment);
assert.strictEqual(availability.available, true, availability);
assert.strictEqual(availability.pendingRows.length, 1, availability);

const packageData = MAT.assistedGrading.createPackage({ course: { id: 123, name: 'Curso teste' }, assignment });
assert.strictEqual(packageData.error, undefined, packageData);
assert.strictEqual(packageData.records.length, 1, packageData);
assert.strictEqual(packageData.records[0].studentId, 7, packageData);
assert.deepStrictEqual(packageData.records[0].fileNames, ['resposta.pdf'], packageData);

const csv = MAT.assistedGrading.toCsv(packageData);
assert.ok(csv.includes('student_id'), csv);
assert.ok(csv.includes('Ana Silva'), csv);
assert.ok(!csv.includes('pluginfile.php'), csv);

const prompt = MAT.assistedGrading.toPrompt(packageData);
const expectedPrompt = fs.readFileSync(path.join(__dirname, 'fixtures', 'correction_prompt.txt'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
assert.strictEqual(MAT.assistedGrading.generalPrompt(), expectedPrompt);
assert.ok(prompt.includes('nome;nota;feedback'), prompt);
assert.ok(prompt.includes('nota de 0 a X'), prompt);
assert.ok(prompt.includes('gere uma planilha para import'), prompt);
assert.ok(prompt.includes('resposta.pdf'), prompt);
assert.ok(prompt.includes('nao contem o conteudo das entregas'), prompt);

const partial = MAT.assistedGrading.getAvailability({ ...assignment, metrics: { expected: 2, coverageComplete: false } });
assert.strictEqual(partial.available, false, partial);
assert.ok(partial.reason.includes('parcial'), partial);

const noPending = MAT.assistedGrading.getAvailability({ ...assignment, gradingRows: [assignment.gradingRows[1]] });
assert.strictEqual(noPending.available, false, noPending);

const noIdentifier = MAT.assistedGrading.getAvailability({ ...assignment, gradingRows: [{ submitted: true, graded: false, requiresGrading: true, studentName: 'Sem identificador' }] });
assert.strictEqual(noIdentifier.available, false, noIdentifier);

console.log('assisted_grading.test.js: OK');
