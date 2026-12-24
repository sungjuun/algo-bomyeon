const N={
  web:{x:60,y:250,label:'OrderController',sub:'주문 요청',k:'server',tone:'blue',icon:'api'},
  proxy:{x:255,y:140,label:'OrderService\n프록시',sub:'스프링이 만든 것',k:'server',tone:'lav',icon:'shield'},
  svc:{x:450,y:250,label:'OrderService',sub:'실제 객체',k:'server',tone:'green',icon:'server'},
  tm:{x:450,y:30,label:'Transaction\nManager',sub:'커넥션·커밋·롤백',k:'server',tone:'orange',icon:'gear'},
  db:{x:645,y:140,label:'MySQL',sub:'orders · stock',k:'db',tone:'cream'},
  pay:{x:645,y:360,label:'결제 API',sub:'외부 · 3초 걸림',k:'server',tone:'red',icon:'globe'}
};
const LINKS=[['web','proxy'],['proxy','svc'],['proxy','tm'],['tm','db'],['svc','db'],['svc','pay']];
const S=[
 {note:['db','둘 다 되거나 둘 다 안 되거나'],t:'주문 저장과 재고 차감은 한 몸',tag:'상황',cap:'한 몸',b:'주문하면 <b>주문 행을 저장</b>하고 <b>재고를 1 줄여야</b> 해요. 주문은 저장됐는데 재고 차감에서 오류가 나면, 재고는 그대로인 유령 주문이 남아요.<pre>@Transactional\npublic void order(long itemId) {\n  orders.save(new Order(itemId));\n  stock.decrease(itemId);\n}</pre>',i:'<code>@Transactional</code> 한 줄이면 두 작업이 <b>함께 커밋되거나 함께 롤백</b>돼요. 이 레슨은 이 한 줄 뒤에서 무슨 일이 일어나는지 따라가요.',show:['web','svc','db'],
  flow:[['web','svc','q','order(7)'],['svc','db','q','INSERT orders'],['svc','db','q','UPDATE stock']],c:['주문 저장','재고 차감','?','함께 성공·실패']},
 {note:['proxy','컨트롤러가 받은 건 프록시'],t:'스프링은 프록시를 끼워 넣어요',tag:'프록시',cap:'프록시',b:'<code>@Transactional</code>이 붙은 클래스를 발견하면, 스프링은 원래 객체를 감싼 <b>프록시 객체</b>를 만들어 그걸 빈으로 등록해요. 컨트롤러가 주입받은 <code>OrderService</code>는 사실 <b>프록시</b>예요.',i:'프록시는 같은 메서드를 가진 대리인이에요. 호출을 받으면 앞뒤로 트랜잭션 코드를 실행하고, 가운데에서 진짜 메서드를 불러요.',show:['web','proxy','svc'],
  flow:[['web','proxy','q','order(7)'],['proxy','svc','q','진짜 order(7)']],c:['프록시가 받음','–','–','–']},
 {note:['tm','autocommit = false'],t:'① 트랜잭션 시작',tag:'시작',cap:'시작',b:'프록시는 먼저 <b>TransactionManager</b>에게 트랜잭션을 시작해 달라고 해요. 커넥션 풀에서 커넥션 하나를 빌리고 <code>setAutoCommit(false)</code>로 바꿔요. 이 커넥션은 지금 스레드에 묶여서, 메서드 안의 모든 SQL이 <b>같은 커넥션</b>을 써요.',i:'그래서 트랜잭션이 길면 커넥션을 오래 쥐고 있게 돼요. 커넥션 풀이 작으면 다른 요청이 기다려요.',show:['web','proxy','tm','db'],
  flow:[['proxy','tm','q','begin'],['tm','db','q','커넥션 대여 · autocommit off'],['db','tm','ok','']],c:['프록시','커넥션 1개 고정','트랜잭션 시작','–']},
 {note:['svc','같은 커넥션'],t:'② 진짜 메서드 실행',tag:'실행',cap:'실행',b:'이제 프록시가 진짜 <code>OrderService.order()</code>를 불러요. INSERT와 UPDATE가 같은 커넥션, 같은 트랜잭션 안에서 실행되지만 <b>아직 커밋되지 않았어요</b>. 다른 트랜잭션에서는 이 변경이 보이지 않아요.',i:'격리 수준 레슨에서 본 것처럼, 커밋 전의 변경은 내 트랜잭션 안에서만 보여요.',show:['web','proxy','svc','tm','db'],
  flow:[['proxy','svc','q','order(7)'],['svc','db','q','INSERT orders'],['svc','db','q','UPDATE stock']],c:['진짜 객체 실행','SQL 2개','커밋 전','–']},
 {note:[['tm','예외 → rollback'],['db','INSERT도 취소']],t:'③ 끝: 커밋 또는 롤백',tag:'끝',cap:'커밋·롤백',b:'메서드가 정상으로 끝나면 프록시가 <code>commit</code>, <b>런타임 예외</b>가 나면 <code>rollback</code>해요. 재고가 부족해서 예외가 나면 이미 실행한 INSERT도 함께 취소돼요.',i:'주의: <b>체크 예외</b>(<code>IOException</code> 같은 <code>Exception</code> 하위)는 기본으로 롤백하지 않고 커밋해요. 필요하면 <code>@Transactional(rollbackFor = Exception.class)</code>로 정해요.',show:['web','proxy','svc','tm','db'],
  flow:[['svc','proxy','bad','재고 부족 예외'],['proxy','tm','q','rollback'],['tm','db','bad','INSERT 취소'],['proxy','web','bad','예외 전달']],c:['예외 발생','롤백','주문도 취소','체크 예외는 커밋!'],w:3},
 {note:['svc','this.order() → 프록시 안 거침'],t:'함정 1: 같은 클래스 안에서 부르면',tag:'함정',cap:'self 호출',b:'트랜잭션이 없는 메서드가 같은 클래스의 <code>@Transactional</code> 메서드를 부르면, 그 호출은 <b>프록시를 거치지 않고</b> <code>this</code>로 바로 가요. 트랜잭션이 시작되지 않아요.<pre>public void orderAll(List&lt;Long&gt; ids) {\n  // this.order(): 프록시를 안 거침\n  ids.forEach(id -> order(id));\n}\n@Transactional\npublic void order(long id) { ... }</pre>',i:'프록시는 <b>밖에서 들어오는 호출</b>만 가로채요. 트랜잭션 메서드를 다른 빈으로 분리하거나, 바깥 메서드에 <code>@Transactional</code>을 붙여요. <code>private</code> 메서드에 붙여도 같은 이유로 동작하지 않아요.',show:['web','proxy','svc','db'],
  flow:[['web','proxy','q','orderAll()'],['proxy','svc','q','트랜잭션 없음'],['svc','svc','q','this.order()'],['svc','db','bad','SQL마다 즉시 커밋']],c:['self 호출','프록시 우회','트랜잭션 없음','부분 저장 위험'],w:2},
 {note:['pay','3초 동안 커넥션 점유'],t:'함정 2: 트랜잭션 안에서 외부 API 부르기',tag:'함정',cap:'긴 트랜잭션',b:'트랜잭션 안에서 결제 API를 부르면, 응답을 기다리는 3초 동안 <b>DB 커넥션을 쥐고</b> 있어요. 앞에서 재고를 UPDATE했다면 그 행의 잠금까지요. 요청이 몰리면 커넥션 풀이 바닥나 상관없는 API까지 멈춰요.',i:'외부 호출은 <b>트랜잭션 밖으로</b> 빼요. 예: 결제 승인 → 짧은 트랜잭션으로 주문 저장. 실패하면 결제 취소로 되돌리는 보상 처리를 둬요.',show:['proxy','svc','tm','db','pay'],
  flow:[['tm','db','q','커넥션 대여'],['svc','pay','q','결제 승인 요청'],['pay','svc','wait','3초…'],['svc','db','q','INSERT']],c:['트랜잭션 시작','외부 호출 대기','커넥션 3초 점유','풀 고갈'],w:3},
 {note:['proxy','readOnly · 전파'],t:'정리: 자주 쓰는 옵션',tag:'정리',cap:'정리',b:'<b>readOnly = true</b>: 조회만 하는 메서드에. 변경 감지를 건너뛰어 가볍고, 읽기 전용 DB로 보내는 설정에도 쓰여요. <b>전파(propagation)</b>: 이미 트랜잭션이 있으면 기본(<code>REQUIRED</code>)은 거기에 참여하고, <code>REQUIRES_NEW</code>는 따로 새로 시작해요(실패 로그는 롤백돼도 남겨야 할 때).',i:'면접 핵심 정리: @Transactional은 <b>프록시(AOP)</b>로 동작한다 → 그래서 self 호출·private에선 안 된다 → 런타임 예외만 기본 롤백 → 트랜잭션은 짧게.',show:['web','proxy','svc','tm','db'],
  flow:[['web','proxy','q',''],['proxy','tm','q','begin'],['proxy','svc','q',''],['svc','db','q',''],['proxy','tm','ok','commit']],c:['프록시','런타임 예외만 롤백','self 호출 주의','짧게'],good:3}
];
const LEARN=[['@Transactional이 지켜 주는 것',0],['프록시가 끼어드는 방식',1],['커넥션과 트랜잭션 시작',2],['커밋과 롤백 규칙',4],['self 호출 함정',5],['외부 호출과 긴 트랜잭션',6]];
