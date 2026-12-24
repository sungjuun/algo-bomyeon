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
 {cap:'한 문장',tag:'전략 1',t:'Atomic Update: 한 문장으로 끝내기',b:'읽고 판단하는 일을 DB에게 한 번에 맡겨요.<pre><code>UPDATE events\n   SET current_count = current_count + 1\n WHERE id = ?\n   AND current_count &lt; capacity</code></pre>애플리케이션은 값을 읽지 않아요.',i:'"읽기 → 쓰기" 사이의 틈 자체를 없애는 방식이에요.',show:['users','api','db'],
  flow:[[['users','api','req','','A']],[['api','db','req','UPDATE … WHERE','A']],[['db','api','ok','1 row','A']]],c:['100','1','–','–','✓'],good:4,row:['UPDATE … SET count = count + 1','WHERE count < capacity','DB가 한 번에 판단']},
 {cap:'DB 안에서',tag:'원리',t:'DB 안에서는 줄을 서요',b:'UPDATE는 바꿀 행에 쓰기 잠금을 걸고, <b>가장 최신 값</b>으로 조건을 다시 평가해요. A가 잠금을 쥐고 있는 동안 B의 UPDATE는 기다렸다가, A가 커밋한 뒤의 값으로 조건을 확인해요.',i:'Atomic Update도 내부적으로는 행 잠금을 써요. 다만 잠금이 SQL 한 문장 안에서만 아주 짧게 유지돼요.',show:['users','api','db'],
  flow:[[['api','db','lock','A 행 잠금','A'],['api','db','wait','B 대기','B']],[['db','api','ok','A: 98 → 99','A']],[['api','db','lock','B: 최신 99로 평가','B']],[['db','api','ok','B: 99 → 100','B']]],c:['100','100','–','–','✓'],good:4,lock:1,row:['events #1  [LOCK]','A 커밋 후 B 평가','최신 값 기준']},
 {cap:'행 수로 판단',tag:'판단',t:'바뀐 행 수로 결과를 알아요',b:'정원이 남아 있으면 UPDATE가 1행을 바꾸고, 꽉 찼으면 0행을 바꿔요. 애플리케이션은 <code>affectedRows</code>만 보고 1이면 신청 내역을 저장, 0이면 "마감"으로 응답해요.<pre>@Modifying\n@Query("update Event e"\n     + " set e.count = e.count + 1"\n     + " where e.id = :id"\n     + " and e.count &lt; e.capacity")\nint increase(long id);   // 1 또는 0</pre>',i:'정상 거절도 결과의 일부예요. 200건 중 100건은 실패해야 정답이에요.',show:['users','api','db'],
  flow:[[['api','db','req','','A'],['api','db','req','','B'],['api','db','req','','C']],[['db','api','ok','1 row ✓','A'],['db','api','ok','','B'],['db','api','fail','0 rows','C']],[['api','users','ok','A·B 성공 · C 마감','A']]],c:['100','100','100','0','✓'],good:4,row:['98 → 99 → 100','다음 요청: 0 rows','마감 응답']},
 {cap:'500 에러',tag:'장애 분석',t:'그런데 9건이 500으로 끝났어요',b:'부하 테스트 결과 성공 100, 정상 거절 91, <b>예상 못한 실패 9</b>. UPDATE가 0행이면 "왜 실패했는지" 확인하려고 이벤트를 다시 <code>SELECT</code>했는데, 거기서 "아직 자리 있음(95)"이 보였어요. 코드는 이 상황을 예상하지 못해 500을 던졌어요.<pre>if (events.increase(id) == 0) {\n  Event e = events.findById(id).get();\n  if (e.getCount() &gt;= e.getCapacity())\n    throw new SoldOut();      // 409\n  throw new IllegalStateException(); // 500\n}</pre>',i:'정답 기준 ③ "예상 못한 실패 0"이 깨졌어요. 원인은 MySQL의 읽기 방식에 있었어요.',show:['users','api','db'],
  flow:[[['api','db','req','UPDATE','A']],[['db','api','fail','0 rows','A']],[['api','db','req','SELECT (확인)','A']],[['db','api','fail','count = 95?!','A']]],c:['100','100','91','9','✗'],w:3,row:['UPDATE가 본 값 = 100','SELECT가 본 값 = 95','서로 다름'],rowBad:1},
 {cap:'MVCC',tag:'원리',t:'MVCC: 트랜잭션마다 보이는 세상이 달라요',b:'MySQL InnoDB의 기본 격리 수준 <code>REPEATABLE READ</code>에서 일반 <code>SELECT</code>는 트랜잭션에서 처음 읽은 시점의 <b>스냅샷</b>을 계속 보여줘요. 반면 UPDATE는 항상 최신 값을 읽어요(현재 읽기). 이 트랜잭션은 UPDATE 전에 이벤트를 한 번 읽었기 때문에, 그때(95)의 스냅샷이 남아 있었어요.',i:'같은 트랜잭션 안에서도 UPDATE가 본 값과 SELECT가 본 값이 다를 수 있어요. 읽기를 막지 않으려는 MVCC의 설계 때문이에요.',show:['users','api','db'],
  flow:[[['api','db','req','UPDATE (현재 읽기)','A']],[['db','api','fail','최신: 100','A']],[['api','db','req','SELECT (스냅샷)','A']],[['db','api','fail','스냅샷: 95','A']]],c:['100','100','91','9','✗'],w:3,row:['스냅샷 시점: count 95','그 뒤 다른 트랜잭션 커밋','현재 값: 100']},
 {cap:'Locking Read',tag:'해결',t:'확인할 때만 최신 값으로 읽기',b:'실패 이유를 확인하는 조회만 <code>SELECT … FOR UPDATE</code>(Locking Read)로 바꿨어요. Locking Read는 스냅샷이 아니라 최신 커밋 값을 읽어요. 그 결과 예상 못한 실패가 <b>9 → 0</b>.<pre>@Lock(LockModeType.PESSIMISTIC_WRITE)\nOptional&lt;Event&gt; findLockedById(long id);\n// select ... for update → 최신 값</pre>',i:'정상 경로(UPDATE 한 번)는 그대로 두고, 드물게 지나가는 실패 확인 경로만 고친 거예요.',show:['users','api','db'],
  flow:[[['api','db','req','UPDATE','A']],[['db','api','fail','0 rows','A']],[['api','db','lock','FOR UPDATE','A']],[['db','api','ok','최신: 100 → 마감','A']]],c:['100','100','100','0','✓'],good:4,row:['일반 SELECT → 스냅샷','Locking Read → 최신 값','예상 못한 실패 0']},
 {cap:'다른 방법',tag:'비교',t:'다른 해결 방법도 있어요',b:'① 0행이면 다시 조회하지 않고 바로 "마감"으로 응답한다. ② 조회를 새 트랜잭션에서 한다. ③ 격리 수준을 <code>READ COMMITTED</code>로 바꾼다. 각각 단순함과 정확한 오류 구분 사이의 선택이에요.',i:'"왜 실패했는지"가 정말 필요한지 먼저 물어보세요. 필요 없다면 가장 단순한 ①이 정답일 수 있어요.',show:['users','api','db'],
  flow:[[['api','db','req','UPDATE','A']],[['db','api','ok','0 rows → 바로 마감','A']]],c:['100','100','100','0','✓'],good:4,row:['① 0 rows = 마감','② 새 트랜잭션에서 조회','③ READ COMMITTED']},
 {cap:'정리',tag:'정리',t:'Atomic Update는 언제 좋을까',b:'조건이 <b>한 행, 한 문장</b>으로 표현될 때 가장 단순하고 빨라요. 측정에서도 p95 약 129ms로 비관적 락과 비슷했어요. 대신 여러 테이블을 함께 바꾸거나 조건이 복잡하면 한 문장으로 담기 어려워요.',i:'"DB가 한 번에 판단하게 한다"는 생각은 다른 전략을 볼 때도 기준점이 돼요.',show:['users','api','db'],
  flow:[[['api','db','ok','','A'],['api','db','ok','','B'],['api','db','fail','','C']],[['db','api','ok','100 성공','A'],['db','api','ok','','B'],['db','api','fail','100 마감','C']]],c:['100','100','100','0','✓'],good:4,row:['장점: 단순 · 빠름','한계: 복잡한 조건','p95 ≈ 129ms']}
];
const LEARN=[['조건부 UPDATE로 틈 없애기',0],['DB 내부의 행 잠금',1],['affectedRows로 결과 판단',2],['MVCC와 스냅샷 읽기',4],['Locking Read로 고치기',5],['Atomic이 어울리는 상황',7]];
