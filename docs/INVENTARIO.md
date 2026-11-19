# Inventário inicial e proveniência

Atualizado em 19/11/2026 a partir das conversas anteriores e **consulta de leitura ao `indiolibanes/portfolio/main`**. Este inventário indica **onde algo foi visto ou citado**, não que tenha sido copiado para `sophia` nem que esteja aprovado.

## Arquivos verificados no portfólio (texto/código)

| Caminho no `portfolio` | Função conhecida | Estado de migração |
| --- | --- | --- |
| `src/components/SophiaLabWebP.astro` | Sequência WebP do laboratório; GLB privado não carregado | Referência externa |
| `src/components/MethodPresenter.astro` | Cena de Métodos com WebP e projeção SVG | Referência externa |
| `src/components/SophiaDetective.astro` | Detetive e minijogo secreto | Referência externa |
| `src/components/SophiaCorridaWebP.astro` | Corrida em WebP | Referência externa |
| `src/components/SophiaAnimation.astro` | Integração legada | Referência externa |
| `src/pages/sophia.astro` | Página da Sophia | Referência externa; não sobrescrever |
| `docs/characters/sophia-lab-r3/assets-manifest.json` | Manifesto R3 do Laboratório | Referência documental externa |
| `docs/characters/sophia-lab-r3/WEBP_PUBLIC_INTEGRATION.md` | Contrato de integração WebP R3 | Referência documental externa |
| `docs/characters/sophia-immersive-r2-launchpad.md` | Status/QA do foguete e launchpad R2 | Referência documental externa |
| `tests/sophia-lab-webp-r3-standalone.test.mjs` | Testes do laboratório R3 | Referência externa |
| `tests/method-presenter-r1.test.mjs` | Testes de Métodos | Referência externa |
| `tests/sophia-launch-timeline.test.mjs` e correlatos | Testes de decolagem | Referência externa |
| `scripts/qa-sophia-launch-model.mjs` | Inspeção de geometria/rig para lançamento | Referência externa |

O `package.json` do portfólio expõe `npm run check:sophia`, `npm run check`, `npm run build`; isso **não** significa que os comandos funcionem neste repositório novo.

## Binários detectados no repositório público do portfólio

- `public/experimental/sophia-7b-e1-latest.glb` (17.054.692 bytes na listagem GitHub).
- `public/experimental/sophia-alpha.glb` (20.795.692 bytes na listagem GitHub).

**Alerta:** esses caminhos estão dentro de um repositório público. Uma auditoria de exposição, proveniência e autorização é necessária antes de qualquer nova publicação ou remoção. Não presumir que tenham o mesmo hash do GLB canônico original. Não duplicá-los neste repositório.

## Referências históricas ainda não verificadas como arquivos nesta etapa

- Sophia original Tripo: SHA-256 informado anteriormente `b0f2c2e9106768b74b0582a703cf5b1c4d4ac2aac57b461ddc22f5696791c53a`; tamanho relatado de 17.054.692 bytes. Confirmar bytes e origem antes de rotular como canônico.
- Sophia v1.4 / v1.4.1 (rig Mixamo) e v1.5 planejada; 47 clipes foram relatados em uma variante de traje. Identificar arquivo de cada release.
- GLB `Sophia_Dress_v1.0.glb`, WebPs de referência e vistas traseiras, Kitsune Sentinel P4_3, pacotes R5.x de pálpebras.
- GLB do conjunto astronauta/foguete, com relatório anterior de 46.787.612 bytes e 47 clipes. A documentação R2 registrava **QA visual pendente**, apesar do passe geométrico/CPU.
- `Sophia_Lab_v1.2.1.glb` (referência do pacote R3); não gravar em `public/` ou Git até checar proveniência e autorização.
- Arquivos privados Blendstra, Blender, fontes de textura e pacotes anexados nas conversas. **O histórico não fornece seus bytes.**

## Ordem sugerida de extração

1. Inventário automatizado de usos no portfólio, referências, arquivos e hashes, sem copiar binários.
2. Escolha do **único** GLB fonte canônico efetivo por linha de personagem.
3. Extrair e testar uma lógica pequena sem dependências Astro (por exemplo o relógio/ciclo de um clip já existente).
4. Validar a distribuição WebP do laboratório ou Métodos por um manifesto versionado.
5. Depois migrar experiências 3D mais complexas (astronauta e Kitsune), mantendo a produção intacta.

Todas as migrações exigem relatório da origem (`portfolio@sha`, arquivo, SHA-256), destino, testes e decisão humana de aprovação.
