const N={
  web:{x:60,y:300,label:'Main.java',sub:'성준의 코드',k:'laptop'},
  ram:{x:235,y:199,label:'메모리',sub:'변수 상자들이 사는 곳',k:'store',tone:'cream',icon:'store'},
  price:{x:410,y:98,label:'price',sub:'int · 3000',k:'store',tone:'amber',icon:'store'},
  count:{x:410,y:300,label:'count',sub:'int · 2',k:'store',tone:'amber',icon:'store'},
  name:{x:235,y:401,label:'name',sub:'String · "성준"',k:'store',tone:'blue',icon:'user'},
  total:{x:585,y:199,label:'total',sub:'int · 6000',k:'store',tone:'green',icon:'chart'}
};
const LINKS=[['web','ram'],['ram','price'],['ram','count'],['ram','name'],['price','total'],['count','total']];
const S=[
 {note:['web','값을 기억해야 해요'],t:'계산하려면 값을 기억해야 해요',tag:'시작',cap:'왜 변수',b:'카페 주문 프로그램을 만든다고 해요. 아메리카노 3000원을 2잔 주문하면 합계는 6000원이에요. 사람은 머릿속에 숫자를 기억하면서 계산하지만, 프로그램은 값을 <b>어딘가에 넣어 두고 이름으로 꺼내 써야</b> 해요.',i:'그 "어딘가"가 메모리(RAM)이고, 이름 붙은 칸이 <b>변수</b>예요.',show:['web','ram'],
  flow:[['web','ram','q','값 기억해 줘']],c:['3000원','2잔','?','–']},
 {note:['price','이름표: price'],t:'변수: 이름표가 붙은 상자',tag:'변수',cap:'변수',b:'변수를 만들 때는 <b>상자의 종류, 이름, 처음 넣을 값</b>을 적어요.<pre>int price = 3000;</pre>"정수(int)를 담는 상자를 하나 만들고, 이름은 price, 안에 3000을 넣어라"라는 뜻이에요. 이후 코드에서 <code>price</code>라고 쓰면 상자 안의 3000을 꺼내 써요.',i:'이름은 <b>안에 든 값이 무엇인지</b> 알 수 있게 지어요. <code>a</code>, <code>x</code>보다 <code>price</code>, <code>orderCount</code>가 읽기 좋아요.',show:['web','ram','price'],
  flow:[['web','ram','q','int price = 3000'],['ram','price','ok','3000']],c:['price','3000','–','–']},
 {note:['price','3000 → 3500'],t:'값 바꾸기: =는 "넣는다"예요',tag:'대입',cap:'대입',b:'가격이 올랐어요.<pre>price = 3500;</pre>이미 있는 상자에 새 값을 넣으면 <b>이전 값 3000은 사라지고</b> 3500이 들어가요. 여기서 <code>=</code>는 수학의 "같다"가 아니라 <b>"오른쪽 값을 왼쪽 상자에 넣는다"</b>는 뜻이에요. 그래서 이런 코드도 돼요.<pre>count = count + 1; // 2 → 3</pre>',i:'"같은가?"를 비교할 때는 <code>==</code>를 써요. <code>=</code>와 <code>==</code>를 헷갈리는 건 처음 배울 때 가장 흔한 실수예요.',show:['web','ram','price'],
  flow:[['web','ram','q','price = 3500'],['ram','price','ok','3500 (3000은 사라짐)']],c:['price','3500','이전 값 사라짐','= 는 넣기']},
 {note:['name','글자는 String 상자'],t:'자료형: 상자마다 담을 수 있는 것이 달라요',tag:'자료형',cap:'자료형',b:'상자에는 종류(<b>자료형</b>)가 있어요.<pre>int     count   = 2;      // 정수\ndouble  rate    = 0.1;    // 소수\nboolean isMember = true;  // 참/거짓\nString  name    = "성준"; // 글자</pre>정수 상자에 글자를 넣으려고 하면 실행하기 전에 오류가 나요.<pre>int count = "두 잔"; // 컴파일 에러</pre>',i:'자바처럼 자료형을 미리 정하는 언어는 실수를 일찍 잡아 줘요. 파이썬처럼 정하지 않는 언어는 쓰기 편하지만, 잘못된 값이 들어가도 실행해 봐야 알아요.',show:['web','ram','price','count','name'],
  flow:[['ram','count','ok','int 2'],['ram','name','ok','String "성준"'],['web','ram','bad','int ← "두 잔"']],c:['int','double · boolean','String','안 맞으면 오류'],w:3},
 {note:['total','3000 × 2 = 6000'],t:'계산해서 다른 상자에 넣기',tag:'계산',cap:'계산',b:'이제 합계를 구해요.<pre>int total = price * count;</pre>컴퓨터는 <b>오른쪽을 먼저</b> 계산해요. price에서 3000, count에서 2를 꺼내 곱하고(6000), 그 결과를 새 상자 total에 넣어요. <code>+</code> <code>-</code> <code>*</code> <code>/</code> <code>%</code>(나머지)를 쓸 수 있어요.',i:'price와 count 상자의 값은 꺼내 쓰기만 했으니 그대로 남아 있어요.',show:['ram','price','count','total'],
  flow:[['price','total','q','3000'],['count','total','q','2'],['total','total','ok','6000']],c:['3000','× 2','= 6000','원래 값 그대로'],good:2},
 {note:['name','"주문자: " + name'],t:'글자 이어 붙이기',tag:'문자열',cap:'문자열',b:'글자(<b>문자열</b>)는 큰따옴표로 감싸요. 문자열에 <code>+</code>를 쓰면 더하기가 아니라 <b>이어 붙이기</b>가 돼요.<pre>String msg = "주문자: " + name\n           + ", 합계: " + total + "원";\n// 주문자: 성준, 합계: 6000원</pre>',i:'주의: <code>"1" + 1</code>은 2가 아니라 <code>"11"</code>이에요. 한쪽이 문자열이면 나머지도 글자로 바뀌어 이어 붙어요.',show:['ram','name','total'],
  flow:[['ram','name','q','name 꺼내기'],['total','ram','q','total 꺼내기'],['ram','ram','ok','"주문자: 성준, 합계: 6000원"']],c:['"주문자: "','+ name','+ total','이어 붙이기']},
 {note:['total','7 / 2 = 3 ?'],t:'처음에 자주 하는 실수',tag:'주의',cap:'실수',b:'<b>정수끼리 나누면 소수점이 버려져요.</b><pre>int avg = 7 / 2;      // 3 (3.5 아님)\ndouble a = 7 / 2.0;   // 3.5</pre><b>소수는 조금씩 틀려요.</b><pre>0.1 + 0.2  // 0.30000000000000004</pre>컴퓨터가 소수를 2진수로 저장하면서 아주 작은 오차가 생겨요.',i:'돈 계산에 <code>double</code>을 쓰면 1원씩 어긋날 수 있어요. 돈은 원 단위 정수로 다뤄요. 이유는 1단계 "0과 1로 표현하기" 레슨에서 자세히 봐요.',show:['total'],
  flow:[['total','total','q','7 / 2'],['total','total','bad','3']],c:['정수 ÷ 정수','소수점 버림','0.1 + 0.2','돈은 정수로'],w:1},
 {note:['ram','이름 · 종류 · 값'],t:'정리',tag:'정리',cap:'정리',b:'<b>변수</b>: 이름 붙은 상자. <b>자료형</b>: 상자에 담을 수 있는 값의 종류. <b>=</b>: 오른쪽 값을 왼쪽 상자에 넣기. 바뀌면 안 되는 값은 <code>final</code>을 붙여 상수로 만들어요.<pre>final int MAX_COUNT = 10;</pre>',i:'다음 레슨에서는 이 값들을 보고 <b>"재고가 있으면 주문, 없으면 품절"</b>처럼 프로그램이 스스로 갈 길을 고르는 방법을 배워요.',show:['web','ram','price','count','name','total'],
  flow:[['web','ram','q',''],['ram','price','ok',''],['ram','count','ok',''],['price','total','q',''],['count','total','q','']],c:['변수','자료형','대입','상수 final'],good:0}
];
const LEARN=[['변수는 이름 붙은 상자',1],['=는 넣기',2],['자료형',3],['계산과 대입',4],['문자열 이어 붙이기',5],['정수 나눗셈과 소수 오차',6]];
