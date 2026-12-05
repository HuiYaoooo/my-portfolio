# Hui Yao · Interactive portfolio

[English](README.md) | [简体中文](docs/i18n/README.zh-CN.md) | [繁體中文](docs/i18n/README.zh-TW.md) | [日本語](docs/i18n/README.ja.md) | [한국어](docs/i18n/README.ko.md) | [Español](docs/i18n/README.es.md) | [Português](docs/i18n/README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

I’m Hui Yao (惠尧). I design AI products, build interactive prototypes and study environmental systems. On [yaohui.me](https://yaohui.me/), a flowering vine doubles as an index to seven projects. Choose a label on the vine or a title in the list to open a project.

[![A blue morning glory in front of a spiral galaxy, with the project index on the right](docs/images/portfolio-home.jpg)](https://yaohui.me/)

## Explore the work

| Project | What to try |
| --- | --- |
| [01 Urban Wildlife](https://yaohui.me/#project-wildlife) | Follow the Beijing habitat study, then pan the map and try booking a nest-box installation. |
| [02 HiHi Companion](https://yaohui.me/#project-hihi) | Move from choosing company to chatting over dinner and reflecting afterwards. I built the demo independently as a core team member. Our project placed first in the Food Sustainability track. |
| [03 Emotional Journal](https://yaohui.me/#project-mood) | [Write an entry](https://yaohui.me/?app=journal) and watch its contour change with mood and intensity. Personal entries stay in the current browser. |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | Zoom into 13 research and design boards from San Simon, Philippines. I led the project team. |
| [05 BabyLM](https://yaohui.me/#project-babylm) | Read the poster and compare results for low-resource language learning. |
| [06 Plastic Waste Explorer](https://yaohui.me/#project-research) | Change the country and year to trace trade flows, or open the [full research platform](https://plasticwastedata.org/). |
| [07 Photography](https://yaohui.me/#photography) | Explore 43 photographs grouped by their locations in Europe. Click outside an enlarged image to return. |

## How the site works

- **Interface.** [React](botanical-src/src/App.jsx) handles English and Simplified Chinese text, navigation via URL hashes and project views. The [reading layer](botanical-src/src/ReadingTransition.jsx) changes while the Three.js scene stays mounted. The camera shifts to leave room for the article. Click the plant to return to the index.
- **Documents and demos.** [PDF.js](https://mozilla.github.io/pdf.js/) renders individual pages on demand. HiHi embeds its original app in an iframe. The [journal](botanical-src/src/JournalApp.jsx) is a React component with browser-local storage. [Python scripts](botanical-src/scripts/) prepare PDF assets, and a [separate script](scripts/build_photography.py) prepares photographs.
- **Build and hosting.** [Vite](botanical-src/vite.config.mjs) bundles the front end. GitHub Pages serves the built HTML and assets from the root of the `main` branch. The editable site lives in [botanical-src](botanical-src/).

## Inside the 3D scene

1. **Model.** [flower-model.js](botanical-src/src/flower-model.js) builds the morning glory in the browser. Curved tubes form the vines, custom meshes form the trumpet-shaped flowers and leaves, and a revolved profile forms the vase. The flowers have real depth and occlude one another. Project images stay in the articles.
2. **Motion.** [scene.js](botanical-src/src/scene.js) casts a ray from the pointer to detect which flower to ripple. Drag to rotate the plant. Flow, Ripple and Porcelain cycle automatically. [Pollen, light ribbons, breathing petals and orbiting text](botanical-src/src/effects/) animate separately.
3. **Depth of field.** [Layers of mist](botanical-src/src/spatial-stage.js) at different distances shift with the camera. A custom depth-aware bokeh pass keeps the petals sharp and softens distant light. Bloom and a faint floor reflection complete the scene.
4. **Galaxy.** The [GLSL adapter](botanical-src/src/effects/galaxy-depth.js) renders a tilted spiral by sampling clouds along camera rays. It tints the outer nebula blue-violet and controls the bright core separately. It caches the sky between updates and reduces resolution on phones.

## Run locally

From the repository root, with Node.js and npm installed:

```sh
cd botanical-src
npm ci
npm run dev
```

Keep the root assets and demos in place. Run `npm run build` and `npm run test:sites` to check the build. See the [build and release notes](botanical-src/README.md).

## Credits and reuse

- Galaxy shader — [Pegasus Galaxy by Frank Hugenroth](https://www.shadertoy.com/view/lty3Rt), adapted for Three.js by [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy). [Demo](https://cosmos-museum-galaxy.vercel.app/) · [Source and adaptation notes](botanical-src/src/vendor/cosmos-museum/SOURCE.md).
- Interaction inspiration — [Rogier de Boevé’s portfolio case study](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) and [the photography layout reference](https://www.pinterest.com/pin/865817097136564398/).
- Typography and marks — [Geist Sans](botanical-src/src/fonts/geist/SOURCE.md) and [Simple Icons](botanical-src/src/vendor/simple-icons/SOURCE.md). The earlier photo hover effect is credited in [third-party notices](THIRD_PARTY_NOTICES.md).

There is no repository-wide open-source license. For reuse of original code, photographs or project boards, contact the relevant rights holders. Third-party components have their own terms. The precise license for the galaxy shader remains unverified.

[About](https://yaohui.me/#experience) · [Contact](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [Email](mailto:huiyao0607@sjtu.edu.cn)
