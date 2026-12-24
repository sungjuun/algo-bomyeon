const N={
  web:{x:450,y:0,label:'코드',k:'laptop'},
  r:{x:450,y:0,label:'시작',sub:'0원',k:'store',tone:'blue',icon:'gear'},
  a1:{x:255,y:110,label:'A 씀',sub:'6천원',k:'store',tone:'green',icon:'key'},
  a0:{x:645,y:110,label:'A 안 씀',sub:'0원',k:'store',tone:'cream',icon:'key'},
  ab1:{x:60,y:220,label:'A + B',sub:'1만원 ✓',k:'store',tone:'green',icon:'key'},
  ab0:{x:255,y:330,label:'A만',sub:'6천원',k:'store',tone:'cream',icon:'key'},
  b1:{x:645,y:330,label:'B 씀',sub:'4천원',k:'store',tone:'cream',icon:'key'},
  b0:{x:840,y:220,label:'B 안 씀',sub:'0원',k:'store',tone:'cream',icon:'key'},
  abc:{x:-135,y:330,label:'A + B + C',sub:'1만 3천원',k:'store',tone:'red',icon:'key'},
  ac:{x:255,y:550,label:'A + C',sub:'9천원',k:'store',tone:'cream',icon:'key'},
  bc:{x:645,y:550,label:'B + C',sub:'7천원',k:'store',tone:'cream',icon:'key'},
  p0:{x:450,y:0,label:'시작',sub:'가게 3곳',k:'store',tone:'blue',icon:'gear'},
  pa:{x:255,y:110,label:'빵집',sub:'1번째',k:'store',tone:'green',icon:'store'},
  pz:{x:645,y:110,label:'꽃집·카페',sub:'1번째 · 4가지 더',k:'store',tone:'cream',icon:'store'},
  pab:{x:60,y:220,label:'꽃집',sub:'빵집 → 꽃집',k:'store',tone:'green',icon:'store'},
  pac:{x:255,y:330,label:'카페',sub:'빵집 → 카페',k:'store',tone:'cream',icon:'store'},
  pabc:{x:-135,y:330,label:'카페',sub:'순서 하나 완성',k:'store',tone:'green',icon:'store'},
  pacb:{x:255,y:550,label:'꽃집',sub:'순서 하나 더',k:'store',tone:'green',icon:'store'}
};
const LINKS=[['r','a1'],['r','a0'],['a1','ab1'],['a1','ab0'],['a0','b1'],['a0','b0'],['ab1','abc'],['ab0','ac'],['b1','bc'],['p0','pa'],['p0','pz'],['pa','pab'],['pa','pac'],['pab','pabc'],['pac','pacb']];
const TR=['r','a1','a0','ab1','ab0','b1','b0'], ALL=TR.concat(['abc','ac','bc']);
const S=[
 {note:['r','쿠폰 A 6천 · B 4천 · C 3천'],t:'정확히 1만원을 맞추는 쿠폰 조합',tag:'문제',cap:'문제',b:'성준에게 할인 쿠폰 A(6천원), B(4천원), C(3천원)가 있어요. 이벤트 규칙상 할인 합계가 <b>정확히 1만원</b>이어야 해요. 어떤 쿠폰을 쓰면 될까요?',i:'쿠폰마다 "쓴다 / 안 쓴다" 두 가지라 조합은 2³ = 8가지. 쿠폰이 30장이면 10억 가지가 넘어요. 모든 경우를 <b>체계적으로</b> 보되, 가망 없는 길은 일찍 접는 방법이 <b>백트래킹</b>이에요.',show:TR,
  flow:[],c:['–','0원','–','2ⁿ가지']},
 {note:['a1','쓴다 / 안 쓴다'],t:'선택을 트리로 그려요',tag:'선택 트리',cap:'선택 트리',b:'첫 줄은 쿠폰 A를 쓸지, 둘째 줄은 B를 쓸지… 한 단계 내려갈 때마다 쿠폰 하나에 대한 결정을 해요. 맨 아래까지 가면 조합 하나가 완성돼요.',i:'부분집합 하나 = 트리의 경로 하나예요. 이 트리를 DFS로 훑으면 모든 조합을 빠짐없이 볼 수 있어요.',show:TR,
  flow:[['r','a1','q','A 씀'],['r','a0','q','A 안 씀']],c:['A','0원','–','–']},
 {note:['ab1','6천 + 4천 = 1만 ✓'],t:'한 길로 끝까지 내려가요',tag:'탐색',cap:'내려가기',b:'A를 쓰고(6천), B도 써요(1만). 남은 C는 안 쓰고 끝까지 가면 <b>합계가 정확히 1만원</b>, 조합 하나를 찾았어요.',i:'찾았다고 바로 끝낼지, 모든 답을 다 모을지는 문제에 따라 정해요.',show:TR,
  flow:[['r','a1','ok','6천'],['a1','ab1','ok','+4천 = 1만']],c:['A · B','1만원','A + B','찾음'],good:3},
 {note:['a1','B를 빼고 다른 길로'],t:'되돌아가요: 백트래킹',tag:'되돌리기',cap:'되돌리기',b:'다른 답도 찾으려면 방금 한 선택(B 씀)을 <b>취소하고</b> 한 단계 위로 돌아가 다른 선택(B 안 씀)을 해 봐요.<pre>void go(int i, int sum) {\n  if (i == n) {          // 끝까지 정함\n    if (sum == TARGET) found(picked);\n    return;\n  }\n  picked.add(c[i]);     // 고르기\n  go(i + 1, sum + c[i]);\n  picked.removeLast();  // 취소\n  go(i + 1, sum);       // 안 고르기\n}</pre>',i:'"고르기 → 더 들어가기 → 취소하기"가 백트래킹의 기본 리듬이에요. 취소를 빼먹으면 이전 선택이 다음 경로에 섞여요.',show:TR,
  flow:[['ab1','a1','wait','B 취소'],['a1','ab0','q','B 안 씀']],c:['A','6천원','A + B','취소 후 다른 길']},
 {note:['abc','1만 3천 > 1만 → 중단'],t:'가망 없는 길은 일찍 접어요: 가지치기',tag:'가지치기',cap:'가지치기',b:'A + B에 C까지 더하면 1만 3천원으로 이미 1만원을 넘어요. 쿠폰은 할인을 더하기만 하니 <b>이 아래로는 답이 있을 수 없어요</b>. 더 내려가지 않고 바로 돌아와요.<pre>if (sum &gt; TARGET) return; // 가지치기</pre>',i:'가지치기가 백트래킹을 빠르게 만드는 핵심이에요. 쿠폰을 금액이 큰 순으로 정렬해 두면 넘치는 경로를 더 일찍 잘라 낼 수 있어요.',show:ALL,
  flow:[['ab1','abc','bad','1만 3천 > 1만'],['abc','ab1','wait','돌아감']],c:['A · B · C','1만 3천원','–','가지치기'],w:3},
 {note:['bc','7천원 · 답 아님'],t:'나머지 길도 확인',tag:'탐색',cap:'나머지',b:'A + C = 9천원, B + C = 7천원, B만 = 4천원… 모두 1만원이 아니에요. 답은 <b>A + B 하나</b>뿐이에요.',i:'가지치기가 없으면 모든 잎까지 2ⁿ개를 다 봐요. 잘 자르면 실제로 보는 경로는 훨씬 적어요. 그래도 최악은 지수 시간이라 n이 20~25 정도일 때 주로 써요.',show:ALL,
  flow:[['ab0','ac','q','9천'],['a0','b1','q','4천'],['b1','bc','q','7천']],c:['–','–','A + B','완료'],good:2},
 {note:[['pabc','빵집 → 꽃집 → 카페'],['pacb','빵집 → 카페 → 꽃집']],t:'순열: 순서까지 정하기',tag:'순열',cap:'순열',b:'"빵집, 꽃집, 카페를 어떤 순서로 들를까"처럼 <b>순서가 중요하면</b> 순열이에요. 3곳이면 3! = 6가지. 줄마다 "이번에 어디를 갈까"를 정하고, 이미 고른 곳을 다시 고르지 않게 <code>used</code> 배열로 표시해요.<pre>void perm(List&lt;String&gt; path) {\n  if (path.size() == n) {\n    use(path); return;\n  }\n  for (int i = 0; i &lt; n; i++) {\n    if (used[i]) continue;\n    used[i] = true; path.add(s[i]);\n    perm(path);\n    path.removeLast();\n    used[i] = false;\n  }\n}</pre>',i:'n!은 2ⁿ보다도 빨리 커져요(10! = 약 363만). 순열 백트래킹은 n이 10 안팎일 때 써요.',show:['p0','pa','pz','pab','pac','pabc','pacb'],
  flow:[['p0','pa','q','빵집'],['pa','pab','q','꽃집'],['pab','pabc','ok','카페 → 완성'],['pab','pa','wait','꽃집 취소'],['pa','pac','q','카페'],['pac','pacb','ok','꽃집 → 완성']],c:['순서','n!','used 표시','n ≤ 10'],w:1},
 {note:['r','고르기 · 들어가기 · 취소'],t:'정리',tag:'정리',cap:'정리',b:'<pre>백트래킹  모든 선택을 DFS로 훑기\n리듬      고르기 → 들어가기 → 취소\n가지치기  답이 없을 길은 일찍 중단\n부분집합  2ⁿ  (n ≤ 20~25)\n순열      n!  (n ≤ 10)</pre>',i:'"모든 조합/순서를 찾아라", n이 작다, 조건을 만족하는 경우를 구하라. 이 세 가지가 보이면 백트래킹을 떠올려요. 경우가 너무 많고 같은 계산이 반복되면 DP를 검토해요.',show:ALL,
  flow:[['r','a1','ok',''],['a1','ab1','ok','']],c:['DFS','2ⁿ · n!','가지치기','n이 작을 때'],good:2}
];
const LEARN=[['완전 탐색의 크기',0],['선택 트리',1],['고르기와 취소하기',3],['가지치기',4],['부분집합의 복잡도',5],['순열과 used 배열',6]];
const CODE={lines:["pick(i, sum, chosen):", "  if sum > 10000: return  // 가지치기", "  if i == len(coupons):", "    if sum == 10000: 답 += chosen", "    return", "  pick(i+1, sum+c[i], chosen+c[i])  // 씀", "  pick(i+1, sum, chosen)  // 안 씀"],
 at:[[], [1, 6, 7], [6, 3, 4], [7], [2], [3, 4, 5, 7], [], []],
 cnt:{"지금 합계": ["–", "0원", "1만원", "6천원", "1만 3천원", "–", "–", "–"], "찾은 답": ["0개", "0개", "1개", "1개", "1개", "1개", "–", "–"]}};
