# 알고 보면 — 프로젝트 안내 (Claude Code용)

대학생, 취준생, 1~3년 차 개발자가 **CS와 백엔드를 처음부터 끝까지 따라가며 쉽게 공부하는** 단계형 인터랙티브 강의 사이트.
분야별로 사이트를 나누지 않고 한 사이트 안에서 코스(1단계 CS 기초 → 2단계 백엔드 실전 → 3단계 설계와 운영, 따로 알고리즘)로 나눈다.
빌드 도구 없이 정적 HTML/JS로 동작한다. 로그인 없음, 진행률은 브라우저 `localStorage`에 저장.

- 배포처: Vercel (https://algo-bomyeon.vercel.app), Root Directory = `site`, `main`에 push하면 자동 배포
- 소스: https://github.com/sungjuun/algo-bomyeon
- 예전 배포처: claude.ai 아티팩트 (https://claude.ai/artifact/TTt1xcRYyCt2ZEe5cEf31Y, 지금은 갱신 안 함)
- 참고한 사이트(디자인·내용 복제 금지, "틀"과 다루는 주제만 참고): designed-to-scale.vercel.app, well-kept-secrets.vercel.app,
  protocol-explorer-alpha.vercel.app, byte-sized-algorithms.vercel.app

## 폴더 구조

```
site/                    배포되는 정적 사이트 (이 폴더만 올리면 됨)
  index.html             메인: 시작 버튼(다시 오면 이어서 보기 카드), 질문 4개를 고르면 그 레슨 그림이 움직이는 미리보기,
                         단계마다 한 칸인 코스 로드맵(진행 고리), 설계도·실험실·치트시트 소개. 그림은 draw.js로 레슨과 같게.
                         휴대폰 세로 화면은 장면마다 `M`(블록 자리)으로 촘촘히 다시 배치하고, 크게 보기 버튼은 그림 아래 칸에.
                         DR.expand로 크게 보기(◀ ▶·좌우로 밀어 질문 넘기기). show()가 svg._hero에 장면 데이터·지금 배치(N)·연결선·draw를 남긴다(검사용)
  curriculum.js          window.AB: 코스(COURSES)·섹션(CURR)·레슨 데이터, 진행률, 헤더·사이드바 마운트, 레슨 경로 표시(crumb) 자동 갱신
  draw.js                window.DR: 아이소메트릭 블록·연결선·자동 확대 그리기
  <lesson>.html          레슨 114개 (모두 생성됨 — 직접 고치지 말 것, 아래 참고)
  lesson.css             레슨 공통 스타일(색, 3단 배치, 한 화면 배치). 모든 레슨이 링크
  blueprints.html        설계도 목록
  bp-shop.html           설계도 원본(쇼핑몰) — 다른 설계도의 템플릿 역할. draw()가 svg._bp에 지금 단계의 블록·선을 남긴다(검사용).
                         부품을 누르면 이어진 선·블록만 또렷하게(다시 누르기·빈 곳·Esc로 풀기)
  og.png                 링크 미리보기 이미지 1200×630 (tools/shoot_og.py로 다시 만든다)
  sitemap.xml, robots.txt  build_meta.py가 생성
  bp-*.html              생성된 설계도 10개
  cheatsheet.html        섹션별 치트시트
  quiz-data.js           레슨 끝 퀴즈: QZ = {레슨 id: [[질문, [보기 4개], 정답 idx, 해설], ...]} (HTML). 보기는 열 때마다 섞임.
                         마지막 단계에서 버튼이 보이고 최고 점수는 localStorage ab.quiz. 새 레슨에는 3문제를 꼭 추가
  interview-data.js      면접 질문: IV = [섹션, 레슨 id, 질문, 답(HTML)]. 레슨 마지막 단계의 핵심 박스 아래에
                         "면접에서는 이렇게 물어요"로 접혀서 보인다(curriculum.js가 불러옴). 새 레슨에는 1개 이상 추가
  vercel.json            예전 주소 넘기기: /interview.html(없앤 면접 탭) → /
  glossary.js            용어 풀이: GLOSS 데이터 + 레슨·실험실 본문(#sBody, #sIns, #pWhen)에 밑줄과 풀이 상자. AB.mount가 불러옴
  lab.html, lab-data.js  실험실: 장애 해결 시나리오 27개 (목록 + #id로 풀이 화면)
  lab-rush.html          실험실: 선착순 직접 해 보기 (브라우저 안 시뮬레이션 + 실제 k6 측정값)
  practice.html, practice-data.js  실험실 연습: 약점 찾기 WEAK(#weak-*, 그림의 블록을 눌러 확인, 병목 찾기 포함),
                         계산하기 CALC(#calc-*, 문제는 함수라 풀 때마다 숫자가 새로), 빠른 점검(#check-<섹션>, quiz-data.js에서 10문제).
                         기록은 localStorage ab.practice / ab.check. 실험실 목록(lab.html)이 WEAK·CALC로 카드를 만든다
examples/java/           직접 실행하는 예제(파일 하나 = 레슨 하나 이상, 마지막 줄 "통과"). 사이트에서 링크하지 않음(저장소에서만)
examples/sql/            MySQL 예제(compose.yml + 01-schema.sql). 로컬 도커가 없으면 CI(examples job)에서만 검사
examples/spring-shop/    Spring Boot 4 쇼핑몰(H2 기본, mysql 프로필). 테스트 21개, CI에서 test와 docker build.
                         이 PC에서는 Claude의 Bash 안에서 Gradle 데몬 연결이 막혀 터미널 탭에서 gradlew.bat --no-daemon 실행
content/lessons/         레슨 데이터: <id>.js (N 노드, S 단계, LEGEND/LEARN 등) + meta.json
content/blueprints/      설계도 데이터: rush, board, chat, video, ticket, pay, rank, feed, notify, traffic (새 설계도는 build_blueprints.py의 B·ICO와 blueprints.html의 BP에도 추가)
tools/templates/         tpl_seq.html (순차 흐름 엔진), tpl_beat.html (동시 요청 엔진)
tools/build_lessons.py   템플릿 + meta + 데이터 → site/<file>.html
tools/build_blueprints.py  bp-shop.html을 틀로 삼아 → site/bp-*.html
  (설계도 단계의 les:[레슨 id...]는 "이 단계와 이어지는 레슨", 부품 lesson은 id 하나 또는 배열)
tools/build_meta.py      모든 페이지 <title> 뒤에 검색·링크 미리보기 태그(<!--meta:start-->…<!--meta:end-->)와 sitemap.xml·robots.txt.
                         설명은 레슨=<p class="sub">, 설계도=머리말 <p>, 일반 페이지=build_meta.py의 DESC. 새 일반 페이지는 DESC에 추가
tools/shoot_og.py        og.png 다시 찍기 (쇼핑몰 설계도 4단계 그림 + 사이트 이름)
tools/shoot_readme.py    README 화면 캡처 → docs/images/ (README에서 움직임 줄이기를 켠 사람에게 보이는 PNG)
tools/shoot_readme_gif.py  README 움직이는 그림 → docs/images/*.gif (페이지 시계를 멈추고 50ms씩 넘겨 찍은 뒤 브라우저 안에서 GIF로.
                         바뀐 사각형만 담고 다시 풀어 검증. 레슨·메인 그림 시간이 바뀌면 장면 길이도 같이 맞춘다)
tools/tests/             Playwright 검사 (shots/ 폴더에 이미지, check_*.py는 실패 시 exit 1)
```

## 작업 규칙

- **생성된 파일은 직접 고치지 말고 원본을 고친 뒤 다시 빌드**한다.
  - 레슨 내용 → `content/lessons/<id>.js`, 제목·설명·칩 이름 → `meta.json`
  - 레슨 스타일 → `site/lesson.css` (빌드 필요 없음), 레슨 엔진·HTML 구조 → `tools/templates/tpl_*.html`
  - 설계도 → `content/blueprints/<key>.js`, 공통 틀 → `site/bp-shop.html`
- 레슨 id `index`의 출력 파일은 `index-lesson.html` (meta의 `file`). 메인 `index.html`을 덮어쓰지 않게 주의.
- 새 레슨을 추가하면 `site/curriculum.js`의 해당 섹션에 `href, steps, min, level`을 넣어야 사이드바에서 열린다.
  `href`가 없는 레슨은 "준비 중"으로 보인다(로드맵 역할). 열린 레슨은 준비 중 레슨보다 앞에 둔다.
  (현재 커리큘럼의 레슨 114개는 모두 열려 있다. 새 주제를 로드맵으로 보이려면 `href` 없이 추가.)
- 코스: start(0단계 처음 시작) → cs(1단계) → be(2단계) → sys(3단계) → algo.
- 섹션은 `id`(intro, code, tools / hw, ds, os, net, db / java, web, data, auth, test / conc, perf, ops, incident, arch / algo, life)로 참조한다. 번호(`no`)는 CURR 순서대로 자동.
- 레슨 마지막 단계의 "다음 레슨"(`AB.next`)은 목차(CURR) 순서를 따른다. 맨 마지막 레슨에서는 실험실로 안내.
  면접 질문은 `interview-data.js`에 `[sec, lessonId, q, a]` 추가(레슨마다 1개 이상).
  치트시트 `SH`와 실험실 `lab-data.js`의 `sec`도 섹션 id를 쓴다. 치트시트는 `SH`에 데이터가 있는 섹션만 보여 준다.
- 레슨 상단 경로(crumb)는 `AB.mount`가 커리큘럼 기준으로 덮어쓴다. meta.json의 `crumb`은 스크립트 실행 전 기본값일 뿐.
- push·PR마다 GitHub Actions(`.github/workflows/check.yml`)가 생성 파일 일치·메인·레슨·실험실 검사를 돌린다.
- 레슨·설계도를 빌드한 뒤에는 꼭 `build_meta.py`도 돌린다(빌드가 페이지를 새로 쓰면 검색·미리보기 태그가 빠짐). CI가 셋 다 돌려 차이를 잡는다.
- 빌드 후 메인이 멀쩡한지: `grep -c "궁금했던" site/index.html` → 1 (CI에서는 `check_main.py`가 이것까지 확인)

```bash
python3 tools/build_lessons.py              # 전체 레슨 (특정 레슨만: ... http-flow docker)
python3 tools/build_blueprints.py           # 설계도 10개 (특정만: ... chat)
python3 tools/build_meta.py                 # 검색·미리보기 태그와 sitemap (빌드 뒤에 항상)
python3 -m http.server 8765 -d site         # 로컬 확인 → http://localhost:8765
python3 tools/tests/shoot_lessons.py http-flow.html   # pip install playwright && playwright install chromium
python3 tools/tests/shoot_blueprints.py rush board
python3 tools/tests/check_examples.py      # Java 예제 전부 (--sql: MySQL 예제까지, MYSQL_HOST/PORT/PWD)
python3 tools/tests/check_main.py          # 메인: 스크립트 오류·질문 그림 4개(레슨 데이터와 같은지, 선 각도, 블록 겹침, 재생 중 말풍선 겹침)
                                           # ·없는 링크·다시 온 사람 카드·휴대폰 세로 배치(M, 같은 그림 검사와 글자 6.5px 이상)·크게 보기(◀ ▶, 밀기, 가로 화면)
python3 tools/tests/check_lab.py           # 실험실 전체 (특정만: ... deadlock rush practice)
python3 tools/tests/check_blueprints.py    # 설계도 전부: 스크립트 오류·데이터 실수·없는 레슨·선 각도·다른 블록을 지나는 선·블록 겹침·칩 넘침·휴대폰 가로 스크롤
                                           # (특정만: ... rank feed). 블록 자리를 옮겨 선이 블록을 피하게 고친다
python3 tools/tests/check_lessons.py       # 열린 레슨 전부: 단계 수·스크립트 오류·깨진 선·코드 넘침·잘림·선 각도·데이터 실수
                                           # ·블록 글자 넘침(긴 이름은 label에 \n)·마지막 장면의 말풍선/꼬리표 겹침
                                           # (특정만: ... dns big-o, 단계별 마지막 장면 모음: --shots → shots/lessons/<id>.png)
```

## 디자인 원칙 (사용자가 정한 것)

- PC 사용자 우선. 차분하고 눈이 편한 톤: 세이지 배경, 틸 포인트 색. 다크 모드 지원(저장된 테마는 페이지마다 `<head>`의 한 줄 스크립트가 CSS보다 먼저 적용해 화면이 번쩍이지 않게 한다. 레슨은 템플릿에 있고, 새 페이지를 만들면 같이 넣는다).
- 글자 대비는 WCAG AA(4.5:1) 이상: 흐린 글자 `--mute`(밝은 모드 #5e6963), 흰 글자를 올리는 채운 틸 버튼은 `--acc` 대신 `--accF`, 빨간 글자는 `--redT`, 레슨 "핵심" 머리글은 `--pBT`. 틸 `--acc`는 선·테두리·점 같은 장식에만.
- 글꼴: Pretendard (본문), JetBrains Mono (코드·숫자).
- 레이아웃: 3단(왼쪽 사이드바 트리·가운데 레슨·오른쪽 설명), 상단 탭 학습 / 설계도 / 치트시트 / 실험실.
- 사이드바 레슨 앞은 진행 고리(`ICON.ring`): 안 봄 ○, 보는 중은 본 만큼 차오름(오른쪽에 3/8), 다 봄 ✓("완료" 글자 대신). 모든 줄에 같던 문서 아이콘은 정보가 없어서 뺐다.
- 등장인물 이름은 **성준**.
- 강좌명은 한글·영어 혼용 가능.
- **모든 그림은 같은 스타일**(지금 것도, 앞으로 만들 것도):
  - 둥근 아이소메트릭 블록, 블록 윗면에 이름(굵게)과 부가 설명
  - ±30° 꺾인 연결선 + 한쪽 화살표, DB는 원통 + 옆 알약 이름표
  - 블록 자리는 그릴 때 `DR.snap`이 배경 격자 교차점(x 20 간격, y 11.55 간격)에 맞춘다. 거의 한 축 위에 있는 연결은 정확히 그 축 위로(최대 30px 이동).
    데이터 좌표는 대략이어도 되지만, 연결된 블록은 아이소메트릭 방향(가로 195·세로 ±110, 또는 세로)으로 두면 곧은 선이 된다.
  - 연결선은 `DR.paths` 하나로 그린다(레슨·실험실·설계도 공통): 격자의 세 축(±30°, 세로)만 쓰고 필요하면 한 번 꺾는다.
    다른 블록을 덜 지나고 덜 엇갈리는 꺾는 순서를 고르고, 같은 면의 선은 나란히 벌리며, 양방향 연결은 나란히 두 줄.
    양 끝은 블록 외곽선(`DR.outline`)에 붙인다. 노드 모양을 바꾸면 `DR.outline`도 같이 고친다. `check_lessons.py`가 축을 벗어난 선을 잡는다.
  - 노드 kind: crowd, person, laptop, server, store, redis, db, eve / tone: blue, orange, amber, kakao, lav, green, coral, cream, red
  - 아이콘: server, key, shield, chat, bolt, api, user, db, store, split, globe, image, queue, gear, chart, door
- 가독성 원칙: 단계마다 필요한 노드만 보여주고(`show`) `DR.fit`이 자동 확대, 큰 글자, 진한 외곽선,
  진행 표시에 단계 이름(`cap`), 핵심 상태는 그림 위 꼬리표(`note: ['노드', '텍스트']`).
- 참고 사이트의 내용·문구를 그대로 복제하지 않는다. 기능은 같게, 내용은 독자적으로.

## 레슨 데이터 형식 (seq 엔진)

```js
const N={ minji:{x,y,label:'성준',k:'person'}, web:{...,k:'laptop'}, app:{...,k:'server',tone:'blue',icon:'server',sub:'설명'} };
const LINKS=[['minji','web'],['web','app']];
const S=[{ t:'제목', tag:'태그', cap:'진행 표시 이름', b:'본문(HTML)', i:'핵심 박스(HTML)',
  show:['minji','web','app'], flow:[[from,to,kind,'말풍선']], c:['칩1','칩2','칩3','칩4'], w:경고칩idx, good:좋음칩idx,
  note:['app','상태 꼬리표'],   // 여러 개면 [['app','글'],['db','글']] (한 블록에 둘이면 위로 쌓임)
  down:['db'] }];                 // 장애 블록: 회색 + 빨간 ✕, 이어진 선은 흐린 점선
const LEARN=[['배울 내용', 체크되는 단계 idx]];
```
- seq 토큰 kind: cred, cookie, q, bad, ok, jwt, code, token, wait
- 재생(seq·beat 공통): 단계의 flow를 하나씩 이어서 보여 준다. 지나가는 선은 색으로 밝아지고(`DR.trail`, bad=빨강·ok=틸),
  도착하면 화살표 끝에서 고리가 퍼진다(`DR.ripple`). 연결선이 없는 이동은 곡선 점, 제자리 처리(from=to)는 블록 위 궤도.
  말풍선은 도착한 것부터 남고, 이동이 둘 이상이면 번호(①②…)가 붙는다(말풍선 글이 이미 ①이나 `1. `로 시작하면 생략).
  아래 막대는 범례 + 이동 순서 점(누르면 멈추고 그 이동까지 표시) + 재생 속도(1×·0.5×·2×, localStorage `ab.speed`) + 다시 재생·멈춤.
  움직임 줄이기 설정에서는 마지막 장면을 바로 그리고 속도 버튼을 숨긴다. 장애 배지는 `DR.downMark`.
- `N.web` 노드는 템플릿이 요구하므로 숨기더라도 정의해 둔다.
- `DR.fit`은 보이는 노드를 가운데 두고, svg 실제 가로세로 비율로 viewBox를 맞춘다(위아래 빈 띠 없음).
  확대는 전체 보기의 최대 1.15배(`zoom` 옵션)까지만: 노드 두세 개만 보여도 과하게 커지지 않게 (사용자가 "너무 확대돼 부담스럽다"고 해서 정함).
  창 크기가 바뀌면 `DR.refit(svg)`로 다시 맞춘다.
- 휴대폰(그림 칸 너비 640px 미만): `DR.expand(svg, {prev, next, label, tools, unit})`를 첫 `DR.fit` 전에 부른다(레슨 템플릿 2개, bp-shop, lab, lab-rush, practice, 메인 질문 그림). `unit`은 ◀ ▶·안내 문구의 단위 이름(기본 '단계', 메인은 '질문'), `btn`을 주면 크게 보기 버튼을 그림 위 대신 그 요소 안에 둔다(메인).
  그림 칸은 가로 4:3, 확대 한도는 2배. 오른쪽 위 "⤢ 크게 보기"는 화면 가득(가능하면 가로 회전)으로 열고 한도 2.5배,
  `next`가 있으면 그림을 좌우로 밀거나 위쪽 ◀ ▶로 단계를 넘긴다. 가로 화면에서는 `tools`(레슨의 `.ctl`)를 위쪽 막대로 옮긴다.
  새 그림 페이지를 만들면 이것도 같이 부른다. 데스크톱 배치에는 영향 없음.
- 레슨은 한 화면 배치(가로 1180px 이상, 세로 620px 이상): 페이지가 스크롤되지 않고 그림이 남는 높이를 다 쓴다.
  오른쪽 설명은 `.sscroll` 안에서만 스크롤되고 이전/다음 버튼은 칸 아래에 고정, "배울 내용"은 최대 32% 높이.
  더 좁거나 낮은 화면은 예전처럼 스크롤되는 배치. 이 CSS는 모두 `site/lesson.css` 한 곳에 있다.
- flow는 실제 처리 순서를 따른다. 서버가 데이터를 돌려주는 단계에서 DB가 보이면 서버 → DB → 서버 왕복을 먼저 넣는다
  (캐시 적중·1차 캐시처럼 일부러 DB를 건너뛰는 단계만 예외). 저장소에 묻는 flow에는 대답 flow도 넣는다.
- 레슨 데이터는 페이지에서 블록 `{ }` 안에 들어가므로 템플릿 변수와 이름이 겹치면 오류(예: `const T`). 보조 배열은 긴 이름으로.
- beat 엔진은 동시 요청(정원/성공/거절/실패/정합성 칩), `row`/`rc` 상태 카드, `lock`, `bench` 차트를 쓴다.
- seq 엔진의 선택 데이터(레슨 파일 맨 끝, `LEARN` 뒤에 둔다. 없으면 해당 UI가 안 보인다):
  - 의사코드 패널 `const CODE={lines:['줄', ...], at:[[강조할 줄 번호(1부터)], ...단계마다], cnt:{'카운터 이름':['단계마다 값', ...]}}`.
    오른쪽 아래 칸이 "의사코드 | 배울 내용" 탭이 된다. 줄은 48자 이내(넘으면 경고), `at`과 `cnt` 값은 단계 수만큼.
    칸이 좁으면(1180~1500px) 들여쓰기를 지켜 줄바꿈되고 `// 주석`은 흐린 색으로 통째로 넘어간다. 1600px에서 안 접히려면 41칸 이내(한글 2칸).
  - 패킷 보기 `const PKT={hosts:{키:['이름','주소']}, rows:[{t:ms, a:출발 키, b:도착 키, p:'TCP', i:'정보', n:바이트, d:[['필드','값']], lost:true}], at:[단계마다 보일 줄 수], foot:'아래 설명'}`.
    그림 아래에 그림 | 시퀀스 | 패킷 전환이 생긴다. 이번 단계에 새로 보인 줄은 강조, `d`가 있는 줄은 눌러서 필드를 본다.
    `at`은 줄어들면 안 되고 `t`는 오름차순. 호스트 순서가 시퀀스 다이어그램의 세로줄 순서. 프로토콜 색은 템플릿의 `PCOL`.
  - `check_lessons.py`가 줄 번호·단계 수·호스트 이름을 검사하고, 패킷 표·시퀀스가 단계마다 맞게 그려지는지 확인한다.

## 콘텐츠 출처

- 사용자의 선착순 프로젝트(동시성 전략 + k6 벤치마크)와 StackUp 프로젝트(github.com/sungjuun/StackUp)의 실험 결과.

## 남은 아이디어

1. ~~치트시트에 새 레슨 12개 반영~~ (완료: `SH` 데이터의 `['#','레슨명']`은 소제목, `flow`는 `[['이름',[...]], ...]`로 여러 개 가능)
2. ~~실험실 탭~~ (완료: 장애 해결 14개 `site/lab-data.js`에 항목만 넣으면 추가됨, 선착순 직접 해 보기 `site/lab-rush.html`)
3. ~~설계도에도 단계별 자동 확대(DR.fit) 적용~~ (완료: `bp-shop.html`의 `fit()`이 실제 svg 가로세로 비율로 계산, 창 크기 바뀌면 다시 맞춤)
4. ~~배포~~ (완료: Vercel)
5. ~~"준비 중" 레슨 24개~~ (완료: 모든 섹션 레슨과 치트시트 반영)
6. ~~레슨 자동 검사~~ (완료: `tools/tests/check_lessons.py`. 레슨을 고치면 빌드 후 꼭 돌릴 것. "연결선 없는 flow" 경고는 곡선으로 날아가는 의도된 이동인지 확인)
7. ~~알고리즘 레슨 10개 추가~~ (완료: 재귀, 투 포인터, 누적 합, 다익스트라, 유니온 파인드·위상 정렬, 그리디, 백트래킹, DP 기초·응용, LRU 캐시.
   주제 목록만 byte-sized-algorithms에서 참고, 내용·예시는 독자적)
8. ~~용어 풀이와 컴퓨터 구조~~ (완료: `site/glossary.js`에 `[용어, 설명, 관련 레슨 id, 제외 레슨]`만 넣으면 레슨·실험실 본문에 표시.
   단계마다 용어당 처음 한 번, 관련 레슨 안에서는 표시 안 함. 1단계 맨 앞에 "컴퓨터 구조" 섹션(hw) 레슨 3개)
9. ~~대상별 경로와 보강~~ (완료: 메인 목표별 경로 4개, 면접 질문 탭, 0단계 처음 시작 7개, Java와 Spring·SQL·JPA·테스트 9개,
   클라우드·로그·분산 추적·장애 대응 4개. 동시성·성능·배포를 3단계로 옮기고 자료구조를 1단계 앞쪽으로)
10. ~~약점 보완~~ (완료: 레슨 끝 퀴즈 `quiz-data.js`, 실행 예제 `examples/`와 `check_examples.py`, 알고리즘 레슨 문제 풀이 코드,
   새 레슨 7개: Java 컬렉션·제네릭·예외, Spring Security, Kubernetes 기초, 실시간 통신, HTTP/2·3)
11. ~~참고 사이트 비교 후 연습 추가~~ (완료: 실험실에 약점 찾기 3개, 계산하기 3세트, 섹션별 빠른 점검. 다크 모드에서 블록 면 글자가 안 보이던 문제 수정)
12. ~~의사코드·패킷 보기와 연습 보강~~ (완료: 알고리즘 레슨 14개에 단계별 줄 강조 의사코드 패널과 카운터(`CODE`),
   네트워크 레슨 5개(http-flow, tcp-udp, dns, https-tls, http2-3)와 세션·쿠키, CORS, OAuth, 실시간 통신에 그림 | 시퀀스 | 패킷 보기(`PKT`).
   프로토콜 색은 `tpl_seq.html`의 `PCOL`(Redis·WS·SSE 포함),
   실험실에 병목 찾기(weak-slow)와 DB 용량·복제 지연 계산(calc-db))
13. ~~참고 사이트 4곳과 비교해 빠진 주제 보강~~ (완료: 레슨 13개 추가. 네트워크 ip-nat(PKT, PCOL에 ARP·ICMP)·proxy-cdn, DB nosql,
   보안 crypto-basics·authz, 설계 consistent-hash·rate-limit·saga·msa·unique-id, 알고리즘 trie·bitmask·bloom-filter(CODE).
   주제 목록만 참고하고 내용·예시는 독자적. 퀴즈·면접·용어·치트시트·목표별 경로도 함께)
14. ~~일상 속 알고리즘과 카드 결제~~ (완료: 설계도 교통 정보·길찾기(traffic), 시스템 설계에 card-pay(승인·망취소·매입·정산·PG),
   알고리즘 코스에 새 섹션 life: elevator(CODE), checkout-queue, parcel-hub, green-wave. 퀴즈·면접·용어·치트시트·경로 반영)
15. ~~목표별 경로와 면접 탭 정리~~ (완료: 경로 4개와 메인의 경로 고르기를 없애고 "다음 레슨"은 목차 순서로.
   면접 질문은 상단 탭 대신 레슨 마지막 단계에 접힌 질문으로, 질문이 없던 레슨 13개 보강. /interview.html은 site/vercel.json에서 메인으로)
16. ~~그림 엔진과 내용 고도화~~ (완료: 재생 중 선 밝히기·도착 고리·번호 말풍선·이동 순서 점·재생 속도, 장애 표시 `down`,
   꼬리표 여러 개, 연결선 없는 이동의 곡선 점과 제자리 궤도, 설계도 부품 선택 시 이어진 것만 강조.
   레슨 13개에 장애·꼬리표 반영(복제·캐시·격리 수준·메시지 큐 4단계에 메일 서버 등))
17. ~~메인 페이지 개편~~ (완료: 카드만 늘어놓던 메인을 그림 중심으로. 질문 4개를 고르면 레슨과 같은 블록·연결선·말풍선으로 재생
   (`index.html`의 `SC`: `N`·`LINKS`, 같은 순간의 이동 묶음 `legs`, 꼬리표 `notes`, 한 줄 요약 `take`. 화면 밖이면 멈춤).
   장면 데이터는 레슨 파일과 따로라서 그 레슨 그림을 크게 바꾸면 같이 맞춘다(`check_main.py`가 블록 이름·종류·연결선이 레슨과 같은지 검사). 섹션 카드 20개는 단계마다 한 칸인 로드맵으로
   (1440px에서 페이지 길이 2,932px → 약 1,960px), 설계도·실험실 미리보기 그림 추가)
18. ~~메인 휴대폰 크게 보기와 메인 자동 검사~~ (완료: 메인 질문 그림에도 `DR.expand`(크게 보기, ◀ ▶·밀기로 질문 넘기기, 가로 화면에서는 요약 칸 숨김),
   `tools/tests/check_main.py`를 CI의 메인 검사로. 휴대폰 그림 글자는 세로 화면 5.8px, 가로 크게 보기 9.2px)
19. ~~메인 휴대폰 세로 배치~~ (완료: `SC`의 장면마다 `M: {노드: [x, y]}`. 휴대폰 세로 화면(639px 이하)에서만 이 자리로 그리고 이동에 안 쓰이는 사람 블록은 뺀다.
   크게 보기 버튼은 그림 위 말풍선을 가려서 그림 아래 요약 칸으로. 세로 화면 그림 글자 5.8px → 7.0~8.3px. 장면의 블록을 바꾸면 `M`도 같이 맞춘다)
20. ~~실무·면접 주제 보강~~ (완료: 레슨 6개 추가. 데이터 접근 pagination, 데이터베이스 search-index, Java virtual-thread,
   웹 API presigned-upload, 배포와 운영 db-migration, 시스템 설계 outbox(메시지 큐 레슨의 아웃박스 한 단계를 깊게). 퀴즈·면접·용어·치트시트 반영)
