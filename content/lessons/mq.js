const N={
  web:{x:60,y:300,label:'주문 앱',k:'laptop'},
  api:{x:255,y:190,label:'주문 API',sub:'주문 저장',k:'server',tone:'blue',icon:'api'},
  db:{x:450,y:80,label:'주문 DB',sub:'orders · outbox',k:'db'},
  mq:{x:450,y:300,label:'메시지 큐',sub:'Kafka · RabbitMQ',k:'store',tone:'lav',icon:'queue'},
  w1:{x:645,y:190,label:'알림 워커',sub:'메일·푸시',k:'server',tone:'green',icon:'gear'},
  w2:{x:645,y:410,label:'포인트 워커',sub:'적립',k:'server',tone:'amber',icon:'gear'},
  e1:{x:645,y:190,label:'메일 발송',sub:'2초',k:'server',tone:'green',icon:'gear'},
  e2:{x:645,y:410,label:'포인트 적립',sub:'0.5초',k:'server',tone:'amber',icon:'gear'},
  dlq:{x:840,y:300,label:'실패 보관함',sub:'DLQ',k:'store',tone:'red',icon:'queue'},
  mail:{x:840,y:80,label:'메일 서버',sub:'SMTP',k:'server',tone:'cream',icon:'chat'}
};
const LINKS=[['web','api'],['api','db'],['api','mq'],['mq','w1'],['mq','w2'],['w1','dlq'],['w2','dlq'],['api','e1'],['api','e2'],['w1','mail']];
const S=[
 {note:['api','응답까지 3.2초'],t:'주문 하나에 할 일이 너무 많아요',tag:'문제',cap:'동기 처리',b:'주문 API가 주문을 저장한 뒤 <b>그 자리에서</b> 알림 메일을 보내고(2초), 포인트를 쌓고, 통계도 갱신해요. 사용자는 이걸 다 기다려야 응답을 받아요. 메일 서버가 죽으면 <b>주문까지 실패</b>해요.',i:'사용자가 지금 꼭 알아야 하는 건 "주문이 저장됐는지"뿐이에요. 나머지는 <b>조금 뒤에 해도</b> 되는 일이에요.',show:['web','api','db','e1','e2'],
  flow:[['web','api','q','주문'],['api','db','ok','저장'],['api','e1','wait','메일 2초'],['api','e2','wait','포인트'],['api','web','bad','3.2초 뒤 응답']],c:['한 번에 다','3.2초','메일 장애 = 주문 실패','–'],w:2},
 {note:['mq','"주문 완료" 메시지'],t:'할 일은 큐에 맡기고 바로 응답',tag:'비동기',cap:'발행',b:'주문을 저장한 뒤 "주문 101번 완료"라는 <b>메시지</b>만 큐에 넣고 바로 응답해요. 메시지를 넣는 쪽을 <b>생산자</b>(producer)라고 해요.<pre>@Transactional\npublic long order(OrderReq r) {\n  Order o = orders.save(Order.of(r));\n  kafka.send("order-completed",\n      String.valueOf(o.getId()),\n      new OrderCompleted(o.getId()));\n  // 7단계: 커밋 전 발행의 문제\n  return o.getId();\n}</pre>',i:'응답 시간은 주문 저장 시간과 거의 같아져요. 메일, 포인트는 사용자가 기다리지 않는 <b>뒤쪽</b>에서 처리돼요.',show:['web','api','db','mq'],
  flow:[['web','api','q','주문'],['api','db','ok','저장'],['api','mq','q','주문 101 완료'],['api','web','ok','201 · 0.1초']],c:['큐에 맡김','0.1초','–','–'],good:1},
 {note:['w1','각자 자기 속도로'],t:'워커가 꺼내서 처리해요',tag:'소비',cap:'소비',b:'알림 워커와 포인트 워커가 큐에서 메시지를 꺼내 각자 일을 해요. 꺼내는 쪽은 <b>소비자</b>(consumer)예요. Kafka라면 두 워커가 <b>각자의 그룹</b>으로 같은 메시지를 하나씩 받아요.<pre>@KafkaListener(\n  topics = "order-completed",\n  groupId = "notify")\nvoid onOrder(OrderCompleted e) {\n  mail.sendReceipt(e.orderId());\n}</pre>',i:'새 기능(예: 추천 갱신)이 필요하면 주문 API는 그대로 두고 <b>소비자만 하나 더</b> 붙이면 돼요.',show:['web','api','db','mq','w1','w2'],
  flow:[['mq','w1','ok','주문 101'],['mq','w2','ok','주문 101']],c:['큐에 맡김','0.1초','–','–']},
 {note:['mq','메시지 쌓여서 기다림'],down:['mail'],t:'한쪽이 아파도 주문은 계속',tag:'장점',cap:'장애 격리',b:'메일 서버가 30분 동안 죽었어요. 알림 워커는 실패하지만 주문 API는 <b>평소처럼</b> 메시지만 넣고 응답해요. 메일 서버가 살아나면 쌓인 메시지를 차례로 처리해요.',i:'몰릴 때도 같아요. 이벤트로 주문이 몰리면 메시지가 큐에 쌓이고, 워커는 감당할 만큼씩 꺼내요. 밀리면 <b>워커만 늘리면</b> 돼요.',show:['web','api','db','mq','w1','w2','mail'],
  flow:[['api','mq','q','계속 발행'],['mq','w1','q','메일 보내기'],['w1','mail','bad','연결 실패'],['mq','w2','ok','포인트는 정상']],c:['큐에 맡김','0.1초','메일만 늦어짐','–'],good:2},
 {note:['dlq','3번 실패 → 보관'],t:'계속 실패하는 메시지는 따로',tag:'실패',cap:'재시도 · DLQ',b:'일시적 실패는 잠시 뒤 <b>다시 시도</b>해요. 그런데 이메일 주소가 잘못된 메시지는 백 번 해도 실패해요. 정해진 횟수를 넘으면 <b>DLQ</b>(Dead Letter Queue)로 옮기고 다음 메시지로 넘어가요.',i:'DLQ가 없으면 실패 메시지 하나가 큐를 <b>막아</b> 뒤의 정상 메시지까지 멈출 수 있어요. DLQ에 쌓이면 알림을 받고 사람이 확인해요.',show:['api','mq','w1','w2','dlq'],
  flow:[['mq','w1','q','시도 1'],['mq','w1','q','시도 2'],['w1','dlq','bad','3번 실패 → DLQ'],['mq','w1','ok','다음 메시지']],c:['큐에 맡김','0.1초','격리됨','DLQ 확인'],good:2},
 {note:['w2','같은 메시지 두 번 ?!'],t:'같은 메시지가 두 번 올 수 있어요',tag:'주의',cap:'중복 전달',b:'워커가 포인트를 쌓고 "처리했어"(ack)를 보내기 직전에 죽으면, 큐는 처리 안 된 줄 알고 <b>다시 보내요</b>. 대부분의 큐는 "최소 한 번"(at-least-once) 전달이라 <b>중복</b>이 생길 수 있어요.<pre>@Transactional\nvoid onOrder(OrderCompleted e) {\n  long id = e.orderId();\n  if (!processed.insertIfAbsent(id))\n    return;              // 이미 처리함\n  points.earnFor(id);\n}</pre>',i:'소비자는 <b>멱등</b>하게 만들어요. 메시지 ID(여기서는 주문 번호)를 처리 기록 테이블에 UNIQUE로 남기고, 이미 있으면 건너뛰어요("중복 요청 막기와 전략 비교" 레슨과 같은 방법).',show:['api','mq','w1','w2'],
  flow:[['mq','w2','ok','주문 101'],['w2','mq','bad','ack 전에 죽음'],['mq','w2','wait','주문 101 다시']],c:['큐에 맡김','0.1초','격리됨','멱등 처리'],w:3},
 {note:['db','같은 트랜잭션에 outbox 저장'],t:'DB 저장과 메시지 발행이 어긋나면',tag:'심화',cap:'아웃박스',b:'주문은 커밋됐는데 메시지 발행이 실패하면 알림이 영영 안 가요. 반대로 메시지는 갔는데 커밋이 롤백되면 없는 주문의 알림이 가요. 그래서 메시지를 주문과 <b>같은 트랜잭션</b>으로 <code>outbox</code> 테이블에 저장하고, 별도 발행기가 읽어서 큐로 보내요.<pre>@Transactional\npublic void order(OrderReq r) {\n  Order o = orders.save(Order.of(r));\n  outbox.save(new Outbox(\n      "order-completed", o.toEventJson()));\n}\n// 발행기가 outbox 행을 Kafka로 보내고\n// 보낸 행에 표시해요</pre>',i:'이게 <b>트랜잭셔널 아웃박스</b> 패턴이에요. DB 트랜잭션 하나로 "주문 저장"과 "보낼 메시지"를 함께 확정해요.',show:['web','api','db','mq'],
  flow:[['api','db','ok','orders + outbox (한 트랜잭션)'],['db','mq','q','발행기가 전달']],c:['아웃박스','0.1초','격리됨','어긋남 방지'],good:3},
 {note:['mq','지금 vs 나중'],t:'정리',tag:'정리',cap:'정리',b:'<pre>좋은 점   빠른 응답, 장애 격리, 완충, 확장\n준비할 것 재시도·DLQ, 멱등 소비자,\n          아웃박스, 큐 길이 모니터링\n안 맞는 곳 결과가 지금 바로 필요한 일\n          (결제 승인, 재고 확인)</pre>',i:'"사용자가 이 결과를 <b>지금</b> 봐야 하나?"를 기준으로 나눠요. 아니라면 큐로 보내는 걸 고려해 보세요.',show:['web','api','db','mq','w1','w2','dlq'],
  flow:[['api','mq','q',''],['mq','w1','ok',''],['mq','w2','ok','']],c:['상황별','빠름','격리','멱등 · DLQ'],good:2}
];
const LEARN=[['동기 처리의 문제',0],['생산자와 메시지 발행',1],['소비자와 확장',2],['장애 격리와 완충',3],['재시도와 DLQ',4],['중복 전달과 멱등성',5],['트랜잭셔널 아웃박스',6]];
