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
 {cap:'상황',tag:'문제',t:'정원 100명, 신청 200건',b:'선착순 이벤트가 열렸습니다. 정원은 <code>capacity = 100</code>인데 신청 요청은 200건이 몰려요. 목표는 단순합니다. 정확히 100명만 성공시키는 것.',i:'정답은 항상 성공 100, 정상 거절 100, 예상 못한 실패 0이에요. 이 기준을 못 지키면 아무리 빨라도 의미가 없습니다.',show:['users','api','db'],
  flow:[[['users','api','req','','A'],['users','api','req','','B'],['users','api','req','','C']],[['api','db','req','신청 처리']]],c:['100','–','–','–','–'],row:['events #1','current_count = 0','capacity = 100']},
 {cap:'단순 구현',tag:'문제',t:'가장 단순한 구현',b:'이벤트를 조회하고(<code>SELECT</code>), 자리가 남았으면 <code>current_count + 1</code>을 저장합니다. 요청이 하나씩 올 때는 완벽하게 동작해요.<pre>@Transactional\npublic void apply(long eventId, long me) {\n  Event e = events.findById(eventId)\n                  .orElseThrow();\n  if (e.getCount() &gt;= e.getCapacity())\n    throw new SoldOut();\n  e.setCount(e.getCount() + 1);\n  applications.save(new Apply(e, me));\n}</pre>',i:'"읽고 → 판단하고 → 쓰는" 세 단계가 따로 떨어져 있다는 점을 기억해 두세요. 문제는 바로 이 틈에서 생깁니다.',show:['users','api','db'],
  flow:[[['users','api','req','','A']],[['api','db','req','SELECT','A']],[['db','api','req','count = 20','A']],[['api','db','ok','UPDATE 21','A']]],c:['100','–','–','–','–'],row:['events #1','current_count = 20 → 21','capacity = 100']},
 {cap:'Lost Update',tag:'문제',t:'동시에 읽으면 덮어씁니다',b:'A, B, C가 거의 동시에 <code>current_count = 20</code>을 읽고, 각자 21을 저장합니다. 신청은 3건인데 카운트는 1만 늘었어요.<pre>A: SELECT count → 20\nB: SELECT count → 20\nC: SELECT count → 20\nA: UPDATE count = 21\nB: UPDATE count = 21   -- A의 값을 덮음\nC: UPDATE count = 21</pre>',i:'이걸 Lost Update라고 해요. 먼저 쓴 값이 나중에 쓴 값에 덮여서 사라집니다.',show:['users','api','db'],
  flow:[[['api','db','req','','A'],['api','db','req','','B'],['api','db','req','','C']],[['db','api','req','셋 다 20 읽음','A'],['db','api','req','','B'],['db','api','req','','C']],[['api','db','fail','','A'],['api','db','fail','','B'],['api','db','fail','셋 다 21 저장','C']]],c:['100','3','–','–','✗ 3 ≠ 1'],w:4,row:['events #1','current_count = 21 (기대 23)','capacity = 100'],rowBad:1},
 {cap:'틈',tag:'원인',t:'문제는 읽기와 쓰기 사이의 틈',b:'A가 20을 읽고 21을 쓰기 전, 아주 짧은 틈에 B도 20을 읽어요. 두 요청 모두 "아직 20명"이라는 같은 사실을 보고 판단했기 때문에 둘 다 21을 씁니다.',i:'코드는 한 줄씩 순서대로 실행되지만, 요청 여러 개는 서로의 줄 사이에 끼어들 수 있어요. 이 끼어듦을 막는 게 동시성 제어예요.',show:['users','api','db'],
  flow:[[['api','db','req','A: 20 읽음','A']],[['api','db','req','B: 20 읽음','B']],[['api','db','fail','A: 21 저장','A']],[['api','db','fail','B: 21 저장','B']]],c:['100','2','–','–','✗ 2 ≠ 1'],w:4,row:['A 읽음 20 → B 읽음 20','A 씀 21 → B 씀 21','하나가 사라짐'],rowBad:1},
 {cap:'재현',tag:'측정',t:'200건을 보내 보니',b:'실제 프로젝트에서 200건을 동시에 보냈더니 신청 내역은 <b>40건</b> 저장됐는데 <code>current_count</code>는 <b>20</b>이었어요. 정원 검사도 이 틀린 카운트를 기준으로 했으니 결과를 믿을 수 없어요.<pre>-- 테스트 뒤 불변식 확인\nSELECT current_count FROM events\n WHERE id = 1;                -- 20\nSELECT COUNT(*) FROM applications\n WHERE event_id = 1;          -- 40</pre>',i:'요청이 하나씩 오는 테스트에서는 절대 드러나지 않아요. 동시 요청 테스트가 꼭 필요한 이유예요.',show:['users','api','db'],
  flow:[[['users','api','req','','A'],['users','api','req','','B'],['users','api','req','','C']],[['api','db','fail','','A'],['api','db','fail','','B'],['api','db','fail','신청 40 · 카운트 20','C']]],c:['100','40','160','–','✗ 40 ≠ 20'],w:4,row:['event_entries = 40건','current_count = 20','불일치'],rowBad:1},
 {cap:'어디서나',tag:'확장',t:'선착순만의 문제가 아니에요',b:'좋아요 수, 상품 재고, 포인트 잔액, 조회수처럼 <b>"읽어서 계산한 값을 다시 쓰는"</b> 곳이면 어디서나 생겨요. 요청이 적을 땐 숨어 있다가 트래픽이 몰리는 날 드러납니다.',i:'"count = count + 1을 애플리케이션에서 계산해서 저장"하는 코드가 보이면 한 번 의심해 보세요.',show:['users','api','db'],
  flow:[[['users','api','req','좋아요','A'],['users','api','req','재고','B'],['users','api','req','포인트','C']],[['api','db','fail','','A'],['api','db','fail','','B'],['api','db','fail','같은 틈','C']]],c:['–','–','–','–','주의'],w:4,row:['likes = likes + 1','stock = stock - 1','point = point - 500']},
 {cap:'약속',tag:'기준',t:'지켜야 할 약속 정하기',b:'해결책을 고르기 전에 무엇이 "정답"인지 먼저 정해요. ① 성공한 사람 수는 정원을 넘지 않는다 ② <code>current_count</code>는 신청 내역 수와 같다 ③ 예상 못한 실패(500)는 0건이다.',i:'이런 약속을 불변식이라고 해요. 이후 레슨의 모든 전략은 이 세 가지를 지키는지로 평가해요.',show:['users','api','db'],
  flow:[[['api','db','req','불변식 점검','A']],[['db','api','ok','성공 ≤ 100 · 카운트 = 내역','A']]],c:['100','≤ 100','나머지','0','기준'],good:4,row:['① 성공 ≤ capacity','② current_count = 내역 수','③ 예상 못한 실패 = 0']},
 {cap:'해결 방향',tag:'다음',t:'틈을 없애는 네 가지 방법',b:'<b>한 문장으로</b> 처리하거나(Atomic Update), <b>줄을 세우거나</b>(비관적 락), <b>버전으로 충돌을 감지</b>하거나(낙관적 락), <b>DB 밖의 빠른 카운터</b>를 쓰는 방법(Redis Lua)이 있어요.',i:'다음 레슨부터 하나씩 직접 비교해요. 같은 조건에서 측정한 결과까지 마지막 레슨에서 봅니다.',show:['users','api','redis','db'],
  flow:[[['api','db','ok','Atomic','A'],['api','db','lock','비관적 락','B'],['api','redis','ok','Redis','C']]],c:['100','100','100','0','✓'],good:4,rc:['다음 레슨에서','하나씩 비교'],row:['Atomic · Pessimistic','Optimistic · Redis','4가지 전략']}
];
const LEARN=[['Lost Update가 생기는 장면',2],['읽기와 쓰기 사이의 틈',3],['동시 요청 테스트가 필요한 이유',4],['비슷한 문제가 생기는 곳',5],['불변식으로 정답 정하기',6]];
