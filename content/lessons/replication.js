const N={
  web:{x:60,y:300,label:'사용자',k:'laptop'},
  app:{x:255,y:190,label:'API 서버',sub:'읽기 90% · 쓰기 10%',k:'server',tone:'blue',icon:'server'},
  pri:{x:450,y:80,label:'주 DB',sub:'쓰기 담당',k:'db'},
  r1:{x:645,y:190,label:'복제본 1',sub:'읽기 전용',k:'db',tone:'green'},
  r2:{x:450,y:300,label:'복제본 2',sub:'읽기 전용',k:'db',tone:'green'},
  s0:{x:450,y:80,label:'샤드 0',sub:'user_id % 3 = 0',k:'db',tone:'amber'},
  s1:{x:645,y:190,label:'샤드 1',sub:'user_id % 3 = 1',k:'db',tone:'amber'},
  s2:{x:450,y:300,label:'샤드 2',sub:'user_id % 3 = 2',k:'db',tone:'amber'}
};
const LINKS=[['web','app'],['app','pri'],['app','r1'],['app','r2'],['pri','r1'],['pri','r2'],['app','s0'],['app','s1'],['app','s2']];
const S=[
 {note:['pri','CPU 85% · 대부분 SELECT'],t:'DB 한 대가 버거워요',tag:'문제',cap:'DB 병목',b:'API 서버는 여러 대로 늘렸는데, 모두 <b>같은 DB 한 대</b>를 바라봐요. 살펴보니 요청의 90%가 상품 목록, 주문 내역 같은 <b>읽기</b>예요.',i:'읽기와 쓰기의 비율을 먼저 보세요. 읽기가 대부분이면 읽기만 다른 곳으로 덜어 내는 것만으로도 크게 숨통이 트여요.',show:['web','app','pri'],
  flow:[['web','app','q','요청'],['app','pri','q','SELECT ×9'],['app','pri','q','INSERT ×1'],['pri','app','bad','느려짐']],c:['1대','주 DB','주 DB','CPU 85%'],w:3},
 {note:['r1','binlog 따라 하기'],t:'복제: 똑같은 DB를 하나 더',tag:'복제',cap:'복제',b:'<b>복제</b>(replication)는 주 DB의 변경 기록을 복제본이 받아서 <b>똑같이 따라 하는</b> 거예요. MySQL은 바이너리 로그(binlog)를 보내고, 복제본은 그걸 순서대로 실행해요.',i:'주 DB 하나에 복제본을 여러 개 붙일 수 있어요. 복제본은 <b>읽기 전용</b>으로 둬요.',show:['web','app','pri','r1','r2'],
  flow:[['pri','r1','ok','변경 로그'],['pri','r2','ok','변경 로그']],c:['주 1 + 복제 2','주 DB','–','–']},
 {note:['app','readOnly면 복제본으로'],t:'읽기는 복제본, 쓰기는 주 DB',tag:'분산',cap:'읽기 분산',b:'쓰기는 주 DB에만, 읽기는 복제본들에 나눠 보내요. Spring에서는 <code>@Transactional(readOnly = true)</code>인 요청을 복제본 쪽 DataSource로 보내도록 라우팅하는 방식을 많이 써요.<pre>class RoutingDataSource\n    extends AbstractRoutingDataSource {\n  protected Object\n      determineCurrentLookupKey() {\n    return TransactionSynchronizationManager\n        .isCurrentTransactionReadOnly()\n        ? "replica" : "primary";\n  }\n}\n// LazyConnectionDataSourceProxy로 감싸야\n// readOnly 표시가 정해진 뒤 연결을 골라요</pre>',i:'주 DB의 부담이 쓰기 위주로 줄어요. 읽기가 더 늘면 <b>복제본을 더 붙이면</b> 돼요.',show:['web','app','pri','r1','r2'],
  flow:[['app','pri','q','INSERT'],['pri','r1','ok','변경 로그'],['app','r1','q','SELECT'],['r1','app','ok','결과'],['app','r2','q','SELECT'],['r2','app','ok','결과']],c:['주 1 + 복제 2','주 DB','복제본','CPU 30%'],good:2},
 {note:[['pri','리뷰 #501 저장됨'],['r1','1초 늦음 · #501 없음']],t:'방금 쓴 글이 안 보여요: 복제 지연',tag:'주의',cap:'복제 지연',b:'성준이 리뷰를 쓰고 바로 목록을 열었는데 내 리뷰가 없어요. 쓰기는 주 DB에, 읽기는 아직 변경을 못 받은 복제본으로 갔기 때문이에요. 이 차이를 <b>복제 지연</b>이라고 해요.<pre>-- 복제본에서 지연 확인 (MySQL 8)\nSHOW REPLICA STATUS\\G\nSeconds_Behind_Source: 1</pre>',i:'"방금 내가 쓴 것"을 바로 보여 줘야 하는 화면은 <b>주 DB에서 읽게</b> 하거나 잠시 주 DB로 고정해요. 복제 지연 시간은 꼭 모니터링해요.',show:['web','app','pri','r1'],
  flow:[['app','pri','q','리뷰 INSERT'],['app','r1','q','목록 SELECT'],['r1','app','bad','아직 없음'],['pri','r1','wait','1초 뒤 도착']],c:['주 1 + 복제 2','주 DB','복제본','읽기 불일치'],w:3},
 {note:['r2','주 DB로 승격'],down:['pri'],t:'주 DB가 죽으면 복제본이 이어받아요',tag:'장애',cap:'장애 조치',b:'주 DB 서버가 멈추면 복제본 하나를 <b>새 주 DB로 승격</b>하고, 앱이 그쪽으로 쓰게 바꿔요(failover). 관리형 DB 서비스는 이걸 자동으로 해 주기도 해요.',i:'비동기 복제라면 마지막 몇 건이 복제본에 아직 안 갔을 수 있어요. 잃으면 안 되는 데이터는 <b>반동기</b> 복제 같은 설정을 검토해요.',show:['web','app','pri','r1','r2'],
  flow:[['app','pri','bad','응답 없음'],['app','r2','ok','이제 여기로 쓰기'],['r2','r1','ok','새 주 DB를 따라 복제']],c:['주 교체','복제본 2','복제본 1','몇 초 중단'],good:1},
 {note:['app','user_id로 어느 DB인지'],t:'데이터 자체를 나누기: 샤딩',tag:'샤딩',cap:'샤딩',b:'쓰기도 많고 데이터가 한 대에 담기 어려울 만큼 커지면, 데이터를 <b>나눠서</b> 여러 DB에 담아요. 예를 들어 <code>user_id % 3</code>으로 0번, 1번, 2번 DB를 정해요. 이게 <b>샤딩</b>이에요.',i:'복제는 "같은 데이터를 여러 벌", 샤딩은 "다른 데이터를 나눠서"예요. 샤딩은 쓰기와 저장 공간까지 나눠져요.',show:['web','app','s0','s1','s2'],
  flow:[['app','s1','q','user 7 → 7 % 3 = 1'],['app','s0','q','user 9 → 0'],['app','s2','q','user 5 → 2']],c:['샤드 3개','나눠서','나눠서','–'],good:1},
 {note:['s1','샤드를 넘는 JOIN ✕'],t:'샤딩의 대가',tag:'주의',cap:'샤딩의 대가',b:'샤드를 넘나드는 <b>JOIN과 트랜잭션</b>이 어려워져요. "전체 주문 통계"는 모든 샤드에 물어 합쳐야 해요. 키를 잘못 고르면 한 샤드에만 몰리고(<b>핫스팟</b>), 샤드를 늘릴 때 데이터를 옮기는 일도 커요.',i:'샤딩은 <b>마지막 수단</b>이에요. 그 전에 쿼리·인덱스 개선, 캐시, 읽기 복제본, 오래된 데이터 분리(파티셔닝·보관)를 먼저 해 보세요.',show:['web','app','s0','s1','s2'],
  flow:[['app','s0','q','통계'],['app','s1','q','통계'],['app','s2','q','통계'],['s1','app','bad','JOIN은 각자 따로']],c:['샤드 3개','나눠서','모아서 합치기','복잡도 큼'],w:3},
 {note:['app','복제 먼저, 샤딩은 나중'],t:'정리',tag:'정리',cap:'정리',b:'<pre>복제   같은 데이터 여러 벌\n       읽기 분산, 장애 대비\n       주의: 복제 지연\n샤딩   데이터를 나눠 담기\n       쓰기·용량 분산\n       주의: JOIN·트랜잭션·재분배</pre>',i:'순서는 보통 <b>쿼리 개선 → 캐시 → 읽기 복제본 → 샤딩</b>이에요. 앞 단계일수록 싸고 안전해요.',show:['web','app','pri','r1','r2'],
  flow:[['app','pri','q','쓰기'],['app','r1','q','읽기'],['r1','app','ok','결과'],['app','r2','q','읽기'],['r2','app','ok','결과']],c:['단계적으로','주 DB','복제본','지연 · 복잡도'],good:0}
];
const LEARN=[['DB 병목과 읽기 비율',0],['복제의 원리',1],['읽기 분산과 readOnly 라우팅',2],['복제 지연',3],['장애 조치',4],['샤딩',5],['샤딩의 대가',6]];
