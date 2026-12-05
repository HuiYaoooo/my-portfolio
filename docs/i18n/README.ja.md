# Hui Yao の個人サイト

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

惠尧です 🤗 生涯学び続けることを目指しています。<br>
外の世界を観察し、自分の内面を探ります。

このリポジトリには、私のポートフォリオサイト [yaohui.me](https://yaohui.me/) のソースコードを収めています。

[![個人サイトのトップページ。中央にアサガオと銀河、右側に作品一覧が並ぶ](../images/portfolio-home.jpg)](https://yaohui.me/)

## サイトの構成

サイトは **Work、About、Contact** の 3 つのセクションで構成され、中国語と英語を切り替えられます。

トップページが Work です。7 つのプロジェクトを 4 つの分野に分けて紹介しています。それぞれのページの URL を直接共有できます。

| 分野 | 作品 |
|---|---|
| プロダクトとインタラクション | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| ランドスケープとレジリエンス | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| AI とデータ | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| 写真 | [Photography](https://yaohui.me/#photography) |

[About](https://yaohui.me/#experience) では学歴、インターンシップ、プロジェクトや起業の経験、受賞歴を紹介しています。[Contact](https://yaohui.me/#contact) には連絡先、SNS アカウント、サイトの制作情報をまとめています。

## 操作と画面の動き

トップページの中央にあるアサガオも作品の目次になっています。つるに沿って下から上へ 7 つのプロジェクトが並び、右側の一覧と一つずつ対応しています。つるに付いたラベルか一覧の作品名をクリックすると、カメラが横に移動し、左側に本文が開きます。花をクリックするとトップページに戻ります。

プロダクトのプロトタイプは、各プロジェクトのページでそのまま操作できます。

写真集では、ヨーロッパでの撮影地の位置関係に合わせて 43 枚の写真をグループごとに配置しています。写真をクリックすると拡大し、その周囲の余白をクリックすると全体表示に戻ります。

## 技術構成

文章を読んだり操作したりするページと、リアルタイムで描画する 3D シーンを分けています。両者がナビゲーションの状態を共有するため、作品を切り替えてもモデルを読み込み直す必要はありません。

| モジュール | 実装 |
|---|---|
| ページとナビゲーション | React が URL の `#` に続くパスに応じてプロジェクトを切り替え、中国語と英語のコンテンツを管理します。見出し、リンク、本文には HTML を使い、文字を鮮明に表示し、選択できるようにしています。 |
| シーンと操作 | Three.js と WebGL でモデル、照明、背景を描画します。3D 座標を画面上に投影することで、クリックできるラベルがつるの動きに追従します。 |
| 図面と写真 | Python スクリプトで事前に PDF をページごとに分割し、写真を複数のサイズで書き出します。図面はまずページ全体のプレビューを表示し、拡大すると PDF.js がそのページを描画します。 |
| プロトタイプ | HiHi は元のアプリを iframe に埋め込み、プロジェクトのページから食事の各段階を切り替えられます。Emotional Journal は独立した React の画面を使い、日記を使用中のブラウザーに保存します。 |
| ビルドと公開 | Vite でソースコードを静的ファイルにまとめ、GitHub Pages で独自ドメイン `yaohui.me` に公開しています。 |

## 3D シーン

### アサガオと花瓶

アサガオは株全体をブラウザー上で生成します。つるは 3D 空間の曲線に沿って伸び、花冠と葉は独自のメッシュで形作ります。花瓶は側面の輪郭を軸のまわりに回転させて作り、口と台座にそれぞれ一周、盛り上がった縁を付けています。

花瓶の深い青の釉薬、細かな粒子、縦の波模様はシェーダーで描きます。モデルを回すと、口や胴の丸みに沿ってハイライトが移動します。Flow モードでは、一筋の光が花瓶の表面をゆっくりと横切ります。花の上でマウスを動かすと、レイキャストで検出した接点から波紋が広がり、花瓶を通り過ぎる瞬間には釉薬の表面もほのかに光ります。

[モデルのソースコード](../../botanical-src/src/flower-model.js) · [マテリアルと操作のソースコード](../../botanical-src/src/scene.js)

### 被写界深度と視差

霧の層を異なる距離に配置しています。カメラが動くと、近くの花粉や光の帯は大きく動き、遠くの霧や銀河はゆっくりと変化します。シーン内の距離情報を使って被写界深度を表現し、花びらの縁はくっきりと、遠くの光ほど柔らかく描きます。

文字は、傾きとうねりのある軌道に沿ってつるのまわりを巡り、花や葉の後ろを通ると隠れます。床面には花瓶がうっすらと映り込みます。

[空間と霧のソースコード](../../botanical-src/src/spatial-stage.js) · [周回する文字のソースコード](../../botanical-src/src/effects/orbit-text.js)

### 銀河と星雲

背景には *Pegasus Galaxy* シェーダーを使い、カメラの視線に沿って雲の層を少しずつサンプリングしながら、傾いた渦巻銀河を描きます。このサイトでは外側の星雲を青紫色にし、銀河の中心部の明るさを個別に調整しています。銀河と花の間には薄い霧の層を残しています。

星空と前景の更新頻度は別々に設定しています。スマートフォンでは星空の描画解像度を下げ、モデルの描画とタッチ操作により多くの処理能力を割り当てます。

[銀河の描画を調整するソースコード](../../botanical-src/src/effects/galaxy-depth.js)

## 出典と謝辞

- **銀河のシェーダー**　Frank Hugenroth の [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt) と、Sebastián Vasquez による [Three.js 移植版](https://github.com/CosmosMuseum/cosmos-museum-galaxy)を使用しています。
- **デザインの参考**　目次と 3D シーンの切り替えは [Rogier de Boevé のポートフォリオ制作事例](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)から着想を得ました。写真の空間配置には[こちらの写真集の事例](https://www.pinterest.com/pin/865817097136564398/)を参考にしました。

[ローカルでの実行とビルド](../../botanical-src/README.md) · [第三者の著作物に関する表記](../../THIRD_PARTY_NOTICES.md) · [お問い合わせ](https://yaohui.me/#contact)
