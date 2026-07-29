from pathlib import Path
import importlib.util
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('smoke', ROOT/'tests'/'browser_smoke.py')
smoke=importlib.util.module_from_spec(spec); spec.loader.exec_module(smoke)

def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.set_content(smoke.COURSE_HTML)
    page.evaluate('''() => {const store={}; window.chrome={storage:{local:{get(keys,cb){const list=Array.isArray(keys)?keys:[keys];const out={};for(const key of list)if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];cb(out)},set(items,cb){Object.assign(store,items);if(cb)cb()},remove(keys,cb){for(const key of(Array.isArray(keys)?keys:[keys]))delete store[key];if(cb)cb()}}},runtime:{onMessage:{addListener(){}}}}}''')
    page.add_style_tag(path=str(ROOT/'content'/'styles.css'))
    for name in ['namespace.js','utils.js','storage.js','adapters.js','collectors.js','rules.js','exporters.js','communications.js','ui.js']:
      page.add_script_tag(path=str(ROOT/'content'/name))
    page.evaluate('''data => {window.fetch=async input=>{const url=String(input);let body='<html><body></body></html>';if(url.includes('/course/view.php'))body=data.course;if(url.includes('/user/index.php'))body=data.participants;if(url.includes('id=101')&&url.includes('action=grading'))body=data.gradingA;else if(url.includes('id=101'))body=data.assignA;if(url.includes('id=102')&&url.includes('action=grading'))body=data.gradingB;else if(url.includes('id=102'))body=data.assignB;if(url.includes('/grade/report/grader/'))body=data.grades;if(url.includes('/user/view.php?id=1'))body='<html><body><dl><dt>Telefone celular</dt><dd>(62) 99999-1111</dd></dl></body></html>';return {ok:true,status:200,url,text:async()=>body}}}''', {'course':smoke.COURSE_HTML,'participants':smoke.PARTICIPANTS_HTML,'assignA':smoke.ASSIGN_A,'assignB':smoke.ASSIGN_B,'gradingA':smoke.GRADING_A,'gradingB':smoke.GRADING_B,'grades':smoke.GRADES_HTML})
    page.evaluate('''async () => {const adapter=new MAT.adapters.BaseAdapter();adapter.environment='Teste';adapter.courseUrl=id=>`https://mock.local/course/view.php?id=${id}`;adapter.participantsUrl=id=>`https://mock.local/user/index.php?id=${id}`;adapter.gradesUrl=id=>`https://mock.local/grade/report/grader/index.php?id=${id}`;adapter.assignmentUrl=id=>`https://mock.local/mod/assign/view.php?id=${id}`;adapter.assignmentGradingUrl=id=>`https://mock.local/mod/assign/view.php?id=${id}&action=grading`;const settings={...MAT.storage.DEFAULT_SETTINGS,activeUcName:'Saúde e Segurança do Trabalho',activeUcSectionId:'section-1',analysisMode:'complete',requestDelayMs:0,requestTimeoutMs:5000};const course={id:123,name:'Operador de Processos Logísticos',url:'https://mock.local/course/view.php?id=123',environment:'Teste'};const snapshot=await MAT.collectors.collectSnapshot({adapter,course,settings,onProgress(){}});MAT.state.adapter=adapter;MAT.state.course=course;MAT.state.settings=settings;MAT.state.snapshot=snapshot;MAT.state.gradebook=snapshot.gradebook;MAT.state.actions=[];MAT.ui.makeLauncher();MAT.ui.makePanel();MAT.ui.openPanel();MAT.ui.setTab('alunos');const student=snapshot.students.find(s=>s.missingAssignments>0);document.querySelector(`[data-action="student-detail"][data-student-key="${student.key}"]`).click()}''')
    assert page.locator('[data-action="student-whatsapp"]').count()==1
    assert page.locator('[data-action="student-moodle-message"]').count()==1
    text=page.locator('#mat-detail').inner_text()
    assert 'Enviar pelo WhatsApp' in text and 'Mensagem no Moodle' in text
    page.locator('#mat-panel').screenshot(path=str(ROOT/'tests'/'communication_buttons.png'))
    print('communication_browser.py: OK')
    browser.close()
if __name__=='__main__': main()
