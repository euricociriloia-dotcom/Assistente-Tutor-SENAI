# 05. Regras de negócio

## 1. Valores padrão configuráveis

| Regra | Padrão |
|---|---:|
| Atenção por falta de acesso | 7 dias |
| Risco alto por falta de acesso | 10 dias |
| Ação imediata por falta de acesso | 15 dias |
| Média mínima | 60 |
| Faixa de recuperação | 40 a 59,99 |
| Alerta de fechamento | 7 dias |

## 2. Nota

- `0` é nota válida.
- `null` significa sem nota reconhecida.
- `-1` não é nota.
- Campo vazio, hífen, traço, “Sem nota”, “Não avaliado”, “Not graded” e equivalentes são ausência de nota.
- Não somar nem recalcular notas para substituir fórmula do Moodle.

## 3. Métricas de atividade

Quando linhas individuais estão disponíveis:

```text
esperadas = alunos elegíveis reconhecidos
entregues = linhas com entrega confirmada
corrigidas = entregas com avaliação confirmada
falta corrigir = entregues - corrigidas, nunca menor que zero
sem entrega = esperadas - entregues, nunca menor que zero
```

Se `esperadas` não é conhecida, métricas derivadas devem usar `null` e não zero.

Um comentário de feedback preenchido na linha individual de avaliação é evidência de correção concluída, inclusive se o status textual ainda informar “Não avaliado” ou a nota ainda não estiver visível. Cabeçalho da coluna, valor vazio, hífen e equivalentes não contam como feedback.

Quando o resumo da atividade informar participantes, esse valor representa os alunos elegíveis da tarefa e prevalece sobre o total geral de participantes do curso. A quantidade de linhas individuais pode elevar esse total apenas quando for maior, pois indica cobertura adicional observada.

## 4. Confirmação de zero pendências

`pendingKnown = true` somente quando:

- há linhas individuais suficientes ou evidência equivalente confiável;
- cobertura está completa;
- não há linhas desconhecidas relevantes;
- nenhuma fonte registra pendência;
- paginação e grupo não limitam a leitura.

Caso contrário:

```text
pending = 0 ou null conforme dado bruto
pendingKnown = false
pendingDisplay = "Verificar"
complete = false
```

## 5. Conflito entre fontes

- Pendência positiva vence zero de resumo.
- Linha não avaliada vence indicador global de concluído.
- Conflito deve ser registrado no diagnóstico.
- Não descartar a fonte divergente.

## 6. Risco do aluno

### Ação imediata

Pode ser acionada por combinação grave, como:

- 15 ou mais dias sem acesso;
- múltiplas atividades ausentes;
- nota abaixo de 40;
- UC próxima do fechamento com pendências relevantes.

### Risco alto

- 10 ou mais dias sem acesso;
- nota entre 40 e 59,99, exigindo recuperação;
- atividade obrigatória não entregue com prazo crítico;
- pendências múltiplas.

### Atenção

- 7 ou mais dias sem acesso;
- uma pendência isolada;
- leitura acadêmica que precisa de conferência.

### Regular

Sem evidência de pendência nas fontes lidas.

A classificação deve explicar todos os fatores utilizados.

## 7. Ação recomendada

Prioridade sugerida:

1. Regularizar acesso/contato.
2. Orientar entrega ausente.
3. Corrigir atividade enviada.
4. Conferir nota e feedback.
5. Encaminhar recuperação.
6. Conferir fechamento da UC.
7. Registrar ação e retorno.

## 8. Comunicação

A mensagem deve incluir somente pendências confirmadas. Incerteza pode ser descrita como necessidade de conferência, nunca como acusação ao aluno.

Modelo base:

```text
Olá, <primeiro nome>, tudo bem? Ao acompanhar sua participação no curso <curso>, identifiquei a seguinte pendência na <UC>: <resumo>. Acesse o AVA para verificar e regularizar a situação. Caso tenha alguma dificuldade, responda esta mensagem para que possamos orientar você.
```

## 9. Fechamento

Uma UC não pode aparecer como pronta para fechamento se houver:

- entrega sem correção;
- atividade com leitura não confirmada;
- aluno sem entrega ainda não tratado;
- aluno em recuperação não tratado;
- nota final ausente;
- feedback obrigatório pendente;
- checklist incompleto.
