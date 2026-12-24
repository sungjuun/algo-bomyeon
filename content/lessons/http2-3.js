const N={
  web:{x:70,y:250,label:'브라우저',sub:'요청 80개',k:'laptop'},
  h1:{x:265,y:140,label:'HTTP/1.1',sub:'한 연결에 한 번에 하나',k:'server',tone:'amber',icon:'api'},
  h2:{x:265,y:360,label:'HTTP/2',sub:'한 연결에 여러 스트림',k:'server',tone:'blue',icon:'split'},
  tcp:{x:460,y:250,label:'TCP',sub:'순서대로 전달',k:'store',tone:'cream',icon:'queue'},
  srv:{x:640,y:140,label:'shop.example',sub:'웹 서버 · Nginx',k:'server',tone:'green',icon:'server'},
  quic:{x:640,y:360,label:'QUIC',sub:'UDP 위 · HTTP/3',k:'server',tone:'lav',icon:'bolt'}
};
const LINKS=[['web','h1'],['web','h2'],['h1','tcp'],['h2','tcp'],['tcp','srv'],['web','quic'],['quic','srv']];
const S=[
 {note:['web','HTML 1 + 파일 79개'],t:'페이지 하나에 요청이 수십 개',tag:'문제',cap:'요청 수십 개',b:'상품 목록 페이지를 열면 HTML 하나로 끝나지 않아요. CSS, JS, 폰트, 상품 이미지까지 <b>요청이 80개</b> 가까이 나가요. 이 요청들을 얼마나 빨리 주고받느냐가 체감 속도를 좌우해요.',i:'브라우저 개발자 도구의 네트워크 탭에서 "Protocol" 열을 켜면 각 요청이 h1(HTTP/1.1), h2, h3 중 무엇으로 갔는지 볼 수 있어요.',show:['web','srv'],
  flow:[['web','srv','q','GET /products'],['srv','web','ok','HTML'],['web','srv','q','CSS · JS · 이미지 79개']],c:['요청 80개','–','–','–']},
 {note:['h1','앞 응답이 느리면 뒤도 대기'],t:'HTTP/1.1: 한 연결에서 하나씩 차례로',tag:'HTTP/1.1',cap:'HTTP/1.1',b:'HTTP/1.1은 연결 하나에서 요청을 보내고 <b>응답이 다 올 때까지</b> 다음 응답을 받을 수 없어요. 앞의 큰 이미지가 느리면 뒤의 작은 CSS도 기다려요(<b>Head-of-Line 블로킹</b>). 그래서 브라우저는 도메인마다 연결을 <b>6개쯤</b> 열어 나눠 받아요.<pre>연결 1: [이미지 2MB.........][css]\n연결 2: [js][이미지][이미지]\n…\n연결 6: [폰트][이미지]</pre>',i:'keep-alive로 연결을 다시 쓰긴 하지만, 연결마다 TCP·TLS 준비 비용이 들어요. 예전에 이미지를 한 장으로 합치거나(스프라이트) 도메인을 여러 개로 나누던 꼼수가 다 이 제약 때문이었어요.',show:['web','h1','tcp','srv'],
  flow:[['web','h1','q','요청 1'],['h1','tcp','q',''],['tcp','srv','q',''],['srv','tcp','wait','큰 이미지…'],['tcp','h1','ok','응답 1'],['web','h1','q','요청 2']],c:['HTTP/1.1','연결당 하나씩','HOL 블로킹','연결 6개로 우회'],w:2},
 {note:['h2','스트림 1·3·5 섞어서'],t:'HTTP/2: 한 연결에 여러 요청을 섞어 보내기',tag:'HTTP/2',cap:'멀티플렉싱',b:'HTTP/2는 메시지를 작은 <b>프레임</b>으로 쪼개고 번호(스트림 ID)를 붙여요. 그래서 <b>연결 하나</b>에 여러 요청과 응답을 섞어 보내고, 받는 쪽이 번호대로 다시 조립해요(<b>멀티플렉싱</b>).<pre>연결 1: [img#1][css#3][js#5][img#1]\n        [css#3 끝][img#1]…</pre>',i:'느린 응답 하나가 다른 응답을 막지 않아요(HTTP 수준에서). 연결도 하나면 되니 TCP·TLS 준비가 한 번이고, 스프라이트 같은 꼼수가 덜 필요해요.',show:['web','h2','tcp','srv'],
  flow:[['web','h2','q','요청 1·3·5 동시에'],['h2','tcp','q','프레임'],['tcp','srv','q',''],['srv','tcp','ok','응답 섞어서'],['tcp','h2','ok',''],['h2','web','ok','조립']],c:['HTTP/2','바이너리 프레임','연결 하나에 여러 스트림','멀티플렉싱'],good:3},
 {note:['h2','같은 헤더는 번호로'],t:'헤더 압축과 우선순위',tag:'HTTP/2',cap:'헤더 압축',b:'요청 80개는 대부분 같은 헤더(쿠키, User-Agent, Accept)를 반복해요. HTTP/2는 <b>HPACK</b>으로 한 번 보낸 헤더를 표에 기억해 두고 다음부터는 짧은 번호로 보내요.<pre>1번째 요청  cookie: sid=7f3a… (전부)\n2번째 요청  [62]   ← 표의 62번과 같음</pre>',i:'서버가 요청 전에 미리 파일을 보내는 "서버 푸시"도 있었지만, 실제 효과가 작아 주요 브라우저가 지원을 끊었어요. 지금은 <code>103 Early Hints</code>나 <code>&lt;link rel="preload"&gt;</code>를 써요.',show:['web','h2'],
  flow:[['web','h2','q','헤더 전체'],['web','h2','q','[62]'],['web','h2','q','[62]']],c:['HPACK','반복 헤더 압축','요청이 작아짐','서버 푸시는 퇴장'],good:2},
 {note:['tcp','패킷 하나 유실 → 모두 대기'],t:'그래도 남는 문제: TCP가 순서를 지켜요',tag:'한계',cap:'TCP HOL',b:'HTTP/2는 스트림을 나눴지만 그 아래 <b>TCP는 모든 바이트를 순서대로</b> 넘겨줘야 해요. 패킷 하나가 사라지면 다시 올 때까지 <b>다른 스트림의 데이터도</b> 앱으로 올라가지 못해요. 손실이 잦은 모바일 망에서 특히 티가 나요.<pre>스트림 1: ■ ■ ✗ ■   ← 하나 유실\n스트림 3: ■ ■ ■ ■   ← 다 왔는데도 대기\n스트림 5: ■ ■ ■     ← 대기</pre>',i:'HTTP 수준의 막힘은 풀었지만 <b>전송 계층의 막힘</b>은 남은 거예요. TCP는 운영체제 안에 있어 쉽게 바꿀 수도 없어요.',show:['h2','tcp','srv'],
  flow:[['srv','tcp','ok','#1 #3 #5'],['tcp','tcp','bad','패킷 유실'],['tcp','h2','wait','모두 대기']],c:['HTTP/2','TCP 위','패킷 하나 유실','전체 스트림 대기'],w:3},
 {note:['quic','스트림별로 재전송'],t:'HTTP/3: TCP 대신 UDP 위의 QUIC',tag:'HTTP/3',cap:'QUIC',b:'HTTP/3는 TCP를 버리고 UDP 위에 만든 <b>QUIC</b>을 써요. QUIC이 순서 보장과 재전송을 <b>스트림마다 따로</b> 해서, 한 스트림의 유실이 다른 스트림을 막지 않아요.<pre>              TCP+TLS1.3   QUIC\n연결 준비     2 RTT        1 RTT\n다시 접속     1 RTT        0 RTT 가능\n유실의 영향   전체 대기    그 스트림만\n망이 바뀌면   다시 연결    연결 ID로 유지</pre>',i:'TLS 1.3이 QUIC 안에 들어 있어 암호화가 기본이에요. 와이파이에서 LTE로 바뀌어 IP가 달라져도 연결 ID로 이어 가요. TCP·UDP 레슨의 마지막 단계와 이어져요.',show:['web','quic','srv'],
  flow:[['web','quic','q','스트림 1·3·5'],['quic','srv','q','UDP'],['srv','quic','ok','#3 #5 먼저'],['quic','web','ok','#1만 재전송']],c:['HTTP/3','UDP + QUIC','스트림별 재전송','빠른 연결 · 이동성'],good:2},
 {note:['srv','LB까지 h2·h3, 뒤는 h1.1'],t:'실무: 확인하고 켜기',tag:'실무',cap:'설정',b:'대부분은 브라우저와 <b>앞단(CDN·로드 밸런서·Nginx)</b> 사이에서 HTTP/2·3을 쓰고, 그 뒤 애플리케이션 서버까지는 HTTP/1.1로 둬도 충분해요.<pre>$ curl -sI --http2 https://shop.example\nHTTP/2 200\n\n# Nginx 1.25+\nserver {\n  listen 443 ssl;\n  listen 443 quic reuseport;\n  http2 on;\n  add_header Alt-Svc \'h3=":443"; ma=86400\';\n}</pre>',i:'HTTP/2는 사실상 HTTPS에서만 써요. HTTP/3는 서버가 <code>Alt-Svc</code> 헤더로 "h3도 돼요"라고 알려 주면 브라우저가 다음 연결부터 시도해요. 방화벽이 UDP 443을 막으면 자동으로 HTTP/2로 돌아가요.',show:['web','h2','quic','srv'],
  flow:[['web','h2','q','h2'],['srv','web','ok','Alt-Svc: h3'],['web','quic','q','h3 시도']],c:['curl --http2','Nginx http2 on','Alt-Svc로 h3 안내','뒤는 HTTP/1.1'],good:3},
 {note:['web','같은 HTTP, 다른 전송'],t:'정리',tag:'정리',cap:'정리',b:'<pre>HTTP/1.1  텍스트, 연결당 하나씩\n          → HOL 블로킹, 연결 여러 개\nHTTP/2    바이너리 프레임, 멀티플렉싱\n          헤더 압축, 연결 하나\n          → TCP 유실 시 전체 대기\nHTTP/3    QUIC(UDP), 스트림별 재전송\n          TLS 1.3 내장, 0-RTT, 이동성</pre>',i:'메서드, 상태 코드, 헤더 같은 <b>HTTP의 의미는 버전이 바뀌어도 같아요</b>. 바뀐 건 그것을 실어 나르는 방식이에요. 그래서 애플리케이션 코드는 거의 그대로 둬요.',show:['web','h1','h2','tcp','srv','quic'],
  flow:[['web','h1','q',''],['web','h2','q',''],['h2','tcp','q',''],['web','quic','q',''],['quic','srv','ok','']],c:['HTTP/1.1','HTTP/2','HTTP/3','의미는 그대로'],good:2}
];
const LEARN=[['HTTP/1.1의 Head-of-Line 블로킹',1],['HTTP/2 멀티플렉싱',2],['HPACK 헤더 압축',3],['TCP 수준의 막힘',4],['HTTP/3와 QUIC',5],['Nginx에서 켜고 확인하기',6]];
const PKT={"hosts": {"pc": ["브라우저", "192.168.0.7"], "srv": ["shop.example", "203.0.113.10"]}, "rows": [
 {"t": 0, "a": "pc", "b": "srv", "p": "HTTP/1.1", "i": "GET /hero.jpg", "n": 420}, 
 {"t": 180, "a": "srv", "b": "pc", "p": "HTTP/1.1", "i": "200 OK hero.jpg (900 KB)", "n": 900000}, 
 {"t": 181, "a": "pc", "b": "srv", "p": "HTTP/1.1", "i": "GET /app.css (앞 응답이 끝난 뒤)", "n": 400}, 
 {"t": 196, "a": "srv", "b": "pc", "p": "HTTP/1.1", "i": "200 OK app.css (12 KB)", "n": 12000}, 
 {"t": 200, "a": "pc", "b": "srv", "p": "HTTP/2", "i": "HEADERS 스트림 1: GET /hero.jpg", "n": 160}, 
 {"t": 200, "a": "pc", "b": "srv", "p": "HTTP/2", "i": "HEADERS 스트림 3: GET /app.css", "n": 40}, 
 {"t": 214, "a": "srv", "b": "pc", "p": "HTTP/2", "i": "DATA 스트림 3: app.css 끝", "n": 12000}, 
 {"t": 215, "a": "srv", "b": "pc", "p": "HTTP/2", "i": "DATA 스트림 1: hero.jpg 조각", "n": 16384}, 
 {"t": 216, "a": "pc", "b": "srv", "p": "HTTP/2", "i": "HEADERS 스트림 5: GET /app.js (28 B)", "n": 28, "d": [["표 번호로 보낸 것", ":method GET, :scheme https, cookie, user-agent"], ["새로 보낸 것", ":path /app.js"], ["크기", "처음 요청 약 480 B → 28 B"]]}, 
 {"t": 230, "a": "srv", "b": "pc", "p": "TCP", "i": "스트림 1 조각을 실은 패킷", "n": 1400, "lost": true}, 
 {"t": 231, "a": "srv", "b": "pc", "p": "HTTP/2", "i": "DATA 스트림 5: app.js (TCP가 붙잡아 둠)", "n": 30000, "d": [["도착", "이미 노트북에 와 있어요"], ["못 쓰는 이유", "앞 순서의 TCP 조각이 빠져 앱으로 못 올라가요"], ["풀리는 때", "사라진 조각이 재전송되어 올 때"]]}, 
 {"t": 260, "a": "srv", "b": "pc", "p": "TCP", "i": "재전송 → 이제야 스트림 5도 전달", "n": 1400}, 
 {"t": 300, "a": "pc", "b": "srv", "p": "HTTP/3", "i": "QUIC 스트림 0: GET /hero.jpg", "n": 120}, 
 {"t": 300, "a": "pc", "b": "srv", "p": "HTTP/3", "i": "QUIC 스트림 4: GET /app.js", "n": 60}, 
 {"t": 330, "a": "srv", "b": "pc", "p": "HTTP/3", "i": "스트림 0 조각", "n": 1350, "lost": true}, 
 {"t": 331, "a": "srv", "b": "pc", "p": "HTTP/3", "i": "스트림 4: app.js 도착 → 바로 사용", "n": 30000, "d": [["QUIC", "스트림마다 순서를 따로 관리해요"], ["결과", "스트림 0이 기다리는 동안에도 app.js는 바로 실행"]]}], "at": [0, 4, 8, 9, 12, 16, 16, 16]};
