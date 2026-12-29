<div align="center">

# 알고 보면

**CS와 백엔드, 움직이는 그림으로 한 단계씩**

요청 하나가 서버와 DB를 거쳐 돌아오는 길을 눈으로 따라가며 배우는 무료 인터랙티브 강의

### 👉 [algo-bomyeon.vercel.app](https://algo-bomyeon.vercel.app)

로그인 없이 바로 시작 · 설치 없음 · 진행률은 브라우저에 자동 저장

[![사이트 검사](https://github.com/sungjuun/algo-bomyeon/actions/workflows/check.yml/badge.svg)](https://github.com/sungjuun/algo-bomyeon/actions/workflows/check.yml)

</div>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lesson.png">
  <img src="docs/images/lesson.gif" alt="레슨 화면: 요청의 흐름(HTTP) 6~7단계. 서버가 DB에서 상품을 찾아 HTML을 만들고, 브라우저가 응답을 받는 과정이 순서대로 움직여요">
</picture>

<br>

## 이런 게 궁금했다면

> 주소창에 주소를 치고 Enter를 누르면, 화면이 뜨기까지 무슨 일이 일어날까?
>
> 선착순 이벤트에 1만 명이 동시에 몰리면, 재고 100개는 어떻게 지켜질까?
>
> 인덱스를 걸면 왜 쿼리가 빨라지고, 서버를 늘리면 왜 로그인이 풀릴까?

책으로 읽으면 글자로만 남는 이 과정을, **알고 보면**은 그림으로 직접 보여 줘요.
브라우저·서버·DB 블록 사이로 요청이 실제 순서대로 오가고, 단계를 넘길 때마다 지금 무슨 일이 일어나는지 옆에서 설명해요.

<br>

## 한눈에 보기

| 📚 레슨 | ✅ 퀴즈 | 🧪 실험실 | 🏗️ 설계도 | 💬 면접 질문 | 📖 용어 풀이 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **114개** | **342문제** | **장애 해결 23개**<br>+ 연습 | **11개 서비스** | **141개** | **215개** |

<br>

## 무엇이 다른가요

**🎬 그림이 움직여요**
요청, 쿠키, 토큰, 쿼리가 블록 사이를 실제 처리 순서대로 이동해요. 단계마다 필요한 블록만 보여서 복잡하지 않아요.
지나가는 선이 밝아지고 말풍선에 순서 번호가 붙어요. 아래 점을 누르면 이동을 하나씩 멈춰 볼 수 있고, 재생 속도도 바꿀 수 있어요.
서버나 DB가 죽는 장면은 블록이 회색으로 바뀌고 ✕ 표시가 떠요.

**👣 한 번에 한 단계씩**
레슨 하나는 8단계 안팎이에요. 왼쪽 그림과 오른쪽 설명이 함께 넘어가고, 핵심 상태는 그림 위 꼬리표로 보여 줘요.

**🔍 개발자가 실제로 보는 화면까지**
- 알고리즘 레슨: 단계마다 의사코드의 해당 줄이 강조되고 비교 횟수 같은 카운터가 함께 바뀌어요.
- 네트워크·인증·실시간 통신 레슨: 같은 과정을 시퀀스 다이어그램과 패킷 표(Wireshark처럼)로도 볼 수 있어요.

**✋ 읽고 끝나지 않아요**
레슨 끝 퀴즈와 면접 질문, 장애를 직접 해결해 보는 실험실, 숫자로 어림해 보는 계산 문제까지 이어져요.

**🔤 모르는 용어는 그 자리에서**
본문의 어려운 용어에 밑줄이 있어요. 마우스를 올리면 한 줄 설명과 관련 레슨이 떠요.

<br>

## 누구를 위한 사이트인가요

코스는 0단계부터 3단계까지 순서대로 이어지고, 레슨 끝의 "다음 레슨"이 목차 순서대로 안내해요.

| 이런 분이라면 | 여기부터 |
|---|---|
| 컴퓨터에 막 관심이 생겼어요 | **0단계 처음 시작**: 코드를 한 줄도 안 써 봤어도 괜찮아요. 프로그램과 웹 서비스의 모양, 첫 코드, Git |
| 컴퓨터 전공 공부를 시작했어요 | **1단계 CS 기초**: 컴퓨터 구조, 자료구조, 운영체제, 네트워크, 데이터베이스 |
| 백엔드 개발자로 취업을 준비해요 | **2단계 백엔드 실전**과 **알고리즘**: Java·Spring, API, JPA, 인증, 테스트, 코딩 테스트. 레슨마다 면접 질문으로 확인 |
| 취업은 했는데 뭘 더 공부할지 모르겠어요 | **3단계 설계와 운영**: 동시성, 캐시, 배포, 장애 대응, 시스템 설계. 설계도와 실험실에서 직접 다뤄 봐요 |

<br>

## 무엇을 배우나요

| 단계 | 다루는 내용 |
|---|---|
| **0단계 · 처음 시작** | 프로그램이란, 클라이언트와 서버, 변수와 자료형, 조건과 반복, 함수, 터미널, Git |
| **1단계 · CS 기초** | 컴퓨터 구조, 자료구조, 운영체제, 네트워크(HTTP·TCP·DNS·TLS·IP와 NAT·프록시와 CDN), 데이터베이스(SQL과 NoSQL, 검색과 역색인 포함) |
| **2단계 · 백엔드 실전** | Java와 Spring(가상 스레드 포함), 웹 API(파일 업로드 포함), JPA와 데이터 접근(페이지네이션 포함), 인증과 보안(암호 기초·인가 포함), 테스트 |
| **3단계 · 설계와 운영** | 동시성, 캐시와 성능, 배포와 운영(DB 마이그레이션 포함), 로그와 장애 대응, 시스템 설계(일관된 해싱·속도 제한·사가·아웃박스·카드 결제·MSA·고유 ID) |
| **알고리즘** | 시간 복잡도, 정렬, 이진 탐색, BFS·DFS, 다익스트라, DP, 트라이, 비트마스크, 블룸 필터 등 17개. 그리고 일상 속 알고리즘 4개(엘리베이터 배차, 계산대 대기열, 택배 허브, 신호 연동) |

<br>

## 둘러보기

<table>
<tr>
<td width="50%" valign="top"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/main.png"><img src="docs/images/main.gif" alt="메인: 질문을 고르면 그 레슨의 그림이 움직여요(로그인 세션, 선착순)"></picture><br><b>🧭 메인</b><br>궁금한 질문을 고르면 그 레슨의 그림이 바로 움직여요. 보던 레슨은 이어서 보고, 코스 로드맵에서 단계마다 얼마나 봤는지 한눈에 봐요.</td>
<td width="50%" valign="top"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/blueprint.png"><img src="docs/images/blueprint.gif" alt="설계도: 쇼핑몰이 사용자 100명에서 1,000만 명으로 자라는 6단계"></picture><br><b>🏗️ 설계도</b><br>쇼핑몰, 선착순, 채팅, 티켓팅, 결제, 랭킹, 뉴스피드, 알림, 교통 정보 같은 서비스가 사용자 100명에서 수백만 명으로 커질 때 구조가 어떻게 자라는지 슬라이더로 봐요.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/images/lab.png" alt="실험실: 장애 해결 시나리오"><br><b>🧪 실험실</b><br>장애 알림을 받고 로그·지표·코드에서 단서를 찾아 원인과 해결책을 골라요. 약점·병목 찾기, 트래픽과 DB 용량 계산, 선착순 동시성 시뮬레이션도 있어요.</td>
<td width="50%" valign="top"><img src="docs/images/lesson-end.png" alt="레슨 마지막 단계: 퀴즈와 면접 질문"><br><b>✅ 레슨 끝: 퀴즈와 면접 질문</b><br>마지막 단계에서 퀴즈로 확인하고, 그 레슨에서 나올 만한 면접 질문에 먼저 답해 본 뒤 펼쳐서 비교해요.</td>
</tr>
</table>

이 밖에 섹션별 핵심을 한 장에 모은 **치트시트**도 있어요.

<br>

## 이렇게 시작해 보세요

1. [사이트](https://algo-bomyeon.vercel.app)에 들어가 목표를 하나 고르세요.
2. 첫 레슨에서 **다음** 버튼(또는 → 키)으로 한 단계씩 넘겨 보세요.
3. 레슨 끝 퀴즈 3문제로 확인하고, 실험실에서 배운 걸 써 보세요.

어디서부터 볼지 모르겠다면 **[요청의 흐름(HTTP)](https://algo-bomyeon.vercel.app/http-flow.html)** 레슨을 추천해요.
주소창에 Enter를 누른 뒤 일어나는 모든 일을 8단계로 따라가요.

<br>

## 직접 돌려 보는 예제

사이트에서 본 내용을 코드로 확인하고 싶다면 [`examples/`](examples) 폴더를 보세요.

- **Java 예제 22개**: 자료구조, 알고리즘, 동시성, 컬렉션·제네릭·예외. 파일 하나만 실행하면 돼요.
- **SQL 예제 4개**: Docker로 MySQL을 띄워 인덱스와 트랜잭션을 직접 실험해요.
- **Spring Boot 쇼핑몰**: 레슨에서 다룬 계층 구조, JPA, 예외 처리를 실제 프로젝트로 모았어요(테스트 21개).

<br>

## 만든 이야기

선착순 레슨과 실험실의 측정값은 직접 진행한 선착순 프로젝트(동시성 전략별 k6 부하 테스트)와
[StackUp](https://github.com/sungjuun/StackUp) 프로젝트의 실험 결과를 바탕으로 했어요.

기획, 커리큘럼 구성, 디자인 원칙 결정과 내용 검토는 직접 했고, 코드와 레슨 초안 작성에는 AI 코딩 도구(Claude Code)를 함께 썼어요.
다른 학습 사이트들은 다루는 주제와 사이트의 틀만 참고했고, 내용·예시·문구·그림은 모두 독자적으로 만들었어요.

<br>

---

## 개발자를 위한 정보

<details>
<summary><b>기술적으로 신경 쓴 것</b></summary>

<br>

**빌드 도구 없는 정적 사이트 + 작은 생성기**

프레임워크 없이 HTML/CSS/JS만으로 동작해요. 레슨 114개를 손으로 따로 관리하지 않도록
**레슨 내용은 데이터로**, **화면과 동작은 템플릿 하나로** 나누고 Python 생성기로 합쳐요.

```
content/lessons/<id>.js    노드(N), 연결(LINKS), 단계(S), 선택: 의사코드(CODE), 패킷(PKT)
content/lessons/meta.json  제목, 설명, 칩 이름
tools/templates/tpl_*.html 순차 흐름 엔진(seq), 동시 요청 엔진(beat)
site/lesson.css            모든 레슨이 함께 쓰는 스타일
        └─ tools/build_lessons.py ─→ site/<id>.html
```

레슨 하나를 추가하는 일은 데이터 파일 하나와 메타 한 줄을 쓰는 일이에요.

**그림 엔진 (`site/draw.js`)**

모든 그림이 같은 스타일을 쓰도록 그리기를 한곳에 모았어요.

- **아이소메트릭 블록**: 서버, DB(원통), Redis, 사람, 노트북, 군중 모양과 아이콘
- **격자 맞춤**: 블록을 배경 격자 교차점에 놓고, 거의 한 축 위의 블록은 정확히 축 위로 옮겨 선이 곧게 이어져요.
- **연결선**: 격자의 세 축(±30°, 세로)만 따라가고 필요하면 한 번 꺾어요. 다른 블록을 덜 지나고 덜 엇갈리는 쪽을 고르고, 같은 면의 선은 나란히 벌려요.
- **자동 확대**: 단계마다 지금 보이는 블록에 맞춰 화면을 맞춰요.
- **재생 효과**: 지나가는 선 밝히기, 도착 고리, 장애 배지. 순차 흐름과 동시 요청, 두 레슨 엔진이 같은 함수를 써요.

**자동 검사**

Playwright로 실제 브라우저를 띄워 **모든 레슨의 모든 단계**를 눌러 봐요.
push·PR마다 [GitHub Actions](.github/workflows/check.yml)에서 자동으로 돌아가요.

| 검사 | 잡는 것 |
|---|---|
| 생성 파일 일치 | 원본을 고치고 다시 빌드하지 않은 채 커밋한 경우 |
| `check_main.py` | 메인: 스크립트 오류, 질문 그림 4개가 레슨 데이터와 같은지, 격자 축을 벗어난 선, 겹친 블록, 재생 중 겹친 말풍선, 없는 링크, 다시 온 사람 카드, 휴대폰 세로 배치(같은 그림 검사와 글자 크기)와 크게 보기 |
| `check_lessons.py` | 스크립트 오류, 단계 수 불일치, 깨진 선, 넘친 코드, 화면 밖으로 잘린 블록, 격자 축을 벗어난 선, 데이터 실수, 의사코드 줄 번호와 패킷 표 |
| `check_blueprints.py` | 설계도 11개의 여섯 단계마다: 스크립트 오류, 데이터 실수, 없는 레슨 링크, 격자 축을 벗어난 선, 다른 블록 위를 지나는 선, 겹친 블록, 넘친 칩 글자, 휴대폰 가로 스크롤 |
| `check_lab.py` | 장애 시나리오를 끝까지 풀어 보고, 선착순 시뮬레이션에서 락 없는 전략만 재고가 깨지는지, 연습 문제 채점이 맞는지 확인 |

</details>

<details>
<summary><b>폴더 구조</b></summary>

<br>

```
site/                 배포되는 정적 사이트 (Vercel Root Directory)
  index.html          메인
  curriculum.js       코스·섹션·레슨 목록, 진행률, 헤더·사이드바
  draw.js             그림 엔진
  glossary.js         용어 풀이
  <lesson>.html       레슨 (생성됨)
  bp-*.html           설계도 (bp-shop.html이 틀, 나머지는 생성됨)
  cheatsheet.html     치트시트
  lab.html, lab-rush.html, practice.html   실험실 (장애 해결, 선착순 시뮬레이션, 연습)
  quiz-data.js, interview-data.js   레슨 끝 퀴즈와 면접 질문
  vercel.json         예전 주소 넘기기 (/interview.html → /)
examples/             Java 예제, SQL 예제(MySQL docker compose), Spring Boot 쇼핑몰
content/              레슨·설계도 데이터
tools/                생성기, 템플릿, 검사
docs/images/          README 화면 캡처와 움직이는 그림(GIF)
```

</details>

<details>
<summary><b>로컬에서 실행하기</b></summary>

<br>

```bash
python -m http.server 8765 -d site              # http://localhost:8765

# 레슨·설계도 원본을 고친 뒤
python tools/build_lessons.py                   # 특정 레슨만: ... http-flow docker
python tools/build_blueprints.py
python tools/build_meta.py                      # 검색·링크 미리보기 태그와 sitemap (빌드 뒤에 항상)

# 검사 (처음 한 번: pip install playwright && playwright install chromium)
python tools/tests/check_main.py                # 메인 페이지 (질문 그림, 링크, 휴대폰 크게 보기)
python tools/tests/check_lessons.py             # 특정 레슨만: ... dns big-o
python tools/tests/check_blueprints.py          # 특정 설계도만: ... rank feed
python tools/tests/check_lab.py

# README 화면 캡처 다시 만들기 → docs/images/
python tools/shoot_readme.py
python tools/shoot_readme_gif.py                # 움직이는 그림(GIF): 레슨, 메인, 설계도
```

Windows에서는 `PYTHONUTF8=1`을 켜고 실행해요. 프로젝트 규칙과 작업 방식은 [CLAUDE.md](CLAUDE.md)에 정리되어 있어요.

</details>
