# Arquitetura proposta — Sophia independente do portfólio

## Fronteira de responsabilidade

`indiolibanes/sophia` é o projeto de desenvolvimento da personagem; `indiolibanes/portfolio` é consumidor e vitrine. Não mover páginas, rotas ou configurações Cloudflare durante o primeiro estágio.

## Estrutura-alvo (ainda não criada)

```text
packages/
  core/                # contrato do rig, mixer, expressões, helpers, loaders
  adapters/            # integrações opcionais para Astro/Three.js
experiences/
  laboratory/          # inspeção e QA de movimentos / morphs
  methods/             # apresentação e projeção
  astronaut/           # launchpad / foguete / voo
  kitsune/             # estado normal e transformação
  detective/           # jogo e página de erro
assets/
  manifests/           # metadados versionados, hashes e direitos
docs/                  # decisões, inventário, critérios e relatórios
tests/                 # testes unitários, QA de modelo e smoke tests
```

Não criar pacotes vazios, dependências ou pipeline de publicação apenas para refletir esta árvore. Extrair um módulo **quando houver consumidor real e testes**.

## Separação dos dados

| Classe | Exemplo | Política |
| --- | --- | --- |
| Fonte original | GLB canônico, `.blend`, PSD/referências | Privado; sem publicação automática nem importação para `public/` |
| Código reutilizável | Mixer, animação, controlador de expressões | Versionado e testado; sem acoplamento a rotas do portfólio |
| Experiência | Métodos, Lab, foguete, detetive | Composição sobre core, asset e estado com ownership explícito |
| Export aprovado | WebP, poster, GLB otimizado | Derivado verificável; distribuir somente com autorização |

O browser sempre pode obter arquivos que ele carrega. `noindex`, páginas de preview e repositório privado **não protegem** assets publicados publicamente.

## Integração sugerida

- Contrato por versão exata (tag/commit ou manifesto com SHA-256), jamais `latest` silencioso.
- Renderização WebP/SVG continua possível sem carregar Three.js. O laboratório WebP R3 existente é um caso concreto.
- WebGL só em rotas que realmente precisam, sob demanda, com poster e fallback; evitar importar duas cópias de Three.js.
- Isolar animação, ciclo de vida, pausa, reduced-motion, economia de dados e recuperação de perda de contexto.
- Não copiar `src/components/*.astro` integralmente para um pacote supostamente genérico: primeiro separar lógica compartilhável da camada Astro.
- Uma mudança na Sophia não atualiza o portfólio automaticamente. A migração é proposta em PR próprio do consumidor, com aceite artístico e QA móvel.
- Preservar o endpoint R2 `/api/sophia/rocket` e seu contrato até uma substituição deliberadamente aprovada; nunca copiar segredos nem alterar Access da Hsin/Shorekeeper.

## Gates antes de liberar um asset

1. Origem, propriedade, direitos de uso e arquivo canônico identificados.
2. SHA-256 do input e output, versão e lista de modificações registrados.
3. Validator glTF/Khronos, nós/joints/UV/materials/clips/morphs e Root_Motion verificados conforme o caso.
4. Sem colisões indesejadas, clipping, falhas de pálpebras ou transformações; inspeção visual real em ângulos e tempos representativos.
5. Testes em navegador com WebGL real, contexto perdido, reduced-motion, mobile e A11y; métricas de desempenho medidas, não supostas.
6. Aceite explícito e publicação controlada. Se um gate não ocorreu, registrar `PENDENTE` — jamais `PASS` presumido.
