# Urban Wildlife · 城市动物回归计划

北京老城动物友好社区的交互原型。可以浏览社区、发布图文、编辑个人主页，也可以拖动地图，选择五种动物的示意点位，阅读科普并体验预约搭建。

<img src="docs/community.png" width="230" alt="社区首页"> <img src="docs/map.png" width="230" alt="北京老城装置分布地图">

## 本地运行

使用 Node.js 22 或 24，在本 README 所在目录执行。

```sh
npm ci
npm run dev
```

打开终端显示的网址。默认从开屏进入，也可以在网址末尾添加以下参数。

| 入口 | 地址参数 |
| --- | --- |
| 地图 | `?demo=urban&app=map` |
| 发帖 | `?demo=urban&app=compose` |
| 我的主页 | `?demo=urban&app=me` |

可切换中英文操作提示，App 原始界面为中文。运行 `npm run build` 生成静态站点，再用 `npm run preview` 预览。

## 演示范围

登录、发帖和预约均为本地模拟。刷新页面或重新开始会清空本次操作。地图只覆盖北京老城部分街区，无需定位权限或地图 API 密钥。动物标记为方案示意，无实际预约服务。

## 素材与署名

- 原始界面图位于 `public/assets/urban-wildlife-ui`。
- [北京矢量底图](src/media/wildlife/beijing-map.json) 取自 [OpenFreeMap](https://openfreemap.org/)，经裁切和简化。© [OpenMapTiles](https://openmaptiles.org/) · © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。该数据集采用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
- [Geist Sans](https://github.com/vercel/geist-font) 使用 [SIL Open Font License 1.1](src/fonts/geist/OFL.txt)。
