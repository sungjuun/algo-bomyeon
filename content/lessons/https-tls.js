const N={
  minji:{x:60,y:360,label:'성준',k:'person'},
  web:{x:205,y:280,label:'브라우저',k:'laptop'},
  eve:{x:400,y:420,label:'카페 와이파이 엿보기',k:'eve'},
  api:{x:400,y:170,label:'shop.example',sub:'인증서 보유',k:'server',tone:'blue',icon:'shield'},
  ca:{x:595,y:60,label:'인증 기관',sub:'CA',k:'server',tone:'green',icon:'shield'}
};
const LINKS=[['minji','web'],['web','api'],['eve','web'],['ca','api']];
const S=[
 {note:['eve','pw=1234 그대로 보임'],t:'HTTP는 그대로 보여요',tag:'문제',cap:'평문',b:'성준이 카페 와이파이에서 로그인해요. 주소가 <code>http://</code>라면 요청은 <b>글자 그대로</b> 날아가요. 같은 네트워크에서 엿보는 사람은 비밀번호를 읽을 수 있고, 중간에서 내용을 <b>바꿔치기</b>할 수도 있어요.',i:'문제는 세 가지예요. 누가 <b>볼 수 있고</b>, <b>바꿀 수 있고</b>, 내가 말하는 상대가 <b>진짜인지 모른다</b>는 것.',show:['minji','web','api','eve'],
  flow:[['minji','web','cred','로그인'],['web','api','cred','pw=1234'],['web','eve','bad','pw=1234 보임']],c:['HTTP','평문','확인 안 됨','엿보기 가능'],w:3},
 {note:['api','HTTP + TLS'],t:'HTTPS = HTTP + TLS',tag:'개념',cap:'TLS',b:'HTTPS는 HTTP를 <b>TLS</b>라는 보호막 안에 넣어서 보내요. TLS가 해 주는 일은 세 가지예요.<pre>암호화   엿봐도 읽을 수 없게\n무결성   바뀌면 바로 알아채게\n인증     상대가 진짜 그 서버인지</pre>',i:'요청 내용(경로, 헤더, 본문, 쿠키)은 모두 보호돼요. 다만 <b>어느 서버에 접속하는지</b>(IP, 도메인 이름)는 드러날 수 있어요.',show:['minji','web','api'],
  flow:[['web','api','q','https://shop.example']],c:['HTTPS','준비 전','–','–']},
 {note:['api','도메인 · 공개키 · 만료일'],t:'인증서: 서버의 신분증',tag:'인증서',cap:'인증서',b:'서버는 미리 <b>인증 기관(CA)</b>에게서 인증서를 받아 둬요. 인증서에는 도메인 이름, 서버의 <b>공개키</b>, 유효 기간이 적혀 있고, CA가 <b>서명</b>해 둬요.',i:'Let\'s Encrypt 같은 CA는 무료 인증서를 짧은 기간(지금은 보통 90일이고 점점 더 짧아지는 추세)으로 주고 자동 갱신을 권해요. 서명은 "이 도메인의 주인이 맞다는 걸 우리가 확인했다"는 보증이에요.',show:['web','api','ca'],
  flow:[['api','ca','q','도메인 소유 증명'],['ca','api','ok','서명한 인증서']],c:['HTTPS','준비 전','인증서 발급','–']},
 {note:['web','ClientHello 보냄'],t:'인사부터 나눠요',tag:'핸드셰이크',cap:'Hello',b:'TCP 연결이 맺어지면 브라우저가 <b>ClientHello</b>를 보내요. 쓸 수 있는 TLS 버전, 암호 방식, 키 교환용 값을 담아요. 서버는 <b>ServerHello</b>로 고른 방식을 알려 주고 <b>인증서</b>를 함께 보내요.',i:'TLS 1.3에서는 이 인사 한 번 왕복(1 RTT)으로 암호화 준비가 끝나요. 예전 TLS 1.2는 두 번 왕복했어요.',show:['minji','web','api'],
  flow:[['web','api','q','ClientHello'],['api','web','ok','ServerHello + 인증서']],c:['TLS 1.3','핸드셰이크 중','인증서 받음','1 RTT']},
 {note:['web','인증서 확인 ✓'],t:'인증서가 진짜인지 확인해요',tag:'검증',cap:'검증',b:'브라우저와 운영체제에는 믿을 만한 <b>루트 CA 목록</b>이 들어 있어요. 브라우저는 인증서의 서명을 따라 올라가 이 목록과 이어지는지, <b>도메인 이름이 맞는지</b>, <b>기간이 지나지 않았는지</b> 확인해요.<pre># 인증서 만료일과 이름 확인\n$ openssl s_client -connect \\\n    shop.example:443 &lt;/dev/null \\\n  | openssl x509 -noout \\\n    -dates -subject\nnotAfter=Mar 14 23:59:59 2027 GMT\nsubject=CN=shop.example</pre>',i:'하나라도 틀리면 "연결이 비공개로 설정되어 있지 않습니다" 같은 경고가 떠요. 엿보던 사람이 가짜 서버로 끼어들어도 <b>CA 서명을 위조할 수 없어서</b> 여기서 걸려요.',show:['minji','web','api','ca'],
  flow:[['api','web','q','인증서 + CA 서명'],['web','web','q','루트 CA 목록과 대조'],['web','web','ok','이름 · 기간 확인 ✓']],c:['TLS 1.3','핸드셰이크 중','인증 ✓','1 RTT'],good:2},
 {note:['web','세션 키 생성 (전송 안 함)'],t:'키는 보내지 않고 함께 만들어요',tag:'키 교환',cap:'키 교환',b:'브라우저와 서버는 Hello에 담아 보낸 값을 서로 섞어서 <b>같은 세션 키</b>를 각자 계산해요(ECDHE). 키 자체는 네트워크로 오가지 않아서, 엿보는 사람은 주고받은 값만 보고는 키를 알 수 없어요.',i:'이후 실제 데이터는 이 세션 키로 <b>대칭키 암호화</b>(AES-GCM 등)해서 빠르게 보내요. 공개키 계산은 무거워서 처음 한 번만 쓰는 거예요.',show:['minji','web','api'],
  flow:[['web','api','q','키 재료 A'],['api','web','ok','키 재료 B'],['web','api','ok','같은 키 완성']],c:['TLS 1.3','암호화 준비 완료','인증 ✓','1 RTT'],good:1},
 {note:['eve','읽을 수 없는 바이트'],t:'이제 엿봐도 소용없어요',tag:'결과',cap:'암호화 통신',b:'이제 로그인 요청은 세션 키로 잠겨서 가요. 엿보는 사람에게는 <b>의미 없는 바이트</b>로만 보이고, 중간에서 한 글자라도 바꾸면 서버가 바로 알아채고 연결을 끊어요.',i:'쿠키도 같이 보호돼요. 그래서 로그인 쿠키에는 <code>Secure</code> 속성을 붙여 <b>HTTPS로만</b> 보내게 해요.',show:['minji','web','api','eve'],
  flow:[['minji','web','cred','로그인'],['web','api','ok','암호화된 요청'],['web','eve','bad','?#@!%…'],['api','web','ok','200 OK']],c:['HTTPS','암호화','인증 ✓','엿보기 무력화'],good:3},
 {note:['api','만료 30일 전 알림'],t:'운영할 때 챙길 것',tag:'정리',cap:'운영',b:'<b>인증서 만료</b>는 흔한 장애 원인이에요. 자동 갱신(certbot 등)을 걸고, 만료일을 모니터링하세요. 보통 TLS는 로드 밸런서나 Nginx에서 풀고(<b>TLS 종료</b>), 그 뒤 내부 서버로 전달해요.<pre>Strict-Transport-Security:\n  max-age=31536000</pre>',i:'<b>HSTS</b> 헤더를 보내면 브라우저가 다음부터 이 도메인을 무조건 HTTPS로만 접속해서, 처음 http로 들어올 때 가로채는 공격을 줄여요.',show:['minji','web','api','ca'],
  flow:[['ca','api','ok','자동 갱신'],['api','web','ok','HSTS']],c:['HTTPS','암호화','인증 ✓','만료 관리 필수'],w:3}
];
const LEARN=[['HTTP 평문의 위험',0],['TLS가 하는 세 가지',1],['인증서와 CA',2],['TLS 핸드셰이크',3],['인증서 검증',4],['세션 키 교환',5],['인증서 운영과 HSTS',7]];
const PKT={"hosts": {"pc": ["브라우저", "192.168.0.7"], "api": ["shop.example", "203.0.113.10"]}, "rows": [
 {"t": 0, "a": "pc", "b": "api", "p": "HTTP", "i": "POST /login (평문, 80번 포트)", "n": 380, "d": [["엿보는 사람에게 보이는 것", "POST /login HTTP/1.1"], ["본문", "id=sungjun&pw=cafe1234 (그대로 보여요)"]]}, 
 {"t": 1000, "a": "pc", "b": "api", "p": "TLS", "i": "ClientHello (TLS 1.3, 키 교환 값)", "n": 517, "d": [["지원 버전", "TLS 1.3, 1.2"], ["암호 방식", "TLS_AES_128_GCM_SHA256 외"], ["키 교환 값", "X25519 공개 값 32 B"], ["SNI", "shop.example (이건 평문으로 보여요)"]]}, 
 {"t": 1012, "a": "api", "b": "pc", "p": "TLS", "i": "ServerHello (방식 선택, 키 교환 값)", "n": 122}, 
 {"t": 1012, "a": "api", "b": "pc", "p": "TLS", "i": "인증서 + 서명 (CertificateVerify)", "n": 2900, "d": [["주체", "shop.example"], ["발급자", "Example CA"], ["유효 기간", "2026-12-14 ~ 2027-03-14 (90일)"], ["공개키", "ECDSA P-256"], ["엿보는 사람", "TLS 1.3부터는 인증서도 암호화돼서 안 보여요"]]}, 
 {"t": 1013, "a": "api", "b": "pc", "p": "TLS", "i": "Finished", "n": 74}, 
 {"t": 1014, "a": "pc", "b": "api", "p": "TLS", "i": "Finished", "n": 74}, 
 {"t": 1015, "a": "pc", "b": "api", "p": "TLS", "i": "Application Data (POST /login)", "n": 420, "d": [["엿보는 사람에게 보이는 것", "17 03 03 01 a4 8f 2c 91 …"], ["안에 든 것", "POST /login과 비밀번호 (세션 키로만 열려요)"]]}, 
 {"t": 1030, "a": "api", "b": "pc", "p": "TLS", "i": "Application Data (응답)", "n": 1300}], "at": [1, 1, 1, 4, 4, 6, 8, 8], "foot": "1번은 http://로 보냈을 때, 2번부터는 https://로 TCP 연결 뒤에 오가는 패킷이에요. 값은 학습용 예시"};
