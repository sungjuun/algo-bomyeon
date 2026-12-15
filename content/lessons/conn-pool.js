const N={
  users:{x:95,y:290,label:'동시 요청',k:'crowd'},
  web:{x:230,y:250,label:'브라우저',k:'laptop'},
  app:{x:320,y:250,label:'API 서버',sub:'요청 스레드 200개',k:'server'},
  pool:{x:520,y:120,label:'커넥션 풀',sub:'HikariCP · 10개',k:'store',tone:'lav',icon:'queue'},
  db:{x:600,y:350,label:'MySQL',sub:'최대 연결 151',k:'db'}
};
const LINKS=[['users','app'],['app','pool'],['pool','db']];
const S=[
 {t:'DB 연결은 비싸요',tag:'배경',cap:'연결 비용',b:'DB와 연결 하나를 새로 맺으려면 TCP 연결, 인증, 세션 설정을 거쳐야 해서 수십 ms가 걸려요. 요청마다 연결을 새로 맺고 끊으면 쿼리 자체보다 연결 비용이 더 커져요.',i:'자주 쓰는 비싼 자원은 미리 만들어 두고 돌려 쓰는 게 기본이에요.',show:['users','app','db'],flow:[['users','app','q','요청'],['app','db','q','연결 맺기…'],['db','app','bad','30ms 뒤 준비']],c:['–','–','30ms+','매번 연결']},
 {note:["pool","active 1 · idle 9"],t:'커넥션 풀: 미리 만들어 두고 빌려 쓰기',tag:'원리',cap:'풀',b:'서버가 시작할 때 연결 10개를 미리 만들어 풀에 넣어 둬요. 요청은 풀에서 연결을 <b>빌려</b> 쿼리를 하고, 끝나면 <b>반납</b>해요. Spring Boot의 기본 풀은 HikariCP예요.',i:'연결을 "만드는" 비용이 사라지고 "빌리는" 비용만 남아요.',show:['users','app','pool','db'],flow:[['app','pool','ok','대여'],['pool','db','q','쿼리'],['db','pool','ok','결과'],['pool','app','ok','반납']],c:['1/10','0','5ms','여유'],good:3},
 {note:["pool","active 10 · pending 190"],t:'요청이 몰리면 줄을 서요',tag:'문제',cap:'대기',b:'동시에 200개 요청이 와도 연결은 10개뿐이에요. 10개가 모두 쓰이는 동안 나머지 190개는 풀 앞에서 기다려요.',i:'서버 스레드가 아무리 많아도 DB 작업은 커넥션 수만큼만 동시에 진행돼요.',show:['users','app','pool','db'],flow:[['users','app','q','200건'],['app','pool','wait','10개 사용 중'],['app','pool','bad','190건 대기']],c:['10/10','190','늘어남','대기'],w:1},
 {note:["app","connection timeout"],t:'기다리다 지치면 오류',tag:'문제',cap:'타임아웃',b:'HikariCP는 연결을 기다리는 시간이 <code>connectionTimeout</code>(기본 30초)을 넘으면 <code>Connection is not available</code> 예외를 던져요. 사용자에겐 500 오류로 보여요.',i:'"DB는 멀쩡한데 API가 다 죽었다"면 커넥션 풀 고갈을 먼저 의심해 보세요.',show:['users','app','pool','db'],flow:[['app','pool','wait','30초 대기'],['pool','app','bad','Connection is not available'],['app','users','bad','500']],c:['10/10','190','30s','타임아웃'],w:3},
 {note:["db","느린 쿼리 3s"],t:'느린 쿼리 하나가 풀을 잡아먹어요',tag:'원인',cap:'느린 쿼리',b:'3초 걸리는 쿼리가 동시에 10번 실행되면 3초 동안 풀의 연결이 전부 묶여요. 그 사이 1ms짜리 간단한 조회도 연결을 못 얻어 기다려요.',i:'풀 고갈의 원인은 대개 "연결을 오래 쥐고 있는 무언가"예요. 인덱스 레슨이 여기서도 이어져요.',show:['users','app','pool','db'],flow:[['pool','db','bad','3초 쿼리 ×10'],['app','pool','wait','간단한 조회도 대기']],c:['10/10','늘어남','3s+','묶임'],w:0},
 {t:'트랜잭션 안의 외부 호출',tag:'원인',cap:'외부 호출',b:'<code>@Transactional</code> 메서드 안에서 결제 API를 호출하면, 응답을 기다리는 2초 동안 DB 연결을 쥐고 있어요. DB는 아무 일도 안 하는데 연결만 잡혀 있는 거예요.',i:'외부 호출은 트랜잭션 밖으로 빼세요. 연결은 짧게 빌리고 빨리 돌려줘야 해요.',show:['users','app','pool','db'],flow:[['app','pool','ok','연결 대여'],['app','app','bad','결제 API 2초…'],['pool','app','wait','반납 지연']],c:['10/10','늘어남','2s+','묶임'],w:0},
 {note:["db","max_connections 초과"],t:'풀을 크게 하면 될까?',tag:'함정',cap:'풀 크기',b:'연결을 늘리면 DB가 동시에 처리할 일이 늘어나 오히려 느려질 수 있어요. 또 <b>서버 대수 × 풀 크기</b>가 DB의 최대 연결 수를 넘으면 연결 자체가 거부돼요. 예: 서버 4대 × 50 = 200 > 151.',i:'풀 크기는 "많을수록 좋다"가 아니라 DB가 감당할 수 있는 만큼이에요. 측정하며 조정해요.',show:['users','app','pool','db'],flow:[['pool','db','bad','200 연결 요청'],['db','pool','bad','Too many connections']],c:['50 × 4대','–','오히려 느림','DB 한도 초과'],w:3},
 {t:'풀을 지켜보는 습관',tag:'정리',cap:'모니터링',b:'HikariCP는 <b>active</b>(사용 중), <b>idle</b>(대기 중), <b>pending</b>(연결을 기다리는 요청) 지표를 제공해요. pending이 0보다 커지기 시작하면 경고 신호예요.',i:'짧게 빌리고 빨리 반납하기, 그리고 pending 지켜보기. 이 두 가지면 대부분의 풀 문제를 막을 수 있어요.',show:['users','app','pool','db'],flow:[['app','pool','ok','대여'],['pool','app','ok','빠른 반납'],['pool','pool','q','active · idle · pending']],c:['4/10','0','5ms','건강'],good:3,note:['pool','pending = 0 유지']}
];
const LEARN=[['연결을 맺는 비용',0],['커넥션 풀의 동작',1],['풀 고갈과 타임아웃',3],['연결을 오래 쥐는 원인',5],['풀 크기와 DB 최대 연결',6],['active·idle·pending 지표',7]];
