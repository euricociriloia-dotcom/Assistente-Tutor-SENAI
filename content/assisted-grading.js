'use strict';

(() => {
  const MAT = globalThis.MAT;
  const U = MAT.utils;

  const pendingForCorrection = (row = {}) => Boolean(row.requiresGrading || row.submitted && !row.graded);

  const getAvailability = (assignment = {}) => {
    const rows = Array.isArray(assignment.gradingRows) ? assignment.gradingRows : [];
    const pendingRows = rows.filter(pendingForCorrection);
    if (!rows.length) {
      return { available: false, reason: 'A lista exige a leitura individual da tela de avaliacao da atividade.' };
    }
    if (!assignment.metrics?.coverageComplete) {
      return { available: false, reason: 'A leitura da avaliacao esta parcial. Atualize a analise completa antes de preparar a lista.' };
    }
    if (!pendingRows.length) {
      return { available: false, reason: 'Nao ha entregas pendentes reconhecidas para preparar.' };
    }
    if (pendingRows.some((row) => !row.studentId && !row.studentKey)) {
      return { available: false, reason: 'Um ou mais alunos pendentes nao possuem identificador confiavel.' };
    }
    return { available: true, pendingRows };
  };

  const createPackage = ({ course = {}, assignment = {} } = {}) => {
    const availability = getAvailability(assignment);
    if (!availability.available) return { error: availability.reason };
    return {
      schemaVersion: 1,
      purpose: 'correcao_assistida_ia',
      createdAt: new Date().toISOString(),
      course: { id: course.id ?? null, name: course.name || '' },
      activity: {
        cmid: assignment.cmid ?? null,
        name: assignment.name || '',
        sectionName: assignment.sectionName || '',
        dueText: assignment.dueText || '',
        expectedRows: assignment.metrics?.expected ?? null,
        pendingRows: availability.pendingRows.length
      },
      records: availability.pendingRows.map((row) => ({
        studentId: row.studentId ?? null,
        studentKey: row.studentKey || '',
        studentName: row.studentName || row.name || '',
        submissionStatus: row.statusText || 'Entrega pendente de avaliacao',
        fileNames: (row.files || []).map((file) => file?.name || '').filter(Boolean),
        tutorGuidance: ''
      }))
    };
  };

  const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

  const toCsv = (packageData) => {
    const headers = ['student_id', 'student_key', 'aluno', 'situacao_entrega', 'arquivos', 'orientacao_tutor', 'nota_sugerida', 'feedback_sugerido'];
    const rows = (packageData.records || []).map((record) => [
      record.studentId ?? '',
      record.studentKey,
      record.studentName,
      record.submissionStatus,
      record.fileNames.join(' | '),
      record.tutorGuidance,
      '',
      ''
    ]);
    return '\ufeff' + [headers, ...rows].map((row) => row.map(csvEscape).join(';')).join('\n');
  };

  const generalPrompt = () => [
    'nota de 0 a X',
    '',
    'Corrija as atividades dos alunos e gere uma planilha para importação no Moodle.',
    '',
    'Retorne somente arquivo CSV separado por ponto e vírgula, sem Markdown e sem texto adicional.',
    'Use exatamente estes cabeçalhos:',
    'nome;nota;feedback',
    '',
    'Dados de entrada:',
    '- Lista de alunos e entregas exportadas do Moodle.',
    '- Enunciado da atividade, quando disponível.',
    '- Critérios de avaliação, rubrica ou orientações da atividade, quando disponíveis.',
    '- Nota máxima ou escala de avaliação, quando disponível.',
    '',
    'Regras gerais:',
    '- Preserve o nome do aluno exatamente como aparece no Moodle.',
    '- Não invente alunos ausentes na lista de envios.',
    '- Não invente entrega, conteúdo, prazo, critério, rubrica, pontuação ou informação que não esteja disponível.',
    '- Exija que a entrega esteja em arquivo anexado. Entregas feitas apenas em texto, comentário ou mensagem sem arquivo devem ser tratadas como sem entrega válida.',
    '- Avalie somente com base nas evidências presentes na entrega do aluno e nas orientações fornecidas.',
    '- Quando houver critérios de avaliação, use-os como referência principal.',
    '- Quando não houver critérios explícitos, avalie de forma geral considerando aderência ao enunciado, completude da resposta, clareza, organização, coerência, aplicação dos conhecimentos solicitados e qualidade da entrega.',
    '- Use nota numérica, com vírgula ou ponto decimal se necessário.',
    '- Se não houver entrega ou se o arquivo estiver vazio/inacessível, atribua a nota conforme a evidência disponível e registre isso no feedback.',
    '- Caso a decisão exija validação humana, ainda assim gere uma sugestão preliminar de nota e feedback, sem afirmar decisão oficial do tutor.',
    '',
    'Regras para o feedback:',
    '- Escreva um feedback curto, claro, individualizado e acolhedor, no padrão do Guia do Tutor.',
    '- O feedback deve indicar o desempenho do estudante na atividade.',
    '- Sempre que possível, mencione um ponto positivo observado.',
    '- Quando houver falhas, explique objetivamente o que precisa ser melhorado.',
    '- Quando a atividade estiver satisfatória, parabenize o estudante e destaque o atendimento ao que foi solicitado.',
    '- Quando a atividade estiver parcialmente satisfatória, reconheça o que foi atendido e oriente o que faltou completar, aprofundar ou corrigir.',
    '- Quando a atividade estiver insatisfatória, reconheça o esforço ou envio, indique a principal lacuna e oriente a revisão com base no enunciado ou nos critérios.',
    '- Use linguagem respeitosa, motivadora e formativa.',
    '- Não use tom punitivo, irônico, genérico demais ou acusatório.',
    '- Não use ponto e vírgula dentro do feedback, para não quebrar o CSV.',
    '- Não use quebras de linha dentro do feedback.',
    '- Não assine como tutor no feedback.',
    '',
    'Modelos de referência para variar o feedback, sem copiar sempre igual:',
    '',
    'Satisfatório:',
    'Olá, [nome]. Parabéns pelo envio da atividade. Sua entrega atendeu ao que foi solicitado, apresentou boa organização e demonstrou compreensão dos conhecimentos trabalhados. Continue evoluindo e mantendo esse cuidado nas próximas atividades.',
    '',
    'Parcialmente satisfatório:',
    'Olá, [nome]. Obrigado pelo envio da atividade. Você atendeu parte da proposta e apresentou pontos importantes, mas precisa complementar ou ajustar alguns aspectos para atender melhor aos critérios. Revise o enunciado e observe com atenção o que foi solicitado.',
    '',
    'Insatisfatório:',
    'Olá, [nome]. Obrigado pelo envio da atividade. Sua entrega apresenta limitações em relação ao que foi solicitado e precisa ser revista com mais atenção. Retome o enunciado, verifique os critérios da atividade e complemente sua resposta para demonstrar melhor os conhecimentos esperados.',
    '',
    'Sem entrega ou arquivo inacessível:',
    'Olá, [nome]. Não foi possível identificar uma entrega válida para avaliação. Verifique o arquivo enviado e as orientações da atividade no AVA. Caso tenha dúvidas, procure apoio para regularizar sua participação e continuar avançando nos estudos.'
  ].join('\n');

  const toPrompt = (packageData) => {
    const activity = packageData.activity || {};
    const rows = (packageData.records || []).map((record) => [
      record.studentName,
      record.submissionStatus,
      record.fileNames.join(' | ') || 'Nenhum arquivo identificado',
      record.tutorGuidance || ''
    ].map(csvEscape).join(';'));
    return [
      generalPrompt(),
      'Esta lista nao contem o conteudo das entregas. Anexe ou cole as evidencias manualmente antes de solicitar a correcao.',
      '',
      `Atividade: ${activity.name || 'Nao identificada'}`,
      `Unidade: ${activity.sectionName || 'Nao identificada'}`,
      `Prazo: ${activity.dueText || 'Nao identificado'}`,
      '',
      'Lista de correcao:',
      'nome;situacao_entrega;arquivos;orientacao_tutor',
      ...rows
    ].join('\n');
  };

  const packageFileName = (packageData) => {
    const activity = U.normalizeText(packageData.activity?.name || 'atividade').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g).slice(0, 70) || 'atividade';
    return `lista_correcao_ia_${activity}_${new Date().toISOString().slice(0, 10)}.csv`;
  };

  MAT.assistedGrading = { getAvailability, createPackage, toCsv, toPrompt, generalPrompt, packageFileName, pendingForCorrection };
})();
