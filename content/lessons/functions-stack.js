const N={
  web:{x:60,y:310,label:'main()',sub:'프로그램 시작',k:'server',tone:'blue',icon:'server'},
  calc:{x:235,y:209,label:'calcTotal()',sub:'합계 계산',k:'server',tone:'green',icon:'gear'},
  disc:{x:410,y:108,label:'discount()',sub:'할인 적용',k:'server',tone:'amber',icon:'gear'},
  stack:{x:235,y:411,label:'호출 스택',sub:'실행 중인 함수들',k:'store',tone:'lav',icon:'queue'}
};
const LINKS=[['web','calc'],['calc','disc'],['web','stack']];
const S=[
 {note:['web','같은 계산이 세 군데'],t:'같은 코드를 여러 번 쓰고 있다면',tag:'시작',cap:'문제',b:'장바구니 화면, 주문 화면, 영수증 화면 세 곳에서 똑같이 "가격 × 수량에서 할인"을 계산하고 있어요. 할인 규칙이 바뀌면 세 곳을 다 고쳐야 하고, 한 곳을 빠뜨리면 화면마다 금액이 달라져요.',i:'자주 쓰는 코드는 <b>이름을 붙여 한곳에 묶어 두고</b>, 필요한 곳에서 그 이름을 불러 써요. 이 묶음이 <b>함수</b>예요(자바에서는 메서드라고 불러요).',show:['web'],
  flow:[['web','web','bad','복사한 계산 ×3']],c:['같은 코드 3곳','–','–','고칠 때 위험'],w:3},
 {note:['calc','입력 → 출력'],t:'함수: 입력을 받아 결과를 돌려주는 묶음',tag:'함수',cap:'함수',b:'<pre>int calcTotal(int price, int count) {\n  int total = price * count;\n  return total;\n}</pre>괄호 안의 <code>price</code>, <code>count</code>는 받는 값(<b>매개변수</b>), <code>return</code>은 돌려주는 값(<b>반환값</b>), 맨 앞의 <code>int</code>는 돌려주는 값의 자료형이에요.',i:'함수는 자판기와 비슷해요. 돈과 버튼(입력)을 넣으면 음료(출력)가 나와요. 안에서 어떻게 만드는지는 몰라도 쓸 수 있어요.',show:['calc'],
  flow:[['calc','calc','q','price · count 받기'],['calc','calc','ok','total 돌려주기']],c:['이름','매개변수','반환값','한곳에 묶음']},
 {note:['calc','3000, 2를 받음'],t:'호출: 함수에게 일을 시키기',tag:'호출',cap:'호출',b:'<pre>int t = calcTotal(3000, 2);</pre><code>main</code>이 <code>calcTotal</code>을 부르면 실행 흐름이 <b>함수 안으로 이동</b>해요. 3000은 price에, 2는 count에 들어가요. 함수가 <code>return 6000</code>을 만나면 부른 자리로 <b>돌아와서</b> t에 6000이 들어가요.',i:'세 화면 모두 <code>calcTotal(...)</code> 한 줄로 바뀌었어요. 규칙이 바뀌면 함수 하나만 고치면 돼요.',show:['web','calc'],
  flow:[['web','calc','q','calcTotal(3000, 2)'],['calc','web','ok','return 6000']],c:['main','calcTotal 호출','6000 반환','한곳만 고치면 됨'],good:3},
 {note:['disc','함수 안에서 또 호출'],t:'함수가 다른 함수를 부를 수 있어요',tag:'호출',cap:'중첩 호출',b:'할인 계산을 따로 떼어 냈어요.<pre>int calcTotal(int price, int count) {\n  int total = price * count;\n  return discount(total);\n}\nint discount(int amount) {\n  return amount * 90 / 100;\n}</pre><code>main</code> → <code>calcTotal</code> → <code>discount</code> 순서로 들어갔다가, 반대 순서로 돌아와요.',i:'큰 일을 작은 함수들로 나누면 각 함수가 짧아지고, 이름만 읽어도 무슨 일을 하는지 알 수 있어요.',show:['web','calc','disc'],
  flow:[['web','calc','q','calcTotal(3000, 2)'],['calc','disc','q','discount(6000)'],['disc','calc','ok','5400'],['calc','web','ok','5400']],c:['main','calcTotal','discount','5400'],good:3},
 {note:['stack','3칸 쌓임'],t:'호출 스택: 어디로 돌아갈지 기억하는 곳',tag:'호출 스택',cap:'호출 스택',b:'함수를 부를 때마다 컴퓨터는 <b>호출 스택</b>에 칸을 하나 쌓아요. 칸에는 그 함수의 변수와 "끝나면 돌아갈 곳"이 적혀 있어요.<pre>| discount   |  ← 지금 실행 중\n| calcTotal  |\n| main       |</pre>함수가 끝나면 맨 위 칸을 빼고, 그 아래 함수가 이어서 실행돼요.',i:'<b>나중에 들어간 것이 먼저 나와요</b>(LIFO). 1단계 "스택과 큐" 레슨의 그 스택이에요.',show:['web','calc','disc','stack'],
  flow:[['web','stack','q','main 쌓기'],['calc','stack','q','calcTotal 쌓기'],['disc','stack','q','discount 쌓기'],['stack','calc','ok','discount 빼기']],c:['main','+ calcTotal','+ discount','나중 것이 먼저'],good:3},
 {note:['calc','total은 여기서만'],t:'지역 변수는 자기 칸에만 있어요',tag:'지역 변수',cap:'지역 변수',b:'<code>calcTotal</code> 안에서 만든 <code>total</code>은 그 함수의 칸에만 있어요. <code>main</code>에서 <code>total</code>을 쓰려고 하면 "그런 변수 없음" 오류가 나요. 그리고 함수가 끝나 칸이 빠지면 <b>함께 사라져요</b>.',i:'그래서 함수끼리는 <b>매개변수와 반환값으로만</b> 값을 주고받아요. 덕분에 다른 함수가 내 변수를 몰래 바꾸는 일이 없어요.',show:['web','calc','stack'],
  flow:[['web','calc','bad','total 보여 줘'],['calc','web','ok','return 값만 전달']],c:['calcTotal의 total','밖에서 안 보임','끝나면 사라짐','반환값으로 전달']},
 {note:['stack','스택 트레이스'],t:'오류가 나면 스택이 보여요',tag:'디버깅',cap:'스택 트레이스',b:'예를 들어 할인 계산을 <code>amount * 90 / rate</code>로 바꿨는데 rate에 0이 들어오면 <code>discount</code>에서 오류가 나요. 그러면 자바는 그 순간의 호출 스택을 출력해요.<pre>ArithmeticException: / by zero\n  at Shop.discount(Shop.java:12)\n  at Shop.calcTotal(Shop.java:7)\n  at Shop.main(Shop.java:3)</pre><b>맨 윗줄</b>이 실제로 오류가 난 곳(12번째 줄), 아래로 갈수록 그곳까지 어떻게 왔는지예요.',i:'이걸 <b>스택 트레이스</b>라고 해요. 오류가 나면 겁먹지 말고 맨 위의 오류 이름과 내 코드의 첫 줄부터 읽어요.',show:['web','calc','disc','stack'],
  flow:[['disc','disc','bad','0으로 나눔'],['disc','stack','bad','스택 출력']],c:['오류 이름','맨 위: 발생 위치','아래: 호출 경로','위에서부터 읽기'],w:0},
 {note:['calc','한 가지 일, 좋은 이름'],t:'정리: 좋은 함수',tag:'정리',cap:'정리',b:'<b>함수</b>: 이름 붙은 코드 묶음, 입력(매개변수) → 출력(반환값). <b>호출</b>: 흐름이 함수로 갔다가 돌아옴. <b>호출 스택</b>: 실행 중인 함수들이 쌓이는 곳. 좋은 함수는 <b>한 가지 일</b>만 하고, <b>이름이 하는 일을 설명</b>하고, 짧아요.',i:'함수가 자기 자신을 부르면 <b>재귀</b>가 돼요(알고리즘 "재귀와 분할 정복" 레슨). 다음은 코드를 쓰는 도구, <b>터미널</b>로 넘어가요.',show:['web','calc','disc','stack'],
  flow:[['web','calc','q',''],['calc','disc','q',''],['disc','calc','ok',''],['calc','web','ok','']],c:['함수','호출','스택','한 가지 일'],good:3}
];
const LEARN=[['함수가 필요한 이유',0],['매개변수와 반환값',1],['호출하고 돌아오기',2],['호출 스택',4],['지역 변수의 범위',5],['스택 트레이스 읽기',6]];
