# Site pessoal de Hui Yao

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

Sou Hui Yao 🤗 Quero continuar aprendendo a vida toda.<br>
Observo o mundo ao meu redor e exploro meu mundo interior.

Este repositório contém o código-fonte do meu portfólio pessoal, [yaohui.me](https://yaohui.me/).

[![Página inicial com uma ipomeia e uma galáxia no centro e o índice de projetos à direita](../images/portfolio-home.jpg)](https://yaohui.me/)

## Organização do site

O site tem três seções, **Work, About e Contact**, e permite alternar entre chinês e inglês.

Work é a página inicial. Os sete projetos se dividem em quatro categorias. Cada projeto tem um link direto que você pode compartilhar.

| Categoria | Projetos |
|---|---|
| Produto e interação | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| Paisagem e resiliência | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| IA e dados | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| Fotografia | [Photography](https://yaohui.me/#photography) |

Em [About](https://yaohui.me/#experience), apresento minha formação, meus estágios, meus projetos, minha experiência com empreendedorismo e os prêmios que recebi. [Contact](https://yaohui.me/#contact) reúne meus contatos, meus perfis nas redes sociais e os créditos do site.

## Como explorar o site

A ipomeia no centro da página inicial também funciona como índice. Os sete projetos aparecem de baixo para cima ao longo do caule, na mesma ordem da lista à direita. Ao clicar em uma das indicações na planta ou no nome de um projeto, a câmera se desloca para o lado e o conteúdo se abre à esquerda. Clique na planta para voltar à página inicial.

Você pode experimentar os protótipos de produto na própria página de cada projeto.

As 43 fotos da coleção se agrupam de acordo com a posição relativa dos lugares da Europa onde foram tiradas. Clique em uma foto para ampliá-la e no espaço vazio ao redor para voltar à visão geral.

## Arquitetura técnica

As páginas de leitura e interação e a cena 3D renderizada em tempo real são camadas independentes. As duas compartilham o estado da navegação, o que permite trocar de projeto sem recarregar o modelo.

| Módulo | Implementação |
|---|---|
| Páginas e navegação | O React seleciona o projeto pelo caminho que vem depois de `#` na URL e gerencia o conteúdo em chinês e inglês. Títulos, links e corpo do texto são exibidos em HTML para que o texto fique nítido e possa ser selecionado. |
| Cena e interação | Three.js e WebGL renderizam o modelo, a iluminação e o fundo. As coordenadas 3D são projetadas na tela para que os rótulos clicáveis acompanhem o movimento do caule. |
| Pranchas e fotografias | Na preparação dos arquivos, scripts em Python separam os PDFs em páginas e geram versões das fotos em vários tamanhos. Ao abrir uma prancha, você vê primeiro uma prévia da página inteira. Quando você amplia a imagem, o PDF.js renderiza a página correspondente sob demanda. |
| Protótipos de produto | O HiHi incorpora o aplicativo original por meio de um iframe. A página do projeto permite alternar entre as etapas da refeição. O Emotional Journal tem uma interface própria em React e salva os registros do diário no navegador em uso. |
| Compilação e publicação | O Vite empacota o código em arquivos estáticos que o GitHub Pages publica no domínio personalizado `yaohui.me`. |

## Cena 3D

### A ipomeia e o vaso

A planta inteira é gerada no navegador. Os ramos crescem ao longo de curvas tridimensionais, e malhas personalizadas dão forma às corolas e às folhas. O vaso é modelado girando seu perfil em torno de um eixo. Um anel em relevo contorna a boca e outro, a base.

Um *shader* dá ao esmalte do vaso o tom azul-escuro, a granulação fina e as ondulações verticais. Ao girar o modelo, os reflexos percorrem a borda e o corpo do vaso. No modo Flow, uma faixa de luz desliza lentamente pela superfície. Quando o cursor passa sobre uma flor, o programa projeta um raio para localizar o ponto de contato. A partir dali, ondas se espalham e iluminam brevemente o esmalte ao passar pelo vaso.

[Código do modelo](../../botanical-src/src/flower-model.js) · [Código dos materiais e das interações](../../botanical-src/src/scene.js)

### Profundidade de campo e paralaxe

As camadas de névoa ficam a diferentes distâncias. Quando a câmera se move, o deslocamento do pólen e das fitas de luz em primeiro plano é mais perceptível. A névoa e a galáxia ao fundo se movem mais devagar. O efeito de profundidade de campo usa as distâncias da cena para manter nítidas as bordas das pétalas e suavizar aos poucos as luzes mais distantes.

O texto percorre uma órbita inclinada e ondulante ao redor do caule. As flores e as folhas encobrem as letras que passam por trás delas. No chão, vê-se um reflexo sutil do vaso.

[Código do espaço e da névoa](../../botanical-src/src/spatial-stage.js) · [Código do texto em órbita](../../botanical-src/src/effects/orbit-text.js)

### A galáxia e as nebulosas

O fundo usa o *shader Pegasus Galaxy*, que coleta amostras sucessivas das nuvens ao longo da linha de visão da câmera para desenhar uma galáxia espiral inclinada. Neste site, as nebulosas ao redor têm um tom azul-violeta, o brilho do núcleo é controlado separadamente e uma fina camada de névoa fica entre a galáxia e as flores.

O céu estrelado e o primeiro plano são atualizados em frequências diferentes. No celular, o céu é renderizado em resolução mais baixa para reservar mais recursos para o modelo e as interações por toque.

[Código da adaptação da galáxia](../../botanical-src/src/effects/galaxy-depth.js)

## Fontes e agradecimentos

- **Shader da galáxia**　[Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt), de Frank Hugenroth, e sua [adaptação para Three.js](https://github.com/CosmosMuseum/cosmos-museum-galaxy), de Sebastián Vasquez.
- **Referências de design**　O [estudo de caso sobre o portfólio de Rogier de Boevé](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) inspirou a transição entre o índice e a cena 3D. Esta [referência para a galeria](https://www.pinterest.com/pin/865817097136564398/) inspirou a disposição das fotos no espaço.

[Execução e compilação locais](../../botanical-src/README.md) · [Avisos de terceiros](../../THIRD_PARTY_NOTICES.md) · [Fale comigo](https://yaohui.me/#contact)

## Direitos autorais das obras

**© 2026 Hui Yao (惠尧) · Todos os direitos reservados**

Este aviso se aplica às fotografias, ilustrações, desenhos técnicos e arquivos PDF de projetos deste repositório e do site yaohui.me sobre os quais detenho os direitos autorais. Fique à vontade para compartilhar links para as páginas dos projetos.

Salvo nos casos permitidos por lei ou pelos termos da plataforma, obtenha minha autorização prévia por escrito para reproduzir, adaptar, republicar ou usar essas obras para fins comerciais. O crédito de autoria não substitui a autorização. Os direitos sobre obras em colaboração e materiais de terceiros pertencem aos respectivos titulares.

[Entre em contato para solicitar autorização](https://yaohui.me/#contact)
