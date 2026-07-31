# 03. Contratos de dados

Todos os campos desconhecidos devem usar `null`, string vazia ou estado explícito. Nunca usar zero como sentinela de informação ausente.

## 1. Course

```js
{
  id: number | null,
  name: string,
  url: string,
  environment: 'Moodle Goiás' | 'Moodle CTM GO' | 'Moodle',
  host: string,
  activeUcName: string,
  activeUcSectionId: string,
  activeUcEndDate: string
}
```

## 2. Section

```js
{
  id: string,
  index: number,
  title: string,
  text: string,
  url: string,
  currentMarker: boolean,
  hidden: boolean,
  startDate: string | null,
  endDate: string | null,
  activities: ActivitySeed[]
}
```

## 3. Assignment

```js
{
  cmid: number,
  name: string,
  url: string,
  gradingUrl: string,
  sectionId: string,
  sectionName: string,
  dueDate: string | null,
  participants: number | null,
  submitted: number | null,
  needsGrading: number | null,
  gradingRows: GradingRow[],
  gradingCollectionStatus: string,
  gradingVerification: Verification,
  metrics: AssignmentMetrics,
  sources: SourceEvidence[],
  warnings: string[]
}
```

## 4. GradingRow

```js
{
  studentId: number | null,
  studentKey: string,
  name: string,
  email: string,
  submitted: boolean | null,
  graded: boolean | null,
  missing: boolean | null,
  unknown: boolean,
  filePresent: boolean | null,
  grade: number | null,
  gradeDisplay: string,
  feedbackText: string,
  feedbackPresent: boolean,
  statusText: string,
  profileUrl: string
}
```

## 5. Verification

```js
{
  status: 'pendencia_confirmada' | 'zero_confirmado' | 'nao_confirmado' | 'conflito',
  confidence: 'alta' | 'media' | 'baixa' | 'insuficiente',
  confirmedPending: boolean,
  confirmedZero: boolean,
  rowCoverageComplete: boolean,
  expectedRows: number | null,
  parsedRows: number,
  unknownRows: number,
  paginationComplete: boolean,
  reasons: string[]
}
```

## 6. AssignmentMetrics

```js
{
  expected: number | null,
  delivered: number | null,
  corrected: number | null,
  pending: number | null,
  missing: number | null,
  pendingKnown: boolean,
  pendingDisplay: string,
  deliveryRate: number | null,
  correctionRate: number | null,
  noPendingGrading: boolean,
  complete: boolean,
  status: string,
  statusLevel: 'regular' | 'atencao' | 'alto' | 'imediato'
}
```

## 6.1 ActivityPanoramaMetrics

```js
{
  expectedDeliveries: number | null,
  delivered: number | null,
  corrected: number | null,
  pendingGrading: number | null,
  pendingGradingMinimum: number,
  missingDeliveries: number | null,
  deliveryRate: number | null,
  correctionRate: number | null
}
```

`pendingGradingMinimum` soma as evidencias positivas confirmadas de pendencia. Deve ser exibido como minimo quando uma ou mais atividades ainda exigirem verificacao.

## 7. Student

```js
{
  key: string,
  id: number | null,
  name: string,
  email: string,
  profileUrl: string,
  roles: string,
  lastAccessText: string,
  lastAccessDays: number | null,
  deliveredAssignments: number,
  missingAssignments: number,
  pendingGrading: number,
  gradeTotal: number | null,
  gradeTotalDisplay: string,
  riskLevel: 'regular' | 'atencao' | 'alto' | 'imediato',
  riskReasons: string[],
  recommendedAction: string
}
```

## 8. Gradebook

```js
{
  course: Course,
  collectedAt: string,
  sourceUrls: string[],
  status: 'completo' | 'parcial' | 'nao_reconhecido',
  confidence: 'alta' | 'media' | 'baixa' | 'insuficiente',
  warnings: string[],
  items: GradeItem[],
  students: GradebookStudent[],
  summary: {
    studentCount: number,
    itemCount: number,
    gradedCellCount: number,
    emptyCellCount: number,
    totalItemId: string | null
  }
}
```

## 9. GradeItem

```js
{
  id: string,
  name: string,
  path: string,
  type: 'activity' | 'category' | 'course_total' | 'unknown',
  maxGrade: number | null,
  columnIndex: number
}
```

## 10. ActionLog

```js
{
  id: string,
  createdAt: string,
  title: string,
  type: string,
  status: string,
  note: string,
  studentKey: string,
  studentName: string,
  channel: string
}
```

## 11. SourceEvidence

```js
{
  type: string,
  url: string,
  label: string,
  value: string | number | null,
  confidence: 'alta' | 'media' | 'baixa' | 'insuficiente',
  observedAt: string
}
```

## 12. Chaves de storage

Padrão obrigatório:

```text
mat_<host_normalizado>_<courseId|sem_curso>_<suffix>
```

Sufixos atuais ou previstos:

- `course_config`
- `snapshot`
- `gradebook`
- `actions`
- `checklist`
- `student_communication_<studentKey>`
- `moodle_message_draft`

O snapshot de curso é o cache local da última atualização. Sua validade operacional é de 15 minutos, calculada por `snapshot.meta.collectedAt`; ele continua isolado pela chave `host + courseId`. Snapshot com `schemaVersion` inferior à versão atual da extensão é tratado como vencido e atualizado novamente.

Rascunhos Moodle usam a chave do curso e um indice sem dados pessoais por host e aluno para permitir o preenchimento na aba de mensagens. O indice deve apontar somente para a chave de storage do rascunho.

Configuração global:

- `mat_global_settings`

## 13. CorrectionAssistancePackage

Pacote efêmero, gerado localmente e não persistido. Ele existe apenas após ação explícita do tutor e não é transmitido pela extensão.

```js
{
  schemaVersion: 1,
  purpose: 'correcao_assistida_ia',
  course: { id: number | null, name: string },
  activity: { cmid: number | null, name: string, sectionName: string, dueText: string, expectedRows: number | null, pendingRows: number },
  records: [{
    studentId: number | null,
    studentKey: string,
    studentName: string,
    submissionStatus: string,
    fileNames: string[],
    tutorGuidance: string
  }]
}
```

O pacote não inclui e-mail, URL de perfil, URL de arquivo, conteúdo de entrega ou nota já registrada. A geração exige cobertura completa da leitura individual e identifica cada aluno por `studentId` ou `studentKey`.
