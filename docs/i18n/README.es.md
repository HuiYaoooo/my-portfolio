# Sitio personal de Hui Yao

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

Soy Hui Yao 🤗 Aspiro a seguir aprendiendo toda la vida.<br>
Observo el mundo que me rodea y exploro mi mundo interior.

Este repositorio contiene el código fuente de mi portafolio personal, [yaohui.me](https://yaohui.me/).

[![Página de inicio con una campanilla y una galaxia en el centro y el índice de proyectos a la derecha](../images/portfolio-home.jpg)](https://yaohui.me/)

## Organización del sitio

El sitio tiene tres secciones, **Work, About y Contact**, y se puede consultar en chino o en inglés.

Work es la página de inicio. Los siete proyectos se agrupan en cuatro categorías. Cada uno tiene un enlace directo que puedes compartir.

| Categoría | Proyectos |
|---|---|
| Producto e interacción | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| Paisaje y resiliencia | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| IA y datos | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| Fotografía | [Photography](https://yaohui.me/#photography) |

En [About](https://yaohui.me/#experience) encontrarás mi formación, mis prácticas profesionales, mis proyectos, mi experiencia en emprendimiento y los reconocimientos que he recibido. [Contact](https://yaohui.me/#contact) reúne mis datos de contacto, mis perfiles en redes sociales y los créditos del sitio.

## Cómo explorar el sitio

La campanilla que ocupa el centro de la página de inicio también sirve de índice. Los siete proyectos aparecen de abajo arriba a lo largo del tallo, en el mismo orden que en la lista de la derecha. Al pulsar una etiqueta de la planta o el nombre de un proyecto, la cámara se desplaza hacia un lado y el contenido se abre a la izquierda. Pulsa la planta para volver al inicio.

Puedes probar los prototipos de producto en la página de cada proyecto.

Las 43 fotografías de la colección se agrupan según la posición relativa de los lugares de Europa donde se tomaron. Pulsa una foto para ampliarla y el espacio vacío a su alrededor para volver a la vista general.

## Arquitectura técnica

Las páginas donde lees e interactúas y la escena 3D que se renderiza en tiempo real son dos capas independientes. Ambas comparten el estado de navegación, de modo que puedes cambiar de proyecto sin volver a cargar el modelo.

| Módulo | Implementación |
|---|---|
| Páginas y navegación | React selecciona el proyecto según la ruta que sigue al signo `#` en la URL y gestiona el contenido en chino e inglés. Los títulos, los enlaces y el cuerpo del texto se muestran en HTML para que se vean nítidos y se puedan seleccionar. |
| Escena e interacción | Three.js y WebGL renderizan el modelo, la iluminación y el fondo. Las coordenadas 3D se proyectan en la pantalla para que las etiquetas que puedes pulsar sigan el movimiento del tallo. |
| Láminas y fotografías | En la preparación de los archivos, unos scripts de Python dividen los PDF en páginas y generan versiones de las fotos en distintos tamaños. Al consultar una lámina, primero ves una vista previa de la página completa. Al ampliarla, PDF.js renderiza esa página bajo demanda. |
| Prototipos de producto | HiHi integra la aplicación original mediante un iframe. Desde la página del proyecto puedes pasar de una fase de la comida a otra. Emotional Journal tiene su propia interfaz en React y guarda las entradas del diario en el navegador que estés usando. |
| Compilación y publicación | Vite empaqueta el código en archivos estáticos que GitHub Pages publica en el dominio personalizado `yaohui.me`. |

## Escena 3D

### La campanilla y el jarrón

La planta entera se genera en el navegador. Los tallos siguen curvas tridimensionales y las corolas y las hojas toman forma a partir de mallas personalizadas. El jarrón se forma al girar su perfil alrededor de un eje. Dos aros en relieve rematan la boca y la base.

Un *shader* da al esmalte del jarrón su tono azul oscuro, su grano fino y sus ondulaciones verticales. Al girar el modelo, los reflejos recorren el borde y el cuerpo del jarrón. En el modo Flow, una franja de luz se desliza lentamente por su superficie. Al pasar el cursor sobre una flor, el programa proyecta un rayo para localizar el punto de contacto. Desde allí se propagan ondas que iluminan brevemente el esmalte al pasar por el jarrón.

[Código del modelo](../../botanical-src/src/flower-model.js) · [Código de los materiales y las interacciones](../../botanical-src/src/scene.js)

### Profundidad de campo y paralaje

Las capas de niebla se sitúan a distintas distancias. Al moverse la cámara, el desplazamiento del polen y de las cintas de luz en primer plano es más pronunciado. La niebla y la galaxia del fondo se mueven más despacio. El efecto de profundidad de campo utiliza las distancias de la escena para mantener nítidos los bordes de los pétalos y difuminar gradualmente las luces lejanas.

El texto rodea el tallo siguiendo una órbita inclinada y ondulante. Las flores y las hojas lo ocultan cuando pasa por detrás. En el suelo se distingue un tenue reflejo del jarrón.

[Código del espacio y la niebla](../../botanical-src/src/spatial-stage.js) · [Código del texto en órbita](../../botanical-src/src/effects/orbit-text.js)

### La galaxia y las nebulosas

El fondo se basa en el *shader Pegasus Galaxy*, que toma muestras sucesivas de las nubes a lo largo de la línea de visión de la cámara para dibujar una galaxia espiral inclinada. En este sitio, las nebulosas exteriores tienen un tono azul violáceo, el brillo del núcleo se controla por separado y una fina capa de niebla se interpone entre la galaxia y las flores.

El cielo estrellado y el primer plano se actualizan a distintas frecuencias. En los móviles, el cielo se renderiza a menor resolución para reservar más recursos para el modelo y la interacción táctil.

[Código de la adaptación de la galaxia](../../botanical-src/src/effects/galaxy-depth.js)

## Fuentes y agradecimientos

- **Shader de la galaxia**　[Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt), de Frank Hugenroth, y su [adaptación a Three.js](https://github.com/CosmosMuseum/cosmos-museum-galaxy), de Sebastián Vasquez.
- **Referencias de diseño**　El [estudio de caso sobre el portafolio de Rogier de Boevé](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) inspiró la transición entre el índice y la escena 3D. Esta [referencia para la galería](https://www.pinterest.com/pin/865817097136564398/) inspiró la distribución de las fotografías en el espacio.

[Ejecución y compilación en local](../../botanical-src/README.md) · [Avisos de terceros](../../THIRD_PARTY_NOTICES.md) · [Contacto](https://yaohui.me/#contact)

## Derechos de autor de las obras

**© 2026 Hui Yao (惠尧) · Todos los derechos reservados**

Este aviso se aplica a las fotografías, ilustraciones, planos de diseño y archivos PDF de proyectos publicados en este repositorio y en yaohui.me cuyos derechos de autor me pertenecen. Puedes compartir los enlaces a las páginas de los proyectos.

Salvo en los casos permitidos por la ley o por las condiciones de la plataforma, solicita mi autorización previa por escrito para reproducir, adaptar, volver a publicar o utilizar estas obras con fines comerciales. Mencionar la autoría no sustituye la autorización. Los derechos sobre las obras en colaboración y los materiales de terceros pertenecen a sus respectivos titulares.

[Contacta conmigo para solicitar autorización](https://yaohui.me/#contact)
