# Hui Yao · 인터랙티브 포트폴리오

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt.md)

[![Website](https://img.shields.io/badge/Live-yaohui.me-284b73)](https://yaohui.me/) [![React](https://img.shields.io/badge/React-19-237694)](https://react.dev/) [![Three.js](https://img.shields.io/badge/Three.js-WebGL-534c8b)](https://threejs.org/) [![Vite](https://img.shields.io/badge/Vite-6-604eb2)](https://vite.dev/)

저는 Hui Yao(惠尧)입니다. AI 제품을 설계하고 인터랙티브 프로토타입을 개발하며 환경 시스템을 연구합니다. [yaohui.me](https://yaohui.me/)에서는 나팔꽃이 핀 덩굴이 일곱 프로젝트의 목차 역할도 합니다. 덩굴에 달린 이름표나 목록의 제목을 누르면 해당 프로젝트가 열립니다.

[![나선은하를 배경으로 푸른 나팔꽃이 피어 있고 오른쪽에 프로젝트 목록이 보이는 화면](../images/portfolio-home.jpg)](https://yaohui.me/)

## 작품 둘러보기

| 프로젝트 | 직접 해 볼 수 있는 것 |
| --- | --- |
| [01 Urban Wildlife](https://yaohui.me/#project-wildlife) | 베이징의 야생동물 서식지 조사 과정을 살펴보세요. 지도를 움직여 장소를 찾고 새집 설치 활동을 예약해 볼 수 있습니다. |
| [02 HiHi Companion](https://yaohui.me/#project-hihi) | 함께 식사할 캐릭터를 고르고, 저녁을 먹으며 대화를 나눈 뒤 식사 후 기분을 돌아보세요. 저는 팀의 핵심 멤버로서 데모를 단독으로 개발했습니다. 팀은 Food Sustainability 부문에서 1위를 차지했습니다. |
| [03 Emotional Journal](https://yaohui.me/#project-mood) | [일기를 쓰면서](https://yaohui.me/?app=journal) 기분과 감정의 강도에 따라 도형의 윤곽이 어떻게 달라지는지 살펴보세요. 일기는 현재 사용 중인 브라우저에만 저장됩니다. |
| [04 A Circular Floodplain](https://yaohui.me/#project-philippines) | 필리핀 산시몬을 대상으로 한 연구·설계 도판 13장을 확대해 보세요. 저는 이 프로젝트의 팀장을 맡았습니다. |
| [05 BabyLM](https://yaohui.me/#project-babylm) | 연구 포스터를 읽고 저자원 언어 학습 실험의 결과를 비교해 보세요. |
| [06 Plastic Waste Explorer](https://yaohui.me/#project-research) | 국가와 연도를 바꾸며 폐플라스틱 무역 흐름을 살펴보거나 [전체 연구 플랫폼](https://plasticwastedata.org/)을 열어 보세요. |
| [07 Photography](https://yaohui.me/#photography) | 유럽 각지에서 촬영한 사진 43장을 촬영지별로 모았습니다. 확대한 사진 바깥을 클릭하면 전체 보기로 돌아갑니다. |

## 사이트 작동 방식

- **인터페이스** — [React](../../botanical-src/src/App.jsx)로 영어와 중국어 간체 표시, URL 해시를 통한 탐색, 프로젝트 화면을 관리합니다. Three.js 장면을 마운트한 상태로 유지하면서 [본문 레이어](../../botanical-src/src/ReadingTransition.jsx)를 전환합니다. 카메라가 이동해 본문을 읽을 공간을 확보합니다. 나팔꽃을 클릭하면 목차로 돌아갑니다.
- **문서와 데모** — [PDF.js](https://mozilla.github.io/pdf.js/)가 필요할 때마다 개별 페이지를 렌더링합니다. HiHi는 원래 앱을 iframe에 삽입했습니다. [감정 일기](../../botanical-src/src/JournalApp.jsx)는 브라우저의 로컬 스토리지를 사용하는 React 컴포넌트입니다. PDF 자료는 [Python 스크립트](../../botanical-src/scripts/)로, 사진은 [별도 스크립트](../../scripts/build_photography.py)로 준비합니다.
- **빌드와 호스팅** — [Vite](../../botanical-src/vite.config.mjs)로 프런트엔드를 번들링합니다. GitHub Pages는 `main` 브랜치의 루트에서 빌드된 HTML과 에셋을 제공합니다. 수정할 수 있는 사이트 소스는 [botanical-src](../../botanical-src/)에 있습니다.

## 3D 장면의 구성

1. **모델** — [flower-model.js](../../botanical-src/src/flower-model.js)가 브라우저에서 나팔꽃을 생성합니다. 곡선을 따라 이어지는 튜브로 덩굴을 만들고, 직접 설계한 메시로 나팔 모양의 꽃과 잎을 만듭니다. 꽃병은 단면의 윤곽선을 축을 중심으로 회전시켜 만듭니다. 꽃은 입체적이어서 앞쪽 꽃이 뒤쪽 꽃을 가립니다. 프로젝트 이미지는 본문에만 표시됩니다.
2. **움직임** — [scene.js](../../botanical-src/src/scene.js)가 포인터 위치에서 광선을 쏘아 어느 꽃에 물결을 일으킬지 판단합니다. 드래그하면 나팔꽃이 회전합니다. Flow, Ripple, Porcelain 효과가 자동으로 번갈아 나타납니다. [꽃가루, 빛의 리본, 숨 쉬듯 움직이는 꽃잎, 나팔꽃 주위를 도는 글자](../../botanical-src/src/effects/)는 각각 독립적으로 움직입니다.
3. **피사계 심도** — 서로 다른 거리에 배치한 [안개 레이어](../../botanical-src/src/spatial-stage.js)가 카메라의 움직임에 따라 조금씩 어긋납니다. 깊이 정보를 반영하는 보케 효과를 직접 구현해 꽃잎은 선명하게, 멀리 있는 빛은 부드럽게 표현합니다. 블룸 효과로 빛이 은은하게 번지고 바닥에는 나팔꽃이 희미하게 비칩니다.
4. **은하** — [GLSL 어댑터](../../botanical-src/src/effects/galaxy-depth.js)가 카메라에서 뻗어 나가는 광선을 따라 구름을 샘플링해 기울어진 나선은하를 그립니다. 바깥쪽 성운은 청보라색으로 물들이고 밝은 중심부는 따로 조절합니다. 다음 갱신까지 하늘의 렌더링 결과를 캐시에 보관하고 휴대전화에서는 렌더링 해상도를 낮춥니다.

## 로컬에서 실행하기

Node.js와 npm을 설치한 뒤 저장소의 루트에서 다음 명령을 실행하세요.

```sh
cd botanical-src
npm ci
npm run dev
```

루트에 있는 에셋과 데모는 원래 위치에 두세요. `npm run build`와 `npm run test:sites`를 실행해 빌드를 확인할 수 있습니다. 자세한 내용은 [빌드 및 배포 안내](../../botanical-src/README.md)를 참고하세요.

## 출처와 재사용

- **은하 셰이더** — [Frank Hugenroth의 Pegasus Galaxy](https://www.shadertoy.com/view/lty3Rt)를 [Sebastián Vasquez / Cosmos Museum](https://github.com/CosmosMuseum/cosmos-museum-galaxy)이 Three.js에 맞게 이식했습니다. [데모](https://cosmos-museum-galaxy.vercel.app/) · [출처 및 변경 사항](../../botanical-src/src/vendor/cosmos-museum/SOURCE.md)
- **인터랙션 참고 자료** — [Rogier de Boevé의 포트폴리오 제작 사례](https://tympanus.net/codrops/2024/07/26/case-study-rogier-de-boeve-portfolio-2024/)와 [사진 배치 참고 사례](https://www.pinterest.com/pin/865817097136564398/)
- **글꼴과 로고** — [Geist Sans](../../botanical-src/src/fonts/geist/SOURCE.md)와 [Simple Icons](../../botanical-src/src/vendor/simple-icons/SOURCE.md)를 사용했습니다. 이전에 사용한 사진 호버 효과의 출처는 [제3자 저작물 고지](../../THIRD_PARTY_NOTICES.md)에 기재했습니다.

저장소 전체에 적용되는 오픈 소스 라이선스는 없습니다. 이 저장소의 자체 제작 코드, 사진 또는 프로젝트 도판을 재사용하려면 해당 권리자에게 문의하세요. 제3자 컴포넌트에는 각각의 이용 조건이 적용됩니다. 은하 셰이더에 적용되는 정확한 라이선스는 아직 확인되지 않았습니다.

[소개](https://yaohui.me/#experience) · [연락처](https://yaohui.me/#contact) · [LinkedIn](https://www.linkedin.com/in/yao-hui-4b690834b/) · [이메일](mailto:huiyao0607@sjtu.edu.cn)
