const N={
  minji:{x:60,y:360,label:'성준',k:'person'},
  web:{x:205,y:280,label:'주문 내역 화면',k:'laptop'},
  eve:{x:60,y:120,label:'공격자',k:'eve'},
  app:{x:400,y:170,label:'주문 API',sub:'상태별 조회',k:'server',tone:'blue',icon:'api'},
  db:{x:595,y:280,label:'쇼핑몰 DB',sub:'orders · members',k:'db'}
};
const LINKS=[['minji','web'],['web','app'],['eve','app'],['app','db']];
const S=[
 {note:['app','문자열로 이어 붙임'],t:'값을 SQL에 이어 붙였어요',tag:'상황',cap:'문자열 쿼리',b:'성준이 "배송 중" 주문만 보려고 <code>?status=SHIPPING</code>으로 조회해요. 서버는 받은 값을 SQL 문자열에 <b>그대로 이어 붙여요</b>.<pre>String sql =\n  "SELECT * FROM orders WHERE member_id = "\n  + me + " AND status = \'" + status + "\'";</pre>',i:'평소엔 잘 돌아가요. 문제는 <code>status</code>에 <b>SQL 문법</b>이 섞여 들어올 때예요.',show:['minji','web','app','db'],
  flow:[['web','app','q','status=SHIPPING'],['app','db','q','… status = \'SHIPPING\''],['db','app','ok','내 주문 3건']],c:['문자열 연결','SHIPPING','내 주문만','–']},
 {note:['db','WHERE가 항상 참'],t:'값에 SQL을 섞어 보내면',tag:'공격',cap:'주입',b:'공격자가 <code>status</code>에 이렇게 보내요.<pre>status = \' OR \'1\'=\'1\n\n→ … WHERE member_id = 9\n      AND status = \'\' OR \'1\'=\'1\'</pre>AND가 OR보다 먼저 묶이니 조건은 <b>"(내 주문이고 상태가 빈 값) 또는 1=1"</b>, 즉 항상 참이 돼요.',i:'결과는 <b>모든 회원의 주문</b>이에요. 값으로 넣은 글자가 SQL의 <b>문법</b>으로 해석된 게 원인이에요. 이게 SQL 인젝션이에요.',show:['web','app','db','eve'],
  flow:[['eve','app','bad','status=\' OR \'1\'=\'1'],['app','db','bad','조건이 무너진 SQL'],['db','app','bad','전체 주문'],['app','eve','bad','남의 주소·전화번호']],c:['문자열 연결','\' OR \'1\'=\'1','전체 유출','–'],w:2},
 {note:['db','다른 테이블까지'],t:'더 나쁜 일도 가능해요',tag:'공격',cap:'피해 확대',b:'<code>UNION SELECT email, password_hash FROM members</code>를 이어 붙여 <b>다른 테이블</b>을 꺼내거나, DB 계정 권한이 크면 데이터를 고치거나 지울 수도 있어요. 에러 메시지에 SQL이 보이면 공격자는 구조를 더 쉽게 알아내요.',i:'자동화 도구가 이런 시도를 대량으로 해요. "우리 서비스는 작아서 괜찮다"는 통하지 않아요.',show:['web','app','db','eve'],
  flow:[['eve','app','bad','… UNION SELECT …'],['app','db','bad','회원 테이블까지'],['db','app','bad','이메일 · 해시']],c:['문자열 연결','UNION …','회원 정보 유출','–'],w:2},
 {note:['app','SQL 모양을 먼저 확정'],t:'해결: 자리표시자로 값만 보내요',tag:'방어',cap:'PreparedStatement',b:'SQL의 <b>모양을 먼저 고정</b>하고 값은 따로 보내면 돼요. DB는 <code>?</code> 자리에 들어온 것을 <b>끝까지 값으로만</b> 다뤄요.<pre>PreparedStatement ps = con.prepareStatement(\n  "SELECT * FROM orders"\n  + " WHERE member_id = ? AND status = ?");\nps.setLong(1, me);\nps.setString(2, status);</pre>',i:'<code>\' OR \'1\'=\'1</code>을 보내도 "그런 이름의 상태"를 찾을 뿐이라 결과는 0건이에요. 이스케이프를 직접 하는 것보다 확실해요.',show:['web','app','db','eve'],
  flow:[['eve','app','bad','status=\' OR \'1\'=\'1'],['app','db','ok','status = ? (값으로)'],['db','app','ok','0건']],c:['자리표시자','그냥 문자열','0건','안전'],good:3},
 {note:['app','#{} 안전 · ${} 위험'],t:'JPA·MyBatis에서도 같은 원칙',tag:'방어',cap:'ORM',b:'<pre>// Spring Data JPA: 안전\nfindByMemberIdAndStatus(me, status);\n\n// JPQL: 파라미터 바인딩\n"… where o.status = :status"\n\n// MyBatis\n#{status}   → 자리표시자 (안전)\n${status}   → 문자열 그대로 (위험)</pre>',i:'ORM을 써도 <b>문자열을 이어 붙여 쿼리를 만들면</b> 똑같이 뚫려요. JPQL·네이티브 쿼리에도 꼭 파라미터를 써요.',show:['minji','web','app','db'],
  flow:[['web','app','q','status=SHIPPING'],['app','db','ok','바인딩된 쿼리'],['db','app','ok','내 주문']],c:['자리표시자','SHIPPING','내 주문만','안전'],good:3},
 {note:['app','정렬 컬럼은 허용 목록'],t:'자리표시자로 못 하는 곳',tag:'주의',cap:'허용 목록',b:'<code>?</code>는 <b>값</b> 자리에만 쓸 수 있어요. 정렬 컬럼, 정렬 방향, 테이블 이름은 못 넣어요. 이럴 땐 받은 값을 <b>미리 정한 목록</b>과 맞춰 봐서 그대로 쓰지 않아요.<pre>String col = switch (sort) {\n  case "date"  -&gt; "created_at";\n  case "price" -&gt; "total";\n  default -&gt; throw new BadRequest();\n};</pre>',i:'사용자 입력이 SQL 문법 자리에 들어가는 곳은 전부 이렇게 <b>허용 목록</b>으로 바꿔 끼워요.',show:['web','app','db','eve'],
  flow:[['eve','app','bad','sort=total; DROP …'],['app','eve','bad','400 허용 안 됨']],c:['허용 목록','sort=…','거부','안전'],good:3},
 {note:['db','앱 계정은 필요한 권한만'],t:'겹겹이 지켜요',tag:'방어',cap:'최소 권한',b:'혹시 뚫려도 피해가 작도록 해요. 앱이 쓰는 DB 계정에는 필요한 테이블의 <b>SELECT·INSERT·UPDATE</b>만 주고 DROP 같은 권한은 빼요. 에러 응답에는 SQL이나 DB 메시지를 <b>노출하지 않아요</b>.',i:'입력 검증(형식·길이)도 함께 하면 이상한 값이 쿼리까지 가기 전에 걸러져요. 하지만 <b>자리표시자가 본체</b>, 나머지는 보조예요.',show:['minji','web','app','db'],
  flow:[['app','db','ok','제한된 계정'],['app','web','ok','일반 에러 메시지']],c:['자리표시자 + 보조','–','피해 최소','겹겹이'],good:3},
 {note:['app','값은 값으로만'],t:'정리',tag:'정리',cap:'정리',b:'<pre>원인   입력값이 SQL 문법으로 해석됨\n본체   PreparedStatement · 파라미터 바인딩\nORM    :param, #{} (${}·문자열 연결 금지)\n예외   정렬·테이블명은 허용 목록\n보조   최소 권한, 에러 숨기기, 입력 검증</pre>',i:'코드 리뷰에서 <b>SQL 문자열에 + 로 변수를 붙인 곳</b>이 보이면 바로 멈추세요. 가장 흔하고 가장 피해가 큰 실수예요.',show:['minji','web','app','db','eve'],
  flow:[['eve','app','bad','공격 문자열'],['app','db','ok','값으로만'],['db','app','ok','0건']],c:['자리표시자','무엇이 와도 값','안전','기본 원칙'],good:0}
];
const LEARN=[['문자열로 만든 쿼리',0],['SQL 인젝션의 원리',1],['피해가 커지는 경로',2],['PreparedStatement',3],['JPA·MyBatis 바인딩',4],['허용 목록',5],['최소 권한과 겹겹 방어',6]];
