/* 알고 보면 · 실험실 장애 해결 시나리오 데이터
   형식
   id, title, sec(섹션 id, curriculum.js), level, min(분), card(목록 설명), alert(알림 문구), when(시각)
   metrics: [[이름, 장애 중 값, 해결 후 값]]
   N, LINKS: 그림 (draw.js 노드 형식), bad: 문제 노드, noteBad/noteOk: {노드: 꼬리표}
   checks: [{q: 확인할 곳, a: 찾은 것(HTML), key: 핵심 단서 여부}]
   causes / fixes: [{t: 선택지, ok 또는 v('best'|'part'|'bad'), why: 해설}]
   wrap: 정리 문단, prevent: 재발 방지, lessons: 관련 레슨 id
   수치는 모두 학습용 예시예요. */
window.LAB = [
{
  id: 'deploy-502', title: '배포 직후 502', sec: 'ops', level: '입문', min: 6,
  card: '배포 버튼을 누르고 1분 동안 사용자 화면에 502가 쏟아져요. 서버도 DB도 멀쩡한데 왜일까요?',
  when: '수요일 14:02', alert: '[알림] shop-web 5xx 비율 18% (기준 1%) · 14:02 배포 직후부터',
  metrics: [['5xx 비율', '18%', '0%'], ['배포 중 실패 요청', '1,240건', '0건'], ['배포 시간', '40초', '1분 10초']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    lb: { x: 300, y: 250, label: '로드\n밸런서', sub: 'Nginx', k: 'server', tone: 'orange', icon: 'split' },
    v1: { x: 500, y: 135, label: '서버 v1', sub: '이전 버전', k: 'server', tone: 'blue', icon: 'server' },
    v2: { x: 500, y: 365, label: '서버 v2', sub: '새 버전', k: 'server', tone: 'green', icon: 'server' },
    db: { x: 700, y: 250, label: 'DB', k: 'db' }
  },
  LINKS: [['user', 'lb'], ['lb', 'v1'], ['lb', 'v2'], ['v1', 'db'], ['v2', 'db']],
  bad: ['lb', 'v2'], noteBad: { lb: '502 Bad Gateway', v2: '아직 기동 중…' }, noteOk: { lb: '준비된 서버로만', v2: 'readiness ✓' },
  checks: [
    { q: 'Nginx 에러 로그', key: true, a: '<pre>14:02:03 [error] connect() failed (111: Connection refused)\n  while connecting to upstream, upstream: "http://10.0.1.12:8080"\n… (14:02:41까지 1,240줄)</pre>새 서버 주소로 연결을 시도했지만 <b>포트가 아직 열려 있지 않아</b> 거절당했어요.' },
    { q: '서버 v2 애플리케이션 로그', key: true, a: '<pre>14:02:02 Starting ShopApplication\n14:02:40 Started ShopApplication in 38.2 seconds</pre>새 버전이 요청을 받을 준비가 되기까지 <b>약 38초</b>가 걸렸어요. 502가 멈춘 시각(14:02:41)과 거의 같아요.' },
    { q: '배포 스크립트', key: true, a: '<pre>docker stop app-v1\ndocker run -d --name app-v2 shop:2.4.0\nsed -i "s/10.0.1.11/10.0.1.12/" upstream.conf\nnginx -s reload</pre>이전 서버를 <b>먼저 끄고</b>, 새 서버를 띄우자마자 <b>바로 트래픽을 넘겨요</b>. 준비됐는지 확인하는 단계가 없어요.' },
    { q: 'DB 지표', a: 'CPU 21%, 연결 수 32, 느린 쿼리 0건. 배포 전후로 차이가 없어요. <b>DB는 이번 문제와 관련이 없어 보여요.</b>' }
  ],
  causes: [
    { t: '새 서버가 요청을 받을 준비가 되기 전에 트래픽을 넘겼고, 이전 서버는 이미 꺼져 있었다', ok: true, why: '맞아요. 프로세스가 "떴다"와 "요청을 받을 준비가 됐다"는 달라요. 그 사이 38초 동안 Nginx가 보낼 곳이 없어서 502를 돌려줬어요.' },
    { t: 'Nginx 설정 파일에 오타가 있다', why: '설정이 틀렸다면 38초 뒤에도 계속 실패했을 거예요. 이번엔 새 서버가 뜬 순간 저절로 회복됐어요.' },
    { t: 'DB가 배포 순간 과부하였다', why: 'DB 지표는 배포 전후로 같았어요. 그리고 Nginx 로그는 DB가 아니라 앱 서버 연결이 거절됐다고 말해요.' },
    { t: '새 버전 코드에 버그가 있다', why: '버그라면 기동이 끝난 뒤에도 오류가 남아야 해요. 14:02:41 이후로는 정상 응답이에요.' }
  ],
  fixes: [
    { t: '헬스 체크(readiness)를 통과한 서버로만 트래픽을 넘기고, 이전 서버는 전환 뒤 하던 요청을 마치고 내려가게(우아한 종료) 한다', v: 'best', why: '들어올 때는 헬스 체크, 나갈 때는 우아한 종료. 무중단 배포의 양쪽 문을 모두 닫았어요. 배포 시간은 조금 늘지만 실패 요청은 0건이 돼요.' },
    { t: '새 서버를 띄우고 60초 기다린 뒤 전환한다', v: 'part', why: '이번엔 통할 수 있지만, 기동이 60초보다 오래 걸리는 날엔 같은 장애가 나요. 시간이 아니라 "준비됐다는 신호"로 판단해야 해요.' },
    { t: '배포를 사용자가 적은 새벽에만 한다', v: 'part', why: '피해를 받는 사람 수만 줄어요. 502는 그대로 나고, 급한 수정도 새벽까지 미뤄야 해요.' },
    { t: 'Nginx의 upstream 타임아웃을 60초로 늘린다', v: 'bad', why: 'Connection refused는 기다릴 것도 없이 즉시 실패예요. 타임아웃을 늘려도 막을 수 없고, 다른 장애 때는 사용자를 오래 붙잡아 두게 돼요.' }
  ],
  wrap: '502의 정체는 "보낼 곳이 없다"였어요. 서버가 켜지는 순간과 준비되는 순간 사이의 틈, 그리고 이전 서버를 너무 일찍 끈 순서가 합쳐진 장애예요.',
  prevent: ['배포 스크립트에 readiness 확인 단계 넣기 (예: /actuator/health/readiness)', '이전 버전은 트래픽 전환 뒤 종료, 종료 신호를 받으면 새 요청 거절 후 진행 중 요청 마무리', '배포 시각에 5xx 비율 알림이 바로 오게 걸어 두기'],
  lessons: ['zero-downtime', 'cicd', 'monitoring']
},
{
  id: 'pool-exhaust', title: 'DB는 멀쩡한데 API가 전부 500', sec: 'data', level: '중급', min: 7,
  card: 'DB CPU는 12%로 한가한데 주문 API가 30초씩 멈췄다가 500을 내요. 범인은 DB가 아니라 다른 곳에 있어요.',
  when: '금요일 19:40', alert: '[알림] order-api 오류율 92% · 응답 시간 p95 30.0초',
  metrics: [['API 오류율', '92%', '0.1%'], ['사용 중 연결', '10/10', '3/10'], ['연결 대기 요청', '87', '0'], ['DB CPU', '12%', '14%']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 250, label: '주문 API', sub: 'Spring', k: 'server', tone: 'blue', icon: 'server' },
    pool: { x: 500, y: 365, label: '커넥션 풀', sub: '최대 10개', k: 'store', tone: 'amber', icon: 'queue' },
    db: { x: 700, y: 250, label: '주문 DB', k: 'db' },
    pay: { x: 500, y: 135, label: '결제사 API', sub: '외부 서비스', k: 'server', tone: 'coral', icon: 'api' }
  },
  LINKS: [['user', 'app'], ['app', 'pool'], ['pool', 'db'], ['app', 'pay']],
  bad: ['pool', 'pay'], noteBad: { pool: '10/10 · 대기 87', pay: '응답 8초' }, noteOk: { pool: '3/10 · 대기 0', pay: '3초 넘으면 끊기' },
  checks: [
    { q: '주문 API 로그', key: true, a: '<pre>HikariPool-1 - Connection is not available,\n  request timed out after 30000ms.</pre>DB 연결을 빌리려고 <b>30초를 기다리다 포기</b>했어요. 연결 10개가 모두 누군가에게 빌려 간 상태예요.' },
    { q: '커넥션 풀 지표', a: '<pre>hikaricp_connections_active   10\nhikaricp_connections_pending  87</pre>10개가 모두 사용 중이고 87개 요청이 줄을 서 있어요. 그런데 <b>누가 왜 오래 쥐고 있는지</b>는 아직 몰라요.' },
    { q: 'DB 실행 중 연결', key: true, a: '<pre>Id   Command  Time  State\n412  Sleep    8     (트랜잭션 열림)\n413  Sleep    7     (트랜잭션 열림)\n… 10개 모두 같음</pre>DB는 일을 하고 있지 않아요. 연결이 <b>트랜잭션을 연 채로 놀고</b> 있어요.' },
    { q: '스레드 덤프', key: true, a: '<pre>"http-nio-8080-exec-7" WAITING\n  at PaymentClient.approve(PaymentClient.java:42)\n  at OrderService.placeOrder(OrderService.java:88)  @Transactional</pre>트랜잭션 안에서 <b>결제사 API 응답을 기다리고</b> 있어요. 결제사 응답은 평소 0.3초인데 지금은 8초예요.' }
  ],
  causes: [
    { t: '트랜잭션(=DB 연결)을 쥔 채로 느려진 결제사 API를 기다려서 연결이 바닥났다', ok: true, why: '맞아요. 결제사가 느려지자 연결 하나를 8초씩 붙잡게 됐고, 10개가 금방 바닥났어요. DB는 한가한데 연결만 없는 상태예요.' },
    { t: 'DB가 느려서 쿼리가 오래 걸린다', why: 'DB CPU는 12%이고 연결은 전부 Sleep 상태예요. DB는 일을 기다리는 쪽이에요.' },
    { t: '커넥션 풀 크기(10)가 너무 작다', why: '크기를 키우면 잠시 버티지만, 결제사가 느린 동안엔 더 큰 풀도 똑같이 바닥나요. 원인이 아니라 결과예요.' },
    { t: '평소보다 사용자가 몰렸다', why: '요청 수는 평소 금요일 저녁과 같아요. 같은 양인데 연결을 쥐는 시간이 25배 길어진 거예요.' }
  ],
  fixes: [
    { t: '결제사 호출을 트랜잭션 밖으로 빼고, 외부 호출에 짧은 타임아웃(예: 3초)을 건다', v: 'best', why: 'DB 연결은 DB 일을 할 때만 쥐어요. 외부가 느려져도 연결은 금방 반납되고, 결제사 장애가 우리 서비스 전체 장애로 번지지 않아요.' },
    { t: '커넥션 풀 크기를 10에서 50으로 늘린다', v: 'part', why: '버티는 시간만 조금 늘어요. 결제사가 계속 느리면 50개도 바닥나고, DB 최대 연결 수까지 압박해요.' },
    { t: '연결 대기 시간(connectionTimeout)을 30초에서 120초로 늘린다', v: 'bad', why: '500이 나는 시점만 늦어져요. 사용자는 2분을 기다린 뒤 똑같이 실패해요.' },
    { t: '주문 API 서버를 2대 더 늘린다', v: 'bad', why: '서버마다 풀이 따로 있어서 잠시 나아 보이지만, 늘어난 서버도 같은 이유로 바닥나요. DB 연결 수만 늘어나요.' }
  ],
  wrap: '"DB 연결 부족"이라는 증상은 DB가 아니라 연결을 오래 쥔 코드 때문인 경우가 많아요. 트랜잭션 안의 외부 호출은 바깥 서비스의 지연을 우리 연결 풀로 끌고 들어와요.',
  prevent: ['@Transactional 안에서 외부 API·메일·파일 업로드 호출하지 않기', '모든 외부 호출에 연결·응답 타임아웃 걸기', '커넥션 풀 active·pending 지표에 알림 걸기'],
  lessons: ['conn-pool', 'isolation', 'monitoring']
},
{
  id: 'oversell', title: '타임딜 재고 초과 판매', sec: 'conc', level: '입문~중급', min: 6,
  card: '재고 100개 타임딜이 끝났는데 주문은 113건. 에러 로그는 한 줄도 없어요. 13개는 어디서 왔을까요?',
  when: '월요일 12:00', alert: '[CS 문의] "주문 완료됐는데 품절이라고 취소됐어요" 13건',
  metrics: [['준비한 재고', '100개', '100개'], ['완료된 주문', '113건', '100건'], ['초과 판매', '13건', '0건']],
  N: {
    user: { x: 120, y: 365, label: '타임딜 참가자', k: 'crowd' },
    app: { x: 320, y: 250, label: '주문 서버', sub: '재고 차감', k: 'server', tone: 'blue', icon: 'server', count: 4 },
    db: { x: 520, y: 365, label: '상품 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'db']],
  bad: ['app'], noteBad: { app: 'stock=37 을 동시에 읽음', db: '주문 113 > 재고 100' }, noteOk: { app: '조건부 UPDATE', db: '주문 100 = 재고 100' },
  checks: [
    { q: '주문 집계', a: '재고 100개 상품의 결제 완료 주문 113건. <b>주문자는 113명 모두 다른 사람</b>이에요. 한 사람이 여러 번 누른 건 아니에요.' },
    { q: '재고 차감 코드', key: true, a: '<pre>Product p = productRepo.findById(id);\nif (p.getStock() > 0) {\n    p.setStock(p.getStock() - 1);\n    productRepo.save(p);\n}</pre>읽고, 애플리케이션에서 계산하고, 다시 저장해요. <b>읽기와 쓰기 사이에 틈</b>이 있어요.' },
    { q: 'DB 쿼리 로그', key: true, a: '<pre>12:00:01.214 SELECT … WHERE id=7  → stock=37\n12:00:01.215 SELECT … WHERE id=7  → stock=37\n12:00:01.215 SELECT … WHERE id=7  → stock=37\n12:00:01.231 UPDATE … SET stock=36 WHERE id=7\n12:00:01.232 UPDATE … SET stock=36 WHERE id=7</pre>세 요청이 <b>같은 37을 읽고</b> 각자 36을 저장했어요. 재고는 1개만 줄었는데 주문은 3건이에요.' },
    { q: '서버 지표', a: 'CPU 58%, 에러 0건, 응답 시간 정상. <b>서버는 아무 문제 없다고 생각하고 있어요.</b> 그래서 알림도 안 왔어요.' }
  ],
  causes: [
    { t: '여러 요청이 같은 재고 값을 읽고 각자 계산해 저장해서, 차감이 서로 덮어써졌다 (Lost Update)', ok: true, why: '맞아요. 읽기와 쓰기 사이의 틈에 다른 요청이 끼어들었어요. 에러 없이 조용히 숫자가 틀어지는 게 이 문제의 무서운 점이에요.' },
    { t: '한 사용자가 결제 버튼을 여러 번 눌렀다', why: '주문자 113명이 모두 달라요. 중복 클릭도 막아야 하지만, 이번 원인은 아니에요.' },
    { t: '재고를 캐시에서 읽어서 오래된 값을 봤다', why: '코드는 매번 DB에서 읽고 있어요. 캐시가 없어도 같은 시각에 읽으면 같은 값을 봐요.' },
    { t: 'DB가 UPDATE를 일부 빠뜨렸다', why: 'UPDATE는 모두 성공했어요. 다만 전부 "36으로 바꿔"였을 뿐이에요. DB는 시킨 대로 했어요.' }
  ],
  fixes: [
    { t: '확인과 차감을 SQL 한 문장으로: UPDATE … SET stock = stock - 1 WHERE id = ? AND stock > 0, 바뀐 행이 0이면 품절 처리', v: 'best', why: 'DB가 행을 잠근 채 조건 확인과 차감을 한 번에 해요. 틈이 없으니 몇 대의 서버가 동시에 보내도 재고를 넘지 않아요.' },
    { t: '재고 차감 메서드에 synchronized를 붙인다', v: 'part', why: '서버 한 대 안에서는 줄을 세우지만, 주문 서버는 4대예요. 다른 서버의 요청끼리는 여전히 겹쳐요.' },
    { t: '저장 직전에 재고를 한 번 더 확인한다', v: 'bad', why: '틈이 조금 좁아질 뿐 사라지지 않아요. 확인과 저장 사이는 여전히 따로따로예요.' },
    { t: '주문 뒤 재고가 음수가 되면 취소 문자를 보낸다', v: 'bad', why: '지금 일어난 일 그대로예요. 사과 문자가 자동화될 뿐 초과 판매는 막지 못해요.' }
  ],
  wrap: '에러 없이 숫자만 틀리는 장애는 알림으로 잡히지 않아요. "읽고 → 계산하고 → 저장"하는 코드가 동시에 실행될 수 있다면, 그 틈을 DB나 Redis의 원자적 연산으로 없애야 해요.',
  prevent: ['재고·포인트·정원처럼 줄어드는 값은 조건부 UPDATE나 원자적 연산으로', '동시 요청 테스트(k6 등)로 "재고 = 주문 수"를 검증', '불변식(재고 ≥ 0, 주문 수 ≤ 재고) 위반을 감시하는 지표'],
  lessons: ['seonchaksun', 'atomic-mvcc', 'redis-lua', 'k6']
},
{
  id: 'stampede', title: '정각마다 DB CPU 100%', sec: 'perf', level: '중급', min: 6,
  card: '매시 정각이 되면 1~2초 동안 DB CPU가 100%로 치솟고 메인 페이지가 멈춰요. 그 외 시간엔 아주 평화로워요.',
  when: '매시 00분', alert: '[알림] main-db CPU 100% · 메인 페이지 p95 4.8초 (매시 정각 반복)',
  metrics: [['정각 DB CPU', '100%', '32%'], ['정각 메인 p95', '4.8초', '120ms'], ['정각 같은 쿼리 수', '340건/초', '1건']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 250, label: '앱 서버', sub: '메인 페이지', k: 'server', tone: 'blue', icon: 'server' },
    cache: { x: 500, y: 135, label: '캐시', sub: 'Redis', k: 'redis', tone: 'coral', icon: 'bolt' },
    db: { x: 500, y: 365, label: '상품 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'cache'], ['app', 'db']],
  bad: ['cache', 'db'], noteBad: { cache: '정각에 만료', db: '같은 쿼리 340건' }, noteOk: { cache: '한 요청만 갱신', db: '쿼리 1건' },
  checks: [
    { q: 'DB CPU 그래프', a: '평소 25~30%, <b>매시 00분 00초~02초에만 100%</b>. 정확히 한 시간 간격이에요.' },
    { q: '느린 쿼리 로그', key: true, a: '<pre>12:00:00.4  SELECT … FROM product … ORDER BY sales DESC LIMIT 20\n× 340건 (평소엔 시간당 1건, 각 80ms)</pre><b>같은 쿼리가 한꺼번에 340번</b> 실행됐어요. 하나하나는 빠른 쿼리예요.' },
    { q: '캐시 키 설정', key: true, a: '<pre>key: main:best-products\nTTL: 3600초 (정각에 갱신된 뒤 다음 정각에 만료)</pre>메인 페이지 인기 상품 목록이 <b>정각마다 사라져요</b>.' },
    { q: '예약 작업 목록', a: '정각에 실행되는 배치 작업은 없어요. 새벽 3시 정산 작업 하나뿐이에요. <b>배치는 범인이 아니에요.</b>' }
  ],
  causes: [
    { t: '인기 캐시 키가 만료되는 순간 몰린 요청이 모두 캐시 미스가 나서 동시에 DB로 갔다 (캐시 스탬피드)', ok: true, why: '맞아요. 캐시가 막아 주던 340개의 요청이 만료 순간 한꺼번에 DB로 쏟아졌어요. 모두 같은 결과를 각자 다시 계산한 거예요.' },
    { t: '정각에 도는 배치 작업이 DB를 점유한다', why: '정각 배치는 없어요. 그리고 느린 쿼리 로그의 주인공은 메인 페이지 쿼리예요.' },
    { t: '인기 상품 쿼리에 인덱스가 없다', why: '평소 한 번 실행에 80ms면 충분히 빨라요. 문제는 속도가 아니라 동시에 340번 실행된 거예요.' },
    { t: 'Redis 서버가 정각마다 재시작된다', why: 'Redis는 계속 살아 있었어요. 키 하나가 정해진 시간에 만료됐을 뿐이에요.' }
  ],
  fixes: [
    { t: '만료된 키는 한 요청만 DB에서 다시 채우고(락), 나머지는 잠깐 기다리거나 직전 값을 쓴다. TTL에 무작위 지터도 더한다', v: 'best', why: '같은 계산은 한 번만 해요. 지터를 더하면 여러 키가 같은 순간에 만료되는 것도 피할 수 있어요.' },
    { t: 'TTL을 1시간에서 24시간으로 늘린다', v: 'part', why: '폭주가 하루 한 번으로 줄 뿐 만료 순간은 똑같이 위험해요. 인기 상품이 하루 동안 갱신되지 않는 문제도 생겨요.' },
    { t: 'DB 서버 사양을 두 배로 올린다', v: 'part', why: '버틸 수는 있지만 비용이 크고, 트래픽이 늘면 다시 같은 일이 생겨요. 340번 중 339번은 필요 없는 계산이에요.' },
    { t: '캐시를 끄고 매번 DB에서 읽는다', v: 'bad', why: '정각의 폭주가 하루 종일 이어지는 셈이에요. 캐시가 DB를 지켜 주고 있었다는 걸 보여 줄 뿐이에요.' }
  ],
  wrap: '캐시가 DB를 지켜 주는 만큼, 캐시가 비는 순간이 가장 위험해요. 만료 자체가 아니라 "만료 순간에 모두가 동시에 다시 계산하는 것"이 문제예요.',
  prevent: ['인기 키는 갱신을 한 요청에게만 맡기기 (락 또는 미리 갱신)', 'TTL에 무작위 지터를 더해 만료 시각 흩어 두기', '캐시 적중률과 DB 쿼리 수를 같은 대시보드에서 보기'],
  lessons: ['cache-aside', 'redis', 'monitoring']
},
{
  id: 'n-plus-one', title: '주문 목록만 유독 느려요', sec: 'data', level: '입문~중급', min: 5,
  card: '다른 화면은 다 빠른데 주문 목록만 2.4초. 느린 쿼리는 하나도 없어요. 그런데 왜 느릴까요?',
  when: '화요일 10:15', alert: '[문의] "주문 내역 들어갈 때마다 한참 걸려요" · GET /orders p95 2.4초',
  metrics: [['응답 시간', '2.4초', '180ms'], ['실행된 SQL', '101개', '2개'], ['가장 느린 쿼리', '5ms', '9ms']],
  N: {
    me: { x: 140, y: 360, label: '성준', k: 'person' },
    app: { x: 340, y: 245, label: '주문 API', sub: 'JPA', k: 'server', tone: 'blue', icon: 'server' },
    db: { x: 540, y: 360, label: '주문 DB', k: 'db' }
  },
  LINKS: [['me', 'app'], ['app', 'db']],
  bad: ['app'], noteBad: { app: 'SQL 101번', db: '한 번에 3~5ms' }, noteOk: { app: 'SQL 2번', db: 'IN (…100개)' },
  checks: [
    { q: 'APM 트레이스', key: true, a: '<pre>GET /orders            2,410ms\n├ SQL × 101            2,060ms\n└ JSON 변환              90ms</pre>시간 대부분이 SQL이에요. 그런데 <b>쿼리가 101개</b>예요.' },
    { q: 'SQL 로그', key: true, a: '<pre>select * from orders where user_id=? limit 100\nselect * from order_item where order_id=?   -- 1\nselect * from order_item where order_id=?   -- 2\n…\nselect * from order_item where order_id=?   -- 100</pre>목록 1번, 그리고 <b>주문마다 상품을 1번씩</b> 따로 불러요.' },
    { q: '엔티티와 화면 코드', key: true, a: '<pre>@OneToMany(mappedBy = "order", fetch = LAZY)\nList&lt;OrderItem&gt; items;\n\norders.forEach(o -&gt; dto.add(o.getItems().size()));</pre>지연 로딩이라 <b>items에 처음 접근할 때마다</b> 쿼리가 나가요.' },
    { q: 'DB 느린 쿼리 로그', a: '1초 넘는 쿼리 0건. 각 쿼리는 <b>3~5ms</b>로 빨라요. 쿼리 하나하나는 문제가 없어요.' }
  ],
  causes: [
    { t: '목록 1번 + 주문마다 연관 데이터를 1번씩 조회하는 N+1 쿼리가 생겼다', ok: true, why: '맞아요. 빠른 쿼리도 101번이면 왕복 시간이 쌓여요. 주문이 많은 사용자일수록 더 느려져요.' },
    { t: 'order_item 테이블에 인덱스가 없다', why: '각 쿼리가 3~5ms로 빨라요. 인덱스가 없었다면 쿼리 하나하나가 느렸을 거예요.' },
    { t: '커넥션 풀이 부족하다', why: '연결 대기 시간은 0이에요. 하나의 연결로 101번 왕복하느라 느린 거예요.' },
    { t: 'JSON 변환이 느리다', why: '트레이스에서 JSON 변환은 90ms뿐이에요. 대부분은 SQL 시간이에요.' }
  ],
  fixes: [
    { t: '연관 데이터를 한 번에 가져온다: IN 묶음 조회(default_batch_fetch_size) 또는 fetch join', v: 'best', why: '101번이 2번으로 줄어요. 목록에 페이지가 있다면 컬렉션 fetch join은 페이징이 메모리에서 일어나니, IN 묶음 조회가 더 안전해요.' },
    { t: '주문 목록 응답을 캐시에 넣는다', v: 'part', why: '두 번째부터는 빨라지지만 처음 열 때, 주문이 바뀐 직후에는 그대로 느려요. 쿼리 101번은 남아 있어요.' },
    { t: 'items 연관을 즉시 로딩(EAGER)으로 바꾼다', v: 'bad', why: '목록을 JPQL로 조회하면 EAGER도 주문마다 따로 불러서 N+1이 그대로예요. 게다가 items가 필요 없는 화면에서도 항상 불러와요.' },
    { t: 'DB 서버를 더 좋은 사양으로 바꾼다', v: 'bad', why: 'DB는 이미 빠르게 답하고 있어요. 줄여야 하는 건 왕복 횟수예요.' }
  ],
  wrap: '느린 쿼리가 없는데 느린 화면은 "쿼리 개수"를 의심해 보세요. ORM의 지연 로딩은 코드에서 보이지 않는 쿼리를 만들어요.',
  prevent: ['개발 중 요청마다 실행된 SQL 개수를 로그로 보기', 'default_batch_fetch_size 기본값 정해 두기', '목록 API 테스트에 "쿼리 수 ≤ N" 검사 넣기'],
  lessons: ['n-plus-one', 'index', 'conn-pool']
},
{
  id: 'cors-preflight', title: '브라우저에서만 API가 막혀요', sec: 'auth', level: '입문', min: 5,
  card: 'curl로는 200이 오는데 화면에서 장바구니 담기만 누르면 실패해요. 어제까지는 잘 됐어요.',
  when: '목요일 16:30', alert: '[QA] 장바구니 담기 실패 · 콘솔에 빨간 CORS 오류 (어제 배포 이후)',
  metrics: [['화면에서 담기', '실패', '성공'], ['OPTIONS 응답', '403', '204'], ['curl 호출', '200', '200']],
  N: {
    me: { x: 100, y: 365, label: '성준', k: 'person' },
    web: { x: 300, y: 250, label: '브라우저', sub: 'shop.example', k: 'laptop' },
    front: { x: 500, y: 135, label: '프론트 서버', sub: 'shop.example', k: 'server', tone: 'cream', icon: 'globe' },
    api: { x: 500, y: 365, label: '장바구니 API', sub: 'api.shop.example', k: 'server', tone: 'blue', icon: 'api' }
  },
  LINKS: [['me', 'web'], ['web', 'front'], ['web', 'api']],
  bad: ['api'], noteBad: { api: 'OPTIONS → 403', web: 'CORS 차단' }, noteOk: { api: 'OPTIONS → 204', web: '허락 확인 ✓' },
  checks: [
    { q: '브라우저 콘솔', key: true, a: '<pre>Access to fetch at \'https://api.shop.example/cart\'\nfrom origin \'https://shop.example\' has been blocked by CORS policy:\nResponse to preflight request doesn\'t pass access control check</pre>진짜 요청이 아니라 <b>먼저 물어보는 요청(preflight)</b>에서 막혔어요.' },
    { q: '개발자 도구 네트워크 탭', key: true, a: '<pre>OPTIONS /cart   403   (Access-Control-Allow-Origin 없음)\nPOST    /cart   (보내지 않음)</pre>OPTIONS가 <b>403</b>을 받았고 허락 헤더도 없어서, 브라우저가 POST를 <b>아예 보내지 않았어요</b>.' },
    { q: '어제 배포 내용', key: true, a: '<pre>+ JwtAuthFilter 추가: Authorization 헤더 없으면 403</pre>모든 요청에 토큰을 요구하는 필터가 생겼어요. 그런데 브라우저의 <b>OPTIONS 요청에는 토큰이 붙지 않아요</b>.' },
    { q: 'curl로 직접 호출', a: '<pre>curl -X POST https://api.shop.example/cart -H "Authorization: Bearer …"\n→ 200 OK</pre>서버는 잘 살아 있어요. curl은 <b>CORS 검사를 하지 않아서</b> 성공해요.' }
  ],
  causes: [
    { t: '새로 넣은 인증 필터가 preflight(OPTIONS)까지 막아 허락 헤더 없이 403을 돌려줬다', ok: true, why: '맞아요. 브라우저는 OPTIONS에 토큰을 붙이지 않아요. 인증 필터가 CORS 처리보다 먼저 막아 버려서, 브라우저는 "허락받지 못했다"고 판단했어요.' },
    { t: 'API 서버가 다운됐다', why: 'curl로는 200이 와요. 서버는 살아 있고, 브라우저만 막고 있어요.' },
    { t: '프론트 코드의 API 주소가 틀렸다', why: '콘솔에 찍힌 주소가 정확히 api.shop.example/cart예요. 주소가 틀렸다면 404나 연결 실패가 났을 거예요.' },
    { t: '로그인 쿠키가 만료됐다', why: '만료됐다면 진짜 요청이 401을 받았을 거예요. 이번엔 진짜 요청이 출발조차 못 했어요.' }
  ],
  fixes: [
    { t: 'CORS 처리를 인증 필터보다 앞에 두고 OPTIONS는 인증 없이 통과시킨다. 허용 출처는 https://shop.example로 정확히 적는다', v: 'best', why: '브라우저가 묻는 질문(preflight)에는 허락 헤더로 답하고, 진짜 요청에서 토큰을 검사해요. 역할 순서를 바로잡았어요.' },
    { t: '프론트 서버에 프록시를 두어 API를 같은 출처로 부른다', v: 'part', why: '동작은 하지만 필터 순서 문제는 그대로 남아요. 다른 출처에서 API를 부르는 앱이 생기면 같은 장애가 나요.' },
    { t: 'Access-Control-Allow-Origin: * 를 붙인다', v: 'bad', why: 'OPTIONS가 여전히 403이라 해결도 안 되고, 쿠키를 쓰는 요청에서는 * 를 쓸 수도 없어요. 아무 사이트나 부를 수 있게 열어 두는 위험만 생겨요.' },
    { t: '사용자에게 다른 브라우저를 쓰라고 안내한다', v: 'bad', why: 'CORS는 모든 브라우저가 지키는 규칙이에요. 어느 브라우저에서도 똑같이 막혀요.' }
  ],
  wrap: 'CORS 오류는 "서버가 응답을 안 줬다"가 아니라 "브라우저가 허락을 확인하지 못했다"예요. 특히 preflight는 토큰 없이 오기 때문에, 인증과 CORS의 순서가 중요해요.',
  prevent: ['인증·권한 필터를 추가할 때 OPTIONS 요청 처리 확인', '허용 출처는 목록으로 정확히 관리 (와일드카드 금지)', '배포 뒤 브라우저 기준 E2E 테스트로 실제 화면 동작 확인'],
  lessons: ['cors', 'jwt', 'session-cookie']
},
{
  id: 'session-lost', title: '서버를 늘렸더니 로그인이 풀려요', sec: 'auth', level: '입문', min: 5,
  card: '트래픽이 늘어 서버를 2대로 늘린 날부터, 로그인하고 몇 번 클릭하면 갑자기 로그인 화면으로 튕겨요.',
  when: '토요일 11:20', alert: '[문의] "장바구니에 담으면 자꾸 로그아웃돼요" 42건 · 서버 2대 증설 직후',
  metrics: [['로그인 풀림 문의', '42건', '0건'], ['401 응답 비율', '48%', '0.2%'], ['서버 수', '2대', '2대']],
  N: {
    me: { x: 100, y: 365, label: '성준', k: 'person' },
    lb: { x: 300, y: 250, label: '로드\n밸런서', sub: '번갈아 보내기', k: 'server', tone: 'orange', icon: 'split' },
    s1: { x: 500, y: 135, label: '서버 1', sub: '세션: 메모리', k: 'server', tone: 'blue', icon: 'server' },
    s2: { x: 500, y: 365, label: '서버 2', sub: '세션: 메모리', k: 'server', tone: 'blue', icon: 'server' },
    redis: { x: 700, y: 250, label: '세션 저장소', sub: 'Redis', k: 'redis' }
  },
  LINKS: [['me', 'lb'], ['lb', 's1'], ['lb', 's2'], ['s1', 'redis'], ['s2', 'redis']],
  bad: ['s1', 's2'], noteBad: { s1: '세션 있음', s2: '세션 없음 → 401', redis: '아직 안 씀' }, noteOk: { s1: '세션 조회', s2: '세션 조회', redis: '세션 한곳에' },
  checks: [
    { q: '로드 밸런서 접근 로그', key: true, a: '<pre>11:20:01 POST /login      → server-1  200\n11:20:04 GET  /cart       → server-2  401\n11:20:06 GET  /cart       → server-1  200\n11:20:09 POST /cart/items → server-2  401</pre>같은 사용자의 요청이 <b>서버 1과 2를 번갈아</b> 가요. 401은 <b>모두 서버 2</b>에서 났어요.' },
    { q: '세션 설정', key: true, a: '<pre>server.servlet.session.timeout=30m\n# spring.session.store-type 설정 없음 → 서버 메모리(톰캣)에 저장</pre>로그인 정보가 <b>로그인한 서버의 메모리에만</b> 있어요. 다른 서버는 이 세션 ID를 몰라요.' },
    { q: '브라우저 쿠키', a: '<pre>JSESSIONID=8F2A…  (HttpOnly, Secure)</pre>쿠키는 매 요청에 <b>제대로 실려 가고</b> 있어요. 쿠키가 사라진 건 아니에요.' },
    { q: '서버 지표', a: '두 서버 모두 CPU 30%대, 메모리 여유, 재시작 기록 없음. <b>서버가 죽었다 살아난 건 아니에요.</b>' }
  ],
  causes: [
    { t: '세션이 각 서버 메모리에만 있어서, 로그인하지 않은 서버로 간 요청은 세션을 찾지 못했다', ok: true, why: '맞아요. 서버 1에서 만든 세션을 서버 2는 몰라요. 서버가 1대일 땐 드러나지 않던 문제가 증설과 함께 나타났어요.' },
    { t: '세션 타임아웃(30분)이 너무 짧다', why: '로그인하고 몇 초 만에 풀렸어요. 30분 타임아웃과는 관계없어요.' },
    { t: '브라우저가 쿠키를 저장하지 않는다', why: '쿠키는 매 요청에 실려 가요. 같은 쿠키로 서버 1에서는 200, 서버 2에서는 401이에요.' },
    { t: '서버 2의 코드 버전이 다르다', why: '두 서버의 버전은 같아요. 서버 2도 자기가 만든 세션으로는 정상 동작해요.' }
  ],
  fixes: [
    { t: '세션을 Redis 같은 공용 저장소에 두어(Spring Session) 어느 서버든 같은 세션을 보게 한다', v: 'best', why: '서버는 상태를 갖지 않고, 세션은 한곳에 모여요. 서버를 몇 대로 늘려도, 한 대가 재시작돼도 로그인이 유지돼요.' },
    { t: '로드 밸런서에 스티키 세션을 켜서 같은 사용자는 같은 서버로만 보낸다', v: 'part', why: '당장은 풀리지 않지만, 그 서버가 재시작되거나 빠지면 거기 붙은 사용자는 모두 로그아웃돼요. 부하도 고르게 나뉘지 않아요.' },
    { t: '세션 타임아웃을 24시간으로 늘린다', v: 'bad', why: '세션이 없는 서버에서는 타임아웃이 길어도 없는 건 없어요. 보안상 위험만 늘어요.' },
    { t: '서버를 다시 1대로 줄인다', v: 'bad', why: '증상은 사라지지만 늘린 이유였던 트래픽을 다시 감당할 수 없어요. 확장할 수 없는 구조가 그대로 남아요.' }
  ],
  wrap: '서버를 늘리는 순간 "이 서버만 알고 있는 것"이 문제가 돼요. 세션처럼 사용자 상태는 서버 밖 공용 저장소에 두거나, JWT처럼 상태를 클라이언트가 들고 다니게 해야 해요.',
  prevent: ['서버는 상태 없이(stateless) 만들기: 세션·업로드 파일은 공용 저장소로', '서버 2대 이상인 스테이징에서 로그인 흐름 테스트', '401 비율을 서버별로 나눠 보는 대시보드'],
  lessons: ['session-cookie', 'redis', 'jwt']
},
{
  id: 'index-unused', title: '인덱스를 만들었는데도 느려요', sec: 'db', level: '입문~중급', min: 5,
  card: '관리자 "날짜별 주문" 화면이 3초. created_at에 인덱스를 분명히 만들었는데 전혀 빨라지지 않았어요.',
  when: '월요일 09:10', alert: '[문의] 관리자 날짜별 주문 조회 p95 3.1초 · 인덱스 추가 후에도 변화 없음',
  metrics: [['조회 시간', '3.1초', '12ms'], ['읽은 행 수', '480만', '1,920'], ['EXPLAIN type', 'ALL', 'range']],
  N: {
    me: { x: 140, y: 360, label: '성준', k: 'person' },
    app: { x: 340, y: 245, label: '관리자 API', sub: '날짜별 주문', k: 'server', tone: 'blue', icon: 'chart' },
    db: { x: 540, y: 360, label: '주문 DB', k: 'db' }
  },
  LINKS: [['me', 'app'], ['app', 'db']],
  bad: ['db'], noteBad: { db: '480만 행 전부 읽음' }, noteOk: { db: '인덱스로 1,920행' },
  checks: [
    { q: '느린 쿼리 로그', key: true, a: '<pre>SELECT * FROM orders\nWHERE DATE(created_at) = \'2026-12-01\';\n# Query_time: 3.08  Rows_examined: 4,812,330</pre>하루치 주문 1,920건을 찾으려고 <b>테이블 전체를 읽었어요</b>.' },
    { q: 'EXPLAIN 결과', key: true, a: '<pre>type: ALL   possible_keys: NULL   key: NULL\nrows: 4,812,330</pre>인덱스 <code>idx_created_at</code>이 있는데 <b>후보에도 오르지 못했어요</b>.' },
    { q: '인덱스 목록', a: '<pre>idx_created_at (created_at)  -- 지난주 추가</pre>인덱스는 <b>제대로 만들어져</b> 있어요.' },
    { q: 'DB 서버 지표', a: '이 화면을 여는 순간에만 디스크 읽기가 튀어요. 다른 쿼리는 정상이에요. <b>DB 전체가 느린 건 아니에요.</b>' }
  ],
  causes: [
    { t: '컬럼에 함수(DATE())를 씌워 비교해서, 정렬된 created_at 인덱스를 쓸 수 없었다', ok: true, why: '맞아요. 인덱스는 created_at 값 자체로 정렬돼 있어요. DATE(created_at)는 행마다 계산해야 알 수 있는 값이라 DB가 모든 행을 읽어야 해요.' },
    { t: '인덱스가 아직 만들어지는 중이다', why: '인덱스는 지난주에 만들어져 목록에 있어요. EXPLAIN이 아예 후보로 보지 않는 게 문제예요.' },
    { t: '주문 테이블이 너무 커서 어쩔 수 없다', why: '인덱스를 쓰면 480만 행 중 하루치 1,920행만 찾아 읽을 수 있어요. 크기 문제가 아니에요.' },
    { t: 'SELECT * 때문에 느리다', why: '가져오는 열이 많으면 조금 느려지지만, 3초의 대부분은 480만 행을 훑는 데 썼어요.' }
  ],
  fixes: [
    { t: '컬럼은 그대로 두고 범위로 비교한다: created_at >= \'2026-12-01\' AND created_at < \'2026-12-02\'', v: 'best', why: '인덱스가 정렬된 순서 그대로 시작점부터 끝점까지만 읽어요(range). 같은 결과를 1,920행만 읽고 얻어요.' },
    { t: 'DATE(created_at) 값으로 계산된 컬럼을 만들고 거기에 인덱스를 건다', v: 'part', why: '동작은 하지만 컬럼과 인덱스가 하나 더 생겨요. 쿼리를 범위로 바꾸면 되는 일에 비해 무거워요.' },
    { t: 'FORCE INDEX(idx_created_at)를 붙인다', v: 'bad', why: '함수를 씌운 비교에는 인덱스 범위를 정할 수 없어서, 강제해도 인덱스 전체를 훑을 뿐이에요.' },
    { t: '결과를 캐시해 둔다', v: 'part', why: '같은 날짜를 다시 열 때만 빨라져요. 새 날짜, 오늘 날짜는 여전히 3초예요.' }
  ],
  wrap: '인덱스는 "컬럼 값 그대로" 정렬해 둔 목차예요. WHERE에서 컬럼을 함수로 감싸거나 형 변환, 앞쪽 와일드카드(LIKE \'%값\')를 쓰면 목차를 펼 수 없어요.',
  prevent: ['새 쿼리는 EXPLAIN으로 type과 key 확인', 'WHERE 왼쪽 컬럼은 가공하지 않고, 값 쪽을 바꾸기', '느린 쿼리 로그에서 Rows_examined가 큰 쿼리 주기적으로 점검'],
  lessons: ['index', 'n-plus-one', 'monitoring']
},
{
  id: 'disk-full', title: '새벽 3시, 서버가 응답이 없어요', sec: 'ops', level: '입문~중급', min: 5,
  card: '새벽에 갑자기 모든 요청이 실패해요. CPU도 메모리도 한가한데 서버는 아무 일도 못 하고 있어요.',
  when: '일요일 03:12', alert: '[알림] shop-api 헬스 체크 실패 · 5xx 100% · 03:12부터',
  metrics: [['5xx 비율', '100%', '0%'], ['디스크 사용률', '100%', '41%'], ['하루 로그 양', '38GB', '1.2GB']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 250, label: 'API 서버', sub: 'Spring', k: 'server', tone: 'blue', icon: 'server' },
    disk: { x: 500, y: 365, label: '디스크', sub: '/var/log', k: 'store', tone: 'amber', icon: 'gear' },
    db: { x: 500, y: 135, label: 'DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'disk'], ['app', 'db']],
  bad: ['disk'], noteBad: { disk: '100% · 남은 0B', app: '파일 쓰기 실패' }, noteOk: { disk: '41% · 7일 보관', app: '정상' },
  checks: [
    { q: '애플리케이션 마지막 로그', key: true, a: '<pre>03:12:07 ERROR Failed to write log: No space left on device\n03:12:07 ERROR Could not create temp file for upload</pre>디스크에 <b>더 쓸 자리가 없다</b>고 해요. 업로드 임시 파일도, 로그도 못 써요.' },
    { q: '디스크 사용량 (df, du)', key: true, a: '<pre>/dev/sda1   50G   50G   0   100%  /\n\n46G  /var/log/shop/app.log</pre>로그 파일 <b>하나가 46GB</b>예요. 나눠지지도, 지워지지도 않고 계속 커졌어요.' },
    { q: '지난주 배포 내용', key: true, a: '<pre>- logging.level.root=INFO\n+ logging.level.root=DEBUG   # 결제 오류 조사용, 나중에 되돌릴 것</pre>조사용으로 바꾼 DEBUG 로그가 <b>그대로 운영에 남아</b> 하루 38GB씩 쌓였어요.' },
    { q: 'CPU·메모리·DB', a: 'CPU 4%, 메모리 52%, DB 정상. <b>할 일이 없어서 한가한</b> 거예요.' }
  ],
  causes: [
    { t: 'DEBUG 로그가 회전(rotation) 없이 한 파일에 쌓여 디스크를 가득 채웠고, 쓰기가 필요한 모든 작업이 실패했다', ok: true, why: '맞아요. 디스크가 차면 로그뿐 아니라 임시 파일, 세션 파일 등 쓰기가 필요한 모든 일이 멈춰요. CPU가 한가한 것도 그래서예요.' },
    { t: '새벽 트래픽 폭주로 서버가 과부하다', why: 'CPU 4%예요. 새벽 3시 트래픽은 평소보다 오히려 적어요.' },
    { t: 'DB가 다운됐다', why: 'DB는 정상이에요. 서버가 DB까지 가기 전에 파일 쓰기에서 실패했어요.' },
    { t: '메모리 누수로 서버가 멈췄다', why: '메모리 사용률은 52%로 평소와 같아요. 로그가 원인을 직접 말하고 있어요.' }
  ],
  fixes: [
    { t: '로그 레벨을 INFO로 되돌리고, 크기·날짜별 회전과 보관 기간(예: 7일)을 설정한다. 디스크 사용률 80% 알림도 건다', v: 'best', why: '로그 양을 줄이고, 쌓여도 오래된 것부터 지워지게 했어요. 알림이 있으면 다음엔 차기 전에 알 수 있어요.' },
    { t: '큰 로그 파일을 지우고 서버를 재시작한다', v: 'part', why: '지금 불은 꺼지지만 DEBUG 로그는 그대로라 이틀 뒤 똑같이 멈춰요. 그리고 지우기 전에 원인 조사에 쓸 로그를 잃어요.' },
    { t: '디스크를 200GB로 늘린다', v: 'part', why: '멈추는 날이 4일쯤 미뤄질 뿐이에요. 한 파일이 끝없이 커지는 구조는 그대로예요.' },
    { t: '로그를 아예 끈다', v: 'bad', why: '다음 장애 때 무슨 일이 있었는지 알 방법이 없어져요. 로그는 줄이는 것이지 없애는 게 아니에요.' }
  ],
  wrap: '"CPU도 메모리도 멀쩡한데 서버가 죽었다"면 디스크를 의심해 보세요. 조사용으로 잠깐 바꾼 설정이 운영에 남는 것도 아주 흔한 원인이에요.',
  prevent: ['로그 회전과 보관 기간은 처음부터 설정 (logback rolling policy, Docker 로그 max-size)', '디스크 사용률 알림 (80%, 90%)', '임시 설정 변경은 되돌릴 날짜와 담당자를 함께 기록'],
  lessons: ['monitoring', 'docker', 'cicd']
},
{
  id: 'deadlock', title: '주문 몇 건이 Deadlock으로 실패해요', sec: 'conc', level: '중급', min: 6,
  card: '장바구니 주문이 하루 수십 건씩 "Deadlock found"로 실패해요. 같은 장바구니를 다시 주문하면 또 잘 돼요.',
  when: '수요일 20:05', alert: '[알림] order-api 500 · Deadlock found when trying to get lock (하루 37건)',
  metrics: [['데드락 실패', '37건/일', '0건'], ['주문 성공률', '99.2%', '100%'], ['평균 락 대기', '840ms', '35ms']],
  N: {
    user: { x: 120, y: 365, label: '주문하는 사람들', k: 'crowd' },
    app: { x: 320, y: 250, label: '주문 서버', sub: '재고 차감', k: 'server', tone: 'blue', icon: 'server', count: 2 },
    db: { x: 520, y: 365, label: '상품 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'db']],
  bad: ['db'], noteBad: { db: 'A→1→2 · B→2→1', app: '하나는 롤백' }, noteOk: { db: '항상 1→2 순서', app: '대기 후 진행' },
  checks: [
    { q: 'DB 데드락 기록 (SHOW ENGINE INNODB STATUS)', key: true, a: '<pre>*** (1) TRANSACTION  주문 A\nholds lock: product id=1\nwaiting for: product id=2\n*** (2) TRANSACTION  주문 B\nholds lock: product id=2\nwaiting for: product id=1\n*** WE ROLL BACK TRANSACTION (2)</pre>A는 1을 쥐고 2를, B는 2를 쥐고 1을 기다렸어요. <b>서로가 서로를 기다리는</b> 상태예요.' },
    { q: '재고 차감 코드', key: true, a: '<pre>for (CartItem item : cart.getItems()) {   // 담은 순서대로\n    productRepo.decreaseStock(item.getProductId(), item.getQty());\n}</pre>장바구니에 <b>담은 순서대로</b> 상품 행을 잠가요. 사람마다 담은 순서가 달라요.' },
    { q: '실패한 주문 목록', a: '실패 37건 모두 <b>상품 2개 이상</b>이 담긴 장바구니였어요. 인기 상품 1번과 2번이 함께 담긴 경우가 대부분이에요.' },
    { q: '재고 수치 점검', a: '재고와 주문 수는 정확히 맞아요. DB가 한쪽을 롤백해서 <b>숫자는 지켜졌어요</b>. 대신 그 주문은 실패했어요.' }
  ],
  causes: [
    { t: '두 트랜잭션이 같은 상품들을 서로 반대 순서로 잠그면서 서로를 기다리게 됐다 (데드락)', ok: true, why: '맞아요. A는 1→2, B는 2→1 순서로 잠그다가 서로 상대가 쥔 락을 기다렸어요. DB가 이를 감지하고 한쪽을 롤백해서 실패가 났어요.' },
    { t: '재고 차감 쿼리가 느려서 타임아웃이 났다', why: '타임아웃이 아니라 데드락이에요. DB가 기다림의 고리를 감지하고 즉시 한쪽을 골라 롤백했어요.' },
    { t: '트랜잭션 격리 수준이 너무 낮다', why: '격리 수준을 올리면 락이 더 많아져 오히려 데드락이 늘 수 있어요. 문제는 잠그는 순서예요.' },
    { t: '재고가 부족해서 실패했다', why: '실패한 장바구니를 다시 주문하면 성공해요. 재고는 충분했어요.' }
  ],
  fixes: [
    { t: '잠그기 전에 상품 id 순으로 정렬해서 모든 트랜잭션이 같은 순서로 락을 잡게 하고, 그래도 데드락이 나면 짧게 한 번 재시도한다', v: 'best', why: '모두 1→2 순서로 잡으면 서로 반대로 기다리는 고리가 생길 수 없어요. 다른 원인으로 생기는 드문 데드락은 재시도로 흡수해요.' },
    { t: '데드락이 나면 자동으로 3번까지 재시도한다', v: 'part', why: '사용자 실패는 줄지만, 데드락 자체는 계속 생기고 롤백·재시도 비용이 쌓여요. 순서를 맞추는 근본 해결과 함께 쓰는 게 좋아요.' },
    { t: 'innodb_lock_wait_timeout을 늘린다', v: 'bad', why: '데드락은 기다린다고 풀리지 않아서 DB가 즉시 감지해 롤백해요. 이 설정은 데드락이 아닌 일반 락 대기에만 해당돼요.' },
    { t: '주문 처리를 서버 한 대에서 한 번에 하나씩만 한다', v: 'bad', why: '데드락은 사라지지만 모든 주문이 한 줄로 서요. 관계없는 상품을 주문하는 사람까지 기다리게 돼요.' }
  ],
  wrap: '데드락은 락을 잡는 "순서"가 엇갈릴 때 생겨요. 여러 행을 잠글 땐 항상 같은 순서로 잡는 것, 그리고 드물게 생기는 데드락은 재시도로 흡수하는 것이 기본이에요.',
  prevent: ['여러 행을 잠글 땐 id 등 정해진 순서로', '트랜잭션은 짧게: 락을 쥔 채 다른 일 하지 않기', '데드락 발생 수를 지표로 남기고 알림 걸기'],
  lessons: ['locks', 'isolation', 'atomic-mvcc']
},
{
  id: 'slow-payment', title: '결제사가 느려지자 상품 목록까지 멈춰요', sec: 'arch', level: '중급', min: 7,
  card: '결제사 API 하나가 느려졌을 뿐인데, 결제와 상관없는 상품 목록과 검색까지 응답이 없어요.',
  when: '토요일 13:20', alert: '[알림] shop-api 응답 시간 p95 28.4초 · 전체 API 오류율 64%',
  metrics: [['전체 오류율', '64%', '1.2%'], ['상품 목록 p95', '28초', '0.18초'], ['사용 중 요청 스레드', '200/200', '46/200']],
  N: {
    user: { x: 100, y: 365, label: '쇼핑하는 사람들', k: 'crowd' },
    app: { x: 300, y: 250, label: 'API 서버', sub: '상품·주문·결제', k: 'server', tone: 'blue', icon: 'api' },
    pool: { x: 500, y: 365, label: '요청 스레드', sub: '최대 200개', k: 'store', tone: 'lav', icon: 'queue' },
    pay: { x: 500, y: 135, label: '결제사 API', sub: '외부 서비스', k: 'server', tone: 'coral', icon: 'globe' },
    db: { x: 700, y: 250, label: '상품 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'pool'], ['app', 'pay'], ['app', 'db']],
  bad: ['pool', 'pay'], noteBad: { pool: '200개 전부 결제 대기', pay: '응답 30초' }, noteOk: { pool: '결제 전용 20개 따로', pay: '서킷 열림 → 즉시 안내' },
  checks: [
    { q: '스레드 덤프 (jstack)', key: true, a: '<pre>"http-nio-8080-exec-1" WAITING\n  at SocketInputStream.read\n  at PaymentClient.approve(PaymentClient.java:41)\n… exec-1 ~ exec-200 모두 같은 위치</pre>요청 스레드 <b>200개 전부</b>가 결제사 응답을 기다리며 멈춰 있어요.' },
    { q: '결제 클라이언트 설정', key: true, a: '<pre>RestTemplate restTemplate = new RestTemplate();\n// 타임아웃 설정 없음</pre>연결·응답 타임아웃이 없어서 결제사가 답할 때까지 <b>끝없이</b> 기다려요.' },
    { q: '결제사 상태 페이지', key: true, a: '"13:15부터 승인 API 지연, 복구 작업 중". 결제사의 평소 p99는 <b>0.8초</b>인데 지금은 30초예요.' },
    { q: '상품 DB 지표', a: 'CPU 9%, 느린 쿼리 0건. DB는 한가해요. <b>요청이 DB까지 오지도 못하고</b> 있어요.' }
  ],
  causes: [
    { t: '타임아웃 없는 결제 호출이 요청 스레드를 모두 붙잡아, 결제와 무관한 요청까지 받을 스레드가 없어졌다', ok: true, why: '맞아요. 남의 장애가 내 서비스 전체로 번진 연쇄 장애예요. 스레드는 모두가 함께 쓰는 자원이라, 한 곳에서 다 쓰면 다른 기능도 멈춰요.' },
    { t: '상품 DB 쿼리가 느려졌다', why: 'DB CPU는 9%이고 느린 쿼리도 없어요. 스레드 덤프는 DB가 아니라 결제 호출에서 멈춰 있다고 말해요.' },
    { t: '주말이라 트래픽이 평소보다 많다', why: '트래픽이 늘었다면 DB와 CPU도 바빠야 해요. 서버는 일을 하는 게 아니라 기다리고 있어요.' },
    { t: '스레드 풀이 너무 작다', why: '400개로 늘려도 결제 요청이 400개를 다 붙잡을 때까지 시간만 조금 늦출 뿐이에요.' }
  ],
  fixes: [
    { t: '결제 호출에 타임아웃(연결 1초·응답 3초)을 걸고, 서킷 브레이커로 실패가 많으면 바로 "결제 지연" 안내를 주며, 결제 호출의 동시 개수를 따로 제한(벌크헤드)한다', v: 'best', why: '기다림에 상한을 두고, 계속 실패하면 아예 부르지 않고, 결제가 막혀도 쓸 수 있는 스레드를 나눠 뒀어요. 결제는 잠시 늦어져도 상품 목록과 검색은 정상이에요.' },
    { t: '타임아웃만 3초로 건다', v: 'part', why: '스레드가 30초가 아니라 3초만 묶여서 크게 나아져요. 하지만 결제사가 계속 실패하는 동안 모든 결제 요청이 3초씩 기다렸다 실패하고, 몰리면 여전히 스레드가 바닥날 수 있어요.' },
    { t: '실패하면 즉시 3번 재시도한다', v: 'bad', why: '이미 아픈 결제사에 요청을 세 배로 보내요. 회복은 늦어지고 스레드는 더 오래 묶여요. 결제는 멱등키 없이 재시도하면 이중 결제 위험도 있어요.' },
    { t: '요청 스레드를 1,000개로 늘린다', v: 'bad', why: '메모리와 전환 비용만 늘고, 결제 요청이 1,000개를 다 채우는 순간 똑같이 멈춰요.' }
  ],
  wrap: '외부 서비스는 언제든 느려질 수 있어요. 타임아웃이 없으면 "남의 장애"가 "내 장애"가 돼요. 기다림의 상한, 빠른 실패, 자원 칸막이를 겹쳐 두면 장애를 결제 기능 안에 가둘 수 있어요.',
  prevent: ['외부 호출마다 연결·응답 타임아웃을 직접 설정 (기본값 믿지 않기)', '서킷 브레이커와 대체 응답(Resilience4j)', '외부 API 응답 시간과 서킷 상태를 대시보드·알림으로'],
  lessons: ['resilience', 'process-thread', 'monitoring']
},
{
  id: 'double-point', title: '포인트가 두 번 적립됐어요', sec: 'arch', level: '중급', min: 6,
  card: '주문 한 건에 포인트가 두 번 들어왔다는 문의가 하루 수십 건. 주문은 한 번뿐인데 어디서 두 번이 됐을까요?',
  when: '화요일 10:30', alert: '[문의] "1,000원 적립이어야 하는데 2,000원이 들어왔어요" · 어제 하루 43건',
  metrics: [['중복 적립', '43건/일', '0건'], ['초과 지급 포인트', '61,000원/일', '0원'], ['포인트 워커 재시작', '6회/일', '6회/일']],
  N: {
    api: { x: 100, y: 250, label: '주문 API', sub: '메시지 발행', k: 'server', tone: 'blue', icon: 'api' },
    mq: { x: 300, y: 365, label: '메시지 큐', sub: 'order.completed', k: 'store', tone: 'lav', icon: 'queue' },
    wk: { x: 500, y: 250, label: '포인트 워커', sub: '적립', k: 'server', tone: 'amber', icon: 'gear', count: 2 },
    db: { x: 700, y: 365, label: '포인트 DB', k: 'db' }
  },
  LINKS: [['api', 'mq'], ['mq', 'wk'], ['wk', 'db']],
  bad: ['wk'], noteBad: { wk: '같은 메시지 두 번 처리', db: '주문 101 적립 ×2' }, noteOk: { wk: '처리 기록 보고 건너뜀', db: '주문 101 적립 ×1' },
  checks: [
    { q: '포인트 적립 내역', key: true, a: '<pre>order_id  amount  created_at\n101       1000    10:02:11.204\n101       1000    10:02:41.390</pre>같은 주문에 <b>30초 간격</b>으로 두 번 적립됐어요.' },
    { q: '포인트 워커 로그', key: true, a: '<pre>10:02:11 적립 완료 order=101\n10:02:11 [shutdown] SIGTERM 받음 (배포)\n10:02:41 메시지 수신 order=101 (재전달)</pre>적립은 했는데 큐에 "처리했다"(ack)를 보내기 전에 배포로 <b>종료</b>됐어요. 큐는 처리 안 된 줄 알고 다시 보냈어요.' },
    { q: '적립 코드', key: true, a: '<pre>@KafkaListener(topics = "order.completed")\nvoid on(OrderCompleted e) {\n  pointRepo.save(new Point(e.orderId(), e.point()));\n}</pre>이미 처리한 메시지인지 <b>확인하지 않고</b> 바로 저장해요. point 테이블에 order_id UNIQUE도 없어요.' },
    { q: '주문 API 발행 로그', a: '주문 101에 대한 발행은 <b>한 번</b>이에요. 중복은 발행이 아니라 소비 쪽에서 생겼어요.' }
  ],
  causes: [
    { t: '큐는 "최소 한 번" 전달이라 ack 전에 워커가 죽으면 같은 메시지를 다시 보내는데, 소비자가 멱등하지 않아 두 번 적립했다', ok: true, why: '맞아요. 대부분의 메시지 큐는 유실 대신 중복을 택해요. 그래서 중복을 막는 책임은 소비자에게 있어요.' },
    { t: '주문 API가 메시지를 두 번 발행했다', why: '발행 로그는 한 번이에요. 두 적립 사이에 워커 종료와 재전달이 있었어요.' },
    { t: '메시지 큐 버그다', why: 'ack를 못 받은 메시지를 다시 보내는 건 버그가 아니라 정해진 동작이에요. 그래야 메시지를 잃지 않아요.' },
    { t: '사용자가 주문 버튼을 두 번 눌렀다', why: '주문은 한 건이고 발행도 한 번이에요. 같은 주문 번호에 적립만 두 번 됐어요.' }
  ],
  fixes: [
    { t: '메시지(주문) ID를 처리 기록에 UNIQUE로 남기고 적립과 같은 트랜잭션으로 저장해, 이미 처리한 메시지면 건너뛰게(멱등 소비자) 한다', v: 'best', why: '몇 번 다시 와도 결과는 한 번이에요. DB 제약이 마지막 방어선이라 동시에 두 워커가 받아도 하나만 성공해요.' },
    { t: '워커를 끌 때 처리 중인 메시지를 마저 끝내고 ack한 뒤 종료(우아한 종료)한다', v: 'part', why: '배포로 생기는 중복은 크게 줄어요. 하지만 서버가 갑자기 죽거나 네트워크가 끊기는 경우의 재전달은 여전히 생겨요.' },
    { t: '메시지를 받자마자 ack부터 보내고 적립한다', v: 'bad', why: '중복은 사라지지만, ack 뒤에 실패하면 그 적립은 영영 사라져요. 중복보다 찾기 어려운 유실이 생겨요.' },
    { t: '매일 밤 중복 적립을 찾아 회수하는 배치를 돌린다', v: 'part', why: '사후 정리는 될 수 있지만, 그 사이 포인트가 쓰이면 회수가 어렵고 고객 경험도 나빠요. 원인을 막는 게 먼저예요.' }
  ],
  wrap: '메시지 큐에서 "같은 메시지가 두 번 온다"는 예외가 아니라 정상이에요. 소비자를 멱등하게 만들어 두면 재시도, 재전달, 배포 중 종료가 모두 안전해져요.',
  prevent: ['소비자는 메시지 ID로 처리 여부를 기록 (UNIQUE 제약)', '워커 종료 시 우아한 종료로 처리 중 메시지 마무리', '중복 처리·재전달 횟수를 지표로 남기기'],
  lessons: ['mq', 'dedupe', 'zero-downtime']
},
{
  id: 'replica-lag', title: '방금 쓴 리뷰가 안 보여요', sec: 'arch', level: '중급', min: 5,
  card: '리뷰를 등록하고 목록으로 돌아오면 내 리뷰가 없어요. 새로고침하면 그제야 보여요. 저장은 된 걸까요?',
  when: '월요일 21:10', alert: '[문의] "리뷰가 등록이 안 돼요" 3시간 동안 27건 · 중복 리뷰 등록 15건',
  metrics: [['리뷰 안 보임 문의', '27건', '0건'], ['중복 리뷰', '15건', '0건'], ['복제 지연 (최대)', '2.4초', '2.4초']],
  N: {
    user: { x: 100, y: 365, label: '성준', k: 'person' },
    app: { x: 300, y: 250, label: '리뷰 API', sub: '읽기는 복제본', k: 'server', tone: 'blue', icon: 'api' },
    pri: { x: 500, y: 135, label: '주 DB', sub: '쓰기', k: 'db' },
    rep: { x: 500, y: 365, label: '복제본', sub: '읽기 전용', k: 'db', tone: 'green' }
  },
  LINKS: [['user', 'app'], ['app', 'pri'], ['app', 'rep'], ['pri', 'rep']],
  bad: ['rep'], noteBad: { app: '목록을 복제본에서 읽음', user: '내 리뷰가 없다?' }, noteOk: { app: '쓴 직후엔 주 DB에서', user: '바로 보임' },
  checks: [
    { q: '복제 지연 지표', key: true, a: '<pre>Seconds_Behind_Source: 0 ~ 2.4 (21시 이벤트 동안)</pre>저녁 이벤트로 쓰기가 몰리자 복제본이 주 DB를 <b>최대 2.4초</b> 늦게 따라왔어요.' },
    { q: '리뷰 저장 직후 화면 흐름', key: true, a: '<pre>POST /reviews  → 201 (주 DB에 저장)\n0.3초 뒤\nGET /products/7/reviews → 복제본에서 조회</pre>저장은 주 DB, 바로 이어지는 목록 조회는 <b>아직 변경이 안 온 복제본</b>으로 갔어요.' },
    { q: '주 DB 직접 조회', key: true, a: '주 DB에는 성준의 리뷰가 <b>제대로 저장</b>돼 있어요. 중복 리뷰 15건은 사용자가 "안 됐나?" 하고 다시 등록한 거예요.' },
    { q: '애플리케이션 오류 로그', a: '리뷰 저장과 조회 모두 오류 0건. <b>실패한 요청은 없어요</b>.' }
  ],
  causes: [
    { t: '쓰기는 주 DB, 읽기는 복제본으로 나눴는데, 복제 지연 동안 방금 쓴 리뷰를 복제본에서 찾았다', ok: true, why: '맞아요. 복제본은 주 DB를 조금 늦게 따라와요. 대부분의 화면에선 괜찮지만 "방금 내가 쓴 것"을 보여 주는 화면에서는 문제가 돼요.' },
    { t: '리뷰 저장이 실패했다', why: '주 DB에 저장돼 있고 오류 로그도 없어요. 새로고침하면 보이는 것도 저장됐다는 증거예요.' },
    { t: '리뷰 목록 캐시가 오래됐다', why: '캐시라면 TTL 동안 계속 안 보여야 해요. 이번엔 1~2초 뒤 새로고침하면 바로 보였어요. 그 시간이 복제 지연과 같아요.' },
    { t: '복제가 고장 났다', why: '복제는 계속 따라오고 있어요. 늦었을 뿐 멈춘 게 아니에요.' }
  ],
  fixes: [
    { t: '리뷰를 쓴 사용자는 잠시(예: 5초) 또는 그 화면에서만 주 DB에서 읽게 하고, 복제 지연을 지표와 알림으로 지켜본다', v: 'best', why: '"내가 방금 쓴 것"은 주 DB에서, 나머지 대부분의 읽기는 복제본에서. 복제본의 이점은 그대로 두고 문제가 되는 곳만 골라 고쳤어요.' },
    { t: '모든 읽기를 주 DB로 되돌린다', v: 'bad', why: '문제는 사라지지만 복제본을 둔 이유도 사라져요. 이벤트 때 주 DB가 다시 버거워져요.' },
    { t: '저장 응답으로 받은 리뷰를 화면에 바로 붙여 보여 준다', v: 'part', why: '사용자가 보는 화면은 좋아져요. 하지만 다른 탭이나 새로고침 직후 같은 문제가 남고, 서버 쪽 원인은 그대로예요. 함께 쓰면 좋은 방법이에요.' },
    { t: '저장 뒤 3초 기다렸다가 목록으로 보낸다', v: 'bad', why: '모든 사용자를 3초 붙잡는데, 지연이 3초를 넘는 날엔 여전히 안 보여요.' }
  ],
  wrap: '읽기 복제본은 "조금 늦은 사본"이에요. 대부분의 읽기는 늦어도 괜찮지만, 방금 쓴 것을 확인하는 화면은 주 DB에서 읽어야 해요. 어디가 그런 화면인지 고르는 게 핵심이에요.',
  prevent: ['쓴 직후 읽기(read-your-writes)가 필요한 화면 목록 만들기', '복제 지연 지표와 알림 (예: 1초 이상)', '저장 성공 응답을 화면에도 즉시 반영'],
  lessons: ['replication', 'isolation', 'monitoring']
},
{
  id: 'sql-inject', title: '검색창에 이상한 값이 들어와요', sec: 'auth', level: '입문~중급', min: 6,
  card: '주문 검색 로그에 따옴표가 섞인 이상한 요청이 수백 건. 그중 몇 건은 응답이 유난히 컸어요.',
  when: '목요일 02:40', alert: "[알림] order-api 응답 크기 이상 · status 파라미터에 ' OR 포함 요청 312건",
  metrics: [['비정상 요청 성공', '9건', '0건'], ['노출된 주문 행', '약 4,800건', '0건'], ['DB 계정 권한', '전체', 'SELECT·INSERT·UPDATE']],
  N: {
    atk: { x: 100, y: 135, label: '공격자', k: 'eve' },
    user: { x: 100, y: 365, label: '성준', k: 'person' },
    app: { x: 340, y: 250, label: '주문 API', sub: '검색', k: 'server', tone: 'blue', icon: 'api' },
    db: { x: 600, y: 250, label: '주문 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['atk', 'app'], ['app', 'db']],
  bad: ['app'], noteBad: { app: '입력을 SQL에 이어 붙임', db: 'WHERE가 항상 참' }, noteOk: { app: '값은 바인딩으로만', db: '내 주문만' },
  checks: [
    { q: '접근 로그', key: true, a: "<pre>GET /orders?status=SHIPPING' OR '1'='1\n  200  1.8MB\nGET /orders?status=SHIPPING\n  200  2.1KB</pre>따옴표가 들어간 요청의 응답이 <b>천 배 가까이</b> 커요." },
    { q: '주문 검색 코드', key: true, a: "<pre>String sql = \"SELECT * FROM orders\"\n  + \" WHERE member_id = \" + me\n  + \" AND status = '\" + status + \"'\";</pre>입력을 <b>문자열로 이어 붙여</b> SQL을 만들어요. 따옴표가 들어오면 SQL 문법이 바뀌어요." },
    { q: '실제 실행된 SQL', key: true, a: "<pre>... WHERE member_id = 7\n  AND status = 'SHIPPING' OR '1'='1'</pre>AND가 OR보다 먼저 묶여서 <b>조건이 항상 참</b>이 됐어요. 남의 주문까지 모두 나왔어요." },
    { q: 'DB 계정 권한', a: '앱이 쓰는 계정에 <code>DROP</code>, 다른 스키마 조회까지 <b>모든 권한</b>이 있어요. 이번엔 조회만 당했지만 더 큰 피해도 가능했어요.' }
  ],
  causes: [
    { t: '사용자 입력을 SQL 문자열에 그대로 이어 붙여, 입력이 값이 아니라 SQL 문법으로 해석됐다 (SQL 인젝션)', ok: true, why: "맞아요. 입력 속 따옴표가 문자열을 닫고 OR 조건을 끼워 넣었어요. 값과 명령이 섞이는 게 근본 원인이에요." },
    { t: 'DB 권한 설정이 잘못됐다', why: '권한이 넓어서 피해가 커질 수 있었던 건 맞지만, 남의 주문이 보인 건 쿼리가 조작됐기 때문이에요.' },
    { t: '인증이 뚫렸다', why: '공격자는 자기 계정으로 정상 로그인했어요. 문제는 로그인 뒤 검색 쿼리예요.' },
    { t: '검색 결과에 페이지 제한이 없다', why: '제한이 있었으면 한 번에 덜 나왔겠지만, 남의 주문이 보이는 문제는 그대로예요.' }
  ],
  fixes: [
    { t: '모든 쿼리를 파라미터 바인딩(PreparedStatement, JPA 파라미터, MyBatis #{})으로 바꾸고, 앱 DB 계정은 필요한 권한만 남긴다', v: 'best', why: '바인딩하면 입력은 언제나 "값"으로만 전달돼요. 최소 권한은 혹시 다른 곳이 뚫려도 피해를 줄여 줘요.' },
    { t: "입력에서 따옴표(')를 지운다", v: 'bad', why: "O'Brien 같은 정상 입력이 깨지고, 숫자 자리처럼 따옴표 없이도 조작되는 곳은 그대로예요. 블랙리스트는 늘 빈틈이 있어요." },
    { t: 'status 값을 정해진 목록(SHIPPING, DONE…)에서만 받는다', v: 'part', why: '이 검색은 막혀요. 하지만 다른 쿼리가 같은 방식이면 그대로 뚫려요. 정렬 컬럼처럼 바인딩이 안 되는 자리에는 꼭 필요한 방법이라 함께 써요.' },
    { t: '웹 방화벽(WAF)에 차단 규칙을 추가한다', v: 'part', why: '알려진 패턴은 막아 주지만 우회 방법이 많아요. 코드를 고치기 전까지의 임시 방어예요.' }
  ],
  wrap: 'SQL 인젝션은 "입력을 SQL에 이어 붙이는 순간" 생겨요. 바인딩은 값과 명령을 분리해서 이 문제를 구조적으로 없애요. 최소 권한은 혹시 모를 다음 구멍의 피해를 줄이는 두 번째 벽이에요.',
  prevent: ['문자열 더하기로 만든 SQL을 코드 리뷰·정적 분석으로 찾기', '앱 DB 계정은 최소 권한', '바인딩이 안 되는 자리(정렬·컬럼명)는 허용 목록으로'],
  lessons: ['sql-injection', 'validation', 'xss-csrf']
}
];
