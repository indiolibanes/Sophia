# Prompt para o Work — Sophia: bootstrap e extração segura R0

## Contexto

Repositórios: `indiolibanes/sophia` (**privado**, novo) e `indiolibanes/portfolio` (**público**, Astro 7 + Three.js). A missão é tornar a Sophia independente sem quebrar o Horologiarius. Este documento foi preparado com informações históricas e verificações pontuais; **não presuma acesso aos anexos de conversas anteriores nem reconstitua binários a partir da memória**.

Este repositório Sophia contém, inicialmente, README, diretrizes e inventário. Os componentes e os testes de produção ainda estão no portfólio. Trate a presente tarefa como **planejamento, preflight e primeira migração mínima**, não um rewrite.

## Restrições inegociáveis

1. Criar **PR draft** isolado em `sophia`, sem merge automático; não modificar `main` do portfólio, não criar deploy de produção e não alterar o roteamento público.
2. Não publicar nem duplicar GLBs/fontes privados, `.blend`, texturas-fonte, anexos ou caches. Um repositório privado não autoriza publicar binários em CDN; pedir aprovação específica por versão/artefato antes de distribuí-los.
3. Não modificar GLB canônico, joint names, UVs, pesos, IBM, morphs, Root_Motion, texturas ou clips. Nenhuma alteração destrutiva de rigs. Não transferir fontes de terceiros sem verificar direitos.
4. Proibido substituir turnaround 3D por espelhamento CSS; não afirmar validação visual caso WebGL ou câmera real esteja indisponível.
5. Não copiar segredos, variáveis de ambiente, configurações Cloudflare, Access ou dados da Hsin/Shorekeeper. Preservar `/api/sophia/rocket`.
6. Não alterar a página `/sophia/` do portfólio nem remover implementações legadas/versões anteriores aprovadas.

## Tarefa 1 — preflight verificável

- Consultar ambos os repositórios, seus branches, HEADs, PRs e estados de CI.
- Inventariar imports/URLs/referências `sophia*`, `Sophia*`, `MethodPresenter`, `Immersive` e assets do portfólio. Gerar mapa origem → consumidor → destino candidato; indicar **uso efetivo** e dependências.
- Separar `fonte canônica`, `variante`, `export público`, `WebP`, `código compartilhável`, `código Astro` e `experimento obsoleto` sem excluir nada.
- Registrar caminho, hash SHA-256, tamanho, tipo, licença/proveniência e status de QA dos binários acessíveis; para não acessíveis, registrar `NÃO DISPONÍVEL`, sem deduzir conteúdo da memória.
- Auditar exposição dos GLBs hoje em `portfolio/public/experimental` e reportar achados, **sem apagar ou reescrever esses caminhos**.
- Ler `docs/characters/sophia-lab-r3/assets-manifest.json`, `WEBP_PUBLIC_INTEGRATION.md` e documentação de lançamento R2 na origem; comparar com as implementações atuais antes de tratar como contratos de produção.

## Tarefa 2 — arquitetura de migração

- Propor um core mínimo (contratos de animação, ciclo de vida, expressões e manifestos) desacoplado de Astro.
- Identificar o que é React/Three.js e o que é somente composição Astro/WebP/SVG. Não empacotar Astro por obrigação.
- Não criar dependências e diretórios vazios; cada extração deve ter testes e consumidor identificado.
- Usar dependências e versões fixas, evitar duas cópias de Three.js, manter lazy loading, fallback, reduced-motion, save-data e A11y.
- Escolher apenas **uma** extração inicial de risco baixo, preferencialmente um helper sem WebGL, com equivalência demonstrável via testes. Se a extração depender de binário inacessível ou licença incerta, permanecer no planejamento e explicar bloqueio.

## Tarefa 3 — implementação experimental

- Implementar a primeira extração selecionada em branch de trabalho e testes próprios.
- Não mudar o portfólio neste PR. Demonstrar como `portfolio` poderia consumir uma versão pinada em um PR futuro separado.
- Fornecer um pequeno manifesto de exemplo com `id`, `revision`, `sha256`, `source`, `format`, `distribution`, `license_status`, `qa_status` e `approved_for_publication`, sem inventar hashes reais.
- Não marcar como concluídos QA de rig, render ou mobile com testes somente de CPU/DOM.

## Gates / aceite

**A.** Diff sem fontes/binários privados, credenciais ou alterações acidentais de produção.

**B.** Testes reproduzíveis da extração e comparação com a origem: funções equivalentes, edge cases e invariantes.

**C.** Se forem tocadas cenas, validar em browser real: mobile/desktop, WebGL, fallback, perda de contexto, A11y, reduced motion, performance; caso contrário, `NÃO APLICÁVEL`.

**D.** Relatório de lacunas e todos os gates com status `PASS`, `FAIL`, `PENDENTE` ou `NÃO APLICÁVEL`.

## Entrega

Um único PR draft em `indiolibanes/sophia`, sem merge, contendo o inventário auditado, arquitetura refinada, primeira extração mínima **se** viável, testes e instruções de integração futura; descrição com HEAD exato, arquivos afetados, riscos, comandos executados, resultados observados e pendências. Não criar PR no portfólio sem nova autorização.
