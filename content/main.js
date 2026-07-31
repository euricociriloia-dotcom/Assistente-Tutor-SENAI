'use strict';

(() => {
  const MAT = globalThis.MAT;

  // O launcher fica disponível em todos os hosts suportados.
  // A análise acadêmica continua disponível somente quando um curso puder ser identificado.
  const isSupportedMoodlePage = () => ['ead.fieg.com.br', 'ead.senai.br'].includes(location.hostname.toLowerCase());
  const canShowAssistant = () => isSupportedMoodlePage();
  const COURSE_CACHE_MAX_AGE_MS = 15 * 60 * 1000;
  const SNAPSHOT_SCHEMA_VERSION = 5;

  const isSnapshotFresh = (snapshot, now = Date.now()) => {
    const collectedAt = Date.parse(snapshot?.meta?.collectedAt || '');
    return snapshot?.schemaVersion >= SNAPSHOT_SCHEMA_VERSION
      && Number.isFinite(collectedAt)
      && now >= collectedAt
      && now - collectedAt < COURSE_CACHE_MAX_AGE_MS;
  };

  const normalizeCachedStudentNames = (snapshot) => {
    const normalizeRecord = (record) => {
      if (!record || typeof record !== 'object') return;
      if (typeof record.name === 'string') record.name = MAT.utils.cleanStudentName(record.name);
      if (typeof record.studentName === 'string') record.studentName = MAT.utils.cleanStudentName(record.studentName);
    };
    (snapshot?.participants || []).forEach(normalizeRecord);
    (snapshot?.students || []).forEach(normalizeRecord);
    (snapshot?.grades || []).forEach(normalizeRecord);
    (snapshot?.assignments || []).forEach((assignment) => (assignment.gradingRows || []).forEach(normalizeRecord));
    (snapshot?.gradebook?.students || []).forEach(normalizeRecord);
    return snapshot;
  };

  const removeAssistantUi = () => {
    MAT.state.isOpen = false;
    document.getElementById('mat-launcher')?.remove();
    document.getElementById('mat-panel')?.remove();
    document.getElementById('mat-toast')?.remove();
    document.documentElement.classList.remove('mat-assistant-page-open');
    document.body?.classList.remove('mat-assistant-page-open');
  };

  const initializeContext = async () => {
    if (!canShowAssistant()) {
      removeAssistantUi();
      return;
    }

    MAT.state.adapter = MAT.adapters.createAdapter();
    MAT.state.course = MAT.state.adapter.detectCourse(document);
    MAT.state.isMoodleAuthoring = MAT.utils.isMoodleAuthoringPage(document);

    const globalSettings = await MAT.storage.loadSettings();
    MAT.state.settings = globalSettings;
    MAT.ui.makeLauncher();
    document.getElementById('mat-launcher').style.display = MAT.state.settings.showFloatingButton ? 'flex' : 'none';
    if (MAT.state.isMoodleAuthoring) {
      MAT.ui.removePanel?.();
      return;
    }

    MAT.state.snapshot = MAT.state.course.id ? await MAT.storage.loadSnapshot(MAT.state.course.id) : null;
    MAT.state.gradebook = MAT.state.course.id ? await MAT.storage.loadGradebook(MAT.state.course.id) : null;
    normalizeCachedStudentNames(MAT.state.snapshot);
    normalizeCachedStudentNames({ gradebook: MAT.state.gradebook });
    if (!MAT.state.gradebook && MAT.state.snapshot?.gradebook) MAT.state.gradebook = MAT.state.snapshot.gradebook;

    let courseConfig = MAT.state.course.id ? await MAT.storage.loadCourseConfig(MAT.state.course.id) : {};
    if (MAT.state.snapshot && !courseConfig.activeUcName && !courseConfig.activeUcSectionId && !courseConfig.activeUcEndDate) {
      courseConfig = {
        activeUcName: MAT.state.snapshot.course?.activeUcName || '',
        activeUcSectionId: MAT.state.snapshot.course?.activeUcSectionId || '',
        activeUcEndDate: MAT.state.snapshot.course?.activeUcEndDate || ''
      };
      if (courseConfig.activeUcName || courseConfig.activeUcSectionId || courseConfig.activeUcEndDate) {
        await MAT.storage.saveCourseConfig(courseConfig, MAT.state.course.id);
      }
    }

    MAT.state.settings = { ...globalSettings, ...courseConfig };
    if (MAT.state.snapshot) {
      MAT.state.snapshot.course = {
        ...MAT.state.snapshot.course,
        activeUcName: MAT.state.settings.activeUcName || MAT.state.snapshot.course?.activeUcName || '',
        activeUcSectionId: MAT.state.settings.activeUcSectionId || MAT.state.snapshot.course?.activeUcSectionId || '',
        activeUcEndDate: MAT.state.settings.activeUcEndDate || MAT.state.snapshot.course?.activeUcEndDate || ''
      };
      if (MAT.state.gradebook) MAT.state.snapshot.gradebook = MAT.state.gradebook;
      MAT.state.snapshot = MAT.rules.enrichSnapshot(MAT.state.snapshot, MAT.state.settings);
      await MAT.storage.saveSnapshot(MAT.state.snapshot, MAT.state.course.id);
    }
    MAT.state.actions = MAT.state.course.id ? await MAT.storage.loadActions(MAT.state.course.id) : [];

    MAT.ui.makePanel();
    MAT.ui.setLauncherPassive?.(false);
    document.getElementById('mat-launcher').style.display = MAT.state.settings.showFloatingButton ? 'flex' : 'none';
    MAT.ui.renderAll();

    if (MAT.state.settings.autoOpenPanel) MAT.ui.openPanel({ refresh: true });
  };

  const refreshAnalysis = async () => {
    if (MAT.state.isMoodleAuthoring || MAT.state.isCollecting || MAT.state.isCollectingGrades) return;
    if (!MAT.state.course?.id) {
      MAT.ui.toast('Abra a página de um curso para iniciar a análise.');
      return;
    }

    MAT.ui.setBusy(true);
    MAT.ui.showProgress({ message: 'Preparando a leitura do curso', percent: 1 });
    try {
      const snapshot = await MAT.collectors.collectSnapshot({
        adapter: MAT.state.adapter,
        course: MAT.state.course,
        settings: MAT.state.settings,
        onProgress: MAT.ui.showProgress
      });
      MAT.state.snapshot = snapshot;
      MAT.state.gradebook = snapshot.gradebook || MAT.state.gradebook;
      await MAT.storage.saveSnapshot(snapshot, MAT.state.course.id);
      if (MAT.state.gradebook) await MAT.storage.saveGradebook(MAT.state.gradebook, MAT.state.course.id);
      MAT.state.actions = await MAT.storage.loadActions(MAT.state.course.id);
      MAT.ui.renderAll();
      const gradingMessage = snapshot.summary.pendingGrading > 0
        ? `${snapshot.summary.pendingGrading} correção(ões) pendente(s)`
        : snapshot.summary.activitiesUnverified > 0
          ? `${snapshot.summary.activitiesUnverified} atividade(s) ainda precisam de conferência`
          : 'ausência de correções pendentes confirmada';
      MAT.ui.toast(`Análise concluída: ${snapshot.summary.assignments} atividade(s), ${snapshot.summary.delivered} entrega(s), ${snapshot.summary.corrected} corrigida(s) e ${gradingMessage}.`);
    } catch (error) {
      console.error('[Assistente EaD] Falha na análise', error);
      MAT.ui.toast(`Não foi possível concluir a análise: ${error.message || error}`);
    } finally {
      MAT.ui.setBusy(false);
      setTimeout(() => MAT.ui.hideProgress(), 1200);
    }
  };

  const refreshGrades = async (downloadFormat = '') => {
    if (MAT.state.isMoodleAuthoring || MAT.state.isCollecting || MAT.state.isCollectingGrades) return;
    if (!MAT.state.course?.id) {
      MAT.ui.toast('Abra um curso para emitir o relatório de notas.');
      return;
    }

    MAT.state.isCollectingGrades = true;
    MAT.ui.renderView('notas');
    MAT.ui.showProgress({ message: 'Preparando o relatório de notas', percent: 1 });
    try {
      const result = await MAT.collectors.collectGradebookReport({
        adapter: MAT.state.adapter,
        course: MAT.state.course,
        settings: MAT.state.settings,
        onProgress: MAT.ui.showProgress
      });
      MAT.state.gradebook = result.gradebook;
      await MAT.storage.saveGradebook(result.gradebook, MAT.state.course.id);

      if (MAT.state.snapshot) {
        MAT.state.snapshot.gradebook = result.gradebook;
        MAT.state.snapshot.grades = result.grades;
        const participants = MAT.state.snapshot.participants?.length ? MAT.state.snapshot.participants : result.participants;
        MAT.state.snapshot.students = MAT.collectors.buildStudents(participants || [], MAT.state.snapshot.assignments || [], result.grades || []);
        MAT.state.snapshot.meta = {
          ...MAT.state.snapshot.meta,
          warnings: [...new Set([...(MAT.state.snapshot.meta?.warnings || []), ...(result.warnings || [])])]
        };
        MAT.state.snapshot = MAT.rules.enrichSnapshot(MAT.state.snapshot, MAT.state.settings);
        await MAT.storage.saveSnapshot(MAT.state.snapshot, MAT.state.course.id);
      }

      MAT.ui.renderAll();
      MAT.ui.setTab('notas');
      const report = result.gradebook;
      if (!report?.items?.length) {
        MAT.ui.toast('O livro de notas não foi reconhecido. Abra o livro de notas do Moodle e tente novamente.');
      } else {
        if (downloadFormat === 'excel') MAT.exporters.exportGradebookExcel(report, MAT.state.settings);
        if (downloadFormat === 'csv') MAT.exporters.exportGradebookCsv(report, MAT.state.settings);
        MAT.ui.toast(`Relatório pronto: ${report.summary.studentCount} aluno(s) e ${report.summary.itemCount} item(ns) de nota${downloadFormat ? ', com download iniciado' : ''}.`);
      }
    } catch (error) {
      console.error('[Assistente EaD] Falha no relatório de notas', error);
      MAT.ui.toast(`Não foi possível emitir o relatório de notas: ${error.message || error}`);
    } finally {
      MAT.state.isCollectingGrades = false;
      MAT.ui.renderView('notas');
      setTimeout(() => MAT.ui.hideProgress(), 1200);
    }
  };


  const tryFillMoodleMessageDraft = async () => {
    if (!/\/message\//i.test(location.pathname)) return;
    const currentUserId = MAT.utils.getQueryNumber(location.href, 'id') || MAT.utils.getQueryNumber(location.href, 'user2');
    const draft = await MAT.storage.loadMoodleMessageDraft(currentUserId);
    if (!draft || draft.host !== location.hostname) return;
    if (Date.now() - new Date(draft.createdAt || 0).getTime() > 10 * 60 * 1000) {
      await MAT.storage.clearMoodleMessageDraft(draft);
      return;
    }
    if (draft.studentId && currentUserId && Number(draft.studentId) !== Number(currentUserId)) return;

    const selectors = [
      'textarea[data-region="send-message-txt"]',
      'textarea[data-region*="message"]',
      'textarea[placeholder*="mensagem" i]',
      'textarea[aria-label*="mensagem" i]',
      '.message-app textarea',
      '[contenteditable="true"][data-region*="message"]',
      '[contenteditable="true"][aria-label*="mensagem" i]'
    ];
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts += 1;
      const field = selectors.map((selector) => document.querySelector(selector)).find(Boolean);
      if (field) {
        field.focus();
        if ('value' in field) {
          field.value = draft.message;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          field.textContent = draft.message;
          field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: draft.message }));
        }
        clearInterval(timer);
        await MAT.storage.clearMoodleMessageDraft(draft);
        MAT.ui?.toast('Mensagem preparada no Moodle. Revise antes de enviar.');
      } else if (attempts >= 30) {
        clearInterval(timer);
      }
    }, 500);
  };

  let lastContextKey = `${location.pathname}${location.search}`;
  let lastMoodleAuthoring = MAT.utils.isMoodleAuthoringPage(document);
  const reinitializeIfContextChanged = async () => {
    const contextKey = `${location.pathname}${location.search}`;
    const currentCourseId = MAT.utils.parseCourseId(document) || null;
    const knownCourseId = MAT.state.course?.id || null;
    const isMoodleAuthoring = MAT.utils.isMoodleAuthoringPage(document);
    MAT.ui?.syncPageLayout?.();
    if (contextKey !== lastContextKey || currentCourseId !== knownCourseId || isMoodleAuthoring !== lastMoodleAuthoring) {
      lastContextKey = contextKey;
      lastMoodleAuthoring = isMoodleAuthoring;
      await initializeContext();
      await tryFillMoodleMessageDraft();
    }
  };

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === 'MAT_TOGGLE_PANEL' && canShowAssistant() && !MAT.state.isMoodleAuthoring) MAT.ui.togglePanel({ refresh: true });
  });

  MAT.main = { initializeContext, refreshAnalysis, refreshGrades, isSnapshotFresh, COURSE_CACHE_MAX_AGE_MS, SNAPSHOT_SCHEMA_VERSION, normalizeCachedStudentNames };

  initializeContext().then(() => tryFillMoodleMessageDraft()).catch((error) => console.error('[Assistente EaD] Falha na inicialização', error));
  setInterval(reinitializeIfContextChanged, 1800);
})();
