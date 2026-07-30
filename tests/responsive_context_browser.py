from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def inject(page):
    page.set_content('<!doctype html><html><body><main>Conteudo Moodle</main></body></html>')
    page.add_style_tag(path=str(ROOT / 'content' / 'styles.css'))
    page.evaluate('''() => {
      const store = {};
      window.chrome = {storage:{local:{get(keys,cb){const list=Array.isArray(keys)?keys:[keys];const out={};for(const key of list)if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];cb(out);},set(items,cb){Object.assign(store,items);if(cb)cb();},remove(keys,cb){for(const key of(Array.isArray(keys)?keys:[keys]))delete store[key];if(cb)cb();}}},runtime:{onMessage:{addListener(){}}}};
    }''')
    for name in ['namespace.js', 'utils.js', 'ui.js']:
        page.add_script_tag(path=str(ROOT / 'content' / name))
    return page.evaluate('''() => {
      MAT.state.settings = {analysisMode:'complete',maxAssignments:50,maxParticipants:500,requestConcurrency:2,requestDelayMs:0,requestTimeoutMs:5000,noAccessAttentionDays:7,noAccessHighDays:10,noAccessImmediateDays:15,minimumGrade:60,recoveryMin:40,recoveryMax:59.99,closingWarningDays:7,showFloatingButton:true,autoOpenPanel:false,activeUcName:'',activeUcSectionId:'',activeUcEndDate:''};
      MAT.state.course = null;
      MAT.state.adapter = {environment:'Moodle de teste',gradesUrl:id=>`https://ead.senai.br/grade/report/grader/index.php?id=${id}`};
      MAT.ui.makeLauncher();
      MAT.ui.makePanel();
      MAT.ui.openPanel();
      const panel = document.getElementById('mat-panel');
      const emptyAction = document.querySelector('[data-view="hoje"] [data-action]')?.dataset.action;
      return {title:document.getElementById('mat-panel-title').textContent,refreshDisabled:document.getElementById('mat-refresh').disabled,openCourse:document.getElementById('mat-open-course').textContent,emptyAction,panelWidth:panel.getBoundingClientRect().width,panelRight:panel.getBoundingClientRect().right,bodyOpen:document.body.classList.contains('mat-assistant-page-open')};
    }''')


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        desktop = inject(page)
        assert desktop['title'] == 'Página inicial do Moodle', desktop
        assert desktop['refreshDisabled'] is True and desktop['openCourse'] == 'Meus cursos', desktop
        assert desktop['emptyAction'] == 'open-my-courses', desktop
        assert 430 <= desktop['panelWidth'] <= 620 and round(desktop['panelRight']) == 1280, desktop
        assert desktop['bodyOpen'] is True, desktop

        page.evaluate('''() => {
          window.matRefreshCalls = 0;
          MAT.main = {refreshAnalysis(){ window.matRefreshCalls += 1; }, isSnapshotFresh(){ return false; }};
          MAT.state.course = {id: 44, name: 'Curso de teste', url: 'https://ead.senai.br/course/view.php?id=44', environment: 'Moodle de teste'};
          MAT.ui.closePanel();
          MAT.ui.openPanel({refresh:true});
        }''')
        page.wait_for_timeout(180)
        assert page.evaluate('window.matRefreshCalls') == 1

        page.evaluate('''() => {
          MAT.main.isSnapshotFresh = () => true;
          MAT.ui.closePanel();
          MAT.ui.openPanel({refresh:true});
        }''')
        page.wait_for_timeout(180)
        assert page.evaluate('window.matRefreshCalls') == 1

        page.set_viewport_size({'width': 390, 'height': 844})
        mobile = page.evaluate('''() => {
          const panel = document.getElementById('mat-panel');
          const style = getComputedStyle(document.body);
          return {panelWidth:panel.getBoundingClientRect().width,viewport:window.innerWidth,marginRight:style.marginRight};
        }''')
        assert round(mobile['panelWidth']) == mobile['viewport'] == 390, mobile
        assert mobile['marginRight'] == '0px', mobile

        page.emulate_media(reduced_motion='reduce')
        reduced = page.locator('#mat-panel').evaluate("node => getComputedStyle(node).transitionDuration")
        assert reduced == '0s', reduced
        page.keyboard.press('Escape')
        assert page.locator('#mat-panel').evaluate("node => !node.classList.contains('mat-open')")
        assert page.locator('#mat-launcher').evaluate("node => document.activeElement === node")
        print('responsive_context_browser.py: OK')
        browser.close()


if __name__ == '__main__':
    main()
