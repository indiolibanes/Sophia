# Sophia

**Laboratório privado da Sophia** — personagem digital, animações, expressões, experiências interativas e recursos reutilizáveis para o [Horologiarius](https://github.com/indiolibanes/portfolio) e outros projetos autorizados.

> **Estado em 19/11/2026:** fundação documental. Este repositório ainda **não** contém, por esta etapa, o GLB canônico, os arquivos Blender, os WebPs originais ou o motor de produção migrado. Nenhum asset ou build é declarado validado apenas por constar na documentação.

## Propósito

Centralizar a evolução da Sophia sem acoplar modelagem, rigging, morphs, VFX e coreografias ao ciclo de publicação do portfólio. O Horologiarius consome **versões aprovadas e identificáveis** da personagem; mudanças experimentais permanecem isoladas.

## Universo da Sophia

| Linha | Papel | Situação nesta fundação |
| --- | --- | --- |
| Sophia Fox / 3D | Raposinha canônica, animações, expressões e rigging | Especificada; fontes pendentes de migração |
| Sophia Anime | Visual 2D/3D com vestido e adornos | Identidade documentada; não confundir com o modelo-base |
| Kitsune Sentinel | Variante azul e transformação flamejante | Direção artística documentada; QA pendente |
| Astronauta | Foguete, decolagem e voo | Implementações no portfólio; migração pendente |
| Métodos / Cientista | Apresentações e cenas de laboratório | Implementações no portfólio; migração pendente |
| Detetive | Página de erro e minijogo secreto | Implementação no portfólio; migração pendente |

Consulte [Identidade e direção artística](docs/IDENTIDADE.md) e [Inventário de proveniência](docs/INVENTARIO.md).

## Arquitetura pretendida

Separar **fontes privadas**, **motor reutilizável**, **experiências** e **artefatos públicos derivados**. A renderização WebP/SVG do portfólio pode continuar independente de WebGL; cenas 3D só carregam sob demanda e com fallback. Detalhes em [Arquitetura](docs/ARQUITETURA.md).

Os diretórios de código e recursos descritos nesses documentos são **propostos**, não existentes ainda. Esta fase adiciona apenas documentação de fundação e regras de proteção.

## Regras de segurança e publicação

- Repositório privado não significa que um asset ficará privado **depois** de enviado ao navegador.
- GLBs canônicos, `.blend`, texturas-fonte, referências privadas e binários não são publicados nem copiados automaticamente.
- Não copiar conteúdos do `portfolio/public/` para cá por conveniência: primeiro verificar origem, direitos, integridade e se são realmente derivados distribuíveis.
- Publicação de exports para R2/CDN ou incorporação no portfólio exige autorização explícita e revisão da versão exata.
- Nenhum push para `portfolio/main`, merge automático, substituição de modelos ou deploy de produção.

## Próxima etapa

1. Ler o [inventário](docs/INVENTARIO.md) e confirmar fontes acessíveis.
2. Seguir o [prompt de migração para o Work](docs/WORK_MIGRATION_PROMPT.md), com preflight e PR draft.
3. Validar a primeira experiência isolada antes de extrair o restante.

**Não há ainda pacote instalável, demo executável ou release neste repositório.**
