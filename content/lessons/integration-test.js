const N={
  web:{x:60,y:330,label:'OrderApiTest',sub:'@SpringBootTest',k:'server',tone:'green',icon:'gear'},
  app:{x:255,y:220,label:'Spring 컨텍스트',sub:'컨트롤러 · 서비스 · JPA',k:'server',tone:'blue',icon:'server'},
  h2:{x:450,y:110,label:'H2',sub:'메모리 DB',k:'db',tone:'amber'},
  mysql:{x:450,y:330,label:'MySQL 컨테이너',sub:'Testcontainers',k:'db',tone:'cream'},
  ci:{x:255,y:440,label:'CI',sub:'push마다 실행',k:'server',tone:'lav',icon:'bolt'}
};
const LINKS=[['web','app'],['app','h2'],['app','mysql'],['ci','web']];
const S=[
 {note:['app','Mock으로는 못 잡는 것'],t:'단위 테스트가 놓치는 것',tag:'문제',cap:'빈틈',b:'단위 테스트는 모두 통과했는데 배포하자마자 오류가 났어요. 원인은 <b>JPA 쿼리 메서드 이름 오타</b>였어요. Mock 저장소는 진짜 쿼리를 실행하지 않으니 잡을 수 없었어요. SQL 문법, 엔티티 매핑, 트랜잭션 경계, JSON 변환, 설정 파일도 마찬가지예요.',i:'부품이 <b>서로 맞물려 돌아가는지</b>는 실제로 조립해서 돌려 봐야 알아요. 그게 통합 테스트예요.',show:['web','app'],
  flow:[['web','app','q','단위 테스트 통과'],['app','web','bad','배포 후 쿼리 오류']],c:['단위 통과','쿼리 오타','배포 후 발견','조립 검증 필요'],w:2},
 {note:['app','진짜 빈 전부'],t:'@SpringBootTest: 진짜 스프링을 띄워요',tag:'통합 테스트',cap:'SpringBootTest',b:'<code>@SpringBootTest</code>는 애플리케이션과 똑같이 스프링 컨텍스트를 띄워요. 컨트롤러, 서비스, 리포지토리, 트랜잭션, JSON 변환이 모두 진짜예요.<pre>@SpringBootTest\n@AutoConfigureMockMvc\nclass OrderApiTest {\n  @Autowired MockMvc mvc;\n  @Autowired OrderRepository orders;\n}</pre>',i:'컨텍스트를 띄우는 데 몇 초가 걸려요. 그래서 통합 테스트는 단위 테스트보다 적게, 중요한 흐름 위주로 써요.',show:['web','app','mysql'],
  flow:[['web','app','q','컨텍스트 시작'],['app','mysql','q','DB 연결']],c:['진짜 빈','진짜 트랜잭션','진짜 DB','수 초']},
 {note:['web','201 · DB에 1건'],t:'MockMvc로 API를 끝까지 불러 보기',tag:'통합 테스트',cap:'MockMvc',b:'서버를 실제 포트로 띄우지 않고도 HTTP 요청을 흉내 내서 컨트롤러부터 DB까지 통과시켜요.<pre>var body = "{\\"itemId\\":7}";\nmvc.perform(post("/api/orders")\n        .contentType(APPLICATION_JSON)\n        .content(body))\n   .andExpect(status().isCreated())\n   .andExpect(jsonPath("$.status")\n       .value("CREATED"));\nassertThat(orders.count()).isEqualTo(1);</pre>',i:'응답 코드, JSON 모양, <b>DB에 실제로 저장됐는지</b>까지 한 번에 확인해요. 입력값 검증 실패(400)와 권한 없음(403) 경로도 같은 방식으로 확인해요.',show:['web','app','mysql'],
  flow:[['web','app','q','POST /api/orders'],['app','mysql','q','INSERT'],['mysql','app','ok',''],['app','web','ok','201 Created']],c:['요청','컨트롤러 → DB','201','저장 확인'],good:3},
 {note:['h2','MySQL과 문법이 달라요'],t:'H2 메모리 DB의 함정',tag:'주의',cap:'H2',b:'테스트용 DB로 메모리에서 도는 <b>H2</b>를 많이 써요. 빠르고 설치가 필요 없지만, <b>MySQL과 다른 DB</b>예요. MySQL 전용 함수, 잠금 동작, 대소문자 규칙, JSON 컬럼이 다르게 동작해서 "테스트는 통과, 운영은 실패"가 다시 생겨요.',i:'운영과 같은 DB에서 테스트해야 운영에서 날 오류를 미리 잡을 수 있어요.',show:['web','app','h2'],
  flow:[['app','h2','q','FOR UPDATE SKIP LOCKED'],['h2','app','bad','지원 안 함 / 다르게 동작']],c:['H2','빠름','운영 DB와 다름','거짓 통과'],w:3},
 {note:['mysql','도커로 진짜 MySQL 8'],t:'Testcontainers: 진짜 DB를 잠깐 띄워요',tag:'Testcontainers',cap:'Testcontainers',b:'<b>Testcontainers</b>는 테스트가 시작될 때 도커로 운영과 같은 버전의 MySQL을 띄우고, 끝나면 지워요.<pre>@Testcontainers\nclass OrderApiTest {\n  @Container @ServiceConnection\n  static MySQLContainer&lt;?&gt; mysql =\n      new MySQLContainer&lt;&gt;("mysql:8.0");\n}</pre>',i:'처음 한 번 이미지를 받는 시간은 들지만, 그 뒤로는 몇 초 만에 떠요. Redis, Kafka도 같은 방식으로 띄울 수 있어요.',show:['web','app','mysql'],
  flow:[['web','mysql','ok','컨테이너 시작'],['app','mysql','q','SKIP LOCKED'],['mysql','app','ok','운영과 같은 동작']],c:['MySQL 8.0','운영과 같음','도커 필요','믿을 수 있는 통과'],good:1},
 {note:['mysql','앞 테스트의 주문이 남음'],t:'테스트끼리 데이터가 섞이면',tag:'격리',cap:'격리',b:'A 테스트가 주문 1건을 만들고, B 테스트가 "주문은 0건"을 기대하면 <b>실행 순서에 따라</b> B가 실패해요. 혼자 돌리면 통과하는데 전체로 돌리면 실패하는 테스트는 대부분 이 문제예요.',i:'해결: ① 테스트에 <code>@Transactional</code>을 붙이면 끝날 때 <b>롤백</b>돼요(단, 다른 스레드에서 커밋되는 비동기 코드는 예외). ② 각 테스트 전에 테이블을 비워요. ③ 테스트마다 서로 다른 데이터를 써요.',show:['web','app','mysql'],
  flow:[['web','app','q','테스트 A: 주문 생성'],['app','mysql','ok','1건 남음'],['web','app','q','테스트 B: 0건 기대'],['app','web','bad','1건 → 실패']],c:['테스트 A','데이터 남음','테스트 B 실패','순서 의존'],w:3},
 {note:['app','컨텍스트 재사용'],t:'느려지지 않게: 컨텍스트 캐시와 슬라이스',tag:'속도',cap:'속도',b:'스프링은 설정이 같은 테스트끼리 <b>컨텍스트를 재사용</b>해요. 그런데 테스트마다 <code>@MockitoBean</code>(Spring Boot 3.4 전에는 <code>@MockBean</code>) 조합이 다르면 컨텍스트를 매번 새로 띄워서 느려져요. 필요한 부분만 띄우는 <b>슬라이스 테스트</b>도 있어요.<pre>// 웹 계층만\n@WebMvcTest(OrderController.class)\n// JPA만\n@DataJpaTest</pre>',i:'통합 테스트용 설정을 공통 부모 클래스 하나로 모아 두면 컨텍스트가 한 번만 떠서 전체 시간이 크게 줄어요.',show:['web','app','mysql'],
  flow:[['web','app','ok','이미 뜬 컨텍스트 사용']],c:['설정 통일','컨텍스트 1번','슬라이스 테스트','빠른 전체 실행'],good:1},
 {note:['ci','실패하면 배포 중단'],t:'정리: push마다 자동으로',tag:'정리',cap:'CI',b:'단위 테스트와 통합 테스트를 <b>CI</b>에서 push와 PR마다 돌리고, 하나라도 실패하면 합치거나 배포하지 못하게 막아요. GitHub Actions 러너에는 도커가 있어서 Testcontainers도 그대로 돌아가요.',i:'규칙 검사는 단위 테스트로 많이, 조립 검사는 통합 테스트로 중요한 흐름만. 둘이 함께 있어야 "고쳐도 안전하다"는 믿음이 생겨요. "CI/CD" 레슨으로 이어져요.',show:['web','app','mysql','ci'],
  flow:[['ci','web','q','push → 테스트'],['web','app','q',''],['app','mysql','q',''],['web','ci','ok','통과 → 배포']],c:['단위 테스트','통합 테스트','CI 자동 실행','실패 시 배포 중단'],good:3}
];
const LEARN=[['단위 테스트가 놓치는 것',0],['@SpringBootTest와 MockMvc',2],['H2의 함정',3],['Testcontainers',4],['테스트 격리',5],['속도와 CI',7]];
