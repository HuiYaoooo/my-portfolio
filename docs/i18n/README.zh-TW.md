# Hui Yao 個人網站

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

我是惠尧 🤗 努力成為終身學習者。<br>
外向觀察，內向探索。

這個儲存庫收錄了我的個人作品集網站 [yaohui.me](https://yaohui.me/) 的原始碼。

[![個人網站首頁，中央是牽牛花與星系，右側是作品目錄](../images/portfolio-home.jpg)](https://yaohui.me/)

## 網站資訊架構

網站分為 **Work、About 和 Contact** 三個部分，可切換中文與英文。

首頁就是 Work。七個專案分成四類，每個專案都有可直接分享的網址。

| 類別 | 作品 |
|---|---|
| 產品與互動 | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| 景觀與韌性 | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| AI 與資料 | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| 攝影 | [Photography](https://yaohui.me/#photography) |

[About](https://yaohui.me/#experience) 收錄我的學歷、實習、專案與創業經歷，以及獲獎紀錄。[Contact](https://yaohui.me/#contact) 列出聯絡方式、社群帳號和網站製作資訊。

## 互動方式

首頁中央的牽牛花也是一份作品目錄。七個專案沿著花藤由下往上排列，與右側的文字目錄一一對應。點選花藤旁的標籤或專案名稱，鏡頭就會平移，內文隨之在左側展開。點選牽牛花即可回到首頁。

在專案頁面就能直接操作產品原型。

攝影集中的 43 張照片依拍攝地在歐洲的相對位置聚集。點選照片即可放大，再點一下周圍的空白處就能回到全景。

## 技術架構

網站將可閱讀、可操作的頁面與即時繪製的 3D 場景分開處理。兩者共用導覽狀態，切換作品時不必重新載入模型。

| 模組 | 實作方式 |
|---|---|
| 頁面與導覽 | React 依網址中 `#` 後的路徑切換專案，並管理中英文內容。標題、連結和內文都使用 HTML，讓文字保持清晰，也能直接選取。 |
| 場景與互動 | Three.js 和 WebGL 負責繪製模型、光照與背景。將 3D 座標投影到螢幕上，就能讓可點選的文字標籤隨花藤移動。 |
| 設計圖與攝影 | Python 腳本預先分割 PDF，並產生不同尺寸的照片。瀏覽設計圖時先顯示整頁預覽，放大後再由 PDF.js 繪製對應頁面。 |
| 產品原型 | HiHi 透過 iframe 嵌入原版 App，在專案頁面就能切換用餐階段。Emotional Journal 使用獨立的 React 介面，日記儲存在目前使用的瀏覽器裡。 |
| 建置與發布 | Vite 將原始碼打包成靜態檔案，再由 GitHub Pages 發布至自訂網域 `yaohui.me`。 |

## 3D 場景

### 牽牛花與花瓶

整株牽牛花都在瀏覽器中生成。藤蔓沿著空間曲線生長，花冠和葉片以自訂網格塑形。花瓶由側面輪廓繞軸旋轉成形，瓶口和底座各加了一圈凸緣。

瓶身的深藍釉色、細微顆粒和縱向波紋都由著色器繪製。轉動模型時，反光會沿著瓶口和瓶腹移動。在流光模式下，一道亮紋會緩緩掠過瓶身。游標劃過花朵時，程式透過射線偵測找出接觸點，漣漪從那裡向外擴散，經過瓶身時也會短暫照亮釉面。

[模型原始碼](../../botanical-src/src/flower-model.js) · [材質與互動原始碼](../../botanical-src/src/scene.js)

### 景深與視差

霧層分布在遠近不同的位置。鏡頭移動時，近處的花粉和光帶位移較明顯，遠處的霧與星系則變化較慢。景深效果依據場景中的距離資訊，讓花瓣邊緣保持清晰，遠處的光線逐漸柔化。

文字沿著一條傾斜、起伏的軌道環繞花藤，經過花葉後方時會被遮住。地面上則隱約可見花瓶的倒影。

[空間與霧層原始碼](../../botanical-src/src/spatial-stage.js) · [環繞文字原始碼](../../botanical-src/src/effects/orbit-text.js)

### 星系與星雲

背景採用 *Pegasus Galaxy* 著色器，沿著鏡頭視線逐步對雲層取樣，繪出傾斜的螺旋星系。本站將外圍星雲調成藍紫色，獨立控制星系核心的亮度，並在星系與花朵之間保留一層薄霧。

星空與前景的更新頻率不同。手機版會降低星空的繪製解析度，把更多運算資源留給模型和觸控互動。

[星系效果調整原始碼](../../botanical-src/src/effects/galaxy-depth.js)

## 來源與致謝

- **星系著色器**　Frank Hugenroth 的 [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt)，以及 Sebastián Vasquez 的 [Three.js 移植版](https://github.com/CosmosMuseum/cosmos-museum-galaxy)。
- **設計參考**　目錄與 3D 場景之間的切換靈感來自 [Rogier de Boevé 的作品集案例](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)。照片在空間中的排列方式則參考了[這份攝影集](https://www.pinterest.com/pin/865817097136564398/)。

[在本機執行與建置](../../botanical-src/README.md) · [第三方聲明](../../THIRD_PARTY_NOTICES.md) · [聯絡我](https://yaohui.me/#contact)

## 作品著作權聲明

**© 2026 惠尧（Hui Yao）· 保留所有權利**

本聲明適用於本儲存庫及 yaohui.me 中由我享有著作權的攝影、插畫、設計圖及作品 PDF。歡迎分享作品頁面的連結。

除法律或平台條款允許的使用外，如需轉載、改作、重新發布這些作品或作商業用途，請事先取得我的書面許可。署名不能代替授權。合作作品及第三方素材的權利歸各權利人所有。

[聯絡我申請授權](https://yaohui.me/#contact)
