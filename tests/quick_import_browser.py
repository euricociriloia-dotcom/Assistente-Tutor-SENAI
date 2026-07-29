from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

HTML = '''<!doctype html><html><body><main role="main"><div class="navitem">Notas</div><form id="quickform"><table id="submissions"><tbody>
<tr><td class="username"><a>Ana Souza</a></td><td><input class="quickgrade" id="quickgrade_7" name="quickgrade_7" min="0" max="10" value=""></td><td><textarea class="quickgrade" id="quickgrade_comments_7"></textarea></td></tr>
</tbody></table></form></main></body></html>'''


def xlsx_buffer(rows):
    def cell(column, row, value, numeric=False):
        reference = f'{column}{row}'
        if numeric:
            return f'<c r="{reference}"><v>{escape(str(value))}</v></c>'
        return f'<c r="{reference}" t="inlineStr"><is><t>{escape(str(value))}</t></is></c>'

    sheet_rows = []
    for row_number, values in enumerate(rows, 1):
        cells = ''.join(cell(chr(65 + index), row_number, value, row_number > 1 and index == 0) for index, value in enumerate(values))
        sheet_rows.append(f'<row r="{row_number}">{cells}</row>')
    sheet = '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' + ''.join(sheet_rows) + '</sheetData></worksheet>'
    data = BytesIO()
    with ZipFile(data, 'w', ZIP_DEFLATED) as archive:
        archive.writestr('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')
        archive.writestr('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Planilha1" sheetId="1" r:id="rId1"/></sheets></workbook>')
        archive.writestr('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
        archive.writestr('xl/worksheets/sheet1.xml', sheet)
    return data.getvalue()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()
        page.route('https://ead.senai.br/**', lambda route: route.fulfill(status=200, content_type='text/html', body=HTML))
        page.goto('https://ead.senai.br/mod/assign/view.php?id=101&action=grading')
        page.add_style_tag(path=str(ROOT / 'content' / 'styles.css'))
        for name in ['namespace.js', 'utils.js', 'assisted-grading.js', 'quick-import.js']:
            page.add_script_tag(path=str(ROOT / 'content' / name))
        assert page.locator('#mat-quick-import-button').count() == 1
        page.locator('#mat-quick-import-button').click()
        assert page.locator('#mat-quick-import-panel').count() == 1
        prompt = page.locator('#mat-quick-import-prompt').input_value()
        assert 'nome;nota;feedback' in prompt, prompt
        assert 'nota de 0 a X' in prompt, prompt
        assert 'importação no Moodle' in prompt, prompt

        page.locator('#mat-quick-import-file').set_input_files({
            'name': 'duplicado.csv',
            'mimeType': 'text/csv',
            'buffer': 'student_id;nome;nota;feedback\n7;Ana Souza;8;Primeiro.\n7;Ana Souza;9;Duplicado.'.encode('utf-8')
        })
        page.locator('[data-preview]').click()
        assert 'Bloqueios: 2' in page.locator('#mat-quick-import-log').inner_text()
        assert 'O arquivo possui mais de uma linha para este aluno.' in page.locator('#mat-quick-import-preview').inner_text()
        page.locator('[data-apply]').click()
        assert page.locator('#quickgrade_7').input_value() == ''

        page.locator('#mat-quick-import-file').set_input_files({
            'name': 'fora_da_faixa.csv',
            'mimeType': 'text/csv',
            'buffer': 'student_id;nome;nota;feedback\n7;Ana Souza;11;Nao aplicar.'.encode('utf-8')
        })
        page.locator('[data-preview]').click()
        assert 'Nota acima do maximo 10.' in page.locator('#mat-quick-import-preview').inner_text()
        page.locator('[data-apply]').click()
        assert page.locator('#quickgrade_7').input_value() == ''

        page.locator('#mat-quick-import-file').set_input_files({
            'name': 'retorno.xlsx',
            'mimeType': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'buffer': xlsx_buffer([['student_id', 'nome', 'nota', 'feedback'], [7, 'Ana Souza', '8,5', 'Bom trabalho.']])
        })
        page.locator('[data-preview]').click()
        assert 'Bloqueios: 0' in page.locator('#mat-quick-import-log').inner_text()
        assert 'Ana Souza' in page.locator('#mat-quick-import-preview').inner_text()
        page.on('dialog', lambda dialog: dialog.accept())
        page.locator('[data-apply]').click()
        assert page.locator('#quickgrade_7').input_value() == '8.5'
        assert page.locator('#quickgrade_comments_7').input_value() == 'Bom trabalho.'
        assert 'Preenchidos: 1' in page.locator('#mat-quick-import-log').inner_text()
        page.locator('#mat-quick-import-panel').screenshot(path=str(ROOT / 'tests' / 'quick_import.png'))
        browser.close()
        print('quick_import_browser.py: OK')


if __name__ == '__main__':
    main()
