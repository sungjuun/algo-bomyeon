/* 알고 보면 · 용어 풀이
   레슨·실험실 본문에 나오는 용어에 점선 밑줄을 긋고, 마우스를 올리거나 누르면 한 줄 설명을 보여 줘요.
   형식: [용어, 설명, 관련 레슨 id 또는 null, 표시하지 않을 레슨 id 목록(선택)]
   - 한 단계 안에서는 용어마다 처음 한 번만 표시해요. 긴 용어가 먼저 맞춰져요(예: "메시지 큐"가 "큐"보다 먼저).
   - 관련 레슨이 지금 보는 레슨이면 표시하지 않아요(그 레슨이 바로 그 설명이니까요).
   - 영어 용어는 앞뒤가 영문자가 아닐 때만 맞춰요(예: "API"는 "APIs" 안에서 맞추지 않음). */
window.GLOSS = [
  // 컴퓨터 구조
  ['CPU', '프로그램의 명령어를 하나씩 가져와 계산하고 실행하는 컴퓨터의 두뇌예요.', 'cpu-memory'],
  ['RAM', '실행 중인 프로그램과 데이터를 올려 두는 빠른 작업 공간이에요. 전원이 꺼지면 내용이 사라져요.', 'cpu-memory'],
  ['SSD', '전원이 꺼져도 데이터가 남는 저장장치예요. RAM보다 훨씬 느리지만 크고 싸요.', 'cpu-memory'],
  ['기계어', 'CPU가 직접 알아듣는 0과 1로 된 명령어예요. CPU 종류마다 달라요.', 'cpu-memory'],
  ['컴파일', '사람이 쓴 코드를 컴퓨터가 실행할 수 있는 형태로 바꾸는 일이에요.', 'cpu-memory'],
  ['바이트코드', '자바 컴파일러가 만드는 중간 형태의 코드예요. JVM이 이걸 읽어 실행해요.', 'cpu-memory'],
  ['JVM', '자바 바이트코드를 실행해 주는 가상 머신이에요. 덕분에 같은 코드가 여러 운영체제에서 돌아요.', 'cpu-memory'],
  ['코어', 'CPU 안에서 독립적으로 명령어를 실행하는 단위예요. 8코어면 동시에 8가지 일을 할 수 있어요.', 'cpu-memory'],
  ['클럭', 'CPU가 일하는 박자예요. 3GHz는 1초에 30억 번 박자를 맞춘다는 뜻이에요.', 'cpu-memory'],
  ['비트', '0 또는 1 하나를 담는 가장 작은 데이터 단위예요.', 'binary', ['bfs-dfs']],
  ['바이트', '비트 8개를 묶은 단위예요. 256가지 값을 표현할 수 있어요.', 'binary', ['cpu-memory']],
  ['2진수', '0과 1 두 숫자만으로 수를 나타내는 방법이에요. 13은 1101이에요.', 'binary'],
  ['16진수', '0~9와 A~F로 수를 나타내는 방법이에요. 2진수 4자리를 한 글자로 줄여 써요(1101 → D).', 'binary'],
  ['오버플로', '정해진 크기에 담을 수 있는 범위를 넘어서 값이 엉뚱하게 바뀌는 현상이에요.', 'binary'],
  ['부동소수점', '실수를 2진수로 근사해서 저장하는 방식이에요. 0.1처럼 정확히 담지 못하는 수가 있어요.', 'binary'],
  ['UTF-8', '문자를 바이트로 바꾸는 가장 흔한 규칙이에요. 영어는 1바이트, 한글은 3바이트를 써요.', 'binary'],
  ['레지스터', 'CPU 안에 있는 가장 빠르고 가장 작은 저장 공간이에요.', 'memory-hierarchy'],
  ['캐시 라인', 'CPU가 메모리에서 데이터를 가져올 때 한 번에 가져오는 묶음이에요. 보통 64바이트예요.', 'memory-hierarchy'],
  ['지역성', '방금 쓴 데이터나 그 옆 데이터를 곧 다시 쓰는 경향이에요. 캐시가 효과를 내는 이유예요.', 'memory-hierarchy'],

  // 네트워크
  ['HTTPS', 'HTTP에 TLS 암호화를 더한 것이에요. 주고받는 내용을 다른 사람이 엿보거나 바꾸지 못해요.', 'https-tls'],
  ['HTTP', '브라우저와 서버가 요청과 응답을 주고받는 약속(프로토콜)이에요.', 'http-flow'],
  ['TCP', '데이터가 빠짐없이 순서대로 도착하도록 보장하는 연결 방식이에요.', 'tcp-udp'],
  ['UDP', '연결 과정 없이 바로 보내는 방식이에요. 빠르지만 일부가 빠질 수 있어요.', 'tcp-udp'],
  ['DNS', '도메인 이름(example.com)을 IP 주소로 바꿔 주는 인터넷의 전화번호부예요.', 'dns'],
  ['IP 주소', '인터넷에서 컴퓨터를 찾아가는 주소예요. 예: 203.0.113.10', 'dns'],
  ['TLS', '통신을 암호화하고, 접속한 서버가 진짜인지 인증서로 확인하는 보안 계층이에요.', 'https-tls'],
  ['인증서', '"이 서버가 정말 이 도메인의 주인"임을 믿을 만한 기관이 보증해 주는 전자 문서예요.', 'https-tls'],
  ['핸드셰이크', '본격적으로 데이터를 주고받기 전에 서로 준비됐는지 확인하는 인사 과정이에요.', 'tcp-udp'],
  ['패킷', '네트워크로 보내기 위해 데이터를 잘게 나눈 조각이에요.', 'tcp-udp'],
  ['로드 밸런서', '들어오는 요청을 여러 서버에 나눠 주는 장치나 프로그램이에요.', 'scale-out'],

  // 운영체제
  ['프로세스', '실행 중인 프로그램이에요. 운영체제에게 자기만의 메모리 공간을 받아요.', 'process-thread'],
  ['스레드 풀', '스레드를 미리 만들어 두고 일이 생기면 빌려 쓰고 돌려받는 방식이에요.', 'process-thread'],
  ['스레드', '한 프로세스 안에서 동시에 돌아가는 실행 흐름이에요. 같은 메모리를 함께 써요.', 'process-thread'],
  ['컨텍스트 스위칭', 'CPU가 하던 일을 잠시 저장하고 다른 스레드나 프로세스로 바꿔 실행하는 일이에요.', 'scheduling'],
  ['경쟁 상태', '여러 스레드가 같은 데이터를 동시에 바꿔서 결과가 실행 순서에 따라 달라지는 문제예요.', 'sync'],
  ['임계 구역', '한 번에 하나의 스레드만 들어가야 안전한 코드 영역이에요.', 'sync'],
  ['뮤텍스', '한 번에 하나만 들어갈 수 있게 잠그는 자물쇠예요.', 'sync'],
  ['세마포어', '동시에 들어갈 수 있는 수를 N개로 제한하는 허가증 묶음이에요.', 'sync'],
  ['데드락', '서로 상대가 가진 자원을 기다리느라 둘 다 영원히 멈춘 상태예요.', 'sync'],
  ['가상 메모리', '프로세스마다 자기만의 큰 메모리가 있는 것처럼 보여 주는 운영체제의 기법이에요.', 'memory'],
  ['GC', '가비지 컬렉션. 더 이상 쓰지 않는 객체의 메모리를 자동으로 치워 주는 기능이에요.', 'jvm-gc'],
  ['StackOverflowError', '메서드 호출이 너무 깊게 쌓여 스택 메모리가 넘쳤을 때 나는 자바 오류예요.', 'recursion'],

  // 데이터베이스
  ['인덱스', 'DB에서 원하는 행을 처음부터 다 훑지 않고 빠르게 찾도록 정렬해 둔 목록이에요.', 'index', ['array-list', 'binary-search', 'two-pointer', 'prefix-sum', 'sorting', 'dp-basics', 'dp-apply']],
  ['트랜잭션', '여러 작업을 "모두 성공하거나 모두 취소"되는 하나의 묶음으로 처리하는 단위예요.', 'isolation'],
  ['격리 수준', '동시에 실행되는 트랜잭션끼리 서로의 변경을 얼마나 볼 수 있는지 정한 단계예요.', 'isolation'],
  ['커밋', '트랜잭션의 변경을 확정해서 DB에 영구히 반영하는 일이에요.', 'isolation', ['cicd', 'zero-downtime', 'docker', 'git-basics', 'terminal', 'integration-test', 'binary-search']],
  ['정규화', '같은 정보가 여러 곳에 중복되지 않도록 테이블을 나누는 설계 방법이에요.', 'normalize'],
  ['외래 키', '다른 테이블의 행을 가리키는 열이에요. 없는 대상을 가리키지 못하게 DB가 막아 줘요.', 'normalize'],
  ['실행 계획', 'DB가 쿼리를 어떤 순서와 방법(인덱스 사용 여부 등)으로 실행할지 세운 계획이에요.', 'join-plan'],
  ['풀 스캔', '인덱스를 쓰지 못하고 테이블의 모든 행을 처음부터 끝까지 읽는 것이에요.', 'index'],
  ['MVCC', '데이터를 바꿀 때 옛 버전을 남겨 두어, 읽는 쪽은 기다리지 않고 일관된 스냅샷을 보게 하는 방식이에요.', 'atomic-mvcc'],
  ['커넥션 풀', 'DB 연결을 미리 여러 개 만들어 두고 빌려 쓰고 돌려주는 방식이에요.', 'conn-pool'],
  ['N+1', '목록을 1번 조회한 뒤 항목마다 쿼리를 1번씩 더 날려 쿼리가 N+1번 나가는 문제예요.', 'n-plus-one'],
  ['JPA', '자바 객체와 DB 테이블을 연결해 주는 표준 기술이에요. SQL을 직접 쓰지 않아도 저장·조회할 수 있어요.', 'jpa-basics'],
  ['낙관적 락', '충돌이 드물다고 보고 잠그지 않은 채 진행하다가, 저장할 때 버전으로 충돌을 확인하는 방식이에요.', 'locks'],
  ['비관적 락', '충돌이 날 거라고 보고 먼저 행을 잠근 뒤 작업하는 방식이에요.', 'locks'],
  ['복제본', '주 DB의 변경을 따라 하는 사본 DB예요. 주로 읽기 요청을 나눠 받아요.', 'replication'],
  ['샤딩', '데이터를 기준(예: 회원 id)에 따라 나눠 여러 DB에 담는 방법이에요.', 'replication'],
  ['Lost Update', '두 요청이 같은 값을 읽고 각자 저장해서 한쪽의 변경이 사라지는 문제예요.', 'seonchaksun'],

  // 웹과 보안
  ['REST', '자원을 URL로 나타내고 GET·POST 같은 HTTP 메서드로 다루는 API 설계 방식이에요.', 'rest-status'],
  ['상태 코드', '요청 결과를 알려 주는 세 자리 숫자예요. 2xx 성공, 4xx 요청 문제, 5xx 서버 문제.', 'rest-status'],
  ['멱등', '같은 요청을 여러 번 보내도 서버의 결과 상태가 한 번 보낸 것과 같은 성질이에요.', 'rest-status'],
  ['JSON', '{"name": "성준"}처럼 키와 값으로 데이터를 표현하는 글자 형식이에요. API에서 가장 많이 써요.', 'controller'],
  ['DTO', '계층이나 서버 사이에 데이터를 실어 나르기 위한 단순한 객체예요.', 'validation'],
  ['쿠키', '서버가 브라우저에 맡겨 두는 작은 데이터예요. 브라우저는 요청마다 자동으로 다시 보내요.', 'session-cookie'],
  ['세션', '서버가 로그인한 사용자의 상태를 기억해 두는 저장 공간이에요.', 'session-cookie', ['https-tls', 'conn-pool', 'websocket']],
  ['JWT', '사용자 정보와 서명을 담은 토큰이에요. 서버는 저장해 두지 않고 서명을 검증해서 믿어요.', 'jwt'],
  ['OAuth', '비밀번호를 넘겨주지 않고, 다른 서비스(카카오, 구글)에서 로그인 확인이나 정보를 쓸 권한을 위임받는 방식이에요.', 'oauth'],
  ['CORS', '다른 출처(프로토콜·도메인·포트 중 하나라도 다른 곳)의 API를 브라우저에서 불러도 되는지 서버가 허락해 주는 규칙이에요.', 'cors'],
  ['XSS', '공격자가 넣은 스크립트가 다른 사용자의 브라우저에서 실행되는 공격이에요.', 'xss-csrf'],
  ['CSRF', '사용자가 로그인한 상태를 이용해, 다른 사이트가 몰래 요청을 보내게 하는 공격이에요.', 'xss-csrf'],
  ['SQL 인젝션', '입력값이 SQL 문법으로 해석되어 쿼리가 조작되는 공격이에요.', 'sql-injection'],
  ['솔트', '비밀번호마다 다른 무작위 값을 섞어 같은 비밀번호도 다른 해시가 되게 하는 값이에요.', 'password-hash'],
  ['bcrypt', '비밀번호 저장용으로 일부러 느리게 만든 해시 함수예요.', 'password-hash'],

  // 성능과 운영
  ['Redis', '데이터를 메모리에 두는 아주 빠른 저장소예요. 캐시, 세션, 카운터로 많이 써요.', 'redis'],
  ['캐시', '자주 쓰는 결과를 빠른 곳에 잠시 저장해 두고 다시 쓰는 것이에요.', 'cache-aside'],
  ['TTL', '데이터를 보관하는 유효 시간이에요. 시간이 지나면 저절로 지워지거나 다시 받아와요.', 'cache-aside', ['ip-nat']],
  ['처리량', '일정 시간 동안 처리한 요청 수예요. 보통 초당 요청 수(RPS·TPS)로 나타내요.', 'k6'],
  ['p99', '요청 100개를 빠른 순으로 세웠을 때 99번째의 응답 시간이에요. 느린 1%를 볼 때 써요.', 'k6'],
  ['부하 테스트', '실제처럼 많은 요청을 보내서 서버가 얼마나 버티는지 측정하는 테스트예요.', 'k6'],
  ['Docker', '프로그램과 실행 환경을 이미지로 묶어 어디서나 똑같이 실행하게 해 주는 도구예요.', 'docker'],
  ['컨테이너', '이미지로 실행된, 다른 프로그램과 격리된 프로세스예요.', 'docker', ['spring-di', 'filter-interceptor']],
  ['CI/CD', '코드를 올릴 때마다 빌드·테스트(CI)와 배포(CD)를 자동으로 하는 방식이에요.', 'cicd'],
  ['무중단 배포', '사용자가 끊김을 느끼지 않게 새 버전으로 바꾸는 배포 방식이에요.', 'zero-downtime'],
  ['헬스 체크', '서버가 요청을 받을 준비가 됐는지 주기적으로 확인하는 일이에요.', 'zero-downtime'],

  // 시스템 설계
  ['수평 확장', '더 큰 서버로 바꾸는 대신 같은 서버를 여러 대로 늘리는 방법이에요.', 'scale-out'],
  ['무상태', '서버가 요청 사이에 아무것도 기억하지 않는 성질이에요. 그래서 어느 서버가 받아도 같아요.', 'scale-out'],
  ['메시지 큐', '보낼 일을 메시지로 쌓아 두면 다른 쪽에서 꺼내 처리하는 중간 저장소예요. Kafka, RabbitMQ.', 'mq'],
  ['비동기', '결과를 기다리지 않고 다음 일을 먼저 하는 방식이에요. 결과는 나중에 따로 처리해요.', 'mq'],
  ['DLQ', '계속 처리에 실패한 메시지를 따로 모아 두는 큐예요.', 'mq'],
  ['서킷 브레이커', '외부 호출이 계속 실패하면 잠시 호출을 끊고 바로 실패를 돌려주는 장치예요.', 'resilience'],
  ['타임아웃', '응답을 기다리는 최대 시간이에요. 넘으면 포기하고 실패로 처리해요.', 'resilience'],

  // 자료구조와 알고리즘
  ['시간 복잡도', '입력이 커질 때 연산 횟수가 얼마나 늘어나는지를 나타낸 것이에요. 보통 Big-O로 써요.', 'big-o'],
  ['Big-O', '입력 n이 커질 때 일이 늘어나는 모양을 O(n), O(n²)처럼 나타내는 표기예요.', 'big-o'],
  ['해시 테이블', '키를 해시 함수로 칸 번호로 바꿔 값을 평균 O(1)에 찾는 자료구조예요. 자바의 HashMap.', 'hash-table'],
  ['해시 함수', '입력을 정해진 크기의 숫자(해시값)로 바꾸는 함수예요. 같은 입력은 늘 같은 값이 나와요.', 'hash-table'],
  ['우선순위 큐', '넣은 순서와 상관없이 우선순위가 가장 높은(작은) 것부터 꺼내는 자료구조예요.', 'tree-heap'],
  ['이분 탐색', '정렬된 데이터에서 가운데와 비교해 절반씩 버리며 찾는 방법이에요. O(log n).', 'binary-search'],
  ['재귀', '함수가 자기 자신을 다시 부르는 것이에요. 기저 조건에서 멈춰야 해요.', 'recursion'],
  ['BFS', '너비 우선 탐색. 시작점에서 가까운 것부터 차례로 넓게 탐색해요.', 'bfs-dfs'],
  ['DFS', '깊이 우선 탐색. 한 길로 끝까지 들어갔다가 되돌아오며 탐색해요.', 'bfs-dfs'],
  ['동적 계획법', '작은 문제의 답을 저장해 두고 재사용하며 큰 문제를 푸는 방법이에요.', 'dp-basics'],
  ['메모이제이션', '한 번 계산한 결과를 저장해 두었다가 같은 입력이 오면 꺼내 쓰는 기법이에요.', 'dp-basics'],
  ['점화식', '큰 문제의 답을 더 작은 문제의 답으로 표현한 식이에요. 예: f(n) = f(n-1) + f(n-2)', 'dp-basics'],
  ['그리디', '매 순간 지금 가장 좋아 보이는 선택을 하는 방법이에요. 늘 정답은 아니에요.', 'greedy'],
  ['백트래킹', '선택을 하나씩 해 보다가 답이 될 수 없으면 되돌아가 다른 선택을 하는 탐색 방법이에요.', 'backtracking'],
  // 처음 시작 · Java와 Spring · 테스트 · 클라우드 · 장애 대응
  ['컴파일러', '소스 코드 전체를 실행 전에 기계가 실행할 수 있는 형태로 번역해 두는 프로그램이에요.', 'what-is-program', ['cpu-memory']],
  ['인터프리터', '소스 코드를 미리 다 번역하지 않고 실행하면서 처리하는 프로그램이에요. Python이 대표적이고, 요즘 JavaScript 엔진은 자주 쓰는 부분을 실행 중에 컴파일(JIT)하기도 해요.', 'what-is-program'],
  ['API', '프로그램끼리 요청과 응답을 주고받기로 정한 약속이에요. 어느 주소로 무엇을 보내면 무엇이 오는지 정해요.', 'client-server'],
  ['클라이언트', '서버에 요청을 보내고 응답을 받는 쪽이에요. 브라우저와 모바일 앱이 대표적이고, 서버가 다른 서버를 부를 때는 부르는 쪽 서버가 클라이언트예요.', 'client-server'],
  ['호출 스택', '실행 중인 함수들이 차례로 쌓이는 메모리 영역이에요. 나중에 부른 함수가 먼저 끝나요.', 'functions-stack'],
  ['스택 트레이스', '오류가 난 순간의 호출 스택 목록이에요. 맨 윗줄이 오류가 난 위치예요.', 'functions-stack'],
  ['Git', '파일의 변경 기록을 남기고 여러 사람의 작업을 합쳐 주는 버전 관리 도구예요.', 'git-basics'],
  ['Pull Request', '내 브랜치를 합치기 전에 리뷰와 자동 검사를 받으려고 여는 요청이에요. 줄여서 PR.', 'git-basics'],
  ['캡슐화', '객체의 상태를 숨기고 정해진 메서드로만 바꾸게 해서 규칙을 한곳에서 지키는 방식이에요.', 'java-oop'],
  ['다형성', '같은 메서드 호출이 실제 객체에 따라 다르게 동작하는 성질이에요.', 'java-oop'],
  ['인터페이스', '구현 없이 "무엇을 할 수 있는지"만 정한 약속이에요. 여러 클래스가 각자 방식으로 구현해요.', 'java-oop'],
  ['IoC', '제어의 역전. 객체를 만들고 연결하는 일을 개발자 대신 프레임워크(스프링 컨테이너)가 맡는 것이에요.', 'spring-di'],
  ['의존성 주입', '필요한 객체를 직접 만들지 않고 생성자 등으로 밖에서 넣어 받는 방식이에요. DI라고도 해요.', 'spring-di'],
  ['프록시', '진짜 대상 대신 호출이나 요청을 받아 앞뒤로 일을 더 하고 진짜 대상에 넘겨 주는 대리인이에요. 코드에서는 대리 객체(스프링 AOP, JPA 지연 로딩), 네트워크에서는 대리 서버(리버스 프록시)예요.', 'transactional'],
  ['인터셉터', '스프링에서 컨트롤러가 불리기 전후에 공통 작업을 끼워 넣는 장치예요.', 'filter-interceptor'],
  ['AOP', '로그·트랜잭션처럼 여러 곳에 필요한 기능을 메서드 앞뒤에 따로 붙이는 방식이에요.', 'filter-interceptor'],
  ['영속성 컨텍스트', 'JPA가 트랜잭션 동안 엔티티를 기억해 두는 공간이에요. 1차 캐시, 변경 감지, 쓰기 지연을 해요.', 'jpa-basics'],
  ['변경 감지', 'JPA가 엔티티의 처음 값과 지금 값을 비교해서 바뀐 것만 UPDATE를 만들어 주는 기능이에요.', 'jpa-basics'],
  ['지연 로딩', '연관된 객체를 처음엔 가져오지 않고, 실제로 쓰는 순간 조회하는 방식이에요.', 'jpa-basics'],
  ['Mock', '테스트에서 진짜 객체 대신 쓰는, 정해 둔 대로 대답하는 가짜 객체예요.', 'unit-test'],
  ['단위 테스트', '클래스나 메서드 하나를 떼어 내 빠르게 검사하는 테스트예요.', 'unit-test'],
  ['통합 테스트', '여러 부품(스프링, DB 등)을 실제로 조립해서 함께 동작하는지 검사하는 테스트예요.', 'integration-test'],
  ['가용 영역', '한 클라우드 리전 안에서 서로 떨어져 있는 데이터 센터 묶음이에요. 서버를 나눠 두면 한 곳 장애를 버텨요.', 'cloud-basics'],
  ['보안 그룹', '클라우드 서버마다 붙이는 방화벽 규칙이에요. 어디서 어느 포트로 들어올 수 있는지 정해요.', 'cloud-basics'],
  ['EC2', 'AWS에서 빌려 쓰는 가상 서버예요.', 'cloud-basics'],
  ['S3', 'AWS의 파일 저장소예요. 이미지 같은 파일을 서버 디스크 대신 여기에 올려요.', 'cloud-basics'],
  ['구조화 로그', '로그를 JSON처럼 필드가 나뉜 형식으로 남겨서 검색과 집계를 쉽게 하는 방식이에요.', 'logging'],
  ['MDC', '자바에서 스레드마다 요청 ID 같은 값을 붙여 두고 모든 로그에 자동으로 넣어 주는 기능이에요.', 'logging'],
  ['분산 추적', '요청 하나가 여러 서비스를 거치는 동안 구간별 시간을 이어서 기록하는 방법이에요.', 'tracing'],
  ['롤백', '변경을 취소하고 이전 상태로 되돌리는 일이에요. 배포에서는 이전 버전으로 되돌리는 것이에요.', 'incident-response', ['transactional', 'isolation', 'jpa-basics']],
  ['포스트모템', '장애가 끝난 뒤 타임라인과 원인, 재발 방지 작업을 정리하는 회고 문서예요.', 'incident-response'],
  // Java 컬렉션·제네릭·예외
  ['컬렉션', '여러 값을 묶어 담는 자바의 그릇이에요. List(순서), Set(중복 없음), Map(키로 찾기)이 대표예요.', 'java-collections', ['k8s-basics', 'jvm-gc']],
  ['ConcurrentHashMap', '여러 스레드가 동시에 읽고 써도 안전한 Map이에요. merge, compute로 한 번에 바꿔요.', 'java-collections'],
  ['제네릭', 'List<Order>처럼 담을 타입을 정해 두는 문법이에요. 타입 실수를 컴파일할 때 잡아 줘요.', 'java-generics'],
  ['체크 예외', '잡거나 throws로 넘기지 않으면 컴파일이 안 되는 예외예요(예: IOException).', 'java-exception'],
  ['언체크 예외', 'RuntimeException 계열 예외예요. 처리를 강제하지 않고, @Transactional이 기본으로 롤백해요.', 'java-exception'],
  ['try-with-resources', 'try (...) 괄호 안에서 연 파일·연결을 블록이 끝나면 예외가 나도 자동으로 닫는 문법이에요.', 'java-exception'],
  // Spring Security
  ['SecurityFilterChain', '요청이 컨트롤러에 닿기 전에 차례로 지나는 보안 필터 묶음이에요. 인증과 인가가 여기서 일어나요.', 'spring-security'],
  ['SecurityContext', '지금 요청을 보낸 사용자(인증 정보)를 요청이 끝날 때까지 보관하는 곳이에요.', 'spring-security'],
  // Kubernetes
  ['Kubernetes', '"항상 3개 떠 있어야 해"처럼 원하는 상태를 적으면 컨테이너를 그 상태로 계속 맞춰 주는 도구예요.', 'k8s-basics'],
  ['Pod', 'Kubernetes가 컨테이너를 실행하는 가장 작은 단위예요. 언제든 교체되고 그때마다 IP가 바뀌어요.', 'k8s-basics'],
  ['OOMKilled', '컨테이너가 정해진 메모리 한도를 넘어 강제로 종료된 상태예요.', 'k8s-basics'],
  // 실시간 통신
  ['웹소켓', '한 번 연결하면 서버와 브라우저가 서로 아무 때나 메시지를 보낼 수 있는 양방향 연결이에요.', 'websocket'],
  ['SSE', 'HTTP 연결 하나를 열어 두고 서버가 브라우저로 이벤트를 계속 보내는 방식이에요(한 방향).', 'websocket'],
  ['롱 폴링', '서버가 새 소식이 생길 때까지 응답을 미뤘다가 주는 방식이에요. 받으면 바로 다시 요청해요.', 'websocket'],
  ['폴링', '새 소식이 있는지 몇 초마다 서버에 물어보는 방식이에요. 단순하지만 빈 요청이 많아요.', 'websocket'],
  ['Pub/Sub', '보내는 쪽이 채널에 발행하면 그 채널을 구독한 모든 쪽이 받는 메시지 전달 방식이에요.', 'websocket'],
  // HTTP 버전
  ['HTTP/2', '연결 하나에서 여러 요청과 응답을 섞어 주고받는(멀티플렉싱) HTTP 버전이에요.', 'http2-3'],
  ['HTTP/3', 'TCP 대신 UDP 위의 QUIC을 쓰는 HTTP 버전이에요. 패킷 하나가 사라져도 다른 요청이 막히지 않아요.', 'http2-3'],
  ['QUIC', 'UDP 위에서 순서 보장, 재전송, 암호화를 스트림마다 해 주는 전송 프로토콜이에요. HTTP/3가 써요.', 'http2-3'],
  ['멀티플렉싱', '연결 하나에 여러 요청을 잘게 쪼개 섞어 보내고, 받는 쪽이 다시 조립하는 방식이에요.', 'http2-3'],
  // IP·NAT, 프록시·CDN
  ['서브넷', 'IP 주소에서 같은 네트워크로 보는 범위예요. /24면 앞 세 자리가 같은 주소끼리 한 동네예요.', 'ip-nat'],
  ['게이트웨이', '다른 네트워크나 서비스로 드나드는 출입구 역할을 하는 장비나 서버예요. 집 네트워크에서는 공유기가, 여러 서비스 앞에서는 API 게이트웨이가 이 역할을 해요.', 'ip-nat'],
  ['ARP', '같은 네트워크 안에서 IP 주소로 기기의 MAC 주소를 알아내는 프로토콜이에요.', 'ip-nat'],
  ['MAC 주소', '랜카드마다 붙은 하드웨어 주소예요. 같은 동네 안에서 한 칸 배달할 때 써요.', 'ip-nat'],
  ['NAT', '사설 주소:포트를 공인 주소:포트로 바꿔 주는 주소 변환이에요. 공유기가 해요.', 'ip-nat'],
  ['traceroute', 'TTL을 하나씩 늘려 보내며 목적지까지 지나는 라우터를 알아내는 도구예요.', 'ip-nat'],
  ['리버스 프록시', '서버들 앞에서 요청을 대신 받아 안쪽 서버에 넘겨 주는 서버예요. TLS 종료, 분산, 압축을 맡아요.', 'proxy-cdn'],
  ['CDN', '정적 파일을 세계 곳곳의 엣지 서버에 복사해 두고 사용자와 가까운 곳에서 보내는 서비스예요.', 'proxy-cdn'],
  // NoSQL, 암호, 인가
  ['NoSQL', '표와 JOIN 대신 문서, 키-값, 와이드 컬럼 같은 다른 모양으로 데이터를 담는 DB들을 함께 부르는 말이에요.', 'nosql'],
  ['LSM 트리', '쓰기를 메모리에 모았다가 정렬된 파일로 덧붙이는 저장 엔진 구조예요. 쓰기에 강해요.', 'nosql'],
  ['최종 일관성', '복제본끼리 잠시 달라도 시간이 지나면 같아지는 성질이에요.', 'nosql'],
  ['대칭키', '잠글 때와 열 때 같은 키를 쓰는 암호 방식이에요. AES가 대표예요.', 'crypto-basics'],
  ['공개키', '누구에게나 나눠 줘도 되는 키예요. 공개키로 잠근 것은 짝인 개인키로만 열려요.', 'crypto-basics'],
  ['HMAC', '비밀 키를 섞어 만든 해시 지문이에요. 키가 있어야 맞는 값을 만들 수 있어 위조를 막아요.', 'crypto-basics'],
  ['디지털 서명', '개인키로 서명하고 공개키로 확인해서, 누가 썼고 바뀌지 않았는지 증명하는 방법이에요.', 'crypto-basics'],
  ['인가', '로그인한 사람이 이 자원에 이 행동을 해도 되는지 판단하는 일이에요.', 'authz', ['oauth']],
  ['IDOR', '요청의 id만 믿고 남의 데이터를 내주는 취약점이에요. 소유자 확인으로 막아요.', 'authz'],
  ['RBAC', '역할에 권한을 붙이고 사람에게 역할을 주는 접근 제어 방식이에요.', 'authz'],
  // 시스템 설계 보강
  ['일관된 해싱', '서버와 키를 원 위에 놓고 시계 방향 첫 서버에 담아, 서버 수가 바뀌어도 일부 키만 옮기는 방법이에요.', 'consistent-hash'],
  ['해시 슬롯', 'Redis Cluster가 키를 나누는 16384개의 칸이에요. 슬롯 단위로 서버에 나눠 줘요.', 'consistent-hash'],
  ['속도 제한', '한 사용자가 정해진 시간에 보낼 수 있는 요청 수를 제한하는 장치예요. 넘으면 429로 거절해요.', 'rate-limit'],
  ['토큰 버킷', '일정 속도로 채워지는 토큰을 요청마다 하나씩 쓰는 속도 제한 방식이에요. 모아 둔 만큼은 몰아 쓸 수 있어요.', 'rate-limit'],
  ['사가', '여러 서비스에 걸친 작업을 로컬 트랜잭션의 순서와 보상 작업으로 처리하는 패턴이에요.', 'saga'],
  ['보상 트랜잭션', '이미 끝난 단계를 업무적으로 되돌리는 작업이에요. 결제의 보상은 환불이에요.', 'saga'],
  ['마이크로서비스', '기능별로 따로 배포되고 각자 DB를 갖는 작은 서비스들로 시스템을 나누는 구조예요.', 'msa'],
  ['모놀리스', '모든 기능이 하나의 앱으로 빌드되고 배포되는 구조예요.', 'msa'],
  ['API 게이트웨이', '여러 서비스 앞의 하나뿐인 입구예요. 경로를 보고 서비스로 보내고 인증·제한을 맡아요.', 'msa'],
  ['UUID', '서버끼리 상의하지 않아도 사실상 겹치지 않는 128비트 고유 값이에요.', 'unique-id'],
  // 알고리즘 보강
  ['트라이', '단어를 글자 단위 나무에 담아 접두어 검색을 빠르게 하는 자료구조예요.', 'trie'],
  ['비트마스크', '정수의 비트 하나하나를 켜짐/꺼짐 스위치로 써서 집합이나 플래그를 담는 방법이에요.', 'bitmask'],
  ['블룸 필터', '"확실히 없음"과 "아마 있음"만 알려 주는 아주 작은 확률적 자료구조예요.', 'bloom-filter'],
  ['거짓 양성', '실제로는 없는데 있다고 잘못 답하는 경우예요.', 'bloom-filter'],
  ['VAN사', '가맹점 단말기와 여러 카드사 사이를 잇는 결제 중계 회사예요. 승인 요청을 맞는 카드사로 보내고 매입을 대신해요.', 'card-pay'],
  ['PG사', '온라인 쇼핑몰 대신 카드사와 계약하고 결제창과 승인을 처리해 주는 전자 결제 대행사예요.', 'card-pay'],
  ['망취소', '승인 응답을 받지 못했을 때 같은 거래 번호로 그 승인을 취소하는 전문이에요. 이중 승인을 막아요.', 'card-pay'],
  ['매입', '가맹점이 하루치 승인 내역을 모아 카드사에 매출로 확정해 달라고 청구하는 단계예요.', 'card-pay'],
  ['이용률', '처리할 수 있는 양 중 실제로 쓰는 비율이에요. 도착률 ÷ 처리율. 90%를 넘으면 대기가 급격히 늘어요.', 'checkout-queue'],
  ['리틀의 법칙', '줄에 있는 평균 개수 = 도착률 × 평균 머무는 시간(L = λW). 동시 처리 수를 가늠할 때 써요.', 'checkout-queue'],
  ['허브 앤 스포크', '모든 지점을 한 중심(허브)과만 이어 모았다가 나눠 보내는 구조예요. 연결 수가 n개로 줄어요.', 'parcel-hub'],
  ['단일 장애점', '그것 하나가 멈추면 전체가 멈추는 부분이에요. 여러 개로 두거나 우회로를 만들어 없애요.', 'parcel-hub'],
  ['녹색 물결', '교차로 신호를 같은 주기와 알맞은 오프셋으로 맞춰, 일정한 속도로 달리면 초록불이 이어지게 하는 신호 연동이에요.', 'green-wave'],
  ['에이징', '오래 기다린 작업일수록 우선순위를 올려 결국 차례가 오게 하는 방법이에요. 굶주림을 막아요.', 'elevator'],
  // 페이지네이션·검색·아웃박스·가상 스레드·업로드·마이그레이션
  ['오프셋 페이지네이션', '앞에서 몇 개를 건너뛸지(OFFSET)로 페이지를 나누는 방식이에요. 뒤 페이지일수록 읽고 버리는 행이 늘어요.', 'pagination'],
  ['커서 페이지네이션', '마지막으로 본 값(예: id)을 기억해 그다음부터 읽는 방식이에요. 깊은 페이지도 빠르고 중복이 없어요.', 'pagination'],
  ['역색인', '단어마다 그 단어가 나오는 문서 번호 목록을 만들어 둔 색인이에요. 검색 엔진의 기본 구조예요.', 'search-index'],
  ['형태소 분석', '문장을 의미 있는 단어 단위로 쪼개는 일이에요. 한국어 검색에서 조사와 붙여 쓰기를 처리해요.', 'search-index'],
  ['Elasticsearch', '역색인으로 문서를 빠르게 찾고 관련도 순으로 정렬해 주는 검색 엔진이에요.', 'search-index'],
  ['이중 쓰기', 'DB와 메시지 큐처럼 서로 다른 두 곳에 따로 쓰는 것이에요. 둘 중 하나만 성공하는 틈이 생겨요.', 'outbox'],
  ['아웃박스', '보낼 이벤트를 데이터와 같은 트랜잭션으로 outbox 테이블에 적어 두고, 발행기가 나중에 꺼내 보내는 패턴이에요.', 'outbox'],
  ['CDC', 'DB의 변경 기록(MySQL binlog 등)을 읽어 바뀐 내용을 다른 시스템으로 흘려보내는 방법이에요.', 'outbox'],
  ['논블로킹', '결과를 기다리지 않고 바로 돌아와서, 결과가 오면 이어서 처리하는 호출 방식이에요.', 'virtual-thread'],
  ['블로킹', '결과가 올 때까지 스레드가 그 자리에서 기다리며 다른 일을 못 하는 호출 방식이에요.', 'virtual-thread'],
  ['가상 스레드', 'JVM이 관리하는 가벼운 스레드예요(Java 21). 블로킹 호출 중에는 OS 스레드를 내려놓아 수만 개도 만들 수 있어요.', 'virtual-thread'],
  ['Presigned URL', '서버가 서명해 준, 정해진 파일 하나를 잠깐 동안만 올리거나 받을 수 있는 URL이에요.', 'presigned-upload'],
  ['객체 저장소', '파일을 키(경로)로 저장하고 꺼내는 저장소예요. S3가 대표적이에요.', 'presigned-upload'],
  ['마이그레이션', 'DB 구조 변경을 버전이 붙은 파일로 만들어 순서대로 적용하는 방법이에요.', 'db-migration'],
  ['Flyway', 'DB 마이그레이션 도구예요. 이력 테이블을 보고 아직 적용하지 않은 버전 파일만 실행해요.', 'db-migration'],
  ['환경 변수', '프로그램 밖(운영체제·실행 환경)에서 넣어 주는 설정값이에요. 같은 빌드를 환경마다 다르게 실행할 수 있어요.', 'db-migration']
];

/* 표시: 레슨(#sBody, #sIns)과 실험실(#sBody, #pWhen) 본문이 바뀔 때마다 용어를 찾아 밑줄을 긋는다.
   curriculum.js의 AB.mount가 레슨·실험실 페이지에서 이 파일을 불러온다. */
(function () {
  if (window.GL) return;
  const G = window.GLOSS || [];
  const TARGETS = '#sBody, #sIns, #pWhen';
  const SKIP = 'pre, code, a, button, kbd, svg, .gl, .gl-tip, h1, h2, h3';
  const ascii = t => /^[\x00-\x7f]+$/.test(t);
  const esc = t => t.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');

  // 지금 보는 레슨 id (파일 이름 → 커리큘럼)
  const file = decodeURIComponent(location.pathname.split('/').pop() || '');
  const here = (window.AB && AB.all ? AB.all().find(l => l.href === file) : null);
  const hereId = here ? here.id : null;
  const items = G.map((g, i) => ({ i, term: g[0], desc: g[1], rel: g[2], skip: g[3] || [] }))
    .filter(g => !(hereId && (g.rel === hereId || g.skip.includes(hereId))))
    .sort((a, b) => b.term.length - a.term.length);
  if (!items.length) return;
  const byTerm = {};
  const pat = items.map(g => {
    byTerm[g.term.toLowerCase()] = g;
    const e = esc(g.term);
    // 영어 용어는 영문자·숫자에 붙어 있으면 제외, 두 글자 한글 용어는 앞에 한글이나 영문자가 붙어 있으면 제외(예: 멀티코어의 '코어', VAN사가의 '사가'는 그대로)
    if (ascii(g.term)) return `(?<![A-Za-z0-9])${e}(?![A-Za-z0-9])`;
    if (g.term.length <= 2) return `(?<![가-힣A-Za-z])${e}`;
    return e;
  }).join('|');
  const RE = new RegExp(pat, 'gi');

  function apply(root) {
    const seen = new Set();
    root.querySelectorAll('.gl').forEach(e => seen.add(e.dataset.g));
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (!n.nodeValue.trim() || (n.parentElement && n.parentElement.closest(SKIP))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(node => {
      const s = node.nodeValue; let last = 0, frag = null; RE.lastIndex = 0; let m;
      while ((m = RE.exec(s))) {
        const g = byTerm[m[0].toLowerCase()]; if (!g || seen.has(String(g.i))) continue;
        seen.add(String(g.i)); frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        const sp = document.createElement('span');
        sp.className = 'gl'; sp.tabIndex = 0; sp.dataset.g = g.i; sp.textContent = m[0];
        sp.setAttribute('role', 'button'); sp.setAttribute('aria-label', `${m[0]}: 용어 풀이`);
        frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); node.parentNode.replaceChild(frag, node); }
    });
  }

  // 풀이 상자
  const tip = document.createElement('div');
  tip.className = 'gl-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  document.body.appendChild(tip);
  let owner = null, hideT = 0;
  function show(el) {
    clearTimeout(hideT); if (owner === el && !tip.hidden) return;
    const g = G[+el.dataset.g]; if (!g) return;
    const l = g[2] && window.AB && AB.find ? AB.find(g[2]) : null;
    tip.innerHTML = `<b>${g[0]}</b><p>${g[1]}</p>` + (l && l.href ? `<a href="${l.href}">${l.name} 레슨 보기 →</a>` : '');
    tip.hidden = false; owner = el;
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), innerWidth - tw - 8);
    let y = r.bottom + 8; if (y + th > innerHeight - 8) y = r.top - th - 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hide(now) { clearTimeout(hideT); hideT = setTimeout(() => { tip.hidden = true; owner = null; }, now ? 0 : 180); }
  document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('.gl'); if (el) show(el); else if (e.target.closest && e.target.closest('.gl-tip')) clearTimeout(hideT); });
  document.addEventListener('mouseout', e => { if (e.target.closest && (e.target.closest('.gl') || e.target.closest('.gl-tip'))) hide(); });
  document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('gl')) show(e.target); });
  document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('gl')) hide(); });
  document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('.gl'); if (el) { e.stopPropagation(); show(el); } else if (!e.target.closest || !e.target.closest('.gl-tip')) hide(true); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(true); });
  addEventListener('scroll', () => hide(true), true);

  const st = document.createElement('style');
  st.textContent = `.gl{text-decoration:underline dotted color-mix(in srgb,var(--acc,#3d8b7d) 70%,transparent);text-decoration-thickness:1.5px;text-underline-offset:3px;cursor:help;border-radius:2px}
.gl:hover,.gl:focus-visible{background:color-mix(in srgb,var(--acc,#3d8b7d) 14%,transparent);outline:none}
.gl-tip{position:fixed;z-index:50;max-width:300px;padding:10px 13px 11px;border:1.5px solid var(--line,#ccd);border-radius:8px;background:var(--card,#fff);color:var(--ink,#222);box-shadow:0 6px 22px rgba(0,0,0,.14);font-size:13.5px;line-height:1.55}
.gl-tip b{display:block;font-size:14px;margin-bottom:3px}.gl-tip p{margin:0}
.gl-tip a{display:inline-block;margin-top:6px;font-size:12.5px;font-weight:700;color:var(--acc,#3d8b7d);text-decoration:none}.gl-tip a:hover{text-decoration:underline}`;
  document.head.appendChild(st);

  // 본문이 바뀌면 다시 표시
  const busy = new WeakSet();
  function watch(el) {
    const run = () => { if (busy.has(el)) return; busy.add(el); mo.disconnect(); try { apply(el); } finally { mo.observe(el, { childList: true, subtree: true }); busy.delete(el); } };
    const mo = new MutationObserver(run); run();
  }
  window.GL = { apply };
  const start = () => document.querySelectorAll(TARGETS).forEach(watch);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
