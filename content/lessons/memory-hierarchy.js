const N={
  web:{x:150,y:340,label:'성준의 코드',k:'laptop'},
  core:{x:150,y:340,label:'CPU 코어',sub:'레지스터 · L1 캐시',k:'server',tone:'orange',icon:'bolt'},
  cache:{x:325,y:240,label:'L2 · L3 캐시',sub:'CPU 안 · 수 MB',k:'store',tone:'amber',icon:'store'},
  ram:{x:500,y:140,label:'RAM',sub:'수십 GB',k:'store',tone:'lav',icon:'store'},
  ssd:{x:675,y:240,label:'SSD',sub:'수 TB',k:'store',tone:'cream',icon:'db'},
  net:{x:850,y:340,label:'다른 서버',sub:'네트워크 너머',k:'server',tone:'blue',icon:'globe'},
  srv:{x:150,y:300,label:'주문 서버',sub:'힙 안 로컬 캐시',k:'server',tone:'blue',icon:'server'},
  rds:{x:345,y:190,label:'Redis',sub:'메모리 · 같은 망',k:'redis'},
  pdb:{x:345,y:410,label:'주문 DB',k:'db'},
  ext:{x:540,y:300,label:'외부 API',sub:'다른 회사 서버',k:'server',tone:'lav',icon:'api'}
};
const LINKS=[['core','cache'],['cache','ram'],['ram','ssd'],['ssd','net'],['srv','rds'],['srv','pdb'],['srv','ext']];
const H=['core','cache','ram','ssd','net'];
const S=[
 {note:['ram','멀수록 크고 느림'],t:'가까울수록 빠르고, 멀수록 커요',tag:'계층',cap:'메모리 계층',b:'CPU가 데이터를 가져올 수 있는 곳은 여러 층으로 나뉘어 있어요. CPU에 <b>가까울수록 빠르지만 작고 비싸고</b>, 멀수록 크고 싸지만 느려요.<pre>레지스터 → L1 → L2·L3\n→ RAM → SSD → 네트워크</pre>',i:'빠르고 크고 싼 저장장치는 없어서, 컴퓨터는 <b>자주 쓰는 것만 가까운 곳에 복사해 두는</b> 방법을 써요. 이게 캐시예요.',show:H,
  flow:[['core','cache','q','없으면'],['cache','ram','q','없으면'],['ram','ssd','q','없으면'],['ssd','net','q','없으면']],c:['6개 층','–','–','–']},
 {note:['core','약 1ns · 수십 KB'],t:'CPU 바로 옆: 레지스터와 L1',tag:'캐시',cap:'L1 캐시',b:'<b>레지스터</b>는 CPU가 지금 계산 중인 값을 담는 칸이고, <b>L1 캐시</b>는 코어 바로 옆의 작은 메모리예요. 1ns(10억분의 1초) 안팎이면 가져와요. 대신 크기는 코어마다 수십 KB예요.',i:'L2, L3로 갈수록 몇 배씩 커지고 몇 배씩 느려져요. 모두 CPU 칩 <b>안에</b> 있고, 프로그래머가 직접 고르지 않아도 하드웨어가 알아서 채워요.',show:['core','cache'],
  flow:[['core','cache','q','L1에 없음'],['cache','core','ok','약 4~40ns']],c:['6개 층','L1 약 1ns','–','–']},
 {note:['ram','약 100ns'],t:'RAM까지 가면 100배',tag:'RAM',cap:'RAM',b:'캐시에 없으면 칩 밖의 <b>RAM</b>까지 가야 해요. 대략 100ns로 L1보다 약 <b>100배</b> 느려요. CPU가 100ns 동안 기다리면 명령어 수백 개를 실행할 시간을 그냥 버리는 거예요.',i:'CPU가 빨라도 데이터를 못 가져오면 멈춰 있어요. 그래서 "계산을 줄이는 것"만큼 "<b>멀리 가는 횟수를 줄이는 것</b>"이 중요해요.',show:['core','cache','ram'],
  flow:[['cache','ram','q','캐시에 없음'],['ram','cache','ok','약 100ns']],c:['6개 층','L1 약 1ns','RAM 약 100ns','–']},
 {note:['net','L1이 1초면 몇 년'],t:'사람 시간으로 바꿔 보면',tag:'비교',cap:'시간 감각',b:'L1에서 가져오는 시간을 <b>1초</b>로 늘려 보면 나머지는 이렇게 돼요(대략).<pre>L1 캐시         1초\nRAM             약 2분\nSSD 읽기        약 1~2일\n같은 데이터센터 약 6일\n서울↔미국 왕복  약 5년</pre>',i:'DB 쿼리 한 번, 외부 API 호출 한 번은 CPU 입장에서 <b>며칠~몇 년</b>을 기다리는 일이에요. 서버 성능 문제 대부분이 계산보다 I/O(디스크·네트워크)에서 나오는 이유예요.',show:H,
  flow:[['ram','ssd','wait','약 100µs'],['ssd','net','wait','0.5ms ~ 150ms']],c:['6개 층','L1 약 1ns','RAM 약 100ns','네트워크 ms 단위'],w:3},
 {note:['cache','64바이트씩 한꺼번에'],t:'캐시는 한 칸이 아니라 한 줄씩 가져와요',tag:'지역성',cap:'캐시 라인',b:'CPU가 RAM에서 값 하나를 읽을 때, 그 옆 데이터까지 <b>64바이트를 한꺼번에</b> 캐시로 가져와요. 이 묶음을 <b>캐시 라인</b>이라고 해요. 프로그램은 방금 쓴 것과 그 옆을 곧 다시 쓰는 경향(<b>지역성</b>)이 있어서 이게 잘 맞아요.',i:'배열(<code>int[]</code>, <code>ArrayList</code>)은 값이 메모리에 나란히 있어서 한 번 가져오면 다음 값들이 이미 캐시에 있어요. 연결 리스트는 노드가 흩어져 있어 매번 RAM까지 갈 수 있어요.',show:['core','cache','ram'],
  flow:[['ram','cache','ok','64바이트'],['cache','core','ok','다음 값은 이미 캐시에']],c:['6개 층','캐시 라인 64B','배열이 유리','–'],good:2},
 {note:['cache','순서만 바꿔도 몇 배'],t:'같은 계산, 다른 속도',tag:'실험',cap:'순회 순서',b:'2차원 배열의 합을 구하는 두 코드는 결과가 같아요. 하지만 메모리에 놓인 순서대로 읽느냐에 따라 속도가 <b>몇 배</b> 차이 나요.<pre>// 빠름: 한 줄씩(행 우선)\nfor (i…) for (j…) sum += a[i][j];\n// 느림: 세로로 건너뛰며\nfor (j…) for (i…) sum += a[i][j];</pre>',i:'자바의 2차원 배열은 행(<code>a[i]</code>)마다 값이 나란히 있어요. 세로로 읽으면 값마다 다른 캐시 라인을 가져와야 해서 캐시가 계속 비어요(캐시 미스). Big-O는 둘 다 O(n²)인데 실제 시간이 다른 이유예요.',show:['core','cache','ram'],
  flow:[['ram','cache','bad','캐시 미스 반복'],['cache','core','ok','행 우선이면 적중']],c:['6개 층','캐시 라인 64B','배열이 유리','읽는 순서가 중요'],w:3},
 {note:['srv','ns ~ 수백 ms'],t:'서버 설계도 똑같은 원리예요',tag:'응용',cap:'서버의 계층',b:'서버 개발자가 다루는 저장소도 같은 계층을 이뤄요.<pre>서버 힙(로컬 캐시)  나노초\nRedis(같은 망)      약 1ms\nDB(디스크·쿼리)    수 ms ~\n외부 API           수백 ms</pre>자주 읽는 상품 정보를 Redis에 두는 것은 CPU가 L1에 복사해 두는 것과 같은 생각이에요.',i:'계층이 하나 늘 때마다 <b>복사본이 원본과 달라질 수 있는 문제</b>(캐시 무효화)도 함께 생겨요. 캐시 레슨(Cache-Aside)과 LRU 캐시 레슨에서 이어져요.',show:['srv','rds','pdb','ext'],
  flow:[['srv','rds','ok','약 1ms'],['srv','pdb','q','수 ms'],['srv','ext','wait','수백 ms']],c:['로컬 · Redis · DB · API','가까울수록 빠름','복사본 관리 필요','–'],good:1},
 {note:['ram','자주 쓰는 걸 가까이'],t:'정리',tag:'정리',cap:'정리',b:'<pre>층        크기     대략 시간\nL1 캐시   수십 KB  1ns\nL2·L3     수 MB    4~40ns\nRAM       수십 GB  100ns\nSSD       수 TB    100µs\n네트워크  무한대   0.5~150ms</pre>',i:'빠르게 만드는 방법은 결국 두 가지예요. <b>멀리 가는 횟수를 줄이기</b>(캐시, 묶어서 한 번에 조회, N+1 없애기)와 <b>가까운 곳에 나란히 두기</b>(배열, 지역성).',show:H,
  flow:[['core','cache','ok','적중'],['cache','ram','q','미스'],['ram','ssd','wait','더 멀리'],['ssd','net','wait','더 멀리']],c:['6개 층','가까울수록 빠름','지역성','횟수 줄이기'],good:3}
];
const LEARN=[['메모리 계층 구조',0],['L1·L2·L3 캐시',1],['RAM까지의 거리',2],['계층별 시간 감각',3],['캐시 라인과 지역성',4],['읽는 순서와 캐시 미스',5],['서버 설계와의 연결',6]];
