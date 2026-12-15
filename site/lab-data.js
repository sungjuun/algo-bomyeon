/* 알고 보면 · 실험실 장애 해결 시나리오 데이터
   형식
   id, title, sec(섹션 번호), level, min(분), card(목록 설명), alert(알림 문구), when(시각)
   metrics: [[이름, 장애 중 값, 해결 후 값]]
   N, LINKS: 그림 (draw.js 노드 형식), bad: 문제 노드, noteBad/noteOk: {노드: 꼬리표}
   checks: [{q: 확인할 곳, a: 찾은 것(HTML), key: 핵심 단서 여부}]
   causes / fixes: [{t: 선택지, ok 또는 v('best'|'part'|'bad'), why: 해설}]
   wrap: 정리 문단, prevent: 재발 방지, lessons: 관련 레슨 id
   수치는 모두 학습용 예시예요. */
window.LAB = [
{
  id: 'deploy-502', title: '배포 직후 502', sec: '06', level: '입문', min: 6,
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
  id: 'pool-exhaust', title: 'DB는 멀쩡한데 API가 전부 500', sec: '04', level: '중급', min: 7,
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
  id: 'oversell', title: '타임딜 재고 초과 판매', sec: '03', level: '입문~중급', min: 6,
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
  id: 'stampede', title: '정각마다 DB CPU 100%', sec: '05', level: '중급', min: 6,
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
  id: 'n-plus-one', title: '주문 목록만 유독 느려요', sec: '04', level: '입문~중급', min: 5,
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
  id: 'cors-preflight', title: '브라우저에서만 API가 막혀요', sec: '02', level: '입문', min: 5,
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
}
];
