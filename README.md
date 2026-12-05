# Hui Yao’s personal website

[English](README.md) · [简体中文](docs/i18n/README.zh-CN.md) · [繁體中文](docs/i18n/README.zh-TW.md) · [日本語](docs/i18n/README.ja.md) · [한국어](docs/i18n/README.ko.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt.md)

I’m Hui Yao (惠尧) 🤗 I’m working on becoming a lifelong learner.<br>
I look outward to observe and inward to explore.

This repository contains the source code for my portfolio at [yaohui.me](https://yaohui.me/).

[![The homepage with a morning glory in front of a spiral galaxy and a project index on the right](docs/images/portfolio-home.jpg)](https://yaohui.me/)

## Site structure

The site has three sections, **Work, About and Contact**, available in English and Chinese.

Work is the homepage. It groups seven projects into four categories. Each project has a link you can share.

| Category | Projects |
|---|---|
| Product & Interaction | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| Landscape & Resilience | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| AI & Data | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| Photography | [Photography](https://yaohui.me/#photography) |

[About](https://yaohui.me/#experience) covers my education, internships, projects, studio work and honors. [Contact](https://yaohui.me/#contact) lists my contact details, social profiles and site credits.

## Interactions

The morning glory at the center of the homepage doubles as a project index. Seven labels climb the vine in the same order as the titles on the right. Click a label or title and the camera pans to make room for the article on the left. Click the plant to return home.

You can try the product prototypes directly on their project pages.

The 43 photographs cluster according to where they were taken in Europe. Click a photograph to zoom in, then click the space around it to return to the full collection.

## Technical architecture

The HTML interface and the real-time 3D scene share navigation state. The interface can switch projects while the model stays loaded.

| Component | Implementation |
|---|---|
| Pages and navigation | React reads the path after `#` in the URL to select a project and manages the English and Chinese content. Headings, links and body text remain sharp and selectable in HTML. |
| Scene and interaction | Three.js and WebGL render the model, lighting and background. Projecting points from 3D space onto the screen keeps the clickable labels aligned with the moving vine. |
| Drawings and photographs | Python scripts split PDFs into individual pages and generate photographs at several sizes. Drawings load as full-page previews. On zoom, PDF.js renders the selected page at higher resolution. |
| Product prototypes | HiHi embeds its original app in an iframe. Controls on the project page switch between stages of a meal. Emotional Journal has its own React interface and saves entries in the current browser. |
| Build and hosting | Vite bundles the source into static files. GitHub Pages serves them at the custom domain `yaohui.me`. |

## The 3D scene

### Morning glory and vase

The plant is generated in the browser. Vines follow 3D curves, and custom meshes give the flowers and leaves their shape. Revolving the vase profile around a vertical axis forms the body. Raised rings finish the lip and foot.

A shader gives the deep blue glaze a fine grain and wavy vertical lines. As the vase turns, highlights move across the lip and body. In Flow mode, a narrow band of light travels up the vase. When the pointer passes over a flower, a raycast locates the point of contact. A ripple spreads from that point and briefly lights the glaze as it passes.

[Model](botanical-src/src/flower-model.js) · [Materials and interaction](botanical-src/src/scene.js)

### Depth of field and parallax

Layers of mist sit at different distances from the camera. As the viewpoint shifts, nearby pollen and ribbons of light move more visibly than the distant mist and galaxy. A depth-of-field pass uses the distance to each surface to keep petal edges sharp and soften distant light.

Lettering rises and falls along a tilted orbit around the vine. Flowers and leaves obscure it as it passes behind them. A faint reflection of the vase appears on the floor.

[Scene and mist layers](botanical-src/src/spatial-stage.js) · [Orbiting text](botanical-src/src/effects/orbit-text.js)

### Galaxy and nebula

The *Pegasus Galaxy* shader samples clouds along the camera’s line of sight to draw a tilted spiral galaxy. The site tints the outer nebula blue-violet, controls the brightness of the core separately and keeps a thin layer of mist between the galaxy and the plant.

The sky and foreground update at different rates. On phones, the sky renders at a lower resolution to keep the model responsive to touch.

[Galaxy adaptation](botanical-src/src/effects/galaxy-depth.js)

## Sources and credits

- **Galaxy shader** — [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt) by Frank Hugenroth and the [Three.js adaptation](https://github.com/CosmosMuseum/cosmos-museum-galaxy) by Sebastián Vasquez.
- **Design references** — [Rogier de Boevé’s portfolio case study](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) inspired the transition between the index and the 3D scene. [This photography reference](https://www.pinterest.com/pin/865817097136564398/) inspired the spatial arrangement of the images.

[Local development and build](botanical-src/README.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Contact](https://yaohui.me/#contact)

## Copyright notice for portfolio works

**© 2026 Hui Yao (惠尧) · All rights reserved**

This notice covers the photographs, illustrations, design drawings and project PDFs in this repository and on yaohui.me for which I hold the copyright. You’re welcome to share links to the project pages.

Unless the law or the platform’s terms allow the use, please obtain my written permission before reposting, adapting, republishing or commercially using these works. Giving credit does not replace permission. Rights to collaborative works and third-party materials belong to their respective rights holders.

[Contact me to request permission](https://yaohui.me/#contact)
