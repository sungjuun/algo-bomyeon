const UNIT='구매자';
const STOPS=['100','1K','10K','100K','1M','5M'],USERS=['100명','1,000명','1만 명','10만 명','100만 명','500만 명'];
const N={
  users:{x:150,y:440,label:'주문하는 사람들',k:'crowd',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'주문 서버',sub:'주문·결제 요청',k:'server',tone:'blue',icon:'server',face:1},
  idem:{x:530,y:105,label:'멱등 키\n저장소',sub:'Redis · 24시간',k:'store',tone:'amber',icon:'key',face:1},
  settle:{x:775,y:150,label:'정산·대사',sub:'매일 새벽 맞춰 보기',k:'server',tone:'coral',icon:'chart',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'주문·재고·결제',k:'db',face:1},
  pg:{x:865,y:270,label:'결제 대행',sub:'PG사',k:'server',tone:'kakao',icon:'api',face:1},
  queue:{x:560,y:510,label:'주문 이벤트\n큐',sub:'결제 뒤 할 일',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'워커',sub:'포인트·알림·배송',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'상품을 골라 결제 버튼을 누르는 사람들이에요. 응답이 늦으면 버튼을 또 누르고, 결제 중에 앱을 닫기도 해요.'},
  app:{d:'주문을 만들고, 재고를 줄이고, 결제를 요청하고, 결과에 따라 주문 상태를 바꿔요.',lesson:'transactional'},
  db:{d:'주문, 재고, 결제 기록을 저장해요. 돈과 재고가 걸린 변경은 한 트랜잭션으로 묶고, 재고는 <code>UPDATE … SET stock = stock - 1 WHERE id = ? AND stock &gt; 0</code>처럼 조건을 걸어 줄여요.',lesson:'transactional'},
  pg:{d:'카드 결제를 대신 처리해 주는 외부 서비스예요. 내 서버가 고칠 수 없는 곳이라 느려질 수도, 멈출 수도, 같은 결과 알림(웹훅)을 두 번 보낼 수도 있어요.',lesson:'resilience'},
  lb:{d:'주문 요청을 여러 주문 서버에 나눠 줘요. 서버 하나가 죽어도 나머지가 받아요.',lesson:'scale-out'},
  idem:{d:'요청마다 붙은 멱등 키(<code>Idempotency-Key</code>)와 그 처리 결과를 기억해요. 같은 키가 다시 오면 결제를 또 하지 않고 처음 결과를 그대로 돌려줘요.',lesson:'dedupe'},
  queue:{d:'"결제 완료" 같은 이벤트를 줄 세워 둬요. 포인트 적립이나 알림이 잠깐 실패해도 이벤트는 남아 있어서 다시 처리할 수 있어요.',lesson:'mq'},
  worker:{d:'큐에서 이벤트를 꺼내 포인트 적립, 알림 발송, 배송 요청을 해요. 같은 이벤트가 두 번 와도 한 번만 반영되게 이벤트 ID로 확인해요.',lesson:'mq'},
  settle:{d:'매일 새벽 결제 대행사의 거래 내역과 우리 DB의 결제 기록을 한 건씩 맞춰 봐요(대사). "돈은 빠져나갔는데 주문이 없음" 같은 어긋난 건을 찾아 취소하거나 사람에게 알려요.',lesson:'logging'}
};
const STAGES=[
 {t:'주문 하나는 트랜잭션 하나',les:['transactional','locks'],chips:['100','1 미만','1천 건','1','결제 연동 전'],
  p:['작은 온라인 가게예요. 주문 서버 한 대와 DB 하나로 시작해요. 아직 실제 카드 결제는 없고 무통장 입금만 받아요.','주문 만들기, 재고 줄이기, 결제 기록 남기기는 <b>한 트랜잭션</b>이에요. 중간에 실패하면 전부 되돌려서 "주문은 있는데 재고는 그대로" 같은 반쪽 상태가 남지 않게 해요. 재고는 남아 있을 때만 줄어들게 조건을 걸어요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'외부 결제사를 붙이면',les:['card-pay','resilience','transactional','rest-status'],chips:['1K','5','2만 건','1','두 번 결제'],
  p:['카드 결제를 받으려고 결제 대행(PG)을 붙여요. 결제 요청은 몇 초씩 걸리니, 그동안 <b>DB 트랜잭션을 열어 두지 않아요</b>. 주문을 "결제 대기"로 먼저 저장하고, 결제 결과가 오면 "결제 완료"나 "실패"로 바꿔요.','결제 요청에는 타임아웃을 꼭 둬요. 타임아웃이 났다면 결제가 됐는지 안 됐는지 <b>모르는 상태</b>예요. 바로 다시 결제하지 말고 결제사에 주문 번호로 결과를 조회해요.'],
  nodes:['users','app','db','pg'],links:[['users','app','req'],['app','db','req'],['app','pg','req']],
  desc:{db:{d:'주문 상태가 "결제 대기 → 결제 완료 / 실패 / 확인 중"으로 바뀌어요. 상태 바꾸기는 <code>WHERE status = \'결제 대기\'</code>처럼 지금 상태를 조건으로 걸어 두 번 바뀌지 않게 해요.',lesson:'transactional'}}},
 {t:'버튼을 두 번 누르면: 멱등 키',les:['dedupe','redis'],chips:['10K','50','30만 건','2','결제사 장애 전파'],
  p:['응답이 늦으면 사람들은 결제 버튼을 또 눌러요. 앱은 네트워크가 끊기면 같은 요청을 다시 보내요. 아무 대비가 없으면 <b>한 주문에 결제가 두 번</b> 돼요.','브라우저가 주문 화면을 열 때 무작위 <b>멱등 키</b>를 만들어 요청에 붙여요. 서버는 키를 먼저 기록하고(없을 때만), 같은 키가 다시 오면 처음 결과를 돌려줘요. 결제사가 보내는 결과 알림도 결제 ID에 유니크 제약을 걸어 한 번만 반영해요.'],
  nodes:['users','app','db','pg','idem'],count:{app:2},links:[['users','app','req'],['app','idem','req'],['app','db','req'],['app','pg','req']],
  desc:{pg:{d:'결제 결과 알림(웹훅)은 응답이 늦으면 다시 와요. 결제 ID를 유니크 키로 저장해 두 번째 알림은 "이미 처리함"으로 끝내요.',lesson:'dedupe'}}},
 {t:'결제사가 느려지면: 차단기',les:['resilience','scale-out','monitoring'],chips:['100K','500','500만 건','4','뒷일 누락'],
  p:['주문 서버를 네 대로 늘리고 로드 밸런서를 앞에 둬요. 그런데 결제사가 10초씩 늦게 답하기 시작하면 주문 서버의 스레드가 모두 결제 응답만 기다리다 <b>상품 조회까지 멈춰요</b>.','결제 호출에는 짧은 타임아웃, 결제 전용 스레드 묶음(벌크헤드), 그리고 <b>서킷 브레이커</b>를 둬요. 실패가 이어지면 잠시 결제사 호출을 멈추고 "결제가 지연되고 있어요"라고 바로 알려 줘요. 결제사 응답 시간과 실패율은 대시보드로 계속 봐요.'],
  nodes:['users','lb','app','db','pg','idem'],count:{app:4},links:[['users','lb','req'],['lb','app','req'],['app','idem','req'],['app','db','req'],['app','pg','req']],
  desc:{pg:{d:'느린 외부 서비스는 죽은 서비스보다 위험해요. 기다리는 요청이 쌓여 우리 서버까지 멈추게 하니까요. 타임아웃과 서킷 브레이커로 피해를 결제 기능 안에 가둬요.',lesson:'resilience'}}},
 {t:'결제 뒤 할 일은 이벤트로: 아웃박스',les:['mq','saga','dedupe'],chips:['1M','피크 3,000','5천만 건','10','금액 불일치'],
  p:['결제가 끝나면 포인트 적립, 알림, 배송 요청이 이어져요. 이걸 주문 요청 안에서 다 하면 느리고, 하나만 실패해도 주문 전체가 실패해요. 그래서 <b>이벤트 큐</b>에 넘기고 워커가 뒤에서 처리해요.','그런데 "DB에 저장 성공, 큐 전송 실패"면 이벤트가 사라져요. 그래서 주문을 저장하는 <b>같은 트랜잭션</b>에서 아웃박스 테이블에 이벤트를 함께 적고, 따로 읽어 큐로 보내요(아웃박스 패턴). 이벤트는 두 번 갈 수 있으니 워커는 이벤트 ID로 중복을 걸러요.'],
  nodes:['users','lb','app','db','pg','idem','queue','worker'],count:{app:10},
  desc:{db:{d:'주문과 함께 <code>outbox</code> 테이블에 "결제 완료" 이벤트를 같은 트랜잭션으로 적어요. 둘 다 저장되거나 둘 다 안 되니 이벤트가 사라지지 않아요. 아직 안 보낸 행을 읽어 큐로 보내고 보냄 표시를 해요.',lesson:'mq'}},
  links:[['users','lb','req'],['lb','app','req'],['app','idem','req'],['app','db','write'],['app','pg','req'],['db','queue','job'],['queue','worker','job'],['worker','db','write']]},
 {t:'돈은 매일 맞춰 봐요: 정산과 대사',les:['logging','tracing','incident-response'],chips:['5M','피크 1.5만','3억 건','20','매일 확인'],
  p:['하루 수십만 건이 오가면 아무리 조심해도 <b>드문 어긋남</b>이 생겨요. 결제는 됐는데 타임아웃으로 주문이 "실패"로 남거나, 환불이 결제사에만 반영되는 식이에요.','매일 새벽 정산 배치가 결제사의 거래 내역 파일과 우리 결제 기록을 한 건씩 맞춰 봐요. 어긋난 건은 자동으로 취소·환불하거나 담당자에게 알리고, 주문 번호로 로그와 추적 기록을 찾아 원인을 고쳐요.'],
  nodes:['users','lb','app','db','pg','idem','queue','worker','settle'],count:{app:20},
  links:[['users','lb','req'],['lb','app','req'],['app','idem','req'],['app','db','write'],['app','pg','req'],['db','queue','job'],['queue','worker','job'],['worker','db','write'],['settle','pg','req'],['settle','db','req']]}
];
const CHIPS=[['구매자','users'],['초당 주문','rps'],['쌓인 주문','data'],['주문 서버','srv'],['남은 위험','cost']];
