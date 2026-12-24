const N={
  web:{x:60,y:420,label:'성준의 코드',k:'laptop'},
  f5:{x:450,y:0,label:'ways(5)',sub:'5칸',k:'store',tone:'blue',icon:'gear'},
  f4:{x:255,y:110,label:'ways(4)',sub:'',k:'store',tone:'green',icon:'gear'},
  f3:{x:645,y:110,label:'ways(3)',sub:'',k:'store',tone:'green',icon:'gear'},
  f3b:{x:60,y:220,label:'ways(3)',sub:'또 계산',k:'store',tone:'coral',icon:'gear'},
  f2:{x:255,y:330,label:'ways(2)',sub:'',k:'store',tone:'amber',icon:'gear'},
  f2b:{x:645,y:330,label:'ways(2)',sub:'또 계산',k:'store',tone:'coral',icon:'gear'},
  f1:{x:840,y:220,label:'ways(1)',sub:'',k:'store',tone:'amber',icon:'gear'},
  memo:{x:450,y:220,label:'memo',sub:'계산한 답 저장',k:'store',tone:'lav',icon:'key'},
  t0:{x:255,y:310,label:'1',sub:'dp[0]',k:'store',tone:'cream',icon:'queue'},
  t1:{x:405,y:225,label:'1',sub:'dp[1]',k:'store',tone:'cream',icon:'queue'},
  t2:{x:555,y:140,label:'2',sub:'dp[2]',k:'store',tone:'green',icon:'queue'},
  t3:{x:705,y:55,label:'3',sub:'dp[3]',k:'store',tone:'green',icon:'queue'},
  t4:{x:855,y:-30,label:'5',sub:'dp[4]',k:'store',tone:'green',icon:'queue'},
  t5:{x:1005,y:-115,label:'8',sub:'dp[5]',k:'store',tone:'blue',icon:'queue'}
};
const LINKS=[['f5','f4'],['f5','f3'],['f4','f3b'],['f4','f2'],['f3','f2b'],['f3','f1'],['f3','memo'],['f3b','memo'],['f2b','memo'],
 ['web','t0'],['t0','t1'],['t1','t2'],['t2','t3'],['t3','t4'],['t4','t5']];
const TREE=['f5','f4','f3','f3b','f2','f2b','f1'], TAB=['web','t0','t1','t2','t3','t4','t5'];
const S=[
 {note:['f5','1칸 또는 2칸씩'],t:'계단을 오르는 방법은 몇 가지?',tag:'문제',cap:'문제',b:'성준이 계단을 한 번에 <b>1칸 또는 2칸</b>씩 올라요. 5칸을 오르는 방법은 몇 가지일까요? 마지막 걸음이 1칸이었거나 2칸이었으니 <code>ways(5) = ways(4) + ways(3)</code>. 재귀 레슨에서 본 모양이에요.',i:'큰 문제의 답을 <b>작은 문제의 답으로</b> 표현하는 식을 <b>점화식</b>이라고 해요. DP는 이 식을 세우는 데서 시작해요.',show:TREE,
  flow:[['f5','f4','q','마지막이 1칸'],['f5','f3','q','마지막이 2칸']],c:['ways(5)','–','재귀','점화식']},
 {note:['f3b','ways(3)을 두 번'],t:'같은 문제를 여러 번 풀어요',tag:'문제',cap:'겹치는 문제',b:'그대로 재귀로 풀면 ways(3)을 두 번, ways(2)를 세 번 계산해요. n이 1 늘 때마다 호출이 약 1.6배씩 늘어서 n = 40이면 <b>약 3억 번</b>을 불러요.',i:'같은 작은 문제가 반복해서 나오는 걸 <b>겹치는 부분 문제</b>라고 해요. DP가 필요하다는 신호예요.',show:TREE,
  flow:[['f4','f3b','bad','또 ways(3)'],['f3','f2b','bad','또 ways(2)']],c:['ways(40)','–','재귀','약 3억 번'],w:3},
 {note:['memo','ways(3) = 3 저장'],t:'한 번 푼 답은 적어 둬요: 메모이제이션',tag:'메모이제이션',cap:'메모이제이션',b:'답을 구할 때마다 <code>memo</code>에 적어 두고, 다시 물으면 계산하지 않고 꺼내 줘요.<pre>Map&lt;Integer, Long&gt; memo = new HashMap&lt;&gt;();\nlong ways(int n) {\n  if (n &lt;= 1) return 1;\n  if (memo.containsKey(n))\n    return memo.get(n);\n  long r = ways(n - 1) + ways(n - 2);\n  memo.put(n, r);\n  return r;\n}</pre>',i:'재귀 모양은 그대로 두고 저장만 더했어요. 위에서 아래로 내려가며 푸는 방식이라 <b>탑다운</b>이라고도 해요.',show:TREE.concat(['memo']),
  flow:[['f3','memo','ok','ways(3) = 3 저장'],['f3b','memo','q','ways(3) 있어?'],['memo','f3b','ok','3 (계산 생략)']],c:['ways(5)','O(n)','탑다운','memo'],good:1},
 {note:['memo','캐시와 같은 생각'],t:'호출 수가 n번으로 줄어요',tag:'복잡도',cap:'O(n)',b:'ways(0)부터 ways(n)까지 각각 <b>한 번씩만</b> 계산하니 O(n)이에요. n = 40이면 3억 번이던 호출이 80번 정도로 줄어요. 새로 계산하는 건 41번이고, 나머지는 memo에서 꺼내요.',i:'Cache-aside 레슨의 캐시와 같은 아이디어예요. "같은 질문엔 저장한 답을 준다". 다른 점은 DP의 저장은 한 번의 계산 안에서만 쓰고 버린다는 것이에요.',show:TREE.concat(['memo']),
  flow:[['f2b','memo','q','ways(2) 있어?'],['memo','f2b','ok','2']],c:['ways(40)','O(n)','탑다운','약 80번'],good:3},
 {note:['t2','dp[2] = dp[1] + dp[0]'],t:'아래부터 표를 채워요: 타뷸레이션',tag:'표 채우기',cap:'표 채우기',b:'반대로 <b>가장 작은 문제부터</b> 표에 채워 올라갈 수도 있어요. dp[0] = 1, dp[1] = 1에서 시작해 <code>dp[i] = dp[i-1] + dp[i-2]</code>.',i:'재귀가 없어서 호출 스택이 깊어질 걱정이 없어요. 아래에서 위로 쌓는 방식이라 <b>바텀업</b>이라고 해요.',show:TAB,
  flow:[['web','t0','q','dp[0] = 1'],['t0','t1','q','dp[1] = 1'],['t1','t2','ok','1 + 1 = 2']],c:['dp[2]','O(n)','바텀업','스택 걱정 없음'],good:2},
 {note:['t5','ways(5) = 8'],t:'끝까지 채우면 답',tag:'표 채우기',cap:'완성',b:'dp[3] = 3, dp[4] = 5, dp[5] = <b>8</b>. 5칸 계단을 오르는 방법은 8가지예요.<pre>long[] dp = new long[n + 1];\ndp[0] = dp[1] = 1;\nfor (int i = 2; i &lt;= n; i++)\n  dp[i] = dp[i - 1] + dp[i - 2];</pre>',i:'바로 앞 두 칸만 쓰니까 배열 대신 <b>변수 두 개</b>만 두면 메모리도 O(1)로 줄일 수 있어요.',show:TAB,
  flow:[['t2','t3','ok','3'],['t3','t4','ok','5'],['t4','t5','ok','8']],c:['dp[5]','O(n)','바텀업','답 8'],good:3},
 {note:['t3','상태·식·시작값·순서'],t:'DP 문제를 푸는 네 단계',tag:'방법',cap:'네 단계',b:'<b>① 상태 정의</b>: dp[i]가 무엇을 뜻하나 (i칸까지 가는 방법 수). <b>② 점화식</b>: 작은 답으로 dp[i] 만들기. <b>③ 시작값</b>: dp[0], dp[1]. <b>④ 채우는 순서</b>: 필요한 칸이 먼저 채워지게.',i:'DP가 통하려면 두 가지가 필요해요. <b>겹치는 부분 문제</b>(같은 계산이 반복)와 <b>최적 부분 구조</b>(작은 문제의 최선으로 큰 문제의 최선을 만들 수 있음).',show:TAB,
  flow:[['t1','t2','q',''],['t2','t3','ok','']],c:['상태','점화식','시작값','순서']},
 {note:['memo','계산 한 번, 저장, 재사용'],t:'정리',tag:'정리',cap:'정리',b:'<pre>탑다운   재귀 + memo, 필요한 것만 계산\n바텀업   표를 작은 것부터, 스택 걱정 없음\n복잡도   상태 수 × 상태당 계산\n신호     겹치는 부분 문제\n         최적 부분 구조</pre>',i:'"경우의 수", "최소 비용", "최대 이익"을 묻는데 완전 탐색이 너무 크다면 DP를 의심해 보세요. 다음 레슨에서 동전과 배낭 문제로 연습해요.',show:TREE.concat(['memo']),
  flow:[['f3','memo','ok',''],['memo','f3b','ok','']],c:['탑다운','바텀업','O(n)','상태부터 정의'],good:3}
];
const LEARN=[['점화식 세우기',0],['겹치는 부분 문제',1],['메모이제이션 (탑다운)',2],['O(2ⁿ)에서 O(n)으로',3],['표 채우기 (바텀업)',4],['DP를 푸는 네 단계',6]];
const CODE={lines:["ways(n):           // 그대로 재귀", "  if n <= 1: return 1", "  return ways(n-1) + ways(n-2)", "", "memo = {}", "ways(n):           // 메모 붙임", "  if n in memo: return memo[n]", "  memo[n] = ways(n-1) + ways(n-2)", "", "dp[0] = dp[1] = 1  // 표 채우기", "for i in 2 .. n: dp[i] = dp[i-1] + dp[i-2]"],
 at:[[1, 2, 3], [3], [6, 7, 8], [7, 8], [10, 11], [11], [], []],
 cnt:{"n = 5 계산": ["–", "호출 15번", "호출 9번", "호출 9번", "덧셈 4번", "덧셈 4번", "–", "–"]}};
