const N={
  web:{x:60,y:300,label:'사용자들',k:'laptop'},
  users:{x:60,y:300,label:'사용자들',sub:'평소 초당 50회',k:'crowd'},
  bot:{x:60,y:80,label:'로그인 봇',sub:'초당 500회 시도',k:'eve'},
  gw:{x:255,y:190,label:'API 게이트웨이',sub:'입구에서 세기',k:'server',tone:'orange',icon:'door'},
  app:{x:450,y:80,label:'API 서버',sub:'로그인 · 주문',k:'server',tone:'blue',icon:'server'},
  redis:{x:450,y:300,label:'Redis 카운터',sub:'키마다 숫자',k:'redis',tone:'coral',icon:'key'},
  gw2:{x:645,y:190,label:'게이트웨이 2',sub:'같은 한도를 공유',k:'server',tone:'orange',icon:'door'}
};
const LINKS=[['users','gw'],['bot','gw'],['gw','app'],['gw','redis'],['redis','gw2']];
const BASE=['users','bot','gw','app','redis'];
const S=[
 {note:['app','CPU 95% · 정상 로그인도 느림'],t:'봇 하나가 서버를 붙잡아요',tag:'문제',cap:'몰려오는 요청',b:'새벽에 로그인 API로 <b>초당 500번</b> 요청이 들어와요. 유출된 아이디·비밀번호 목록을 하나씩 넣어 보는 봇이에요. 비밀번호 해시는 일부러 느리게 계산하니 CPU가 금방 차고, 진짜 사용자의 로그인까지 느려져요.',i:'정상 사용자는 1분에 몇 번이면 충분한데 봇은 수천 번을 보내요. <b>한 사람이 정해진 시간에 보낼 수 있는 횟수</b>를 정해 두는 게 속도 제한(rate limiting)이에요.',show:['users','bot','gw','app'],
  flow:[['bot','gw','bad','POST /login ×500'],['users','gw','q','POST /login'],['gw','app','q','전부 통과'],['app','gw','bad','느림']],c:['없음','초당 550회','–','서버 과부하'],w:3},
 {note:['redis','login:1.2.3.4:12:03 = 101'],t:'가장 쉬운 방법: 1분 창마다 세기',tag:'고정 창',cap:'고정 창',b:'<b>고정 창</b>(fixed window)은 시간을 1분 단위로 자르고, 그 분 동안의 요청 수를 세요. Redis에 키를 만들고 INCR로 1씩 올린 뒤, 100을 넘으면 거절해요.<pre>key = "login:" + ip + ":" + 지금의 분\ncount = INCR key\nif count == 1: EXPIRE key 60\nif count &gt; 100: 429 Too Many Requests</pre>',i:'구현이 간단하고 메모리도 키 하나라 가벼워요. 다만 창의 <b>경계</b>에 약점이 있어요.',show:BASE,
  flow:[['bot','gw','bad','101번째'],['gw','redis','q','INCR'],['redis','gw','ok','101'],['gw','bot','bad','429'],['users','gw','q','로그인'],['gw','app','q','통과'],['app','gw','ok','']],c:['분당 100회','101회','–','429 거절'],good:3},
 {note:['gw','59초에 100 + 61초에 100'],t:'창 경계에 몰면 두 배가 들어와요',tag:'주의',cap:'경계 문제',b:'12:00:59에 100번, 12:01:01에 100번을 보내면 <b>2초 사이에 200번</b>이 통과해요. 각자 다른 창이라 둘 다 한도 안이거든요.<pre>슬라이딩 창 카운터: 지난 창을 비율만큼 섞기\n추정 = 이번 창 수\n     + 지난 창 수 × (지난 창이 겹친 비율)\n예) 12:01:15 → 이번 30 + 지난 100 × 0.75\n             = 105 → 거절</pre>',i:'요청 시각을 모두 기록해 지난 60초를 정확히 세는 <b>슬라이딩 로그</b>도 있어요(투 포인터 레슨의 창문과 같은 생각). 정확하지만 기록이 많아요. 위의 <b>슬라이딩 창 카운터</b>가 흔한 절충이에요.',show:BASE,
  flow:[['bot','gw','bad','12:00:59 ×100'],['bot','gw','bad','12:01:01 ×100'],['gw','redis','q','두 창 섞어 계산'],['redis','gw','ok','추정 100 넘음'],['gw','bot','bad','429']],c:['분당 100회','2초에 200회','–','경계 틈'],w:1},
 {note:['redis','남은 토큰 12 / 최대 20'],t:'토큰 버킷: 모아 둔 만큼은 한꺼번에',tag:'토큰 버킷',cap:'토큰 버킷',b:'<b>토큰 버킷</b>은 양동이에 토큰이 일정한 속도로 채워지고(초당 10개), 요청 하나가 토큰 하나를 써요. 양동이 크기(20개)만큼은 <b>몰아서 보내도</b> 통과해요. 비어 있으면 거절해요.<pre>-- Redis Lua: 채우고, 하나 빼기를 한 번에\ntokens = min(20, tokens + 경과초 × 10)\nif tokens &lt; 1 then return 0 end\ntokens = tokens - 1\nreturn 1</pre>',i:'평소 평균은 지키면서 앱을 처음 열 때처럼 <b>잠깐 몰리는 요청</b>은 받아 줘요. AWS API Gateway, 많은 결제·클라우드 API가 이 방식이에요. 일정한 속도로만 흘려보내는 <b>리키 버킷</b>도 있어요.',show:BASE,
  flow:[['users','gw','q','한꺼번에 8개'],['gw','redis','q','토큰 8개 꺼내기'],['redis','gw','ok','남은 12'],['gw','app','q','통과'],['app','gw','ok','']],c:['초당 10, 최대 20','8개 몰림','12','통과'],good:3},
 {note:['gw','Retry-After: 30'],t:'거절할 때는 언제 다시 오라고 알려 줘요',tag:'응답',cap:'429 응답',b:'한도를 넘으면 <b>429 Too Many Requests</b>를 돌려주고, 언제 다시 시도하면 되는지 헤더로 알려 줘요.<pre>HTTP/1.1 429 Too Many Requests\nRetry-After: 30\nRateLimit-Limit: 100\nRateLimit-Remaining: 0\nRateLimit-Reset: 30</pre>',i:'클라이언트는 바로 다시 보내지 말고 <b>Retry-After만큼, 또는 점점 길게(지수 백오프)</b> 기다려야 해요. 모두가 즉시 재시도하면 한도가 풀리는 순간 다시 몰려요.',show:BASE,
  flow:[['bot','gw','bad','또 요청'],['gw','bot','bad','429 · 30초 뒤'],['users','gw','q','정상 요청'],['gw','app','q','통과'],['app','gw','ok','']],c:['분당 100회','초과','0','429 + Retry-After'],good:3},
 {note:['redis','모든 게이트웨이가 같은 숫자'],t:'게이트웨이가 여러 대면 숫자를 함께 봐요',tag:'분산',cap:'여러 대',b:'게이트웨이가 두 대인데 각자 메모리에서 세면, 한도가 사실상 <b>두 배</b>가 돼요. 숫자는 <b>Redis 한 곳</b>에서 세고, "읽고 더하고 비교하기"는 Lua 스크립트로 <b>한 번에</b> 처리해야 사이에 다른 요청이 끼어들지 않아요.',i:'Redis가 죽으면 어떻게 할지도 정해 둬요. 로그인처럼 중요한 곳은 막고(fail closed), 일반 조회는 통과시키는(fail open) 식으로 나눠요.',show:['gw','gw2','redis'],
  flow:[['gw','redis','q','EVAL 토큰 꺼내기'],['redis','gw','ok','남은 3'],['gw2','redis','q','EVAL 토큰 꺼내기'],['redis','gw2','ok','남은 2']],c:['전체 한도','2대 합산','공유','원자적으로'],good:2},
 {note:['gw','로그인은 IP+아이디로 빡빡하게'],t:'무엇을 기준으로 셀까요',tag:'기준',cap:'세는 기준',b:'기준에 따라 막히는 사람이 달라요.<pre>IP 주소     로그인 전에도 가능\n            회사·학교는 한 IP를 여럿이 씀\n사용자 ID   로그인 후 API\nAPI 키      외부 개발자용 요금제별 한도\n엔드포인트  로그인·문자 발송은 더 낮게</pre>',i:'로그인은 "IP당 분당 20회"와 "아이디당 시간당 10회 실패"를 함께 걸면 좋아요. Nginx의 <code>limit_req</code>, 클라우드 WAF, Spring의 Bucket4j 같은 도구로 바로 쓸 수 있어요.',show:BASE,
  flow:[['bot','gw','bad','아이디 바꿔 가며'],['gw','redis','q','IP 기준'],['redis','gw','ok','초과'],['gw','bot','bad','429']],c:['IP + 아이디','로그인','–','기준 섞기'],good:0},
 {note:['gw','입구에서 거르기'],t:'정리',tag:'정리',cap:'정리',b:'<pre>고정 창        간단, 경계에서 두 배\n슬라이딩 창    경계 보정, 흔한 절충\n토큰 버킷      평균 + 순간 몰림 허용\n429            Retry-After로 언제 다시\n여러 대        Redis 한 곳 + Lua로 원자적\n기준           IP·사용자·API 키·경로</pre>',i:'속도 제한은 공격 방어만이 아니라 <b>비싼 일을 공정하게 나누는</b> 장치예요. 문자 발송, 외부 결제 호출처럼 돈이 드는 API에는 꼭 걸어요.',show:BASE,
  flow:[['bot','gw','bad','429'],['users','gw','q',''],['gw','app','q',''],['app','gw','ok','']],c:['알고리즘 고르기','기준 고르기','공유 카운터','공정하게'],good:3}
];
const LEARN=[['속도 제한이 필요한 이유',0],['고정 창',1],['경계 문제와 슬라이딩 창',2],['토큰 버킷',3],['429와 Retry-After',4],['여러 서버에서 함께 세기',5],['세는 기준',6]];
