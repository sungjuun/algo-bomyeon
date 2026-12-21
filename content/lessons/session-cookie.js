const N={
  minji:{x:95,y:285,label:'성준',k:'person'},
  web:{x:240,y:230,label:'브라우저',k:'laptop'},
  srv:{x:470,y:190,label:'쇼핑몰 서버',sub:'로그인·장바구니',k:'server'},
  sess:{x:665,y:125,label:'세션\n저장소',sub:'Redis',k:'store',icon:'key'},
  db:{x:630,y:335,label:'회원 DB',sub:'비밀번호 해시',k:'db'},
  eve:{x:300,y:405,label:'공격자',k:'eve'}
};
const LINKS=[['minji','web'],['web','srv'],['srv','sess'],['srv','db'],['eve','web'],['eve','srv']];
// flow: [from,to,token,label]  token: cred | cookie | q | bad
const S=[
 {t:'성준의 아침 쇼핑',tag:'준비',b:'성준이 쇼핑몰에 접속해 아이디와 비밀번호를 입력하고 <code>로그인</code> 버튼을 누릅니다. 이 버튼 하나 뒤에서 여러 일이 벌어져요.',i:'로그인은 "내가 누구인지 증명하고, 그 사실을 계속 기억하게 하는 것" 두 가지 문제예요.',show:['minji','web','srv'],flow:[['minji','web','cred','입력']],c:['비로그인','없음','비어 있음','–'],cap:'아침'},
 {t:'비밀번호가 서버로 떠납니다',tag:'인증',b:'브라우저는 <code>POST /login</code> 요청에 아이디와 비밀번호를 담아 서버로 보냅니다. 주소가 <code>https://</code>라면 가는 길 전체가 암호화돼요.',i:'HTTPS가 없으면 같은 와이파이의 누군가가 비밀번호를 그대로 읽을 수 있어요.',show:['minji','web','srv'],flow:[['web','srv','cred','POST /login']],c:['비로그인','없음','비어 있음','–'],cap:'전송'},
 {t:'서버는 비밀번호를 어떻게 확인할까',tag:'인증',b:'서버는 회원 DB에서 성준의 정보를 꺼냅니다. DB에는 비밀번호 원문이 아니라 <code>bcrypt</code> 해시만 저장돼 있어요. 입력값을 같은 방식으로 해시해 비교합니다.',i:'DB가 털려도 원래 비밀번호는 바로 알 수 없도록, 서버는 원문을 저장하지 않아요.',show:['minji','web','srv','db'],flow:[['srv','db','q','성준 조회'],['db','srv','q','해시'],['srv','srv','q','일치!']],c:['확인 중','없음','비어 있음','–'],cap:'확인'},
 {t:'그런데 HTTP는 기억력이 없어요',tag:'문제',b:'로그인에 성공했지만, 성준이 장바구니를 누르는 순간 서버는 이렇게 묻습니다. "누구세요?" HTTP 요청은 하나하나가 독립적이라 이전 요청을 기억하지 못해요.',i:'이걸 "HTTP는 무상태(stateless)"라고 해요. 기억은 누군가 따로 맡아야 합니다.',show:['minji','web','srv','db'],flow:[['web','srv','q','GET /cart'],['srv','web','bad','누구세요?']],c:['기억 안 됨','없음','비어 있음','–'],w:0,cap:'무상태'},
 {t:'서버가 메모를 남깁니다: 세션',tag:'세션',b:'로그인에 성공하면 서버는 아무도 추측할 수 없는 긴 무작위 값 <code>sid=7f3a…</code>를 만들고, 세션 저장소에 "<code>7f3a…</code>는 성준"이라고 적어둡니다.',i:'세션 ID 자체에는 아무 정보가 없어요. 진짜 정보는 서버 쪽 저장소에만 있습니다.',show:['minji','web','srv','sess','db'],flow:[['srv','sess','q','7f3a → 성준'],['sess','srv','q','저장됨']],c:['로그인','없음','1개','–'],note:['sess','7f3a → 성준'],cap:'세션'},
 {t:'세션 ID를 쿠키에 담아 돌려줘요',tag:'쿠키',b:'서버는 응답 헤더에 <code>Set-Cookie: sid=7f3a…</code>를 담아 보냅니다. 브라우저는 이 쿠키를 이 사이트 전용 보관함에 넣어둬요.<pre>HTTP/1.1 200 OK\nSet-Cookie: sid=7f3a9c…; Path=/;\n  HttpOnly; Secure; SameSite=Lax;\n  Max-Age=1800</pre>',i:'쿠키는 "서버가 브라우저에게 맡겨두는 번호표"예요.',show:['minji','web','srv','sess','db'],flow:[['srv','web','cookie','Set-Cookie']],c:['로그인','sid=7f3a…','1개','–'],note:['sess','7f3a → 성준'],hold:'JSESSIONID=7f3a',w:1,cap:'쿠키'},
 {t:'이제 요청마다 번호표가 따라가요',tag:'쿠키',b:'성준이 장바구니를 누르면 브라우저가 알아서 <code>Cookie: sid=7f3a…</code>를 붙여 보냅니다. 서버는 저장소에서 번호를 찾아 "아, 성준이구나" 하고 응답해요.',i:'개발자가 직접 쿠키를 붙이는 코드를 쓰지 않아도, 같은 사이트 요청에는 브라우저가 자동으로 보내줘요.',show:['minji','web','srv','sess','db'],flow:[['web','srv','cookie','GET /cart'],['srv','sess','q','7f3a?'],['sess','srv','q','성준'],['srv','web','q','성준님 장바구니'],['web','minji','q','']],c:['로그인','sid=7f3a…','1개','–'],note:['sess','7f3a → 성준'],hold:'JSESSIONID=7f3a',w:0,good:0,cap:'자동 전송'},
 {t:'누군가 쿠키를 훔친다면?',tag:'위험',b:'게시판에 심어진 악성 스크립트가 <code>document.cookie</code>를 읽어 공격자에게 보냅니다(XSS). 공격자는 그 쿠키를 그대로 붙여 서버에 요청하고, 서버는 성준으로 착각해요.',i:'세션 쿠키는 곧 로그인 그 자체예요. 비밀번호 없이도 쿠키만 있으면 그 사람이 됩니다.',show:['minji','web','srv','sess','db','eve'],flow:[['web','eve','bad','쿠키 탈취'],['eve','srv','bad','sid=7f3a…'],['srv','eve','bad','성준님 환영!']],c:['로그인','sid=7f3a…','1개','높음'],note:['sess','7f3a → 성준'],hold:'JSESSIONID=7f3a',w:3,cap:'탈취'},
 {t:'쿠키에 자물쇠 달기',tag:'방어',b:'쿠키를 만들 때 옵션을 붙입니다. <code>HttpOnly</code>는 스크립트가 읽지 못하게, <code>Secure</code>는 HTTPS로만 보내게, <code>SameSite=Lax</code>는 다른 사이트에서 몰래 보내지 못하게 막아요.Spring Boot에서는 설정으로 붙여요.<pre>server:\n  servlet:\n    session:\n      timeout: 30m\n      cookie:\n        http-only: true\n        secure: true\n        same-site: lax</pre>',i:'Set-Cookie: sid=7f3a…; HttpOnly; Secure; SameSite=Lax. 이 한 줄이 기본 방어선이에요.',show:['minji','web','srv','sess','db','eve'],flow:[['srv','web','cookie','HttpOnly'],['eve','web','bad','읽기 시도'],['web','eve','q','차단']],c:['로그인','sid (HttpOnly)','1개','차단'],note:['sess','7f3a → 성준'],hold:'JSESSIONID=7f3a',good:3,cap:'방어'},
 {t:'로그아웃: 메모를 지웁니다',tag:'마무리',b:'성준이 로그아웃하면 서버는 저장소에서 <code>7f3a…</code> 항목을 지우고, 쿠키도 만료시킵니다. 이제 누가 그 번호표를 가져와도 서버는 "누구세요?"라고 답해요.<pre>@PostMapping("/logout")\nvoid logout(HttpSession session) {\n  session.invalidate(); // 저장소에서 삭제\n}</pre>로그인 성공 직후에도 세션 ID를 새로 발급해요. 로그인 전 ID를 공격자가 미리 심어 두는 <b>세션 고정 공격</b>을 막기 위해서예요(Spring Security는 기본으로 해 줘요).',i:'서버가 직접 기억을 지울 수 있다는 게 세션 방식의 큰 장점이에요. 다음 강의의 JWT는 이 부분이 달라요.',show:['minji','web','srv','sess','db'],flow:[['web','srv','cookie','POST /logout'],['srv','sess','bad','7f3a 삭제'],['srv','web','q','쿠키 만료']],c:['비로그인','없음','비어 있음','–'],cap:'로그아웃'}
];
const LEARN=[['HTTPS와 비밀번호 확인 과정',2],['HTTP가 무상태라는 뜻',3],['세션과 세션 ID',4],['쿠키가 자동으로 오가는 방식',6],['쿠키 탈취와 HttpOnly·Secure·SameSite',8],['로그아웃이 실제로 하는 일',9]];
const PKT={"hosts": {"pc": ["성준 브라우저", "192.168.0.7"], "srv": ["쇼핑몰 서버", "203.0.113.10"], "sess": ["세션 저장소", "10.0.0.8"], "db": ["회원 DB", "10.0.0.5"], "eve": ["공격자 서버", "198.51.100.66"]}, "rows": [
 {"t": 0, "a": "pc", "b": "srv", "p": "HTTP", "i": "POST /login (아이디·비밀번호)", "n": 520, "d": [["요청 줄", "POST /login HTTP/1.1"], ["Content-Type", "application/x-www-form-urlencoded"], ["본문", "username=seongjun&password=••••••"], ["Cookie", "(아직 없음)"], ["밖에서 보이는 것", "TLS Application Data (암호화됨)"]]}, 
 {"t": 3, "a": "srv", "b": "db", "p": "MySQL", "i": "SELECT … WHERE username = 'seongjun'", "n": 130}, 
 {"t": 6, "a": "db", "b": "srv", "p": "MySQL", "i": "결과 1행 (bcrypt 해시)", "n": 210, "d": [["id", "1023"], ["password_hash", "$2a$10$N9qo8uLO… (원문 아님)"], ["서버가 하는 일", "입력값을 같은 방식으로 해시해 비교"]]}, 
 {"t": 9, "a": "pc", "b": "srv", "p": "HTTP", "i": "(세션이 없다면) GET /cart", "n": 380, "d": [["요청 줄", "GET /cart HTTP/1.1"], ["Cookie", "없음: 누가 보냈는지 알 단서가 없어요"]]}, 
 {"t": 11, "a": "srv", "b": "pc", "p": "HTTP", "i": "401 Unauthorized (누구세요?)", "n": 160}, 
 {"t": 80, "a": "srv", "b": "sess", "p": "Redis", "i": "SET sess:7f3a… seongjun EX 1800", "n": 70, "d": [["키", "sess:7f3a9c… (추측할 수 없는 무작위 값)"], ["값", "회원 1023 (성준)"], ["EX", "1800초 뒤 자동 삭제 (30분)"]]}, 
 {"t": 81, "a": "sess", "b": "srv", "p": "Redis", "i": "+OK", "n": 5}, 
 {"t": 84, "a": "srv", "b": "pc", "p": "HTTP", "i": "200 OK · Set-Cookie: sid=7f3a…", "n": 640, "d": [["상태 줄", "HTTP/1.1 200 OK"], ["Set-Cookie", "sid=7f3a9c…; Path=/; Max-Age=1800"], ["옵션", "자물쇠(HttpOnly 등)는 ⑨단계에서 붙여요"]]}, 
 {"t": 3100, "a": "pc", "b": "srv", "p": "HTTP", "i": "GET /cart · Cookie: sid=7f3a…", "n": 420, "d": [["요청 줄", "GET /cart HTTP/1.1"], ["Cookie", "sid=7f3a9c… (브라우저가 알아서 붙임)"]]}, 
 {"t": 3101, "a": "srv", "b": "sess", "p": "Redis", "i": "GET sess:7f3a…", "n": 30}, 
 {"t": 3102, "a": "sess", "b": "srv", "p": "Redis", "i": "회원 1023 (성준)", "n": 20}, 
 {"t": 3110, "a": "srv", "b": "pc", "p": "HTTP", "i": "200 OK 성준님 장바구니 (3개)", "n": 6200}, 
 {"t": 9000, "a": "pc", "b": "eve", "p": "HTTP", "i": "GET /steal?c=sid%3D7f3a… (XSS)", "n": 310, "d": [["보낸 것", "게시판 글에 숨은 악성 스크립트"], ["읽은 값", "document.cookie → sid=7f3a9c…"], ["요청 줄", "GET /steal?c=sid%3D7f3a9c… HTTP/1.1"]]}, 
 {"t": 9400, "a": "eve", "b": "srv", "p": "HTTP", "i": "GET /cart · Cookie: sid=7f3a…", "n": 420, "d": [["Cookie", "sid=7f3a9c… (훔친 값 그대로)"], ["서버가 보기에는", "성준의 요청과 똑같아요"]]}, 
 {"t": 9401, "a": "srv", "b": "sess", "p": "Redis", "i": "GET sess:7f3a…", "n": 30}, 
 {"t": 9402, "a": "sess", "b": "srv", "p": "Redis", "i": "회원 1023 (성준)", "n": 20}, 
 {"t": 9410, "a": "srv", "b": "eve", "p": "HTTP", "i": "200 OK 성준님 장바구니", "n": 6200}, 
 {"t": 12000, "a": "srv", "b": "pc", "p": "HTTP", "i": "200 OK · Set-Cookie: sid=b81e…; HttpOnly", "n": 690, "d": [["Set-Cookie", "sid=b81e44…; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=1800"], ["HttpOnly", "document.cookie로 읽을 수 없어요"], ["Secure", "HTTPS 연결에만 실려요"], ["SameSite=Lax", "다른 사이트에서 보낸 POST에는 안 실려요"]]}, 
 {"t": 15000, "a": "pc", "b": "eve", "p": "HTTP", "i": "GET /steal?c= (sid가 안 보임)", "n": 260, "d": [["읽은 값", "document.cookie → (빈 값)"], ["결과", "훔칠 세션 ID가 없어요"]]}, 
 {"t": 20000, "a": "pc", "b": "srv", "p": "HTTP", "i": "POST /logout · Cookie: sid=b81e…", "n": 430}, 
 {"t": 20002, "a": "srv", "b": "sess", "p": "Redis", "i": "DEL sess:b81e…", "n": 30}, 
 {"t": 20003, "a": "sess", "b": "srv", "p": "Redis", "i": "(integer) 1 (지워짐)", "n": 10}, 
 {"t": 20006, "a": "srv", "b": "pc", "p": "HTTP", "i": "200 OK · Set-Cookie: sid=; Max-Age=0", "n": 300, "d": [["Set-Cookie", "sid=; Path=/; Max-Age=0"], ["뜻", "브라우저도 쿠키를 바로 지워요"]]}], "at": [0, 1, 3, 5, 7, 8, 12, 17, 19, 23], "foot": "시간·주소·크기는 학습용 예시예요. 연결과 TLS는 이미 맺어진 뒤만 보여요. 실제로 보려면 개발자 도구의 Network 탭(쿠키는 Application 탭)"};
