const N={
  minji:{x:60,y:350,label:'성준',k:'person'},
  web:{x:235,y:249,label:'작업 폴더',sub:'지금 고치는 파일',k:'laptop'},
  stage:{x:410,y:148,label:'스테이징',sub:'커밋할 변경 고르기',k:'store',tone:'amber',icon:'queue'},
  local:{x:585,y:249,label:'로컬 저장소',sub:'커밋 기록 · .git',k:'store',tone:'lav',icon:'db'},
  gh:{x:760,y:148,label:'GitHub',sub:'원격 저장소',k:'server',tone:'blue',icon:'globe'},
  mate:{x:760,y:350,label:'팀원',sub:'리뷰 · 함께 작업',k:'person'}
};
const LINKS=[['minji','web'],['web','stage'],['stage','local'],['local','gh'],['gh','mate']];
const S=[
 {note:['web','최종_진짜최종.java'],t:'버전 관리가 없으면',tag:'문제',cap:'문제',b:'과제를 하다 보면 이런 파일이 생겨요. <code>Main.java</code>, <code>Main_수정.java</code>, <code>Main_최종.java</code>, <code>Main_진짜최종.java</code>. 어제는 됐는데 오늘 안 되면 <b>무엇을 바꿨는지</b> 알 수 없고, 친구와 같은 파일을 고치면 누구 것을 살릴지 싸워야 해요.',i:'<b>Git</b>은 파일의 변경 기록을 남겨 주는 도구예요. 언제든 과거 상태로 돌아갈 수 있고, 여러 사람이 동시에 작업한 것을 합칠 수 있어요. 거의 모든 개발 팀이 써요.',show:['minji','web'],
  flow:[['minji','web','q','계속 고치기']],c:['파일 4개','뭘 바꿨지?','되돌리기 어려움','협업 충돌'],w:2},
 {note:['web','변경 2개 감지'],t:'git init과 git status',tag:'시작',cap:'status',b:'폴더에서 <code>git init</code>을 한 번 하면 Git이 이 폴더를 지켜보기 시작해요(<code>.git</code> 폴더가 생겨요). 파일을 고친 뒤 <code>git status</code>로 무엇이 바뀌었는지 봐요.<pre>$ git init\n$ git status\nmodified:   Main.java\nuntracked:  Coupon.java</pre>',i:'<code>git status</code>는 언제 쳐도 안전해요. 지금 상태가 헷갈리면 가장 먼저 쳐 보는 명령이에요.',show:['minji','web','local'],
  flow:[['minji','web','q','파일 수정'],['web','web','q','git status']],c:['수정 1','새 파일 1','–','status로 확인']},
 {note:['stage','이번에 담을 것'],t:'git add: 이번 기록에 담을 변경 고르기',tag:'add',cap:'add',b:'바꾼 것 중 이번 기록에 넣을 것만 골라 <b>스테이징</b>에 올려요. 쿠폰 기능과 오타 수정을 따로 기록하고 싶다면 하나씩 골라 담아요.<pre>$ git add Coupon.java Main.java\n$ git add .     # 바뀐 것 전부</pre>',i:'장바구니에 담는 것과 비슷해요. 담기만 했지 아직 결제(기록)하지는 않았어요.',show:['web','stage','local'],
  flow:[['web','stage','q','git add']],c:['작업 폴더','스테이징에 2개','아직 기록 전','–']},
 {note:['local','a1b2c3 · 쿠폰 할인 추가'],t:'git commit: 지금 상태를 사진 찍기',tag:'commit',cap:'commit',b:'스테이징에 담은 변경을 <b>커밋</b>으로 저장해요. 커밋은 그 순간 프로젝트의 사진(스냅샷)과 설명 메시지예요.<pre>$ git commit -m "쿠폰 할인 기능 추가"\n$ git log --oneline\na1b2c3 쿠폰 할인 기능 추가\n9f8e7d 주문 목록 화면</pre>',i:'메시지는 <b>무엇을, 왜</b> 바꿨는지 적어요. "수정", "asdf"는 한 달 뒤의 나에게 아무것도 알려 주지 않아요. 잘못되면 <code>git revert</code>로 커밋을 되돌릴 수 있어요.',show:['web','stage','local'],
  flow:[['stage','local','ok','commit'],['local','local','ok','기록 +1']],c:['스냅샷','메시지','기록에 남음','언제든 되돌리기'],good:3},
 {note:['local','main은 그대로'],t:'브랜치: 따로 작업하는 길',tag:'브랜치',cap:'브랜치',b:'새 기능을 만들다 망가질까 봐 걱정되면 <b>브랜치</b>를 만들어요. 기본 줄기(<code>main</code>)는 그대로 두고 옆 가지에서 작업해요.<pre>$ git switch -c feature/coupon\n# 작업하고 커밋…\n$ git switch main   # 원래 줄기로</pre>',i:'여러 사람이 각자 브랜치에서 동시에 작업하고, 완성되면 main에 합쳐요(merge). 실패한 실험은 브랜치째 버리면 돼요.',show:['web','stage','local'],
  flow:[['local','local','q','브랜치 생성'],['web','stage','q','작업'],['stage','local','ok','feature/coupon에 커밋']],c:['main 유지','feature/coupon','따로 작업','완성되면 합치기']},
 {note:['gh','원격 저장소에 올림'],t:'git push: GitHub에 올리기',tag:'push',cap:'push',b:'지금까지의 기록은 내 컴퓨터에만 있어요. <b>GitHub</b> 같은 원격 저장소에 올리면 백업도 되고 다른 사람과 공유할 수 있어요.<pre>$ git remote add origin https://github.com/…\n$ git push -u origin feature/coupon</pre>반대로 팀원이 올린 변경을 받아올 땐 <code>git pull</code>이에요.',i:'GitHub는 포트폴리오이기도 해요. 꾸준한 커밋 기록과 잘 정리한 README는 채용 담당자가 실제로 보는 자료예요.',show:['web','stage','local','gh'],
  flow:[['local','gh','ok','git push'],['gh','local','q','git pull']],c:['로컬 기록','GitHub에 올림','백업 · 공유','pull로 받아오기'],good:2},
 {note:['mate','리뷰: 좋아요!'],t:'Pull Request: 합치기 전에 함께 보기',tag:'PR',cap:'Pull Request',b:'브랜치를 main에 합치고 싶으면 GitHub에서 <b>Pull Request(PR)</b>를 열어요. 팀원이 바뀐 코드를 보고 의견을 남기고(코드 리뷰), 자동 검사(CI)가 테스트를 돌려요. 승인되면 main에 합쳐요(merge).',i:'같은 줄을 두 사람이 다르게 고쳤으면 <b>충돌(conflict)</b>이 나요. Git이 두 내용을 나란히 보여 주면, 둘 중 무엇을 남길지 사람이 정해요.',show:['local','gh','mate'],
  flow:[['local','gh','q','PR 열기'],['gh','mate','q','리뷰 요청'],['mate','gh','ok','승인'],['gh','gh','ok','main에 merge']],c:['PR','코드 리뷰','CI 검사','merge'],good:3},
 {note:['minji','매일 하는 흐름'],t:'정리: 하루의 Git 흐름',tag:'정리',cap:'정리',b:'<pre>git pull                 최신 받기\ngit switch -c feature/x  브랜치 만들기\n# 코드 고치기\ngit status               확인\ngit add .                담기\ngit commit -m "…"        기록\ngit push                 올리기\n# GitHub에서 PR → 리뷰 → merge</pre>',i:'이 사이트도 이 흐름으로 만들어요. main에 합쳐지면 GitHub Actions가 검사하고 자동으로 배포돼요. 그 과정은 2단계 "CI/CD" 레슨에서 볼 수 있어요.',show:['minji','web','stage','local','gh','mate'],
  flow:[['minji','web','q','고치기'],['web','stage','q','add'],['stage','local','ok','commit'],['local','gh','ok','push'],['gh','mate','q','PR']],c:['pull','add · commit','push','PR · merge'],good:3}
];
const LEARN=[['버전 관리가 필요한 이유',0],['status로 확인하기',1],['add와 스테이징',2],['commit과 좋은 메시지',3],['브랜치',4],['push, pull, Pull Request',6]];
