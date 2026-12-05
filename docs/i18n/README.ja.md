# Hui Yao · インタラクティブ・ポートフォリオ

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

Hui Yao（惠尧）です。AI プロダクトの設計、操作できるプロトタイプの開発、環境システムの研究に取り組んでいます。[yaohui.me](https://yaohui.me/) では、花を咲かせたアサガオのつるが、7 つのプロジェクトの目次を兼ねています。つるに付いたラベルか、一覧のタイトルを選ぶと、各プロジェクトを開けます。

[![渦巻銀河を背景に青いアサガオが咲き、右側に作品一覧が並ぶ](../images/portfolio-home.jpg)](https://yaohui.me/)

## 作品を見る

| プロジェクト | 見どころ・操作 |
| --- | --- |
| [01 Urban Wildlife](https://yaohui.me/#project-wildlife) | 北京の野生動物の生息環境を調べた過程をたどり、地図を動かして巣箱の設置を予約する操作を試せます。 |
| [02 HiHi Companion](https://yaohui.me/#project-hihi) | 一緒に食事をするキャラクターを選び、夕食中に会話を楽しみ、食後に気持ちを振り返ります。私はチームの中心メンバーとしてデモを単独で開発しました。チームは Food Sustainability 部門で 1 位を獲得しました。 |
| [03 Emotional Journal](https://yaohui.me/#project-mood) | [日記を書く](https://yaohui.me/?app=journal)と、気分や感情の強さに応じて図形の輪郭が変わります。日記は使用中のブラウザー内にのみ保存されます。 |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | フィリピンのサン・シモンを対象とした調査・設計図版 13 枚を拡大して見られます。私はプロジェクトチームのリーダーを務めました。 |
| [05 BabyLM](https://yaohui.me/#project-babylm) | 研究ポスターを読み、低リソース言語の学習に関する実験結果を比較できます。 |
| [06 Plastic Waste Explorer](https://yaohui.me/#project-research) | 国と年を切り替えて廃プラスチックの貿易の流れをたどれます。[研究プラットフォーム本体](https://plasticwastedata.org/)も利用できます。 |
| [07 Photography](https://yaohui.me/#photography) | ヨーロッパ各地で撮影した 43 枚の写真を、撮影地ごとにまとめて配置しています。拡大した写真の外側をクリックすると一覧に戻ります。 |

## サイトの仕組み

- **インターフェース**　[React](../../botanical-src/src/App.jsx) で英語と簡体字中国語の表示、URL ハッシュによる画面遷移、各作品の表示を管理しています。Three.js のシーンはマウントしたまま、[記事の表示レイヤー](../../botanical-src/src/ReadingTransition.jsx)を切り替えます。カメラの位置が変わって記事を読むスペースが生まれます。アサガオをクリックすると目次に戻ります。
- **資料とデモ**　[PDF.js](https://mozilla.github.io/pdf.js/) で必要なページをその都度描画します。HiHi は元のアプリを iframe に埋め込んでいます。[日記](../../botanical-src/src/JournalApp.jsx)はブラウザーのローカルストレージを使う React コンポーネントです。PDF の素材は [Python スクリプト](../../botanical-src/scripts/)で、写真は[別のスクリプト](../../scripts/build_photography.py)で準備します。
- **ビルドと公開**　[Vite](../../botanical-src/vite.config.mjs) でフロントエンドをバンドルします。GitHub Pages が `main` ブランチのルートからビルド済みの HTML とアセットを配信します。編集用のソースは [botanical-src](../../botanical-src/) にあります。

## 3D シーンの仕組み

1. **モデル**　[flower-model.js](../../botanical-src/src/flower-model.js) がブラウザー上でアサガオを生成します。つるには曲線に沿ったチューブ、ラッパ形の花と葉には独自のメッシュを使い、花瓶は断面の輪郭を軸のまわりに回転させて作ります。花は立体で、手前の花が奥の花を遮ります。作品の画像は記事内にのみ表示します。
2. **動き**　[scene.js](../../botanical-src/src/scene.js) がポインターの位置からレイを飛ばし、波紋を起こす花を特定します。ドラッグするとアサガオが回転します。Flow、Ripple、Porcelain の 3 つの効果は自動で切り替わります。[花粉、光のリボン、呼吸するように動く花びら、周囲を巡る文字](../../botanical-src/src/effects/)はそれぞれ独立して動きます。
3. **被写界深度**　距離を変えて重ねた[霧のレイヤー](../../botanical-src/src/spatial-stage.js)が、カメラの動きに合わせてずれます。深度情報を使った独自のぼかし処理で、花びらの輪郭はくっきりと、遠くの光は柔らかく描きます。ブルームによる光のにじみと、床面への淡い映り込みも加えています。
4. **銀河**　[GLSL アダプター](../../botanical-src/src/effects/galaxy-depth.js)がカメラから伸びるレイに沿って雲をサンプリングし、傾いた渦巻銀河を描きます。外側の星雲を青紫色に染め、明るい中心部は別に調整します。次の更新までは星空の描画結果をキャッシュし、スマートフォンでは描画解像度を下げます。

## ローカルで実行する

Node.js と npm をインストールし、リポジトリのルートで次のコマンドを実行します。

```sh
cd botanical-src
npm ci
npm run dev
```

ルートにあるアセットとデモは移動せず、そのままにしてください。ビルドを確認するには `npm run build` と `npm run test:sites` を実行します。詳しくは[ビルドとリリースの手順](../../botanical-src/README.md)をご覧ください。

## クレジットと再利用

- **銀河のシェーダー**　[Frank Hugenroth の Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt) を [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy) が Three.js 向けに移植しました。[デモ](https://cosmos-museum-galaxy.vercel.app/) · [出典と変更内容](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md)
- **操作や演出の参考**　[Rogier de Boevé のポートフォリオ制作事例](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)と[写真のレイアウト例](https://www.pinterest.com/pin/865817097136564398/)
- **書体とロゴ**　[Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md) と [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md) を使用しています。以前使用していた写真のホバー効果の出典は[第三者の著作物に関する表記](../../THIRD_PARTY_NOTICES.md)に記載しています。

リポジトリ全体に適用されるオープンソースライセンスはありません。独自のコード、写真、プロジェクトの図版を再利用する場合は、それぞれの権利者にお問い合わせください。第三者が提供するコンポーネントには、各提供元の利用条件が適用されます。銀河のシェーダーに適用されるライセンスの詳細は未確認です。

[プロフィール](https://yaohui.me/#experience) · [お問い合わせ](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [メール](mailto:huiyao0607@sjtu.edu.cn)
