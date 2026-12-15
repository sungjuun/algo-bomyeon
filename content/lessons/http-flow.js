const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'브라우저',k:'laptop'},
  dns:{x:400,y:110,label:'DNS',sub:'이름 → 주소',k:'server',tone:'green',icon:'globe'},
  srv:{x:520,y:310,label:'쇼핑몰 서버',sub:'shop.example',k:'server'},
  db:{x:650,y:150,label:'상품 DB',sub:'products',k:'db'}
};
const LINKS=[['minji','web'],['web','dns'],['web','srv'],['srv','db']];
const S=[
 {t:'주소를 입력하고 Enter',tag:'시작',cap:'입력',b:'성준이 주소창에 <code>shop.example/product/42</code>를 입력하고 Enter를 눌러요. 1초도 안 돼 상품 페이지가 뜨지만, 그 사이 여러 단계가 차례로 일어나요.',i:'각 단계를 알면 "어디서 느린지", "어디서 실패했는지"를 찾을 수 있어요.',show:['minji','web'],flow:[['minji','web','q','shop.example/product/42']],c:['입력','없음','0ms','–']},
 {t:'이름을 주소로: DNS',tag:'1단계',cap:'DNS',b:'컴퓨터는 이름이 아니라 IP 주소로 통신해요. 브라우저는 먼저 자기 캐시, 운영체제 캐시를 보고, 없으면 DNS 리졸버에게 <code>shop.example</code>의 주소를 물어요. 답은 <code>203.0.113.10</code>.',i:'DNS 답은 TTL 동안 캐시돼요. 두 번째 방문부터는 이 단계가 거의 사라져요.',show:['minji','web','dns'],flow:[['web','web','q','캐시 확인 (없음)'],['web','dns','q','shop.example?'],['dns','web','ok','203.0.113.10']],c:['DNS','없음','20ms','TTL 300초'],note:['dns','A 레코드 · TTL 300']},
 {note:["srv","SYN → SYN-ACK → ACK"],t:'연결 열기: TCP',tag:'2단계',cap:'TCP',b:'주소를 알았으니 서버와 연결을 열어요. <code>SYN → SYN-ACK → ACK</code> 세 번 주고받는 3-way handshake로 "서로 보낼 준비가 됐다"를 확인해요.',i:'왕복 한 번이 드는 단계라서, 서버가 멀리 있을수록 오래 걸려요.',show:['minji','web','dns','srv'],flow:[['web','srv','q','SYN'],['srv','web','q','SYN-ACK'],['web','srv','q','ACK']],c:['TCP','연결됨','50ms','–']},
 {note:["srv","인증서: shop.example ✓"],t:'암호화 준비: TLS',tag:'3단계',cap:'TLS',b:'<code>https</code>라서 TLS 핸드셰이크가 이어져요. 서버는 인증서를 보내 "내가 진짜 shop.example"임을 증명하고, 둘은 이번 연결에서 쓸 암호화 키를 정해요. TLS 1.3은 왕복 한 번이면 끝나요.',i:'인증서가 만료됐거나 이름이 다르면 브라우저가 경고 화면을 띄우는 단계가 여기예요.',show:['minji','web','dns','srv'],flow:[['web','srv','q','ClientHello'],['srv','web','ok','인증서 + 키 정보'],['web','web','ok','인증서 확인 ✓']],c:['TLS','암호화됨','80ms','–']},
 {note:["web","GET /product/42"],t:'요청 보내기: HTTP',tag:'4단계',cap:'요청',b:'드디어 HTTP 요청이에요.<pre><code>GET /product/42 HTTP/1.1\nHost: shop.example\nCookie: sid=7f3a…\nAccept: text/html</code></pre>요청 줄, 헤더, (필요하면) 본문으로 이뤄진 텍스트 메시지예요.',i:'Host 헤더 덕분에 서버 하나가 여러 도메인을 함께 서비스할 수 있어요.',show:['minji','web','dns','srv'],flow:[['web','srv','q','GET /product/42']],c:['HTTP 요청','암호화됨','85ms','–']},
 {note:["db","SELECT … WHERE id=42"],t:'서버 안에서 일어나는 일',tag:'5단계',cap:'처리',b:'서버는 경로 <code>/product/42</code>를 보고 담당 코드를 찾아 실행해요. 쿠키로 로그인 상태를 확인하고, DB에서 42번 상품을 조회한 뒤 HTML을 만들어요.',i:'느린 페이지의 원인은 대부분 이 단계, 특히 DB 조회에 있어요.',show:['minji','web','dns','srv','db'],flow:[['srv','srv','q','라우팅 · 세션 확인'],['srv','db','q','SELECT … id = 42'],['db','srv','ok','상품 정보']],c:['서버 처리','암호화됨','140ms','–']},
 {note:["web","200 OK · max-age=60"],t:'응답 받기',tag:'6단계',cap:'응답',b:'서버가 <code>200 OK</code>와 함께 헤더(<code>Content-Type: text/html</code>, <code>Cache-Control</code>)와 HTML 본문을 보내요. 브라우저는 HTML을 읽으며 필요한 CSS, JS, 이미지를 추가로 요청하고 화면을 그려요.',i:'상태 코드는 결과 요약, 헤더는 설명서, 본문은 내용물이에요.',show:['minji','web','dns','srv','db'],flow:[['srv','web','ok','200 OK + HTML'],['web','minji','ok','상품 페이지']],c:['HTTP 응답','암호화됨','160ms','Cache-Control']},
 {note:["web","keep-alive · 캐시 사용"],t:'두 번째 요청은 더 빨라요',tag:'정리',cap:'재사용',b:'성준이 다른 상품을 누르면 DNS는 캐시에서 바로, TCP·TLS 연결은 열어 둔 걸 그대로 다시 써요(keep-alive). 남은 건 HTTP 요청과 서버 처리뿐이에요.',i:'처음 한 번의 준비 비용을 아끼는 게 웹 성능의 큰 부분이에요.',show:['minji','web','dns','srv','db'],flow:[['web','web','ok','DNS 캐시 · 연결 재사용'],['web','srv','q','GET /product/77'],['srv','web','ok','200 OK']],c:['재사용','연결 유지','60ms','캐시 적중'],good:2}
];
const LEARN=[['DNS가 하는 일',1],['TCP 3-way handshake',2],['TLS와 인증서',3],['HTTP 요청 메시지',4],['서버 처리와 응답',6],['연결 재사용과 캐시',7]];
