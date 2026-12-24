/* 알고 보면 · 실험실 연습 데이터 (practice.html)

   WEAK: 약점 찾기. 그림에서 부분을 눌러 그 부분이 고장 나거나(mode 'fail') 어떻게 설정됐는지(mode 'inspect') 확인해요.
     id, title, sec, level, min, card(목록 설명), q(질문), goal(찾아야 할 약점 수)
     N, LINKS: 그림 (draw.js 노드 형식). metrics: [[이름, 평소 값]]
     parts: {노드: {v: 'bad'(약점) | 'ok'(버팀), t: 결과 제목, why: 해설(HTML), m: {지표 이름: 바뀐 값}, note: {노드: 꼬리표}, les: 레슨 id}}
     wrap: 정리 문단, lessons: 관련 레슨 id

   CALC: 계산하기. 문제마다 숫자가 새로 나와요. 정답의 절반~두 배면 통과(tol로 더 좁힐 수 있음).
     qs: [() => ({q: 문제(HTML), unit: 단위, ans: 정답 숫자, how: 풀이(HTML), tol: 허용 배수})]
     tips: [[식, 뜻]] 오른쪽 "쓸모 있는 숫자"

   빠른 점검은 quiz-data.js(레슨 퀴즈)에서 섹션별로 10문제를 뽑아요. 따로 데이터가 없어요.
   수치는 모두 학습용 예시예요. */
(() => {
const pick = a => a[Math.floor(Math.random() * a.length)];
const n = v => v.toLocaleString('ko-KR');

window.WEAK = [
{
  id: 'weak-spof', title: '새벽 3시, 한 대가 꺼진다면', sec: 'arch', level: '입문', min: 3, mode: 'fail', goal: 3,
  card: '쇼핑몰 구성도예요. 기계 한 대가 꺼졌을 때 사이트 전체가 멈추거나 사용자가 피해를 보는 곳을 모두 찾아보세요.',
  q: '어느 기계든 한 대가 꺼질 수 있어요. <b>꺼지면 사용자가 피해를 보는 곳을 눌러 보세요.</b> 세 곳이에요.',
  metrics: [['성공한 요청', '100%'], ['살아 있는 앱 서버', '2 / 2'], ['로그인 유지', '100%']],
  N: {
    user: { x: 105, y: 365, label: '사용자', k: 'crowd' },
    lb: { x: 300, y: 255, label: 'Nginx', sub: '1대', k: 'server', tone: 'orange', icon: 'split' },
    a: { x: 495, y: 145, label: '앱 서버 A', k: 'server', tone: 'blue', icon: 'server' },
    b: { x: 495, y: 365, label: '앱 서버 B', k: 'server', tone: 'blue', icon: 'server' },
    db: { x: 690, y: 35, label: 'MySQL', sub: '1대', k: 'db', tone: 'lav' },
    redis: { x: 690, y: 475, label: '세션 저장소', sub: 'Redis 1대', k: 'redis', tone: 'coral', icon: 'key' }
  },
  LINKS: [['user', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db'], ['a', 'redis'], ['b', 'redis']],
  parts: {
    lb: { v: 'bad', t: 'Nginx: 단일 장애점', m: { '성공한 요청': '0%' }, note: { lb: '꺼짐 · 들어갈 문이 없음' }, les: 'scale-out',
      why: '모든 요청이 이 한 대를 지나요. 앱 서버가 두 대여도 입구가 없으면 아무도 닿지 못해요.<br>해결: Nginx를 두 대 두고 가상 IP(keepalived)를 넘겨받게 하거나, 클라우드 로드 밸런서처럼 이미 여러 대로 돌아가는 것을 써요.' },
    a: { v: 'ok', t: '앱 서버 A: 사이트는 버텨요', m: { '살아 있는 앱 서버': '1 / 2' }, note: { b: 'CPU 40% → 80%' }, les: 'scale-out',
      why: 'Nginx가 헬스 체크로 A가 죽은 걸 알아채고 모든 요청을 B로 보내요. 세션도 Redis에 있으니 로그인도 유지돼요.<br>다만 B 혼자 전체 트래픽을 받을 여유가 있어야 해요. 두 대가 각각 평소 CPU 50%를 넘으면, 한 대가 꺼지는 순간 남은 한 대가 100%를 넘겨 같이 넘어가요.' },
    b: { v: 'ok', t: '앱 서버 B: 사이트는 버텨요', m: { '살아 있는 앱 서버': '1 / 2' }, note: { a: 'CPU 40% → 80%' }, les: 'scale-out',
      why: 'A와 같아요. 두 대 중 한 대가 꺼져도 나머지가 받아 줘요. 그래서 "같은 일을 하는 서버를 두 대 이상" 두는 게 이중화의 기본이에요.' },
    db: { v: 'bad', t: 'MySQL: 단일 장애점', m: { '성공한 요청': '0%' }, note: { db: '꺼짐 · 조회도 주문도 실패' }, les: 'replication',
      why: '앱 서버는 둘이지만 둘 다 이 DB 한 대만 봐요. 상품 조회, 주문, 로그인 확인이 전부 실패해요.<br>해결: 복제본(레플리카)을 두고, 주 DB가 죽으면 복제본을 새 주 DB로 올리는 자동 장애 조치(failover)를 준비해요.' },
    redis: { v: 'bad', t: '세션 저장소: 사이트는 살아 있지만 모두 로그아웃', m: { '로그인 유지': '0%' }, note: { redis: '꺼짐 · 세션이 전부 사라짐' }, les: 'session-cookie',
      why: '상품은 보이니 "장애가 아니다"라고 생각하기 쉬워요. 하지만 로그인한 모든 사용자가 장바구니와 결제 도중에 로그인 화면으로 튕겨요. 사용자 입장에서는 장애예요.<br>해결: Redis 복제와 Sentinel(자동 장애 조치), 또는 서버가 상태를 들고 있지 않는 JWT로 바꿔요.' }
  },
  wrap: '<b>단일 장애점</b>은 "한 대뿐이고, 꺼지면 사용자가 피해를 보는 곳"이에요. 같은 일을 하는 서버가 둘 이상이면 하나가 꺼져도 버티지만, 남은 쪽이 전체 부하를 받을 여유가 있어야 해요. 눈에 잘 안 띄는 세션 저장소, 설정 서버, 인증서 같은 것도 한 대뿐이면 약점이에요.',
  lessons: ['scale-out', 'replication', 'session-cookie', 'resilience']
},
{
  id: 'weak-scale', title: '서버를 3대로 늘렸더니 생긴 일', sec: 'arch', level: '중급', min: 3, mode: 'inspect', goal: 3,
  card: '앱 서버 한 대로 잘 돌던 서비스를 세 대로 늘렸어요. 한 대일 때는 문제없던 것 중 세 대가 되자 깨지는 것을 찾아보세요.',
  q: '앱 서버를 1대에서 <b>3대</b>로 늘렸어요. 로드 밸런서는 요청을 세 대에 번갈아 보내요. <b>세 대가 되면서 깨지는 것을 눌러 보세요.</b> 세 곳이에요.',
  metrics: [['앱 서버', '1대 → 3대'], ['로드 밸런서', '라운드 로빈']],
  N: {
    user: { x: 105, y: 475, label: '사용자', k: 'crowd' },
    lb: { x: 300, y: 365, label: '로드\n밸런서', k: 'server', tone: 'orange', icon: 'split' },
    app: { x: 495, y: 255, label: '앱 서버 ×3', sub: 'Spring', k: 'server', tone: 'blue', icon: 'server' },
    sess: { x: 690, y: 145, label: '로그인 세션', sub: '각 서버 메모리', k: 'store', tone: 'cream', icon: 'key' },
    file: { x: 690, y: 365, label: '업로드 이미지', sub: '각 서버 디스크', k: 'store', tone: 'cream', icon: 'image' },
    cron: { x: 495, y: 35, label: '0시 포인트 정산', sub: '@Scheduled', k: 'server', tone: 'amber', icon: 'gear' },
    cache: { x: 300, y: 145, label: '상품 캐시', sub: 'Redis 1곳', k: 'redis', tone: 'coral', icon: 'bolt' },
    db: { x: 495, y: 475, label: 'MySQL', sub: '1곳', k: 'db', tone: 'lav' }
  },
  LINKS: [['user', 'lb'], ['lb', 'app'], ['app', 'sess'], ['app', 'file'], ['app', 'cron'], ['app', 'cache'], ['app', 'db']],
  parts: {
    sess: { v: 'bad', t: '로그인 세션: 자꾸 로그아웃돼요', note: { sess: '3번 중 2번은 "로그인하세요"' }, les: 'session-cookie',
      why: 'A 서버에서 로그인하면 세션은 A의 메모리에만 있어요. 다음 요청이 B로 가면 B는 "누구세요?"라고 해요.<br>해결: 세션을 Redis 같은 공용 저장소로 옮기거나(Spring Session), 서버가 기억하지 않는 JWT를 써요. 같은 사용자를 늘 같은 서버로 보내는 스티키 세션은 그 서버가 죽으면 다시 풀리는 임시방편이에요.' },
    file: { v: 'bad', t: '업로드 이미지: 3장 중 2장이 깨져요', note: { file: 'A에 저장 → B·C는 못 찾음' }, les: 'cloud-basics',
      why: '리뷰 사진이 올린 순간의 서버 디스크에만 저장돼요. 다른 서버가 응답하면 파일이 없어 엑스박스가 떠요. 서버를 새로 띄우면 디스크와 함께 사라지기도 해요.<br>해결: S3 같은 오브젝트 스토리지에 올리고 DB에는 주소만 저장해요.' },
    cron: { v: 'bad', t: '0시 정산: 포인트가 3번 들어가요', note: { cron: '같은 작업이 서버마다 실행' }, les: 'dedupe',
      why: '@Scheduled는 그 코드가 있는 모든 서버에서 돌아요. 세 대면 정산도 세 번이에요.<br>해결: ShedLock처럼 DB나 Redis로 락을 잡아 한 서버만 실행하게 하거나, 배치를 별도 워커 한 곳에서 돌려요. 작업 자체도 두 번 돌아도 결과가 같게(멱등하게) 만들어 두면 안전해요.' },
    cache: { v: 'ok', t: '상품 캐시: 그대로 잘 돌아요', note: { cache: '세 서버가 같은 Redis를 봄' }, les: 'cache-aside',
      why: '캐시가 서버 밖 Redis 한 곳에 있어서 어느 서버가 받아도 같은 값을 봐요. 오히려 서버마다 메모리 캐시를 따로 들고 있었다면 서로 다른 값을 보여 줄 수 있었어요.' },
    db: { v: 'ok', t: 'MySQL: 그대로 돌지만 연결 수를 확인하세요', note: { db: '커넥션 10 → 30개' }, les: 'conn-pool',
      why: '모든 서버가 같은 DB를 보니 데이터는 맞아요. 다만 서버마다 커넥션 풀이 있어서 풀 크기 10이면 DB 연결은 10에서 30개로 늘어요. 서버를 더 늘리기 전에 DB의 max_connections를 넘지 않는지 계산해 두세요.' }
  },
  wrap: '서버를 늘려도 안전하려면 서버가 <b>상태를 들고 있지 않아야</b> 해요(무상태). 로그인 정보, 파일, "한 번만 해야 하는 일"처럼 서버 한 대에만 있는 것은 공용 저장소나 락으로 옮겨야 해요. 공유하는 DB와 캐시는 그대로 두되, 연결 수처럼 서버 수에 비례해 늘어나는 것을 계산해 둬요.',
  lessons: ['scale-out', 'session-cookie', 'dedupe', 'conn-pool']
},
{
  id: 'weak-sec', title: '이 로그인, 어디서 새고 있을까', sec: 'auth', level: '중급', min: 3, mode: 'inspect', goal: 3,
  card: '로그인과 리뷰 게시판이 있는 서비스예요. 각 부분의 설정을 보고 비밀번호나 토큰이 새어 나갈 수 있는 곳을 찾아보세요.',
  q: '그림 속 이름표 아래에 각 부분의 설정이 적혀 있어요. <b>비밀번호나 토큰이 새어 나갈 수 있는 곳을 눌러 보세요.</b> 세 곳이에요.',
  metrics: [['로그인 방식', 'JWT'], ['게시판', '리뷰 작성 가능']],
  N: {
    user: { x: 105, y: 365, label: '성준', k: 'person' },
    web: { x: 300, y: 255, label: '브라우저', sub: 'JWT를 localStorage에', k: 'laptop' },
    edge: { x: 495, y: 145, label: 'Nginx', sub: 'HTTPS · HSTS', k: 'server', tone: 'orange', icon: 'shield' },
    app: { x: 690, y: 255, label: '리뷰 API', sub: '본문을 HTML로 그대로', k: 'server', tone: 'blue', icon: 'chat' },
    log: { x: 690, y: 35, label: '요청 로그', sub: '요청 본문 전체 기록', k: 'server', tone: 'amber', icon: 'chart' },
    db: { x: 885, y: 365, label: '회원 DB', sub: 'bcrypt 해시', k: 'db', tone: 'lav' }
  },
  LINKS: [['user', 'web'], ['web', 'edge'], ['edge', 'app'], ['app', 'log'], ['app', 'db']],
  parts: {
    app: { v: 'bad', t: '리뷰 API: 저장형 XSS', note: { app: '<script>가 그대로 실행' }, les: 'xss-csrf',
      why: '리뷰 본문에 <code>&lt;script&gt;</code>를 넣으면, 그 리뷰를 여는 모든 사람의 브라우저에서 공격자의 코드가 돌아요.<br>해결: 출력할 때 HTML 이스케이프(템플릿 엔진 기본값을 끄지 않기), 서식이 필요하면 허용 목록 기반 정화 라이브러리, CSP 헤더로 한 번 더 막기.' },
    web: { v: 'bad', t: '브라우저: XSS 한 번이면 토큰이 털려요', note: { web: 'localStorage.getItem 한 줄로 읽힘' }, les: 'jwt',
      why: 'localStorage는 같은 페이지의 모든 자바스크립트가 읽을 수 있어요. 위의 XSS와 만나면 공격자 코드가 토큰을 읽어 자기 서버로 보내고, 만료될 때까지 성준인 척할 수 있어요.<br>해결: 토큰을 HttpOnly·Secure·SameSite 쿠키에 두고, 액세스 토큰 만료를 짧게(예: 15분) 잡아요.' },
    log: { v: 'bad', t: '요청 로그: 비밀번호가 평문으로 남아요', note: { log: '"password":"sungjun1234!"' }, les: 'logging',
      why: '로그인 요청 본문까지 그대로 남기면 DB를 아무리 잘 해시해도 로그 파일에 비밀번호가 쌓여요. 로그는 여러 사람이 보고, 외부 수집 도구로도 나가요.<br>해결: 본문은 남기지 않거나 password·token·카드 번호 같은 필드를 가려서(마스킹) 남겨요.' },
    edge: { v: 'ok', t: 'Nginx: 잘 막고 있어요', note: { edge: '오가는 길은 암호화' }, les: 'https-tls',
      why: 'HTTPS라 카페 와이파이에서 엿봐도 내용이 안 보이고, HSTS가 있어 http로 접속하려 해도 브라우저가 https로 바꿔요. 다만 통신 구간만 지켜 줄 뿐, 브라우저 안이나 서버 로그에서 새는 건 막지 못해요.' },
    db: { v: 'ok', t: '회원 DB: 잘 지키고 있어요', note: { db: '털려도 원래 비밀번호는 모름' }, les: 'password-hash',
      why: 'bcrypt는 솔트를 넣고 일부러 느리게 계산해요. DB가 통째로 유출돼도 원래 비밀번호를 알아내려면 엄청난 시간이 들어요.' }
  },
  wrap: '보안은 <b>가장 약한 한 곳</b>에서 깨져요. HTTPS와 bcrypt처럼 잘 알려진 곳은 지켜도, 화면 출력, 토큰 보관 위치, 로그처럼 "보안 기능이 아닌 곳"에서 새는 일이 많아요. 특히 XSS 하나가 localStorage 토큰 탈취로 이어지듯, 약점은 서로 엮여서 커져요.',
  lessons: ['xss-csrf', 'jwt', 'logging', 'password-hash']
},
{
  id: 'weak-slow', title: '주문 목록이 3초 걸려요', sec: 'perf', level: '중급', min: 3, mode: 'inspect', goal: 3,
  card: '"내 주문 목록"이 점점 느려져 3초가 넘게 걸려요. 각 부분의 측정값을 보고 진짜 병목을 찾아보세요. 원인이 아닌 곳도 섞여 있어요.',
  q: '"내 주문 목록" API의 p95 응답 시간이 <b>3.2초</b>예요. 이름표 아래 측정값을 보고 <b>느리게 만드는 곳을 눌러 보세요.</b> 세 곳이에요.',
  metrics: [['p95 응답 시간', '3.2초'], ['DB CPU', '85%'], ['요청당 쿼리', '21개'], ['orders', '500만 행']],
  N: {
    user: { x: 105, y: 475, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 365, label: '주문 목록 API', sub: '주문마다 상품 따로 조회', k: 'server', tone: 'blue', icon: 'api' },
    cache: { x: 300, y: 145, label: '상품 캐시', sub: '적중률 97%', k: 'redis', tone: 'coral', icon: 'bolt' },
    ship: { x: 495, y: 255, label: '배송 조회 API', sub: '외부 · 타임아웃 없음', k: 'server', tone: 'amber', icon: 'globe' },
    pool: { x: 495, y: 475, label: '커넥션 풀', sub: '대기 0건', k: 'store', tone: 'cream', icon: 'queue' },
    db: { x: 690, y: 365, label: 'MySQL', sub: 'user_id 인덱스 없음', k: 'db', tone: 'lav' }
  },
  LINKS: [['user', 'app'], ['app', 'cache'], ['app', 'ship'], ['app', 'pool'], ['pool', 'db']],
  parts: {
    db: { v: 'bad', t: '주문 조회: 500만 행을 처음부터 끝까지', note: { db: 'EXPLAIN type=ALL · rows 5,000,000' }, les: 'index',
      why: '<code>WHERE user_id = ? ORDER BY created_at</code>로 찾는데 user_id에 인덱스가 없어서 매번 테이블 전체를 읽어요(풀 스캔). 주문이 쌓일수록 느려지고 DB CPU도 같이 올라가요.<br>해결: <code>(user_id, created_at)</code> 복합 인덱스를 만들면 그 사용자의 주문만 바로 찾고 정렬도 인덱스 순서로 끝나요. 바꾼 뒤 EXPLAIN에서 type=ref, rows가 줄었는지 꼭 확인해요.' },
    app: { v: 'bad', t: 'N+1: 주문 20건에 쿼리 21번', note: { app: 'SELECT … FROM product WHERE id=? ×20' }, les: 'n-plus-one',
      why: '주문 목록을 1번 조회한 뒤 주문마다 상품을 따로 꺼내서 쿼리가 1 + 20번 나가요. 하나하나는 빨라도 왕복이 쌓이고, 그동안 커넥션도 오래 잡아요.<br>해결: fetch join이나 @EntityGraph로 한 번에 가져오거나, 상품 id를 모아 IN 쿼리 한 번으로 가져와요(batch size).' },
    ship: { v: 'bad', t: '배송 조회: 상대가 느리면 같이 멈춰요', note: { ship: '가끔 5초 · 기다리는 동안 스레드가 묶임' }, les: 'resilience',
      why: '주문마다 외부 배송 API를 차례로 부르는데 타임아웃이 없어서, 상대가 느려지면 그만큼 그대로 기다려요. 그동안 Tomcat 스레드가 묶여 다른 요청까지 밀려요.<br>해결: 타임아웃(예: 1초)과 서킷 브레이커를 걸고, 목록에서는 배송 상태를 따로 불러오거나 저장해 둔 값을 보여 줘요.' },
    cache: { v: 'ok', t: '상품 캐시: 잘 버티고 있어요', note: { cache: '97%는 DB까지 안 감' }, les: 'cache-aside',
      why: '자주 읽는 상품 정보는 Redis에서 1ms 안에 나와요. 캐시는 "같은 값을 여러 번 읽는" 부분에 효과가 있을 뿐, 느린 주문 쿼리 자체를 고쳐 주지는 않아요. 사용자마다 다른 주문 목록은 캐시하기도 어려워요.' },
    pool: { v: 'ok', t: '커넥션 풀: 원인이 아니라 결과', note: { pool: '대기 0건 · 사용 6/10' }, les: 'conn-pool',
      why: '느리면 풀부터 키우고 싶어지지만, 지금 풀에는 기다리는 요청이 없어요. 쿼리가 느려져 커넥션을 오래 잡으면 그때 대기가 생기는데, 그때도 풀만 키우면 느린 쿼리가 DB에 더 많이 몰려 더 느려져요. 느린 쿼리를 먼저 고쳐요.' }
  },
  wrap: '느린 API의 원인은 대개 <b>요청 하나가 하는 일</b>에 있어요. 쿼리 계획(EXPLAIN), 요청당 쿼리 수, 바깥 호출의 대기 시간을 차례로 보세요. 서버나 풀을 늘리는 건 원인을 고친 다음이에요. 측정하고, 한 가지만 고치고, 다시 측정해요.',
  lessons: ['index', 'n-plus-one', 'resilience', 'join-plan']
}
];
window.CALC = [
{
  id: 'calc-traffic', title: '트래픽 어림 계산', sec: 'arch', level: '입문', min: 4, lessons: ['scale-out', 'k6', 'cache-aside'],
  card: '하루 사용자 수에서 초당 요청, 피크, 저장 용량, 서버 대수까지. 설계 면접 첫 5분에 쓰는 계산이에요.',
  tips: [['하루', '86,400초 ≈ 10만 초'], ['1시간', '3,600초'], ['1KB × 100만', '1GB'], ['1MB × 1,000', '1GB'], ['서버는', 'CPU 70%까지만 쓰는 게 안전']],
  qs: [
    () => { const d = pick([20, 50, 100, 300]), r = pick([10, 20, 30, 50]); const ans = d * 1e4 * r / 86400;
      return { q: `하루 사용자가 <b>${d}만 명</b>이고, 한 명이 하루에 <b>${r}번</b> 요청해요. 평균 초당 요청 수(QPS)는?`, unit: '요청/초', ans,
        how: `하루 요청 = ${d}만 × ${r} = ${n(d * 1e4 * r)}건.<br>하루는 약 10만 초라서 ${n(d * 1e4 * r)} ÷ 86,400 ≈ <b>${n(Math.round(ans))}</b>건/초.` }; },
    () => { const t = pick([500, 1000, 2000]), p = pick([10, 20, 30]); const ans = t * 1e4 * p / 100 / 3600;
      return { q: `하루 요청이 <b>${t}만 건</b>인데, 그중 <b>${p}%</b>가 저녁 8시부터 1시간 동안 몰려요. 그 1시간의 초당 요청 수는?`, unit: '요청/초', ans,
        how: `1시간에 ${n(t * 1e4)} × ${p}% = ${n(t * 1e4 * p / 100)}건.<br>1시간은 3,600초라서 ÷ 3,600 ≈ <b>${n(Math.round(ans))}</b>건/초. 하루 평균(${n(Math.round(t * 1e4 / 86400))}건/초)의 약 ${Math.round(ans / (t * 1e4 / 86400))}배예요. 서버는 평균이 아니라 이 피크에 맞춰야 해요.` }; },
    () => { const c = pick([5, 10, 30]), s = pick([2, 5, 10]); const ans = c * 1e4 * s * 365 / 1e6;
      return { q: `게시판에 하루 <b>${c}만 개</b>의 글이 올라오고, 글 하나는 평균 <b>${s}KB</b>예요(사진 제외). 1년이면 저장 공간은 몇 GB?`, unit: 'GB', ans,
        how: `하루 ${c}만 × ${s}KB = ${n(c * 1e4 * s)}KB = ${n(c * s / 100)}GB.<br>× 365일 ≈ <b>${n(Math.round(ans))}</b>GB. 인덱스와 복제본까지 생각하면 실제로는 2~3배를 잡아요.` }; },
    () => { const q = pick([200, 500, 1000]), s = pick([50, 200, 500]); const ans = q * s / 1000;
      return { q: `상품 이미지 요청이 초당 <b>${n(q)}건</b>이고, 이미지 하나는 평균 <b>${s}KB</b>예요. 초당 몇 MB를 내보내야 할까요?`, unit: 'MB/초', ans,
        how: `${n(q)} × ${s}KB = ${n(q * s)}KB = <b>${n(Math.round(ans))}</b>MB/초.<br>이 정도면 서버가 직접 보내기보다 CDN에 맡기는 게 보통이에요.` }; },
    () => { const p = pick([1200, 3000, 6000]), c = pick([300, 500, 800]); const ans = Math.ceil(p / (c * 0.7));
      return { q: `피크 때 초당 <b>${n(p)}건</b>이 와요. k6로 재 보니 서버 한 대는 초당 <b>${c}건</b>까지 버텨요. CPU 70%까지만 쓰려면 서버는 최소 몇 대?`, unit: '대', ans, tol: 1.35,
        how: `한 대가 안전하게 받는 양 = ${c} × 0.7 = ${c * 0.7}건/초.<br>${n(p)} ÷ ${c * 0.7} = ${(p / (c * 0.7)).toFixed(1)} → 올림해서 <b>${ans}대</b>. 한 대가 꺼져도 버티려면 여기에 한 대를 더해요.` }; }
  ]
},
{
  id: 'calc-pool', title: '동시 요청과 커넥션 풀 계산', sec: 'perf', level: '중급', min: 4, lessons: ['conn-pool', 'k6', 'cache-aside', 'resilience'],
  card: '초당 요청 × 응답 시간 = 동시에 처리 중인 요청. 이 식 하나로 스레드 수, 풀 크기, 최대 처리량을 어림해요.',
  tips: [['동시 처리 수', '초당 요청 × 응답 시간(초)'], ['최대 처리량', '동시 처리 수 ÷ 응답 시간(초)'], ['100ms', '0.1초'], ['Tomcat 기본 스레드', '200개'], ['HikariCP 기본 풀', '10개']],
  qs: [
    () => { const r = pick([100, 200, 500]), t = pick([50, 100, 200, 400]); const ans = r * t / 1000;
      return { q: `API에 초당 <b>${r}건</b>이 오고 평균 응답 시간은 <b>${t}ms</b>예요. 어느 순간이든 서버 안에서 처리 중인 요청은 평균 몇 개일까요?`, unit: '개', ans,
        how: `동시 처리 수 = 초당 요청 × 응답 시간 = ${r} × ${t / 1000}초 = <b>${n(ans)}</b>개.<br>이걸 리틀의 법칙이라고 해요. 스레드나 커넥션이 이보다 적으면 요청이 줄을 서기 시작해요.` }; },
    () => { const r = pick([200, 500, 1000]), m = pick([5, 10, 20, 40]); const ans = r * m / 1000;
      return { q: `초당 <b>${n(r)}건</b>의 요청이 각각 DB 커넥션을 <b>${m}ms</b>씩 써요. 커넥션은 평균 몇 개가 동시에 쓰일까요?`, unit: '개', ans,
        how: `${n(r)} × ${m / 1000}초 = <b>${n(ans)}</b>개.<br>풀 크기가 이보다 작으면 커넥션을 기다리는 대기가 생겨요. 순간적으로 몰리는 걸 생각해 평균의 1.5~2배 여유를 둬요.` }; },
    () => { const p = pick([10, 20, 30]), m = pick([5, 10, 20, 50]); const ans = p * 1000 / m;
      return { q: `커넥션 풀이 <b>${p}개</b>이고, 쿼리 하나가 커넥션을 <b>${m}ms</b> 잡아요. 이 DB 경로로 처리할 수 있는 최대 초당 요청 수는?`, unit: '요청/초', ans,
        how: `커넥션 하나가 1초에 처리하는 요청 = 1000 ÷ ${m} = ${n(1000 / m)}건.<br>× ${p}개 = <b>${n(ans)}</b>건/초. 더 받으려면 풀을 키우기 전에 쿼리를 빠르게(인덱스) 만드는 게 먼저예요.` }; },
    () => { const t = pick([100, 250, 500, 1000]); const ans = 200 * 1000 / t;
      return { q: `Tomcat 스레드는 기본값 <b>200개</b>이고, 외부 결제 API가 느려져 응답 시간이 <b>${n(t)}ms</b>가 됐어요. 이 서버가 받을 수 있는 최대 초당 요청 수는?`, unit: '요청/초', ans,
        how: `스레드 하나가 1초에 처리 = 1000 ÷ ${n(t)} = ${1000 / t}건.<br>× 200 = <b>${n(ans)}</b>건/초. 응답이 느려지면 CPU는 한가해도 스레드가 모자라 요청이 쌓여요. 그래서 외부 호출에는 타임아웃이 꼭 필요해요.` }; },
    () => { const h = pick([80, 90, 95, 99]), d = pick([20, 50, 100]); const ans = h / 100 * 1 + (1 - h / 100) * d;
      return { q: `캐시 적중률이 <b>${h}%</b>예요. 캐시(Redis)에서 꺼내면 <b>1ms</b>, 못 찾아 DB로 가면 <b>${d}ms</b>가 걸려요. 평균 응답 시간은 몇 ms?`, unit: 'ms', ans, tol: 1.3,
        how: `${h}% × 1ms + ${100 - h}% × ${d}ms = ${(h / 100).toFixed(2)} + ${((100 - h) / 100 * d).toFixed(1)} ≈ <b>${ans.toFixed(1)}</b>ms.<br>적중률이 90%에서 99%로 오르면 DB로 가는 요청이 10분의 1이 돼요. 마지막 몇 %가 크게 효과를 내는 이유예요.` }; }
  ]
},
{
  id: 'calc-bigo', title: '이 코드, 1초 안에 돌까?', sec: 'algo', level: '입문', min: 4, lessons: ['big-o', 'binary-search', 'hash-table', 'backtracking'],
  card: '"1초에 약 1억 번"이라는 어림값으로 입력 크기와 시간 복잡도만 보고 실행 시간을 가늠해요. 코딩 테스트에서 풀이를 고를 때 써요.',
  tips: [['1초', '약 1억(10⁸) 번 연산'], ['log₂ 1,000', '≈ 10'], ['log₂ 100만', '≈ 20'], ['log₂ 10억', '≈ 30'], ['2¹⁰', '≈ 1,000']],
  qs: [
    () => { const k = pick([1, 3, 10]), size = k * 1e4; const ans = size * size / 1e8;
      return { q: `n = <b>${n(size)}</b>인 배열에서 이중 반복문(O(n²))으로 모든 쌍을 비교해요. 1초에 1억 번 연산한다면 몇 초 걸릴까요?`, unit: '초', ans,
        how: `n² = ${n(size)}² = ${n(size * size)}번.<br>÷ 1억 = <b>${n(ans)}</b>초. ${ans > 1 ? '제한 시간이 1초라면 O(n log n)이나 O(n) 풀이를 찾아야 해요.' : '이 크기라면 O(n²)도 아슬아슬하게 통과해요.'}` }; },
    () => { const size = pick([1e5, 1e6, 1e7]); const ans = size * Math.round(Math.log2(size));
      return { q: `n = <b>${n(size)}</b>개를 정렬해요(O(n log n)). 대략 몇 번 연산할까요?`, unit: '번', ans,
        how: `log₂ ${n(size)} ≈ ${Math.round(Math.log2(size))}.<br>${n(size)} × ${Math.round(Math.log2(size))} ≈ <b>${n(Math.round(ans))}</b>번. 1억 번이 1초니까 약 ${(ans / 1e8).toFixed(ans < 1e8 ? 2 : 1)}초예요.` }; },
    () => { const size = pick([1e3, 1e6, 1e9]); const ans = Math.ceil(Math.log2(size));
      return { q: `정렬된 <b>${n(size)}</b>개 중에서 이진 탐색으로 값을 찾아요. 최대 몇 번 비교할까요?`, unit: '번', ans, tol: 1.25,
        how: `한 번 비교할 때마다 절반으로 줄어요. 2를 몇 번 곱해야 ${n(size)}을 넘는지 = log₂ ${n(size)} ≈ <b>${ans}</b>번.<br>10억 개도 30번이면 끝나요.` }; },
    () => { const k = pick([20, 25, 30]); const ans = Math.pow(2, k) / 1e8;
      return { q: `원소 <b>${k}개</b>로 만들 수 있는 모든 부분집합을 확인해요(O(2ⁿ)). 1초에 1억 번이면 몇 초 걸릴까요?`, unit: '초', ans,
        how: `2^${k} ≈ ${n(Math.pow(2, k))}.<br>÷ 1억 ≈ <b>${ans < 1 ? ans.toFixed(2) : n(Math.round(ans * 10) / 10)}</b>초. n이 1 늘 때마다 시간이 2배가 돼요. 백트래킹에서 가지치기가 중요한 이유예요.` }; },
    () => { const size = pick([1e4, 1e5, 1e6]); const ans = size / 2;
      return { q: `두 배열(각 <b>${n(size)}</b>개)에 같이 들어 있는 값을 찾아요. 이중 반복문(n²번) 대신 한쪽을 HashSet에 넣고 다른 쪽을 확인하면(약 2n번) 몇 배쯤 빨라질까요?`, unit: '배', ans,
        how: `n² ÷ 2n = n ÷ 2 ≈ <b>${n(size / 2)}</b>배(대략 n배). 입력이 클수록 차이가 커져요.<br>HashSet 조회는 평균 O(1)이라서 가능한 일이에요(해시 테이블 레슨).` }; }
  ]
},
{
  id: 'calc-db', title: 'DB 용량과 복제 지연 계산', sec: 'db', level: '중급', min: 4, lessons: ['index', 'replication', 'conn-pool', 'scale-out'],
  card: '테이블이 몇 년 뒤 얼마나 커질지, 인덱스가 몇 단계로 찾는지, 복제본이 몇 초 뒤처지는지 어림해요. DB 설계와 운영 결정을 숫자로 해 봐요.',
  tips: [['1 GB', '약 10억 바이트'], ['1년', '365일'], ['B+트리 한 노드', '키 수백 개'], ['500² · 500³', '25만 · 1억 2,500만'], ['MySQL 기본 max_connections', '151']],
  qs: [
    () => { const k = pick([1, 5, 10]), b = pick([200, 500, 1000]), y = pick([1, 3]); const ans = k * 1e4 * b * 365 * y / 1e9;
      return { q: `하루에 주문이 <b>${k}만 건</b> 쌓이고 한 행은 평균 <b>${b}바이트</b>예요. <b>${y}년</b> 뒤 orders 테이블 데이터는 약 몇 GB일까요? (인덱스 제외)`, unit: 'GB', ans,
        how: `${k}만 × ${b}B = 하루 ${n(k * 1e4 * b / 1e6)}MB.<br>× 365일 × ${y}년 = <b>${n(Math.round(ans * 10) / 10)}</b>GB. 인덱스까지 더하면 보통 1.5~2배를 잡아요. 이 숫자로 디스크와 백업 시간, 오래된 데이터를 따로 옮길지 정해요.` }; },
    () => { const r = pick([1e6, 1e8, 1e9]); const ans = Math.ceil(Math.log(r) / Math.log(500));
      return { q: `B+트리 인덱스 한 노드(페이지)에 키가 약 <b>500개</b> 들어가요. 행이 <b>${n(r)}개</b>일 때 인덱스로 한 행을 찾으려면 몇 단계(트리 높이)를 내려가야 할까요?`, unit: '단계', ans, tol: 1.25,
        how: `한 단계 내려갈 때마다 범위가 500분의 1로 줄어요. 500² = 25만, 500³ = 1억 2,500만, 500⁴ = 625억.<br>${n(r)}개는 500의 ${ans}제곱 안에 들어가니 <b>${ans}</b>단계. 위쪽 노드는 메모리에 있어서 실제 디스크 읽기는 한두 번뿐이에요. 행이 1,000배 늘어도 단계는 한 번 정도만 늘어요.` }; },
    () => { const r = pick([1e6, 1e7, 5e7]); const ans = r / 1e6;
      return { q: `인덱스가 없어서 <b>${n(r)}행</b> 테이블을 풀 스캔해요. DB가 초당 약 <b>100만 행</b>을 읽는다면 쿼리 한 번에 몇 초 걸릴까요?`, unit: '초', ans,
        how: `${n(r)} ÷ 100만 = <b>${n(ans)}</b>초.<br>인덱스를 타면 3~4단계만 내려가니 1ms 안팎이에요. 같은 쿼리가 초당 여러 번 오면 풀 스캔은 DB CPU를 그대로 채워 버려요.` }; },
    () => { const w = pick([2000, 4000, 5000]), f = pick([0.5, 0.75, 0.8]), d = pick([60, 120, 300]); const a = w * f, ans = d * (1 - f);
      return { q: `이벤트가 시작되자 주 DB에 초당 <b>${n(w)}건</b>의 쓰기가 <b>${d}초</b> 동안 몰렸어요. 복제본은 초당 <b>${n(a)}건</b>까지만 따라 적용할 수 있어요. 이벤트가 끝난 순간 복제본은 주 DB보다 몇 초 뒤처져 있을까요?`, unit: '초', ans,
        how: `${d}초 동안 복제본이 적용한 양 = ${n(a)} × ${d} = ${n(a * d)}건. 이건 주 DB가 ${n(a * d)} ÷ ${n(w)} = ${n(d * f)}초 동안 쓴 양이에요.<br>그래서 ${d} − ${n(d * f)} = <b>${n(ans)}</b>초 뒤처져요. 그동안 복제본에서 읽으면 방금 낸 주문이 안 보여요. 쓰기 직후의 조회는 주 DB에서 읽고, 복제 지연(Seconds_Behind_Source)을 모니터링해요.` }; },
    () => { const s = pick([3, 5, 10]), p = pick([10, 20, 30]); const ans = s * p;
      return { q: `앱 서버 <b>${s}대</b>가 각각 커넥션 풀 <b>${p}개</b>로 같은 MySQL에 붙어요. 모두 차면 DB 연결은 몇 개일까요? (MySQL 기본 max_connections는 151)`, unit: '개', ans, tol: 1.25,
        how: `${s} × ${p} = <b>${ans}</b>개. ${ans > 151 ? '기본 한도 151을 넘어서 일부 서버는 "Too many connections"로 연결하지 못해요.' : '기본 한도 151 안이지만, 배포 중 새 서버와 옛 서버가 잠깐 함께 떠 있으면 두 배가 될 수 있어요.'}<br>서버를 늘릴 때는 풀 크기 × 서버 수가 DB 한도와 DB가 감당할 동시 쿼리 수 안에 드는지 같이 봐요.` }; }
  ]
}
];
})();
