# Hui Yao · Portafolio interactivo

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

Soy Hui Yao (惠尧). Diseño productos de IA, desarrollo prototipos interactivos y estudio sistemas ambientales. En [yaohui.me](https://yaohui.me/), una enredadera en flor sirve también de índice para mis siete proyectos. Para abrir uno, selecciona una etiqueta de la planta o un título de la lista.

[![Una enredadera de campanillas azules frente a una galaxia espiral, con el índice de proyectos a la derecha](../images/portfolio-home.jpg)](https://yaohui.me/)

## Explora los proyectos

| Proyecto | Qué puedes hacer |
| --- | --- |
| [01 Urban Wildlife](https://yaohui.me/#project-wildlife) | Explora el estudio de los hábitats de Pekín. Después, desplázate por el mapa y simula una reserva para instalar una caja nido. |
| [02 HiHi Companion](https://yaohui.me/#project-hihi) | Elige cómo quieres que HiHi te acompañe, conversa durante la cena y, al terminar, reflexiona sobre cómo te sientes. Formé parte del equipo principal y desarrollé la demo por mi cuenta. Ganamos el primer puesto en la categoría Food Sustainability. |
| [03 Emotional Journal](https://yaohui.me/#project-mood) | [Escribe una entrada](https://yaohui.me/?app=journal) y observa cómo cambia el contorno del dibujo según la emoción y su intensidad. Las entradas personales se guardan en el navegador que estás usando. |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | Amplía las 13 láminas de investigación y diseño del proyecto de San Simon, en Filipinas. Dirigí el equipo del proyecto. |
| [05 BabyLM](https://yaohui.me/#project-babylm) | Lee el póster y compara los resultados del aprendizaje de lenguas con pocos recursos lingüísticos. |
| [06 Plastic Waste Explorer](https://yaohui.me/#project-research) | Cambia de país y de año para seguir los flujos comerciales de residuos plásticos, o abre la [plataforma de investigación completa](https://plasticwastedata.org/). |
| [07 Photography](https://yaohui.me/#photography) | Explora 43 fotografías agrupadas según el lugar de Europa donde se tomaron. Para volver, haz clic fuera de la imagen ampliada. |

## Cómo funciona el sitio

- **Interfaz.** [React](../../botanical-src/src/App.jsx) gestiona los textos en inglés y chino simplificado, la navegación mediante fragmentos de URL y las vistas de los proyectos. La [capa de lectura](../../botanical-src/src/ReadingTransition.jsx) cambia mientras la escena de Three.js permanece montada. La cámara se desplaza para dejar espacio al artículo. Haz clic en la planta para volver al índice.
- **Documentos y demos.** [PDF.js](https://mozilla.github.io/pdf.js/) renderiza cada página cuando se solicita. HiHi muestra la aplicación original en un iframe. El [diario](../../botanical-src/src/JournalApp.jsx) es un componente de React que guarda los datos en el navegador. Unos [scripts de Python](../../botanical-src/scripts/) preparan los archivos PDF y [otro script](../../scripts/build_photography.py) prepara las fotografías.
- **Compilación y alojamiento.** [Vite](../../botanical-src/vite.config.mjs) empaqueta el código de la interfaz. GitHub Pages sirve el HTML y los recursos generados desde la raíz de la rama `main`. El código fuente del sitio está en [botanical-src](../../botanical-src/).

## La escena 3D por dentro

1. **Modelo.** [flower-model.js](../../botanical-src/src/flower-model.js) genera la enredadera en el navegador. Los tallos son tubos curvos. Las flores en forma de trompeta y las hojas se construyen con mallas a medida. El jarrón se forma al girar un perfil alrededor de un eje. Las flores tienen volumen y se ocultan unas a otras según el ángulo de visión. Las imágenes de los proyectos se muestran en los artículos.
2. **Movimiento.** [scene.js](../../botanical-src/src/scene.js) proyecta un rayo desde el puntero para detectar en qué flor se debe producir una ondulación. Arrastra para girar la planta. Los efectos Flow, Ripple y Porcelain se alternan automáticamente. [El polen, las cintas de luz, los pétalos que se expanden y contraen y el texto en órbita](../../botanical-src/src/effects/) se animan por separado.
3. **Profundidad de campo.** Las [capas de niebla](../../botanical-src/src/spatial-stage.js) situadas a distintas distancias se desplazan con la cámara. Una etapa de posprocesado diseñada para esta escena aplica un efecto bokeh según la profundidad de cada punto. Así, los pétalos se mantienen nítidos y las luces lejanas se difuminan. Un halo de luz (*bloom*) y un tenue reflejo en el suelo completan la escena.
4. **Galaxia.** El [adaptador GLSL](../../botanical-src/src/effects/galaxy-depth.js) dibuja una espiral inclinada tomando muestras de las nubes a lo largo de los rayos de la cámara. Tiñe de azul violáceo la parte exterior de la nebulosa y ajusta por separado el brillo del núcleo. Guarda el cielo en caché entre actualizaciones y reduce la resolución en los teléfonos.

## Ejecuta el sitio en local

Con Node.js y npm instalados, ejecuta estos comandos desde la raíz del repositorio.

```sh
cd botanical-src
npm ci
npm run dev
```

Deja los recursos y las demos en la raíz del repositorio. Ejecuta `npm run build` y `npm run test:sites` para comprobar la compilación. Consulta las [notas de compilación y publicación](../../botanical-src/README.md).

## Créditos y reutilización

- Shader de la galaxia — [Pegasus Galaxy, de Frank Hugenroth](https://www.shadertoy.com/view/lty3Rt), adaptado a Three.js por [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy). [Demo](https://cosmos-museum-galaxy.vercel.app/) · [Código fuente y notas sobre la adaptación](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md).
- Referencias de interacción — [Estudio de caso del portafolio de Rogier de Boevé](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) y [referencia para la disposición de las fotografías](https://www.pinterest.com/pin/865817097136564398/).
- Tipografía y logotipos — [Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md) y [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md). Los créditos del efecto que antes se activaba al pasar el puntero sobre la foto figuran en los [avisos de terceros](../../THIRD_PARTY_NOTICES.md).

No hay una licencia de código abierto que abarque todo el repositorio. Para reutilizar el código original, las fotografías o las láminas de los proyectos, contacta con los titulares de los derechos correspondientes. Los componentes de terceros tienen sus propias condiciones de uso. Queda por verificar qué licencia se aplica al shader de la galaxia.

[Sobre mí](https://yaohui.me/#experience) · [Contacto](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [Correo electrónico](mailto:huiyao0607@sjtu.edu.cn)
