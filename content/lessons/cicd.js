const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'개발 노트북',k:'laptop'},
  git:{x:380,y:110,label:'GitHub',sub:'코드 저장소',k:'server',tone:'lav',icon:'store'},
  ci:{x:590,y:110,label:'CI',sub:'빌드·테스트',k:'server',tone:'orange',icon:'gear'},
  stg:{x:470,y:360,label:'스테이징',sub:'미리보기 환경',k:'server',tone:'green',icon:'globe'},
  prod:{x:670,y:330,label:'운영',sub:'실제 사용자',k:'server'}
};
const LINKS=[['minji','web'],['web','git'],['git','ci'],['ci','stg'],['stg','prod']];
const S=[
 {t:'손으로 하는 배포',tag:'문제',cap:'수동 배포',b:'성준이 직접 빌드하고, 서버에 접속해 파일을 올리고, 재시작해요. 테스트를 깜빡하거나 다른 브랜치를 올리는 실수가 생기고, 금요일 밤 배포가 무서워져요.',i:'사람이 반복하는 절차는 언젠가 틀려요. 그래서 자동화해요.',show:['minji','web','prod'],flow:[['web','prod','bad','scp app.jar'],['prod','prod','bad','테스트 안 함…']],c:['수동','–','–','실수 위험'],w:3},
 {note:["ci","workflow: build.yml"],t:'push가 시작 버튼',tag:'CI',cap:'트리거',b:'성준이 코드를 GitHub에 <code>git push</code>하면, 그 이벤트를 신호로 CI(예: GitHub Actions)가 자동으로 작업을 시작해요. 무엇을 할지는 저장소 안의 워크플로 파일에 적혀 있어요.',i:'배포 절차도 코드처럼 저장소에 함께 버전 관리돼요.',show:['minji','web','git','ci'],flow:[['web','git','q','git push'],['git','ci','q','워크플로 시작']],c:['커밋 a1b2','실행 중','–','–']},
 {note:["ci","test 312개 ✓"],t:'빌드와 테스트',tag:'CI',cap:'검사',b:'CI는 깨끗한 환경에서 코드를 받아 빌드하고, 단위 테스트와 통합 테스트, 정적 분석을 돌려요. 모두 통과해야 다음 단계로 가요.',i:'"내 컴퓨터에서만 통과"를 막는 게 CI의 첫 번째 역할이에요.',show:['minji','web','git','ci'],flow:[['ci','ci','q','build'],['ci','ci','ok','test 312개 ✓']],c:['커밋 a1b2','테스트 통과','–','–'],good:1},
 {note:["ci","test 1개 실패 ✗"],t:'실패하면 거기서 멈춰요',tag:'CI',cap:'실패',b:'테스트 하나가 실패하면 파이프라인은 멈추고 성준에게 알림이 가요. 깨진 코드는 운영 근처에도 가지 못해요. 성준은 고쳐서 다시 push해요.',i:'빨리 실패하는 게 좋아요. 운영에서 발견하는 것보다 비용이 훨씬 작아요.',show:['minji','web','git','ci'],flow:[['ci','ci','bad','test 1개 실패'],['ci','web','bad','알림: 빌드 실패']],c:['커밋 c3d4','실패 · 중단','–','배포 안 됨'],w:1},
 {t:'이미지를 만들어 보관',tag:'CD',cap:'이미지',b:'통과한 코드는 Docker 이미지로 만들어 커밋 해시 태그(<code>app:a1b2</code>)를 붙여 레지스트리에 올려요. 이후 단계는 모두 이 <b>같은 이미지</b>를 써요.',i:'스테이징에서 검증한 바로 그 이미지가 운영에 가야 해요. 다시 빌드하지 않아요.',show:['minji','web','git','ci'],flow:[['ci','ci','ok','docker build · push']],c:['커밋 a1b2','이미지 준비','app:a1b2','–'],good:2,note:['ci','app:a1b2 → 레지스트리']},
 {t:'스테이징에서 미리 보기',tag:'CD',cap:'스테이징',b:'운영과 비슷하게 꾸민 스테이징 환경에 먼저 자동 배포해요. 실제 DB와 비슷한 데이터로 화면을 확인하고, 필요하면 자동 테스트를 한 번 더 돌려요.',i:'운영과 다를수록 스테이징의 의미가 줄어요. 설정만 다르고 구조는 같게 맞춰요.',show:['minji','web','git','ci','stg'],flow:[['ci','stg','ok','자동 배포'],['stg','stg','ok','헬스 체크 ✓'],['web','stg','q','화면 확인']],c:['커밋 a1b2','스테이징 배포','app:a1b2','검증 중']},
 {note:["prod","app:a1b2 실행 중"],t:'운영으로',tag:'CD',cap:'운영 배포',b:'스테이징이 괜찮으면 운영에 배포해요. 사람이 승인 버튼을 누르게 할 수도(지속적 전달), 테스트만 통과하면 자동으로 나가게 할 수도(지속적 배포) 있어요. 한 번에 다 바꾸지 않고 서버를 조금씩 바꿔요.',i:'"무중단 배포" 레슨에서 운영 서버를 조금씩 바꾸는 방법을 자세히 봐요.',show:['minji','web','git','ci','stg','prod'],flow:[['minji','web','ok','승인'],['stg','prod','ok','롤링 배포'],['prod','prod','ok','헬스 체크 ✓']],c:['커밋 a1b2','운영 배포','app:a1b2','완료'],good:3},
 {note:["prod","app:9f8e로 복구"],t:'문제가 생기면 되돌리기',tag:'정리',cap:'롤백',b:'배포 후 오류율이 오르면 이전 이미지(<code>app:9f8e</code>)로 즉시 되돌려요. 이미지가 그대로 보관돼 있으니 되돌리기도 배포처럼 몇 분이면 돼요.',i:'좋은 파이프라인은 "배포를 쉽게"만큼 "되돌리기를 쉽게"를 챙겨요.',show:['minji','web','git','ci','stg','prod'],flow:[['prod','prod','bad','오류율 상승'],['ci','prod','ok','app:9f8e로 롤백']],c:['커밋 9f8e','롤백','app:9f8e','복구'],good:3}
];
const LEARN=[['수동 배포의 위험',0],['push로 시작하는 CI',1],['빌드·테스트와 빠른 실패',3],['이미지를 한 번만 만들기',4],['스테이징과 운영 배포',6],['롤백',7]];
