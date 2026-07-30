# 06. Especificação de interface e experiência

## 1. Launcher

- Posição fixa na borda direita, próximo ao canto inferior.
- Formato compacto, sem cobrir áreas críticas do Moodle.
- Expandir rótulo no hover/foco, sem depender somente do hover.
- Contador de prioridades altas/imediatas.
- `aria-label` e foco visível.
- Ocultar enquanto o painel está aberto.

## 2. Painel

### Desktop, largura mínima de 900 px

- Abrir pela direita.
- Largura responsiva entre aproximadamente 430 e 620 px.
- Reduzir a área útil do Moodle sem aplicar escala visual.
- Restaurar layout ao fechar.
- Não quebrar elementos `position: fixed` essenciais do Moodle.

### Tablet e celular

- Ocupar 100% da largura.
- Não empurrar a página.
- Cabeçalho e abas permanecem acessíveis.
- Tabelas usam rolagem horizontal ou cartões.

## 3. Cabeçalho

Mostrar:

- nome do assistente e versão;
- curso ou contexto atual;
- ambiente;
- indicador “Somente leitura”;
- última atualização;
- botão Atualizar análise;
- modo Rápido/Completo;
- abrir curso/Meus cursos;
- fechar.

## 4. Abas

Ordem:

1. Hoje
2. Curso e UC
3. Alunos
4. Atividades
5. Notas
6. Fechamento
7. Histórico
8. Diagnóstico

Em telas pequenas, permitir rolagem horizontal das abas.

## 5. Página Hoje

Priorizar:

- KPIs da UC;
- pendências críticas;
- fila de trabalho;
- atalhos de ação contextual.

Não duplicar o módulo completo de notas nesta aba.

## 6. Atividades

- Cartões de resumo global.
- Tabela/lista por atividade.
- Filtros claros.
- “Verificar” deve ter destaque diferente de “0”.
- Detalhe por aluno em overlay acessível.

## 7. Alunos

- Busca por nome/e-mail.
- Filtro por risco.
- Motivos visíveis, não apenas cor.
- Botões WhatsApp e Moodle apenas quando houver ação pertinente.
- Ficha com histórico.

## 8. Notas

- Botões de atualizar, baixar Excel, baixar CSV e abrir livro.
- Indicador completo/parcial.
- Avisos antes da tabela.
- Pesquisa e filtro por situação.
- Não esconder nota zero.
- Colunas preservam cabeçalhos hierárquicos.
- Células de nota usam verde claro para valor igual ou acima da média mínima configurada, amarelo para valor abaixo dela e vermelho claro para ausência de nota reconhecida. Cada célula deve expor o estado também em rótulo acessível.

## 9. Estados de tela

Toda página deve prever:

- carregando;
- sem curso;
- sem dados salvos;
- coleta concluída;
- coleta parcial;
- erro recuperável;
- informação não reconhecida;
- resultado vazio confirmado.

## 10. Acessibilidade

- Navegação por teclado.
- Foco contido e restaurado em overlays.
- Contraste WCAG AA sempre que possível.
- Não depender apenas de cor.
- Botões com nome acessível.
- Tabelas com cabeçalhos.
- Mensagens de progresso anunciáveis.
- Respeitar `prefers-reduced-motion`.

## 11. Linguagem

Tom profissional, direto e pedagógico. Evitar termos técnicos sem explicação. Não afirmar certeza quando a confiança for insuficiente.
