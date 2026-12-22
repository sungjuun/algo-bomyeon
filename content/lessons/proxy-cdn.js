const N={
  web:{x:60,y:300,label:'성준',sub:'브라우저',k:'laptop'},
  solo:{x:450,y:300,label:'앱 서버',sub:'TLS · 이미지 · API 전부',k:'server',tone:'blue',icon:'server'},
  cdn:{x:255,y:410,label:'CDN 엣지',sub:'가까운 도시의 캐시',k:'server',tone:'green',icon:'globe'},
  img:{x:450,y:520,label:'이미지 원본',sub:'오브젝트 저장소',k:'server',tone:'cream',icon:'image'},
  nginx:{x:450,y:300,label:'리버스 프록시',sub:'Nginx',k:'server',tone:'orange',icon:'door'},
  app1:{x:645,y:190,label:'앱 서버 1',sub:'내부망 10.0.1.11',k:'server',tone:'blue',icon:'server'},
  app2:{x:645,y:410,label:'앱 서버 2',sub:'내부망 10.0.1.12',k:'server',tone:'blue',icon:'server'}
};
const LINKS=[['web','solo'],['web','nginx'],['web','cdn'],['cdn','img'],['cdn','nginx'],['nginx','app1'],['nginx','app2']];
const BACK=['web','nginx','app1','app2'];
const S=[
 {note:['solo','CPU 절반이 TLS·파일 전송'],t:'앱 서버 한 대가 모든 일을 해요',tag:'문제',cap:'혼자 다 함',b:'쇼핑몰 앱 서버가 인터넷에 그대로 열려 있어요. HTTPS 암호 풀기, 상품 이미지 보내기, 주문 API까지 <b>모두 한 프로세스</b>가 해요. 서버를 한 대 더 늘리려니 주소가 둘이 되고, 인증서도 두 곳에 깔아야 해요.',i:'앱 서버는 <b>업무 로직</b>에 집중하게 하고, 입구에서 할 수 있는 일은 앞에 선 다른 서버에게 넘기는 게 흔한 구성이에요.',show:['web','solo'],
  flow:[['web','solo','q','https://shop/'],['web','solo','q','logo.png 2MB'],['solo','web','ok','느림']],c:['앱 서버','전부 직접','420ms','부담 큼'],w:3},
 {note:['nginx','여기서만 인증서'],t:'앞에 문지기를 세워요: 리버스 프록시',tag:'프록시',cap:'리버스 프록시',b:'<b>리버스 프록시</b>는 서버들 앞에 서서 요청을 대신 받아 안쪽 서버에 넘겨 주는 서버예요. 브라우저는 프록시만 알고, 앱 서버는 <b>내부망</b>에 숨어요.<pre>server {\n  listen 443 ssl;\n  server_name shop.example.com;\n  ssl_certificate     /etc/ssl/shop.crt;\n  location / {\n    proxy_pass http://app;\n    proxy_set_header X-Forwarded-For\n        $proxy_add_x_forwarded_for;\n  }\n}</pre>',i:'포워드 프록시는 <b>사용자 쪽</b>을 대신하고(회사 프록시), 리버스 프록시는 <b>서버 쪽</b>을 대신해요. 방향이 반대예요.',show:BACK,
  flow:[['web','nginx','q','https://shop/'],['nginx','app1','q','http (내부)'],['app1','nginx','ok','200'],['nginx','web','ok','200']],c:['프록시','전달','380ms','앱 서버 숨김'],good:3},
 {note:['app1','진짜 IP는 X-Forwarded-For'],t:'하는 일 1: 암호 풀기와 원래 주소 전달',tag:'TLS',cap:'TLS 종료',b:'HTTPS 암호는 프록시에서 풀고(<b>TLS 종료</b>), 안쪽은 평문 HTTP로 보내요. 인증서 갱신도 한 곳에서만 하면 돼요. 대신 앱 서버가 보는 접속 주소는 프록시 주소라서, 원래 사용자 IP는 <code>X-Forwarded-For</code> 헤더로 넘겨요.<pre>// Spring Boot: 프록시 헤더 믿기\nserver.forward-headers-strategy=native\nrequest.getRemoteAddr() → 121.160.4.7</pre>',i:'로그·속도 제한·감사 기록이 전부 프록시 IP로 찍히는 실수가 흔해요. 헤더는 <b>믿을 수 있는 프록시가 넣은 것</b>만 받아야 해요(아무나 헤더를 꾸며 보낼 수 있어요).',show:BACK,
  flow:[['web','nginx','cred','TLS 암호문'],['nginx','app1','q','평문 + X-Forwarded-For']],c:['프록시','TLS 종료','–','IP 전달'],good:1},
 {note:['nginx','라운드 로빈 · gzip'],t:'하는 일 2: 나눠 주기, 압축, 막기',tag:'분산',cap:'나눠 주기',b:'프록시는 요청을 여러 앱 서버에 <b>나눠 주고</b>(로드 밸런싱), 죽은 서버는 빼요. 응답을 gzip으로 압축하고, 요청 크기 제한·접속 수 제한으로 이상한 요청을 입구에서 막아요.<pre>upstream app {\n  server 10.0.1.11:8080;\n  server 10.0.1.12:8080;\n}\ngzip on;\nclient_max_body_size 10m;\nlimit_req zone=api burst=20;</pre>',i:'서버를 늘려도 밖에서 보이는 주소는 그대로예요. 무중단 배포 때 한 대씩 빼고 넣는 것도 여기서 해요.',show:BACK,
  flow:[['web','nginx','q','요청 1'],['nginx','app1','q','→ 1번'],['web','nginx','q','요청 2'],['nginx','app2','q','→ 2번'],['app2','nginx','ok','JSON'],['nginx','web','ok','gzip 80% 작게']],c:['프록시','나눠 줌','300ms','서버 2대'],good:2},
 {note:['cdn','처음이라 원본에서 (MISS)'],t:'CDN: 가까운 곳에 복사본을 둬요',tag:'CDN',cap:'CDN 첫 요청',b:'이미지, JS, CSS처럼 <b>모두에게 똑같은 파일</b>은 세계 곳곳의 <b>엣지 서버</b>에 복사해 두고 가까운 곳에서 보내요. 처음 요청은 엣지에 없어서 원본에서 가져오고(MISS), 그 뒤로는 엣지가 기억해요.',i:'빛도 서울에서 미국 동부까지 왕복하는 데 0.1초 넘게 걸려요. 거리는 코드로 못 줄이니 <b>파일을 사용자 가까이</b> 옮기는 거예요.',show:['web','cdn','img'],
  flow:[['web','cdn','q','logo.png'],['cdn','img','q','원본 요청'],['img','cdn','ok','2MB'],['cdn','web','ok','180ms']],c:['CDN 엣지','원본에서','180ms','MISS'],w:3},
 {note:['cdn','HIT · max-age 1년'],t:'두 번째부터는 엣지가 바로 줘요',tag:'캐시',cap:'CDN 적중',b:'같은 도시의 다른 사용자가 요청하면 엣지가 바로 줘요(HIT). 얼마나 오래 기억할지는 원본이 보낸 <code>Cache-Control</code> 헤더로 정해요.<pre>Cache-Control: public, max-age=31536000,\n               immutable  ← 안 바뀌는 파일\nCache-Control: no-store     ← 개인 정보 응답\nX-Cache: HIT</pre>',i:'로그인한 사람의 주문 내역 같은 <b>개인 응답</b>을 CDN이 캐시하면 다른 사람에게 보여요. API 응답은 기본적으로 캐시하지 않게 두는 게 안전해요.',show:['web','cdn','img'],
  flow:[['web','cdn','q','logo.png'],['cdn','web','ok','15ms']],c:['CDN 엣지','엣지에서','15ms','HIT'],good:2},
 {note:['cdn','옛 logo.png 1년 보관'],t:'바꿨는데 옛 그림이 보여요: 무효화',tag:'주의',cap:'캐시 무효화',b:'로고를 바꿔 올렸는데 사용자는 옛 로고를 봐요. 엣지가 1년짜리 캐시를 들고 있기 때문이에요. CDN 관리 화면에서 <b>지우기(purge)</b>를 할 수도 있지만 퍼지는 데 시간이 걸려요.<pre>빌드할 때 파일 이름에 내용 해시를 붙이기\nlogo.png      → logo.3f9a2c.png\napp.js        → app.81d0e4.js\nHTML만 짧게 캐시하고, 새 이름을 가리키게</pre>',i:'내용이 바뀌면 <b>이름이 바뀌게</b> 하는 게 가장 확실해요. 그러면 긴 캐시와 즉시 반영을 둘 다 가질 수 있어요.',show:['web','cdn','img'],
  flow:[['web','cdn','q','logo.png'],['cdn','web','bad','옛날 로고'],['web','cdn','q','logo.3f9a2c.png'],['cdn','img','q','새 이름: MISS'],['img','cdn','ok','새 로고'],['cdn','web','ok','새 로고']],c:['CDN 엣지','이름 바꾸기','–','옛 캐시'],w:3},
 {note:['nginx','동적 요청만 여기로'],t:'정리',tag:'정리',cap:'정리',b:'<pre>CDN          정적 파일을 사용자 가까이\n             Cache-Control, 파일 이름에 해시\n리버스 프록시 TLS 종료, 분산, 압축, 막기\n             X-Forwarded-For로 원래 IP 전달\n앱 서버      내부망에서 업무 로직만</pre>',i:'요청이 지나는 순서는 <b>브라우저 → CDN → 리버스 프록시(로드 밸런서) → 앱 서버</b>예요. 앞쪽에서 처리할수록 뒤쪽은 가벼워져요.',show:['web','cdn','img','nginx','app1','app2'],
  flow:[['web','cdn','q','/api/orders'],['cdn','nginx','q','캐시 안 함'],['nginx','app1','q',''],['app1','nginx','ok',''],['nginx','cdn','ok',''],['cdn','web','ok','']],c:['CDN → 프록시','앞에서 처리','–','정리'],good:1}
];
const LEARN=[['앱 서버가 다 할 때의 부담',0],['리버스 프록시',1],['TLS 종료와 X-Forwarded-For',2],['나눠 주기·압축·제한',3],['CDN 엣지와 MISS',4],['Cache-Control과 HIT',5],['캐시 무효화와 파일 이름 해시',6]];
