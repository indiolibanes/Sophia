# Sophia — identidade e direção artística

Registro de decisões do proprietário. **Não é um relatório de inspeção geométrica nem comprovação de que uma versão entregue já cumpre todos os itens.**

## Núcleo da personagem

- Raposinha antropomórfica pequena, pelagem marfim, focinho curto.
- Orelhas grandes marfim com pontas azul-marinho.
- Olhos âmbar/dourados; estrela dourada na testa.
- Patas azul-marinho.
- **Uma única cauda** grande, azul-marinho e marfim, com constelações/estrelas douradas.
- Expressividade calorosa, curiosa e viva. Preservar a silhueta, o sorriso, as proporções e os adornos aprovados por variante.

## Variantes

### Raposinha original

Base da personagem. Preservar proporções, rig/skin, UVs, materiais, texturas, nomes de joints, morphs, clips e a compatibilidade com seus consumidores. O GLB original é referência imutável; transformações e roupas são versões separadas ou sobreposições reversíveis.

### Sophia Anime / vestido

Direção visual anime premium com cel shading. Vestido, saia, meia-calça, sapatos, adornos e estrela/auréola conforme referências aprovadas; a auréola escolhida para o 2D **não deve ser presumida no 3D**, pois sua remoção já foi solicitada. Vista traseira, proporções, figurino e acessórios devem ser conferidos com as imagens-fonte efetivas. Manter identidade própria, sem tratar o modelo Anime como mera troca de material da raposinha.

### Kitsune Sentinel

**Normal:** base azul e marfim, cauda predominantemente azul, olhos e estrelas dourados, marcas azuis sob os olhos maiores e luminosas, cauda mais horizontal; remover brilho frontal excessivo na região do rosto/pescoço.

**Transformada:** inversão cromática com cauda dourado-alaranjada incandescente, levantada, olhos azuis intensos com gradiente em direção ao escarlate, plasma/chamas contínuos e aura **ao redor do contorno** (referência de linguagem visual shōnen), não uma camada chapada sobre a personagem. Manter morphs faciais operantes e evitar aparência de fogo doméstico, partículas desconexas ou emissão que esconda o rosto.

### Astronauta / foguete

Preservar o desenho canônico da Sophia e o rig. Decolagem: ela corre até o foguete, segura-se, ajusta a pose durante o voo e comemora. Movimento principal para a esquerda no enquadramento especificado; rastro luminoso ondulante. A narrativa e a coreografia devem ser verificadas visualmente em desktop e mobile.

### Métodos, cientista e detetive

- **Métodos:** traje acadêmico/elegante; apresentação com projetor; estica-se para apontar quadros distantes, perde o equilíbrio, cai, levanta sorrindo.
- **Cientista:** manter a identidade visual; laboratório separado das fontes originais.
- **Detetive:** aparece na página de erro e pode abrir um jogo secreto de correr/pular/abaixar, com controles acessíveis.

## Critérios de animação

1. Marcha e corrida com contato real de apoio e transferência de peso; não caminhar apenas com o calcanhar.
2. Giros volumétricos **3D reais** com antecipação, rotação corporal, continuidade da caminhada e movimento secundário de cauda/orelhas; **proibido substituir por espelhamento CSS**.
3. Testar dança, pirueta, soco, gestos dos braços, idles e expressões apenas onde existam clips ou reconstrução compatível.
4. Pálpebras devem fechar sem atravessar globo ocular, sem vazar íris ou criar bordas rígidas. Valores de abertura/piscada só são válidos após inspeção real.
5. Preservar a animação canônica aprovada ao corrigir problemas locais; não fundir linhas incompatíveis por conveniência.

## Convenções

Algumas especificações anteriores usaram `Y up`, `+Z` à frente e `+X` à esquerda da personagem. **Confirmar no GLB e em cada rig antes de aplicar**: não converter eixos/raízes automaticamente. As versões e os hashes reais prevalecem sobre rótulos históricos como “v1.4” ou “v1.5”.
