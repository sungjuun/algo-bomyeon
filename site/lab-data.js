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
    { t: '평소보다 사용자가 몰렸다', why: '요청 수는 평소 금요일 저녁과 같아요. 같은 양인데 연결을 쥐는 시간이 25배 넘게 길어진 거예요.' }
  ],
  fixes: [
    { t: '결제사 호출을 트랜잭션 밖으로 빼고, 외부 호출에 짧은 타임아웃(예: 3초)을 건다', v: 'best', why: 'DB 연결은 DB 일을 할 때만 쥐어요. 외부가 느려져도 연결은 금방 반납되고, 결제사 장애가 우리 서비스 전체 장애로 번지지 않아요.' },
    { t: '커넥션 풀 크기를 10에서 50으로 늘린다', v: 'part', why: '버티는 시간만 조금 늘어요. 결제사가 계속 느리면 50개도 바닥나고, DB 최대 연결 수까지 압박해요.' },
    { t: '연결 대기 시간(connectionTimeout)을 30초에서 120초로 늘린다', v: 'bad', why: '500이 나는 시점만 늦어져요. 사용자는 2분을 기다린 뒤 똑같이 실패해요.' },
    { t: '주문 API 서버를 2대 더 늘린다', v: 'bad', why: '서버마다 풀이 따로 있어서 잠시 나아 보이지만, 늘어난 서버도 같은 이유로 바닥나요. DB 연결 수만 늘어나요.' }
  ],
  wrap: '"DB 연결 부족"이라는 증상은 DB가 아니라 연결을 오래 쥔 코드 때문인 경우가 많아요. 트랜잭션 안의 외부 호출은 바깥 서비스의 지연을 우리 연결 풀로 끌고 들어와요.',
  prevent: ['@Transactional 안에서 외부 API·메일·파일 업로드 호출하지 않기', '모든 외부 호출에 연결·응답 타임아웃 걸기', '커넥션 풀 active·pending 지표에 알림 걸기'],
  lessons: ['conn-pool', 'transactional', 'resilience', 'monitoring']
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
    { q: 'DB 쿼리 로그', key: true, a: '<pre>12:00:01.214 SELECT … WHERE id=7  → stock=37\n12:00:01.215 SELECT … WHERE id=7  → stock=37\n12:00:01.215 SELECT … WHERE id=7  → stock=37\n12:00:01.231 UPDATE … SET stock=36 WHERE id=7\n12:00:01.232 UPDATE … SET stock=36 WHERE id=7\n12:00:01.233 UPDATE … SET stock=36 WHERE id=7</pre>세 요청이 <b>같은 37을 읽고</b> 각자 36을 저장했어요. 재고는 1개만 줄었는데 주문은 3건이에요.' },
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
  lessons: ['n-plus-one', 'jpa-basics', 'index']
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
  lessons: ['index', 'join-plan', 'monitoring']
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
    { t: '큰 로그 파일을 지우고 서버를 재시작한다', v: 'part', why: '지금 불은 꺼지지만 DEBUG 로그는 그대로라 하루쯤 지나면 똑같이 멈춰요. 그리고 지우기 전에 원인 조사에 쓸 로그를 잃어요.' },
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
  lessons: ['replication', 'cache-aside', 'monitoring']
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
},
{
  id: 'tx-self-call', title: '결제는 실패했는데 포인트만 빠졌어요', sec: 'java', level: '입문~중급', min: 6,
  card: '주문이 실패하면 포인트 차감도 함께 취소돼야 하는데, 포인트만 사라진 고객이 하루에 수십 명. @Transactional은 분명히 붙어 있어요.',
  when: '월요일 10:15', alert: '[CS] 주문 실패 후 포인트 미복구 문의 37건 · 주말부터 증가',
  metrics: [['포인트만 빠진 주문', '37건/일', '0건'], ['주문 실패 시 롤백', '안 됨', '됨'], ['수동 포인트 복구', '매일 1시간', '없음']],
  N: {
    user: { x: 100, y: 365, label: '성준', k: 'person' },
    ctrl: { x: 300, y: 250, label: 'OrderController', sub: 'POST /orders', k: 'server', tone: 'blue', icon: 'api' },
    svc: { x: 500, y: 135, label: 'OrderService', sub: 'place() → doPlace()', k: 'server', tone: 'lav', icon: 'gear' },
    db: { x: 700, y: 250, label: 'MySQL', k: 'db' }
  },
  LINKS: [['user', 'ctrl'], ['ctrl', 'svc'], ['svc', 'db']],
  bad: ['svc'], noteBad: { svc: '프록시를 거치지 않는 호출', db: '포인트 차감만 커밋' }, noteOk: { svc: '프록시를 거쳐 트랜잭션 시작', db: '함께 롤백' },
  checks: [
    { q: 'OrderService 코드', key: true, a: '<pre>public void place(OrderReq r) {\n  validate(r);\n  this.doPlace(r);   // 같은 클래스 안 호출\n}\n\n@Transactional\npublic void doPlace(OrderReq r) {\n  points.use(r.userId(), r.point());\n  payment.pay(r);  // 여기서 예외\n}</pre><code>@Transactional</code>은 <code>doPlace</code>에 있는데, 컨트롤러는 <code>place</code>를 부르고 <code>place</code>가 <b>자기 자신의</b> <code>doPlace</code>를 불러요.' },
    { q: '트랜잭션 로그 (DEBUG)', key: true, a: '<pre>o.s.orm.jpa.JpaTransactionManager : (아무 줄도 없음)\nHikariPool : connection acquired (auto-commit=true)</pre>트랜잭션이 <b>시작조차 되지 않았어요</b>. 쿼리 하나하나가 자동 커밋돼요.' },
    { q: 'git 기록', a: '<pre>fix: 주문 검증을 place()로 분리 (금요일)</pre>금요일 리팩터링에서 컨트롤러가 부르는 메서드가 <code>doPlace</code>에서 <code>place</code>로 바뀌었어요. 문제가 시작된 시점과 맞아요.' },
    { q: '결제 서비스 상태', a: '결제 실패율 2%, 평소와 같아요. 결제가 <b>실패하는 것 자체</b>는 정상적인 일이에요. 문제는 실패했을 때 되돌리지 못하는 거예요.' }
  ],
  causes: [
    { t: '같은 클래스 안에서 this로 부른 메서드는 스프링 프록시를 거치지 않아 @Transactional이 적용되지 않았다', ok: true, why: '맞아요. 트랜잭션은 프록시가 메서드 호출을 가로채서 시작해요. 밖에서 들어온 place()는 트랜잭션이 없는 메서드이고, 그 안의 this.doPlace()는 프록시가 아닌 진짜 객체를 직접 불러요.' },
    { t: '결제 예외가 체크 예외라 롤백되지 않았다', why: '그 경우에도 문제가 생길 수 있지만, 로그를 보면 트랜잭션이 아예 시작되지 않았어요. 롤백 규칙 이전의 문제예요.' },
    { t: 'DB 격리 수준이 낮아서 차감이 먼저 반영됐다', why: '격리 수준은 트랜잭션끼리 서로 무엇을 보느냐의 문제예요. 여기엔 트랜잭션 자체가 없어요.' },
    { t: '결제 서비스가 불안정하다', why: '결제 실패율은 평소와 같아요. 실패는 언제든 일어나고, 그때 되돌리는 게 트랜잭션의 일이에요.' }
  ],
  fixes: [
    { t: '@Transactional을 외부에서 호출되는 place()에 붙이고(또는 트랜잭션 부분을 다른 빈으로 분리하고), 실패 시 롤백되는지 통합 테스트로 확인한다', v: 'best', why: '트랜잭션 경계를 프록시가 볼 수 있는 곳에 두면 돼요. 통합 테스트에 "결제 실패 시 포인트가 그대로인지"를 넣어 두면 다음 리팩터링에서도 지켜져요.' },
    { t: '결제가 실패하면 catch에서 포인트를 다시 더해 준다', v: 'part', why: '이번 경우는 막지만, 서버가 그 사이에 죽거나 다른 단계에서 실패하면 또 어긋나요. 직접 되돌리는 코드는 빠뜨리기 쉬워요.' },
    { t: '포인트 차감을 결제 뒤로 옮긴다', v: 'part', why: '결제 성공 후 포인트 차감이 실패하면 반대 문제(결제만 되고 포인트는 그대로)가 생겨요. 순서만으로는 묶을 수 없어요.' },
    { t: '@Transactional(rollbackFor = Exception.class)를 doPlace에 추가한다', v: 'bad', why: '롤백 규칙을 바꿔도 트랜잭션이 시작되지 않으면 소용없어요. 근본 원인(self 호출)은 그대로예요.' }
  ],
  wrap: '@Transactional은 마법이 아니라 프록시예요. 프록시를 거치는 호출에만 트랜잭션이 생겨서, 같은 클래스 안의 호출이나 private 메서드에는 적용되지 않아요. "붙어 있다"와 "동작한다"는 테스트로만 구분할 수 있어요.',
  prevent: ['실패 시 롤백을 확인하는 통합 테스트', '트랜잭션 경계는 외부에서 부르는 public 메서드에', '개발 환경에서 트랜잭션 DEBUG 로그로 시작·커밋 확인'],
  lessons: ['transactional', 'spring-di', 'integration-test']
},
{
  id: 'gc-pause', title: '몇 분마다 응답이 3초씩 멈춰요', sec: 'java', level: '중급', min: 6,
  card: '평소엔 50ms인 API가 몇 분에 한 번씩 모든 요청이 3초 동안 멈춰요. CPU도 DB도 그때만 조용해요.',
  when: '목요일 16:20', alert: '[알림] product-api p99 3.2초 (평소 120ms) · 서버 재시작 후 이틀째부터',
  metrics: [['p99 응답 시간', '3.2초', '110ms'], ['Full GC', '4분마다 2.9초', '없음'], ['Old 영역 사용률', '97%', '35%']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 340, y: 250, label: 'product-api', sub: 'JVM 힙 2GB', k: 'server', tone: 'blue', icon: 'server' },
    heap: { x: 560, y: 135, label: 'Old 영역', sub: 'static 캐시 Map', k: 'store', tone: 'amber', icon: 'db' },
    db: { x: 600, y: 365, label: 'MySQL', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'heap'], ['app', 'db']],
  bad: ['app', 'heap'], noteBad: { app: 'Stop-the-world 2.9초', heap: '계속 쌓이기만 함' }, noteOk: { app: 'Minor GC만 · 짧게', heap: '크기 제한 + 만료' },
  checks: [
    { q: 'GC 로그', key: true, a: '<pre>[GC (Allocation Failure) 12ms]\n[Full GC (Ergonomics) Old: 1.94G->1.91G 2.91s]\n[Full GC (Ergonomics) Old: 1.95G->1.92G 2.88s]</pre>Full GC가 3초 가까이 걸리는데, 끝나도 Old 영역이 <b>거의 줄지 않아요</b>. 치울 게 없다는 뜻이에요.' },
    { q: 'JVM 메모리 그래프', key: true, a: '재시작 직후 Old 영역 300MB에서 시작해 <b>계단처럼 계속 올라가요</b>. 이틀 만에 2GB 한계에 닿았고, 그때부터 응답 멈춤이 시작됐어요.' },
    { q: '힙 덤프 분석', key: true, a: '<pre>ProductCache.CACHE (static HashMap)\n  1,820,442 entries  1.6GB</pre>상품 조회 결과를 <code>static Map</code>에 넣기만 하고 <b>지우는 코드가 없어요</b>. 검색 조건마다 새 키가 생겨요.' },
    { q: 'DB 지표', a: '멈춘 순간엔 오히려 쿼리가 0건이에요. 애플리케이션 전체가 멈췄으니 DB로 가는 요청도 없어요. <b>DB는 원인이 아니에요.</b>' }
  ],
  causes: [
    { t: 'static Map 캐시가 계속 커져 GC가 치울 수 없는 객체가 Old 영역을 채웠고, 반복되는 Full GC가 모든 스레드를 멈췄다', ok: true, why: '맞아요. GC는 참조가 남은 객체를 치우지 못해요. 자바에도 메모리 누수가 있고, 그 증상이 "주기적인 멈춤"으로 나타났어요.' },
    { t: '힙 크기가 너무 작다', why: '힙을 늘리면 멈춤 시작이 며칠 늦춰질 뿐, 캐시는 계속 커져요. 오히려 한 번의 Full GC가 더 길어질 수 있어요.' },
    { t: 'DB 쿼리가 주기적으로 느려진다', why: '멈춘 동안 쿼리가 0건이에요. 느린 쿼리라면 DB 쪽에 흔적이 남아야 해요.' },
    { t: '트래픽이 몇 분마다 몰린다', why: '트래픽 그래프는 평평해요. 그리고 Full GC 시각과 멈춤 시각이 정확히 겹쳐요.' }
  ],
  fixes: [
    { t: '직접 만든 static Map 대신 크기 제한과 만료가 있는 캐시(Caffeine, Redis)를 쓰고, Old 영역 사용률과 GC 시간에 알림을 건다', v: 'best', why: '캐시는 "언제 지우는가"가 함께 있어야 해요. 지표 알림을 걸어 두면 다음 누수는 사용자가 겪기 전에 보여요.' },
    { t: '서버를 매일 새벽에 재시작한다', v: 'part', why: '증상은 사라지지만 누수는 그대로이고, 트래픽이 늘면 하루를 버티지 못하는 날이 와요.' },
    { t: '힙을 8GB로 늘린다', v: 'bad', why: '시간만 벌고, 결국 Full GC 한 번이 더 오래 걸리는 더 큰 멈춤이 돼요.' },
    { t: 'GC를 다른 종류(G1, ZGC)로 바꾼다', v: 'part', why: '멈춤 시간은 줄일 수 있지만, 메모리가 꽉 차는 문제는 GC 종류로 해결되지 않아요. 결국 OutOfMemoryError로 이어져요.' }
  ],
  wrap: '"주기적으로 모든 요청이 동시에 멈춘다"는 GC를 의심할 신호예요. Full GC 후에도 메모리가 줄지 않으면 누군가 객체를 붙잡고 있는 거고, 힙 덤프가 범인을 알려 줘요.',
  prevent: ['캐시는 크기 제한과 만료를 함께', 'GC 시간·Old 영역 사용률 대시보드와 알림', 'OutOfMemoryError 때 힙 덤프 자동 저장 옵션(-XX:+HeapDumpOnOutOfMemoryError)'],
  lessons: ['jvm-gc', 'memory', 'monitoring']
},
{
  id: 'singleton-field', title: '다른 사람의 이름이 보여요', sec: 'java', level: '입문~중급', min: 5,
  card: '주문 완료 화면에 가끔 다른 고객의 이름과 주소가 떠요. 혼자 테스트할 땐 한 번도 재현되지 않아요.',
  when: '토요일 20:05', alert: '[CS] 주문 완료 화면에 타인 정보 노출 신고 4건 · 저녁 피크 시간대',
  metrics: [['타인 정보 노출', '4건 신고', '0건'], ['재현 조건', '동시 요청', '-'], ['영향 시간대', '피크(동시 200명+)', '-']],
  N: {
    a: { x: 100, y: 135, label: '성준', k: 'person' },
    b: { x: 100, y: 365, label: '다른 고객', k: 'person' },
    svc: { x: 360, y: 250, label: 'OrderService', sub: '싱글톤 빈 하나', k: 'server', tone: 'blue', icon: 'gear' },
    db: { x: 620, y: 250, label: 'MySQL', k: 'db' }
  },
  LINKS: [['a', 'svc'], ['b', 'svc'], ['svc', 'db']],
  bad: ['svc'], noteBad: { svc: 'this.member를 둘이 같이 씀' }, noteOk: { svc: '요청 값은 지역 변수로' },
  checks: [
    { q: 'OrderService 코드', key: true, a: '<pre>@Service\npublic class OrderService {\n  private Member member;  // 필드!\n\n  public Receipt place(Long id, ...) {\n    this.member = members.find(id);\n    ...  // 결제 300ms\n    return new Receipt(this.member, ...);\n  }\n}</pre>요청마다 달라지는 회원 정보를 <b>빈의 필드</b>에 저장해요.' },
    { q: '두 요청의 로그', key: true, a: '<pre>20:05:01.120 [exec-12] member=7 저장\n20:05:01.180 [exec-31] member=42 저장\n20:05:01.430 [exec-12] receipt member=42</pre>12번 스레드가 결제를 기다리는 사이 31번 스레드가 <b>같은 필드를 덮어썼어요</b>.' },
    { q: '스프링 빈 설정', a: '<code>@Service</code> 기본 스코프는 싱글톤이에요. 애플리케이션 전체에 <b>객체가 하나</b>이고, 모든 요청 스레드가 함께 써요.' },
    { q: '세션·인증 로그', a: '두 사용자의 로그인과 토큰은 정상이고 섞이지 않았어요. <b>인증은 문제가 아니에요.</b>' }
  ],
  causes: [
    { t: '싱글톤 빈에 요청별 값을 필드로 저장해서, 동시 요청끼리 같은 필드를 덮어썼다', ok: true, why: '맞아요. 스레드는 여럿인데 빈은 하나라서, 필드는 모든 요청이 함께 쓰는 변수예요. 혼자 테스트하면 겹칠 일이 없어 재현되지 않아요.' },
    { t: '세션이 다른 사용자와 섞였다', why: '인증 로그는 정상이에요. 화면에 나온 건 세션이 아니라 서비스 필드에 남은 값이에요.' },
    { t: 'DB 조회가 잘못된 회원을 돌려줬다', why: '로그를 보면 각 스레드가 자기 회원을 정확히 조회했어요. 그 뒤에 덮어써졌어요.' },
    { t: '캐시가 다른 사람의 응답을 돌려줬다', why: '응답 캐시가 없는 API예요. 그리고 덮어쓰기가 로그에 그대로 찍혀 있어요.' }
  ],
  fixes: [
    { t: '요청별 값은 필드가 아니라 메서드의 지역 변수·매개변수로 다루고, 빈은 상태 없이(final 의존성만) 만든다', v: 'best', why: '지역 변수는 스레드마다 자기 호출 스택에 따로 생겨요. 빈에는 바뀌지 않는 의존성만 두면 동시 요청이 섞일 수 없어요.' },
    { t: 'place 메서드에 synchronized를 붙인다', v: 'bad', why: '정보는 안 섞이지만 주문이 한 번에 하나씩만 처리돼요. 피크 시간에 응답이 줄줄이 밀려요.' },
    { t: '빈 스코프를 prototype으로 바꾼다', v: 'part', why: '싱글톤인 컨트롤러가 처음 받은 객체 하나를 계속 쓰면 효과가 없어요. 문제의 핵심은 상태를 가진 빈이에요.' },
    { t: 'ThreadLocal에 회원을 담는다', v: 'part', why: '섞이진 않지만, 스레드 풀에서 지우지 않으면 다음 요청에 값이 남는 새 위험이 생겨요. 지역 변수로 충분한 곳엔 과해요.' }
  ],
  wrap: '스프링 빈은 기본이 싱글톤이고, 요청은 여러 스레드가 동시에 처리해요. 빈의 필드는 "모두가 함께 쓰는 변수"라서 요청마다 바뀌는 값을 넣으면 안 돼요.',
  prevent: ['빈 필드는 final 의존성만 (생성자 주입)', '코드 리뷰에서 서비스 클래스의 변경 가능한 필드 확인', '동시 요청 테스트(k6 등)로 응답 섞임 확인'],
  lessons: ['spring-di', 'process-thread', 'sync']
},
{
  id: 'h2-only', title: '테스트는 다 통과했는데 운영에서 SQL 오류', sec: 'test', level: '입문~중급', min: 5,
  card: 'CI가 초록불이라 안심하고 배포했는데, 운영에서 통계 API가 바로 500을 냈어요. 테스트가 거짓말을 한 걸까요?',
  when: '화요일 11:30', alert: '[알림] stats-api 5xx 100% · 11:28 배포 직후부터',
  metrics: [['stats API 오류율', '100%', '0%'], ['CI 테스트', '312개 통과', '312개 통과 (MySQL)'], ['장애를 안 때', '배포 2분 뒤', '배포 전 CI에서']],
  N: {
    ci: { x: 100, y: 250, label: 'CI 테스트', sub: 'H2 메모리 DB', k: 'server', tone: 'green', icon: 'gear' },
    h2: { x: 300, y: 135, label: 'H2', sub: 'MySQL 호환 모드', k: 'db' },
    app: { x: 400, y: 365, label: 'stats-api', sub: '운영', k: 'server', tone: 'blue', icon: 'chart' },
    mysql: { x: 640, y: 250, label: 'MySQL 8', sub: '운영 DB', k: 'db' }
  },
  LINKS: [['ci', 'h2'], ['ci', 'app'], ['app', 'mysql']],
  bad: ['app', 'mysql'], noteBad: { h2: '통과', mysql: 'SQL 문법 오류' }, noteOk: { h2: 'Testcontainers MySQL', mysql: '같은 쿼리 통과' },
  checks: [
    { q: '운영 오류 로그', key: true, a: '<pre>SQLSyntaxErrorException: ... near\n  \'QUALIFY ROW_NUMBER() OVER (...)\'</pre>MySQL이 <code>QUALIFY</code>라는 문법을 모른다고 해요.' },
    { q: '새로 추가된 쿼리', key: true, a: '<pre>SELECT item_id, sold\nFROM daily_sales\nQUALIFY ROW_NUMBER() OVER\n  (PARTITION BY day ORDER BY sold DESC) <= 3</pre>H2에서는 동작하지만 <b>MySQL에는 없는 문법</b>이에요.' },
    { q: '테스트 설정', key: true, a: '<pre>spring.datasource.url=jdbc:h2:mem:test;MODE=MySQL</pre>테스트는 <b>H2</b>로 돌아요. "MySQL 호환 모드"여도 문법과 함수, 잠금 동작이 완전히 같지는 않아요.' },
    { q: 'CI 결과', a: '테스트 312개 모두 통과, 커버리지 81%. 이 쿼리도 테스트가 있었고 <b>통과했어요</b>. 테스트가 없어서 생긴 문제가 아니에요.' }
  ],
  causes: [
    { t: '테스트가 운영과 다른 DB(H2)에서 돌아서, H2에서만 되는 문법이 검증을 통과했다', ok: true, why: '맞아요. 테스트는 "테스트 환경에서" 맞다는 것만 알려 줘요. DB가 다르면 SQL에 대해서는 아무것도 보장하지 못해요.' },
    { t: '테스트 커버리지가 부족했다', why: '이 쿼리에도 테스트가 있었고 통과했어요. 숫자를 올려도 같은 환경 차이는 그대로예요.' },
    { t: 'MySQL 버전이 오래됐다', why: 'MySQL 8에도 QUALIFY는 없어요. 버전이 아니라 DB 종류의 차이예요.' },
    { t: '배포 과정에서 설정이 잘못 들어갔다', why: '설정은 정상이고, 오류는 정확히 새 쿼리의 문법에서 나요.' }
  ],
  fixes: [
    { t: 'Testcontainers로 운영과 같은 버전의 MySQL을 띄워 통합 테스트를 돌리고, 쿼리는 MySQL 문법(서브쿼리 + ROW_NUMBER)으로 고친다', v: 'best', why: '운영과 같은 DB에서 테스트하면 문법, 함수, 잠금, 정렬 차이를 배포 전에 잡아요. 테스트가 조금 느려지지만 "통과 = 운영에서도 됨"에 가까워져요.' },
    { t: 'H2 대신 Mock으로 Repository를 대신한다', v: 'bad', why: 'Mock은 SQL을 아예 실행하지 않아요. 쿼리 문제를 잡을 방법이 더 없어져요.' },
    { t: '배포 후 스테이징에서 수동으로 한 번씩 눌러 본다', v: 'part', why: '이번 같은 건 잡을 수 있지만, 사람이 모든 API를 매번 확인하긴 어려워요. 자동 테스트가 같은 DB를 쓰는 게 먼저예요.' },
    { t: 'H2의 MySQL 호환 모드 옵션을 더 엄격하게 설정한다', v: 'part', why: '차이를 일부 줄이지만 완전히 같아지지는 않아요. 다음엔 다른 문법이나 잠금 동작에서 또 어긋나요.' }
  ],
  wrap: '테스트가 통과했다는 건 "테스트 환경에서" 맞다는 뜻이에요. DB처럼 동작이 미묘하게 다른 부품은 운영과 같은 것으로 테스트해야 테스트를 믿을 수 있어요.',
  prevent: ['통합 테스트는 Testcontainers로 운영과 같은 DB 버전', '단위 테스트(빠르게, 많이)와 통합 테스트(진짜 DB, 중요한 흐름)를 나누기', 'DB 전용 문법을 쓰는 쿼리는 리뷰에서 표시'],
  lessons: ['integration-test', 'unit-test', 'cicd']
},
{
  id: 'open-db-port', title: 'DB에 모르는 접속이 수천 번', sec: 'ops', level: '입문', min: 5,
  card: '클라우드 DB 로그에 해외 IP의 로그인 실패가 하루 수천 건. 아직 뚫리진 않았지만, 어떻게 DB가 보이는 걸까요?',
  when: '일요일 09:10', alert: '[알림] RDS 인증 실패 4,812회/시간 · 출처 IP 214개',
  metrics: [['DB 인증 실패', '4,812회/시간', '0회'], ['인터넷에서 DB 접근', '가능', '불가'], ['DB 계정 비밀번호', '8자리', '긴 무작위 + 비밀 관리']],
  N: {
    atk: { x: 100, y: 135, label: '자동 스캐너', k: 'eve' },
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 340, y: 365, label: 'EC2 서버', sub: '비공개 서브넷', k: 'server', tone: 'blue', icon: 'server' },
    rds: { x: 600, y: 250, label: 'RDS MySQL', sub: '퍼블릭 액세스: 예', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'rds'], ['atk', 'rds']],
  bad: ['rds'], noteBad: { rds: '3306 ← 0.0.0.0/0' }, noteOk: { rds: '3306 ← EC2 보안 그룹만' },
  checks: [
    { q: 'RDS 보안 그룹', key: true, a: '<pre>인바운드  TCP 3306  0.0.0.0/0  "임시: 집에서 접속"</pre>DB 포트가 <b>인터넷 전체에</b> 열려 있어요. 설명을 보니 개발 중에 잠깐 열어 둔 규칙이에요.' },
    { q: 'RDS 설정', key: true, a: '퍼블릭 액세스 <b>예</b>, 공인 IP가 붙어 있어요. 인터넷에서 주소만 알면 접속을 시도할 수 있어요.' },
    { q: 'DB 접속 로그', a: '<pre>Access denied for user \'root\'@\'185.x.x.x\'\nAccess denied for user \'admin\'@\'45.x.x.x\'</pre>흔한 계정 이름과 비밀번호를 <b>자동으로 대입</b>하고 있어요. 특정 누군가가 노린 게 아니라 인터넷 전체를 훑는 스캐너예요.' },
    { q: '애플리케이션 상태', a: '서비스는 정상이고 응답 시간도 평소와 같아요. <b>지금은 피해가 없지만</b>, 비밀번호가 8자리라 오래 버티기 어려워요.' }
  ],
  causes: [
    { t: 'DB 보안 그룹이 3306 포트를 인터넷 전체(0.0.0.0/0)에 열어 두고 퍼블릭 액세스까지 켜져 있어, 자동 스캐너가 DB를 찾아냈다', ok: true, why: '맞아요. 인터넷에 열린 DB 포트는 몇 분 안에 스캐너에게 발견돼요. DB는 애플리케이션 서버만 접근하면 되는 자리예요.' },
    { t: '애플리케이션 코드에서 DB 비밀번호가 유출됐다', why: '유출됐다면 실패가 아니라 성공한 접속이 보였을 거예요. 지금은 흔한 이름과 비밀번호를 무작위로 넣고 있어요.' },
    { t: 'DDoS 공격을 받고 있다', why: '서비스는 정상이에요. 서비스를 멈추려는 게 아니라 로그인을 시도하는 거예요.' },
    { t: 'EC2 서버가 해킹당했다', why: '접속 출처가 해외 IP 214개이고, EC2에서 온 접속은 모두 성공했어요. 서버가 아니라 DB가 직접 노출된 거예요.' }
  ],
  fixes: [
    { t: '보안 그룹을 "EC2 보안 그룹에서 오는 3306만 허용"으로 바꾸고 퍼블릭 액세스를 끈다. 개발자 접속은 배스천·SSM 터널로만 하고, 비밀번호는 길고 무작위로 바꿔 비밀 관리 서비스에 둔다', v: 'best', why: 'DB를 인터넷에서 보이지 않게 하는 게 첫 번째 벽이에요. 개발자 접속 경로를 따로 두면 "임시로 열기"가 다시 생기지 않아요.' },
    { t: '비밀번호만 길게 바꾼다', v: 'part', why: '뚫리긴 어려워지지만 DB는 여전히 인터넷에 노출돼 있어요. DB 프로그램의 취약점 하나면 위험해져요.' },
    { t: '공격 IP를 하나씩 차단한다', v: 'bad', why: '스캐너는 IP를 끝없이 바꿔요. 214개를 막아도 내일 다른 300개가 와요.' },
    { t: '3306 대신 다른 포트 번호를 쓴다', v: 'bad', why: '스캐너는 모든 포트를 훑어요. 숨기기는 잠깐의 시간만 벌어 줘요.' }
  ],
  wrap: '"잠깐만 열어 둘게"는 클라우드에서 가장 흔한 사고의 시작이에요. DB는 비공개 구역에 두고, 들어올 수 있는 곳을 보안 그룹으로 좁혀 두면 비밀번호까지 갈 일이 없어요.',
  prevent: ['DB는 비공개 서브넷, 퍼블릭 액세스 끄기', '보안 그룹에 0.0.0.0/0 규칙이 생기면 알림(AWS Config 등)', '개발자 접속은 배스천·SSM 터널로'],
  lessons: ['cloud-basics', 'ip-nat', 'monitoring']
},
{
  id: 'token-in-log', title: '로그를 본 사람이 다른 계정으로 로그인했어요', sec: 'incident', level: '입문~중급', min: 6,
  card: '로그 검색 화면 권한을 받은 외주 개발자 계정으로, 고객 3명의 계정에 접근한 기록이 나왔어요. 비밀번호는 누구도 알려 준 적이 없어요.',
  when: '수요일 15:00', alert: '[보안] 비정상 접근 · 고객 계정 3개가 평소와 다른 IP에서 API 호출',
  metrics: [['로그에 남은 토큰', '하루 약 120만 개', '0개'], ['로그 열람 권한자', '23명', '6명'], ['토큰 유효 기간', '30일', '15분 + 갱신']],
  N: {
    user: { x: 100, y: 365, label: '고객', k: 'crowd' },
    app: { x: 300, y: 250, label: 'API 서버', sub: '요청 로그 필터', k: 'server', tone: 'blue', icon: 'api' },
    logs: { x: 500, y: 135, label: '로그 수집', sub: 'Kibana', k: 'store', tone: 'lav', icon: 'chart' },
    eve: { x: 700, y: 250, label: '외주 계정', k: 'eve' }
  },
  LINKS: [['user', 'app'], ['app', 'logs'], ['logs', 'eve'], ['eve', 'app']],
  bad: ['logs'], noteBad: { logs: 'Authorization: Bearer eyJ…' }, noteOk: { logs: 'Authorization: [가림]' },
  checks: [
    { q: '요청 로그 한 줄', key: true, a: '<pre>{"path":"/api/me","status":200,\n "headers":{"Authorization":\n   "Bearer eyJhbGciOiJIUzI1NiJ9…"}}</pre>요청 헤더를 <b>통째로</b> 남기고 있어요. 인증 토큰이 그대로 보여요.' },
    { q: '로그 필터 코드', key: true, a: '<pre>log.info("req {}", toJson(request.headers()));</pre>디버깅하려고 넣은 코드가 운영에도 남았어요. 헤더·본문 중 무엇을 뺄지 정한 규칙이 없어요.' },
    { q: '토큰 설정', key: true, a: 'JWT 유효 기간 <b>30일</b>, 로그아웃해도 무효화되지 않아요. 로그에 남은 토큰은 한 달 동안 그 사람으로 로그인할 수 있는 열쇠예요.' },
    { q: '문제의 접근 기록', a: '외주 계정이 Kibana에서 <code>Authorization</code>을 검색한 직후, 같은 토큰으로 <code>/api/me</code>를 호출했어요. 비밀번호 없이 <b>토큰만으로</b> 들어갔어요.' }
  ],
  causes: [
    { t: '요청 헤더를 통째로 로그에 남겨 인증 토큰이 노출됐고, 유효 기간이 길어 로그를 본 사람이 그대로 다른 사람으로 행세할 수 있었다', ok: true, why: '맞아요. 토큰은 들고 있는 사람을 주인으로 믿어요. 로그는 여러 사람이 오래 보는 곳이라, 토큰이 남는 순간 열람 권한이 곧 로그인 권한이 돼요.' },
    { t: 'JWT 서명 키가 유출됐다', why: '키가 유출됐다면 새 토큰을 만들었을 거예요. 기록을 보면 로그에 있던 기존 토큰을 그대로 썼어요.' },
    { t: '고객 비밀번호가 약했다', why: '비밀번호 입력 기록이 없어요. 로그인 과정 없이 토큰으로 바로 API를 불렀어요.' },
    { t: 'Kibana가 해킹당했다', why: 'Kibana는 정상 권한으로 열람됐어요. 문제는 그 안에 있으면 안 되는 값이 있었다는 거예요.' }
  ],
  fixes: [
    { t: '로그에서 Authorization·Cookie·비밀번호 같은 민감 필드를 가리는 규칙을 공통으로 넣고, 이미 남은 토큰은 모두 무효화하고, 토큰은 짧게(15분) + 갱신 토큰으로 바꾸고, 로그 열람 권한을 줄인다', v: 'best', why: '남기지 않기, 남은 건 무효화, 유출돼도 금방 쓸모없게, 볼 수 있는 사람 줄이기. 네 겹으로 막아요.' },
    { t: '외주 개발자의 로그 권한만 회수한다', v: 'part', why: '이번 사람은 막지만, 다른 22명이 같은 토큰을 볼 수 있고 로그는 계속 쌓여요.' },
    { t: '로그 보관 기간을 30일에서 7일로 줄인다', v: 'part', why: '노출 기간은 줄지만 매일 새 토큰이 쌓여요. 남기지 않는 게 먼저예요.' },
    { t: '로그 수준을 DEBUG에서 INFO로 올린다', v: 'bad', why: '이 코드는 INFO로 남기고 있어서 그대로 찍혀요. 레벨이 아니라 내용의 문제예요.' }
  ],
  wrap: '로그는 "많은 사람이 오래 보는 곳"이에요. 토큰, 비밀번호, 카드 번호처럼 그 자체로 권한이 되는 값은 남기지 않거나 가려야 하고, 토큰은 유출돼도 금방 쓸모없도록 짧게 만들어요.',
  prevent: ['로그 공통 마스킹 규칙(Authorization, Cookie, password, card)', '로그에 토큰 패턴(eyJ…)이 보이면 알림', '액세스 토큰은 짧게, 갱신 토큰은 서버에서 무효화 가능하게'],
  lessons: ['logging', 'jwt', 'incident-response']
},
{
  id: 'chat-scaleout', title: '서버를 늘렸더니 채팅이 반만 와요', sec: 'web', level: '중급', min: 6,
  card: '채팅 서버를 2대로 늘린 뒤부터, 같은 방에 있는데도 어떤 사람의 메시지는 보이고 어떤 사람의 메시지는 안 보여요.',
  when: '금요일 20:10', alert: '[문의] "친구 메시지가 안 보여요" 31건 · 채팅 서버 2대 증설 직후',
  metrics: [['메시지 전달률', '52%', '100%'], ['메시지 안 보임 문의', '31건', '0건'], ['서버 수', '2대', '2대']],
  N: {
    me: { x: 100, y: 135, label: '성준', k: 'person' },
    web: { x: 100, y: 365, label: '지우', k: 'person' },
    lb: { x: 300, y: 250, label: '로드\n밸런서', sub: '웹소켓 연결 분배', k: 'server', tone: 'orange', icon: 'split' },
    a: { x: 500, y: 135, label: '채팅 서버 A', sub: '성준 연결', k: 'server', tone: 'blue', icon: 'chat' },
    b: { x: 500, y: 365, label: '채팅 서버 B', sub: '지우 연결', k: 'server', tone: 'blue', icon: 'chat' },
    redis: { x: 700, y: 250, label: 'Redis', sub: 'Pub/Sub', k: 'redis' }
  },
  LINKS: [['me', 'lb'], ['web', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'redis'], ['b', 'redis']],
  bad: ['a', 'b'], noteBad: { a: '내 연결에만 전송', b: '메시지를 모름' }, noteOk: { a: '채널에 발행', b: '구독 → 지우에게 전송' },
  checks: [
    { q: '채팅 서버 A 로그', key: true, a: '<pre>20:10:04 room=42 from=성준 "지금 출발해"\n20:10:04 broadcast room=42 → 연결 1개 (성준)</pre>방 42에는 두 사람이 있는데, 서버 A는 <b>자기에게 붙은 연결 1개에만</b> 메시지를 보냈어요.' },
    { q: '채팅 서버 B 로그', key: true, a: '<pre>20:10:02 room=42 connect user=지우\n(20:10:04 room=42 메시지 기록 없음)</pre>지우는 서버 B에 연결돼 있어요. 서버 B는 성준의 메시지가 왔다는 사실조차 <b>알지 못해요</b>.' },
    { q: '브로드캐스트 코드', key: true, a: '<pre>sessions.get(roomId).forEach(s -&gt; s.send(msg));\n// sessions: 이 서버 메모리의 Map</pre>방 참가자 목록이 <b>서버 메모리</b>에 있어요. 서버가 1대일 때는 모두가 한 곳에 있어서 문제가 없었어요.' },
    { q: '로드 밸런서 지표', a: '웹소켓 연결 1,840개가 A 921개, B 919개로 고르게 나뉘어 있어요. 연결 끊김이나 오류는 없어요.' }
  ],
  causes: [
    { t: '웹소켓 연결은 서버마다 따로 있는데, 메시지를 자기 서버에 붙은 연결에만 보냈다', ok: true, why: '맞아요. 웹소켓은 연결이 특정 서버에 붙어 있어요. 같은 방 사람이 다른 서버에 있으면 그 서버에도 메시지를 알려 줘야 해요.' },
    { t: '로드 밸런서가 웹소켓 연결을 자꾸 끊는다', why: '연결 끊김은 0건이에요. 지우는 연결된 채로 메시지만 못 받았어요.' },
    { t: '서버 B가 느려서 메시지가 늦게 간다', why: '늦게라도 도착한 메시지가 없어요. 서버 B 로그에는 그 메시지 기록 자체가 없어요.' },
    { t: '브라우저가 웹소켓을 지원하지 않는다', why: '같은 서버에 붙은 사람끼리는 잘 주고받아요. 브라우저 문제가 아니에요.' }
  ],
  fixes: [
    { t: '메시지를 받은 서버가 Redis Pub/Sub(또는 메시지 브로커) 채널에 발행하고, 모든 채팅 서버가 구독해서 자기 연결에 전달한다', v: 'best', why: '서버가 몇 대로 늘어나도 모든 서버가 같은 메시지를 받아요. 각 서버는 자기에게 붙은 사람에게만 보내면 돼요.' },
    { t: '로드 밸런서에서 같은 방 사람을 같은 서버로 보낸다', v: 'part', why: '연결할 때는 어느 방에 들어갈지 모르고, 한 사람이 여러 방에 있으면 맞출 수 없어요. 인기 방 하나가 서버 한 대에 몰리기도 해요.' },
    { t: '서버를 다시 1대로 줄인다', v: 'bad', why: '증설한 이유(연결 수)가 그대로 남아요. 문제를 해결한 게 아니라 늘릴 수 없게 된 거예요.' },
    { t: '브라우저가 2초마다 새 메시지를 묻게(폴링) 바꾼다', v: 'bad', why: '메시지를 DB에서 읽으면 보이긴 하지만 실시간이 아니고, 빈 요청이 수십 배로 늘어요. 웹소켓을 쓴 이유가 사라져요.' }
  ],
  wrap: '웹소켓은 "연결이 서버에 붙어 있다"는 점이 HTTP와 달라요. 서버가 여러 대가 되면 서버끼리 메시지를 나눠 갖는 통로(Pub/Sub)가 필요해요.',
  prevent: ['채팅 서버 2대 이상으로 통합 테스트 (서로 다른 서버에 붙은 두 사용자)', '방 참가자 정보는 서버 메모리가 아니라 공유 저장소나 브로커 채널 기준으로', '메시지 전달률(보낸 수 대비 받은 수) 지표 만들기'],
  lessons: ['websocket', 'redis', 'mq']
},
{
  id: 'k8s-restart', title: '배포했더니 Pod가 계속 재시작돼요', sec: 'ops', level: '중급', min: 6,
  card: 'Kubernetes에 새 버전을 올렸더니 Pod가 뜨다가 죽고, 다시 뜨다가 죽기를 반복해요. 로컬에서는 잘 돌아요.',
  when: '화요일 10:40', alert: '[알림] shop-api Pod 재시작 14회 · 상태 CrashLoopBackOff',
  metrics: [['Pod 재시작', '14회', '0회'], ['준비된 Pod', '0/3', '3/3'], ['기동 시간', '35초', '35초']],
  N: {
    me: { x: 100, y: 250, label: '성준', k: 'laptop', sub: 'kubectl' },
    web: { x: 300, y: 135, label: 'Kubernetes', sub: '원하는 상태: 3개', k: 'server', tone: 'lav', icon: 'gear' },
    pod: { x: 500, y: 250, label: 'Pod', sub: 'shop-api', k: 'server', tone: 'blue', icon: 'server' },
    db: { x: 700, y: 365, label: 'DB', k: 'db' }
  },
  LINKS: [['me', 'web'], ['web', 'pod'], ['pod', 'db']],
  bad: ['pod'], noteBad: { pod: '기동 중 강제 종료', web: 'liveness 실패 → 재시작' }, noteOk: { pod: 'Running 3/3', web: 'startup 통과 후 검사' },
  checks: [
    { q: 'kubectl describe pod', key: true, a: '<pre>Liveness probe failed: Get "http://10.0.3.7:8080/actuator/health/liveness":\n  connection refused\nContainer shop-api failed liveness probe, will be restarted</pre>Kubernetes가 <b>살아 있는지 검사(liveness)</b>에 실패했다고 판단해서 컨테이너를 다시 시작하고 있어요.' },
    { q: 'Pod 로그 (kubectl logs --previous)', key: true, a: '<pre>10:40:01 Starting ShopApplication\n10:40:21 (로그 끝, 종료 신호 받음)</pre>앱은 <b>시작하는 중</b>이었어요. 기동에 약 35초가 걸리는데 20초쯤에 꺼졌어요.' },
    { q: 'deployment.yaml', key: true, a: '<pre>livenessProbe:\n  httpGet: { path: /actuator/health/liveness, port: 8080 }\n  initialDelaySeconds: 10\n  periodSeconds: 5\n  failureThreshold: 3</pre>10초 뒤부터 5초마다 검사하고 3번 실패하면 재시작해요. 즉 <b>약 20초 안에 떠야</b> 살아남아요.' },
    { q: '메모리 사용량', a: '한도 1Gi 중 최대 410Mi. <b>OOMKilled 기록은 없어요.</b> 메모리 문제는 아니에요.' }
  ],
  causes: [
    { t: '앱이 다 뜨기도 전에 liveness 검사가 시작돼, 기동 중인 Pod를 죽은 것으로 보고 계속 재시작했다', ok: true, why: '맞아요. 기동에 35초가 걸리는데 검사는 20초 안에 응답하길 기대했어요. 재시작하면 다시 처음부터 기동하니 영원히 끝나지 않아요.' },
    { t: '메모리가 부족해서 OOMKilled됐다', why: '사용량은 한도의 절반 정도이고 OOMKilled 기록이 없어요.' },
    { t: 'DB에 연결하지 못해 앱이 죽었다', why: '로그에 DB 오류가 없어요. 앱은 스스로 죽은 게 아니라 종료 신호를 받았어요.' },
    { t: '이미지가 잘못 빌드됐다', why: '로컬에서 같은 이미지가 35초 만에 정상으로 떠요. 이미지가 아니라 검사 설정이 문제예요.' }
  ],
  fixes: [
    { t: 'startupProbe를 넣어 기동이 끝날 때까지(예: 최대 2분) liveness 검사를 미루고, 트래픽은 readiness를 통과한 뒤에만 받게 한다', v: 'best', why: '기동 시간은 startup이, 살아 있는지는 liveness가, 요청을 받을 준비는 readiness가 맡아요. 검사마다 역할이 분명해져요.' },
    { t: 'initialDelaySeconds를 60으로 늘린다', v: 'part', why: '이번엔 통하지만 기동이 60초를 넘는 날 같은 일이 생기고, 매번 60초 동안 죽은 Pod도 알아채지 못해요.' },
    { t: 'livenessProbe를 지운다', v: 'bad', why: '재시작은 멈추지만, 앱이 멈춰서 응답하지 않을 때 Kubernetes가 되살려 주지 못해요.' },
    { t: 'liveness 검사에 DB 연결 확인도 넣는다', v: 'bad', why: 'DB가 잠깐 느려지면 모든 Pod가 동시에 재시작돼 장애가 커져요. 외부 의존성은 readiness에서 봐야 해요.' }
  ],
  wrap: 'Kubernetes는 "죽은 것 같으면 다시 시작"을 성실히 해요. 그래서 "아직 켜지는 중"과 "죽었다"를 구분해 알려 주는 게 중요해요.',
  prevent: ['startup, liveness, readiness 검사를 역할에 맞게 나눠 설정', '기동 시간을 지표로 보고 검사 시간에 여유 두기', '재시작 횟수 알림 (CrashLoopBackOff 감지)'],
  lessons: ['k8s-basics', 'zero-downtime', 'monitoring']
},
{
  id: 'checked-no-rollback', title: '결제는 실패했는데 주문이 남아요', sec: 'java', level: '중급', min: 6,
  card: '결제 API 연결이 실패했는데, DB에는 "결제 대기" 주문과 줄어든 재고가 그대로 남아 있어요. @Transactional을 분명히 붙였는데요.',
  when: '월요일 13:15', alert: '[CS] 결제 실패한 주문이 주문 목록에 보여요 · 재고 불일치 17건',
  metrics: [['결제 실패 후 남은 주문', '17건', '0건'], ['재고 불일치', '17개', '0개'], ['결제 실패율', '2%', '2%']],
  N: {
    me: { x: 100, y: 250, label: '성준', k: 'person' },
    app: { x: 300, y: 365, label: '주문 서비스', sub: '@Transactional', k: 'server', tone: 'blue', icon: 'server' },
    pay: { x: 500, y: 250, label: '결제 API', sub: '외부', k: 'server', tone: 'coral', icon: 'api' },
    db: { x: 500, y: 480, label: 'DB', k: 'db' }
  },
  LINKS: [['me', 'app'], ['app', 'pay'], ['app', 'db']],
  bad: ['app', 'db'], noteBad: { app: 'IOException → 커밋', db: '주문·재고 남음' }, noteOk: { app: '업무 예외 → 롤백', db: '변경 없음' },
  checks: [
    { q: '서버 로그', key: true, a: '<pre>13:15:22 ERROR 결제 실패 orderId=9182\njava.io.IOException: 결제 API 연결 실패 (Connection refused)\n13:15:22 DEBUG Committing JPA transaction</pre>예외가 났는데 그다음 줄이 <b>커밋</b>이에요. 롤백이 아니에요.' },
    { q: 'OrderService 코드', key: true, a: '<pre>@Transactional\npublic void place(...) throws IOException {\n  stock.decrease(...);  orders.save(order);\n  payment.pay(order);   // IOException 발생\n}</pre>던진 예외가 <b>IOException(체크 예외)</b>이에요.' },
    { q: 'Spring 문서의 롤백 규칙', key: true, a: '기본 설정에서 @Transactional은 <b>RuntimeException과 Error에서만 롤백</b>하고, 체크 예외는 <b>커밋</b>해요.' },
    { q: 'DB 커넥션 풀', a: '사용 중 6/20, 대기 0. 커넥션 문제는 없어요.' }
  ],
  causes: [
    { t: '체크 예외(IOException)는 @Transactional의 기본 롤백 대상이 아니라서, 예외가 났는데도 커밋됐다', ok: true, why: '맞아요. 예외가 났다고 항상 롤백되는 게 아니에요. 기본 규칙은 언체크 예외만 롤백이에요.' },
    { t: '같은 클래스 안에서 호출해서 프록시를 거치지 않았다', why: '컨트롤러에서 서비스를 바로 불렀고, 로그에 트랜잭션 시작과 커밋이 찍혀 있어요. 트랜잭션은 걸렸어요.' },
    { t: 'DB가 롤백을 지원하지 않는다', why: 'InnoDB는 트랜잭션을 지원하고, 언체크 예외가 난 다른 주문은 롤백돼 있어요.' },
    { t: '결제 API가 성공 응답을 보냈다', why: '로그에 연결 실패 예외가 분명히 찍혀 있어요. 요청이 결제사에 닿지도 않았어요.' }
  ],
  fixes: [
    { t: 'IOException을 잡아 원인을 담은 업무 예외(RuntimeException)로 바꿔 던진다', v: 'best', why: '여기서 되살릴 수 없는 실패는 언체크 예외로 표현하는 게 Spring의 기본 롤백 규칙과 맞아요. 원인(cause)을 담아 두면 로그에서 진짜 이유도 보여요.' },
    { t: '@Transactional(rollbackFor = Exception.class)을 붙인다', v: 'part', why: '이번 메서드는 고쳐지지만 다른 메서드마다 같은 실수를 반복할 수 있어요. 팀 규칙으로 정해 두면 쓸 만해요.' },
    { t: 'catch에서 로그만 남기고 넘어간다', v: 'bad', why: '예외를 삼키면 무조건 커밋돼요. 결제는 실패했는데 주문이 "완료"로 남는 더 나쁜 상태가 돼요.' },
    { t: '결제가 실패하면 직접 주문을 지우는 코드를 추가한다', v: 'bad', why: '재고 되돌리기 같은 다른 변경을 빼먹기 쉽고, 그 코드도 실패할 수 있어요. 트랜잭션에 맡기는 게 맞아요.' }
  ],
  wrap: '"예외가 나면 롤백된다"는 반만 맞아요. Spring은 기본으로 언체크 예외에서만 롤백해요. 체크 예외를 업무 예외로 감싸 던지면 롤백과 원인 추적을 함께 얻어요.',
  prevent: ['서비스 계층에서는 체크 예외를 업무 예외(언체크)로 바꿔 던지기', '결제 실패 테스트: 실패 뒤 주문과 재고가 그대로인지 확인', '외부 API 호출은 가능하면 트랜잭션 밖으로 (커넥션을 오래 잡지 않게)', '응답이 없는(타임아웃) 결제는 성공했을 수도 있으니, 되돌리기 전에 결제사에 결과를 조회'],
  lessons: ['java-exception', 'transactional', 'error-response']
},
{
  id: 'lost-points', title: '주문은 됐는데 포인트가 안 쌓였어요', sec: 'arch', level: '중급~심화', min: 6,
  card: '새벽 4분 동안 들어온 주문 312건에만 포인트가 없어요. 주문 서비스도 포인트 서비스도 오류를 내지 않았는데요.',
  when: '목요일 09:20', alert: '[문의] "어제 새벽 주문했는데 포인트가 안 들어왔어요" · 같은 문의 27건',
  metrics: [['포인트 누락 주문', '312건', '0건'], ['주문과 적립 불일치', '0.8%', '0%'], ['큐 장애 중 주문 실패', '0건', '0건']],
  N: {
    me: { x: 100, y: 365, label: '성준', k: 'person' },
    app: { x: 300, y: 250, label: '주문 서비스', sub: '주문 저장', k: 'server', tone: 'blue', icon: 'api' },
    mq: { x: 500, y: 135, label: '메시지 큐', sub: 'Kafka', k: 'store', tone: 'lav', icon: 'queue' },
    db: { x: 500, y: 365, label: '주문 DB', sub: 'orders', k: 'db' },
    pt: { x: 700, y: 250, label: '포인트\n서비스', sub: '적립', k: 'server', tone: 'amber', icon: 'gear' }
  },
  LINKS: [['me', 'app'], ['app', 'db'], ['app', 'mq'], ['mq', 'pt']],
  bad: ['app', 'mq'], noteBad: { mq: '02:10~02:14 응답 없음', pt: '그 시간 수신 0건' }, noteOk: { db: 'outbox 미발행 0건', pt: '중복 1건 건너뜀' },
  checks: [
    { q: '주문 DB', key: true, a: '<pre>SELECT count(*) FROM orders o\nWHERE o.status = \'PAID\'\n  AND o.created_at BETWEEN \'02:10\' AND \'02:14\'\n  AND NOT EXISTS (포인트 내역)\n→ 312</pre>누락된 주문은 <b>모두 새벽 02:10~02:14</b>에 몰려 있어요. 주문 자체는 정상으로 저장됐어요.' },
    { q: '주문 서비스 로그', key: true, a: '<pre>02:10:12 WARN  order-completed 발행 실패\n  orderId=88123 TimeoutException (60000ms)\n02:10:13 WARN  order-completed 발행 실패\n  orderId=88124 …\n(02:14:05까지 312줄)</pre>주문 커밋 뒤 이벤트 발행이 <b>시간 초과로 실패</b>했고, 경고만 남기고 넘어갔어요.' },
    { q: '이벤트 발행 코드', key: true, a: '<pre>@TransactionalEventListener(\n    phase = AFTER_COMMIT)\nvoid publish(OrderPaid e) {\n  try {\n    kafka.send("order-completed", e)\n         .get();\n  } catch (Exception ex) {\n    log.warn("발행 실패", ex);\n  }\n}</pre>커밋이 끝난 뒤 따로 보내고, 실패하면 <b>로그만 남겨요</b>. 보내야 했던 이벤트는 어디에도 기록되지 않아요.' },
    { q: 'Kafka 상태', key: true, a: '02:10~02:14 브로커 롤링 재시작으로 <b>리더 선출 중</b>이었어요. 그 사이 쓰기 요청이 시간 초과됐고, 02:14 이후 정상이에요.' },
    { q: '포인트 서비스 로그', a: '그 시간에 받은 이벤트 0건, 처리 오류도 0건이에요. 받은 이벤트는 모두 정상 처리했어요.' }
  ],
  causes: [
    { t: '주문 저장과 이벤트 발행이 따로라서(이중 쓰기), 큐가 멈춘 동안 발행에 실패한 이벤트가 그대로 사라졌다', ok: true, why: '맞아요. 커밋은 성공했는데 발행만 실패하는 틈이 있었고, 실패한 이벤트를 다시 보낼 근거가 남아 있지 않았어요.' },
    { t: '포인트 서비스가 이벤트를 받았지만 처리하다 실패했다', why: '그 시간 포인트 서비스의 수신은 0건이에요. 이벤트가 큐에 도착하지 않았어요.' },
    { t: '주문 트랜잭션이 롤백됐다', why: '주문 312건은 모두 PAID로 저장돼 있어요. 롤백됐다면 주문도 없어야 해요.' },
    { t: '소비자가 밀려서(컨슈머 랙) 아직 처리하지 못했다', why: '하루가 지나도 안 쌓였고, 큐에 해당 메시지가 아예 없어요. 늦은 게 아니라 사라진 거예요.' }
  ],
  fixes: [
    { t: '아웃박스 패턴: 이벤트를 주문과 같은 트랜잭션으로 outbox 테이블에 저장하고 발행기가 보내게 하며, 포인트 서비스는 이벤트 id로 멱등 처리. 누락 312건은 주문 기준으로 다시 발행', v: 'best', why: '큐가 멈춰도 이벤트가 DB에 남아 다시 보내져요. 다시 보낼 때 생길 수 있는 중복은 멱등 처리로 걸러요.' },
    { t: '발행에 실패하면 메모리에서 3번 재시도한다', v: 'part', why: '짧은 장애는 넘길 수 있지만, 재시도 중에 서버가 재시작되거나 장애가 길면 여전히 사라져요.' },
    { t: 'kafka.send를 트랜잭션 안, 저장보다 먼저 실행한다', v: 'bad', why: '이번엔 반대로 커밋이 실패했는데 적립만 되는 유령 이벤트가 생겨요. 순서를 바꿔도 틈은 그대로예요.' },
    { t: 'Kafka 브로커를 늘려 장애를 줄인다', v: 'bad', why: '장애를 줄여도 0은 아니에요. 발행이 실패하는 순간 이벤트가 사라지는 구조는 그대로예요.' }
  ],
  wrap: '서로 다른 두 곳(DB와 큐)에 쓰면 한쪽만 성공하는 틈이 생겨요. "보낼 이벤트"를 데이터와 같은 트랜잭션에 기록해 두면 틈이 없어지고, 대신 생기는 중복은 받는 쪽에서 걸러요.',
  prevent: ['주문 수와 적립 수를 매일 맞춰 보는 대사 작업', 'outbox 미발행 건수와 가장 오래된 행의 나이를 지표로', '소비자는 이벤트 id 유니크 키로 멱등 처리'],
  lessons: ['outbox', 'mq', 'saga']
},
{
  id: 'thread-starve', title: '이벤트 때 서버가 멈춘 것처럼 느려요', sec: 'java', level: '중급', min: 6,
  card: '타임 세일이 시작되자 주문 응답이 10초. 그런데 서버 CPU는 12%로 한가해요. 무엇이 막고 있을까요?',
  when: '금요일 20:00', alert: '[알림] POST /orders p95 9.8초 (기준 2초) · 시간 초과 23%',
  metrics: [['p95 응답', '9.8초', '1.3초'], ['시간 초과', '23%', '0.2%'], ['서버 CPU', '12%', '38%']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 250, label: '주문 서버', sub: 'Tomcat 스레드 200', k: 'server', tone: 'blue', icon: 'server' },
    pay: { x: 500, y: 135, label: '결제사 API', sub: '외부', k: 'server', tone: 'cream', icon: 'globe' },
    db: { x: 500, y: 365, label: '주문 DB', k: 'db' }
  },
  LINKS: [['user', 'app'], ['app', 'pay'], ['app', 'db']],
  bad: ['app', 'pay'], noteBad: { app: '스레드 200/200 · 대기 1,400', pay: '응답 1.2초 → 3초' }, noteOk: { app: '가상 스레드 · 동시 호출 300', pay: '시간 초과 3초' },
  checks: [
    { q: '서버 지표', key: true, a: '<pre>CPU                 12%\n힙 메모리           41%\ntomcat.threads.busy 200 / 200\n요청 대기열          1,400</pre>CPU와 메모리는 여유로운데 <b>요청 스레드가 전부 사용 중</b>이고 줄이 길어요.' },
    { q: '스레드 덤프', key: true, a: '<pre>"http-nio-8080-exec-17" WAITING\n  at java.net.SocketInputStream.read\n  at PayClient.pay(PayClient.java:42)\n… 같은 모양 196개</pre>스레드 대부분이 <b>결제사 응답을 기다리며 멈춰</b> 있어요.' },
    { q: '결제사 응답 시간과 클라이언트 설정', key: true, a: '평소 1.2초이던 결제사 응답이 세일 시작 후 <b>3초</b>로 늘었어요. 결제 클라이언트에는 <b>읽기 시간 초과 설정이 없어서</b> 느린 응답을 끝까지 기다려요.' },
    { q: 'DB 지표', a: '커넥션 6 / 10 사용, 느린 쿼리 0건. DB는 여유가 있어요.' }
  ],
  causes: [
    { t: '결제사 응답이 느려지자 요청 스레드 200개가 모두 기다림에 묶였고, 나머지 요청은 스레드가 빌 때까지 줄을 섰다', ok: true, why: '맞아요. 블로킹 호출이 스레드를 쥐고 있어서, 처리량이 "스레드 200 ÷ 한 건 3초 ≈ 초당 67건"으로 떨어졌어요.' },
    { t: 'CPU가 부족하다', why: 'CPU는 12%예요. 일을 하는 게 아니라 기다리느라 바빠요.' },
    { t: 'DB 커넥션 풀이 모자란다', why: '커넥션은 6 / 10으로 여유가 있어요. 스레드는 DB가 아니라 결제사를 기다리고 있어요.' },
    { t: '메모리 누수로 GC가 오래 걸린다', why: '힙은 41%이고 스레드 덤프에 GC 대기가 없어요.' }
  ],
  fixes: [
    { t: '결제 클라이언트에 시간 초과(예: 3초)를 걸고, 가상 스레드를 켜서 기다림을 싸게 만들고, 결제사 동시 호출 수는 세마포어로 결제사 한도에 맞춰 제한한다', v: 'best', why: '기다림이 OS 스레드를 쥐지 않아 줄이 사라지고, 시간 초과로 무한 대기를 막고, 결제사에 한꺼번에 몰리지 않게 지켜요.' },
    { t: '가상 스레드만 켠다', v: 'part', why: '줄은 사라지지만 결제사에 수천 건이 한꺼번에 가서 거절당할 수 있고, 시간 초과가 없으면 느린 응답이 계속 쌓여요.' },
    { t: '톰캣 최대 스레드를 200에서 2,000으로 늘린다', v: 'part', why: '당장 줄은 줄지만 스레드마다 메모리와 전환 비용이 들고, 결제사가 더 느려지면 다시 막혀요.' },
    { t: '서버 CPU를 두 배로 늘린다', v: 'bad', why: 'CPU는 이미 한가해요. 막힌 곳은 기다리는 스레드의 수예요.' }
  ],
  wrap: 'CPU는 한가한데 느리다면 "무엇을 기다리고 있나"를 스레드 덤프로 보세요. 외부 호출에는 항상 시간 초과를 걸고, 가상 스레드로 기다림을 싸게 만들되 뒤쪽 자원의 한계는 따로 지켜요.',
  prevent: ['모든 외부 호출에 연결·읽기 시간 초과 설정', 'tomcat.threads.busy와 요청 대기열을 대시보드에', '외부 API 동시 호출 수 제한과 서킷 브레이커'],
  lessons: ['virtual-thread', 'resilience', 'conn-pool']
},
{
  id: 'deep-page', title: '게시판 뒤 페이지만 느려요', sec: 'data', level: '입문~중급', min: 5,
  card: '1페이지는 8ms인데 2만 페이지 근처는 3초. 밤마다 DB CPU가 85%까지 올라가요. 쿼리는 하나뿐인데요.',
  when: '월요일 03:30', alert: '[알림] board-db CPU 85% (기준 70%) · 느린 쿼리 분당 340건',
  metrics: [['깊은 페이지 응답', '3.2초', '25ms'], ['DB CPU', '85%', '20%'], ['요청당 읽은 행', '평균 40만', '20']],
  N: {
    bot: { x: 100, y: 365, label: '사용자·검색 봇', k: 'crowd' },
    app: { x: 300, y: 250, label: '게시판 API', sub: 'GET /posts', k: 'server', tone: 'blue', icon: 'server' },
    db: { x: 500, y: 365, label: '게시판 DB', sub: 'posts 50만 행', k: 'db' }
  },
  LINKS: [['bot', 'app'], ['app', 'db']],
  bad: ['db'], noteBad: { db: 'OFFSET 419980 · 42만 행 읽음', app: '3.2초' }, noteOk: { db: 'WHERE id < ? · 20행', app: '25ms' },
  checks: [
    { q: '접근 로그', key: true, a: '<pre>03:30:01 GET /posts?page=21000  bot\n03:30:01 GET /posts?page=21001  bot\n03:30:02 GET /posts?page=21002  bot\n…</pre>검색 봇이 <b>아주 깊은 페이지</b>를 차례로 긁고 있어요.' },
    { q: '느린 쿼리 로그', key: true, a: '<pre>Query_time: 3.1  Rows_examined: 420000\nSELECT * FROM posts\nORDER BY id DESC\nLIMIT 20 OFFSET 419980;</pre>돌려준 건 20행인데 <b>42만 행을 읽었어요</b>.' },
    { q: '실행 계획', key: true, a: '<pre>type: index   key: PRIMARY\nrows: 420000  Extra: Backward index scan</pre>기본 키 인덱스는 쓰고 있어요. 다만 OFFSET만큼 <b>인덱스를 따라 하나씩 세며</b> 지나가요.' },
    { q: '1페이지 응답', a: '<code>page=1</code>은 8ms, 읽은 행 20개예요. 같은 쿼리가 앞쪽에서는 빨라요.' }
  ],
  causes: [
    { t: 'OFFSET 방식이라 깊은 페이지일수록 앞의 행을 전부 읽고 버린다', ok: true, why: '맞아요. 2만 페이지면 42만 행을 읽어 마지막 20행만 써요. 봇이 깊은 페이지를 연달아 열어 DB CPU가 올라갔어요.' },
    { t: 'id에 인덱스가 없다', why: '실행 계획에서 PRIMARY 인덱스를 쓰고 있어요. 인덱스가 있어도 OFFSET은 앞의 행을 세며 지나가요.' },
    { t: '커넥션 풀이 작다', why: '느린 건 쿼리 하나하나의 실행 시간이에요. 커넥션 대기는 없어요.' },
    { t: '게시글 본문이 커서 전송이 느리다', why: '20행만 돌려줘요. 시간은 읽고 버리는 42만 행에서 나와요.' }
  ],
  fixes: [
    { t: '목록 API를 커서 방식(WHERE id < 마지막 id)으로 바꾸고, 페이지 번호 화면은 깊이를 제한하며, 봇에는 사이트맵으로 글 주소를 알려 준다', v: 'best', why: '깊이와 상관없이 20행만 읽어요. 봇도 깊은 목록을 긁지 않고 사이트맵으로 글을 찾아요.' },
    { t: 'id만 먼저 뽑는 하위 쿼리로 조인해 버리는 양을 줄인다', v: 'part', why: '인덱스만 훑어서 꽤 빨라지지만, 여전히 OFFSET만큼 세며 지나가서 더 깊어지면 다시 느려져요.' },
    { t: '목록 응답을 캐시한다', v: 'part', why: '같은 페이지를 다시 열 때만 빨라요. 봇은 매번 다른 깊은 페이지를 열어서 효과가 적어요.' },
    { t: 'DB 사양을 올린다', v: 'bad', why: '읽고 버리는 일을 더 빨리 할 뿐이에요. 데이터가 늘면 다시 느려져요.' }
  ],
  wrap: '첫 페이지는 빠른데 뒤 페이지만 느리면 OFFSET을 의심하세요. "어디까지 봤는지"를 값(커서)으로 기억하면 깊이와 상관없이 일정해요.',
  prevent: ['목록 API는 기본으로 커서 방식', '페이지 번호는 최대 깊이를 정해 두기', '느린 쿼리 로그에서 Rows_examined를 함께 보기'],
  lessons: ['pagination', 'join-plan', 'index']
},
{
  id: 'unknown-column', title: '배포하자마자 Unknown column', sec: 'ops', level: '입문~중급', min: 5,
  card: '스테이징에서 다 확인하고 운영에 배포했는데, 회원·주문 API가 전부 500이에요. 테스트도 다 통과했는데요.',
  when: '화요일 11:05', alert: '[알림] shop-api 5xx 비율 31% (기준 1%) · 11:04 v2.5 배포 직후부터',
  metrics: [['5xx 비율', '31%', '0%'], ['영향받은 API', '회원·주문', '없음'], ['환경 간 스키마 차이', '열 1개', '0']],
  N: {
    user: { x: 100, y: 365, label: '사용자', k: 'crowd' },
    app: { x: 300, y: 250, label: 'API 서버', sub: 'v2.5', k: 'server', tone: 'blue', icon: 'server' },
    ci: { x: 500, y: 135, label: 'CI/CD', sub: '빌드·테스트·배포', k: 'server', tone: 'orange', icon: 'gear' },
    db: { x: 500, y: 365, label: '운영 DB', sub: 'MySQL', k: 'db' }
  },
  LINKS: [['user', 'app'], ['ci', 'app'], ['app', 'db']],
  bad: ['app', 'db'], noteBad: { app: 'SQLSyntaxErrorException', db: 'nickname 열 없음' }, noteOk: { app: 'v2.5 정상', db: 'flyway V7 적용' },
  checks: [
    { q: '애플리케이션 로그', key: true, a: '<pre>11:04:31 ERROR SQLSyntaxErrorException:\n  Unknown column \'m.nickname\' in \'field list\'\n  at MemberRepository.findById\n(회원을 읽는 모든 API에서 반복)</pre>새 버전 코드가 <b>nickname 열</b>을 찾는데 없어요.' },
    { q: '운영 DB와 스테이징 DB', key: true, a: '<pre>-- 스테이징\nSHOW COLUMNS FROM member;  … nickname ✓\n-- 운영\nSHOW COLUMNS FROM member;  … nickname 없음</pre>두 환경의 <b>스키마가 달라요</b>.' },
    { q: '변경 이력', key: true, a: 'PR에는 엔티티 코드 변경만 있고 SQL 파일이 없어요. 팀 채팅에 "스테이징 DB에 nickname 추가해 둠"이라는 메시지가 있어요. <b>손으로 ALTER</b>했고, 운영에는 아무도 실행하지 않았어요.' },
    { q: 'CI 테스트 설정', key: true, a: '<pre>spring.jpa.hibernate.ddl-auto: create\nspring.datasource.url: jdbc:h2:mem:test</pre>테스트는 매번 <b>엔티티로부터 테이블을 새로 만들어서</b> 열이 빠진 걸 알 수 없었어요.' }
  ],
  causes: [
    { t: '스키마 변경이 코드와 함께 관리되지 않아, 손으로 바꾼 스테이징과 달리 운영 DB에만 열이 빠졌다', ok: true, why: '맞아요. 코드는 버전 관리되는데 스키마는 사람의 기억에 맡겨져 있었고, 테스트도 엔티티로 테이블을 만들어 차이를 숨겼어요.' },
    { t: '엔티티의 열 이름에 오타가 있다', why: '같은 코드가 스테이징에서는 잘 돌아요. 코드가 아니라 DB가 달라요.' },
    { t: '운영 DB 계정에 권한이 없다', why: '권한 문제라면 Access denied가 나요. 로그는 열이 없다고 말해요.' },
    { t: '배포 중 커넥션이 끊겼다', why: '배포가 끝난 뒤에도 같은 오류가 계속돼요. 연결 문제가 아니에요.' }
  ],
  fixes: [
    { t: '이전 버전으로 되돌려 장애를 멈춘 뒤, Flyway로 V7__add_nickname.sql을 추가하고, CI에서 실제 MySQL(Testcontainers)에 마이그레이션을 실행해 검증한다', v: 'best', why: '스키마 변경이 코드와 같은 PR에 들어가 모든 환경에 같은 순서로 적용되고, 빠진 변경은 배포 전에 잡혀요.' },
    { t: '운영 DB에 지금 손으로 ALTER를 실행한다', v: 'part', why: '이번 장애는 멈추지만, 다음 변경에서 똑같이 반복될 수 있어요. 기록도 남지 않아요.' },
    { t: '운영에서 ddl-auto: update를 켠다', v: 'bad', why: '엔티티를 보고 알아서 바꾸는 건 예측하기 어렵고, 열 이름 변경·삭제는 제대로 처리하지 못해요. 운영 스키마를 자동으로 바꾸는 건 위험해요.' },
    { t: '서버를 다시 시작한다', v: 'bad', why: '스키마가 그대로라 같은 오류가 다시 나요.' }
  ],
  wrap: '"운영에서만 터진다"면 환경 간 차이(스키마·설정·비밀값)를 먼저 의심하세요. 스키마 변경을 버전 파일로 코드와 함께 두면 모든 환경이 같은 상태가 돼요. 무중단 배포라면 열을 먼저 추가하고 코드를 나중에 배포하는 순서도 지켜요.',
  prevent: ['스키마 변경은 마이그레이션 파일로만 (PR 리뷰에서 확인)', 'CI에서 실제 DB 엔진으로 마이그레이션 실행', '앱 시작 시 스키마 검증(ddl-auto: validate)'],
  lessons: ['db-migration', 'cicd', 'zero-downtime']
}
];
