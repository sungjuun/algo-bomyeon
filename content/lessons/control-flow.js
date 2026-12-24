const N={
  web:{x:60,y:250,label:'주문 처리',sub:'위에서 아래로',k:'laptop'},
  cond:{x:235,y:149,label:'if 재고 > 0 ?',sub:'참 · 거짓',k:'server',tone:'amber',icon:'split'},
  yes:{x:410,y:48,label:'주문 완료',sub:'참일 때',k:'store',tone:'green',icon:'store'},
  no:{x:410,y:250,label:'품절 안내',sub:'거짓일 때',k:'store',tone:'red',icon:'chat'},
  loop:{x:235,y:351,label:'for 장바구니',sub:'상품마다 반복',k:'server',tone:'lav',icon:'queue'},
  sum:{x:410,y:452,label:'합계',sub:'sum',k:'store',tone:'blue',icon:'chart'}
};
const LINKS=[['web','cond'],['cond','yes'],['cond','no'],['web','loop'],['loop','sum']];
const S=[
 {note:['web','늘 같은 길만?'],t:'프로그램은 위에서 아래로 흘러요',tag:'시작',cap:'흐름',b:'지금까지의 코드는 첫 줄부터 마지막 줄까지 <b>순서대로 한 번씩</b> 실행됐어요. 하지만 실제 주문 처리는 그렇게 단순하지 않아요. 재고가 있으면 주문을 받고 <b>없으면 품절 안내</b>를 해야 하고, 장바구니 상품이 몇 개든 <b>하나씩 모두</b> 계산해야 해요.',i:'코드의 실행 순서를 바꾸는 두 가지 도구가 있어요. 길을 고르는 <b>조건문</b>, 같은 일을 되풀이하는 <b>반복문</b>이에요.',show:['web','cond','loop'],
  flow:[['web','cond','q','갈림길'],['web','loop','q','되풀이']],c:['순서대로','조건','반복','–']},
 {note:['cond','5 > 0 → 참'],t:'if: 조건이 참일 때만 실행',tag:'조건문',cap:'if',b:'<code>if</code> 뒤 괄호 안의 조건이 <b>참(true)</b>이면 중괄호 안을 실행해요.<pre>int stock = 5;\nif (stock > 0) {\n  System.out.println("주문 완료");\n  stock = stock - 1;\n}</pre>재고가 5라서 <code>stock > 0</code>은 참이에요. 주문 완료를 출력하고 재고를 1 줄여요.',i:'조건은 결국 <code>true</code> 아니면 <code>false</code>, 즉 <b>boolean</b> 값이 돼요.',show:['web','cond','yes'],
  flow:[['web','cond','q','stock = 5'],['cond','yes','ok','참 → 실행']],c:['stock = 5','5 > 0','참','주문 완료'],good:3},
 {note:['cond','0 > 0 → 거짓'],t:'else: 아니면 다른 길로',tag:'조건문',cap:'else',b:'조건이 거짓일 때 할 일은 <code>else</code>에 적어요.<pre>if (stock > 0) {\n  System.out.println("주문 완료");\n} else {\n  System.out.println("품절이에요");\n}</pre>조건을 만들 때 쓰는 비교: <code>==</code> 같다, <code>!=</code> 다르다, <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code>. 여러 조건 묶기: <code>&amp;&amp;</code> 그리고, <code>||</code> 또는.',i:'두 길 중 <b>정확히 하나만</b> 실행돼요. 둘 다 실행되거나 둘 다 건너뛰는 일은 없어요.',show:['web','cond','yes','no'],
  flow:[['web','cond','q','stock = 0'],['cond','no','bad','거짓 → else']],c:['stock = 0','0 > 0','거짓','품절 안내'],w:2},
 {note:['cond','위에서부터 처음 맞는 것만'],t:'else if: 갈림길이 여러 개일 때',tag:'조건문',cap:'else if',b:'회원 등급에 따라 할인율이 달라요.<pre>if (grade.equals("VIP")) {\n  rate = 10;\n} else if (grade.equals("GOLD")) {\n  rate = 5;\n} else {\n  rate = 0;\n}</pre>위에서부터 차례로 검사하고, <b>처음으로 참인 곳 하나만</b> 실행한 뒤 빠져나와요.',i:'순서가 중요해요. "구매 금액 1만 원 이상"을 "5만 원 이상"보다 먼저 검사하면 5만 원 손님도 1만 원 혜택을 받아요. 좁은 조건을 먼저 둬요.',show:['web','cond','yes','no'],
  flow:[['web','cond','q','grade = GOLD'],['cond','cond','q','VIP? 아니오'],['cond','yes','ok','GOLD? 예 → 5%']],c:['VIP?','GOLD?','첫 번째 참만','좁은 조건 먼저']},
 {note:['loop','3번 반복'],t:'for: 정해진 만큼 되풀이',tag:'반복문',cap:'for',b:'장바구니에 상품이 3개 있어요. 하나씩 가격을 더해 합계를 구해요.<pre>int[] prices = {3000, 4500, 2000};\nint sum = 0;\nfor (int p : prices) {\n  sum = sum + p;\n}\n// sum = 9500</pre>상품이 3개든 300개든 <b>코드는 그대로</b>예요. 반복문이 개수만큼 알아서 되풀이해요.',i:'반복할 때마다 <code>p</code>에 다음 가격(3000 → 4500 → 2000)이 들어오고, <code>sum</code>은 0 → 3000 → 7500 → 9500으로 커져요.',show:['web','loop','sum'],
  flow:[['web','loop','q','상품 3개'],['loop','sum','ok','+3000'],['loop','sum','ok','+4500'],['loop','sum','ok','+2000']],c:['상품 3개','하나씩 꺼냄','sum에 더함','9500'],good:3},
 {note:['loop','성공할 때까지 최대 3번'],t:'while: 조건이 참인 동안 되풀이',tag:'반복문',cap:'while',b:'몇 번 반복할지 미리 모를 땐 <code>while</code>을 써요. 결제가 실패하면 최대 3번까지 다시 시도해요.<pre>int tries = 0;\nboolean ok = false;\nwhile (!ok && tries < 3) {\n  ok = pay();\n  tries = tries + 1;\n}</pre>',i:'매번 반복하기 전에 조건을 검사해서, 거짓이 되면 멈춰요. 성공하거나(<code>ok</code>가 참) 3번을 채우면 끝나요.',show:['web','loop'],
  flow:[['loop','loop','bad','1번째 실패'],['loop','loop','bad','2번째 실패'],['loop','web','ok','3번째 성공 → 멈춤']],c:['조건 검사','실패 → 다시','성공 → 멈춤','최대 3번']},
 {note:['loop','끝나지 않아요'],t:'무한 반복: 멈추는 조건을 빠뜨리면',tag:'주의',cap:'무한 반복',b:'위 코드에서 <code>tries = tries + 1;</code>을 빠뜨리면 어떻게 될까요? 결제가 계속 실패하면 <code>tries &lt; 3</code>이 영원히 참이라 <b>끝나지 않아요</b>. 결제 서버에 요청을 끝없이 다시 보내고, 프로그램은 멈춘 것처럼 보여요.',i:'반복문을 쓸 땐 "이 반복은 언제, 무엇 때문에 끝나지?"를 먼저 확인해요. 서버에서 무한 반복이 생기면 그 요청뿐 아니라 서버 전체가 느려져요.',show:['web','loop'],
  flow:[['loop','loop','bad','실패'],['loop','loop','bad','실패'],['loop','loop','bad','실패…']],c:['tries 증가 누락','조건 계속 참','끝나지 않음','끝없는 재시도'],w:3},
 {note:['loop','반복 안에 조건'],t:'정리: 조건과 반복을 섞어 쓰기',tag:'정리',cap:'정리',b:'실제 코드는 이 둘을 섞어요. 장바구니에서 <b>품절이 아닌 상품만</b> 합계를 내요.<pre>for (Item item : cart) {\n  if (item.stock() > 0) {\n    sum = sum + item.price();\n  }\n}</pre>',i:'어떤 복잡한 프로그램도 <b>순서, 조건, 반복</b> 세 가지 조합이에요. 다음 레슨에서는 이렇게 만든 코드를 이름 붙여 묶어 다시 쓰는 <b>함수</b>를 배워요.',show:['web','cond','yes','no','loop','sum'],
  flow:[['web','loop','q','상품마다'],['web','cond','q','재고 있나?'],['cond','yes','ok','더하기'],['cond','no','bad','건너뛰기'],['loop','sum','ok','합계']],c:['순서','조건','반복','조합'],good:3}
];
const LEARN=[['코드의 흐름 바꾸기',0],['if와 boolean 조건',1],['else와 비교 연산자',2],['else if의 순서',3],['for와 while',5],['무한 반복 피하기',6]];
