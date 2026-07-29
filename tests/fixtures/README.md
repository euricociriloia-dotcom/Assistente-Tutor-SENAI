# Fixtures de parser

Os arquivos deste diretorio usam somente nomes, e-mails, telefones e identificadores ficticios. Eles representam variacoes estruturais observadas nos relatorios Moodle sem reproduzir HTML ou dados de usuarios reais.

- `fieg_*`: marcacao em portugues, incluindo resumo, participantes e avaliacao.
- `ctm_*`: marcacao com cabecalhos e estados em ingles.
- `gradebook_*`: cabecalhos hierarquicos, paginacao, filtro de grupo e leitura vazia.
- `course_dynamic.html`: estrutura com atributos `data-*` usada por temas que montam secoes dinamicamente.

Qualquer nova fixture deve manter os dados anonimizados e declarar o caso de regressao que cobre no teste correspondente.
