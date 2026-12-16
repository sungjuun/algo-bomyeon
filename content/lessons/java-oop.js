const N={
  web:{x:20,y:250,label:'Order 클래스',sub:'설계도',k:'store',tone:'lav',icon:'gear'},
  o1:{x:215,y:140,label:'주문 #7',sub:'객체 · CREATED',k:'store',tone:'amber',icon:'store'},
  o2:{x:215,y:360,label:'주문 #8',sub:'객체 · PAID',k:'store',tone:'amber',icon:'store'},
  svc:{x:410,y:250,label:'OrderService',sub:'결제 요청',k:'server',tone:'blue',icon:'server'},
  pay:{x:605,y:140,label:'PaymentMethod',sub:'인터페이스 · 약속',k:'server',tone:'orange',icon:'api'},
  card:{x:605,y:360,label:'CardPay',sub:'카드 결제',k:'server',tone:'green',icon:'key'},
  kakao:{x:800,y:250,label:'KakaoPay',sub:'간편 결제',k:'server',tone:'kakao',icon:'chat'},
  np:{x:800,y:30,label:'NaverPay',sub:'새로 추가',k:'server',tone:'green',icon:'bolt'}
};
const LINKS=[['web','o1'],['web','o2'],['o1','svc'],['svc','pay'],['pay','card'],['pay','kakao'],['pay','np']];
const S=[
 {note:['web','필드 + 메서드'],t:'클래스는 설계도, 객체는 실제 물건',tag:'클래스',cap:'클래스와 객체',b:'쇼핑몰의 주문은 모두 <b>번호, 상태, 금액</b>을 가지고 <b>결제하기, 취소하기</b>를 할 수 있어요. 이 공통 모양을 적어 둔 것이 <b>클래스</b>, 그 모양대로 실제로 만든 주문 하나하나가 <b>객체</b>예요.<pre>class Order {\n  long id;\n  Status status;\n  int amount;\n  void pay() { ... }\n}\nOrder a = new Order(7, 30000);\nOrder b = new Order(8, 12000);</pre>',i:'설계도(클래스) 하나로 물건(객체)을 몇 개든 찍어 낼 수 있어요. 주문 #7과 #8은 모양은 같지만 <b>각자 자기 값</b>을 가져요.',show:['web','o1','o2'],
  flow:[['web','o1','ok','new Order(7)'],['web','o2','ok','new Order(8)']],c:['Order 객체 2개','–','–','–']},
 {note:['o1','status는 private'],t:'캡슐화: 상태는 숨기고 행동으로만 바꾸기',tag:'캡슐화',cap:'캡슐화',b:'누구나 <code>order.status = PAID</code>로 상태를 바꿀 수 있다면, 결제가 안 된 주문도 PAID가 될 수 있어요. 그래서 필드는 <code>private</code>으로 숨기고, 규칙을 지키는 <b>메서드로만</b> 바꾸게 해요.<pre>class Order {\n  private Status status;\n  void pay() {\n    if (status != CREATED)\n      throw new IllegalStateException();\n    status = PAID;\n  }\n}</pre>',i:'규칙이 <b>객체 안에 한 번만</b> 있으니, 주문 상태를 바꾸는 코드가 여기저기 흩어져 서로 어긋날 일이 없어요.',show:['o1','svc'],
  flow:[['svc','o1','q','order.pay()'],['o1','svc','ok','PAID로 변경']],c:['주문 #7','status 숨김','pay()로만 변경','규칙 한곳'],good:3},
 {note:['svc','if-else가 계속 늘어남'],t:'결제 수단이 늘어나면',tag:'문제',cap:'if-else',b:'처음엔 카드 결제만 있었는데, 카카오페이와 네이버페이가 추가될 때마다 <code>OrderService</code>를 열어 분기를 늘려야 해요.<pre>if (type == CARD) {\n  // 카드사 API 호출\n} else if (type == KAKAO) {\n  // 카카오 API 호출\n} else if (type == NAVER) {\n  ...\n}</pre>',i:'결제 수단 하나를 고치다가 다른 결제 수단을 망가뜨리기 쉽고, 주문 로직과 결제 로직이 <b>한 덩어리</b>로 엉켜요.',show:['svc'],
  flow:[],c:['OrderService','분기 3개','계속 늘어남','고칠 때마다 위험'],w:3},
 {note:['pay','pay(order)만 약속'],t:'인터페이스: 무엇을 할지만 약속하기',tag:'인터페이스',cap:'인터페이스',b:'"결제할 수 있다"는 <b>약속</b>만 인터페이스로 정해요. 어떻게 결제하는지는 적지 않아요.<pre>interface PaymentMethod {\n  PayResult pay(Order order);\n}</pre><code>OrderService</code>는 이제 카드인지 카카오인지 몰라도, <code>PaymentMethod</code>의 <code>pay()</code>만 부르면 돼요.',i:'호출하는 쪽은 <b>약속(인터페이스)</b>에만 기대고, 구체적인 방법은 모르는 상태가 돼요. 이걸 "추상화에 의존한다"고 해요.',show:['svc','pay'],
  flow:[['svc','pay','q','pay(order)']],c:['OrderService','PaymentMethod','–','약속에만 의존']},
 {note:['pay','구현체 2개'],t:'구현체: 약속을 지키는 진짜 방법',tag:'구현',cap:'구현체',b:'카드 결제와 카카오페이가 각각 약속을 <b>구현</b>해요. 결제 방법의 세부 사항은 각 클래스 안에만 있어요.<pre>class CardPay implements PaymentMethod {\n  public PayResult pay(Order o) {\n    return cardApi.approve(o.amount());\n  }\n}\nclass KakaoPay implements PaymentMethod {\n  public PayResult pay(Order o) { ... }\n}</pre>',i:'카카오페이 API가 바뀌어도 <code>KakaoPay</code> 한 파일만 고치면 돼요. 주문 로직은 건드리지 않아요.',show:['pay','card','kakao'],
  flow:[['pay','card','code','implements'],['pay','kakao','code','implements']],c:['–','PaymentMethod','CardPay · KakaoPay','파일별로 분리'],good:3},
 {note:['kakao','이번엔 카카오페이'],t:'다형성: 같은 호출, 다른 동작',tag:'다형성',cap:'다형성',b:'<code>method.pay(order)</code>라는 <b>같은 코드</b>가 들어온 객체에 따라 카드 결제가 되기도, 카카오페이가 되기도 해요. 이걸 <b>다형성</b>이라고 해요.<pre>PaymentMethod method =\n    methods.get(request.type());\nmethod.pay(order);  // 실제 객체의 pay()</pre>',i:'어떤 구현체를 쓸지는 실행할 때 정해져요. 호출하는 쪽 코드는 <b>한 줄도 바뀌지 않아요</b>.',show:['svc','pay','card','kakao'],
  flow:[['svc','pay','q','method.pay(order)'],['pay','kakao','q','KakaoPay.pay()'],['kakao','pay','ok','승인'],['pay','svc','ok','PayResult']],c:['OrderService','같은 호출','KakaoPay 실행','코드 변경 없음'],good:3},
 {note:['np','파일 하나만 추가'],t:'새 결제 수단은 추가만 하면 돼요',tag:'OCP',cap:'확장',b:'네이버페이가 생기면 <code>NaverPay implements PaymentMethod</code> 클래스를 <b>새로 만들기만</b> 하면 돼요. <code>OrderService</code>도, 카드 결제 코드도 열지 않아요.',i:'"확장에는 열려 있고, 변경에는 닫혀 있다(OCP)". 객체지향 설계 원칙(SOLID) 중 하나예요. 이미 잘 도는 코드를 건드리지 않으니 버그가 생길 곳이 줄어요.',show:['svc','pay','card','kakao','np'],
  flow:[['pay','np','code','implements'],['svc','pay','q','pay(order)'],['pay','np','q',''],['np','pay','ok','승인']],c:['OrderService','그대로','NaverPay 추가','기존 코드 0줄 변경'],good:3},
 {note:['pay','작은 약속으로 나누기'],t:'정리: 객체지향의 네 가지 기둥',tag:'정리',cap:'정리',b:'<b>캡슐화</b>: 상태를 숨기고 규칙은 객체 안에. <b>추상화</b>: 핵심 약속만 드러내기. <b>다형성</b>: 같은 호출로 다른 동작. <b>상속</b>: 공통 코드를 물려받기. 다만 상속은 부모가 바뀌면 자식이 모두 흔들려서, 요즘은 <b>인터페이스 + 조합</b>을 더 자주 써요.',i:'스프링의 DI도 이 생각 위에 있어요. 서비스가 인터페이스에만 기대면, 어떤 구현체를 넣을지는 스프링이 정해 줘요. 다음 레슨 "IoC와 DI"로 이어져요.',show:['web','o1','o2','svc','pay','card','kakao','np'],
  flow:[['web','o1','ok',''],['o1','svc','q','pay()'],['svc','pay','q',''],['pay','card','q','']],c:['캡슐화 · 추상화','다형성','상속보다 조합','SOLID'],good:2}
];
const LEARN=[['클래스와 객체의 차이',0],['캡슐화로 규칙 지키기',1],['인터페이스로 약속 정하기',3],['다형성: 같은 호출, 다른 동작',5],['OCP: 추가만으로 확장',6],['상속보다 조합',7]];
