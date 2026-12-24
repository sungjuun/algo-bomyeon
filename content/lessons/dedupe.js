const N={
  users:{x:100,y:280,label:'사용자 200명',k:'crowd'},
  api:{x:330,y:235,label:'API 서버',sub:'Spring Boot',k:'server',icon:'api'},
  redis:{x:585,y:135,label:'Redis',sub:'재고 카운터',k:'redis'},
  db:{x:585,y:335,label:'MySQL',sub:'이벤트·신청 내역',k:'db',icon:'db'}
};
const LINKS=[['users','api'],['api','db'],['api','redis']];
const BENCH=[['Atomic',82.40,128.95,370.47],['Pessimistic',79.07,138.40,385.32],['Optimistic',106.13,367.16,295.46],['Redis',20.29,30.36,1390.39]];
// beat = 동시에 움직이는 요청들. leg = [from,to,kind,bubble,tokenText]  kind: req | ok | fail | wait | lock
const S=[
 {cap:'연타',tag:'문제',t:'같은 사람이 버튼을 연타하면?',b:'성준이 신청 버튼을 빠르게 여러 번 눌렀어요. 요청 20건이 거의 동시에 서버에 도착해요. 한 사람은 한 번만 신청할 수 있어야 해요.',i:'선착순만큼 흔한 동시성 문제예요. 정원 문제와 같은 "틈"이 여기도 있어요.',show:['users','api','db'],
  flow:[[['users','api','req','','1001'],['users','api','req','','1001'],['users','api','req','','1001']]],c:['–','–','–','–','–'],row:['user 1001','동시 요청 20건','한 번만 허용해야']},
 {cap:'exists 확인',tag:'함정',t:'먼저 확인하면 되지 않을까?',b:'<code>existsByEventIdAndUserId</code>로 이미 신청했는지 먼저 확인했어요. 하지만 동시에 들어온 두 요청은 둘 다 "아직 없음"을 보고 둘 다 저장하러 가요. 또 읽기와 쓰기 사이의 틈이에요.<pre>if (applies.existsByEventIdAndUserId(\n        eventId, me))\n  throw new Duplicate();\napplies.save(new Apply(eventId, me));\n// 동시에 오면 둘 다 저장돼요</pre>',i:'애플리케이션의 확인은 빠른 1차 필터일 뿐, 동시성 앞에서 완벽한 방어선이 아니에요.',show:['users','api','db'],
  flow:[[['api','db','req','exists?','1'],['api','db','req','exists?','2']],[['db','api','ok','없음','1'],['db','api','ok','없음','2']],[['api','db','fail','둘 다 INSERT','2']]],c:['–','2','–','–','✗ 중복'],w:4,row:['요청1: 없음 → 저장','요청2: 없음 → 저장','중복 신청'],rowBad:1},
 {cap:'UNIQUE',tag:'해결',t:'최종 방어선은 DB 제약',b:'<code>UNIQUE(event_id, user_id)</code> 제약을 걸면 두 번째 INSERT는 DB가 거부해요. 애플리케이션은 이 예외를 잡아 <code>409 DUPLICATE_ENTRY</code>로 응답해요. 실제로 같은 사용자로 20건을 동시에 보냈더니 1건 성공, 19건 409였어요.<pre>ALTER TABLE applications\n  ADD CONSTRAINT uk_event_user\n  UNIQUE (event_id, user_id);</pre><pre>try {\n  applies.saveAndFlush(new Apply(e, me));\n} catch (\n    DataIntegrityViolationException x) {\n  throw new Duplicate();   // → 409\n}</pre>',i:'DB 제약은 어떤 동시 요청도 뚫지 못해요. 1차 필터(exists)와 최종 방어선(UNIQUE)을 같이 써요.',show:['users','api','db'],
  flow:[[['api','db','ok','','1'],['api','db','fail','','2'],['api','db','fail','UNIQUE 위반','3']],[['api','users','fail','1 성공 · 19 중복(409)','']]],c:['–','1','19','0','✓'],good:4,row:['event_entries','UNIQUE(event_id, user_id)','user 1001: 1건']},
 {cap:'멱등성 키',tag:'확장',t:'응답을 못 받고 다시 보낸다면',b:'결제처럼 "요청은 처리됐는데 응답이 유실된" 경우도 있어요. 클라이언트가 요청마다 고유한 <code>Idempotency-Key</code>를 보내고, 서버는 같은 키의 결과를 저장해 두었다가 다시 오면 <b>같은 결과를 돌려줘요</b>.<pre>CREATE TABLE idempotency_keys (\n  idem_key   VARCHAR(64) PRIMARY KEY,\n  response   JSON,\n  created_at DATETIME\n);\n-- 같은 키면 저장된 응답을 그대로</pre>',i:'같은 요청을 여러 번 보내도 결과가 한 번 보낸 것과 같게 만드는 것, 이게 멱등성이에요.',show:['users','api','db'],
  flow:[[['users','api','req','Key: a1b2','A']],[['api','db','ok','처리 + 키 저장','A']],[['users','api','req','재전송 Key: a1b2','A']],[['api','users','ok','저장된 결과 반환','A']]],c:['–','1','–','0','✓'],good:4,row:['idempotency_keys','a1b2 → 결과 저장','재요청에 같은 응답']},
 {cap:'측정 조건',tag:'측정',t:'네 전략을 같은 조건에서 재 봤어요',b:'정원 100, 요청 200, k6 가상 사용자 32명. 워밍업 1회를 버리고 5회 측정한 평균이에요. 그리고 속도를 보기 전에 <b>모든 회차에서 성공 100 · 정상 거절 100 · 예상 못한 실패 0</b>을 먼저 확인했어요.',i:'정답이 아닌 결과의 속도는 의미가 없어요. 정확성을 먼저, 성능은 그다음.',show:['users','api','redis','db'],
  flow:[[['users','api','req','','A'],['users','api','req','','B'],['users','api','req','','C']],[['api','db','ok','정답 확인','A'],['api','redis','ok','','B']]],c:['100','100','100','0','✓'],good:4,row:['k6 · 32 VUs · 200건','워밍업 1 + 측정 5','정답 먼저 확인']},
 {cap:'결과',tag:'측정',t:'측정 결과',b:'p95 응답 시간과 처리량을 비교했어요. 막대가 짧을수록 빠른 거예요.',i:'Redis가 p95 30ms로 압도적이고, Optimistic은 평균보다 꼬리 지연(p95·p99)이 크게 튀었어요. Atomic과 Pessimistic은 거의 비슷했어요.',show:[],bench:1,flow:[],c:['100','100','100','0','✓'],good:4},
 {cap:'해석',tag:'해석',t:'숫자를 어떻게 읽을까',b:'<b>Redis</b>: DB까지 가는 요청을 정원만큼 줄여서 처리량 약 1,390 req/s. <b>Atomic·Pessimistic</b>: 둘 다 결국 한 행에서 줄을 서서 비슷. <b>Optimistic</b>: 충돌이 몰려 재시도가 쌓이며 꼬리가 길어짐.',i:'평균만 보면 Optimistic의 문제를 놓쳐요. 꼭 p95·p99를 함께 보세요.',show:['users','api','redis','db'],
  flow:[[['api','redis','ok','Redis 1,390 req/s','A'],['api','db','ok','Atomic 370','B'],['api','db','wait','Optimistic p99 547ms','C']]],c:['100','100','100','0','✓'],good:4,rc:['Redis','p95 30ms'],row:['Atomic p95 129ms','Pessimistic p95 138ms','Optimistic p95 367ms']},
 {cap:'선택',tag:'정리',t:'정답은 하나가 아니에요',b:'단일 DB에 단순한 조건이면 <b>Atomic</b>, 충돌이 잦고 흐름을 이해하기 쉬운 게 중요하면 <b>Pessimistic</b>, 충돌이 드물면 <b>Optimistic</b>, 트래픽이 크다면 정합성 관리 비용까지 감수하고 <b>Redis</b>.',i:'어떤 전략이든 중복 신청 방어(UNIQUE)와 정답 기준 확인은 공통으로 필요해요.',show:['users','api','redis','db'],
  flow:[[['users','api','req','','A'],['users','api','req','','B'],['users','api','req','','C']],[['api','db','ok','Atomic','A'],['api','db','lock','Pessimistic','B'],['api','redis','ok','Redis','C']]],c:['100','100','100','0','✓'],good:4,row:['상황에 맞는 전략','+ UNIQUE 방어','+ 정답 기준 확인'],rc:['트래픽이 크면','Redis']}
];
const LEARN=[['exists 확인만으로 부족한 이유',1],['UNIQUE 제약과 409 응답',2],['멱등성 키',3],['정답을 먼저 확인하는 측정',4],['p95·처리량으로 전략 비교',6],['상황별 전략 선택',7]];
