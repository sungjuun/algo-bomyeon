const N={
  web:{x:60,y:300,label:'성준의 코드',k:'laptop'},
  b7:{x:255,y:190,label:'0',sub:'128',k:'store',tone:'cream',icon:'store'},
  b6:{x:405,y:105,label:'0',sub:'64',k:'store',tone:'cream',icon:'store'},
  b5:{x:555,y:20,label:'0',sub:'32',k:'store',tone:'cream',icon:'store'},
  b4:{x:705,y:-65,label:'0',sub:'16',k:'store',tone:'cream',icon:'store'},
  b3:{x:255,y:410,label:'1',sub:'8',k:'store',tone:'green',icon:'store'},
  b2:{x:405,y:325,label:'1',sub:'4',k:'store',tone:'green',icon:'store'},
  b1:{x:555,y:240,label:'0',sub:'2',k:'store',tone:'cream',icon:'store'},
  b0:{x:705,y:155,label:'1',sub:'1',k:'store',tone:'green',icon:'store'},
  vInt:{x:255,y:190,label:'int',sub:'4바이트 · 약 ±21억',k:'store',tone:'blue',icon:'chart'},
  vLng:{x:450,y:80,label:'long',sub:'8바이트 · 약 ±922경',k:'store',tone:'green',icon:'chart'},
  vDbl:{x:255,y:360,label:'double',sub:'8바이트 · 근사값',k:'store',tone:'amber',icon:'chart'},
  vStr:{x:450,y:300,label:'String',sub:'UTF-8 글자',k:'store',tone:'lav',icon:'chat'},
  db:{x:645,y:190,label:'주문 DB',k:'db'}
};
const LINKS=[['web','b7'],['b7','b6'],['b6','b5'],['b5','b4'],['web','b3'],['b3','b2'],['b2','b1'],['b1','b0'],
  ['web','vInt'],['vInt','vLng'],['vInt','db'],['vLng','db'],['web','vDbl'],['web','vStr'],['vStr','db']];
const BITS=['web','b7','b6','b5','b4','b3','b2','b1','b0'];
const S=[
 {note:['b0','비트 8개 = 1바이트'],t:'컴퓨터는 켜짐과 꺼짐만 알아요',tag:'비트',cap:'비트와 바이트',b:'컴퓨터 부품 안에서 신호는 전기가 <b>흐르거나(1) 안 흐르거나(0)</b> 둘 중 하나예요. 이 0 또는 1 하나를 <b>비트</b>라고 해요. 비트 8개를 묶으면 <b>바이트</b>가 되고, 1바이트는 2<sup>8</sup> = <b>256가지</b> 값을 담을 수 있어요.',i:'숫자도, 글자도, 사진도, 성준이 쓴 코드도 결국 컴퓨터 안에서는 모두 0과 1의 줄이에요. 차이는 <b>그 줄을 어떻게 읽기로 약속했느냐</b>뿐이에요.',show:BITS,
  flow:[['web','b7','q','재고 13'],['web','b3','q','재고 13']],c:['1바이트 = 8비트','–','–','–']},
 {note:['b3','8 + 4 + 0 + 1 = 13'],t:'2진수 읽는 법',tag:'2진수',cap:'2진수',b:'10진수는 자리마다 10배씩(1, 10, 100…) 커져요. <b>2진수</b>는 자리마다 <b>2배씩</b> 커져요. 오른쪽부터 1, 2, 4, 8, 16…이고, 1이 있는 자리의 값만 더하면 돼요.<pre>0000 1101\n= 8 + 4 + 1\n= 13</pre>',i:'반대로 13을 2진수로 바꾸려면 큰 자리부터 "넣을 수 있으면 1"을 적으면 돼요. 13에 8이 들어가니 1, 남은 5에 4가 들어가니 1, 남은 1에 2는 안 들어가니 0, 1은 들어가니 1 → <b>1101</b>.',show:BITS,
  flow:[],c:['1바이트 = 8비트','0000 1101 = 13','–','–']},
 {note:['b0','1101 → D'],t:'16진수: 2진수를 짧게 쓰는 법',tag:'16진수',cap:'16진수',b:'2진수는 너무 길어서 4자리씩 끊어 한 글자로 써요. 4비트는 0~15이니 0~9 다음에 A~F를 써요. 이게 <b>16진수</b>예요.<pre>0000 1101\n   0    D  → 0x0D</pre>개발하다 보면 자주 봐요. 색상 <code>#FF8800</code>, 메모리 주소 <code>0x7ffd…</code>, 해시값과 UUID가 모두 16진수예요.',i:'<code>#FF8800</code>은 빨강 FF(255), 초록 88(136), 파랑 00(0)이라는 3바이트예요. 16진수 2글자가 딱 1바이트라서 바이트를 보기 편해요.',show:BITS,
  flow:[],c:['1바이트 = 8비트','0000 1101 = 13','0x0D','–']},
 {note:['vInt','최대 2,147,483,647'],t:'숫자 칸에는 크기가 있어요',tag:'정수',cap:'정수의 크기',b:'자바의 <code>int</code>는 <b>4바이트(32비트)</b>예요. 맨 앞 1비트를 부호에 쓰기 때문에 담을 수 있는 범위가 정해져 있어요.<pre>int  -2,147,483,648\n   ~  2,147,483,647 (약 21억)</pre>',i:'재고, 나이, 수량처럼 21억을 넘지 않는 값에는 충분해요. 하지만 <b>누적 금액</b>이나 <b>조회 수 합계</b>처럼 계속 커지는 값은 금방 넘을 수 있어요.',show:['web','vInt'],
  flow:[['web','vInt','q','int total']],c:['4바이트','약 ±21억','–','–']},
 {note:['vInt','21억 + 1 → -21억'],t:'오버플로: 범위를 넘으면 뒤집혀요',tag:'위험',cap:'오버플로',b:'성준이 이번 달 매출 합계를 <code>int</code>로 계산했어요. 합계가 21억을 넘는 순간, 에러 없이 <b>음수</b>가 돼요.<pre>int total = 2_147_483_647;\ntotal += 1;\n// -2147483648</pre>자동차 주행 거리계가 99999 다음에 00000으로 돌아가는 것과 같아요.',i:'음수는 맨 앞 비트를 1로 쓰는 <b>2의 보수</b>로 표현해요. 그래서 가장 큰 양수(0111…1)에 1을 더하면 가장 작은 음수(1000…0)가 돼요. 예외가 나지 않아서 <b>조용히 틀린 값</b>이 DB에 들어가는 게 진짜 위험이에요.',show:['web','vInt','db'],
  flow:[['web','vInt','q','total += price'],['vInt','db','bad','-2,147,483,648원']],c:['4바이트','범위 넘침','조용히 틀림','–'],w:2},
 {note:['vLng','약 922경까지'],t:'커질 값은 처음부터 long으로',tag:'해결',cap:'long',b:'<code>long</code>은 8바이트라 약 922경(9.2 × 10<sup>18</sup>)까지 담아요. 금액 합계, id, 시간(밀리초)은 처음부터 <code>long</code>으로 둬요. DB도 같아요. MySQL <code>INT</code>는 약 21억, <code>BIGINT</code>는 8바이트예요.<pre>long total = 0L;\nMath.addExact(a, b); // 넘치면 예외</pre>',i:'<code>Math.addExact</code>는 넘칠 때 조용히 뒤집히는 대신 <b>예외</b>를 던져요. 틀린 값보다 실패가 낫다는 원칙이에요. 자동 증가 id를 <code>INT</code>로 만들었다가 21억 건에서 멈춘 서비스 사례도 실제로 있어요.',show:['web','vInt','vLng','db'],
  flow:[['vInt','vLng','ok','int → long'],['vLng','db','ok','BIGINT 저장']],c:['8바이트','약 ±922경','넘치면 예외','–'],good:0},
 {note:['vDbl','0.1 + 0.2 ≠ 0.3'],t:'실수는 근사값이에요',tag:'실수',cap:'부동소수점',b:'0.1은 2진수로 나누어떨어지지 않아서(1/3이 0.333…인 것처럼) <code>double</code>은 <b>가장 가까운 값</b>을 저장해요. 그래서 작은 오차가 생겨요.<pre>0.1 + 0.2 == 0.3  // false</pre>',i:'돈 계산에 <code>double</code>을 쓰면 안 되는 이유예요. 원 단위 정수(<code>long</code>)로 계산하거나, 소수가 필요하면 <code>BigDecimal</code>, DB는 <code>DECIMAL</code>을 써요.',show:['web','vDbl'],
  flow:[['web','vDbl','bad','0.1 + 0.2']],c:['8바이트','근사값','돈에는 ✕','BigDecimal · DECIMAL'],w:2},
 {note:['vStr','"성준" = 6바이트'],t:'글자도 숫자로 저장돼요',tag:'문자',cap:'문자와 UTF-8',b:'글자는 약속된 번호표로 저장해요. 지금은 거의 모든 곳이 <b>UTF-8</b>을 써요. 영어·숫자는 1바이트, 한글은 <b>3바이트</b>, 이모지는 4바이트예요.<pre>"A"    → 41             (1바이트)\n"성준" → EC 84 B1 EC A4 80 (6)</pre>',i:'MySQL <code>VARCHAR(10)</code>은 글자 수, 바이트 제한은 따로 있어서 헷갈리기 쉬워요. 이모지를 저장하려면 MySQL에서 <code>utf8mb4</code>를 써야 해요(MySQL 8.0부터 기본값이에요). 글자가 <b>깨져 보이면</b> 저장할 때와 읽을 때 약속(인코딩)이 다른 거예요.',show:['web','vStr','db'],
  flow:[['web','vStr','q','"성준"'],['vStr','db','ok','6바이트 저장']],c:['1~4바이트','UTF-8','글자 깨짐 = 인코딩 불일치','utf8mb4'],good:1}
];
const LEARN=[['비트와 바이트',0],['2진수 읽고 바꾸기',1],['16진수',2],['정수 범위와 오버플로',4],['long과 BIGINT',5],['부동소수점 오차',6],['UTF-8 문자 인코딩',7]];
