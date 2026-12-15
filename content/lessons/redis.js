const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'브라우저',k:'laptop'},
  app:{x:420,y:250,label:'앱 서버',sub:'여러 대',k:'server'},
  redis:{x:620,y:105,label:'Redis',sub:'메모리 저장소',k:'redis'},
  db:{x:620,y:360,label:'MySQL',sub:'영구 저장',k:'db'}
};
const LINKS=[['minji','web'],['web','app'],['app','redis'],['app','db']];
const S=[
 {t:'Redis는 어떤 도구일까',tag:'개념',cap:'Redis',b:'Redis는 데이터를 <b>메모리</b>에 두는 키-값 저장소예요. 명령을 하나씩 차례로 처리해서 단순하고, 대부분의 명령이 1ms 안에 끝나요. 그래서 캐시, 세션, 카운터처럼 빠른 읽기·쓰기가 필요한 곳에 쓰여요.',i:'MySQL을 대신하는 게 아니라, 옆에서 빠른 일을 맡는 동료예요.',show:['minji','web','app','redis','db'],flow:[['app','redis','q','GET key'],['redis','app','ok','0.3ms']],c:['GET','–','String','0.3ms'],good:3},
 {t:'자료구조가 여러 개예요',tag:'개념',cap:'자료구조',b:'단순한 문자열(String)뿐 아니라 <b>Hash</b>(객체), <b>List</b>(순서), <b>Set</b>(중복 없는 모음), <b>Sorted Set</b>(점수로 정렬된 모음)을 써요. 쓰임새에 맞는 구조를 고르면 코드가 짧아져요.',i:'이후 단계에서 각 구조가 실제로 어디에 쓰이는지 볼게요.',show:['app','redis'],flow:[['app','redis','q','HSET · LPUSH · ZADD']],c:['–','–','5가지','–'],note:['redis','String · Hash · List · Set · ZSet']},
 {note:["redis","session:7f3a → 1001"],t:'세션 저장소',tag:'활용',cap:'세션',b:'서버가 여러 대여도 로그인 세션을 Redis 한 곳에 두면 어느 서버든 같은 세션을 볼 수 있어요. <code>SET session:7f3a … EX 1800</code>처럼 만료 시간을 함께 줘서 오래된 세션은 자동으로 사라지게 해요.',i:'"세션과 쿠키" 레슨의 세션 저장소가 바로 이거예요.',show:['minji','web','app','redis','db'],flow:[['web','app','cookie','sid=7f3a'],['app','redis','q','GET session:7f3a'],['redis','app','ok','성준']],c:['GET','session:7f3a','String','0.4ms'],good:3},
 {note:["redis","ZINCRBY ranking 10 sj"],t:'실시간 랭킹',tag:'활용',cap:'랭킹',b:'인기 상품 순위는 <b>Sorted Set</b>이 딱이에요. 판매될 때마다 <code>ZINCRBY ranking 1 product:42</code>, 상위 10개는 <code>ZREVRANGE ranking 0 9</code> 한 번이면 끝. DB에서 매번 집계할 필요가 없어요.',i:'점수로 항상 정렬된 상태를 유지해 주는 게 Sorted Set의 힘이에요.',show:['minji','web','app','redis','db'],flow:[['app','redis','q','ZINCRBY ranking'],['app','redis','q','ZREVRANGE 0 9'],['redis','app','ok','TOP 10']],c:['ZREVRANGE','ranking','Sorted Set','0.5ms'],good:3},
 {note:["redis","rate:1001 = 101"],t:'요청 수 제한',tag:'활용',cap:'요청 제한',b:'같은 사용자가 1분에 100번 넘게 요청하면 막고 싶어요. <code>INCR rate:1001:12시05분</code>으로 세고, 처음 만들 때 <code>EXPIRE 60</code>을 걸어요. 100을 넘으면 <code>429 Too Many Requests</code>.',i:'카운터는 Redis가 가장 잘하는 일 중 하나예요.',show:['minji','web','app','redis','db'],flow:[['web','app','q','요청 #101'],['app','redis','q','INCR rate:1001'],['redis','app','bad','101'],['app','web','bad','429']],c:['INCR','rate:1001','String','101 → 차단'],w:3},
 {note:["redis","SET lock NX EX 30"],t:'분산 락',tag:'활용',cap:'분산 락',b:'서버 여러 대 중 하나만 정산 작업을 돌려야 할 때, <code>SET lock:settle 서버A NX PX 30000</code>으로 "없을 때만 30초짜리 열쇠를 만든다". 성공한 서버만 작업하고, 끝나면 자기 열쇠일 때만 지워요.',i:'만료 시간(PX)을 꼭 줘야 해요. 열쇠를 쥔 서버가 죽어도 영원히 잠기지 않게요.',show:['minji','web','app','redis','db'],flow:[['app','redis','q','SET NX PX 30000'],['redis','app','ok','OK (획득)'],['app','db','ok','정산 실행']],c:['SET NX','lock:settle','String','획득'],good:3},
 {note:["redis","KEYS * → 전체 멈춤"],t:'메모리라서 조심할 것',tag:'주의',cap:'주의',b:'① 메모리는 한정돼 있어서 꽉 차면 설정에 따라 키를 지우거나 쓰기를 거부해요. ② 재시작에 대비해 RDB(스냅샷)나 AOF(명령 기록)로 디스크에 남길 수 있지만, 기본적으로 "잃어도 복구 가능한" 데이터에 써요. ③ 아주 큰 키 하나가 전체를 느리게 해요.',i:'명령을 하나씩 처리하기 때문에 오래 걸리는 명령 하나(<code>KEYS *</code>)가 모두를 멈추게 해요.',show:['minji','web','app','redis','db'],flow:[['app','redis','bad','KEYS * (전체 탐색)'],['redis','app','bad','모두 대기']],c:['KEYS *','전체','–','멈춤'],w:3},
 {t:'정리: Redis에 맡길 일',tag:'정리',cap:'정리',b:'<b>맡기기 좋은 일</b>: 캐시, 세션, 랭킹, 카운터, 요청 제한, 짧은 락. <b>원본은 DB에</b>: 주문·결제처럼 잃으면 안 되는 데이터. 둘을 함께 쓰는 게 일반적인 구성이에요.',i:'"빠르고 잃어도 되는 것은 Redis, 느려도 잃으면 안 되는 것은 DB".',show:['minji','web','app','redis','db'],flow:[['app','redis','ok','빠른 일'],['app','db','ok','영구 기록']],c:['–','–','상황별','–'],good:3}
];
const LEARN=[['메모리 키-값 저장소',0],['다섯 가지 자료구조',1],['세션과 랭킹',3],['요청 수 제한',4],['분산 락',5],['메모리 저장소의 주의점',6]];
