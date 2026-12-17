# 알고 보면

[![사이트 검사](https://github.com/sungjuun/algo-bomyeon/actions/workflows/check.yml/badge.svg)](https://github.com/sungjuun/algo-bomyeon/actions/workflows/check.yml)

**CS와 백엔드를 처음부터 끝까지, 그림으로 따라가며 배우는 단계형 인터랙티브 강의 사이트**

👉 https://algo-bomyeon.vercel.app

요청 하나가 브라우저를 떠나 서버와 DB를 거쳐 돌아오기까지, 선착순 이벤트에 요청 1만 개가 몰릴 때 무슨 일이 생기는지를
움직이는 아이소메트릭 다이어그램으로 한 단계씩 보여 줍니다.

![레슨 화면: 요청의 흐름(HTTP) 4단계, TLS 핸드셰이크](docs/images/lesson.png)

<p align="center">
  <b>레슨 90개</b> · <b>레슨 끝 퀴즈 270문제</b> · <b>실행 예제 26개 + Spring Boot 쇼핑몰</b> · <b>설계도 6개</b> · <b>장애 해결 시나리오 20개</b> · <b>면접 질문 97개</b> · <b>용어 풀이 137개</b><br>
  로그인 없이, 빌드 도구 없이, 정적 HTML/JS만으로
</p>

## 누구를 위한 사이트인가

- 컴퓨터에 막 관심이 생긴 사람
- 컴퓨터 전공 공부를 시작한 사람
- 백엔드 개발자로 취업을 준비하는 사람
- 취업은 했지만 무엇을 더 공부해야 할지 모르는 1~3년 차 개발자

## 무엇이 있나

| 탭 | 내용 |
|---|---|
| **학습** | 레슨 90개. 마지막 단계에서 퀴즈 3문제로 확인해요. 저장소의 `examples/`에는 직접 돌려 보는 예제가 있어요. 0단계 처음 시작(프로그램·클라이언트와 서버·변수·조건과 반복·함수·터미널·Git) → 1단계 CS 기초(컴퓨터 구조·자료구조·운영체제·네트워크·데이터베이스) → 2단계 백엔드 실전(Java와 Spring 기초·웹 API·데이터 접근·인증과 보안·테스트) → 3단계 설계와 운영(동시성·캐시와 성능·배포와 운영·로그와 장애 대응·시스템 설계), 그리고 알고리즘 14개. 알고리즘 레슨은 단계마다 의사코드의 해당 줄과 비교·방문 횟수를, 네트워크 레슨은 시퀀스 다이어그램과 패킷 표를 함께 보여 줘요. 메인에서 목표(처음 시작 / 전공 공부 / 취업 준비 / 주니어)를 고르면 그 경로대로 다음 레슨을 안내 |
| **설계도** | 쇼핑몰·선착순·게시판·채팅·동영상·티켓팅 6개 서비스가 사용자 100명에서 수백만 명이 될 때까지 구조가 자라는 과정 |
| **치트시트** | 섹션별 핵심 개념, 흐름, 자주 하는 실수, 면접 꼬리질문 |
| **면접 질문** | 섹션별 면접 질문 97개. 답을 가리고 떠올려 본 뒤 "알아요 / 다시 볼래요"로 표시, 모르는 것만 다시 보기 |
| **실험실** | 장애 해결 시나리오 23개(단서를 찾고 원인·해결책 고르기), 선착순 동시성 전략을 브라우저에서 직접 돌려 보는 시뮬레이션, 약점·병목 찾기 4개, 계산하기 4세트(트래픽·커넥션 풀·시간 복잡도·DB 용량과 복제 지연), 섹션별 빠른 점검 |

### 화면 둘러보기

<table>
<tr>
<td width="50%"><img src="docs/images/main.png" alt="메인: 목표별 학습 경로"><br><b>목표별 학습 경로</b><br>처음 시작 · 전공 공부 · 취업 준비 · 주니어 중 하나를 고르면, 레슨 끝의 "다음 레슨"이 그 순서를 따라가요.</td>
<td width="50%"><img src="docs/images/blueprint.png" alt="설계도: 쇼핑몰 4단계"><br><b>설계도</b><br>슬라이더로 사용자 수를 키우면 부품이 하나씩 늘어나고, 단계마다 이어지는 레슨으로 바로 갈 수 있어요.</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/lab.png" alt="실험실: 장애 해결 시나리오"><br><b>실험실</b><br>알림을 받고 로그·지표·코드에서 단서를 찾아 원인과 해결책을 고르는 장애 대응 연습.</td>
<td width="50%"><img src="docs/images/interview.png" alt="면접 질문"><br><b>면접 질문</b><br>먼저 소리 내어 답해 보고 펼쳐서 비교. 헷갈린 질문만 모아 다시 볼 수 있어요.</td>
</tr>
</table>

레슨 본문의 어려운 용어(137개)에는 밑줄이 있어서, 마우스를 올리면 한 줄 설명과 관련 레슨 링크가 뜹니다.
진행률은 로그인 없이 브라우저 `localStorage`에 저장됩니다.

선착순 레슨과 실험실의 측정값은 직접 진행한 선착순 프로젝트(동시성 전략별 k6 부하 테스트)와
[StackUp](https://github.com/sungjuun/StackUp) 프로젝트의 실험 결과를 바탕으로 했습니다.

## 기술적으로 신경 쓴 것

### 빌드 도구 없는 정적 사이트 + 작은 생성기

프레임워크 없이 HTML/CSS/JS만으로 동작합니다. 레슨 80개를 손으로 따로 관리하지 않도록,
**레슨 내용은 데이터로**, **화면과 동작은 템플릿 하나로** 나누고 Python 생성기로 합칩니다.

```
content/lessons/<id>.js   노드(N), 연결(LINKS), 단계(S): 각 단계의 설명·보여 줄 노드·움직임·상태 칩
content/lessons/meta.json 제목, 설명, 칩 이름
tools/templates/tpl_*.html 순차 흐름 엔진(seq), 동시 요청 엔진(beat)
site/lesson.css           모든 레슨이 함께 쓰는 스타일 (고쳐도 다시 빌드할 필요 없음)
        └─ tools/build_lessons.py ─→ site/<id>.html
```

레슨 하나를 추가하는 일은 데이터 파일 하나와 메타 한 줄을 쓰는 일이 됩니다.

### 그림 엔진 (`site/draw.js`)

모든 그림이 같은 스타일을 쓰도록 그리기를 한곳에 모았습니다.

- **아이소메트릭 블록**: 서버·DB(원통)·Redis·사람·노트북·군중 모양과 아이콘
- **격자 맞춤(`DR.snap`)**: 블록을 배경 격자 교차점에 놓고, 거의 한 축 위에 있는 블록끼리는 정확히 축 위로 옮겨 선이 곧게 이어지게 합니다.
- **연결선(`DR.paths`)**: 격자의 세 축(±30°, 세로)만 따라가고 필요하면 한 번 꺾습니다.
  - 꺾는 두 가지 순서 중 다른 블록을 덜 지나고, 다른 선과 덜 엇갈리고, 꺾이는 점이 블록에 바짝 붙지 않는 쪽을 고릅니다.
  - 한 블록의 같은 면을 쓰는 선이 여럿이면 나란히 벌리고, 꺾이는 방향 쪽에 배치해 서로 엇갈리지 않게 합니다.
  - 양방향 연결은 같은 길을 나란히 두 줄로 그립니다.
  - 양 끝은 블록 외곽선에 정확히 붙입니다.
- **자동 확대(`DR.fit`)**: 단계마다 지금 보이는 블록만 화면에 꽉 차게 맞춰서, 블록이 적은 단계일수록 크게 보입니다.

### 자동 검사

레슨이 많아지면 눈으로 다 확인할 수 없어서, Playwright로 실제 브라우저를 띄워 **모든 레슨의 모든 단계**를 눌러 보는 검사를 만들었습니다.
push·PR마다 [GitHub Actions](.github/workflows/check.yml)에서 자동으로 돌아갑니다.

| 검사 | 잡는 것 |
|---|---|
| 생성 파일 일치 | 원본(`content/`, 템플릿)을 고치고 다시 빌드하지 않은 채 커밋한 경우 |
| `check_lessons.py` | 스크립트 오류, 커리큘럼과 다른 단계 수, 깨진 선(NaN), 설명 칸을 넘친 코드, 확대 후 화면 밖으로 잘린 블록, 격자 축을 벗어난 연결선, 없는 노드를 가리키는 데이터 실수 |
| `check_lab.py` | 장애 시나리오 23개를 단서 → 오답 → 정답 → 정리까지 진행해 보고, 선착순 시뮬레이션은 전략마다 동시 요청 32개를 보내 "락 없음만 재고가 깨지는지" 확인. 연습 페이지는 약점을 다 찾는지, 계산 채점이 맞는지, 섹션별 빠른 점검이 끝까지 풀리는지 확인 |

실제로 이 검사로 잡은 문제: 템플릿 변수와 이름이 겹친 레슨 데이터(`const T`)로 페이지가 통째로 깨진 것,
노드가 적은 단계에서 블록이 화면 밖으로 잘리던 것 등.

## 폴더 구조

```
site/                 배포되는 정적 사이트 (Vercel Root Directory)
  index.html          메인
  curriculum.js       코스·섹션·레슨 목록, 진행률, 헤더·사이드바
  draw.js             그림 엔진
  glossary.js         용어 풀이
  <lesson>.html       레슨 (대부분 생성됨)
  bp-*.html           설계도 (bp-shop.html이 틀, 나머지는 생성됨)
  cheatsheet.html     치트시트
  lab.html, lab-data.js, lab-rush.html   실험실
  practice.html, practice-data.js        실험실 연습: 약점 찾기, 계산하기, 빠른 점검
  interview.html      면접 질문 (interview-data.js)
  quiz-data.js        레슨 끝 퀴즈
examples/             직접 실행하는 Java 예제, SQL 예제(MySQL docker compose), Spring Boot 쇼핑몰(spring-shop, 테스트 21개)
content/              레슨·설계도 데이터
docs/images/          README 화면 캡처
tools/                생성기, 템플릿, 검사
```

## 로컬에서 실행

```bash
python -m http.server 8765 -d site              # http://localhost:8765

# 레슨·설계도 원본을 고친 뒤
python tools/build_lessons.py                   # 특정 레슨만: ... http-flow docker
python tools/build_blueprints.py

# 검사 (처음 한 번: pip install playwright && playwright install chromium)
python tools/tests/check_lessons.py             # 특정 레슨만: ... dns big-o / 그림 모음: --shots
python tools/tests/check_lab.py

# README 화면 캡처 다시 만들기 → docs/images/
python tools/shoot_readme.py
```

Windows에서는 `PYTHONUTF8=1`을 켜고 실행합니다.

## 만든 방식

기획·커리큘럼 구성·디자인 원칙 결정과 내용 검토는 직접 하고, 코드와 레슨 초안 작성에는 AI 코딩 도구(Claude Code)를 함께 썼습니다.
프로젝트 규칙과 작업 방식은 [CLAUDE.md](CLAUDE.md)에 정리되어 있습니다.

다른 학습 사이트들을 참고했지만, 다루는 주제와 사이트의 틀만 참고했고 내용·예시·문구·그림은 독자적으로 만들었습니다.
