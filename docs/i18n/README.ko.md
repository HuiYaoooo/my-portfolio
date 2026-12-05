# Hui Yao의 개인 웹사이트

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md)

저는 후이야오(惠尧)입니다 🤗 평생 배우는 사람이 되려고 노력합니다.<br>
바깥세상을 관찰하고 제 안을 탐색합니다.

이 저장소에는 제 개인 포트폴리오 사이트 [yaohui.me](https://yaohui.me/)의 소스 코드가 담겨 있습니다.

[![개인 웹사이트 첫 화면. 중앙에는 나팔꽃과 은하가, 오른쪽에는 작품 목록이 보입니다.](../images/portfolio-home.jpg)](https://yaohui.me/)

## 사이트 정보 구조

사이트는 **Work, About, Contact** 세 부분으로 구성되어 있으며 중국어와 영어 중 원하는 언어를 선택할 수 있습니다.

첫 화면은 Work입니다. 일곱 프로젝트를 네 분야로 나누었고, 각 프로젝트에는 바로 공유할 수 있는 고유 주소가 있습니다.

| 분야 | 작품 |
|---|---|
| 제품과 인터랙션 | [Urban Wildlife](https://yaohui.me/#project-wildlife) · [HiHi Companion](https://yaohui.me/#project-hihi) · [Emotional Journal](https://yaohui.me/#project-mood) |
| 조경과 회복탄력성 | [A Circular Floodplain](https://yaohui.me/#project-philippines) |
| AI와 데이터 | [BabyLM](https://yaohui.me/#project-babylm) · [Plastic Waste Explorer](https://yaohui.me/#project-research) |
| 사진 | [Photography](https://yaohui.me/#photography) |

[About](https://yaohui.me/#experience)에는 학력, 인턴십, 프로젝트와 창업 경험, 수상 내역을 정리했습니다. [Contact](https://yaohui.me/#contact)에는 연락처, 소셜 미디어 계정, 사이트 제작 정보를 모았습니다.

## 화면과 상호작용

첫 화면 중앙의 나팔꽃도 작품 목차 역할을 합니다. 덩굴을 따라 아래에서 위로 배치한 일곱 프로젝트는 오른쪽 목록의 각 항목과 일대일로 대응합니다. 덩굴에 달린 이름표나 목록의 프로젝트 이름을 누르면 카메라가 옆으로 이동하면서 왼쪽에 본문이 펼쳐집니다. 꽃을 누르면 첫 화면으로 돌아갑니다.

제품 프로토타입은 각 프로젝트 페이지에서 바로 사용해 볼 수 있습니다.

사진집에는 유럽 각 촬영지의 상대적인 위치에 맞춰 사진 43장을 무리 지어 배치했습니다. 사진을 누르면 확대되고, 주변의 빈 공간을 누르면 전체 보기로 돌아갑니다.

## 기술 구조

글을 읽고 조작하는 페이지와 실시간으로 렌더링하는 3D 장면을 분리했습니다. 둘이 탐색 상태를 공유하므로 작품을 바꿀 때마다 모델을 다시 불러올 필요가 없습니다.

| 모듈 | 구현 방식 |
|---|---|
| 페이지와 탐색 | React가 주소에서 `#` 뒤에 오는 경로에 따라 프로젝트를 전환하고 중국어와 영어 콘텐츠를 관리합니다. 제목, 링크, 본문은 HTML로 표시해 글자가 선명하고 텍스트를 선택할 수 있습니다. |
| 장면과 인터랙션 | Three.js와 WebGL로 모델, 조명, 배경을 렌더링합니다. 3D 좌표를 화면에 투영해 클릭할 수 있는 이름표가 덩굴을 따라 움직이게 합니다. |
| 도면과 사진 | Python 스크립트로 PDF를 미리 페이지별로 나누고 사진을 여러 크기로 만듭니다. 도면을 열면 먼저 페이지 전체의 미리보기가 나타나고, 확대하면 PDF.js가 해당 페이지를 렌더링합니다. |
| 제품 프로토타입 | HiHi는 기존 앱을 iframe에 삽입해 프로젝트 페이지에서 식사 단계를 바꿀 수 있습니다. Emotional Journal은 별도의 React 화면을 사용하며 일기는 현재 사용 중인 브라우저에 저장됩니다. |
| 빌드와 배포 | Vite로 소스 코드를 정적 파일로 묶고 GitHub Pages를 통해 사용자 지정 도메인 `yaohui.me`에 배포합니다. |

## 3D 장면

### 나팔꽃과 꽃병

나팔꽃 한 포기를 통째로 브라우저에서 생성합니다. 덩굴은 3D 곡선을 따라 자라며 꽃부리와 잎은 직접 설계한 메시로 모양을 잡습니다. 꽃병은 옆면의 윤곽선을 축을 중심으로 회전시켜 만들고, 입구와 받침에는 테두리가 한 바퀴씩 도드라지게 했습니다.

꽃병 표면의 짙푸른 유약 빛깔, 미세한 입자와 세로 물결무늬는 셰이더로 그립니다. 모델을 돌리면 하이라이트가 꽃병의 입구와 둥근 몸통을 따라 움직입니다. Flow 모드에서는 빛 한 줄기가 꽃병 표면을 천천히 스칩니다. 마우스로 꽃을 스치면 레이캐스팅으로 찾은 접점에서 물결이 퍼져 나갑니다. 물결이 꽃병을 지날 때는 유약을 입힌 표면도 잠깐 밝아집니다.

[모델 소스 코드](../../botanical-src/src/flower-model.js) · [재질 및 인터랙션 소스 코드](../../botanical-src/src/scene.js)

### 피사계 심도와 시차

안개층은 서로 다른 거리에 배치했습니다. 카메라가 움직이면 가까운 꽃가루와 빛의 띠는 움직임이 두드러지고, 멀리 있는 안개와 은하는 천천히 변합니다. 장면 속 거리 정보를 바탕으로 피사계 심도를 표현해 꽃잎 가장자리는 선명하게 유지하고 멀리 있는 빛은 점차 부드럽게 흐립니다.

글자는 비스듬히 기울어져 위아래로 굽이치는 궤도를 따라 덩굴 주위를 돕니다. 꽃이나 잎 뒤를 지날 때는 글자가 가려지고 바닥에는 꽃병이 희미하게 비칩니다.

[공간과 안개층 소스 코드](../../botanical-src/src/spatial-stage.js) · [덩굴 주위를 도는 글자 소스 코드](../../botanical-src/src/effects/orbit-text.js)

### 은하와 성운

배경에는 *Pegasus Galaxy* 셰이더를 사용합니다. 카메라의 시선을 따라 구름층을 단계적으로 샘플링해 기울어진 나선은하를 그립니다. 이 사이트에서는 바깥쪽 성운을 청보라색으로 바꾸고 은하 중심부의 밝기를 따로 조절했습니다. 은하와 꽃 사이에는 옅은 안개층을 남겨 두었습니다.

별이 빛나는 하늘과 전경은 서로 다른 주기로 갱신합니다. 휴대전화에서는 하늘의 렌더링 해상도를 낮춰 모델 렌더링과 터치 입력 처리에 더 많은 자원을 할당합니다.

[은하 렌더링을 조정하는 소스 코드](../../botanical-src/src/effects/galaxy-depth.js)

## 출처와 감사의 말

- **은하 셰이더**　Frank Hugenroth의 [Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt)와 Sebastián Vasquez가 [Three.js로 이식한 버전](https://github.com/CosmosMuseum/cosmos-museum-galaxy)을 사용했습니다.
- **디자인 참고 자료**　목차와 3D 장면 사이의 전환은 [Rogier de Boevé의 포트폴리오 제작 사례](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)에서 영감을 얻었습니다. 공간에 사진을 배치하는 방식은 [이 사진집 사례](https://www.pinterest.com/pin/865817097136564398/)를 참고했습니다.

[로컬 실행 및 빌드](../../botanical-src/README.md) · [제3자 저작물 고지](../../THIRD_PARTY_NOTICES.md) · [연락하기](https://yaohui.me/#contact)

## 작품 저작권 안내

**© 2026 惠尧（Hui Yao）· 모든 권리 보유**

이 안내는 이 저장소와 yaohui.me에 게시된 사진, 일러스트, 설계 도면, 작품 PDF 중 제가 저작권을 보유한 자료에 적용됩니다. 작품 페이지 링크는 자유롭게 공유해 주세요.

법률이나 플랫폼 이용약관에서 허용하는 경우를 제외하고, 이 작품들을 전재·각색·재게시하거나 상업적으로 이용하려면 사전에 저에게 서면 허락을 받아 주세요. 저작자 이름을 밝히는 것만으로는 이용 허락을 대신할 수 없습니다. 공동 제작한 작품과 제3자 자료의 권리는 각 권리자에게 있습니다.

[이용 허락 문의하기](https://yaohui.me/#contact)
