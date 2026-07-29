# Relatório de correção do falso negativo de avaliação

## Ocorrência

A versão anterior informou que uma atividade não precisava de avaliação. Ao abrir a atividade no Moodle, havia entrega aguardando correção.

## Causas identificadas no código

### 1. Campo de nota vazio interpretado como zero

A função de conversão removia caracteres e aplicava `Number` ao texto vazio. Em JavaScript, `Number('')` resulta em zero. Como a lógica considerava qualquer número como nota lançada, uma célula vazia podia ser classificada como corrigida.

### 2. Valor -1 tratado como nota

Alguns formulários e seletores usam o valor interno -1 para representar ausência de nota. A versão anterior aceitava esse valor como número válido.

### 3. Ausência de tabela convertida em zero

Quando a tabela de avaliação não era reconhecida, o cálculo utilizava zero como valor padrão. Isso não distinguia:

- zero comprovado;
- informação indisponível;
- tabela carregada dinamicamente;
- tabela parcial ou filtrada.

### 4. Falta de reconciliação entre fontes

O resumo da atividade e a tabela de avaliação podiam apresentar números diferentes. Não havia uma regra conservadora para preservar a pendência positiva.

## Correções implementadas

- Texto vazio, hífen, Sem nota e valor -1 passam a representar ausência de nota.
- Nota real igual a zero permanece válida.
- Status Não avaliado, Not graded, Needs grading e equivalentes passam a indicar pendência.
- A contagem positiva mais alta entre as fontes prevalece.
- Divergências são registradas no diagnóstico.
- Zero somente é confirmado com evidência suficiente.
- Tabela incompleta, não reconhecida ou filtrada não gera conclusão automática.
- O sistema mostra Verificar quando não há confirmação.
- A página de avaliação aberta no navegador pode ser usada como fonte viva.
- O checklist de fechamento exige confirmação de todas as atividades.

## Estratégia adotada

A nova lógica prefere falso alerta de conferência a falso resultado de conclusão. Em outras palavras, quando existe dúvida, o tutor é orientado a verificar. O sistema não afirma que está tudo corrigido sem evidência.

## Teste de regressão

O teste automatizado simula o seguinte cenário:

- Resumo informa zero pendências.
- Um aluno possui entrega enviada.
- A nota está em branco.
- A tabela mostra que a avaliação não foi realizada.

Resultado esperado e obtido:

- Uma correção pendente é identificada.
- A divergência é registrada.
- O aluno não é considerado corrigido.
- O panorama geral mantém a pendência.

## Validação ainda necessária

A correção foi validada em páginas Moodle simuladas. Para confirmar compatibilidade integral, é necessário testar nos dois ambientes reais, especialmente em atividades com:

- grupos;
- paginação;
- entrega em grupo;
- rascunho;
- tentativa reaberta;
- rubrica;
- plugins de envio;
- tabelas carregadas por JavaScript;
- tema personalizado.
