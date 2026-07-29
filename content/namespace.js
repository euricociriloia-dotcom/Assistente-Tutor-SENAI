'use strict';

(() => {
  const root = globalThis;
  root.MAT = root.MAT || {};
  root.MAT.VERSION = '2.8.2';
  root.MAT.APP_NAME = 'Assistente EaD SENAI';
  root.MAT.state = {
    adapter: null,
    course: null,
    snapshot: null,
    gradebook: null,
    settings: null,
    actions: [],
    isOpen: false,
    isCollecting: false,
    isCollectingGrades: false,
    activeTab: 'hoje',
    studentFilter: '',
    riskFilter: 'todos',
    assignmentFilter: 'todos',
    gradeSearch: '',
    gradeStatusFilter: 'todos'
  };
})();
