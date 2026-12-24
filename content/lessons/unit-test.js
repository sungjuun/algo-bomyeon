const N={
  web:{x:60,y:250,label:'OrderService\nTest',sub:'JUnit 5',k:'server',tone:'green',icon:'gear'},
  svc:{x:255,y:140,label:'OrderService',sub:'테스트 대상',k:'server',tone:'blue',icon:'server'},
  repo:{x:450,y:250,label:'OrderRepository',sub:'진짜 · DB 필요',k:'server',tone:'orange',icon:'split'},
  pay:{x:450,y:30,label:'PaymentClient',sub:'진짜 · 결제 API',k:'server',tone:'orange',icon:'globe'},
  mrepo:{x:450,y:250,label:'Mock 저장소',sub:'Mockito',k:'store',tone:'lav',icon:'store'},
  mpay:{x:450,y:30,label:'Mock 결제',sub:'원하는 응답 지정',k:'store',tone:'lav',icon:'bolt'},
  db:{x:645,y:360,label:'MySQL',sub:'느리고 공유됨',k:'db',tone:'cream'},
  pg:{x:645,y:140,label:'결제사',sub:'외부 · 가끔 실패',k:'server',tone:'red',icon:'globe'}
};
const LINKS=[['web','svc'],['svc','repo'],['svc','pay'],['repo','db'],['pay','pg'],['svc','mrepo'],['svc','mpay']];
const S=[
 {note:['svc','고칠 때마다 손으로 확인?'],t:'왜 테스트 코드를 쓸까',tag:'시작',cap:'왜',b:'주문 로직을 고칠 때마다 서버를 띄우고, 로그인하고, 상품을 담고, 결제 버튼을 눌러 확인한다고 해요. 한 번에 5분, 하루에 열 번이면 50분이에요. 그리고 지난주에 고친 <b>다른 기능이 깨졌는지</b>는 확인하지 못해요.',i:'테스트 코드는 이 확인을 <b>자동으로, 몇 초 만에, 매번 똑같이</b> 해 줘요. 고치는 게 두렵지 않아지는 게 가장 큰 이득이에요.',show:['web','svc'],
  flow:[['web','svc','q','order() 확인']],c:['손으로 확인','5분씩','빠뜨림','자동화 필요'],w:2},
 {note:['web','Given · When · Then'],t:'단위 테스트: 하나만 빠르게',tag:'단위 테스트',cap:'단위 테스트',b:'<b>단위 테스트</b>는 클래스나 메서드 하나를 떼어 내 검사해요. 준비(Given) → 실행(When) → 확인(Then) 순서로 써요.<pre>@Test\nvoid 쿠폰을_적용하면_10퍼센트_할인() {\n  // given\n  var price = new Price(20000);\n  // when\n  var result = price.apply(Coupon.TEN);\n  // then\n  assertThat(result.value())\n      .isEqualTo(18000);\n}</pre>',i:'테스트 이름에 <b>무엇을 확인하는지</b>를 문장으로 적어 두면, 실패했을 때 이름만 보고도 어떤 규칙이 깨졌는지 알 수 있어요.',show:['web','svc'],
  flow:[['web','svc','q','apply(TEN)'],['svc','web','ok','18000 ✓']],c:['Given','When','Then','수 ms'],good:3},
 {note:['svc','DB와 결제사가 필요'],t:'문제: 다른 것에 기대는 코드',tag:'문제',cap:'의존성',b:'<code>OrderService.order()</code>는 저장소(DB)와 결제 클라이언트(외부 API)를 불러요. 그대로 테스트하면 <b>DB를 띄워야 하고</b>, 결제사가 점검 중이면 내 코드와 상관없이 <b>테스트가 실패</b>하고, 진짜 결제가 일어날 수도 있어요.',i:'테스트가 느리고 가끔 실패하면 아무도 안 돌리게 돼요. 바깥 세계와 연결된 부분은 <b>가짜로 바꿔</b> 내 로직만 검사해요.',show:['web','svc','repo','pay','db','pg'],
  flow:[['web','svc','q','order()'],['svc','pay','q','승인'],['pay','pg','bad','점검 중'],['svc','repo','q','save'],['repo','db','wait','느림']],c:['OrderService','DB 필요','외부 API 필요','느리고 불안정'],w:3},
 {note:['mpay','항상 승인'],t:'Mock: 원하는 대로 대답하는 가짜',tag:'Mock',cap:'Mock',b:'<b>Mockito</b>로 저장소와 결제 클라이언트의 가짜(Mock)를 만들고, 어떻게 대답할지 정해요. 생성자로 주입받는 구조라 가짜를 넣기 쉬워요.<pre>var repo = mock(OrderRepository.class);\nvar pay  = mock(PaymentClient.class);\nwhen(pay.approve(30000))\n    .thenReturn(PayResult.ok("T-1"));\nvar service =\n    new OrderService(repo, pay);</pre>',i:'DB도 네트워크도 없이 밀리초 만에 끝나요. 결제사가 점검 중이어도 내 로직 테스트는 통과해요.',show:['web','svc','mrepo','mpay'],
  flow:[['web','svc','q','order(30000)'],['svc','mpay','q','approve'],['mpay','svc','ok','ok(T-1)'],['svc','mrepo','q','save'],['svc','web','ok','PAID ✓']],c:['OrderService','Mock 2개','DB·API 없음','수 ms'],good:3},
 {note:['mpay','일부러 거절'],t:'실패 상황도 마음대로 만들 수 있어요',tag:'Mock',cap:'실패 테스트',b:'진짜 결제사로는 "잔액 부족"을 일부러 만들기 어려워요. Mock이면 한 줄이에요.<pre>when(pay.approve(anyInt()))\n    .thenReturn(\n        PayResult.fail("잔액 부족"));\n\nvar order = service.order(30000);\nassertThat(order.status())\n    .isEqualTo(FAILED);</pre>',i:'버그는 대부분 <b>실패 경로</b>에 숨어 있어요. 타임아웃, 거절, 예외를 Mock으로 만들어 서비스가 올바르게 대처하는지 확인해요.',show:['web','svc','mrepo','mpay'],
  flow:[['web','svc','q','order(30000)'],['svc','mpay','q','approve'],['mpay','svc','bad','fail(잔액 부족)'],['svc','web','ok','FAILED ✓']],c:['결제 실패 지정','FAILED 저장','예외 없음','실패 경로 검증'],good:3},
 {note:['mrepo','재고 차감 0번 확인'],t:'verify: 무엇을 불렀는지 확인',tag:'verify',cap:'verify',b:'결과 값만이 아니라 <b>무엇을 불렀는지</b>도 확인할 수 있어요. 결제가 실패했으면 재고를 줄이면 안 되죠.<pre>verify(stock, never())\n    .decrease(anyLong());\nverify(pay, times(1)).approve(30000);</pre>',i:'다만 호출 순서와 횟수를 너무 자세히 검사하면, 동작은 같은데 내부 구현만 바꿔도 테스트가 깨져요. <b>결과로 확인할 수 있으면 결과로</b>, 부수 효과(결제, 메일 발송)만 verify로 확인해요.',show:['web','svc','mrepo','mpay'],
  flow:[['web','mrepo','q','verify(never)'],['mrepo','web','ok','0번 ✓']],c:['결제 실패','재고 차감 0번','verify','부수 효과만'],good:2},
 {note:['svc','Clock도 주입'],t:'테스트하기 쉬운 코드는 좋은 설계예요',tag:'설계',cap:'설계',b:'코드 안에서 <code>LocalDateTime.now()</code>를 직접 부르면 "자정이 지나면 쿠폰 만료" 같은 규칙을 테스트할 수 없어요. 시간도 주입받으면 테스트에서 원하는 시각을 넣을 수 있어요.<pre>class CouponService {\n  private final Clock clock;\n  boolean expired(Coupon c) {\n    return c.until().isBefore(\n        LocalDateTime.now(clock));\n  }\n}</pre>',i:'테스트하기 어렵다면 <b>한 클래스가 너무 많은 것에 직접 기대고 있다</b>는 신호예요. DI와 인터페이스는 테스트를 위한 것이기도 해요.',show:['web','svc'],
  flow:[['web','svc','q','고정 시각 주입'],['svc','web','ok','만료 ✓']],c:['now() 직접 호출','테스트 불가','Clock 주입','설계 개선'],good:3},
 {note:['web','많이 · 빠르게'],t:'정리: 테스트 피라미드',tag:'정리',cap:'정리',b:'<b>단위 테스트</b>: 가장 많이, 밀리초 단위로 규칙을 검사. <b>통합 테스트</b>: 적당히, 스프링과 진짜 DB까지 함께. <b>E2E 테스트</b>: 조금만, 화면부터 끝까지. 아래로 갈수록 많고 빠르게, 위로 갈수록 적고 느리게 둬요.',i:'Mock은 <b>내 코드의 규칙</b>을 검사하는 도구예요. Mock으로는 SQL 오타나 JPA 매핑 실수를 잡을 수 없어요. 그건 다음 레슨 "통합 테스트"에서 잡아요.',show:['web','svc','mrepo','mpay'],
  flow:[['web','svc','q',''],['svc','mpay','q',''],['svc','mrepo','q',''],['svc','web','ok','✓']],c:['단위: 많이','통합: 적당히','E2E: 조금','Mock의 한계'],good:0}
];
const LEARN=[['테스트 코드가 필요한 이유',0],['Given-When-Then',1],['외부 의존성의 문제',2],['Mock으로 대체하기',3],['실패 경로와 verify',5],['테스트 피라미드',7]];
