# Relatório de qualidade da versão 2.4

## Escopo validado

A validação cobriu o novo módulo de Relatório de Notas e a regressão das funções de atividades, alunos, risco e fechamento da UC.

## Verificações realizadas

1. Validação do `manifest.json`.
2. Verificação de sintaxe de todos os arquivos JavaScript.
3. Testes unitários das funções de notas, datas e regras de risco.
4. Teste da leitura de cabeçalho com duas linhas e categorias.
5. Teste de identificação de três itens de nota.
6. Teste de identificação do Total do curso.
7. Teste de nota decimal com vírgula.
8. Teste de nota real igual a zero.
9. Teste de campo sem nota representado por hífen.
10. Teste de valor interno `-1` como ausência de nota.
11. Teste de exportação CSV.
12. Teste de exportação compatível com Excel.
13. Verificação das abas Resumo e Notas no arquivo Excel.
14. Verificação das colunas de itens com nota e sem nota.
15. Teste de paginação com duas páginas do livro de notas.
16. Mesclagem de quatro alunos entre páginas sem duplicidade.
17. Teste de leitura completa da paginação.
18. Teste de renderização da aba Notas em navegador Chromium.
19. Teste de regressão do panorama de atividades e correções.
20. Verificação das permissões restritas aos dois domínios Moodle.
21. Verificação de ausência de senhas, tokens e bibliotecas remotas.

## Resultado do cenário de notas

- 3 alunos reconhecidos.
- 3 itens de nota reconhecidos.
- 7 células com nota.
- 2 células sem nota.
- Nota zero preservada.
- Valor `-1` tratado como ausência de nota.
- Total do curso reconhecido para os 3 alunos.
- Arquivo CSV gerado.
- Arquivo Excel gerado com as abas Resumo e Notas.

## Resultado do cenário de paginação

- 2 páginas lidas.
- 4 alunos consolidados.
- 3 itens de nota consolidados.
- 11 células com nota.
- 1 célula sem nota.
- Paginação marcada como totalmente lida.
- Relatório não marcado como parcial após a leitura completa.

## Resultado da regressão de atividades

- 3 itens na UC.
- 2 tarefas avaliativas.
- 4 entregas esperadas.
- 3 entregas realizadas.
- 2 entregas corrigidas.
- 1 correção pendente.
- 1 aluno sem entrega.
- Nenhuma fonte simulada apresentou erro.

## Limite da validação

Os testes automatizados utilizam páginas Moodle simuladas. A validação definitiva deve comparar o relatório com o livro de notas dos dois ambientes reais. Tema, versão, plugins, permissões, categorias recolhidas, filtros de grupo e formatos personalizados podem alterar a estrutura entregue à extensão.

A versão 2.4 sinaliza leitura parcial quando identifica limitações. Esse comportamento reduz o risco de apresentar como completo um relatório cuja cobertura não pôde ser confirmada.
