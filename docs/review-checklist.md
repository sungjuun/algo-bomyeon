# 레슨 정확성 검토 목록

검토 범위: 레슨 83개에 들어 있는 코드 블록 전부(설정·SQL·명령어·출력 예시 포함)와, 그 코드와 바로 이어지는 본문 문장.
검토하지 않은 것: 코드와 무관한 본문 설명 전체, 면접 답변(`interview-data.js`), 실험실 풀이(`lab-data.js`), 용어 풀이(`glossary.js`), 설계도 설명.

---

## 1. 확실한 오류 — 고쳤음

| 레슨 | 단계 | 문제 | 고친 내용 |
|---|---|---|---|
| k6 | 4 | 2단계 설정은 요청 200건인데 결과는 `http_reqs: 2000` | 200으로 맞춤 |
| 함수와 호출 스택 | 7 | `discount`는 100으로 나누는데 오류가 `/ by zero` | "rate로 나누도록 바꿨는데 0이 들어오면"으로 상황 설명 추가 |
| 스택과 큐 | 4 | `depth(c.parent)`는 루트에서 `NullPointerException`이 나지 StackOverflow가 아님 | 멈추는 조건 없는 `countDown(n - 1)`로 교체 |
| SQL 인젝션 | 4 | 자바 문자열 리터럴이 줄을 넘어가 컴파일 안 됨 | `"..." + "..."`로 이음 |
| Docker | 6 | `DB_URL` 환경 변수는 Spring이 읽지 않음 | `SPRING_DATASOURCE_URL`로 변경 |
| Docker | 8 | compose의 mysql에 `MYSQL_ROOT_PASSWORD`가 없으면 컨테이너가 안 뜸 | `environment` 추가 |
| 캐시 | 6 | `@TransactionalEventListener`가 있는데 이벤트 발행 코드가 없음 | `events.publishEvent(...)` 추가 |
| 캐시 | 5 | redis-cli 명령 뒤 주석이 SQL식 `--` | `#`로 변경 |
| 인덱스 | 5 | EXPLAIN의 `rows`는 LIMIT를 반영하지 않아 `rows: 20`으로 나오지 않음 | rows 제거, "LIMIT 20에서 멈춤" 설명으로 |
| 복제 | 3 | `AbstractRoutingDataSource`만으로는 readOnly 표시 전에 연결을 골라 라우팅이 안 됨 | `LazyConnectionDataSourceProxy` 필요 주석 추가 |
| 장애 대비 | 7 | `@TimeLimiter`는 `CompletableFuture` 반환 메서드에만 동작 | 제거 (타임아웃은 2단계 HTTP 클라이언트 설정이 담당) |
| HTTPS | 5 | 줄 이음 기호가 `\\`로 두 번 찍힘 | `\` 하나로 |
| HTTP 흐름 | 3 | curl 출력 형식은 4줄인데 2줄로 표시 | 4줄로 |
| 비밀번호 해시 | 6 | bcrypt 문자열이 잘린 채 전체처럼 보임 | 끝에 `…` 추가 |
| JWT | 3 | `exp`가 이미 지난 2025-12-16 | 2026-12-16으로 |
| N+1 | 8 | `Statistics`는 `generate_statistics=true`가 없으면 0 | 주석 추가 |
| 메시지 큐 | 2 | 트랜잭션 안에서 바로 발행하는 코드가 정답처럼 보임 | "7단계: 커밋 전 발행의 문제" 주석 |
| 수평 확장 | 4 | 오픈소스 Nginx는 주기적 헬스 체크를 하지 않음(위 3단계 예시가 Nginx) | 능동(ALB·Nginx Plus)과 수동(`max_fails`) 구분 설명 |

모두 빌드 후 `check_lessons.py`로 다시 검사해 통과.

---

## 2. 버전에 따라 다를 수 있음 — 직접 확인 권장

사이트는 **Java 21 · Spring Boot 3.2 이상 · MySQL 8.0 · Hibernate 6** 기준으로 쓰여 있어요. 이 기준을 레슨 어딘가(예: 0단계 또는 README)에 밝혀 두면 아래 항목 대부분이 정리돼요.

| 레슨 | 내용 | 확인할 점 |
|---|---|---|
| Redis | `spring.data.redis.host` | Boot 2.x는 `spring.redis.host` |
| Redis | `spring.session.timeout` | 쓰는 Boot 버전에서 `server.servlet.session.timeout`과 어느 쪽이 우선인지 |
| JWT | `resourceserver.jwt.audiences` | Boot 3.2부터 생긴 속성 |
| 세션·쿠키 | `server.servlet.session.cookie.same-site` | Boot 2.6부터 |
| 락 | `jakarta.persistence.lock.timeout` | Boot 2.x(javax)는 `javax.persistence.lock.timeout`. MySQL은 이 힌트를 무시할 수 있음(`innodb_lock_wait_timeout` 단위가 초) |
| 통합 테스트 | `@ServiceConnection`, `MySQLContainer<?>` | Boot 3.1+. Testcontainers 2.x는 패키지가 `org.testcontainers.mysql`로 바뀌고 제네릭이 빠짐 |
| 백트래킹 | `List.removeLast()` | Java 21부터. 그 이전은 `remove(size() - 1)` |
| 복제 | `SHOW REPLICA STATUS`, `Seconds_Behind_Source` | MySQL 8.0.22+. 이전은 `SHOW SLAVE STATUS` |
| 트랜잭션 격리 | `@@transaction_isolation` | MySQL 8.0 (5.7 초기는 `@@tx_isolation`) |
| 모니터링 | `http_server_requests_seconds_count`, `hikaricp_connections_*` | Micrometer 버전과 Prometheus 이름 규칙(OpenTelemetry 방식 사용 시 달라짐) |
| k6 | 결과 출력 모양 | k6 v1.x는 요약 화면 배치가 조금 다름 |
| CI/CD | `actions/checkout@v4`, `setup-java@v4` | 더 새 메이저 버전이 나왔을 수 있음 (v4도 동작) |
| Docker | `gradle:8-jdk21`, `mysql:8` | Gradle 9 이미지도 있음. 프로젝트 Gradle 버전에 맞추기 |
| 수평 확장 | ShedLock `lockAtMostFor = "10m"` | ShedLock 4.x 이상의 문자열 형식 |
| OAuth | 카카오 `kauth.kakao.com/oauth/authorize`, `scope=profile_nickname` | 카카오 개발자 문서의 현재 동의 항목 이름 |
| 메모리 | `-XX:MaxRAMPercentage=75` | JDK 10+ (8u191+) |

---

## 3. 사용자 프로젝트 수치 — 원본과 대조 필요

제가 확인할 수 없는 숫자예요. 선착순 프로젝트·StackUp 실험 결과와 같은지 한 번 봐 주세요.

- 선착순·락·중복 방지·Atomic·Redis Lua 레슨의 벤치마크 수치(처리량, p95, 성공/거절 수)와 `bench` 차트 값
- 실험실 `lab-rush.html`의 "실제 k6 측정값"
- k6 레슨의 VU 32명, 요청 200건, 정원 100 설정

---

## 4. 일부러 줄인 코드 — 오류는 아니지만 알고 있으면 좋음

면접에서 "이 코드 그대로 돌아가나요?"라는 질문을 받을 수 있는 곳이에요.

- **필터·인터셉터 2·4단계**: 매개변수 타입을 생략한 의사 코드(`doFilter(req, res, chain)`). 실제는 `ServletRequest` 등 타입과 `throws`가 필요.
- **BFS·DFS 1단계, 해시 테이블 2단계, 정렬 2단계**: 개념 설명용 표기.
- **캐시 7단계**: 락을 못 잡은 요청이 `Thread.sleep(50)` 뒤 무엇을 하는지(재조회) 생략.
- **락 4단계**: 재시도 루프의 `Thread.sleep`은 `InterruptedException` 처리가 필요.
- **모니터링 5·7단계**: PromQL의 `...`과 `error_ratio`는 축약. 실제로는 전체 식이나 recording rule이 필요.
- **Redis 5단계**: `INCR` 뒤 `EXPIRE`가 원자적이지 않음(INCR 후 서버가 죽으면 키가 안 지워짐). 실무는 Lua나 `SET ... EX NX` 뒤 INCR.
- **자료구조 1단계 등 `items.get(2)`**: 앞에서 원소를 하나만 넣었다면 실제로는 예외. 흐름상 이미 여러 개 있는 목록으로 읽힘.

---

## 5. 2차 검토 (코드 밖 내용) — 고쳤음

범위: 새 레슨 7개 전체, 퀴즈 270문제, 면접 답변 97개, 레슨 본문의 수치·단정 문장(80개 레슨), 실험실 23개, 용어 풀이 157개.

| 곳 | 문제 | 고친 내용 |
|---|---|---|
| java-collections 레슨·퀴즈 | for-each 중 remove가 "항상 예외"처럼 설명 | 보통 예외, 뒤에서 두 번째를 지우면 예외 없이 마지막 원소를 건너뜀 |
| spring-security 6·8단계 | 폼 로그인·Basic이 없는 JWT API의 기본 응답 | 기본 진입점이 403을 줄 수 있어 EntryPoint(401)·AccessDeniedHandler(403)를 직접 설정. CORS 누락 → 프리플라이트 401·403 |
| websocket 5·6단계 | 핸드셰이크 키가 형식에 안 맞음, 동시 전송 주의 없음 | RFC 예시 키와 Accept 값, `ConcurrentWebSocketSessionDecorator` 안내 |
| http2-3 표 | 연결 준비 왕복 수 | TCP+TLS 1.3은 2 RTT, QUIC은 1 RTT |
| monitoring 4단계 | "Prometheus는 15초마다" | 기본값이 아니라 `scrape_interval` 설정값(흔히 15초) |
| https-tls 3단계 | Let's Encrypt "90일" 고정 | 지금은 보통 90일, 점점 짧아지는 추세 |
| 면접: HTTPS | "비대칭키로 대칭키를 나눠 갖는다"(옛 RSA 방식) | ECDHE로 각자 같은 키를 계산, 인증서는 서버 확인용 |
| 면접·용어: 컴파일/인터프리터 | "한 줄씩 읽으며 실행"으로 단순화 | JIT(Java, JavaScript 엔진) 언급 |
| 실험실 k8s-restart | probe 계산(10초 + 5초 × 3) | 약 20초 안에 떠야 함, 로그 시각도 맞춤 |
| 실험실 gc-pause | 로그는 Parallel GC인데 보기가 "G1→ZGC" | "G1, ZGC"로 |
| 실험실 checked-no-rollback | IOException을 "업무 규칙 위반"이라 부름 | "되살릴 수 없는 실패"로 |

나머지(퀴즈 정답, 기본값: HikariCP 30초·풀 10, MySQL max_connections 151, innodb_lock_wait_timeout 50초,
Tomcat 스레드 200, ArrayList 1.5배, HashMap 0.75·트리화 8, MaxRAMPercentage 25%, TLS 1.3 1-RTT 등)는 맞음.

## 6. 3차 검토 (치트시트·설계도) — 고쳤음

범위: 치트시트 19개 섹션 전체(용어·흐름·실수·꼬리질문 약 430줄), 설계도 6개(쇼핑몰 원본 + 생성 5개)의 부품 설명과 단계 설명.

| 곳 | 문제 | 고친 내용 |
|---|---|---|
| 치트시트 intro: 인터프리터 | "한 줄씩 읽으며 바로 실행" | 실행하면서 번역, JavaScript 엔진은 JIT도 함 |
| 치트시트 java: @Transactional을 private에 | "프록시는 public 호출만 가로챔"(Spring 6은 protected·package도 적용될 수 있음) | private은 가로챌 수 없고 같은 클래스 안 호출도 마찬가지 |
| 설계도 chat 3단계 | 제목은 "서버가 둘이면"인데 본문은 "세 대로 늘렸더니" | "여러 대로 늘렸더니" |

나머지 설명(Redis `SET … NX EX` 선점, Lua 원자 차감, 복제 지연 대응, HLS 적응형 스트리밍, 샤딩·아웃박스 등)은 맞음.

## 7. 다음에 검토할 곳

1. 3장의 사용자 프로젝트 수치 원본 대조 (선착순 k6 결과, StackUp 실험)
