from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

HTML = '''<!doctype html><html><body class="course-123 editing"><main role="main"><button id="moodle-edit-control">Editar atividade</button><div class="course-content editing"><section class="section">Conteudo</section></div></main></body></html>'''


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto('https://ead.senai.br/course/view.php?id=123&edit=on')
        page.set_content(HTML)
        page.add_style_tag(path=str(ROOT / 'content' / 'styles.css'))
        page.evaluate('''() => {
          window.mutationObserverCalls = 0;
          const NativeMutationObserver = window.MutationObserver;
          window.MutationObserver = class extends NativeMutationObserver {
            constructor(callback) { window.mutationObserverCalls += 1; super(callback); }
          };
        }''')
        for name in ['namespace.js', 'utils.js', 'assisted-grading.js', 'quick-import.js']:
            page.add_script_tag(path=str(ROOT / 'content' / name))
        assert page.locator('#mat-quick-import-button').count() == 0
        assert page.evaluate('window.mutationObserverCalls') == 0

        page.add_script_tag(path=str(ROOT / 'content' / 'ui.js'))
        page.evaluate('''() => {
          window.chrome = { runtime: { onMessage: { addListener() {} } } };
          MAT.adapters = { createAdapter: () => ({
            environment: 'Moodle de teste',
            detectCourse: () => ({ id: 123, name: 'Curso de teste', url: location.href, host: location.hostname })
          }) };
          MAT.storage = { loadSettings: async () => ({ showFloatingButton: true, autoOpenPanel: false }) };
        }''')
        page.add_script_tag(path=str(ROOT / 'content' / 'main.js'))
        page.locator('#mat-launcher').wait_for()
        assert page.locator('#mat-panel').count() == 0
        assert not page.locator('body').evaluate("node => node.classList.contains('mat-assistant-page-open')")
        assert page.locator('#mat-launcher').get_attribute('aria-disabled') == 'true'
        assert page.locator('#moodle-edit-control').is_enabled()
        browser.close()
        print('edit_mode_browser.py: OK')


if __name__ == '__main__':
    main()
