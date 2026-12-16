/* 알고 보면 · 공용 목차, 진행 상황, 상단 바와 사이드바 */
(function () {
  /* 코스 → 섹션 → 레슨. 섹션 번호(no)는 순서대로 자동으로 매겨요. 다른 파일은 섹션 id로 참조해요.
     href가 없는 레슨은 "준비 중"으로 보여요. */
  const COURSES = [
    { id: 'start', step: '0단계', name: '처음 시작', desc: '코드를 처음 써 보는 사람을 위한 출발점. 프로그램과 웹 서비스의 모양, 첫 코드, 개발 도구.' },
    { id: 'cs', step: '1단계', name: 'CS 기초', desc: '어떤 언어와 프레임워크를 쓰든 바탕이 되는 네트워크, 운영체제, 데이터베이스, 자료구조.' },
    { id: 'be', step: '2단계', name: '백엔드 실전', desc: 'Java와 Spring으로 API를 만들고, DB를 다루고, 로그인을 지키고, 테스트하기까지.' },
    { id: 'sys', step: '3단계', name: '설계와 운영', desc: '요청이 몰려도 정확하고 빠르게, 배포하고 운영하고, 장애를 수습하고, 커지는 서비스를 설계하기. 설계도와 실험실 탭에서 직접 다뤄 볼 수 있어요.' },
    { id: 'algo', step: '따로', name: '알고리즘', desc: '코딩 테스트에 필요한 복잡도, 정렬, 탐색, 그래프.' }
  ];
  const CURR = [
    { id: 'intro', course: 'start', name: '컴퓨터와 웹 첫걸음', color: '#b07a9a', desc: '프로그램이 무엇이고, 웹 서비스는 어떤 부분들로 이루어져 있는지.', lessons: [
      { id: 'what-is-program', name: '프로그램과 프로그래밍 언어', href: 'what-is-program.html', steps: 8, min: 10, level: '처음' },
      { id: 'client-server', name: '웹 서비스의 모양: 클라이언트, 서버, DB', href: 'client-server.html', steps: 8, min: 10, level: '처음' } ] },
    { id: 'code', course: 'start', name: '첫 코드', color: '#c28a5c', desc: '모든 언어에 공통인 변수, 조건, 반복, 함수.', lessons: [
      { id: 'variables-types', name: '변수와 자료형', href: 'variables-types.html', steps: 8, min: 11, level: '처음' },
      { id: 'control-flow', name: '조건과 반복', href: 'control-flow.html', steps: 8, min: 11, level: '처음' },
      { id: 'functions-stack', name: '함수와 호출 스택', href: 'functions-stack.html', steps: 8, min: 11, level: '처음' } ] },
    { id: 'tools', course: 'start', name: '개발 도구', color: '#7a8f9c', desc: '개발자가 매일 쓰는 터미널과 Git.', lessons: [
      { id: 'terminal', name: '터미널과 파일 시스템', href: 'terminal.html', steps: 8, min: 10, level: '처음' },
      { id: 'git-basics', name: 'Git과 GitHub: 커밋, 브랜치, PR', href: 'git-basics.html', steps: 8, min: 13, level: '처음~입문' } ] },
    { id: 'hw', course: 'cs', name: '컴퓨터 구조', color: '#8c7fa6', desc: '코드가 0과 1이 되어 CPU와 메모리 위에서 실행되기까지.', lessons: [
      { id: 'cpu-memory', name: '코드가 실행되기까지: CPU와 메모리', href: 'cpu-memory.html', steps: 8, min: 12, level: '입문' },
      { id: 'binary', name: '0과 1로 표현하기: 2진수와 데이터', href: 'binary.html', steps: 8, min: 12, level: '입문' },
      { id: 'memory-hierarchy', name: '메모리 계층과 캐시', href: 'memory-hierarchy.html', steps: 8, min: 12, level: '입문~중급' } ] },
    { id: 'ds', course: 'cs', name: '자료구조', color: '#9a7a5c', desc: '데이터를 어떤 모양으로 담느냐에 따라 달라지는 속도.', lessons: [
      { id: 'array-list', name: '배열과 연결 리스트', href: 'array-list.html', steps: 8, min: 11, level: '입문' },
      { id: 'stack-queue', name: '스택과 큐', href: 'stack-queue.html', steps: 8, min: 10, level: '입문' },
      { id: 'hash-table', name: '해시 테이블', href: 'hash-table.html', steps: 8, min: 11, level: '입문~중급' },
      { id: 'tree-heap', name: '트리와 힙', href: 'tree-heap.html', steps: 8, min: 13, level: '중급' } ] },
    { id: 'os', course: 'cs', name: '운영체제', color: '#7f8a55', desc: '프로그램이 실행되는 동안 운영체제가 CPU와 메모리를 나눠 주는 방법.', lessons: [
      { id: 'process-thread', name: '프로세스와 스레드', href: 'process-thread.html', steps: 8, min: 13, level: '입문' },
      { id: 'scheduling', name: '컨텍스트 스위칭과 스케줄링', href: 'scheduling.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'sync', name: '동기화: 뮤텍스와 세마포어', href: 'sync.html', steps: 8, min: 13, level: '중급' },
      { id: 'memory', name: '메모리와 가상 메모리', href: 'memory.html', steps: 8, min: 12, level: '중급' } ] },
    { id: 'net', course: 'cs', name: '네트워크', color: '#6f9c91', desc: '요청 하나가 브라우저를 떠나 화면이 되어 돌아오기까지.', lessons: [
      { id: 'http-flow', name: '요청의 흐름 (HTTP)', href: 'http-flow.html', steps: 8, min: 12, level: '입문' },
      { id: 'browser-render', name: '브라우저가 화면을 그리기까지', href: 'browser-render.html', steps: 8, min: 12, level: '입문' },
      { id: 'tcp-udp', name: 'TCP와 UDP', href: 'tcp-udp.html', steps: 8, min: 12, level: '입문' },
      { id: 'dns', name: 'DNS와 도메인', href: 'dns.html', steps: 8, min: 11, level: '입문' },
      { id: 'https-tls', name: 'HTTPS와 TLS', href: 'https-tls.html', steps: 8, min: 13, level: '입문~중급' },
      { id: 'http2-3', name: 'HTTP/1.1에서 HTTP/2·3까지', href: 'http2-3.html', steps: 8, min: 12, level: '중급' } ] },
    { id: 'db', course: 'cs', name: '데이터베이스', color: '#b38f45', desc: '빠르게 찾고 안전하게 바꾸는 DB의 기본 동작.', lessons: [
      { id: 'sql-basics', name: 'SQL 기초: SELECT부터 GROUP BY까지', href: 'sql-basics.html', steps: 8, min: 13, level: '입문' },
      { id: 'index', name: '인덱스', href: 'index-lesson.html', steps: 8, min: 13, level: '입문~중급' },
      { id: 'isolation', name: '트랜잭션과 격리 수준', href: 'isolation.html', steps: 8, min: 14, level: '중급' },
      { id: 'normalize', name: '정규화와 테이블 설계', href: 'normalize.html', steps: 8, min: 12, level: '입문' },
      { id: 'join-plan', name: 'JOIN과 실행 계획', href: 'join-plan.html', steps: 8, min: 13, level: '중급' } ] },
    { id: 'java', course: 'be', name: 'Java와 Spring 기초', color: '#9c7a5a', desc: '객체지향, JVM 메모리, 그리고 Spring이 객체를 만들고 요청과 트랜잭션을 감싸는 방법.', lessons: [
      { id: 'java-oop', name: '객체지향: 클래스, 객체, 인터페이스', href: 'java-oop.html', steps: 8, min: 13, level: '입문' },
      { id: 'java-collections', name: '컬렉션: List, Set, Map 고르기', href: 'java-collections.html', steps: 8, min: 13, level: '입문' },
      { id: 'java-generics', name: '제네릭: 타입을 매개변수로', href: 'java-generics.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'java-exception', name: '예외 처리: 체크 예외와 언체크 예외', href: 'java-exception.html', steps: 8, min: 12, level: '입문' },
      { id: 'jvm-gc', name: 'JVM 메모리와 가비지 컬렉션', href: 'jvm-gc.html', steps: 8, min: 13, level: '입문~중급' },
      { id: 'spring-di', name: 'IoC와 DI: 스프링이 객체를 만드는 법', href: 'spring-di.html', steps: 8, min: 12, level: '입문' },
      { id: 'filter-interceptor', name: '필터, 인터셉터, AOP', href: 'filter-interceptor.html', steps: 8, min: 13, level: '입문~중급' },
      { id: 'transactional', name: '@Transactional 동작 원리', href: 'transactional.html', steps: 8, min: 14, level: '중급' } ] },
    { id: 'web', course: 'be', name: '웹 API', color: '#5f9a78', desc: 'URL과 메서드로 약속하고, Spring이 그 약속을 응답으로 만드는 방법.', lessons: [
      { id: 'rest-status', name: 'REST API와 상태 코드', href: 'rest-status.html', steps: 8, min: 12, level: '입문' },
      { id: 'controller', name: '@Controller와 @RestController', href: 'controller.html', steps: 8, min: 12, level: '입문' },
      { id: 'error-response', name: '예외 처리와 에러 응답', href: 'error-response.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'validation', name: '입력값 검증', href: 'validation.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'websocket', name: '실시간 통신: 폴링, SSE, 웹소켓', href: 'websocket.html', steps: 8, min: 13, level: '입문~중급' } ] },
    { id: 'data', course: 'be', name: '데이터 접근', color: '#a3864e', desc: '코드와 DB 사이에서 생기는 보이지 않는 쿼리와 연결 문제.', lessons: [
      { id: 'jpa-basics', name: 'JPA와 영속성 컨텍스트', href: 'jpa-basics.html', steps: 8, min: 14, level: '입문~중급' },
      { id: 'n-plus-one', name: 'N+1 문제', href: 'n-plus-one.html', steps: 8, min: 11, level: '입문~중급' },
      { id: 'conn-pool', name: '커넥션 풀', href: 'conn-pool.html', steps: 8, min: 12, level: '중급' } ] },
    { id: 'auth', course: 'be', name: '인증과 보안', color: '#5f7fa6', desc: '로그인 버튼 뒤에서 서버가 나를 기억하고 지키는 방법.', lessons: [
      { id: 'session-cookie', name: '세션과 쿠키', href: 'session-cookie.html', steps: 10, min: 12, level: '입문' },
      { id: 'jwt', name: 'JWT', href: 'jwt.html', steps: 10, min: 12, level: '입문' },
      { id: 'oauth', name: 'OAuth 소셜 로그인', href: 'oauth.html', steps: 10, min: 13, level: '입문~중급' },
      { id: 'password-hash', name: '비밀번호 저장 (Hash·Salt)', href: 'password-hash.html', steps: 8, min: 12, level: '입문' },
      { id: 'spring-security', name: 'Spring Security 필터 흐름', href: 'spring-security.html', steps: 8, min: 14, level: '중급' },
      { id: 'cors', name: 'CORS', href: 'cors.html', steps: 8, min: 11, level: '입문' },
      { id: 'xss-csrf', name: 'XSS와 CSRF', href: 'xss-csrf.html', steps: 8, min: 14, level: '중급' },
      { id: 'sql-injection', name: 'SQL 인젝션', href: 'sql-injection.html', steps: 8, min: 11, level: '입문~중급' } ] },
    { id: 'test', course: 'be', name: '테스트', color: '#6a8f6a', desc: '고쳐도 안전하다는 믿음을 주는 단위 테스트와 통합 테스트.', lessons: [
      { id: 'unit-test', name: '단위 테스트와 Mock', href: 'unit-test.html', steps: 8, min: 12, level: '입문' },
      { id: 'integration-test', name: '통합 테스트와 Testcontainers', href: 'integration-test.html', steps: 8, min: 13, level: '입문~중급' } ] },
    { id: 'conc', course: 'sys', name: '동시성', color: '#c4785f', desc: '요청이 한꺼번에 몰려도 숫자가 틀리지 않게 지키는 법.', lessons: [
      { id: 'seonchaksun', name: '선착순과 Lost Update', href: 'seonchaksun.html', steps: 8, min: 12, level: '입문' },
      { id: 'atomic-mvcc', name: 'Atomic Update와 MVCC', href: 'atomic-mvcc.html', steps: 8, min: 13, level: '입문~중급' },
      { id: 'locks', name: '비관적 락 대 낙관적 락', href: 'locks.html', steps: 8, min: 14, level: '중급' },
      { id: 'redis-lua', name: 'Redis Lua와 보상 처리', href: 'redis-lua.html', steps: 8, min: 13, level: '중급' },
      { id: 'dedupe', name: '중복 요청 막기와 전략 비교', href: 'dedupe.html', steps: 8, min: 13, level: '입문~중급' } ] },
    { id: 'perf', course: 'sys', name: '캐시와 성능', color: '#8a6f9e', desc: '두 번째 요청이 빠른 이유와 성능을 재는 방법.', lessons: [
      { id: 'cache-aside', name: 'Cache-aside 캐시', href: 'cache-aside.html', steps: 8, min: 12, level: '입문' },
      { id: 'redis', name: 'Redis 활용', href: 'redis.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'k6', name: '부하 테스트 (k6)', href: 'k6.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'monitoring', name: '모니터링 (Prometheus·Grafana)', href: 'monitoring.html', steps: 8, min: 13, level: '입문~중급' } ] },
    { id: 'ops', course: 'sys', name: '배포와 운영', color: '#5d8a8a', desc: 'git push 이후 코드가 사용자에게 닿기까지.', lessons: [
      { id: 'docker', name: 'Docker', href: 'docker.html', steps: 8, min: 12, level: '입문' },
      { id: 'cicd', name: 'CI/CD', href: 'cicd.html', steps: 8, min: 12, level: '입문' },
      { id: 'cloud-basics', name: '클라우드 기초: 서버를 빌려 쓰기', href: 'cloud-basics.html', steps: 8, min: 13, level: '입문' },
      { id: 'k8s-basics', name: 'Kubernetes 기초', href: 'k8s-basics.html', steps: 8, min: 14, level: '중급' },
      { id: 'zero-downtime', name: '무중단 배포', href: 'zero-downtime.html', steps: 8, min: 13, level: '중급' } ] },
    { id: 'incident', course: 'sys', name: '로그와 장애 대응', color: '#b0675f', desc: '무슨 일이 있었는지 남기고, 어디서 느린지 찾고, 장애를 침착하게 수습하는 방법.', lessons: [
      { id: 'logging', name: '로그 잘 남기기: 레벨, 구조화, 요청 ID', href: 'logging.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'tracing', name: '분산 추적: 어디서 느렸을까', href: 'tracing.html', steps: 8, min: 12, level: '중급' },
      { id: 'incident-response', name: '장애 대응: 알림부터 회고까지', href: 'incident-response.html', steps: 8, min: 13, level: '중급' } ] },
    { id: 'arch', course: 'sys', name: '시스템 설계', color: '#7a7fa6', desc: '사용자가 늘어날 때 서버, DB, 메시지를 나누고 묶는 방법.', lessons: [
      { id: 'scale-out', name: '수평 확장과 로드 밸런서', href: 'scale-out.html', steps: 8, min: 12, level: '중급' },
      { id: 'mq', name: '메시지 큐와 비동기 처리', href: 'mq.html', steps: 8, min: 13, level: '중급' },
      { id: 'replication', name: 'DB 복제와 샤딩', href: 'replication.html', steps: 8, min: 13, level: '중급~심화' },
      { id: 'resilience', name: '장애 격리: 타임아웃과 서킷 브레이커', href: 'resilience.html', steps: 8, min: 13, level: '중급~심화' } ] },
    { id: 'algo', course: 'algo', name: '알고리즘 기초', color: '#a6687f', desc: '같은 답을 더 적은 연산으로 찾는 방법과 그 비용을 재는 법.', lessons: [
      { id: 'big-o', name: 'Big-O 시간 복잡도', href: 'big-o.html', steps: 8, min: 11, level: '입문' },
      { id: 'recursion', name: '재귀와 분할 정복', href: 'recursion.html', steps: 8, min: 11, level: '입문~중급' },
      { id: 'sorting', name: '정렬', href: 'sorting.html', steps: 8, min: 12, level: '입문~중급' },
      { id: 'binary-search', name: '이분 탐색', href: 'binary-search.html', steps: 8, min: 10, level: '입문~중급' },
      { id: 'two-pointer', name: '투 포인터와 슬라이딩 윈도우', href: 'two-pointer.html', steps: 8, min: 11, level: '입문~중급' },
      { id: 'prefix-sum', name: '누적 합', href: 'prefix-sum.html', steps: 8, min: 10, level: '입문' },
      { id: 'bfs-dfs', name: 'BFS와 DFS', href: 'bfs-dfs.html', steps: 8, min: 12, level: '중급' },
      { id: 'dijkstra', name: '최단 경로: 다익스트라', href: 'dijkstra.html', steps: 8, min: 12, level: '중급' },
      { id: 'union-find', name: '유니온 파인드와 위상 정렬', href: 'union-find.html', steps: 8, min: 12, level: '중급' },
      { id: 'greedy', name: '그리디와 구간 스케줄링', href: 'greedy.html', steps: 8, min: 11, level: '입문~중급' },
      { id: 'backtracking', name: '백트래킹', href: 'backtracking.html', steps: 8, min: 11, level: '중급' },
      { id: 'dp-basics', name: '동적 계획법 기초', href: 'dp-basics.html', steps: 8, min: 12, level: '중급' },
      { id: 'dp-apply', name: '동적 계획법 응용: 동전과 배낭', href: 'dp-apply.html', steps: 8, min: 13, level: '중급' },
      { id: 'lru-cache', name: 'LRU 캐시 직접 만들기', href: 'lru-cache.html', steps: 8, min: 12, level: '중급' } ] }
  ];
  CURR.forEach((s, i) => { s.no = String(i + 1).padStart(2, '0'); });

  /* 목표별 학습 경로: 같은 레슨을 대상에 맞는 순서로 묶어요. 아직 없는(href 없는) 레슨은 건너뛰어요. */
  const PATHS = [
    { id: 'curious', name: '처음 시작', who: '컴퓨터에 관심이 생겨 처음 시작해요', color: '#8c7fa6',
      desc: '코드를 한 줄도 안 써 봤어도 괜찮아요. 컴퓨터와 인터넷이 어떻게 돌아가는지부터 첫 코드, Git까지.', groups: [
      ['컴퓨터와 친해지기', ['what-is-program', 'client-server', 'cpu-memory', 'binary']],
      ['첫 코드', ['variables-types', 'control-flow', 'functions-stack']],
      ['개발 도구', ['terminal', 'git-basics']],
      ['인터넷 한 바퀴', ['http-flow', 'browser-render', 'dns']],
      ['다음 걸음', ['array-list', 'stack-queue', 'big-o']] ] },
    { id: 'major', name: '전공 공부', who: '컴퓨터 전공 공부를 시작했어요', color: '#6f9c91',
      desc: '수업에서 배우는 순서대로 컴퓨터 구조, 자료구조와 알고리즘, 운영체제, 네트워크, 데이터베이스를 그림으로.', groups: [
      ['컴퓨터 구조', ['cpu-memory', 'binary', 'memory-hierarchy']],
      ['자료구조', ['array-list', 'stack-queue', 'hash-table', 'tree-heap']],
      ['알고리즘 기초', ['big-o', 'recursion', 'sorting', 'binary-search', 'bfs-dfs']],
      ['운영체제', ['process-thread', 'scheduling', 'sync', 'memory']],
      ['네트워크', ['http-flow', 'tcp-udp', 'dns', 'https-tls']],
      ['데이터베이스', ['sql-basics', 'normalize', 'index', 'isolation']],
      ['객체지향', ['java-oop', 'java-collections', 'java-generics']] ] },
    { id: 'job', name: '취업 준비', who: '백엔드 개발자로 취업을 준비해요', color: '#c4785f',
      desc: '프로젝트를 만들 기본기, 포트폴리오에서 어필할 주제, 면접 단골 CS, 코딩 테스트 순서로.', groups: [
      ['백엔드 기본기', ['java-oop', 'java-collections', 'java-exception', 'spring-di', 'controller', 'rest-status', 'error-response', 'validation', 'sql-basics', 'jpa-basics', 'n-plus-one', 'transactional', 'unit-test']],
      ['로그인과 보안', ['session-cookie', 'jwt', 'password-hash', 'spring-security', 'cors']],
      ['프로젝트에서 어필할 주제', ['seonchaksun', 'locks', 'dedupe', 'cache-aside', 'redis', 'k6', 'docker', 'cicd']],
      ['면접 단골 CS', ['process-thread', 'sync', 'tcp-udp', 'https-tls', 'http2-3', 'index', 'isolation', 'hash-table', 'jvm-gc']],
      ['코딩 테스트', ['big-o', 'sorting', 'binary-search', 'two-pointer', 'prefix-sum', 'bfs-dfs', 'greedy', 'dp-basics']] ] },
    { id: 'junior', name: '실무 1~3년 차', who: '취업은 했는데 뭘 공부할지 모르겠어요', color: '#5f7fa6',
      desc: '매일 쓰는 코드의 속, 운영에서 바로 쓰는 도구, 장애와 설계, 다시 다지는 기본기.', groups: [
      ['지금 쓰는 코드 다시 보기', ['transactional', 'jpa-basics', 'n-plus-one', 'conn-pool', 'filter-interceptor', 'integration-test']],
      ['운영에서 바로 쓰는 것', ['logging', 'tracing', 'monitoring', 'k6', 'cloud-basics', 'k8s-basics', 'zero-downtime']],
      ['장애와 설계', ['incident-response', 'resilience', 'scale-out', 'mq', 'websocket', 'replication', 'locks']],
      ['기본기 다지기', ['index', 'join-plan', 'isolation', 'memory', 'jvm-gc', 'java-generics', 'http2-3']] ] }
  ];


  const KEY = 'ab.progress', LAST = 'ab.last', OPEN = 'ab.open', PATH = 'ab.path', QUIZ = 'ab.quiz';
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const AB = {
    CURR, COURSES,
    sec(id) { return CURR.find(s => s.id === id); },
    course(id) { return COURSES.find(c => c.id === id); },
    ready() { return AB.all().filter(l => l.href); },
    all() { return CURR.flatMap(s => s.lessons.map(l => Object.assign({ sec: s }, l))); },
    find(id) { return AB.all().find(l => l.id === id); },
    progress() { return get(KEY, {}); },
    last() { return get(LAST, null); },
    save(id, step, total) {
      const p = AB.progress(), cur = p[id] || { s: 0, d: false };
      cur.s = step; cur.t = total; cur.at = Date.now();
      if (step >= total - 1) cur.d = true;
      p[id] = cur; set(KEY, p); set(LAST, id);
      AB.refresh();
      const nx = document.getElementById('ab-next'); if (nx) nx.hidden = step < total - 1;
      const qb = document.getElementById('ab-quiz'); if (qb) qb.hidden = step < total - 1;
      ctx.last = step >= total - 1;
    },
    savedStep(id) { const v = AB.progress()[id]; return v ? v.s : 0; },
    status(id) { const v = AB.progress()[id]; return !v ? 'none' : v.d ? 'done' : 'doing'; },
    secDone(s) { return s.lessons.filter(l => AB.status(l.id) === 'done').length; },
    doneCount() { return AB.all().filter(l => AB.status(l.id) === 'done').length; },
    hasProgress() { return Object.keys(AB.progress()).length > 0; },
    reset() { try { [KEY, LAST, OPEN, QUIZ].forEach(k => localStorage.removeItem(k)); } catch (e) {} },
    quizScore(id) { return (get(QUIZ, {}) || {})[id]; },
    PATHS,
    path() { const id = get(PATH, null); return PATHS.find(p => p.id === id) || null; },
    setPath(id) { set(PATH, id); AB.refresh(); },
    // 경로의 열린 레슨을 묶음별로: [[묶음 이름, [레슨...]], ...]
    pathGroups(p) { return p.groups.map(([g, ids]) => [g, ids.map(AB.find).filter(l => l && l.href)]).filter(([, ls]) => ls.length); },
    pathLessons(p) { const seen = new Set(); return AB.pathGroups(p).flatMap(([, ls]) => ls).filter(l => !seen.has(l.id) && seen.add(l.id)); },
    // 다음에 볼 레슨: 고른 경로에 있으면 그 경로 순서, 아니면 목차 순서
    next(id) {
      const p = AB.path(), pl = p ? AB.pathLessons(p) : [], i = pl.findIndex(l => l.id === id);
      if (i >= 0) return { l: pl[i + 1] || null, via: p };
      const r = AB.ready(), j = r.findIndex(l => l.id === id);
      return { l: j >= 0 ? r[j + 1] || null : null, via: null };
    }
  };

  const ICON = {
    folder: c => `<svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.5l2 2H17a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="${c}"/></svg>`,
    doc: '<svg width="13" height="15" viewBox="0 0 14 16" aria-hidden="true"><path d="M2 1h7l4 4v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z M9 1v4h4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    chev: '<svg class="ab-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 3.5C4 2.5 6.5 2.5 9 4c2.5-1.5 5-1.5 7-.5V15c-2-1-4.5-1-7 .5-2.5-1.5-5-1.5-7-.5z M9 4v11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    flask: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 2h4M7.5 2v5L3 15a1 1 0 0 0 .9 1.5h10.2A1 1 0 0 0 15 15l-4.5-8V2M5 11.5h8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    plan: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><rect x="2" y="2.5" width="14" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 7h14M7 7v8.5M10 11h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    case: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><rect x="2" y="5" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.5 5V3.5h5V5M2 9.5h14" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    sheet: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><rect x="3.5" y="2.5" width="11" height="13.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.5 6.5h5M6.5 9.5h5M6.5 12.5h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    chat: '<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3.5h12a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1H8l-4 3v-3H3a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 6.8a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.3M9 11.4v.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l4 4" stroke="currentColor" stroke-width="1.6"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M15 11A7 7 0 0 1 7 3a7 7 0 1 0 8 8z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    logo: '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M5.5 4.5h17a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H13l-5.5 4.5v-4.5h-2A2.5 2.5 0 0 1 3 17V7a2.5 2.5 0 0 1 2.5-2.5z" fill="var(--acc)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 8.3v5.2" stroke="var(--accI)" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="16.6" r="1.4" fill="var(--accI)"/></svg>'
  };

  let ctx = { page: 'home', id: null, filter: '' };

  function tree() {
    const f = ctx.filter.trim().toLowerCase(), p = AB.progress(), open = get(OPEN, null);
    const curSec = ctx.id ? (AB.find(ctx.id) || {}).sec : AB.last() && (AB.find(AB.last()) || {}).sec;
    const secHtml = s => {
      const ls = s.lessons.filter(l => !f || (l.name + ' ' + s.name).toLowerCase().includes(f));
      if (!ls.length) return '';
      const isOpen = f || (ctx.id && s === curSec) ? true : open && s.id in open ? open[s.id] : s === curSec;
      return `<details class="ab-sec" data-id="${s.id}"${isOpen ? ' open' : ''}><summary>${ICON.chev}${ICON.folder(s.color)}<span>${s.no}. ${s.name}</span></summary><ul>` +
        ls.map(l => {
          const v = p[l.id], st = v ? (v.d ? '완료' : (v.s + 1) + '/' + v.t) : '';
          const cur = l.id === ctx.id;
          return l.href
            ? `<li><a class="${cur ? 'cur ' : ''}${v && v.d ? 'done' : ''}" href="${l.href}"${cur ? ' aria-current="page"' : ''}>${ICON.doc}<span>${l.name}</span><em>${st}</em></a></li>`
            : `<li><span class="soon">${ICON.doc}<span>${l.name}</span><em>준비 중</em></span></li>`;
        }).join('') + '</ul></details>';
    };
    return COURSES.map(c => {
      const h = CURR.filter(s => s.course === c.id).map(secHtml).join('');
      return h ? `<p class="ab-course"><small>${c.step}</small>${c.name}</p>${h}` : '';
    }).join('') || '<p class="ab-none">찾는 레슨이 없어요.</p>';
  }

  AB.refresh = function () {
    const t = document.getElementById('ab-tree'); if (!t) return;
    const sc = t.scrollTop; t.innerHTML = tree(); t.scrollTop = sc;
    const n = document.getElementById('ab-done'); if (n) n.hidden = !AB.hasProgress();
    const pe = document.getElementById('ab-path');
    if (pe) {
      const p = AB.path(), ls = p ? AB.pathLessons(p) : [], d = ls.filter(l => AB.status(l.id) === 'done').length;
      pe.innerHTML = p ? `<i style="background:${p.color}"></i><span>내 경로 · <b>${p.name}</b></span><em>${d}/${ls.length}</em>` : '<i></i><span>나에게 맞는 학습 경로 고르기</span><em>→</em>';
    }
  };
  AB.filter = function (v) { ctx.filter = v || ''; AB.refresh(); };

  AB.mount = function (opts) {
    ctx = Object.assign(ctx, opts || {});
    const hdr = document.getElementById('hdr'), side = document.getElementById('side');
    if (hdr) hdr.innerHTML =
      `<a class="ab-logo" href="index.html">${ICON.logo}<span>알고 <b>보면</b></span></a>
      <nav class="ab-tabs" aria-label="주요 메뉴">
        <a class="${ctx.page === 'home' || ctx.page === 'lesson' ? 'on' : ''}" href="index.html"${ctx.page === 'home' ? ' aria-current="page"' : ''}>${ICON.book}학습</a>
        <a class="${ctx.page === 'blueprints' ? 'on' : ''}" href="blueprints.html"${ctx.page === 'blueprints' ? ' aria-current="page"' : ''}>${ICON.plan}설계도</a>
        <a class="${ctx.page === 'cheatsheet' ? 'on' : ''}" href="cheatsheet.html"${ctx.page === 'cheatsheet' ? ' aria-current="page"' : ''}>${ICON.sheet}치트시트</a>
        <a class="${ctx.page === 'interview' ? 'on' : ''}" href="interview.html"${ctx.page === 'interview' ? ' aria-current="page"' : ''}>${ICON.chat}면접 질문</a>
        <a class="${ctx.page === 'lab' ? 'on' : ''}" href="lab.html"${ctx.page === 'lab' ? ' aria-current="page"' : ''}>${ICON.flask}실험실</a>
      </nav>
      <div class="ab-tools">
        <label class="ab-search">${ICON.search}<input id="q" placeholder="${ctx.page === 'lesson' ? '이 레슨의 단계 검색…' : '레슨과 개념 검색…'}" aria-label="검색"><kbd>Ctrl K</kbd></label>
        <button class="ab-ib" id="themeBtn" aria-label="다크 모드 전환">${ICON.moon}</button>
      </div>`;
    if (side) {
      side.innerHTML =
        `<div class="ab-st"><span>${ICON.folder('var(--ink)')}코스</span><small>레슨 ${AB.ready().length}개</small></div>
        <a class="ab-path" id="ab-path" href="index.html#path"></a>
        <div class="ab-tree" id="ab-tree"></div>
        <p class="ab-foot">본 레슨은 이 브라우저에만 기록돼요<a id="ab-done" href="index.html#reset" hidden>기록 지우기</a></p>`;
      side.addEventListener('click', e => {
        const sm = e.target.closest('summary'); if (!sm || ctx.filter) return;
        const d = sm.parentElement;
        setTimeout(() => { const o = get(OPEN, {}) || {}; o[d.dataset.id] = d.open; set(OPEN, o); }, 0);
      });
      AB.refresh();
      const cur = side.querySelector('a.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
    }
    if (ctx.page === 'lesson' && ctx.id) {
      const l = AB.find(ctx.id), cr = document.querySelector('.crumb');
      if (l && cr) { const r = l.sec.lessons.filter(x => x.href); cr.textContent = `${AB.course(l.sec.course).name} · ${l.sec.no}. ${l.sec.name} / 레슨 ${r.findIndex(x => x.id === l.id) + 1}/${r.length}`; }
      const nav = document.querySelector('.step .nav'), nx = l && AB.next(l.id);
      if (nav && nx && !document.getElementById('ab-next')) {
        const a = document.createElement('a'); a.id = 'ab-next'; a.className = 'ab-next'; a.hidden = true;
        if (nx.l) { a.href = nx.l.href; a.innerHTML = `<span><small>${nx.via ? '내 경로 · ' + nx.via.name : '다음 레슨'}</small>${nx.l.name}</span><span aria-hidden="true">→</span>`; }
        else { a.innerHTML = `<span><small>${nx.via ? nx.via.name + ' 경로 끝' : '마지막 레슨'}</small>면접 질문으로 확인하기</span><span aria-hidden="true">→</span>`; a.href = 'interview.html#' + l.sec.id; }
        nav.appendChild(a);
      }
    }
    const th = get('lt', null); if (th) document.documentElement.dataset.theme = th;
    const tb = document.getElementById('themeBtn');
    if (tb) tb.onclick = () => { const r = document.documentElement, d = r.dataset.theme === 'dark'; r.dataset.theme = d ? 'light' : 'dark'; set('lt', r.dataset.theme); };
    if (ctx.page === 'blueprints' || ctx.page === 'cheatsheet' || ctx.page === 'lab' || ctx.page === 'interview') {
      const q = document.getElementById('q');
      if (q) q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const v = q.value.trim().toLowerCase(); const l = v && AB.all().find(l => l.href && (l.name + ' ' + l.sec.name).toLowerCase().includes(v)); if (l) location.href = l.href; });
    }
    // 레슨·실험실 본문의 용어 풀이 (site/glossary.js)
    if ((ctx.page === 'lesson' || ctx.page === 'lab') && !document.getElementById('ab-gloss')) {
      const g = document.createElement('script'); g.id = 'ab-gloss'; g.src = 'glossary.js'; document.body.appendChild(g);
    }
    if (ctx.page === 'lesson' && ctx.id) examplesBox(ctx.id);
    // 레슨 끝 확인 퀴즈 (site/quiz-data.js)
    if (ctx.page === 'lesson' && ctx.id && !document.getElementById('ab-qz')) {
      const g = document.createElement('script'); g.id = 'ab-qz'; g.src = 'quiz-data.js';
      g.onload = () => quizButton(ctx.id); document.body.appendChild(g);
    }
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); const q = document.getElementById('q'); if (q) q.focus(); } });
  };

  /* 실행 가능한 예제 (저장소 examples/). 레슨 오른쪽 "따라 해 보기" 상자에 보여요 */
  const REPO = 'https://github.com/sungjuun/algo-bomyeon/blob/main/examples/';
  const EXAMPLES = {
    'variables-types': ['java/VariablesTypes.java'], 'control-flow': ['java/ControlFlow.java'],
    'functions-stack': ['java/FunctionsStack.java'], 'binary': ['java/Binary.java'], 'java-oop': ['java/JavaOop.java', 'spring-shop/src/main/java/shop/domain/Order.java'],
    'array-list': ['java/ArrayListDemo.java'], 'stack-queue': ['java/StackQueue.java'], 'hash-table': ['java/HashTable.java'],
    'tree-heap': ['java/TreeHeap.java'], 'big-o': ['java/BigO.java'], 'recursion': ['java/Recursion.java'],
    'sorting': ['java/Sorting.java'], 'binary-search': ['java/BinarySearch.java'],
    'two-pointer': ['java/TwoPointerPrefixSum.java'], 'prefix-sum': ['java/TwoPointerPrefixSum.java'],
    'bfs-dfs': ['java/Graphs.java'], 'dijkstra': ['java/Graphs.java'], 'union-find': ['java/Graphs.java'],
    'greedy': ['java/GreedyBacktracking.java'], 'backtracking': ['java/GreedyBacktracking.java'],
    'dp-basics': ['java/DynamicProgramming.java'], 'dp-apply': ['java/DynamicProgramming.java'], 'lru-cache': ['java/LruCache.java'],
    'process-thread': ['java/Concurrency.java'], 'sync': ['java/Concurrency.java'],
    'seonchaksun': ['java/Concurrency.java', 'sql/transactions.sql', 'spring-shop/src/main/java/shop/repository/ProductRepository.java', 'spring-shop/src/test/java/shop/ConcurrencyTest.java'],
    'sql-basics': ['sql/sql-basics.sql'], 'join-plan': ['sql/sql-basics.sql'], 'normalize': ['sql/01-schema.sql'],
    'index': ['sql/index.sql'], 'isolation': ['sql/transactions.sql'], 'atomic-mvcc': ['sql/transactions.sql'], 'dedupe': ['sql/transactions.sql'],
    // spring-shop: Spring Boot로 실행하는 쇼핑몰 예제 (examples/spring-shop)
    'java-exception': ['spring-shop/src/main/java/shop/service/BusinessException.java', 'spring-shop/src/main/java/shop/service/ErrorCode.java'],
    'spring-di': ['spring-shop/src/main/java/shop/service/OrderService.java', 'spring-shop/src/test/java/shop/OrderServiceTest.java'],
    'controller': ['spring-shop/src/main/java/shop/web/OrderController.java', 'spring-shop/src/main/java/shop/web/ProductController.java'],
    'rest-status': ['spring-shop/src/main/java/shop/web/ProductController.java', 'spring-shop/requests.http'],
    'validation': ['spring-shop/src/main/java/shop/web/Dtos.java'],
    'error-response': ['spring-shop/src/main/java/shop/web/GlobalExceptionHandler.java', 'spring-shop/src/main/java/shop/service/ErrorCode.java'],
    'jpa-basics': ['spring-shop/src/main/java/shop/domain/Order.java', 'spring-shop/src/main/java/shop/repository/OrderRepository.java'],
    'transactional': ['spring-shop/src/main/java/shop/service/OrderService.java', 'spring-shop/src/test/java/shop/ApiTest.java'],
    'n-plus-one': ['spring-shop/src/main/java/shop/repository/OrderRepository.java', 'spring-shop/src/test/java/shop/NPlusOneTest.java'],
    'locks': ['spring-shop/src/main/java/shop/repository/ProductRepository.java', 'spring-shop/src/test/java/shop/ConcurrencyTest.java'],
    'password-hash': ['spring-shop/src/main/java/shop/config/SecurityConfig.java'],
    'jwt': ['spring-shop/src/main/java/shop/security/TokenService.java', 'spring-shop/src/test/java/shop/TokenServiceTest.java'],
    'spring-security': ['spring-shop/src/main/java/shop/security/JwtFilter.java', 'spring-shop/src/main/java/shop/config/SecurityConfig.java'],
    'unit-test': ['spring-shop/src/test/java/shop/OrderTest.java', 'spring-shop/src/test/java/shop/OrderServiceTest.java', 'spring-shop/src/test/java/shop/TokenServiceTest.java'],
    'integration-test': ['spring-shop/src/test/java/shop/ApiTest.java'],
    'docker': ['spring-shop/Dockerfile'],
    'k8s-basics': ['spring-shop/src/main/resources/application.yml']
  };
  // 쇼핑몰 파일마다 "여기서 무엇을 보면 되는지" 한 줄
  const EX_DESC = {
    'Order.java': '상태를 바꾸는 규칙(pay, cancel)을 객체 안에', 'OrderService.java': '생성자 주입, @Transactional로 주문을 한 번에',
    'OrderServiceTest.java': '저장소를 Mock으로 바꿔 서비스 규칙만 확인', 'OrderController.java': '로그인한 사용자로 주문, 201 + Location',
    'ProductController.java': '목록·단건 조회와 관리자 등록', 'requests.http': '로그인부터 취소까지 직접 보내 볼 요청',
    'Dtos.java': '@NotEmpty, @Min, @Valid로 입력 검증', 'GlobalExceptionHandler.java': '예외를 {code, message, errors} 응답으로',
    'ErrorCode.java': '오류마다 상태 코드와 메시지', 'BusinessException.java': '업무 규칙 위반을 알리는 언체크 예외',
    'OrderRepository.java': 'fetch join으로 N+1 없애기', 'ApiTest.java': 'HTTP 요청부터 DB까지 통합 테스트',
    'NPlusOneTest.java': '쿼리 수를 세어 11번 → 1번 확인', 'ProductRepository.java': '조건부 UPDATE로 재고 줄이기',
    'ConcurrencyTest.java': '100명이 동시에 주문해도 10명만 성공', 'SecurityConfig.java': '필터 체인 규칙, BCrypt, 401·403 응답',
    'TokenService.java': 'HMAC 서명과 만료 검증', 'TokenServiceTest.java': '위조·만료 토큰은 거부',
    'JwtFilter.java': '요청마다 토큰을 검증해 SecurityContext에', 'OrderTest.java': '스프링 없이 도메인 규칙만 테스트',
    'Dockerfile': '빌드 단계와 실행 단계 나누기', 'application.yml': '헬스 체크(probes)와 설정 값'
  };
  function examplesBox(id) {
    const ex = EXAMPLES[id], learn = document.querySelector('.panel.learn');
    if (!ex || !learn || document.getElementById('ab-ex')) return;
    const box = document.createElement('div'); box.className = 'panel ab-ex'; box.id = 'ab-ex';
    const name = f => f.split('/').pop();
    const card = f => { const d = EX_DESC[name(f)];
      return `<a class="ab-exf" href="${REPO}${f}" target="_blank" rel="noopener"><span><code>${name(f)}</code>${d ? `<small>${d}</small>` : ''}</span><i aria-hidden="true">↗</i></a>`; };
    const group = (title, tag, desc, files, foot) => files.length ?
      `<section class="ab-exg"><h4>${title}${tag ? `<em>${tag}</em>` : ''}</h4><p>${desc}</p>${files.map(card).join('')}${foot}</section>` : '';
    const java = ex.filter(f => f.startsWith('java/')), sql = ex.filter(f => f.startsWith('sql/')),
      spring = ex.filter(f => f.startsWith('spring-shop/'));
    box.innerHTML = `<h3>따라 해 보기</h3>` +
      group('바로 실행', 'Java 17+', '파일 하나를 그대로 실행해요. 결과가 맞으면 마지막 줄에 "통과"가 나와요.', java,
        java.length ? `<code class="ab-cmd">java -Dfile.encoding=UTF-8 ${name(java[0])}</code>` : '') +
      group('MySQL에서 실행', 'Docker', '예제 DB를 띄우고 SQL을 한 줄씩 실행해 봐요. 기대 결과가 주석에 있어요.', sql,
        `<a class="ab-more" href="${REPO}README.md" target="_blank" rel="noopener">실행 방법 보기 ↗</a>`) +
      group('Spring Boot 쇼핑몰에서 보기', 'spring-shop', '이 레슨의 내용이 실제 프로젝트에서 쓰인 곳이에요.', spring,
        `<code class="ab-cmd">./gradlew test</code><a class="ab-more" href="${REPO}spring-shop/README.md" target="_blank" rel="noopener">프로젝트 안내 보기 ↗</a>`);
    learn.after(box);
  }

  /* 확인 퀴즈: 마지막 단계에서 버튼 → 대화 상자. 데이터 QZ[id] = [[질문, [보기...], 정답 idx, 풀이], ...] */
  function quizButton(id) {
    const qs = window.QZ && window.QZ[id], nav = document.querySelector('.step .nav');
    if (!qs || !qs.length || !nav || document.getElementById('ab-quiz')) return;
    const b = document.createElement('button'); b.id = 'ab-quiz'; b.className = 'ab-quiz'; b.type = 'button';
    b.hidden = !ctx.last;
    const label = () => { const sc = AB.quizScore(id); b.innerHTML = `<small>${sc == null ? '이해했는지' : '퀴즈 ' + sc + '/' + qs.length}</small>${sc == null ? '퀴즈 ' + qs.length + '문제' : '다시 풀기'}`; };
    label(); b.onclick = () => openQuiz(id, qs, label);
    const nx = document.getElementById('ab-next'); nav.insertBefore(b, nx || null);
  }
  function openQuiz(id, raw, done) {
    // 보기 순서를 열 때마다 섞어요 (정답 위치가 한쪽에 몰리지 않게)
    const qs = raw.map(q => { const o = q[1].map((t, j) => [t, j]); for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return [q[0], o.map(x => x[0]), o.findIndex(x => x[1] === q[2]), q[3]]; });
    let dl = document.getElementById('ab-qdlg');
    if (!dl) { dl = document.createElement('dialog'); dl.id = 'ab-qdlg'; dl.className = 'ab-qdlg'; document.body.appendChild(dl); }
    const l = AB.find(id);
    dl.innerHTML = `<form method="dialog" class="ab-qh"><b>확인 퀴즈 · ${l ? l.name : ''}</b><button aria-label="닫기">✕</button></form>` +
      qs.map((q, i) => `<fieldset class="ab-q" data-i="${i}"><legend><em>Q${i + 1}</em>${q[0]}</legend>` +
        q[1].map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"><span>${o}</span></label>`).join('') +
        `<p class="ab-qx" hidden></p></fieldset>`).join('') +
      `<div class="ab-qf"><span id="ab-qs">${qs.length}문제 중 0문제 풀었어요</span><button type="button" id="ab-qr">다시 풀기</button></div>`;
    const answered = {};
    const upd = () => {
      const n = Object.keys(answered).length, ok = Object.values(answered).filter(Boolean).length;
      dl.querySelector('#ab-qs').textContent = n < qs.length ? `${qs.length}문제 중 ${n}문제 풀었어요` : `${qs.length}문제 중 ${ok}문제 맞혔어요${ok === qs.length ? ' · 잘했어요!' : ' · 틀린 문제는 풀이를 읽고 해당 단계를 다시 보세요'}`;
      if (n === qs.length) { const all = get(QUIZ, {}) || {}; all[id] = Math.max(ok, all[id] || 0); set(QUIZ, all); done(); }
    };
    dl.querySelectorAll('.ab-q').forEach(fs => fs.addEventListener('change', e => {
      const i = +fs.dataset.i, q = qs[i], v = +e.target.value; if (i in answered) return;
      answered[i] = v === q[2];
      fs.querySelectorAll('input').forEach(x => { x.disabled = true; const lb = x.parentElement; if (+x.value === q[2]) lb.classList.add('ok'); else if (x.checked) lb.classList.add('no'); });
      const x = fs.querySelector('.ab-qx'); x.hidden = false; x.innerHTML = `<b>${answered[i] ? '정답' : '오답'}</b> ${q[3]}`;
      upd();
    }));
    dl.querySelector('#ab-qr').onclick = () => openQuiz(id, raw, done);
    if (!dl.open) dl.showModal();
  }

  const css = `
.ab-ex{padding:16px 18px;flex:none}.ab-ex h3{font-size:14px;margin:0 0 10px}
.ab-exg{padding-top:12px;margin-top:12px;border-top:1px solid var(--line)}.ab-exg:first-of-type{border-top:0;padding-top:2px;margin-top:4px}
.ab-exg h4{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:13.5px;font-weight:700}
.ab-exg h4 em{font:600 10.5px "JetBrains Mono",monospace;font-style:normal;color:var(--mute);background:var(--l);border-radius:999px;padding:1px 8px}
.ab-exg p{margin:0 0 10px;font-size:12.5px;line-height:1.6;color:var(--mute)}
.ab-exf{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;padding:8px 11px;border:1.5px solid var(--line);border-radius:6px;text-decoration:none;color:var(--ink);background:var(--card)}
.ab-exf:hover{border-color:var(--acc)}.ab-exf span{display:flex;flex-direction:column;gap:2px;min-width:0}
.ab-exf code{font:600 12.5px "JetBrains Mono",monospace}.ab-exf small{font-size:12px;line-height:1.45;color:var(--mute)}.ab-exf i{font-style:normal;color:var(--acc)}
.ab-cmd{display:block;margin:8px 0 0;padding:7px 10px;border-radius:6px;background:var(--l);font:500 11.5px/1.5 "JetBrains Mono",monospace;color:var(--ink);overflow-wrap:anywhere}
.ab-more{display:inline-block;margin-top:8px;font-size:12.5px;font-weight:600;color:var(--acc);text-decoration:none}.ab-more:hover{text-decoration:underline}
.nav .ab-quiz{flex:none;display:flex;flex-direction:column;justify-content:center;min-height:48px;padding:6px 14px;border-radius:6px;border:1.5px solid var(--acc);background:var(--card);color:var(--ink);font-weight:600;font-size:14px;line-height:1.35;text-align:left;cursor:pointer}
.nav .ab-quiz[hidden]{display:none}.nav .ab-quiz small{font-size:11px;font-weight:500;color:var(--mute)}.nav .ab-quiz:hover{background:var(--l)}
.ab-qdlg{width:min(640px,92vw);max-height:86vh;padding:0;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.25)}
.ab-qdlg::backdrop{background:rgba(20,30,28,.45)}
.ab-qh{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;margin:0;padding:14px 18px;background:var(--card);border-bottom:1px solid var(--line);font-size:15px}
.ab-qh button{width:34px;height:34px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);cursor:pointer}
.ab-q{margin:0;padding:16px 18px 6px;border:0;border-bottom:1px solid var(--line)}
.ab-q legend{float:left;width:100%;padding:0;margin-bottom:10px;font-weight:700;font-size:15px;line-height:1.55}.ab-q legend em{font-style:normal;font:700 12px "JetBrains Mono",monospace;color:var(--acc);margin-right:8px}
.ab-q code{font:600 13px "JetBrains Mono",monospace;background:var(--l);padding:1px 5px;border-radius:4px}
.ab-q label{clear:both;display:flex;gap:10px;align-items:flex-start;margin-bottom:8px;padding:9px 12px;border:1.5px solid var(--line);border-radius:6px;font-size:14px;line-height:1.5;cursor:pointer}
.ab-q label:hover{border-color:var(--acc)}.ab-q input{margin-top:4px;accent-color:var(--acc)}
.ab-q label.ok{border-color:#3f9a6a;background:rgba(63,154,106,.1)}.ab-q label.no{border-color:#c4615a;background:rgba(196,97,90,.1)}
.ab-qx{margin:4px 0 10px;padding:10px 12px;border-radius:6px;background:var(--l);font-size:13.5px;line-height:1.6}.ab-qx b{margin-right:6px}
.ab-qf{position:sticky;bottom:0;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 18px;background:var(--card);font-size:13.5px;color:var(--mute)}
.ab-qf button{min-height:38px;padding:0 14px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font-weight:600;cursor:pointer}
.ab-hdr{position:sticky;top:0;z-index:5;display:grid;grid-template-columns:272px 1fr auto;align-items:center;gap:16px;height:60px;padding:0 20px;background:var(--card);border-bottom:1px solid var(--line)}
.ab-logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:19px;letter-spacing:-.02em;text-decoration:none;color:var(--ink)}
.ab-logo b{color:var(--acc);font-weight:800}
.ab-tabs{justify-self:center;display:flex;gap:6px}
.ab-tabs a,.ab-tabs span{display:flex;align-items:center;gap:7px;height:40px;padding:0 16px;border-radius:6px;font-size:14px;text-decoration:none;color:var(--mute);white-space:nowrap}
.ab-tabs a:not(.on):hover{background:var(--l);color:var(--ink)}
.ab-tabs a.on{background:var(--l);color:var(--ink);font-weight:700;box-shadow:inset 0 -2px 0 var(--acc)}
.ab-tabs span{opacity:.65;cursor:default}
.ab-tools{display:flex;gap:10px;align-items:center}
.ab-search{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);width:270px;color:var(--mute)}
.ab-search input{border:0;background:none;outline:none;flex:1;font:inherit;font-size:14px;color:var(--ink)}
.ab-search kbd{flex:none;font-size:11px;border:1px solid var(--line);border-radius:4px;padding:0 5px;font-family:inherit}
.ab-ib{width:40px;height:40px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);display:grid;place-items:center;cursor:pointer;color:var(--ink)}
.ab-layout{display:grid;grid-template-columns:272px minmax(0,1fr);min-height:calc(100vh - 60px)}
.ab-side{position:sticky;top:60px;height:calc(100vh - 60px);display:flex;flex-direction:column;border-right:1px solid var(--line);background:var(--card)}
.ab-st{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 10px;font-weight:800;font-size:16px}
.ab-st span{display:flex;align-items:center;gap:10px}.ab-st small{font-size:12px;color:var(--mute);font-weight:500}
.ab-tree{flex:1;overflow-y:auto;padding:0 10px 14px}
.ab-path{display:flex;align-items:center;gap:8px;margin:0 10px 8px;padding:8px 10px;border:1.5px solid var(--line);border-radius:6px;font-size:13px;text-decoration:none;color:var(--ink);background:var(--bg)}
.ab-path:hover{border-color:var(--acc)}.ab-path i{flex:none;width:9px;height:9px;border-radius:2px;background:var(--acc)}.ab-path span{flex:1}.ab-path em{font-style:normal;font:600 11px "JetBrains Mono",monospace;color:var(--mute)}
.nav .ab-next{flex:1;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:48px;padding:6px 14px;border-radius:6px;background:var(--acc);color:var(--accI);font-weight:600;font-size:14px;text-decoration:none;line-height:1.35}
.nav .ab-next[hidden]{display:none}.nav .ab-next small{display:block;font-size:11px;font-weight:500;opacity:.85}.nav .ab-next:hover{filter:brightness(1.05)}
.ab-course{display:flex;align-items:baseline;gap:7px;margin:14px 8px 4px;font-size:12.5px;font-weight:800;color:var(--ink)}.ab-course:first-child{margin-top:2px}
.ab-course small{font:600 11px "JetBrains Mono",monospace;color:var(--mute)}
.ab-sec summary{list-style:none;display:flex;align-items:center;gap:8px;padding:8px 8px;border-radius:6px;cursor:pointer;font-weight:700;font-size:14px;min-height:40px}
.ab-sec summary::-webkit-details-marker{display:none}
.ab-sec summary:hover{background:var(--l)}
.ab-sec summary span{flex:1}.ab-sec summary small{font:500 12px "JetBrains Mono",monospace;color:var(--mute)}
.ab-chev{color:var(--mute);transition:transform .15s;flex:none}.ab-sec[open] .ab-chev{transform:rotate(90deg)}
.ab-sec ul{list-style:none;margin:2px 0 8px 22px;padding:0 0 0 6px;border-left:1px solid var(--line)}
.ab-sec li>a,.ab-sec li>span{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:5px;font-size:14px;line-height:1.4;color:var(--ink);text-decoration:none;min-height:34px}
.ab-sec li>a:hover{background:var(--l)}
.ab-sec li>a.cur{background:var(--l);font-weight:700;box-shadow:inset 3px 0 0 var(--acc)}
.ab-sec li>a svg{color:var(--acc);flex:none}.ab-sec li>span.soon{color:var(--mute);opacity:.75}.ab-sec li>span svg{flex:none}
.ab-sec li span{flex:1}.ab-sec em{font-style:normal;font-size:11px;font-weight:600;color:var(--mute);white-space:nowrap}.ab-sec a.done em{color:var(--acc)}
.ab-none{color:var(--mute);font-size:14px;padding:12px 8px}
.ab-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0;padding:16px 18px 18px;line-height:1.4;border-top:1px solid var(--line);font-size:12px;color:var(--mute)}.ab-foot a{color:var(--mute);white-space:nowrap}.ab-foot a:hover{color:var(--ink)}

.ab-body{min-width:0}
@media(max-width:1100px){.ab-hdr{grid-template-columns:auto 1fr auto}.ab-tabs span{display:none}}
@media(max-width:900px){.ab-layout{grid-template-columns:minmax(0,1fr)}.ab-side{display:none}.ab-search{display:none}}
@media(max-width:700px){.ab-hdr{grid-template-columns:1fr auto;height:auto;gap:4px 10px;padding:8px 12px 6px}.ab-tabs{grid-column:1/-1;grid-row:2;justify-self:stretch;gap:2px;overflow-x:auto;scrollbar-width:none}.ab-tabs a{flex:1;justify-content:center;gap:5px;height:36px;padding:0 8px;font-size:13px}.ab-ib{width:36px;height:36px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.AB = AB;
})();
