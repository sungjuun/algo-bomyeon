const N={
  web:{x:60,y:250,label:'OrderService',sub:'@Transactional',k:'server',tone:'blue',icon:'server'},
  pc:{x:255,y:140,label:'영속성 컨텍스트',sub:'1차 캐시 · 스냅샷',k:'store',tone:'lav',icon:'store'},
  sqlq:{x:450,y:30,label:'쓰기 지연 저장소',sub:'모아 둔 SQL',k:'store',tone:'amber',icon:'queue'},
  db:{x:450,y:250,label:'MySQL',sub:'orders · members',k:'db',tone:'cream'}
};
const LINKS=[['web','pc'],['pc','sqlq'],['sqlq','db'],['pc','db']];
const S=[
 {note:['web','SQL 대신 객체로'],t:'객체와 테이블 사이의 통역사',tag:'시작',cap:'JPA',b:'자바는 객체로, DB는 테이블로 생각해요. 매번 SQL을 쓰고 결과를 객체에 옮겨 담는 반복을 <b>JPA</b>가 대신해요. 클래스에 테이블과의 대응만 적어 두면 돼요.<pre>@Entity\n@Table(name = "orders")\nclass Order {\n  @Id @GeneratedValue Long id;\n  @Enumerated(STRING) Status status;\n  @ManyToOne(fetch = LAZY) Member member;\n}</pre>',i:'JPA는 규칙(명세)이고, 스프링 부트가 기본으로 쓰는 구현체가 <b>Hibernate</b>예요. 핵심은 그 사이에 있는 <b>영속성 컨텍스트</b>예요.',show:['web','pc','db'],
  flow:[['web','pc','q','find(Order, 7)'],['pc','db','q','SELECT …'],['db','pc','ok','행 → Order 객체']],c:['Order 엔티티','영속성 컨텍스트','SQL 자동 생성','–']},
 {note:['pc','1차 캐시에 #7 저장'],t:'처음 조회: DB에서 가져와 기억해요',tag:'1차 캐시',cap:'첫 조회',b:'트랜잭션 안에서 <code>orderRepository.findById(7)</code>을 부르면, 영속성 컨텍스트가 먼저 자기 <b>1차 캐시</b>를 봐요. 없으니 DB에 SELECT를 보내고, 받은 객체를 캐시에 넣어 두고 돌려줘요. 이때 처음 상태의 <b>스냅샷</b>도 함께 저장해요.',i:'영속성 컨텍스트에 들어 있는 객체를 <b>영속 상태</b>라고 해요. 이 객체는 JPA가 계속 지켜보고 있어요.',show:['web','pc','db'],
  flow:[['web','pc','q','findById(7)'],['pc','db','q','SELECT * FROM orders WHERE id=7'],['db','pc','ok','주문 #7'],['pc','web','ok','Order']],c:['캐시 없음','SELECT 1번','캐시에 저장','스냅샷']},
 {note:['pc','캐시 적중 · SQL 0번'],t:'같은 트랜잭션에서 다시 조회하면',tag:'1차 캐시',cap:'다시 조회',b:'같은 트랜잭션 안에서 7번 주문을 또 찾으면 이번엔 <b>SQL을 보내지 않고</b> 캐시에서 돌려줘요. 그리고 두 번 받은 객체는 <b>같은 객체</b>예요.<pre>Order a = repo.findById(7L).get();\nOrder b = repo.findById(7L).get();\na == b  // true</pre>',i:'1차 캐시는 <b>트랜잭션 하나 동안만</b> 살아요. 요청이 끝나면 사라지니 Redis 같은 공유 캐시와는 달라요.',show:['web','pc','db'],
  flow:[['web','pc','q','findById(7)'],['pc','web','ok','캐시에서 바로']],c:['캐시 있음','SELECT 0번','같은 객체','트랜잭션 동안만'],good:1},
 {note:['sqlq','INSERT 모아 둠'],t:'저장: 바로 보내지 않고 모아 둬요',tag:'쓰기 지연',cap:'쓰기 지연',b:'<code>repo.save(new Order(...))</code>를 하면 객체를 영속성 컨텍스트에 넣고, INSERT SQL은 <b>쓰기 지연 저장소</b>에 모아 두기만 해요. 아직 DB에는 아무것도 가지 않았어요.',i:'모아 두었다가 한 번에 보내서, 중간에 예외가 나면 아예 보내지 않고 버릴 수도 있어요. (id를 DB가 만드는 <code>IDENTITY</code> 전략은 id를 알기 위해 INSERT를 바로 보내요.)',show:['web','pc','sqlq','db'],
  flow:[['web','pc','q','save(order)'],['pc','sqlq','ok','INSERT 대기']],c:['영속 상태','INSERT 대기 1','DB 아직 그대로','–']},
 {note:['pc','스냅샷 ≠ 현재 → UPDATE'],t:'변경 감지: save를 안 불러도 UPDATE',tag:'변경 감지',cap:'변경 감지',b:'영속 상태 객체는 값만 바꾸면 돼요.<pre>@Transactional\nvoid pay(long id) {\n  Order o = repo.findById(id).get();\n  o.pay();  // status = PAID\n  // save() 호출 없음\n}</pre>트랜잭션이 끝날 때 JPA가 처음 저장해 둔 <b>스냅샷과 지금 값을 비교</b>해서, 달라진 객체의 UPDATE를 만들어요.',i:'이걸 <b>변경 감지(dirty checking)</b>라고 해요. 반대로 말하면, 트랜잭션 안에서 엔티티 값을 바꾸면 의도하지 않아도 DB에 반영돼요.',show:['web','pc','sqlq','db'],
  flow:[['web','pc','q','o.pay()'],['pc','pc','q','스냅샷과 비교'],['pc','sqlq','ok','UPDATE 대기']],c:['status 변경','스냅샷 비교','UPDATE 자동 생성','save() 불필요'],good:3},
 {note:['sqlq','INSERT 1 · UPDATE 1 전송'],t:'커밋할 때 한꺼번에 보내요',tag:'flush',cap:'flush',b:'트랜잭션이 커밋되기 직전에 <b>flush</b>가 일어나서, 쓰기 지연 저장소에 모인 SQL을 DB로 보내고 그다음 커밋해요. JPQL 쿼리를 실행하기 직전에도 flush가 일어나서, 내 변경이 쿼리 결과에 반영돼요.',i:'flush는 SQL을 보내는 것이고, 커밋은 확정하는 거예요. flush 뒤에 예외가 나도 롤백되면 DB에는 남지 않아요.',show:['web','pc','sqlq','db'],
  flow:[['web','pc','q','commit'],['pc','sqlq','q','flush'],['sqlq','db','ok','INSERT · UPDATE'],['db','pc','ok','커밋 완료']],c:['커밋 직전','flush','SQL 2개 전송','커밋'],good:3},
 {note:['pc','member는 아직 프록시'],t:'지연 로딩: 필요할 때 가져오기',tag:'지연 로딩',cap:'지연 로딩',b:'<code>@ManyToOne(fetch = LAZY)</code>면 주문을 가져올 때 회원은 가져오지 않고 <b>가짜 객체(프록시)</b>만 넣어 둬요. <code>order.getMember().getName()</code>처럼 실제로 쓰는 순간 SELECT가 나가요.',i:'주문 100건을 가져와 각각 회원 이름을 쓰면, 회원이 모두 다를 때 SELECT가 1 + 100번 나가요. 이게 <b>N+1 문제</b>예요. 다음 레슨에서 페치 조인으로 풀어요. 트랜잭션이 끝난 뒤 프록시를 쓰면 <code>LazyInitializationException</code>이 나요.',show:['web','pc','db'],
  flow:[['web','pc','q','getMember().getName()'],['pc','db','q','SELECT … WHERE id=1'],['db','pc','ok','회원'],['pc','web','ok','성준']],c:['주문만 조회','회원은 프록시','쓸 때 SELECT','N+1 주의'],w:3},
 {note:['pc','트랜잭션 = 생명 주기'],t:'정리: 영속성 컨텍스트가 해 주는 일',tag:'정리',cap:'정리',b:'① <b>1차 캐시</b>: 같은 트랜잭션의 반복 조회는 SQL 없이. ② <b>동일성</b>: 같은 id면 같은 객체. ③ <b>쓰기 지연</b>: SQL을 모아 커밋 때 전송. ④ <b>변경 감지</b>: 값만 바꾸면 UPDATE. ⑤ <b>지연 로딩</b>: 연관 객체는 쓸 때 조회.',i:'이 모든 기능은 <b>트랜잭션 안에서만</b> 동작해요. 트랜잭션 밖에서 엔티티를 고치면 반영되지 않고, 지연 로딩도 실패해요. 그래서 서비스 메서드에 <code>@Transactional</code>을 붙여요.',show:['web','pc','sqlq','db'],
  flow:[['web','pc','q','조회 · 변경'],['pc','sqlq','ok','SQL 모으기'],['sqlq','db','ok','flush · commit']],c:['1차 캐시','쓰기 지연','변경 감지','지연 로딩'],good:2}
];
const LEARN=[['JPA와 엔티티',0],['1차 캐시와 동일성',2],['쓰기 지연',3],['변경 감지(dirty checking)',4],['flush와 커밋',5],['지연 로딩과 N+1의 시작',6]];
