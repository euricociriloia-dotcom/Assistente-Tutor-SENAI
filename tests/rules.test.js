'use strict';

const assert = require('assert');
global.location = { href: 'https://ead.fieg.com.br/course/view.php?id=123', hostname: 'ead.fieg.com.br', pathname: '/course/view.php', origin: 'https://ead.fieg.com.br' };

require('../content/namespace.js');
require('../content/utils.js');
require('../content/rules.js');

const settings = {
  noAccessAttentionDays: 7,
  noAccessHighDays: 10,
  noAccessImmediateDays: 15,
  minimumGrade: 60,
  recoveryMin: 40,
  recoveryMax: 59.99,
  closingWarningDays: 7
};

const course = { activeUcEndDate: '', activeUcName: 'UC Teste' };

const immediate = MAT.rules.classifyStudent({
  key: 'id:1', name: 'Aluno 1', lastAccessDays: 20, missingAssignments: 3,
  pendingGrading: 0, gradeTotal: 30, reasons: []
}, settings, course);
assert.strictEqual(immediate.riskLevel, 'imediato');
assert.ok(immediate.riskReasons.length >= 3);

const recovery = MAT.rules.classifyStudent({
  key: 'id:2', name: 'Aluno 2', lastAccessDays: 2, missingAssignments: 0,
  pendingGrading: 0, gradeTotal: 48, reasons: []
}, settings, course);
assert.strictEqual(recovery.riskLevel, 'alto');
assert.ok(recovery.recommendedAction.toLowerCase().includes('recuperação'));

const regular = MAT.rules.classifyStudent({
  key: 'id:3', name: 'Aluno 3', lastAccessDays: 1, missingAssignments: 0,
  pendingGrading: 0, gradeTotal: 80, reasons: []
}, settings, course);
assert.strictEqual(regular.riskLevel, 'regular');

const activityMetrics = MAT.rules.calculateAssignmentMetrics({
  gradingRows: [
    { submitted: true, graded: true, missing: false },
    { submitted: true, graded: false, missing: false },
    { submitted: false, graded: false, missing: true }
  ]
}, 3);
assert.strictEqual(activityMetrics.expected, 3);
assert.strictEqual(activityMetrics.delivered, 2);
assert.strictEqual(activityMetrics.corrected, 1);
assert.strictEqual(activityMetrics.pending, 1);
assert.strictEqual(activityMetrics.missing, 1);
assert.strictEqual(activityMetrics.deliveryRate, 67);
assert.strictEqual(activityMetrics.correctionRate, 50);

const activityScopedCounts = MAT.rules.calculateAssignmentMetrics({
  participants: 29,
  submitted: 1,
  needsGrading: 1,
  gradingRows: [
    { submitted: true, graded: false, requiresGrading: true, missing: false, unknown: false },
    ...Array.from({ length: 28 }, () => ({ submitted: false, graded: false, requiresGrading: false, missing: true, unknown: false }))
  ],
  gradingVerification: { confirmedPending: true, confirmedZero: false, rowCoverageComplete: true, confidence: 'alta', status: 'pendencia_confirmada' }
}, 35);
assert.strictEqual(activityScopedCounts.expected, 29);
assert.strictEqual(activityScopedCounts.delivered, 1);
assert.strictEqual(activityScopedCounts.corrected, 0);
assert.strictEqual(activityScopedCounts.pending, 1);
assert.strictEqual(activityScopedCounts.missing, 28);

const unverifiedZero = MAT.rules.calculateAssignmentMetrics({
  participants: 3,
  submitted: 2,
  needsGrading: 0,
  gradingRows: [],
  gradingCollectionStatus: 'resumo',
  gradingVerification: { confirmedPending: false, confirmedZero: false, rowCoverageComplete: false, confidence: 'insuficiente', status: 'nao_confirmado' }
}, 3);
assert.strictEqual(unverifiedZero.pending, null);
assert.strictEqual(unverifiedZero.pendingKnown, false);
assert.strictEqual(unverifiedZero.pendingDisplay, 'Verificar');
assert.strictEqual(unverifiedZero.complete, false);
assert.strictEqual(unverifiedZero.status, 'Correção não confirmada');

const unknownMetrics = MAT.rules.calculateAssignmentMetrics({ gradingRows: [] }, 0);
assert.strictEqual(unknownMetrics.expected, null);
assert.strictEqual(unknownMetrics.delivered, null);
assert.strictEqual(unknownMetrics.pending, null);
assert.strictEqual(unknownMetrics.missing, null);
assert.strictEqual(unknownMetrics.deliveryRate, null);
assert.strictEqual(unknownMetrics.correctionRate, null);
assert.strictEqual(unknownMetrics.pendingDisplay, 'Verificar');

const unknownPanorama = MAT.rules.buildActivityPanorama({
  course: { sections: [] },
  participants: [],
  assignments: [{ cmid: 99, name: 'Atividade sem leitura', gradingRows: [] }],
  meta: { mode: 'complete' }
});
assert.strictEqual(unknownPanorama.metrics.expectedDeliveries, null);
assert.strictEqual(unknownPanorama.metrics.delivered, null);
assert.strictEqual(unknownPanorama.metrics.pendingGrading, null);
assert.strictEqual(unknownPanorama.metrics.missingDeliveries, null);

const acceptancePanorama = MAT.rules.buildActivityPanorama({
  course: { sections: [] },
  participants: [],
  assignments: [1, 2, 3].map((cmid) => ({
    cmid,
    name: `Atividade ${cmid}`,
    participants: 20,
    submitted: 14,
    needsGrading: 4,
    gradingRows: [],
    gradingVerification: { confirmedPending: true, confirmedZero: false, rowCoverageComplete: false, confidence: 'media', status: 'pendencia_confirmada' }
  })),
  meta: { mode: 'complete' }
});
assert.strictEqual(acceptancePanorama.metrics.evaluativeActivities, 3);
assert.strictEqual(acceptancePanorama.metrics.expectedDeliveries, 60);
assert.strictEqual(acceptancePanorama.metrics.delivered, 42);
assert.strictEqual(acceptancePanorama.metrics.corrected, 30);
assert.strictEqual(acceptancePanorama.metrics.pendingGrading, 12);
assert.strictEqual(acceptancePanorama.metrics.missingDeliveries, 18);

const confirmedZero = MAT.rules.calculateAssignmentMetrics({
  participants: 2,
  submitted: 2,
  needsGrading: 0,
  gradingRows: [
    { submitted: true, graded: true, missing: false, unknown: false },
    { submitted: true, graded: true, missing: false, unknown: false }
  ],
  gradingVerification: { confirmedPending: false, confirmedZero: true, rowCoverageComplete: true, confidence: 'alta', status: 'zero_confirmado' }
}, 2);
assert.strictEqual(confirmedZero.pendingKnown, true);
assert.strictEqual(confirmedZero.noPendingGrading, true);
assert.strictEqual(confirmedZero.complete, true);

const conflictingSignals = MAT.rules.calculateAssignmentMetrics({
  participants: 2,
  submitted: 1,
  needsGrading: 0,
  gradingRows: [{ submitted: true, graded: false, requiresGrading: true, missing: false, unknown: false }],
  gradingVerification: { confirmedPending: true, confirmedZero: false, hasConflict: true, rowCoverageComplete: false, confidence: 'media', status: 'conflito' }
}, 2);
assert.strictEqual(conflictingSignals.pending, 1);
assert.strictEqual(conflictingSignals.pendingKnown, true);
assert.strictEqual(conflictingSignals.status, 'Pendência confirmada com divergência');

const closingWithPartialGrades = MAT.rules.buildClosing({
  activityPanorama: { metrics: { pendingGrading: 0, allCorrectionsVerified: true, delivered: 2, corrected: 2, expectedDeliveries: 2, missingDeliveries: 0, activitiesUnverified: 0 }, assignments: [{ cmid: 1 }] },
  students: [{ missingAssignments: 0, gradeTotal: null }],
  grades: [{ studentKey: 'id:1', total: null }],
  gradebook: { items: [{ key: 'item:1' }], status: 'parcial', meta: { partial: true } },
  sources: [{ status: 'ok' }],
  meta: { mode: 'complete' }
}, settings);
assert.strictEqual(closingWithPartialGrades.autoItems.find((item) => item.id === 'grades_checked').done, false);
assert.strictEqual(closingWithPartialGrades.autoItems.find((item) => item.id === 'final_grades').done, false);

console.log('rules.test.js: OK');
