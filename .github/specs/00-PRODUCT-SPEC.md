# 00. Especificação do produto

## 1. Nome

**Assistente EaD SENAI**

## 2. Problema

O tutor precisa navegar por diferentes páginas do Moodle para descobrir o que deve fazer, quais atividades aguardam correção, quais alunos não entregaram, quem está sem acesso, quais notas estão abaixo da média e o que falta para fechar uma Unidade Curricular. Essa busca manual gera atraso, inconsistência e dependência de memória individual.

## 3. Visão do produto

Criar uma central lateral dentro do Moodle que:

- leia dados autorizados e visíveis ao tutor;
- organize o panorama do curso e da UC;
- identifique pendências e incertezas;
- recomende a próxima ação;
- facilite comunicação e registro;
- gere relatórios de notas;
- apoie o fechamento da UC;
- nunca substitua a validação humana em decisões acadêmicas.

## 4. Usuários

### Tutor

Usuário principal. Corrige atividades, acompanha alunos, registra feedback, comunica pendências, confere notas e fecha UCs.

### Monitor

Escopo futuro. Acompanha acessos, entregas, comunicação e suporte operacional, sem assumir decisões acadêmicas exclusivas do tutor.

### Coordenação

Escopo futuro. Visualiza cursos, tutores, riscos, atrasos, substituições e indicadores consolidados.

## 5. Ambientes suportados

- Moodle Goiás: `ead.fieg.com.br`
- Moodle CTM GO: `ead.senai.br`
- Chrome e Microsoft Edge baseados em Chromium.
- Manifest V3.

## 6. Princípios do produto

1. **Ação, não atalho:** cada informação deve orientar o tutor sobre o que fazer.
2. **Conservador por padrão:** dado não confirmado não pode virar zero ou conclusão positiva.
3. **Transparência:** mostrar fonte, cobertura, confiança, data e avisos.
4. **Revisão humana:** notas, mensagens e decisões permanecem sob controle do tutor.
5. **Curso atual:** evitar varreduras globais pesadas; analisar o contexto aberto.
6. **Dados locais:** persistir somente o necessário no navegador, separado por ambiente e curso.
7. **Acessibilidade:** teclado, foco, contraste, rótulos e leitura em telas menores.

## 7. Escopo atual

- Botão lateral sempre visível nos domínios suportados.
- Painel lateral responsivo.
- Detecção de curso quando possível.
- Atualização automática ao abrir dentro de curso.
- Configuração de UC por curso.
- Panorama de atividades e recursos.
- Entregas esperadas, realizadas, corrigidas, pendentes e ausentes.
- Tratamento seguro de correções não confirmadas.
- Lista e ficha de alunos.
- Classificação de risco e ação recomendada.
- Relatório completo de notas em Excel e CSV.
- Comunicação preparada via WhatsApp e Moodle.
- Checklist de fechamento.
- Histórico local.
- Diagnóstico técnico.

## 8. Fora do escopo atual

- Enviar mensagem sem revisão.
- Alterar nota automaticamente.
- Corrigir atividade automaticamente sem revisão humana.
- Criar ou excluir cursos, usuários ou inscrições.
- Capturar credenciais ou tokens.
- Sincronizar dados com servidor externo.
- Garantir compatibilidade com qualquer plugin Moodle sem adaptação.
- Dashboard consolidado de todos os cursos.

## 9. Resultado esperado

O tutor deve conseguir abrir o assistente e, em poucos segundos, responder:

- Qual curso e UC estou acompanhando?
- Quantas atividades existem?
- Quantas entregas eram esperadas?
- Quantas foram realizadas?
- Quantas foram corrigidas?
- Quantas ainda precisam de correção?
- Quais alunos precisam de contato?
- Quais notas exigem atenção?
- O que falta para fechar a UC?
- Qual é a próxima ação recomendada?
