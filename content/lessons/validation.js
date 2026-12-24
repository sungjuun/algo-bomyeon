const N={
  minji:{x:60,y:360,label:'성준',k:'person'},
  web:{x:205,y:280,label:'가입 화면',k:'laptop'},
  ctl:{x:400,y:170,label:'Member\nController',sub:'형식 검사',k:'server',tone:'blue',icon:'api'},
  val:{x:595,y:60,label:'Bean Validation',sub:'@NotBlank · @Email',k:'server',tone:'orange',icon:'shield'},
  svc:{x:595,y:280,label:'MemberService',sub:'규칙 검사',k:'server',tone:'lav',icon:'server'},
  db:{x:790,y:170,label:'회원 DB',sub:'UNIQUE(email)',k:'db'}
};
const LINKS=[['minji','web'],['web','ctl'],['ctl','val'],['ctl','svc'],['svc','db']];
const S=[
 {note:['ctl','화면 검사는 우회 가능'],t:'화면에서 막았으니 괜찮다?',tag:'문제',cap:'우회',b:'가입 화면은 이메일 형식과 나이를 검사해요. 그런데 누구나 개발자 도구나 <code>curl</code>로 <b>화면을 거치지 않고</b> 서버에 바로 요청할 수 있어요.<pre>curl -X POST /members \\\n  -d \'{"email":"abc","age":-5}\'</pre>',i:'화면 검사는 <b>사용자 편의</b>를 위한 것이고, 서버 검사는 <b>안전</b>을 위한 거예요. 서버는 들어오는 모든 값을 의심해야 해요.',show:['minji','web','ctl'],
  flow:[['web','ctl','bad','email=abc, age=-5']],c:['화면만','통과 ?!','–','없음'],w:1},
 {note:['ctl','입구 · 규칙 · 최후 방어'],t:'어디서 무엇을 검사할까',tag:'계층',cap:'세 겹',b:'<pre>입구    형식: 빈 값, 이메일 모양, 길이\n서비스  규칙: 이미 가입한 이메일인가\nDB      최후: NOT NULL, UNIQUE, FK</pre>',i:'형식 검사는 DB를 볼 필요 없이 값만 보고 끝나요. 그래서 가장 앞에서 빨리 걸러요. <b>규칙</b>은 데이터를 봐야 하니 서비스 몫이에요.',show:['minji','web','ctl','val','svc','db'],
  flow:[['ctl','val','q','형식'],['ctl','svc','q','규칙'],['svc','db','q','제약']],c:['세 겹','–','–','–']},
 {note:['val','DTO에 규칙을 적어요'],t:'DTO에 규칙을 적어요',tag:'Bean Validation',cap:'@Valid',b:'<pre>record SignupRequest(\n  @NotBlank @Email String email,\n  @Size(min = 8, max = 64) String password,\n  @Min(14) int age) {}\n\n@PostMapping("/members")\nMemberDto signup(\n  @Valid @RequestBody SignupRequest req)</pre>',i:'<code>@Valid</code>가 붙으면 Spring이 메서드를 부르기 <b>전에</b> 규칙을 검사해요. 하나라도 어기면 메서드 안으로 들어오지도 않아요.',show:['minji','web','ctl','val'],
  flow:[['web','ctl','q','가입 요청'],['ctl','val','q','@Valid 검사']],c:['Bean Validation','검사 중','–','–']},
 {note:['web','400 · 필드별 이유'],t:'틀리면 400과 이유를 돌려줘요',tag:'실패',cap:'400',b:'검사에 실패하면 <code>MethodArgumentNotValidException</code>이 나요. 에러 응답 레슨의 Advice에서 받아 <b>어느 칸이 왜</b> 틀렸는지 알려 줘요.<pre>400 Bad Request\n{ "code": "INVALID_INPUT",\n  "errors": [\n    {"field":"email","reason":"이메일 형식"},\n    {"field":"age","reason":"14 이상"} ] }</pre>',i:'필드별 이유가 있으면 앱이 해당 입력칸 아래에 바로 안내를 띄울 수 있어요.',show:['minji','web','ctl','val'],
  flow:[['web','ctl','q','email=abc'],['ctl','val','q','검사'],['val','ctl','bad','email · age 실패'],['ctl','web','bad','400 + 이유']],c:['Bean Validation','실패','400','형식 오류'],good:3},
 {note:['svc','이미 있는 이메일'],t:'데이터를 봐야 아는 규칙은 서비스에서',tag:'규칙',cap:'중복 검사',b:'형식은 맞지만 이미 가입한 이메일일 수 있어요. 이건 DB를 봐야 알 수 있어서 <b>서비스</b>에서 검사하고, 겹치면 <b>409 Conflict</b>로 알려요.<pre>if (repo.existsByEmail(req.email()))\n  throw new DuplicateEmailException();</pre>',i:'"쿠폰이 만료됐나", "재고가 남았나"도 모두 서비스 규칙이에요. 어노테이션에 억지로 넣지 말고 코드로 분명하게 적어요.',show:['minji','web','ctl','val','svc','db'],
  flow:[['ctl','val','ok','형식 통과'],['ctl','svc','q','가입'],['svc','db','q','있나?'],['db','svc','ok','있음'],['svc','ctl','bad','DuplicateEmail'],['ctl','web','bad','409']],c:['서비스 규칙','실패','409','중복 가입'],good:3},
 {note:['db','UNIQUE 위반 → 409'],t:'동시에 같은 이메일이 오면',tag:'최후 방어',cap:'DB 제약',b:'두 요청이 동시에 "없음"을 확인하고 둘 다 저장하려 하면 서비스 검사만으로는 못 막아요. 이때 <code>email</code>의 <b>UNIQUE 제약</b>이 두 번째 저장을 거부해요.',i:'<code>DataIntegrityViolationException</code>을 잡아서 409로 바꿔 주세요. 검사와 저장 사이 틈은 <b>DB 제약</b>만이 확실히 막아요(3단계 동시성 섹션에서 자세히 다뤄요).',show:['minji','web','ctl','svc','db'],
  flow:[['ctl','svc','q','가입 A'],['ctl','svc','q','가입 B'],['svc','db','ok','A 저장'],['svc','db','bad','B 저장 → UNIQUE 위반'],['ctl','web','bad','409']],c:['DB 제약','B 실패','409','동시 중복'],good:3},
 {note:['ctl','가격·권한은 서버가 정함'],t:'믿으면 안 되는 값들',tag:'주의',cap:'신뢰 경계',b:'요청에 <code>price</code>, <code>role</code>, <code>userId</code>가 들어 있어도 그대로 믿으면 안 돼요. 가격은 <b>서버가 DB에서 다시 계산</b>하고, 사용자 ID는 <b>로그인 정보</b>에서 꺼내요. 개수 상한도 필요해요.<pre>@Max(100) int size   // 페이지 크기\n@Size(max = 2000) String content</pre>',i:'DTO에 받을 필드만 두면 <code>role=ADMIN</code> 같은 값이 몰래 섞여 들어와도 무시돼요. 엔티티를 요청 본문으로 바로 받지 마세요.',show:['minji','web','ctl','svc','db'],
  flow:[['web','ctl','bad','price=1, size=1000000'],['ctl','svc','ok','서버가 다시 계산'],['svc','db','q','실제 가격']],c:['신뢰 경계','무시·제한','400','가격 조작'],good:3},
 {note:['ctl','형식 → 규칙 → 제약'],t:'정리',tag:'정리',cap:'정리',b:'<pre>화면       편의 (우회 가능)\n입구       @Valid 형식 → 400\n서비스     데이터 규칙 → 409 등\nDB         NOT NULL·UNIQUE·FK 최후 방어\n원칙       받을 필드만, 상한을 두고, 서버가 계산</pre>',i:'검사는 <b>빨리, 가까이서</b> 실패하게 하고, 실패 이유는 <b>구체적으로</b> 알려 주세요. 사용자도 개발자도 덜 헤매요.',show:['minji','web','ctl','val','svc','db'],
  flow:[['ctl','val','q','형식'],['ctl','svc','q','규칙'],['svc','db','ok','제약']],c:['세 겹','필요한 것만','400 · 409','우회·조작·중복'],good:0}
];
const LEARN=[['서버 검사가 필요한 이유',0],['검사 계층 나누기',1],['Bean Validation과 @Valid',2],['400과 필드별 이유',3],['서비스 규칙과 409',4],['DB 제약이 최후 방어인 이유',5],['믿으면 안 되는 값',6]];
