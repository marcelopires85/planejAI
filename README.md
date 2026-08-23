# Planej.ai

O Planej.ai é uma aplicação web de planejamento financeiro pessoal que transforma dados simples da rotina do usuário em uma simulação prática de meta financeira. A proposta é ajudar a pessoa a entender se o objetivo é viável no prazo, quanto precisa economizar por mês e quais ajustes podem melhorar o resultado.

## O que o projeto faz

- Coleta informações financeiras do usuário em um formulário por etapas.
- Calcula indicadores principais da simulação, como economia mensal disponível.
- Gera um diagnóstico com IA, incluindo:
  - viabilidade da meta;
  - leitura do orçamento;
  - sugestões práticas de ajuste;
  - ideias de renda extra e investimento.
- Exibe resultados detalhados da simulação.
- Mantém histórico de simulações salvas para consulta posterior.
- Permite abrir uma simulação antiga e continuar a conversa com a IA no contexto daquele planejamento.

## Como executar a aplicação

Pré-requisitos:

- Node.js instalado
- npm instalado

Passos:

1. Instale as dependências com `npm install`
2. Execute o projeto em desenvolvimento com `npm run dev`
3. Abra a URL exibida no terminal (normalmente localhost)

Comandos úteis:

- Build de produção: `npm run build`
- Preview da build: `npm run preview`
- Lint: `npm run lint`

## Tecnologias usadas

- React 19
- TypeScript
- Vite
- React Router DOM
- Tailwind CSS
- Lucide React (ícones)
- React Loading Skeleton
- Integração com API Gemini para geração de insights

## Últimas duas melhorias implementadas

### 1) Histórico de simulações

- Página dedicada de histórico com layout responsivo.
- Exibição resumida de cada simulação:
  - nome da meta;
  - custo;
  - prazo;
  - economia mensal estimada.
- Ações por item:
  - ver detalhes;
  - excluir simulação.
- Persistência em localStorage.

### 2) Chat no resultado da simulação

- Campo de pergunta dentro do card de insights.
- Usuário pode fazer perguntas ilimitadas por simulação.
- Respostas da IA são exibidas no formato de conversa (Você e Resposta da IA).
- Auto-scroll quando uma nova resposta chega.
- Feedback de carregamento e erro.
- Histórico completo da conversa salvo em localStorage por simulação.

## Como testar o fluxo principal

1. Inicie a aplicação.
2. Clique em Nova Simulação.
3. Preencha todas as etapas do formulário.
4. Gere o resultado e valide:
   - cards com resumo financeiro;
   - insight inicial da IA.
5. No card de IA:
   - digite uma pergunta;
   - envie;
   - confirme loading, resposta e auto-scroll.
6. Vá para Histórico:
   - verifique a simulação recém-criada;
   - clique em Ver detalhes para voltar ao resultado com dados carregados;
   - faça novas perguntas e confirme que a conversa foi preservada;
   - teste excluir uma simulação.
7. Recarregue a página e confirme persistência do histórico e da conversa.

## O que foi aprendido durante o projeto

- Estruturar um fluxo completo de produto em React, da coleta de dados ao resultado com IA.
- Modelar estado e persistência local com segurança para dados legados e novas versões.
- Tratar indisponibilidade de IA com retries, fallback e mensagens amigáveis.
- Construir uma experiência responsiva com foco em clareza de informação financeira.
- Evoluir o produto com histórico e chat contextual sem perder consistência de navegação e UX.
- Identificar e resolver problemas de ciclo de renderização que impactam input e navegação.
