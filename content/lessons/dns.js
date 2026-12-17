const N={
  minji:{x:60,y:380,label:'성준',k:'person'},
  web:{x:205,y:300,label:'브라우저',k:'laptop'},
  res:{x:400,y:190,label:'리졸버',sub:'대신 찾아 주는 곳',k:'server',tone:'green',icon:'globe'},
  root:{x:595,y:80,label:'루트 서버',sub:'점(.) 담당',k:'server',tone:'cream',icon:'globe'},
  tld:{x:790,y:190,label:'TLD 서버',sub:'.com 담당',k:'server',tone:'lav',icon:'globe'},
  auth:{x:595,y:300,label:'권한 서버',sub:'example.com 담당',k:'server',tone:'orange',icon:'globe'}
};
const LINKS=[['minji','web'],['web','res'],['res','root'],['res','tld'],['res','auth']];
const S=[
 {note:['web','캐시에 없음'],t:'이름으로는 연결할 수 없어요',tag:'시작',cap:'이름 → 숫자',b:'성준이 주소창에 <code>shop.example.com</code>을 입력해요. 그런데 컴퓨터끼리는 <b>IP 주소</b>(숫자)로만 연결해요. 그래서 먼저 이름을 IP로 바꿔야 해요. 이 일을 하는 시스템이 <b>DNS</b>예요.',i:'브라우저는 먼저 자기 캐시, 운영체제 캐시, <code>hosts</code> 파일을 확인해요. 최근에 간 곳이면 여기서 바로 끝나요.',show:['minji','web'],
  flow:[['minji','web','q','shop.example.com']],c:['–','–','–','–']},
 {note:['res','재귀 질의 시작'],t:'리졸버에게 물어봐요',tag:'질의',cap:'리졸버',b:'캐시에 없으면 브라우저는 <b>리졸버</b>(보통 통신사 DNS, 또는 8.8.8.8 · 1.1.1.1 같은 공용 DNS)에 물어요. 리졸버는 답을 알 때까지 <b>대신 여기저기 물어다 줘요</b>.',i:'브라우저는 질문 한 번만 하고 기다려요. 여러 서버를 돌아다니는 수고는 리졸버 몫이에요.',show:['minji','web','res'],
  flow:[['web','res','q','shop.example.com의 IP?']],c:['리졸버','캐시 없음','–','–']},
 {note:['root','.com은 저쪽'],t:'맨 위, 루트 서버',tag:'질의',cap:'루트',b:'리졸버는 먼저 <b>루트 서버</b>에 물어요. 루트는 모든 이름을 알지는 못하지만 "<code>.com</code>은 이 서버들이 담당해"라고 알려 줘요.',i:'루트 서버 주소는 리졸버에 미리 들어 있어요. 이름은 오른쪽부터 <b>점 → com → example → shop</b> 순서로 좁혀 가요.',show:['minji','web','res','root'],
  flow:[['res','root','q','shop.example.com?'],['root','res','ok','.com 서버 목록']],c:['루트','캐시 없음','1단계','–']},
 {note:['tld','example.com은 ns1으로'],t:'.com을 맡은 TLD 서버',tag:'질의',cap:'TLD',b:'다음은 <code>.com</code>을 맡은 <b>TLD 서버</b>예요. 여기서도 IP를 바로 주지 않고, "<code>example.com</code>은 이 네임서버가 담당해"라고 알려 줘요.',i:'도메인을 살 때 등록 업체에 적는 <b>네임서버(NS)</b>가 바로 이 답에 들어가는 값이에요.',show:['minji','web','res','root','tld'],
  flow:[['res','tld','q','shop.example.com?'],['tld','res','ok','ns1.example.com']],c:['TLD','캐시 없음','2단계','–']},
 {note:['auth','A 203.0.113.10 · TTL 300'],t:'권한 서버가 진짜 답을 줘요',tag:'응답',cap:'권한 서버',b:'마지막으로 <code>example.com</code>의 <b>권한 서버</b>가 실제 기록을 꺼내 줘요. <code>shop.example.com</code>의 A 레코드는 <code>203.0.113.10</code>이고, <b>300초 동안 기억해도 된다</b>(TTL)는 표시도 붙어 있어요.',i:'리졸버는 이 답을 브라우저에 넘기고, 브라우저는 이제 그 IP로 TCP 연결을 시작해요.',show:['minji','web','res','root','tld','auth'],
  flow:[['res','auth','q','shop.example.com?'],['auth','res','ok','203.0.113.10'],['res','web','ok','203.0.113.10']],c:['권한 서버','받음','3단계','처음엔 수십~수백 ms'],good:1},
 {note:['res','TTL 300초 동안 캐시'],t:'두 번째부터는 캐시',tag:'캐시',cap:'TTL',b:'리졸버와 브라우저는 받은 답을 <b>TTL 동안</b> 기억해요. 그동안 같은 이름을 물으면 루트부터 다시 가지 않고 바로 답해요. 그래서 처음 접속만 조금 느려요.<pre>$ dig shop.example.com\n;; ANSWER SECTION:\nshop.example.com. 287 IN A 203.0.113.10\n                  └ 남은 TTL(초)</pre>',i:'서버 IP를 바꿀 계획이면 <b>미리 TTL을 짧게</b> 줄여 두세요. TTL이 하루면 옛 IP를 하루 동안 기억하는 사용자가 있어요.',show:['minji','web','res'],
  flow:[['web','res','q','shop.example.com?'],['res','web','ok','203.0.113.10 (캐시)']],c:['리졸버','캐시 적중','0단계','거의 0ms'],good:3},
 {note:['auth','A · CNAME · MX · TXT'],t:'레코드의 종류',tag:'레코드',cap:'레코드',b:'<pre>A      이름 → IPv4 주소\nAAAA   이름 → IPv6 주소\nCNAME  이름 → 다른 이름 (별명)\nMX     이 도메인 메일 받는 서버\nTXT    소유 확인·메일 인증 문자열\nNS     이 도메인 담당 네임서버</pre>',i:'클라우드 로드 밸런서나 CDN은 IP가 바뀔 수 있어서 보통 <b>CNAME</b>(또는 업체의 ALIAS)으로 이름을 걸어 둬요.',show:['minji','web','res','auth'],
  flow:[['res','auth','q','CNAME?'],['auth','res','ok','lb.cloud.example']],c:['권한 서버','받음','레코드 종류','–']},
 {note:['res','DNS 장애 = 사이트 안 보임'],t:'정리와 확인 방법',tag:'정리',cap:'정리',b:'흐름은 <b>캐시 → 리졸버 → 루트 → TLD → 권한 서버</b>예요. 터미널에서 직접 확인해 볼 수 있어요.<pre>dig +short shop.example.com\nnslookup shop.example.com</pre>',i:'서버는 멀쩡한데 접속이 안 되면 DNS부터 의심해 보세요. JVM도 DNS 답을 <b>따로 잠시 캐시</b>하니, IP를 바꾼 직후엔 애플리케이션 쪽 캐시도 생각해야 해요.',show:['minji','web','res','root','tld','auth'],
  flow:[['web','res','q','이름'],['res','root','q',''],['res','tld','q',''],['res','auth','q',''],['res','web','ok','IP']],c:['전체','캐시 활용','3단계','TTL 설계가 중요'],good:3}
];
const LEARN=[['이름을 IP로 바꾸는 이유',0],['리졸버의 역할',1],['루트·TLD·권한 서버',4],['TTL과 캐시',5],['레코드 종류',6],['dig로 확인하기',7]];
const PKT={"hosts": {"pc": ["브라우저", "192.168.0.7"], "res": ["리졸버", "1.1.1.1"], "root": ["루트", "198.41.0.4"], "tld": [".com TLD", "192.5.6.30"], "auth": ["권한 서버", "ns1.example.com"]}, "rows": [
 {"t": 0, "a": "pc", "b": "res", "p": "DNS", "i": "A? shop.example.com", "n": 74, "d": [["ID", "0x3a1f (답과 짝을 맞추는 번호)"], ["질의", "shop.example.com, A 레코드"], ["RD", "1: 끝까지 찾아 주세요"], ["전송", "UDP 53번 포트"]]}, 
 {"t": 2, "a": "res", "b": "root", "p": "DNS", "i": "A? shop.example.com", "n": 74}, 
 {"t": 14, "a": "root", "b": "res", "p": "DNS", "i": "위임: .com은 a.gtld-servers.net", "n": 520}, 
 {"t": 15, "a": "res", "b": "tld", "p": "DNS", "i": "A? shop.example.com", "n": 74}, 
 {"t": 31, "a": "tld", "b": "res", "p": "DNS", "i": "위임: example.com은 ns1.example.com", "n": 260}, 
 {"t": 32, "a": "res", "b": "auth", "p": "DNS", "i": "A? shop.example.com", "n": 74}, 
 {"t": 47, "a": "auth", "b": "res", "p": "DNS", "i": "답: 203.0.113.10 (TTL 300)", "n": 90, "d": [["답", "shop.example.com A 203.0.113.10"], ["TTL", "300초 동안 기억해도 돼요"], ["AA", "1: 권한 있는 답"]]}, 
 {"t": 48, "a": "res", "b": "pc", "p": "DNS", "i": "답: 203.0.113.10 (TTL 300)", "n": 90}, 
 {"t": 60000, "a": "pc", "b": "res", "p": "DNS", "i": "A? shop.example.com (1분 뒤)", "n": 74}, 
 {"t": 60002, "a": "res", "b": "pc", "p": "DNS", "i": "답: 203.0.113.10 (캐시, TTL 240 남음)", "n": 90}, 
 {"t": 60100, "a": "pc", "b": "res", "p": "DNS", "i": "A? www.example.com", "n": 74}, 
 {"t": 60103, "a": "res", "b": "pc", "p": "DNS", "i": "답: CNAME shop.example.com → A 203.0.113.10", "n": 120, "d": [["CNAME", "www.example.com은 shop.example.com의 다른 이름"], ["A", "shop.example.com 203.0.113.10"], ["한 번에", "리졸버가 별명을 따라가 최종 주소까지 함께 줘요"]]}], "at": [0, 1, 3, 5, 8, 10, 12, 12]};
