from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

COURSE_HTML = '''<!doctype html><html><head><title>Curso Teste</title></head><body class="course-123 path-course">
<div class="page-header-headings"><h1>Operador de Processos Logísticos</h1></div>
<ul class="topics"><li class="section" id="section-1"><h3 class="sectionname">Saúde e Segurança do Trabalho</h3>
<div class="activity-item modtype_assign" data-activityname="Superação A"><a href="https://mock.local/mod/assign/view.php?id=101"><span class="instancename">Superação A</span></a></div>
<div class="activity-item modtype_assign" data-activityname="Superação B"><a href="https://mock.local/mod/assign/view.php?id=102"><span class="instancename">Superação B</span></a></div>
<div class="activity-item modtype_resource" data-activityname="Material de apoio"><a href="https://mock.local/mod/resource/view.php?id=103"><span class="instancename">Material de apoio</span></a></div>
</li></ul></body></html>'''

PARTICIPANTS_HTML = '''<!doctype html><html><body class="course-123"><table><thead><tr><th>Nome completo</th><th>E-mail</th><th>Papéis</th><th>Último acesso ao curso</th></tr></thead><tbody>
<tr><td><a href="https://mock.local/user/view.php?id=1&course=123">Ana Souza</a></td><td>ana@teste.com</td><td>Estudante</td><td>12 dias</td></tr>
<tr><td><a href="https://mock.local/user/view.php?id=2&course=123">Bruno Lima</a></td><td>bruno@teste.com</td><td>Estudante</td><td>2 dias</td></tr>
<tr><td><a href="https://mock.local/user/view.php?id=9&course=123">Tutor Teste</a></td><td>tutor@teste.com</td><td>Tutor</td><td>Hoje</td></tr>
</tbody></table></body></html>'''

ASSIGN_A = '''<!doctype html><html><body><table><tbody><tr><th>Data de entrega</th><td>30/07/2026 23:59</td></tr><tr><th>Participantes</th><td>2</td></tr><tr><th>Entregas enviadas</th><td>1</td></tr><tr><th>Necessita de avaliação</th><td>1</td></tr></tbody></table><a href="https://mock.local/mod/assign/view.php?id=101&action=grading">Ver entregas</a></body></html>'''
ASSIGN_B = '''<!doctype html><html><body><table><tbody><tr><th>Data de entrega</th><td>05/08/2026 23:59</td></tr><tr><th>Participantes</th><td>2</td></tr><tr><th>Entregas enviadas</th><td>2</td></tr><tr><th>Necessita de avaliação</th><td>0</td></tr></tbody></table><a href="https://mock.local/mod/assign/view.php?id=102&action=grading">Ver entregas</a></body></html>'''

GRADING_A = '''<!doctype html><html><body><table class="gradingtable"><thead><tr><th>Nome completo</th><th>Status</th><th>Nota</th><th>Última modificação</th><th>Envios de arquivo</th></tr></thead><tbody>
<tr><td><a href="https://mock.local/user/view.php?id=1&course=123">Ana Souza</a></td><td>Nenhuma entrega</td><td><select><option value="-1" selected>Sem nota</option></select></td><td>-</td><td></td></tr>
<tr><td><a href="https://mock.local/user/view.php?id=2&course=123">Bruno Lima</a></td><td>Enviado para avaliação</td><td><input value=""></td><td>27/07/2026 10:00</td><td><a href="https://mock.local/pluginfile.php/a.pdf">a.pdf</a></td></tr>
</tbody></table></body></html>'''
GRADING_B = '''<!doctype html><html><body><table class="gradingtable"><thead><tr><th>Nome completo</th><th>Status</th><th>Nota</th><th>Última modificação</th><th>Envios de arquivo</th></tr></thead><tbody>
<tr><td><a href="https://mock.local/user/view.php?id=1&course=123">Ana Souza</a></td><td>Avaliado</td><td>25</td><td>27/07/2026</td><td><a href="https://mock.local/pluginfile.php/b.pdf">b.pdf</a></td></tr>
<tr><td><a href="https://mock.local/user/view.php?id=2&course=123">Bruno Lima</a></td><td>Avaliado</td><td>28</td><td>27/07/2026</td><td><a href="https://mock.local/pluginfile.php/c.pdf">c.pdf</a></td></tr>
</tbody></table></body></html>'''

GRADES_HTML = '''<!doctype html><html><body class="course-123"><table class="gradestable grade-report-grader"><thead><tr><th rowspan="2" class="c0 user">Aluno</th><th rowspan="2" class="c1">E-mail</th><th colspan="2">UC SST</th><th rowspan="2" class="c4" data-itemid="999">Total do curso</th></tr><tr><th class="c2" data-itemid="101">Superação A</th><th class="c3" data-itemid="102">Superação B</th></tr></thead><tbody>
<tr class="range"><th>Faixa</th><td></td><td>0–30</td><td>0–30</td><td>0–100</td></tr>
<tr data-userid="1"><th class="user c0"><a href="https://mock.local/user/view.php?id=1&course=123">Ana Souza</a></th><td class="c1">ana@teste.com</td><td class="grade c2" data-itemid="101">23</td><td class="grade c3" data-itemid="102">25</td><td class="grade c4" data-itemid="999">48</td></tr>
<tr data-userid="2"><th class="user c0"><a href="https://mock.local/user/view.php?id=2&course=123">Bruno Lima</a></th><td class="c1">bruno@teste.com</td><td class="grade c2" data-itemid="101">30</td><td class="grade c3" data-itemid="102">28</td><td class="grade c4" data-itemid="999">72</td></tr>
</tbody></table></body></html>'''


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_content(COURSE_HTML)
        page.evaluate('''() => {
          const store = {};
          window.chrome = {storage:{local:{get(keys,cb){const list=Array.isArray(keys)?keys:[keys];const out={};for(const key of list)if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];cb(out);},set(items,cb){Object.assign(store,items);if(cb)cb();},remove(keys,cb){for(const key of(Array.isArray(keys)?keys:[keys]))delete store[key];if(cb)cb();}}},runtime:{onMessage:{addListener(){}}}};
        }''')
        page.add_style_tag(path=str(ROOT / 'content/styles.css'))
        for name in ['namespace.js','utils.js','storage.js','adapters.js','collectors.js','rules.js','exporters.js','assisted-grading.js','communications.js','ui.js']:
            page.add_script_tag(path=str(ROOT / 'content' / name))
        page.evaluate('''data => {window.fetch=async input=>{const url=String(input);let body='<html><body></body></html>';if(url.includes('/course/view.php'))body=data.course;if(url.includes('/user/index.php'))body=data.participants;if(url.includes('id=101')&&url.includes('action=grading'))body=data.gradingA;else if(url.includes('id=101'))body=data.assignA;if(url.includes('id=102')&&url.includes('action=grading'))body=data.gradingB;else if(url.includes('id=102'))body=data.assignB;if(url.includes('/grade/report/grader/'))body=data.grades;return {ok:true,status:200,url,text:async()=>body};};}''', {
            'course': COURSE_HTML, 'participants': PARTICIPANTS_HTML, 'assignA': ASSIGN_A, 'assignB': ASSIGN_B,
            'gradingA': GRADING_A, 'gradingB': GRADING_B, 'grades': GRADES_HTML
        })
        result = page.evaluate('''async () => {
          const adapter=new MAT.adapters.BaseAdapter();adapter.environment='Teste';adapter.courseUrl=id=>`https://mock.local/course/view.php?id=${id}`;adapter.participantsUrl=id=>`https://mock.local/user/index.php?id=${id}`;adapter.gradesUrl=id=>`https://mock.local/grade/report/grader/index.php?id=${id}`;adapter.assignmentUrl=id=>`https://mock.local/mod/assign/view.php?id=${id}`;adapter.assignmentGradingUrl=id=>`https://mock.local/mod/assign/view.php?id=${id}&action=grading`;
          const settings={...MAT.storage.DEFAULT_SETTINGS,activeUcName:'Saúde e Segurança do Trabalho',activeUcSectionId:'section-1',analysisMode:'complete',requestDelayMs:0,requestTimeoutMs:5000};
          const course={id:123,name:'Operador de Processos Logísticos',url:'https://mock.local/course/view.php?id=123',environment:'Teste'};
          const snapshot=await MAT.collectors.collectSnapshot({adapter,course,settings,onProgress(){}});
          MAT.state.adapter=adapter;MAT.state.course=course;MAT.state.settings=settings;MAT.state.snapshot=snapshot;MAT.state.gradebook=snapshot.gradebook;MAT.state.actions=[];
          MAT.ui.makeLauncher();MAT.ui.makePanel();MAT.ui.openPanel();MAT.ui.setTab('hoje');
          const homeText=document.querySelector('[data-view="hoje"]').innerText;
          MAT.ui.setTab('curso');
          const courseText=document.querySelector('[data-view="curso"]').innerText;
          MAT.ui.setTab('notas');
          const notesText=document.querySelector('[data-view="notas"]').innerText;
          MAT.ui.setTab('correcoes');
          document.querySelector('[data-view="correcoes"] [data-action="assignment-detail"]').click();
          const assistedButton=document.querySelector('#mat-detail [data-action="download-ai-package"]');
          const assistedText=document.getElementById('mat-detail').innerText;
          document.querySelector('#mat-detail [data-close-detail]').click();
          document.querySelectorAll('[data-view="correcoes"] [data-action="assignment-detail"]')[1].click();
          const blocked=document.querySelector('.mat-assisted-grading-blocked');
          const blockedColumns=getComputedStyle(blocked).gridTemplateColumns.split(' ').filter(Boolean).length;
          const assistedPrompt=document.getElementById('mat-assisted-grading-prompt')?.value || '';
          return {summary:snapshot.summary,panorama:snapshot.activityPanorama.metrics,gradebook:snapshot.gradebook.summary,student:snapshot.students[0],source:snapshot.sources[0],homeText,courseText,notesText,assistedText,assistedPrompt,assistedAction:assistedButton?.dataset.action,blockedColumns,panelRole:document.getElementById('mat-panel').getAttribute('role'),tabRole:document.getElementById('mat-tabs').getAttribute('role'),activeTab:document.querySelector('#mat-tabs [aria-selected="true"]').dataset.tab};
        }''')
        assert result['summary']['students'] == 2, result
        assert result['panorama']['evaluativeActivities'] == 2, result
        assert result['panorama']['pendingGrading'] == 1, result
        assert result['gradebook']['itemCount'] == 3, result
        assert result['source']['type'] == 'page' and result['source']['observedAt'], result['source']
        assert 'roles' in result['student'] and 'deliveredAssignments' in result['student'] and result['student']['gradeTotalDisplay'], result['student']
        assert 'Relatório de notas' not in result['homeText'], result['homeText']
        assert 'ID section-1' in result['courseText'], result['courseText']
        assert 'Relatório de notas do curso' in result['notesText'], result['notesText']
        assert 'Baixar Excel' in result['notesText'], result['notesText']
        assert result['panelRole'] == 'dialog' and result['tabRole'] == 'tablist', result
        assert 'Preparar corre' in result['assistedText'], result['assistedText']
        assert 'nome;nota;feedback' in result['assistedPrompt'], result['assistedPrompt']
        assert result['assistedAction'] == 'download-ai-package', result
        assert result['blockedColumns'] == 1, result
        assert result['activeTab'] == 'correcoes', result
        page.keyboard.press('Escape')
        assert page.locator('#mat-detail-overlay').evaluate("node => !node.classList.contains('mat-visible')")
        page.evaluate("MAT.ui.setTab('notas')")
        page.locator('#mat-tab-notas').press('ArrowLeft')
        assert page.locator('#mat-tab-correcoes').get_attribute('aria-selected') == 'true'
        page.keyboard.press('Escape')
        assert page.locator('#mat-panel').evaluate("node => !node.classList.contains('mat-open')")
        page.locator('#mat-panel').screenshot(path=str(ROOT / 'tests' / 'browser_smoke.png'))
        print('browser_smoke.py: OK', result['summary'])
        browser.close()

if __name__ == '__main__':
    main()
