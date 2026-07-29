# Guia de teste V2.8.2

## Preparacao

1. Carregue esta pasta como extensao descompactada no Chrome ou Edge.
2. Desative versoes anteriores da extensao.
3. Entre normalmente em `ead.fieg.com.br` e `ead.senai.br` com uma conta autorizada.
4. Separe um curso de teste com alunos, tarefas, notas, pelo menos uma nota zero e pelo menos uma ausencia de nota.
5. Compare sempre com os dados visiveis no Moodle; a extensao nao substitui essa revisao.

## Contexto e painel

1. Abra a pagina inicial de cada Moodle e confirme que o launcher aparece quando habilitado.
2. Abra o painel fora de um curso e confirme o texto `Pagina inicial do Moodle`, a analise desabilitada e o atalho Meus cursos.
3. Abra um curso, abra o painel e confirme que a analise inicia uma unica vez com progresso.
4. Em desktop com largura igual ou maior que 900 px, confirme que o painel reduz a area util do Moodle e que fechar restaura a pagina.
5. Em viewport menor que 900 px, confirme que o painel ocupa toda a largura sem empurrar a pagina.
6. Navegue pelas abas com Tab, setas, Home, End e Escape. Confirme que o foco fica visivel e retorna ao launcher ao fechar.

## Curso, UC e atividades

1. Em Curso e UC, confira nome, ID, URL, ambiente e data da ultima analise.
2. Confira secoes, estado atual, visibilidade, datas, inventario por tipo e links diretos.
3. Selecione uma UC, defina data final e atualize a analise.
4. Em Atividades, confira esperadas, entregues, corrigidas, pendentes e sem entrega contra o Moodle.
5. Confirme que uma tabela nao reconhecida ou pagina incompleta mostra `Verificar`, nunca zero pendencias confirmado.
6. Reproduza um conflito entre resumo zero e linha nao avaliada; a pendencia positiva deve prevalecer e aparecer no diagnostico.

## Alunos e comunicacao

1. Confira busca, filtro de risco, motivos, recomendacao e ficha individual.
2. Registre um acompanhamento e confirme que aparece no historico geral e na ficha do aluno.
3. Para um aluno com pendencia e telefone valido, abra WhatsApp e confirme que `wa.me` recebe o texto preenchido sem enviar mensagem.
4. Abra Mensagem no Moodle e confirme que somente o campo e preenchido. Nao clique em enviar durante o teste.
5. Confirme que telefone, rascunho, checklist, snapshot e historico de dois cursos distintos nao se misturam.

## Notas e fechamento

1. Gere CSV e Excel na aba Notas. Confirme uma linha por aluno, uma coluna por item e as abas Resumo e Notas.
2. Confira cabecalhos hierarquicos, categorias, Total do curso, nota zero, celula vazia, hifen, Sem nota e valor `-1`.
3. Em um relatorio com varias paginas, confirme todos os alunos e as URLs de origem no Diagnostico.
4. Aplique filtro de grupo ou recolha categoria e confirme aviso de relatorio parcial.
5. Em Fechamento, confirme bloqueio enquanto houver correcao pendente, leitura nao confirmada, relatorio parcial ou nota final ausente.

## Registro de release

Registre para cada execucao: data, host, navegador, viewport, curso de teste anonimo, resultado de cada roteiro, capturas anonimizadas e qualquer seletor Moodle que precise de ajuste.
