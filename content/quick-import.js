'use strict';

(() => {
  const state = { records: [], fileName: '', report: null };
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const MAX_XLSX_BYTES = 12 * 1024 * 1024;
  const MAX_RECORDS = 5000;
  const MAX_CELLS = 50000;
  const aliases = {
    name: ['nome', 'aluno', 'estudante', 'discente', 'nome completo'],
    studentId: ['student_id', 'id aluno', 'id_aluno', 'id do aluno', 'userid', 'user id'],
    grade: ['nota', 'nota sugerida', 'nota final', 'pontuacao', 'pontuação', 'grade', 'score'],
    feedback: ['feedback', 'comentario', 'comentário', 'comentarios', 'comentários', 'devolutiva', 'retorno', 'observacao', 'observação']
  };

  const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const normalizeHeader = (value) => normalize(value).replace(/\s+/g, ' ');
  const text = (node) => String(node?.textContent || '').replace(/\s+/g, ' ').trim();
  const isGradingPage = () => /\/mod\/assign\/view\.php$/i.test(location.pathname) && new URL(location.href).searchParams.get('action') === 'grading';
  const gradeInputs = (root = document) => [...root.querySelectorAll('input.quickgrade[id^="quickgrade_"], input.quickgrade[name^="quickgrade_"], input[id^="quickgrade_"], input[name^="quickgrade_"]')].filter((input) => !/comments/i.test(`${input.id} ${input.name}`));
  const feedbackInputs = (root = document) => [...root.querySelectorAll('textarea.quickgrade[id^="quickgrade_comments_"], textarea.quickgrade[name^="quickgrade_comments_"], textarea[id^="quickgrade_comments_"], textarea[name^="quickgrade_comments_"]')];
  const log = (message) => { const node = document.getElementById('mat-quick-import-log'); if (node) node.textContent = message; };
  const dispatch = (field) => ['input', 'change', 'blur'].forEach((type) => field.dispatchEvent(new Event(type, { bubbles: true })));

  const copyText = async (value) => {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('Falha ao copiar.');
  };

  const downloadTemplate = () => {
    const blob = new Blob(['\ufeffstudent_id;nome;nota;feedback\n123;Nome do aluno;8,5;Feedback objetivo e individualizado.\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modelo_importacao_correcoes.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const parseDelimited = (source) => {
    const input = String(source || '').replace(/^\uFEFF/, '');
    const first = input.split(/\r?\n/).find((line) => line.trim()) || '';
    const delimiter = [';', '\t', ','].map((value) => ({ value, count: (first.match(new RegExp(value === '\t' ? '\\t' : `\\${value}`, 'g')) || []).length })).sort((a, b) => b.count - a.count)[0].value;
    const rows = []; let row = []; let cell = ''; let quoted = false;
    for (let index = 0; index < input.length; index += 1) {
      const char = input[index]; const next = input[index + 1];
      if (char === '"') { if (quoted && next === '"') { cell += char; index += 1; } else quoted = !quoted; continue; }
      if (!quoted && char === delimiter) { row.push(cell); cell = ''; continue; }
      if (!quoted && (char === '\n' || char === '\r')) {
        if (char === '\r' && next === '\n') index += 1;
        row.push(cell);
        if (row.some((value) => String(value).trim())) rows.push(row);
        row = []; cell = '';
        continue;
      }
      cell += char;
    }
    row.push(cell);
    if (row.some((value) => String(value).trim())) rows.push(row);
    return rows;
  };

  const xmlDocument = (source, label) => {
    const doc = new DOMParser().parseFromString(source, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error(`Arquivo XLSX invalido: ${label}.`);
    return doc;
  };

  const decodeUtf8 = (bytes) => new TextDecoder('utf-8').decode(bytes);
  const zipEntries = async (buffer) => {
    const bytes = new Uint8Array(buffer);
    if (bytes.byteLength > MAX_FILE_BYTES) throw new Error('O arquivo excede o limite de 5 MB.');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let end = -1;
    for (let offset = bytes.length - 22; offset >= Math.max(0, bytes.length - 65557); offset -= 1) {
      if (view.getUint32(offset, true) === 0x06054b50) { end = offset; break; }
    }
    if (end < 0) throw new Error('Arquivo XLSX invalido: diretorio ZIP nao encontrado.');
    const entriesCount = view.getUint16(end + 10, true);
    const directoryOffset = view.getUint32(end + 16, true);
    if (entriesCount > 200 || directoryOffset >= bytes.length) throw new Error('Arquivo XLSX excede os limites de seguranca.');
    const entries = new Map(); let cursor = directoryOffset; let totalUncompressed = 0;
    for (let index = 0; index < entriesCount; index += 1) {
      if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('Arquivo XLSX invalido: entrada ZIP.');
      const method = view.getUint16(cursor + 10, true);
      const compressedSize = view.getUint32(cursor + 20, true);
      const uncompressedSize = view.getUint32(cursor + 24, true);
      const nameLength = view.getUint16(cursor + 28, true);
      const extraLength = view.getUint16(cursor + 30, true);
      const commentLength = view.getUint16(cursor + 32, true);
      const localOffset = view.getUint32(cursor + 42, true);
      const nameEnd = cursor + 46 + nameLength;
      if (nameEnd > bytes.length || localOffset >= bytes.length) throw new Error('Arquivo XLSX invalido: limites ZIP.');
      totalUncompressed += uncompressedSize;
      if (totalUncompressed > MAX_XLSX_BYTES) throw new Error('Arquivo XLSX excede o limite de conteudo descompactado.');
      entries.set(decodeUtf8(bytes.slice(cursor + 46, nameEnd)), { method, compressedSize, uncompressedSize, localOffset });
      cursor = nameEnd + extraLength + commentLength;
    }
    const read = async (name) => {
      const entry = entries.get(name);
      if (!entry) return null;
      const start = entry.localOffset;
      if (start + 30 > bytes.length || view.getUint32(start, true) !== 0x04034b50) throw new Error('Arquivo XLSX invalido: cabecalho ZIP.');
      const nameLength = view.getUint16(start + 26, true);
      const extraLength = view.getUint16(start + 28, true);
      const dataStart = start + 30 + nameLength + extraLength;
      const dataEnd = dataStart + entry.compressedSize;
      if (dataEnd > bytes.length) throw new Error('Arquivo XLSX invalido: dados ZIP.');
      const compressed = bytes.slice(dataStart, dataEnd);
      if (entry.method === 0) return compressed;
      if (entry.method !== 8 || !globalThis.DecompressionStream) throw new Error('Este navegador nao consegue ler este arquivo XLSX. Use CSV ou atualize o navegador.');
      const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const inflated = new Uint8Array(await new Response(stream).arrayBuffer());
      if (inflated.byteLength !== entry.uncompressedSize || inflated.byteLength > MAX_XLSX_BYTES) throw new Error('Arquivo XLSX invalido ou excede os limites de seguranca.');
      return inflated;
    };
    return { entries, read };
  };

  const columnIndex = (reference) => {
    const letters = String(reference || '').match(/[A-Z]+/i)?.[0]?.toUpperCase() || '';
    return [...letters].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;
  };

  const parseXlsx = async (file) => {
    const zip = await zipEntries(await file.arrayBuffer());
    const sharedBytes = await zip.read('xl/sharedStrings.xml');
    const shared = sharedBytes
      ? [...xmlDocument(decodeUtf8(sharedBytes), 'shared strings').querySelectorAll('si')].map((node) => [...node.querySelectorAll('t')].map((textNode) => textNode.textContent || '').join(''))
      : [];
    const workbookBytes = await zip.read('xl/workbook.xml');
    const relsBytes = await zip.read('xl/_rels/workbook.xml.rels');
    let sheetName = '';
    if (workbookBytes && relsBytes) {
      const workbook = xmlDocument(decodeUtf8(workbookBytes), 'workbook');
      const firstSheet = workbook.querySelector('sheet');
      const relationId = firstSheet?.getAttribute('r:id') || firstSheet?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      const rels = xmlDocument(decodeUtf8(relsBytes), 'relationships');
      const target = [...rels.querySelectorAll('Relationship')].find((node) => node.getAttribute('Id') === relationId)?.getAttribute('Target') || '';
      if (target) sheetName = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`;
    }
    if (!sheetName || !zip.entries.has(sheetName)) sheetName = [...zip.entries.keys()].find((name) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(name)) || '';
    const sheetBytes = sheetName ? await zip.read(sheetName) : null;
    if (!sheetBytes) throw new Error('Arquivo XLSX sem planilha reconhecida.');
    const sheet = xmlDocument(decodeUtf8(sheetBytes), 'planilha');
    const rows = []; let cellCount = 0;
    for (const rowNode of sheet.querySelectorAll('sheetData > row')) {
      const row = [];
      for (const cell of rowNode.querySelectorAll(':scope > c')) {
        cellCount += 1;
        if (cellCount > MAX_CELLS) throw new Error('Arquivo XLSX excede o limite de celulas.');
        const index = columnIndex(cell.getAttribute('r'));
        if (index < 0) continue;
        const kind = cell.getAttribute('t') || '';
        const raw = cell.querySelector('v')?.textContent || '';
        let value = raw;
        if (kind === 's') value = shared[Number(raw)] ?? '';
        else if (kind === 'inlineStr') value = [...cell.querySelectorAll('is t')].map((node) => node.textContent || '').join('');
        else if (kind === 'b') value = raw === '1' ? 'TRUE' : 'FALSE';
        row[index] = value;
      }
      if (row.some((value) => String(value ?? '').trim())) rows.push(row);
      if (rows.length > MAX_RECORDS + 1) throw new Error(`O arquivo excede o limite de ${MAX_RECORDS} registros.`);
    }
    return rows;
  };

  const findColumn = (headers, keys) => headers.findIndex((header) => keys.includes(header) || keys.some((key) => header.includes(key)));
  const parseRecords = (rows) => {
    if (rows.length < 2) throw new Error('O arquivo precisa de cabecalho e ao menos uma linha.');
    if (rows.length > MAX_RECORDS + 1) throw new Error(`O arquivo excede o limite de ${MAX_RECORDS} registros.`);
    const headers = rows[0].map(normalizeHeader);
    const columns = Object.fromEntries(Object.entries(aliases).map(([key, values]) => [key, findColumn(headers, values.map(normalizeHeader))]));
    if (columns.name < 0 && columns.studentId < 0) throw new Error('Use nome ou student_id para identificar o aluno.');
    if (columns.grade < 0 && columns.feedback < 0) throw new Error('Use nota, feedback ou ambos.');
    const warnings = []; const records = [];
    rows.slice(1).forEach((row, offset) => {
      const value = (column) => column < 0 ? '' : String(row[column] ?? '').trim();
      const record = { line: offset + 2, studentId: value(columns.studentId), name: value(columns.name), grade: value(columns.grade), feedback: value(columns.feedback) };
      if (!record.studentId && !record.name) return warnings.push(`Linha ${record.line}: identificador vazio.`);
      if (!record.grade && !record.feedback) return warnings.push(`Linha ${record.line}: informe nota ou feedback.`);
      if (record.grade && !Number.isFinite(Number(record.grade.replace(',', '.')))) return warnings.push(`Linha ${record.line}: nota invalida.`);
      records.push(record);
    });
    if (!records.length) throw new Error('Nenhum registro valido foi encontrado.');
    return { records, warnings };
  };

  const pageRows = () => {
    const table = document.querySelector('table#submissions');
    if (!table) return [];
    return [...table.querySelectorAll('tbody tr')].map((row) => {
      const grade = gradeInputs(row)[0] || null;
      const feedback = feedbackInputs(row)[0] || null;
      const idMatch = `${grade?.id || ''} ${grade?.name || ''}`.match(/quickgrade_(\d+)/);
      const selected = row.querySelector('input[name="selectedusers"], input[id^="selectuser_"]');
      const studentId = idMatch?.[1] || selected?.value || String(selected?.id || '').replace(/^selectuser_/, '');
      const nameCell = row.querySelector('td.username, td[class~="username"], .cell.username');
      const name = text(nameCell?.querySelector('a') || nameCell);
      return { element: row, studentId: String(studentId || ''), name, normalizedName: normalize(name), grade, feedback };
    }).filter((row) => row.studentId || row.name);
  };

  const matchRow = (record, rows, allowFlexible = false) => {
    if (record.studentId) {
      const byId = rows.filter((row) => row.studentId === record.studentId);
      return byId.length === 1 ? { row: byId[0], method: 'ID' } : { status: byId.length ? 'ambiguous' : 'missing' };
    }
    const wanted = normalize(record.name);
    const exact = rows.filter((row) => row.normalizedName === wanted);
    if (exact.length === 1) return { row: exact[0], method: 'Nome exato' };
    if (exact.length) return { status: 'ambiguous' };
    if (!allowFlexible || wanted.length < 10) return { status: 'missing' };
    const candidates = rows.filter((row) => row.normalizedName.includes(wanted) || wanted.includes(row.normalizedName));
    return candidates.length === 1 ? { row: candidates[0], method: 'Nome flexivel' } : { status: candidates.length ? 'ambiguous' : 'missing' };
  };

  const gradeIssue = (record, field) => {
    if (!record.grade) return '';
    if (!field) return 'Campo de nota nao encontrado para este aluno.';
    const grade = Number(record.grade.replace(',', '.'));
    const minimum = field.min === '' ? 0 : Number(field.min);
    const maximum = field.max === '' ? null : Number(field.max);
    if (!Number.isFinite(grade)) return 'Nota invalida.';
    if (Number.isFinite(minimum) && grade < minimum) return `Nota abaixo do minimo ${minimum}.`;
    if (Number.isFinite(maximum) && grade > maximum) return `Nota acima do maximo ${maximum}.`;
    return '';
  };

  const buildReport = ({ apply = false } = {}) => {
    const rows = pageRows();
    const options = {
      overwriteGrade: document.getElementById('mat-quick-import-overwrite-grade')?.checked ?? true,
      overwriteFeedback: document.getElementById('mat-quick-import-overwrite-feedback')?.checked ?? true,
      allowFlexible: document.getElementById('mat-quick-import-flex-match')?.checked ?? false
    };
    const entries = state.records.map((record) => {
      const match = matchRow(record, rows, options.allowFlexible);
      const entry = { record, row: match.row || null, method: match.method || '', status: 'ready', reason: '' };
      if (!match.row) {
        entry.status = match.status === 'ambiguous' ? 'ambiguous' : 'missing';
        entry.reason = entry.status === 'ambiguous' ? 'Mais de um aluno corresponde ao identificador.' : 'Aluno nao encontrado nesta pagina.';
        return entry;
      }
      const issue = gradeIssue(record, match.row.grade);
      if (issue) { entry.status = 'invalid'; entry.reason = issue; return entry; }
      if (record.feedback && !match.row.feedback) { entry.status = 'invalid'; entry.reason = 'Campo de feedback nao encontrado para este aluno.'; }
      return entry;
    });
    const duplicates = new Map();
    entries.filter((entry) => entry.status === 'ready').forEach((entry) => {
      const key = entry.row.studentId || entry.row.normalizedName;
      const matches = duplicates.get(key) || [];
      matches.push(entry);
      duplicates.set(key, matches);
    });
    duplicates.forEach((entriesForStudent) => {
      if (entriesForStudent.length < 2) return;
      entriesForStudent.forEach((entry) => { entry.status = 'duplicate'; entry.reason = 'O arquivo possui mais de uma linha para este aluno.'; });
    });
    const blockers = entries.filter((entry) => entry.status !== 'ready');
    const applied = []; const skipped = [];
    if (apply && !blockers.length) {
      entries.forEach((entry) => {
        let changed = false;
        const { record, row } = entry;
        if (record.grade) {
          if (options.overwriteGrade || !row.grade.value.trim()) { row.grade.value = record.grade.replace(',', '.'); dispatch(row.grade); changed = true; } else skipped.push(`${row.name}: nota existente mantida.`);
        }
        if (record.feedback) {
          if (options.overwriteFeedback || !row.feedback.value.trim()) { row.feedback.value = record.feedback; dispatch(row.feedback); changed = true; } else skipped.push(`${row.name}: feedback existente mantido.`);
        }
        if (changed) applied.push(row.name);
      });
    }
    return { rows: rows.length, entries, blockers, applied, skipped };
  };

  const statusLabel = (entry) => ({ ready: 'Pronto', missing: 'Nao encontrado', ambiguous: 'Ambiguo', duplicate: 'Duplicado', invalid: 'Bloqueado' }[entry.status] || 'Verificar');
  const renderPreview = (report) => {
    const container = document.getElementById('mat-quick-import-preview');
    if (!container) return;
    container.replaceChildren();
    if (!report) { container.hidden = true; return; }
    container.hidden = false;
    const title = document.createElement('strong');
    title.textContent = `Previa: ${report.entries.length} linha(s), ${report.blockers.length} bloqueio(s).`;
    const tableWrap = document.createElement('div'); tableWrap.className = 'mat-quick-import-preview-table';
    const table = document.createElement('table');
    const header = document.createElement('thead'); const headerRow = document.createElement('tr');
    ['Origem', 'Aluno Moodle', 'Nota', 'Feedback', 'Correspondencia', 'Situacao'].forEach((label) => { const cell = document.createElement('th'); cell.textContent = label; headerRow.appendChild(cell); });
    header.appendChild(headerRow); table.appendChild(header);
    const body = document.createElement('tbody');
    report.entries.forEach((entry) => {
      const row = document.createElement('tr'); row.className = `mat-quick-import-${entry.status}`;
      const source = entry.record.studentId ? `ID ${entry.record.studentId}` : entry.record.name;
      const values = [source, entry.row?.name || '-', entry.record.grade || '-', entry.record.feedback || '-', entry.method || '-', entry.reason || statusLabel(entry)];
      values.forEach((value, index) => { const cell = document.createElement('td'); cell.textContent = value; if (index === 3) cell.title = value; row.appendChild(cell); });
      body.appendChild(row);
    });
    table.appendChild(body); tableWrap.appendChild(table); container.append(title, tableWrap);
  };

  const reportText = (report, applied) => [
    `Arquivo: ${state.fileName}`, `Linhas na pagina: ${report.rows}`, `Linhas prontas: ${report.entries.filter((entry) => entry.status === 'ready').length}`, `Bloqueios: ${report.blockers.length}`,
    applied ? `Preenchidos: ${report.applied.length}` : report.blockers.length ? 'Corrija os bloqueios exibidos na previa antes de preencher.' : 'Verificacao concluida. Nenhum campo foi alterado.',
    report.skipped.length ? `Mantidos: ${report.skipped.join(' | ')}` : ''
  ].filter(Boolean).join('\n');

  const onFile = async (event) => {
    const file = event.target.files?.[0]; const fileName = document.getElementById('mat-quick-import-file-name');
    if (fileName) fileName.textContent = file?.name || 'Nenhum arquivo selecionado';
    renderPreview(null);
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) return log('Arquivo muito grande. O limite e 5 MB.');
    if (!/\.(csv|tsv|txt|xlsx)$/i.test(file.name)) return log('Formato nao suportado. Use CSV, TSV, TXT ou XLSX.');
    try {
      const rows = /\.xlsx$/i.test(file.name) ? await parseXlsx(file) : parseDelimited(await file.text());
      const parsed = parseRecords(rows);
      state.records = parsed.records;
      state.fileName = file.name;
      state.report = null;
      log(`Arquivo validado: ${state.records.length} registro(s).${parsed.warnings.length ? `\n${parsed.warnings.join('\n')}` : ''}`);
    } catch (error) {
      state.records = [];
      state.report = null;
      log(`Erro: ${error.message}`);
    }
  };

  const createPanel = () => {
    if (document.getElementById('mat-quick-import-panel')) return;
    const panel = document.createElement('section');
    panel.id = 'mat-quick-import-panel';
    panel.setAttribute('aria-label', 'Importar correcoes');
    panel.innerHTML = `<header><strong>Importador de Notas</strong><button type="button" data-close aria-label="Fechar">×</button></header><div class="mat-quick-import-body"><div class="mat-quick-import-help">Importe um <strong>CSV, TSV, TXT ou XLSX</strong> com cabeçalhos:<br><code>student_id</code>, <code>nome</code>, <code>nota</code>, <code>feedback</code> <button type="button" data-template>baixar modelo</button></div><label class="mat-quick-import-picker" for="mat-quick-import-file"><span>Escolher arquivo</span><strong id="mat-quick-import-file-name">Nenhum arquivo selecionado</strong></label><input id="mat-quick-import-file" type="file" accept=".csv,.tsv,.txt,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><label class="mat-quick-import-check"><input id="mat-quick-import-overwrite-grade" type="checkbox" checked> Sobrescrever nota existente</label><label class="mat-quick-import-check"><input id="mat-quick-import-overwrite-feedback" type="checkbox" checked> Sobrescrever feedback existente</label><label class="mat-quick-import-check"><input id="mat-quick-import-flex-match" type="checkbox"> Permitir comparação flexível de nomes</label><details class="mat-quick-import-prompt"><summary>Prompt de correção com IA</summary><textarea id="mat-quick-import-prompt" readonly></textarea><button type="button" data-copy-prompt>Copiar prompt</button></details><div class="mat-quick-import-actions"><button type="button" data-preview>Verificar</button><button type="button" data-apply>Preencher página</button></div><div id="mat-quick-import-preview" hidden></div><pre id="mat-quick-import-log">Nenhum arquivo importado.</pre></div>`;
    document.body.appendChild(panel);
    panel.querySelector('#mat-quick-import-prompt').value = MAT.assistedGrading?.generalPrompt?.() || 'Anexe as evidencias da atividade e retorne CSV com nome, nota e feedback.';
    panel.querySelector('#mat-quick-import-file').addEventListener('change', onFile);
    panel.addEventListener('click', (event) => {
      if (event.target.closest('[data-close]')) return panel.remove();
      if (event.target.closest('[data-template]')) return downloadTemplate();
      if (event.target.closest('[data-copy-prompt]')) return copyText(panel.querySelector('#mat-quick-import-prompt').value).then(() => log('Prompt copiado. Cole as evidencias manualmente antes de solicitar a correcao.')).catch(() => log('Nao foi possivel copiar o prompt neste navegador.'));
      if (event.target.closest('[data-preview]')) {
        if (!state.records.length) return log('Selecione um arquivo valido.');
        state.report = buildReport(); renderPreview(state.report); return log(reportText(state.report, false));
      }
      if (event.target.closest('[data-apply]')) {
        if (!state.records.length) return log('Selecione um arquivo valido.');
        const preview = buildReport(); state.report = preview; renderPreview(preview);
        if (preview.blockers.length) return log(reportText(preview, false));
        if (!confirm(`Preencher ${preview.entries.length} aluno(s) nesta pagina? O Moodle nao sera salvo automaticamente.`)) return;
        state.report = buildReport({ apply: true }); renderPreview(state.report); log(reportText(state.report, true));
      }
    });
  };

  const createButton = () => {
    if (!isGradingPage() || document.getElementById('mat-quick-import-button') || !document.querySelector('table#submissions') || !feedbackInputs().length) return;
    const button = document.createElement('button');
    button.id = 'mat-quick-import-button';
    button.type = 'button';
    button.textContent = 'Importar';
    button.title = 'Importar notas e feedback para revisao';
    button.addEventListener('click', createPanel);
    const target = document.querySelector('[role="main"] .navitem') || document.querySelector('[role="main"]');
    if (target) target.appendChild(button); else { button.classList.add('mat-quick-import-floating'); document.body.appendChild(button); }
  };

  createButton();
  if (isGradingPage() && !document.getElementById('mat-quick-import-button')) {
    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        createButton();
        if (document.getElementById('mat-quick-import-button')) observer.disconnect();
      });
    });
    const target = document.querySelector('[role="main"]') || document.body;
    if (target) observer.observe(target, { childList: true, subtree: true });
  }
})();
