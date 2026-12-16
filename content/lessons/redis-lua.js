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
 {cap:'한 행의 한계',tag:'문제',t:'모두가 한 행을 두고 싸워요',b:'Atomic이든 락이든 결국 모든 요청이 MySQL의 <b>같은 행 하나</b>를 차례로 지나가야 해요. 요청이 수만 건이 되면 이 한 줄이 병목이 됩니다. 디스크와 트랜잭션 처리가 있는 DB는 이 일에 비싼 도구예요.',i:'"정원 세기"만 따로 떼어 더 빠른 곳에 맡기면 어떨까요?',show:['users','api','db'],
  flow:[[['api','db','wait','','A'],['api','db','wait','','B'],['api','db','wait','한 행에 줄서기','C']]],c:['100','–','–','–','–'],lock:1,row:['events #1  [LOCK]','모든 요청이 한 행으로','처리량 한계']},
 {cap:'Redis 카운터',tag:'전략 4',t:'카운터를 Redis로 옮겨요',b:'정원 카운터를 메모리 기반 저장소 Redis의 <code>event:capacity:{id}</code>에 둬요. 요청은 먼저 Redis에서 자리를 확보하고, 자리를 받은 요청만 MySQL에 신청 내역을 저장해요.<pre># 이벤트를 열 때 카운터 준비\nSET event:capacity:1 0</pre>',i:'Redis는 메모리에서 명령을 처리해서 DB보다 훨씬 빠르게 숫자를 셀 수 있어요.',show:['users','api','redis','db'],
  flow:[[['api','redis','req','','A'],['api','redis','req','','B'],['api','redis','req','','C']],[['redis','api','ok','자리 확보','A'],['redis','api','ok','','B'],['redis','api','ok','','C']]],c:['100','3','–','–','–'],rc:['event:capacity:1','97 → 100']},
 {cap:'Lua 스크립트',tag:'원리',t:'확인과 증가를 한 번에',b:'<code>GET</code>으로 읽고 비교한 뒤 <code>INCR</code>하면, 그 사이에 또 틈이 생겨요. 그래서 세 동작을 <b>Lua 스크립트 하나</b>로 묶어요. Redis는 스크립트를 실행하는 동안 다른 명령을 끼워 넣지 않아요.<pre><code>local c = redis.call(\'GET\', KEYS[1])\nif tonumber(c) &gt;= tonumber(ARGV[1])\n  then return 0 end\nredis.call(\'INCR\', KEYS[1])\nreturn 1</code></pre>',i:'Atomic Update의 "한 문장으로"를 Redis에서 하는 셈이에요.',show:['users','api','redis','db'],
  flow:[[['api','redis','req','reserve.lua','A']],[['redis','redis','ok','GET → 비교 → INCR','A']],[['redis','api','ok','1 (확보)','A']]],c:['100','1','–','–','✓'],good:4,rc:['event:capacity:1','99 → 100']},
 {cap:'저장',tag:'흐름',t:'자리를 받은 요청만 DB로',b:'스크립트가 1을 돌려준 요청만 MySQL에 <code>INSERT</code>해요. 0을 받은 요청은 DB에 닿지도 않고 바로 "마감" 응답을 받아요. DB에 가는 요청이 정원 수만큼으로 줄어요.<pre>Long ok = redis.execute(applyScript,\n    List.of("event:capacity:" + id),\n    String.valueOf(capacity));\nif (ok == 0) throw new SoldOut();\napplies.save(new Apply(id, me));</pre>',i:'200건 중 DB까지 가는 건 100건뿐. 이게 4배 가까운 처리량 차이의 비결이에요.',show:['users','api','redis','db'],
  flow:[[['api','redis','req','','A'],['api','redis','req','','B'],['api','redis','req','','C']],[['redis','api','ok','1','A'],['redis','api','ok','1','B'],['redis','api','fail','0 → 마감','C']],[['api','db','ok','INSERT','A'],['api','db','ok','','B']]],c:['100','100','100','0','✓'],good:4,rc:['event:capacity:1','100 (마감)'],row:['events.current_count = 0','(Redis가 기준)','event_entries = 100']},
 {cap:'틈',tag:'한계',t:'두 저장소 사이에 틈이 생겨요',b:'Redis에서 자리를 잡았는데 MySQL 저장이 실패하면 어떻게 될까요? 실제 신청은 99건인데 Redis는 100으로 알고 있어요. 한 자리가 영원히 사라집니다.',i:'저장소가 둘이 되면 "둘 다 성공하거나 둘 다 실패"를 자동으로 보장받지 못해요.',show:['users','api','redis','db'],
  flow:[[['api','redis','ok','reserve ✓','A']],[['api','db','req','INSERT','A']],[['db','api','fail','저장 실패','A']]],c:['100','99','100','–','주의'],w:4,rc:['event:capacity:1','100 (실제 99)'],row:['event_entries','INSERT 실패','한 자리 증발'],rowBad:1},
 {cap:'보상',tag:'해결',t:'실패하면 되돌려 놓기',b:'DB 저장이 실패하면 <code>release.lua</code>로 Redis 카운터를 1 줄여요(DECR). 이렇게 앞선 작업을 반대로 되돌리는 걸 <b>보상(compensation)</b>이라고 해요.<pre>try {\n  applies.save(new Apply(id, me));\n} catch (RuntimeException e) {\n  redis.execute(releaseScript,\n      List.of("event:capacity:" + id));\n  throw e;\n}</pre>',i:'보상도 실패할 수 있다는 걸 잊지 마세요. 그래서 다음 단계의 안전장치가 필요해요.',show:['users','api','redis','db'],
  flow:[[['api','redis','ok','reserve ✓','A']],[['api','db','req','INSERT','A']],[['db','api','fail','저장 실패','A']],[['api','redis','fail','release (DECR)','A']]],c:['100','99','–','0','✓'],good:4,rc:['event:capacity:1','100 → 99 (보상)'],row:['event_entries','INSERT 실패 → rollback','Redis도 되돌림']},
 {cap:'남는 한계',tag:'실무',t:'완벽하지 않다는 걸 알고 쓰기',b:'커밋 직전에 서버가 죽거나, 보상 명령이 네트워크 오류로 실패하거나, Redis가 재시작되면 숫자가 어긋날 수 있어요. 실서비스라면 <b>정합성 점검 배치</b>(Redis와 DB 개수 비교), <b>재시도 큐</b>, <b>Transactional Outbox</b>를 함께 검토해요.<pre>-- 정합성 점검: 두 숫자가 같아야 해요\nSELECT COUNT(*) FROM applications\n WHERE event_id = 1;      -- DB\nGET event:capacity:1      -- Redis</pre>',i:'빠른 대신 정합성 관리 비용을 내는 전략이에요. 트레이드오프를 설명할 수 있어야 해요.',show:['users','api','redis','db'],
  flow:[[['api','redis','fail','보상 실패?','A']],[['db','redis','req','점검 배치: 개수 비교','A']]],c:['100','–','–','–','점검'],w:4,rc:['Redis 100','DB 99 → 보정'],row:['정합성 점검 배치','재시도 큐','Outbox 패턴']},
 {cap:'전략 고정',tag:'설계',t:'한 이벤트엔 한 가지 전략만',b:'같은 이벤트에서 어떤 요청은 DB 카운터, 어떤 요청은 Redis 카운터를 쓰면 숫자가 두 곳으로 갈라져요. 그래서 이벤트를 만들 때 <code>strategy</code>를 하나로 고정하고, 다른 전략으로 들어온 요청은 <code>STRATEGY_MISMATCH</code>로 막았어요.',i:'기술 선택만큼 "섞이지 않게 막는 장치"도 중요한 설계예요.',show:['users','api','redis','db'],
  flow:[[['api','redis','ok','REDIS 이벤트','A'],['api','db','fail','DB 전략 요청','B']],[['db','api','fail','STRATEGY_MISMATCH','B']]],c:['100','100','100','0','✓'],good:4,rc:['event.strategy','= REDIS'],row:['strategy는 생성 시 고정','다른 전략 요청 거부','카운터는 한 곳']}
];
const LEARN=[['한 행에 몰리는 병목',0],['Redis 카운터와 Lua 스크립트',2],['DB로 가는 요청 줄이기',3],['두 저장소 사이의 틈',4],['보상 처리와 그 한계',6],['전략 고정 설계',7]];
