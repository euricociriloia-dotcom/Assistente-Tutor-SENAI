from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / 'tests' / 'fixtures'


def fixture(name: str) -> str:
    return (FIXTURES / name).read_text(encoding='utf-8')


def inject(page):
    for name in ['namespace.js', 'utils.js', 'adapters.js']:
        page.add_script_tag(path=str(ROOT / 'content' / name))


def set_fixture(page, name: str):
    page.set_content(fixture(name))
    inject(page)


def evaluate(page, expression: str):
    return page.evaluate(expression)


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        set_fixture(page, 'fieg_participants.html')
        participants = evaluate(page, 'new MAT.adapters.BaseAdapter().extractParticipantRows(document).rows')
        assert len(participants) == 3, participants
        assert participants[0]['lastAccessDays'] == 8, participants
        assert participants[0]['name'] == 'Ana Exemplo', participants

        set_fixture(page, 'ctm_participants.html')
        ctm_participants = evaluate(page, 'new MAT.adapters.BaseAdapter().extractParticipantRows(document).rows')
        assert len(ctm_participants) == 2 and ctm_participants[0]['lastAccessDays'] == 9999, ctm_participants

        set_fixture(page, 'fieg_assignment.html')
        summary = evaluate(page, "new MAT.adapters.BaseAdapter().extractAssignmentSummary(document, { cmid: 501, name: 'Teste', dueText: '' })")
        assert summary['participants'] == 2 and summary['submitted'] == 1 and summary['needsGrading'] == 1, summary

        set_fixture(page, 'ctm_assignment.html')
        ctm_summary = evaluate(page, "new MAT.adapters.BaseAdapter().extractAssignmentSummary(document, { cmid: 601, name: 'Teste', dueText: '' })")
        assert ctm_summary['participants'] == 2 and ctm_summary['submitted'] == 2 and ctm_summary['needsGrading'] == 0, ctm_summary

        set_fixture(page, 'fieg_grading.html')
        grading = evaluate(page, "new MAT.adapters.BaseAdapter().extractAssignmentGradingRows(document, { cmid: 501, name: 'Teste', url: 'https://ead.fieg.com.br/mod/assign/view.php?id=501', gradingUrl: 'https://ead.fieg.com.br/mod/assign/view.php?id=501&action=grading' }).rows")
        assert grading[0]['requiresGrading'] is True, grading
        assert grading[1]['missing'] is True, grading
        assert grading[0]['name'] and 'gradeDisplay' in grading[0] and 'profileUrl' in grading[0], grading

        set_fixture(page, 'ctm_grading.html')
        ctm_rows = evaluate(page, "new MAT.adapters.BaseAdapter().extractAssignmentGradingRows(document, { cmid: 601, name: 'Teste', url: 'https://ead.senai.br/mod/assign/view.php?id=601', gradingUrl: 'https://ead.senai.br/mod/assign/view.php?id=601&action=grading' }).rows")
        assert ctm_rows[0]['grade'] == 0 and ctm_rows[0]['graded'] is True, ctm_rows
        assert ctm_rows[1]['unknown'] is True, ctm_rows

        set_fixture(page, 'feedback_grading.html')
        feedback_rows = evaluate(page, "new MAT.adapters.BaseAdapter().extractAssignmentGradingRows(document, { cmid: 701, name: 'Teste', url: 'https://ead.senai.br/mod/assign/view.php?id=701', gradingUrl: 'https://ead.senai.br/mod/assign/view.php?id=701&action=grading' }).rows")
        assert feedback_rows[0]['feedbackPresent'] is True and feedback_rows[0]['graded'] is True, feedback_rows
        assert feedback_rows[0]['requiresGrading'] is False, feedback_rows
        assert feedback_rows[0]['name'] == 'Clara Feedback', feedback_rows
        assert feedback_rows[1]['feedbackPresent'] is False and feedback_rows[1]['requiresGrading'] is True, feedback_rows

        set_fixture(page, 'gradebook_multilevel.html')
        gradebook = evaluate(page, "new MAT.adapters.BaseAdapter().extractGradebookReport(document, { id: 900, name: 'Fixture' })")
        assert len(gradebook['items']) == 3, gradebook
        assert gradebook['items'][0]['id'] == '501' and gradebook['items'][0]['path'], gradebook
        assert gradebook['students'][0]['grades']['item:501']['value'] == 0, gradebook
        assert gradebook['students'][1]['grades']['item:501']['value'] is None, gradebook

        set_fixture(page, 'gradebook_group_filter.html')
        filtered = evaluate(page, "new MAT.adapters.BaseAdapter().extractGradebookReport(document, { id: 903, name: 'Fixture' })")
        assert filtered['meta']['limitedByGroup'] is True, filtered

        set_fixture(page, 'course_dynamic.html')
        dynamic = evaluate(page, '(() => { const adapter = new MAT.adapters.BaseAdapter(); return { sections: adapter.extractSections(document), assignments: adapter.discoverAssignments(document) }; })()')
        assert len(dynamic['sections']) == 1 and len(dynamic['assignments']) == 1, dynamic
        assert dynamic['sections'][0]['title'] and isinstance(dynamic['sections'][0]['index'], int), dynamic

        set_fixture(page, 'table_empty.html')
        empty = evaluate(page, "new MAT.adapters.BaseAdapter().extractGradebookReport(document, { id: 999, name: 'Fixture' })")
        assert empty['meta']['partial'] is True, empty

        print('fixtures_browser.py: OK')
        browser.close()


if __name__ == '__main__':
    main()
