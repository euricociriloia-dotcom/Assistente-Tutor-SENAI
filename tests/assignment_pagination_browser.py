from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

COURSE_HTML = '''<!doctype html><html><body class="course-501"><h1>Curso de teste</h1><ul class="topics"><li class="section" id="section-1"><h3 class="sectionname">UC teste</h3><div class="activity-item modtype_assign"><a href="https://mock.local/mod/assign/view.php?id=501"><span class="instancename">Atividade paginada</span></a></div></li></ul></body></html>'''
SUMMARY_HTML = '''<!doctype html><html><body><table><tbody><tr><th>Participantes</th><td>2</td></tr><tr><th>Entregas enviadas</th><td>2</td></tr><tr><th>Necessita de avaliação</th><td>0</td></tr></tbody></table><a href="https://mock.local/mod/assign/view.php?id=501&action=grading">Ver entregas</a></body></html>'''


def grading_page(user_id: int, name: str, next_page: bool) -> str:
    paging = '<nav class="paging" aria-label="Paginação"><a rel="next" href="https://mock.local/mod/assign/view.php?id=501&action=grading&page=1">Próxima</a></nav>' if next_page else ''
    return f'''<!doctype html><html><body><table class="gradingtable"><thead><tr><th>Nome completo</th><th>Status</th><th>Nota</th></tr></thead><tbody><tr><td><a href="https://mock.local/user/view.php?id={user_id}&course=501">{name}</a></td><td>Avaliado</td><td>10</td></tr></tbody></table>{paging}</body></html>'''


def inject(page):
    page.evaluate('''() => {
      const store = {};
      window.chrome = {storage:{local:{get(keys,cb){const list=Array.isArray(keys)?keys:[keys];const out={};for(const key of list)if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];cb(out);},set(items,cb){Object.assign(store,items);if(cb)cb();},remove(keys,cb){for(const key of (Array.isArray(keys)?keys:[keys]))delete store[key];if(cb)cb();}}},runtime:{onMessage:{addListener(){}}}};
    }''')
    for name in ['namespace.js', 'utils.js', 'storage.js', 'adapters.js', 'collectors.js', 'rules.js']:
        page.add_script_tag(path=str(ROOT / 'content' / name))


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_content(COURSE_HTML)
        inject(page)
        page.evaluate('''({course, summary, grading0, grading1}) => {
          window.fetch = async (input) => {
            const url = String(input);
            let body = '<html><body></body></html>';
            if (url.includes('/course/view.php')) body = course;
            else if (url.includes('/mod/assign/view.php?id=501') && url.includes('action=grading')) body = /[?&]page=1(?:&|$)/.test(url) ? grading1 : grading0;
            else if (url.includes('/mod/assign/view.php?id=501')) body = summary;
            return {ok: true, status: 200, url, text: async () => body};
          };
        }''', {
            'course': COURSE_HTML,
            'summary': SUMMARY_HTML,
            'grading0': grading_page(1, 'Ana Teste', True),
            'grading1': grading_page(2, 'Bruno Teste', False)
        })
        result = page.evaluate('''async () => {
          const adapter = new MAT.adapters.BaseAdapter();
          adapter.environment = 'Teste';
          adapter.courseUrl = id => `https://mock.local/course/view.php?id=${id}`;
          adapter.participantsUrl = id => `https://mock.local/user/index.php?id=${id}`;
          adapter.gradesUrl = id => `https://mock.local/grade/report/grader/index.php?id=${id}`;
          adapter.assignmentUrl = id => `https://mock.local/mod/assign/view.php?id=${id}`;
          adapter.assignmentGradingUrl = id => `https://mock.local/mod/assign/view.php?id=${id}&action=grading`;
          const snapshot = await MAT.collectors.collectSnapshot({
            adapter,
            course: {id: 501, name: 'Curso de teste', url: 'https://mock.local/course/view.php?id=501', environment: 'Teste'},
            settings: {...MAT.storage.DEFAULT_SETTINGS, analysisMode: 'complete', requestDelayMs: 0, requestTimeoutMs: 5000},
            onProgress() {}
          });
          const assignment = snapshot.assignments[0];
          return {rows: assignment.gradingRows.length, verification: assignment.gradingVerification, diagnostics: assignment.gradingDiagnostics, metrics: assignment.metrics, sources: assignment.sources, warnings: assignment.warnings};
        }''')
        assert result['rows'] == 2, result
        assert result['verification']['confirmedZero'] is True, result
        assert result['diagnostics']['paginationDetected'] is True, result
        assert result['diagnostics']['paginationComplete'] is True, result
        assert result['diagnostics']['pagesFetched'] == 2, result
        assert result['metrics']['pending'] == 0 and result['metrics']['pendingKnown'] is True, result
        assert len(result['sources']) == 3 and result['warnings'] == [], result
        print('assignment_pagination_browser.py: OK')
        browser.close()


if __name__ == '__main__':
    main()
