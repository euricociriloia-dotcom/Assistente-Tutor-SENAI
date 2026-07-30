from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

GRADEBOOK_HTML = '''<!doctype html><html><head><title>Livro de notas</title></head><body class="course-123 path-grade-report-grader">
<a href="https://mock.local/course/view.php?id=123">Curso</a>
<table class="gradestable grade-report-grader">
<thead>
<tr><th rowspan="2" class="header c0 user">Aluno</th><th rowspan="2" class="header c1">E-mail</th><th colspan="2">UC Saúde e Segurança</th><th rowspan="2" class="header c4" data-itemid="999">Total do curso</th></tr>
<tr><th class="header c2" data-itemid="101">Superação A</th><th class="header c3" data-itemid="102">Superação B</th></tr>
</thead>
<tbody>
<tr class="range"><th>Faixa</th><td></td><td>0–30</td><td>0–30</td><td>0–100</td></tr>
<tr data-userid="1"><th class="user c0"><a href="https://mock.local/user/view.php?id=1&course=123">Ana Souza</a></th><td class="c1">ana@teste.com</td><td class="grade c2" data-itemid="101">30,00</td><td class="grade c3" data-itemid="102">25,00</td><td class="grade c4" data-itemid="999">55,00</td></tr>
<tr data-userid="2"><th class="user c0"><a href="https://mock.local/user/view.php?id=2&course=123">Bruno Lima</a></th><td class="c1">bruno@teste.com</td><td class="grade c2" data-itemid="101"><input name="grade_101" value="0"></td><td class="grade c3" data-itemid="102">-</td><td class="grade c4" data-itemid="999">72</td></tr>
<tr data-userid="3"><th class="user c0"><a href="https://mock.local/user/view.php?id=3&course=123">Carla Mendes</a></th><td class="c1">carla@teste.com</td><td class="grade c2" data-itemid="101"><select><option value="-1" selected>Sem nota</option></select></td><td class="grade c3" data-itemid="102">15</td><td class="grade c4" data-itemid="999">20</td></tr>
</tbody></table>
</body></html>'''

COURSE_HTML = '''<!doctype html><html><head><title>Operador de Processos Logísticos</title></head><body class="course-123 path-course"><div class="page-header-headings"><h1>Operador de Processos Logísticos</h1></div><a href="https://mock.local/grade/report/grader/index.php?id=123">Notas</a></body></html>'''


def inject_base(page):
    page.evaluate('''() => {
      const store = {};
      window.chrome = {
        storage: { local: {
          get(keys, cb) { const list = Array.isArray(keys) ? keys : [keys]; const out = {}; for (const key of list) if (Object.prototype.hasOwnProperty.call(store, key)) out[key] = store[key]; cb(out); },
          set(items, cb) { Object.assign(store, items); if (cb) cb(); },
          remove(keys, cb) { for (const key of (Array.isArray(keys) ? keys : [keys])) delete store[key]; if (cb) cb(); }
        }},
        runtime: { onMessage: { addListener() {} } }
      };
    }''')
    page.add_style_tag(path=str(ROOT / 'content/styles.css'))
    for name in ['namespace.js', 'utils.js', 'storage.js', 'adapters.js', 'collectors.js', 'rules.js', 'exporters.js', 'communications.js', 'ui.js']:
        page.add_script_tag(path=str(ROOT / 'content' / name))


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_content(COURSE_HTML)
        inject_base(page)
        page.evaluate('''({gradebookHtml}) => {
          window.fetch = async (input) => {
            const url = String(input);
            if (url.includes('/grade/report/grader/index.php')) return {ok: true, status: 200, url, text: async () => gradebookHtml};
            return {ok: true, status: 200, url, text: async () => '<html><body></body></html>'};
          };
        }''', {'gradebookHtml': GRADEBOOK_HTML})
        result = page.evaluate('''async () => {
          const adapter = new MAT.adapters.BaseAdapter();
          adapter.environment = 'Ambiente de teste';
          adapter.gradesUrl = id => `https://mock.local/grade/report/grader/index.php?id=${id}&perpage=500`;
          adapter.participantsUrl = id => `https://mock.local/user/index.php?id=${id}&perpage=500`;
          const report = await MAT.collectors.collectGradebookReport({
            adapter,
            course: {id: 123, name: 'Operador de Processos Logísticos', url: 'https://mock.local/course/view.php?id=123'},
            settings: {...MAT.storage.DEFAULT_SETTINGS, requestTimeoutMs: 5000},
            onProgress() {}
          });
          MAT.state.adapter = adapter;
          MAT.state.course = {id: 123, name: 'Operador de Processos Logísticos', url: 'https://mock.local/course/view.php?id=123', environment: 'Ambiente de teste'};
          MAT.state.settings = {...MAT.storage.DEFAULT_SETTINGS};
          MAT.state.gradebook = report.gradebook;
          MAT.ui.makeLauncher(); MAT.ui.makePanel(); MAT.ui.openPanel(); MAT.ui.setTab('notas');
          const downloads = [];
          MAT.utils.downloadBlob = (content, filename, type) => downloads.push({filename, type, size: String(content).length, hasSummarySheet: String(content).includes('ss:Name=\"Resumo\"'), hasNotesSheet: String(content).includes('ss:Name=\"Notas\"'), hasItemCounters: String(content).includes('itens_com_nota')});
          MAT.exporters.exportGradebookCsv(report.gradebook, MAT.state.settings);
          MAT.exporters.exportGradebookExcel(report.gradebook, MAT.state.settings);
          return {
            items: report.gradebook.items.map(i => ({name: i.name, max: i.maxGrade, total: i.isCourseTotal})),
            students: report.gradebook.students.map(s => ({name: s.studentName, total: s.courseTotal, a: s.grades['item:101']?.value, b: s.grades['item:102']?.value})),
            summary: report.gradebook.summary,
            downloads,
            text: document.querySelector('[data-view="notas"]')?.innerText || '',
            layout: {
              panelWidth: document.getElementById('mat-panel').getBoundingClientRect().width,
              emailDisplay: getComputedStyle(document.querySelector('.mat-gradebook-email')).display,
              firstItemOffset: document.querySelector('.mat-gradebook-item').getBoundingClientRect().left - document.getElementById('mat-panel').getBoundingClientRect().left,
              summaryCards: document.querySelectorAll('.mat-grade-summary-grid .mat-card').length,
              high: getComputedStyle(document.querySelector('.mat-grade-high')).backgroundColor,
              low: getComputedStyle(document.querySelector('.mat-grade-low')).backgroundColor,
              missing: getComputedStyle(document.querySelector('.mat-grade-missing')).backgroundColor
            }
          };
        }''')
        assert len(result['items']) == 3, result
        assert result['items'][2]['total'] is True, result
        assert result['items'][0]['max'] == 30, result
        assert result['students'][0]['total'] == 55, result
        assert result['students'][1]['a'] == 0, result
        assert result['students'][1]['b'] is None, result
        assert result['students'][2]['a'] is None, result
        assert 'Baixar Excel' in result['text'], result['text']
        assert 'Superação A' in result['text'], result['text']
        assert len(result['downloads']) == 2, result
        assert result['downloads'][0]['filename'].endswith('.csv'), result
        assert result['downloads'][1]['filename'].endswith('.xls'), result
        assert result['downloads'][1]['size'] > 1000, result
        assert result['downloads'][1]['hasSummarySheet'] is True, result
        assert result['downloads'][1]['hasNotesSheet'] is True, result
        assert result['downloads'][1]['hasItemCounters'] is True, result
        assert 430 <= result['layout']['panelWidth'] <= 620, result['layout']
        assert result['layout']['emailDisplay'] == 'none', result['layout']
        assert result['layout']['firstItemOffset'] < 260, result['layout']
        assert result['layout']['summaryCards'] == 0, result['layout']
        assert result['layout']['high'] == 'rgb(232, 247, 239)', result['layout']
        assert result['layout']['low'] == 'rgb(255, 248, 217)', result['layout']
        assert result['layout']['missing'] == 'rgb(254, 236, 235)', result['layout']
        page.locator('#mat-panel').screenshot(path=str(ROOT / 'tests' / 'browser_gradebook.png'))
        page.set_viewport_size({'width': 390, 'height': 844})
        mobile_columns = page.locator('.mat-grade-summary-grid').evaluate("node => getComputedStyle(node).gridTemplateColumns.split(' ').filter(Boolean).length")
        assert mobile_columns == 2, mobile_columns
        print('gradebook_browser.py: OK', result['summary'])
        browser.close()


if __name__ == '__main__':
    main()
