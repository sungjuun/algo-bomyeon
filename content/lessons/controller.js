const N={
  minji:{x:70,y:330,label:'성준',k:'person'},
  web:{x:215,y:270,label:'브라우저·앱',k:'laptop'},
  ds:{x:405,y:190,label:'Dispatcher\nServlet',sub:'요청의 입구',k:'server',tone:'orange',icon:'split'},
  vr:{x:600,y:80,label:'ViewResolver',sub:'뷰 이름 → 템플릿',k:'server',tone:'lav',icon:'image'},
  ctl:{x:600,y:300,label:'OrderController',sub:'주문 목록',k:'server',tone:'blue',icon:'server'},
  conv:{x:795,y:190,label:'Message\nConverter',sub:'Jackson',k:'server',tone:'green',icon:'gear'}
};
const LINKS=[['minji','web'],['web','ds'],['ds','ctl'],['ds','vr'],['ctl','conv']];
const S=[
 {t:'같은 주문 목록, 다른 응답',tag:'상황',cap:'두 요청',b:'성준이 브라우저로 <code>/orders</code> 화면을 열면 표가 그려진 <b>HTML 페이지</b>가 와요. 같은 서비스의 모바일 앱이 <code>/api/orders</code>를 부르면 <b>JSON 데이터</b>가 와요. 둘 다 주문 목록인데 응답 모양이 달라요.',i:'이 차이는 컨트롤러의 반환값을 Spring이 <b>어떻게 해석하느냐</b>에서 갈려요. 이번 레슨에서 그 갈림길을 따라가 봐요.',show:['minji','web','ds','ctl'],
  flow:[['web','ds','q','GET /orders'],['ds','web','ok','HTML 페이지'],['web','ds','q','GET /api/orders'],['ds','web','ok','JSON']],c:['?','?','?','HTML · JSON']},
 {note:['ds','@GetMapping("/orders") 찾음'],t:'모든 요청은 DispatcherServlet으로',tag:'흐름',cap:'입구',b:'Spring MVC에서 요청은 먼저 <b>DispatcherServlet</b> 한곳으로 들어와요. 여기서 URL과 메서드를 보고 <code>@GetMapping("/orders")</code>가 붙은 메서드를 찾아 호출해요.',i:'컨트롤러는 요청을 직접 받지 않아요. DispatcherServlet이 골라서 불러 주고, <b>돌려받은 값을 어떻게 응답으로 만들지도</b> DispatcherServlet 쪽이 정해요.',show:['minji','web','ds','ctl'],
  flow:[['minji','web','q','주문 보기'],['web','ds','q','GET /orders'],['ds','ctl','q','list() 호출']],c:['–','–','–','–']},
 {note:['ctl','return "orders"'],t:'@Controller는 뷰 이름을 돌려줘요',tag:'@Controller',cap:'뷰 이름',b:'<code>@Controller</code> 메서드가 돌려주는 문자열은 데이터가 아니라 <b>"이 화면을 보여 줘"</b>라는 뷰 이름이에요. 화면에 넣을 데이터는 <code>Model</code>에 따로 담아요.<pre>@Controller\nclass OrderController {\n  @GetMapping("/orders")\n  String list(Model model) {\n    model.addAttribute("orders",\n        service.findAll());\n    return "orders";  // 뷰 이름\n  }\n}</pre>',i:'반환값 <code>"orders"</code>와 Model의 주문 목록이 함께 DispatcherServlet으로 돌아가요.',show:['minji','web','ds','ctl'],
  flow:[['ds','ctl','q','list()'],['ctl','ds','ok','"orders" + Model']],c:['@Controller','뷰 이름','–','–']},
 {note:['vr','templates/orders.html'],t:'ViewResolver가 템플릿을 찾아요',tag:'@Controller',cap:'ViewResolver',b:'DispatcherServlet은 뷰 이름을 <b>ViewResolver</b>에게 넘겨요. Thymeleaf라면 <code>templates/orders.html</code>을 찾고, Model의 주문 목록을 채워 넣어 완성된 HTML을 만들어요.',i:'서버가 화면까지 다 그려서 보내는 방식(SSR)이에요. 브라우저는 받은 HTML을 바로 보여 주기만 하면 돼요.',show:['minji','web','ds','ctl','vr'],
  flow:[['ds','vr','q','"orders"'],['vr','ds','ok','orders.html + 데이터'],['ds','web','ok','200 · text/html']],c:['@Controller','뷰 이름','템플릿 렌더링','HTML'],good:3},
 {note:['ctl','@ResponseBody'],t:'@ResponseBody: 반환값을 그대로 본문에',tag:'갈림길',cap:'@ResponseBody',b:'메서드에 <code>@ResponseBody</code>를 붙이면 반환값을 뷰 이름으로 보지 않고 <b>응답 본문에 그대로 써요</b>. ViewResolver는 아예 거치지 않아요.<pre>@GetMapping("/api/orders")\n@ResponseBody\nList&lt;OrderDto&gt; list() {\n  return service.findAll();\n}</pre>',i:'같은 컨트롤러 안에서도 이 표시 하나로 경로가 갈려요. 화면 경로와 데이터 경로가 여기서 나뉘어요.',show:['minji','web','ds','ctl','conv'],
  flow:[['ds','ctl','q','list()'],['ctl','conv','q','List<OrderDto>']],c:['@ResponseBody','객체','?','?']},
 {note:['conv','OrderDto → JSON'],t:'MessageConverter가 JSON으로 바꿔요',tag:'@ResponseBody',cap:'변환',b:'자바 객체를 본문에 쓰려면 글자로 바꿔야 해요. 이 일을 <b>HttpMessageConverter</b>가 해요. Spring Boot는 Jackson을 기본으로 넣어 두어서 객체가 <code>[{"id":7,"status":"PAID"}]</code> 같은 JSON이 돼요.',i:'어떤 형식으로 바꿀지는 요청의 <code>Accept</code> 헤더와 서버가 낼 수 있는 형식을 맞춰 봐서 정해요. 맞는 게 없으면 <code>406 Not Acceptable</code>이에요. 응답에는 <code>Content-Type: application/json</code>이 붙어요.',show:['minji','web','ds','ctl','conv'],
  flow:[['ctl','conv','q','OrderDto'],['conv','ctl','ok','JSON 문자열'],['ctl','ds','ok',''],['ds','web','ok','200 · application/json']],c:['@ResponseBody','객체','Jackson','JSON'],good:3},
 {note:['ctl','@Controller + @ResponseBody'],t:'@RestController의 정체',tag:'@RestController',cap:'합성',b:'API만 모아 둔 컨트롤러라면 메서드마다 <code>@ResponseBody</code>를 붙이기 번거로워요. <code>@RestController</code>는 <b>@Controller와 @ResponseBody를 합친</b> 어노테이션이라, 클래스에 한 번 붙이면 모든 메서드가 데이터 경로로 가요.<pre>@RestController\n@RequestMapping("/api/orders")\nclass OrderApiController {\n  @GetMapping\n  List&lt;OrderDto&gt; list() { ... }\n}</pre>',i:'흔한 실수: <code>@RestController</code>에서 <code>return "orders";</code>를 하면 화면이 아니라 <b>orders라는 글자</b>가 그대로 응답돼요.',show:['minji','web','ds','ctl','conv'],
  flow:[['web','ds','q','GET /api/orders'],['ds','ctl','q',''],['ctl','conv','q','List<OrderDto>'],['conv','ctl','ok',''],['ctl','ds','ok',''],['ds','web','ok','JSON']],c:['@RestController','객체','Jackson','JSON'],good:0},
 {note:['ds','상황에 맞게 고르기'],t:'언제 무엇을 쓸까',tag:'정리',cap:'선택',b:'<b>서버가 화면까지 그릴 때</b>(관리자 페이지, 검색 노출이 중요한 페이지)는 <code>@Controller</code> + 템플릿. <b>여러 클라이언트에 데이터만 줄 때</b>(React 화면, 모바일 앱, 다른 서버)는 <code>@RestController</code>. 상태 코드와 헤더까지 정하려면 <code>ResponseEntity</code>로 감싸요.<pre>URI uri = URI.create("/api/orders/" + id);\nreturn ResponseEntity.created(uri) // 201\n    .body(dto);                    // JSON</pre>',i:'한 프로젝트에 둘이 함께 있어도 괜찮아요. 보통 <code>/api/**</code>는 RestController, 나머지 화면은 Controller로 나눠요.',show:['minji','web','ds','ctl','vr','conv'],
  flow:[['ds','vr','ok','화면'],['ds','web','ok','HTML'],['ctl','conv','ok','데이터'],['ds','web','ok','201 · JSON']],c:['둘 다','뷰 이름 · 객체','템플릿 · Jackson','HTML · JSON'],good:3}
];
const LEARN=[['DispatcherServlet이 하는 일',1],['@Controller와 뷰 이름',2],['ViewResolver와 SSR',3],['@ResponseBody와 MessageConverter',5],['@RestController의 정체',6],['상황별 선택과 ResponseEntity',7]];
