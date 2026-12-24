const N={
  web:{x:60,y:250,label:'Spring 컨테이너',sub:'ApplicationContext',k:'server',tone:'lav',icon:'gear'},
  ctl:{x:235,y:149,label:'OrderController',sub:'주문 API',k:'server',tone:'blue',icon:'api'},
  svc:{x:410,y:250,label:'OrderService',sub:'주문 규칙',k:'server',tone:'green',icon:'server'},
  repo:{x:585,y:149,label:'OrderRepository',sub:'인터페이스',k:'server',tone:'orange',icon:'split'},
  db:{x:760,y:250,label:'MySQL',sub:'orders',k:'db',tone:'cream'},
  fake:{x:585,y:351,label:'FakeRepository',sub:'테스트용 · 메모리',k:'store',tone:'amber',icon:'store'}
};
const LINKS=[['web','ctl'],['ctl','svc'],['svc','repo'],['repo','db'],['svc','fake']];
const S=[
 {note:['ctl','new OrderService()'],t:'필요한 객체를 직접 만들면',tag:'문제',cap:'직접 new',b:'컨트롤러가 서비스를, 서비스가 저장소를 <b>직접 new로</b> 만든다고 해요.<pre>class OrderController {\n  OrderService service =\n      new OrderService();\n}\nclass OrderService {\n  OrderRepository repo =\n      new JdbcOrderRepository();\n}</pre>',i:'저장소를 JPA로 바꾸려면 서비스 코드를 열어야 하고, 테스트할 때 진짜 DB 대신 가짜를 넣을 방법이 없어요. <b>쓰는 쪽이 만드는 쪽까지 알고 있어서</b> 생기는 문제예요.',show:['ctl','svc','repo','db'],
  flow:[['ctl','svc','code','new'],['svc','repo','code','new']],c:['Controller','Service가 직접 생성','교체 어려움','테스트 어려움'],w:2},
 {note:['web','객체 생성은 컨테이너가'],t:'IoC: 만드는 일을 컨테이너에 맡기기',tag:'IoC',cap:'IoC',b:'스프링에서는 객체를 만드는 일을 <b>스프링 컨테이너</b>가 맡아요. 개발자는 "이 클래스가 필요하다"는 것만 표시하고, 언제 누가 만들지는 컨테이너가 정해요. 제어권이 개발자에서 프레임워크로 넘어가서 <b>제어의 역전(IoC)</b>이라고 해요.',i:'컨테이너가 만들어 관리하는 객체를 <b>빈(Bean)</b>이라고 불러요. 컨트롤러, 서비스, 저장소가 모두 빈이에요.',show:['web','ctl','svc','repo'],
  flow:[['web','ctl','ok','빈 생성'],['web','svc','ok','빈 생성'],['web','repo','ok','빈 생성']],c:['컨테이너','빈 3개','–','생성은 컨테이너']},
 {note:['web','@Component 스캔'],t:'어떤 클래스를 빈으로 만들까',tag:'빈 등록',cap:'빈 등록',b:'애플리케이션이 시작할 때 컨테이너는 패키지를 훑어 <code>@Component</code>(그리고 그걸 품은 <code>@Controller</code>, <code>@Service</code>, <code>@Repository</code>)가 붙은 클래스를 찾아 빈으로 등록해요. 외부 라이브러리 객체는 <code>@Configuration</code> 클래스의 <code>@Bean</code> 메서드로 직접 등록해요.<pre>@Service\nclass OrderService { ... }\n\n@Bean\nClock clock() {\n  return Clock.systemDefaultZone();\n}</pre>',i:'빈 목록과 서로의 관계를 컨테이너가 다 알고 있어서, 필요한 순서대로 만들어 끼워 줄 수 있어요.',show:['web','ctl','svc','repo'],
  flow:[['web','ctl','code','@RestController'],['web','svc','code','@Service'],['web','repo','code','@Repository']],c:['컨테이너','빈 3개 발견','등록 완료','–']},
 {note:['svc','생성자로 받음'],t:'DI: 생성자로 넣어 주기',tag:'DI',cap:'생성자 주입',b:'서비스는 저장소를 직접 만들지 않고 <b>생성자로 받기만</b> 해요. 컨테이너가 저장소를 먼저 만들고, 그걸 넣어서 서비스를 만들고, 다시 서비스를 넣어 컨트롤러를 만들어요.<pre>@Service\nclass OrderService {\n  private final OrderRepository repo;\n  OrderService(OrderRepository repo) {\n    this.repo = repo;\n  }\n}</pre>',i:'필요한 것을 밖에서 넣어 주는 것을 <b>의존성 주입(DI)</b>이라고 해요. 서비스는 <code>OrderRepository</code>가 어떤 구현인지 몰라도 돼요.',show:['web','ctl','svc','repo'],
  flow:[['web','repo','ok','① 저장소'],['repo','svc','token','② 주입'],['svc','ctl','token','③ 주입']],c:['컨테이너','저장소 → 서비스','서비스 → 컨트롤러','new 0줄'],good:3},
 {note:['svc','빈은 하나뿐'],t:'빈은 기본이 싱글톤이에요',tag:'주의',cap:'싱글톤',b:'컨테이너는 빈을 <b>하나만</b> 만들어 모든 요청이 함께 써요. 그래서 서비스에 요청마다 달라지는 값을 필드로 두면, 동시에 들어온 다른 사용자의 값과 섞여요.<pre>@Service\nclass OrderService {\n  private Long currentUserId; // 위험!\n}</pre>',i:'빈에는 <b>상태(바뀌는 필드)를 두지 않아요</b>. 요청마다 다른 값은 메서드 매개변수나 지역 변수로 다뤄요. 주입받은 의존성처럼 바뀌지 않는 필드는 괜찮아요.',show:['ctl','svc'],
  flow:[['ctl','svc','q','성준의 요청'],['ctl','svc','q','다른 사용자 요청']],c:['요청 2개','같은 서비스 객체','필드 공유','값이 섞임'],w:3},
 {note:['repo','JPA로 바꿔도 서비스 그대로'],t:'인터페이스에 기대면 바꾸기 쉬워요',tag:'교체',cap:'교체',b:'서비스가 <code>OrderRepository</code> 인터페이스에만 기대고 있으니, 구현을 JDBC에서 JPA로 바꿔도 <b>서비스 코드는 그대로</b>예요. 컨테이너가 새 구현체를 찾아 넣어 줘요.',i:'객체지향 레슨의 "인터페이스 + 다형성"을 스프링이 대신 조립해 주는 셈이에요. 어떤 구현을 넣을지는 설정으로 정해요.',show:['svc','repo','db'],
  flow:[['svc','repo','q','findById(7)'],['repo','db','q','SELECT'],['db','repo','ok','주문 #7'],['repo','svc','ok','Order']],c:['OrderService','변경 없음','JPA 구현','교체 자유'],good:1},
 {note:['fake','진짜 DB 없이'],t:'테스트에서는 가짜를 넣어요',tag:'테스트',cap:'테스트',b:'생성자로 받기 때문에, 테스트에서는 스프링 없이도 <b>가짜 저장소</b>를 넣어 서비스를 만들 수 있어요.<pre>var repo = new FakeOrderRepository();\nvar service = new OrderService(repo);\nservice.order(7, 2);\nassertThat(repo.count()).isEqualTo(1);</pre>',i:'DB를 띄우지 않으니 테스트가 밀리초 단위로 끝나요. 이게 DI의 가장 큰 실용적 이득이에요. "단위 테스트와 Mock" 레슨에서 더 다뤄요.',show:['svc','fake'],
  flow:[['svc','fake','q','save(order)'],['fake','svc','ok','저장됨 (메모리)']],c:['OrderService','FakeRepository','DB 없음','빠른 테스트'],good:3},
 {note:['web','생성자 주입 권장'],t:'정리: 왜 생성자 주입일까',tag:'정리',cap:'정리',b:'주입 방법은 생성자, setter, 필드(<code>@Autowired</code>)가 있어요. 생성자 주입을 권장하는 이유: ① <code>final</code>로 둘 수 있어 바뀌지 않음 ② 빠진 의존성이 있으면 <b>시작할 때</b> 바로 실패 ③ 테스트에서 <code>new</code>로 쉽게 만들 수 있음 ④ 서로를 주입하는 순환 참조를 시작할 때 알려 줌.',i:'Lombok의 <code>@RequiredArgsConstructor</code>를 쓰면 final 필드로 생성자를 자동으로 만들어 줘요. 생성자가 하나면 <code>@Autowired</code>도 생략해요.',show:['web','ctl','svc','repo','db'],
  flow:[['web','repo','ok',''],['repo','svc','token',''],['svc','ctl','token','']],c:['IoC','DI','싱글톤 빈','생성자 주입'],good:3}
];
const LEARN=[['직접 new의 문제',0],['IoC와 빈',1],['빈 등록 방법',2],['생성자 주입(DI)',3],['싱글톤 빈의 주의점',4],['교체와 테스트가 쉬워지는 이유',6]];
