# Registro de validacao manual V2.8.2

Preencha um registro por combinacao de host, navegador e viewport. Nao registre
nomes, emails, telefones, IDs de alunos, URLs com dados pessoais ou capturas sem
anonimizacao.

## Identificacao da execucao

| Campo | Valor |
| --- | --- |
| Data e hora | |
| Responsavel | |
| Versao da extensao | 2.8.2 |
| Host | `ead.fieg.com.br` / `ead.senai.br` |
| Navegador e versao | Chrome / Edge |
| Viewport | Desktop / tablet / celular |
| Curso de teste anonimizado | |
| Tema, idioma e permissao Moodle | |

## Resultado por roteiro

Use `OK`, `Falhou`, `Nao aplicavel` ou `Bloqueado`. Descreva apenas dados
anonimizados e inclua o caminho de uma captura anonima quando houver falha.

| Item | Resultado | Evidencia ou observacao anonimizada |
| --- | --- | --- |
| Launcher visivel em pagina inicial (AC-001) | | |
| Painel sem curso, analise desabilitada e Meus cursos (AC-002) | | |
| Atualizacao unica ao abrir curso (AC-003) | | |
| Painel desktop empurra e restaura a pagina (AC-004) | | |
| Painel mobile ocupa a tela sem empurrar (AC-005) | | |
| Teclado, foco visivel e Escape | | |
| Curso, UC, secoes, datas e links diretos | | |
| Panorama de atividades confere com Moodle (AC-010) | | |
| Conflito de fontes preserva pendencia (AC-011) | | |
| Leitura insuficiente mostra Verificar (AC-012) | | |
| Nota zero preservada (AC-013) | | |
| Vazio, hifen, Sem nota e -1 nao viram zero (AC-014) | | |
| Paginacao consolida alunos e URLs de origem (AC-015) | | |
| Filtro de grupo ou cobertura incompleta marca parcial (AC-016) | | |
| WhatsApp abre texto sem enviar (AC-020) | | |
| Moodle apenas preenche mensagem, sem enviar (AC-021) | | |
| Dados de cursos e hosts distintos permanecem isolados (AC-030) | | |
| Fechamento bloqueia dados incompletos ou pendencias | | |
| Prompt visivel em Atividades > Detalhar > Preparar correcao com IA | | |
| Importacao CSV/XLSX mostra previa e nao salva o formulario Moodle | | |
| Importacao bloqueia aluno duplicado, ausente, ambiguo e nota fora da faixa | | |

## Decisao

| Campo | Valor |
| --- | --- |
| Resultado geral | Aprovado / Reprovado / Pendente |
| Defeitos ou ajustes necessarios | |
| Risco residual aceito | |
| Responsavel pela decisao | |
| Data | |

## Cobertura minima antes da release institucional

- Registre `OK` para Chrome e Edge em desktop nos dois hosts.
- Registre ao menos uma verificacao em tablet e celular por host, quando os
  dispositivos estiverem disponiveis.
- Anexe somente evidencias anonimizadas e registre seletor, tema ou permissao
  quando uma estrutura Moodle nao for reconhecida.
