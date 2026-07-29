from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

COURSE_HTML = '''<!doctype html><html><head><title>Curso paginado</title></head><body class="course-321 path-course"><div class="page-header-headings"><h1>Curso paginado</h1></div><a href="https://mock.local/grade/report/grader/index.php?id=321">Notas</a></body></html>'''


def grade_page(page_number: int) -> str:
    users = [
        (1, 'Ana Souza', 'ana@teste.com', '30', '25', '55'),
        (2, 'Bruno Lima', 'bruno@teste.com', '20', '-', '20'),
    ] if page_number == 0 else [
        (3, 'Carla Mendes', 'carla@teste.com', '15', '15', '30'),
        (4, 'Diego Alves', 'diego@teste.com', '30', '30', '60'),
    ]
    rows = ''.join(
        f'''<tr data-userid="{uid}"><th class="user c0"><a href="https://mock.local/user/view.php?id={uid}&course=321">{name}</a></th><td class="c1">{email}</td><td class="grade c2" data-itemid="101">{a}</td><td class="grade c3" data-itemid="102">{b}</td><td class="grade c4" data-itemid="999">{total}</td></tr>'''
        for uid, name, email, a, b, total in users
    )
    paging = '<nav class="paging" aria-label="Paginação"><a rel="next" href="https://mock.local/grade/report/grader/index.php?id=321&page=1">Próxima</a></nav>' if page_number == 0 else '<nav class="paging" aria-label="Paginação"><a href="https://mock.local/grade/report/grader/index.php?id=321&page=0">Anterior</a></nav>'
    return f'''<!doctype html><html><head><title>Livro de notas</title></head><body class="course-321 path-grade-report-grader">
    <table class="gradestable grade-report-grader"><thead>
    <tr><th rowspan="2" class="header c0 user">Aluno</th><th rowspan="2" class="header c1">E-mail</th><th colspan="2">UC</th><th rowspan="2" class="header c4" data-itemid="999">Total do curso</th></tr>
    <tr><th class="header c2" data-itemid="101">Atividade A</th><th class="header c3" data-itemid="102">Atividade B</th></tr>
    </thead><tbody><tr class="range"><th>Faixa</th><td></td><td>0–30</td><td>0–30</td><td>0–100</td></tr>{rows}</tbody></table>{paging}</body></html>'''


def inject(page):
    page.evaluate('''() => {
      const store = {};
      window.chrome = {storage:{local:{get(keys,cb){const list=Array.isArray(keys)?keys:[keys];const out={};for(const key of list)if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];cb(out);},set(items,cb){Object.assign(store,items);if(cb)cb();},remove(keys,cb){for(const key of (Array.isArray(keys)?keys:[keys]))delete store[key];if(cb)cb();}}},runtime:{onMessage:{addListener(){}}}};
    }''')
    for name in ['namespace.js', 'utils.js', 'storage.js', 'adapters.js', 'collectors.js']:
        page.add_script_tag(path=str(ROOT / 'content' / name))


def main():
    page0 = grade_page(0)
    page1 = grade_page(1)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_content(COURSE_HTML)
        inject(page)
        page.evaluate('''({page0, page1}) => {
          window.fetch = async (input) => {
            const url = String(input);
            let body = '<html><body></body></html>';
            if (url.includes('/grade/report/grader/index.php')) body = /[?&]page=1(?:&|$)/.test(url) ? page1 : page0;
            return {ok: true, status: 200, url, text: async () => body};
          };
        }''', {'page0': page0, 'page1': page1})
        result = page.evaluate('''async () => {
          const adapter = new MAT.adapters.BaseAdapter();
          adapter.environment = 'Ambiente de teste';
          adapter.gradesUrl = id => `https://mock.local/grade/report/grader/index.php?id=${id}&perpage=2`;
          adapter.participantsUrl = id => `https://mock.local/user/index.php?id=${id}&perpage=500`;
          const output = await MAT.collectors.collectGradebookReport({
            adapter,
            course: {id:321,name:'Curso paginado',url:'https://mock.local/course/view.php?id=321',environment:'Ambiente de teste'},
            settings: {...MAT.storage.DEFAULT_SETTINGS, maxParticipants: 500, requestDelayMs: 0, requestTimeoutMs: 5000},
            onProgress() {}
          });
          return {
            students: output.gradebook.students.map(student => student.studentName),
            summary: output.gradebook.summary,
            meta: output.gradebook.meta,
            sourceUrls: output.gradebook.sourceUrls,
            status: output.gradebook.status,
            sources: output.sources.map(source => source.name)
          };
        }''')
        assert result['students'] == ['Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Alves'], result
        assert result['summary']['studentCount'] == 4, result
        assert result['meta']['pagesFetched'] == 2, result
        assert result['meta']['paginationFullyRead'] is True, result
        assert result['meta']['partial'] is False, result
        assert len(result['sourceUrls']) == 2, result
        assert result['status'] == 'completo', result
        assert any('página 2' in value for value in result['sources']), result
        print('gradebook_pagination_browser.py: OK', result['summary'])
        browser.close()


if __name__ == '__main__':
    main()
