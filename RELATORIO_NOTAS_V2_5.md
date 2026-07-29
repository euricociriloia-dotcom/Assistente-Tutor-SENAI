# Relatório técnico do módulo de notas V2.5

## Escopo

O módulo foi criado para emitir um relatório completo das notas do curso aberto no Moodle e disponibilizar o download em formato compatível com Excel e em CSV.

## Fontes utilizadas

A leitura utiliza:

1. Livro de notas do curso.
2. Páginas adicionais do livro de notas, quando houver paginação.
3. Página de participantes, quando o e-mail não estiver disponível no livro de notas.
4. Página atualmente aberta, quando o usuário já estiver no livro de notas.

## Dados extraídos

- Identificação do aluno.
- E-mail.
- Perfil do Moodle.
- Nome de cada item de nota.
- Identificador do item, quando disponível.
- Categoria do item.
- Nota máxima.
- Valor exibido no Moodle.
- Total do curso.
- Itens com nota e sem nota.

## Regras de interpretação

- Nota zero é válida.
- Campo vazio não é convertido em zero.
- Valor `-1` representa ausência de nota.
- Hífen, Sem nota e Não avaliado representam ausência de nota.
- A extensão não recalcula o total.
- A situação final depende da coluna Total do curso.

## Cobertura

O coletor percorre até 50 páginas do livro de notas, respeitando o limite de participantes configurado. Os alunos são mesclados entre as páginas por identificador ou nome normalizado.

## Relatório parcial

A leitura é sinalizada como parcial quando houver:

- Grupo selecionado.
- Categorias possivelmente recolhidas.
- Página adicional não lida.
- Limite de participantes alcançado.
- Falha de reconhecimento da tabela.

## Arquivos gerados

### Excel

Formato SpreadsheetML compatível com Excel, extensão `.xls`.

Aba Resumo:

- Curso.
- Ambiente.
- Data da coleta.
- Situação da leitura.
- Quantidade de alunos.
- Quantidade de itens.
- Quantidade de células com e sem nota.
- Identificação do total do curso.
- Situação de grupos e categorias.

Aba Notas:

- Uma linha por aluno.
- Uma coluna por item de nota.
- Quantidade de itens com nota.
- Quantidade de itens sem nota.
- Situação final.
- URL do perfil.

### CSV

Arquivo UTF-8 com separador ponto e vírgula, adequado para abertura no Excel e processamento em outras ferramentas.

## Limitações conhecidas

A leitura depende da estrutura HTML entregue ao usuário autenticado. Temas, plugins, permissões, traduções e fórmulas personalizadas podem alterar o resultado. O comportamento adotado é conservador: quando a cobertura não puder ser confirmada, o relatório será marcado como parcial.
