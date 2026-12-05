# 惠尧 · 交互作品集

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

我是惠尧（Hui Yao），做 AI 产品设计、交互原型和环境系统研究。在 [yaohui.me](https://yaohui.me/) 上，一株牵牛花也是七个项目的目录。点花藤旁的标注，或选右侧的项目名，就能打开作品。

[![蓝色牵牛花悬在螺旋星系前，右侧是七个项目的目录](../images/portfolio-home.jpg)](https://yaohui.me/)

## 七个项目，七种看法

| 项目 | 可以怎样体验 |
| --- | --- |
| [01 城市动物回归计划](https://yaohui.me/#project-wildlife) | 从北京的栖息地调研读起，在 App 里拖动地图，试着预约搭建巢箱。 |
| [02 HiHi 陪伴系统](https://yaohui.me/#project-hihi) | 餐前选陪伴方式，餐中聊天，餐后回顾。我作为核心成员独立搭建了交互原型，团队获得食品可持续赛道第一名。 |
| [03 情绪日记](https://yaohui.me/#project-mood) | [试写一条日记](https://yaohui.me/?app=journal&lang=zh)，看看线纹如何随心情和强度变化。个人记录只保存在当前浏览器。 |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | 从研究背景到设计方案，放大细看菲律宾 San Simon 的 13 张完整图纸。我担任小组组长。 |
| [05 BabyLM](https://yaohui.me/#project-babylm) | 阅读研究海报，对照低资源语言学习实验的结果。 |
| [06 东南亚废塑料探索平台](https://yaohui.me/#project-research) | 切换国家和年份，追踪废塑料贸易流向，也可进入[完整研究平台](https://plasticwastedata.org/)。 |
| [07 摄影集](https://yaohui.me/#photography) | 43 张照片按拍摄地在欧洲的相对位置聚集。点照片放大，点周围空白处返回。 |

## 网站架构

- **页面与导航**　[React](../../botanical-src/src/App.jsx) 管理中英文界面，用网址中 `#` 后的路径定位项目。打开作品时，[阅读区](../../botanical-src/src/ReadingTransition.jsx) 切换内容，Three.js 场景保持运行。镜头移动，把左侧留给正文。点右侧的花可以回到目录。
- **文档与原型**　[PDF.js](https://mozilla.github.io/pdf.js/) 按需渲染单页图纸。HiHi 用 iframe 嵌入原版 App。[情绪日记](../../botanical-src/src/JournalApp.jsx) 直接在 React 中运行，数据留在浏览器里。[Python 脚本](../../botanical-src/scripts/) 在发布前处理 PDF，另有[照片处理脚本](../../scripts/build_photography.py)。
- **构建与发布**　可编辑的源码在 [botanical-src](../../botanical-src/)。[Vite](../../botanical-src/vite.config.mjs) 打包前端，GitHub Pages 从 `main` 分支根目录发布生成的 HTML 和静态资源。

## 牵牛花、景深和星云怎么做

1. **建模**　[flower-model.js](../../botanical-src/src/flower-model.js) 在浏览器里生成几何体。沿曲线生成管状藤蔓，用自定义网格塑造喇叭花和叶片，再将花瓶的侧面轮廓绕轴旋转成型。花叶有厚度和前后遮挡，作品图只出现在正文里。
2. **交互**　[scene.js](../../botanical-src/src/scene.js) 从鼠标位置发出一条射线，判断哪朵花被触碰，在那里激起波纹。拖动可以转动模型。流光、波纹和陶瓷三种材质效果循环播放，[花粉、光带、花瓣呼吸和环绕文字](../../botanical-src/src/effects/)各自运动。
3. **景深**　[雾层](../../botanical-src/src/spatial-stage.js) 分布在不同距离，镜头移动时产生视差。景深处理读取场景的深度信息，保留焦点附近清晰的花瓣边缘，让远处的光柔化。地面还映出淡淡的倒影。
4. **星云**　[GLSL 着色器适配代码](../../botanical-src/src/effects/galaxy-depth.js) 沿视线逐步采样云层，呈现倾斜的螺旋星系。外围星云调成蓝紫色，明亮的星核单独控制曝光。天空图层在两次更新之间复用，手机端降低渲染分辨率。

## 本地运行

安装 Node.js 和 npm 后，从仓库根目录执行以下命令。

```sh
cd botanical-src
npm ci
npm run dev
```

保留根目录的素材和 App 文件夹。运行 `npm run build` 和 `npm run test:sites` 检查构建，详见[构建与发布说明](../../botanical-src/README.md)。

## 来源与使用权限

- 星系着色器采用 Frank Hugenroth 的 [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt)，由 [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy) 移植到 Three.js。[在线演示](https://cosmos-museum-galaxy.vercel.app/) · [源码与本站适配说明](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md)
- 交互设计参考 [Rogier de Boevé 的作品集案例](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)和[摄影集布局参考](https://www.pinterest.com/pin/865817097136564398/)。
- 字体和品牌图标分别来自 [Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md) 和 [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md)。旧版照片悬停效果见[第三方声明](../../THIRD_PARTY_NOTICES.md)。

本仓库尚未采用统一的开源许可证。若想复用原创代码、照片或项目图纸，请联系相应权利人。第三方组件各有使用条款，星系着色器的具体许可仍待核实。

[关于我](https://yaohui.me/#experience) · [联系方式](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [邮箱](mailto:huiyao0607@sjtu.edu.cn)
