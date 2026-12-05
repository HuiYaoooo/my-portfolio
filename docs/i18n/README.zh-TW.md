# 惠尧 · 互動作品集

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

我是惠尧（Hui Yao）。我設計 AI 產品、製作互動原型，也研究環境系統。在 [yaohui.me](https://yaohui.me/) 首頁，攀藤而上的牽牛花也是七件作品的目錄。點選藤蔓旁的標籤或右側清單中的標題，就能打開作品。

[![藍色牽牛花以螺旋星系為背景，右側列出作品目錄](../images/portfolio-home.jpg)](https://yaohui.me/)

## 瀏覽作品

| 作品 | 可以怎麼體驗 |
| --- | --- |
| [01 城市動物回歸](https://yaohui.me/#project-wildlife) | 先看看北京的野生動物棲地研究，再拖曳地圖，試著預約巢箱搭建活動。 |
| [02 HiHi 陪伴系統](https://yaohui.me/#project-hihi) | 餐前選擇想要的陪伴方式，邊吃邊聊，餐後再回顧自己的感受。我是團隊的核心成員，獨立完成了這個產品原型。作品獲得食品永續組第一名。 |
| [03 情緒日記](https://yaohui.me/#project-mood) | [寫一篇日記](https://yaohui.me/?app=journal)，看看圖案的輪廓如何隨心情和感受強度改變。個人日記只會儲存在目前使用的瀏覽器裡。 |
| [04 循環洪氾平原](https://yaohui.me/#project-philippines) | 放大檢視 13 張研究與設計圖，了解我們在菲律賓聖西蒙（San Simon）提出的規劃方案。我擔任這個專案的組長。 |
| [05 BabyLM](https://yaohui.me/#project-babylm) | 閱讀研究海報，比較模型學習低資源語言的成效。 |
| [06 廢塑膠研究平台](https://yaohui.me/#project-research) | 切換國家和年份，追蹤廢塑膠的貿易流向，也可以開啟[完整研究平台](https://plasticwastedata.org/)。 |
| [07 攝影集](https://yaohui.me/#photography) | 依歐洲各地的拍攝位置瀏覽 43 張照片。放大後，點一下照片外的空白處即可返回。 |

## 網站如何運作

- **使用者介面**　[React](../../botanical-src/src/App.jsx) 負責顯示英文與簡體中文內容，並依網址中井字號後的片段切換頁面。切換[閱讀區](../../botanical-src/src/ReadingTransition.jsx)的內容時，Three.js 場景會持續運作，鏡頭會移動，為文章留出空間。點選牽牛花即可回到目錄。
- **文件與互動原型**　[PDF.js](https://mozilla.github.io/pdf.js/) 會在需要時逐頁繪製 PDF。HiHi 透過 iframe 嵌入原版 App。[情緒日記](../../botanical-src/src/JournalApp.jsx) 是 React 元件，資料儲存在瀏覽器本機。[Python 腳本](../../botanical-src/scripts/) 負責處理 PDF 素材，照片則由[另一支腳本](../../scripts/build_photography.py)處理。
- **建置與託管**　[Vite](../../botanical-src/vite.config.mjs) 負責打包前端。GitHub Pages 從 `main` 分支的根目錄提供建置完成的 HTML 和網站資源。可編輯的原始碼放在 [botanical-src](../../botanical-src/)。

## 3D 場景的製作方式

1. **模型**　[flower-model.js](../../botanical-src/src/flower-model.js) 直接在瀏覽器裡建立牽牛花模型。沿曲線延伸的管狀結構構成藤蔓，自訂網格構成喇叭形的花朵和葉片，花瓶則由剖面輪廓繞軸旋轉而成。花朵之間有實際的前後距離，會隨視角互相遮擋。作品圖片只出現在文章裡。
2. **動態與互動**　[scene.js](../../botanical-src/src/scene.js) 從游標位置投射一條射線，判斷要在哪朵花上觸發漣漪。拖曳即可旋轉整株牽牛花。Flow、Ripple 和 Porcelain 三種效果會自動輪播。[花粉、光帶、輕輕舒張的花瓣和環繞的文字](../../botanical-src/src/effects/)各自有獨立的動畫。
3. **景深**　鏡頭移動時，遠近不同的[霧層](../../botanical-src/src/spatial-stage.js)會產生視差。自訂的散景處理會依場景深度柔化遠處的光點，讓花瓣保持清晰。場景中還有柔和的光暈和隱約可見的地面倒影。
4. **星系**　[GLSL 轉接程式](../../botanical-src/src/effects/galaxy-depth.js) 沿著鏡頭射線對雲層取樣，繪出傾斜的螺旋星系。外圍星雲呈藍紫色，明亮的核心則獨立調整。兩次更新之間會重用快取的星空畫面，手機上則降低繪製解析度。

## 在本機執行

安裝 Node.js 和 npm 後，從儲存庫根目錄執行以下指令。

```sh
cd botanical-src
npm ci
npm run dev
```

請將根目錄下的網站資源與互動原型保留在原處。執行 `npm run build` 和 `npm run test:sites` 檢查建置結果。詳見[建置與發布說明](../../botanical-src/README.md)。

## 來源與使用授權

- **星系著色器**　[Frank Hugenroth 的 Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt) 由 [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy) 改寫為 Three.js 版本。[線上示範](https://cosmos-museum-galaxy.vercel.app/) · [原始碼與改寫說明](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md)
- **互動設計參考**　[Rogier de Boevé 的作品集案例分析](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)與[攝影集的版面參考](https://www.pinterest.com/pin/865817097136564398/)。
- **字型與品牌標誌**　[Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md) 和 [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md)。早期版本中，游標移經照片時觸發的特效，其來源列於[第三方授權聲明](../../THIRD_PARTY_NOTICES.md)。

本儲存庫沒有適用於整個專案的開源授權。若要使用原創程式碼、照片或設計圖，請聯絡各項內容的權利人。第三方元件各有其使用條款。星系著色器的具體授權條款尚待確認。

[關於我](https://yaohui.me/#experience) · [聯絡方式](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [電子郵件](mailto:huiyao0607@sjtu.edu.cn)
