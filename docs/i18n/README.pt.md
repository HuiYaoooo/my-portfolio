# Hui Yao · Portfólio interativo

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

Sou Hui Yao (惠尧). Projeto produtos de IA, desenvolvo protótipos interativos e estudo sistemas ambientais. No [yaohui.me](https://yaohui.me/), uma trepadeira florida também serve de índice para os meus sete projetos. Para abrir um deles, selecione uma das indicações na planta ou um título na lista.

[![Uma ipomeia de flores azuis em frente a uma galáxia espiral, com o índice de projetos à direita](../images/portfolio-home.jpg)](https://yaohui.me/)

## Explore os projetos

| Projeto | O que você pode fazer |
| --- | --- |
| [01 Urban Wildlife](https://yaohui.me/#project-wildlife) | Conheça o estudo sobre os habitats de Pequim. Depois, arraste o mapa e simule o agendamento da instalação de uma caixa-ninho. |
| [02 HiHi Companion](https://yaohui.me/#project-hihi) | Escolha como o HiHi vai fazer companhia a você, converse durante o jantar e, ao terminar, reflita sobre como se sente. Fiz parte da equipe principal e desenvolvi a demo por conta própria. Nosso projeto ficou em primeiro lugar na categoria Food Sustainability. |
| [03 Emotional Journal](https://yaohui.me/#project-mood) | [Faça um registro](https://yaohui.me/?app=journal) e veja como o contorno do desenho muda de acordo com a emoção e a intensidade. Seus registros pessoais ficam salvos no navegador que você está usando. |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | Amplie as 13 pranchas de pesquisa e projeto para San Simon, nas Filipinas. Liderei a equipe que desenvolveu a proposta. |
| [05 BabyLM](https://yaohui.me/#project-babylm) | Leia o pôster e compare os resultados do aprendizado de línguas com poucos recursos linguísticos. |
| [06 Plastic Waste Explorer](https://yaohui.me/#project-research) | Mude o país e o ano para acompanhar os fluxos comerciais de resíduos plásticos ou abra a [plataforma de pesquisa completa](https://plasticwastedata.org/). |
| [07 Photography](https://yaohui.me/#photography) | Explore 43 fotografias agrupadas pelo local da Europa onde foram tiradas. Para voltar, clique fora da imagem ampliada. |

## Como o site funciona

- **Interface.** O [React](../../botanical-src/src/App.jsx) gerencia os textos em inglês e chinês simplificado, a navegação por fragmentos de URL e a exibição dos projetos. A [camada de leitura](../../botanical-src/src/ReadingTransition.jsx) muda enquanto a cena em Three.js permanece montada. A câmera se desloca para dar espaço ao artigo. Clique na planta para voltar ao índice.
- **Documentos e demos.** O [PDF.js](https://mozilla.github.io/pdf.js/) renderiza cada página sob demanda. O HiHi exibe o aplicativo original em um iframe. O [diário](../../botanical-src/src/JournalApp.jsx) é um componente React que armazena os dados no próprio navegador. [Scripts em Python](../../botanical-src/scripts/) preparam os arquivos PDF e [um script separado](../../scripts/build_photography.py) prepara as fotografias.
- **Build e hospedagem.** O [Vite](../../botanical-src/vite.config.mjs) empacota o front-end. O GitHub Pages serve o HTML e os demais arquivos gerados a partir da raiz da branch `main`. O código-fonte do site fica em [botanical-src](../../botanical-src/).

## Por dentro da cena 3D

1. **Modelo.** O arquivo [flower-model.js](../../botanical-src/src/flower-model.js) gera a ipomeia no navegador. Tubos curvos formam os ramos. Malhas criadas para o modelo dão forma às flores em trombeta e às folhas. O vaso é gerado pela rotação de um perfil em torno de um eixo. As flores têm volume e encobrem umas às outras conforme o ângulo de visão. As imagens dos projetos ficam nos artigos.
2. **Movimento.** O arquivo [scene.js](../../botanical-src/src/scene.js) projeta um raio a partir do ponteiro para identificar qual flor recebe o efeito de ondulação. Arraste para girar a planta. Os efeitos Flow, Ripple e Porcelain se alternam automaticamente. [O pólen, as fitas de luz, as pétalas que se expandem e se contraem e o texto em órbita](../../botanical-src/src/effects/) têm animações independentes.
3. **Profundidade de campo.** [Camadas de névoa](../../botanical-src/src/spatial-stage.js) a diferentes distâncias se deslocam com a câmera. Uma etapa de pós-processamento desenvolvida para a cena aplica o efeito bokeh de acordo com a profundidade de cada ponto. Assim, as pétalas ficam nítidas e a luz ao fundo se difunde. Um halo de luz (*bloom*) e um reflexo sutil no chão completam a cena.
4. **Galáxia.** O [adaptador GLSL](../../botanical-src/src/effects/galaxy-depth.js) renderiza uma espiral inclinada a partir de amostras das nuvens ao longo dos raios da câmera. A região externa da nebulosa ganha um tom azul-violeta, e o brilho do núcleo é controlado separadamente. O adaptador mantém o céu em cache entre as atualizações e reduz a resolução nos celulares.

## Execute o site localmente

Com o Node.js e o npm instalados, execute os comandos a seguir na raiz do repositório.

```sh
cd botanical-src
npm ci
npm run dev
```

Mantenha os recursos e as demos na raiz do repositório. Execute `npm run build` e `npm run test:sites` para verificar o build. Consulte as [notas de build e publicação](../../botanical-src/README.md).

## Créditos e reutilização

- Shader da galáxia — [Pegasus Galaxy, de Frank Hugenroth](https://www.shadertoy.com/view/lty3Rt), adaptado para Three.js por [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy). [Demo](https://cosmos-museum-galaxy.vercel.app/) · [Código-fonte e notas sobre a adaptação](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md).
- Referências de interação — [Estudo de caso do portfólio de Rogier de Boevé](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) e [referência para a disposição das fotografias](https://www.pinterest.com/pin/865817097136564398/).
- Tipografia e logotipos — [Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md) e [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md). Os créditos do efeito que aparecia ao passar o ponteiro sobre a foto na versão anterior estão nos [avisos sobre componentes de terceiros](../../THIRD_PARTY_NOTICES.md).

Não há uma licença de código aberto que abranja todo o repositório. Para reutilizar o código original, as fotografias ou as pranchas dos projetos, entre em contato com os respectivos titulares dos direitos. Os componentes de terceiros têm termos de uso próprios. A licença específica do shader da galáxia ainda não foi confirmada.

[Sobre mim](https://yaohui.me/#experience) · [Contato](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [E-mail](mailto:huiyao0607@sjtu.edu.cn)
