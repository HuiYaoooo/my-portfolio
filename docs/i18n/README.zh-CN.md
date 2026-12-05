# Hui Yao 个人网站

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

我是惠尧 🤗 努力成为终身学习者。<br>
外向观察，内向探索。

这个仓库是我的个人作品集网站 [yaohui.me](https://yaohui.me/) 的源码。

[![个人网站首页，牵牛花与星系居中，右侧是作品目录](../images/portfolio-home.jpg)](https://yaohui.me/)

## 网站信息架构

网站由 **Work、About 和 Contact** 三部分组成，支持中英文切换。

首页即 Work。七个项目分为四类，每个项目都有可以直接分享的网址。

| 类别 | 作品 |
|---|---|
| 产品与交互 | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| 景观与韧性 | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| AI 与数据 | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| 摄影 | [Photography](https://yaohui.me/#photography) |

[About](https://yaohui.me/#experience) 收录教育、实习、项目、创业经历与荣誉。[Contact](https://yaohui.me/#contact) 汇集联系方式、社交账号和网站制作信息。

## 交互形式

首页中央的牵牛花也是一份作品目录。七个项目沿花藤自下而上排列，与右侧的文字目录一一对应。点击花藤标注或项目名称，镜头平移，正文在左侧展开。点花即可回到首页。

产品原型可以直接在项目页操作。

摄影集里的 43 张照片按拍摄地在欧洲的相对位置聚集。点击照片放大，点击周围空白处回到全景。

## 技术架构

网站把可阅读、可操作的页面和实时渲染的三维场景分开。两者共享导航状态，切换作品时不需要重新加载模型。

| 模块 | 实现方式 |
|---|---|
| 页面与导航 | React 根据网址中 `#` 后的路径切换项目，并管理中英文内容。标题、链接和正文使用 HTML，保持文字清晰、可选中。 |
| 场景与交互 | Three.js 和 WebGL 渲染模型、光照与背景。三维坐标投影到屏幕上，让可点击的文字标注跟随花藤移动。 |
| 图纸与摄影 | Python 脚本预先拆分 PDF，并生成不同尺寸的照片。浏览图纸时先显示整页预览，放大后由 PDF.js 按需渲染对应页面。 |
| 产品原型 | HiHi 通过 iframe 接入原版 App，项目页可以切换用餐阶段。Emotional Journal 使用独立的 React 界面，日记保存在当前浏览器。 |
| 构建与发布 | Vite 将源码打包成静态文件，由 GitHub Pages 发布到自定义域名 `yaohui.me`。 |

## 三维场景

### 牵牛花与花瓶

整株牵牛花在浏览器中生成。藤蔓沿三维曲线生长，花冠和叶片由自定义网格塑形。花瓶由侧面轮廓绕轴旋转成型，瓶口和底座分别加了一圈凸缘。

瓶身的深蓝釉色、细颗粒和纵向波纹由着色器绘制。转动模型时，高光沿瓶口和瓶腹移动。流光模式下，一道亮纹缓缓掠过瓶身。鼠标扫过花朵时，程序通过射线检测找到接触点，波纹从那里向外扩散，经过瓶身时也会短暂照亮釉面。

[模型源码](../../botanical-src/src/flower-model.js) · [材质与交互源码](../../botanical-src/src/scene.js)

### 景深与视差

雾层分布在不同距离。镜头移动时，近处的花粉和光带移动得更明显，远处的雾与星系变化更慢。景深处理读取场景中的距离信息，让花瓣边缘保持清晰，远处的光逐渐柔化。

文字沿一条倾斜、起伏的轨道绕花藤运行。它经过花叶后方时会被遮挡，地面则隐约映出花瓶的倒影。

[空间与雾层源码](../../botanical-src/src/spatial-stage.js) · [环绕文字源码](../../botanical-src/src/effects/orbit-text.js)

### 星系与星云

背景基于 *Pegasus Galaxy* 着色器，沿镜头视线逐步采样云层，绘制倾斜的螺旋星系。本站将外围星云调成蓝紫色，单独控制星核亮度，并在星系与花之间保留一层薄雾。

星空和前景以不同频率更新。手机端降低星空的渲染分辨率，让更多性能留给模型和触控交互。

[星系适配源码](../../botanical-src/src/effects/galaxy-depth.js)

## 来源与致谢

- **星系着色器**　Frank Hugenroth 的 [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt)，以及 Sebastián Vasquez 的 [Three.js 移植版](https://github.com/CosmosMuseum/cosmos-museum-galaxy)。
- **设计参考**　[Rogier de Boevé 的作品集案例](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/) 启发了目录与三维场景之间的切换。[摄影集参考](https://www.pinterest.com/pin/865817097136564398/) 启发了照片在空间中的排布。

[本地运行与构建](../../botanical-src/README.md) · [第三方声明](../../THIRD_PARTY_NOTICES.md) · [联系我](https://yaohui.me/#contact)

## 作品版权声明

**© 2026 惠尧（Hui Yao）· 保留所有权利**

本声明适用于本仓库及 yaohui.me 中由我享有版权的摄影、插画、设计图纸和作品 PDF。欢迎分享作品页面的链接。

除法律或平台条款允许的使用外，转载、改编、再发布或商业使用这些作品，请事先取得我的书面许可。署名不能代替授权。合作作品及第三方素材的权利归相应权利人所有。

[联系我申请授权](https://yaohui.me/#contact)
