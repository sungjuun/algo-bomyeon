const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'개발 노트북',k:'laptop'},
  img:{x:420,y:110,label:'이미지',sub:'app:1.4.0',k:'store',tone:'lav',icon:'queue'},
  reg:{x:630,y:150,label:'레지스트리',sub:'이미지 보관소',k:'server',tone:'cream',icon:'store'},
  srv:{x:560,y:370,label:'운영 서버',sub:'컨테이너 실행',k:'server'}
};
const LINKS=[['minji','web'],['web','img'],['img','reg'],['reg','srv']];
const S=[
 {note:["srv","Java 11 · 실행 실패"],t:'"제 컴퓨터에선 되는데요"',tag:'문제',cap:'환경 차이',b:'성준의 노트북에선 잘 돌던 서버가 운영 서버에서 실행하자마자 죽어요. Java 버전이 다르고, 필요한 라이브러리가 없고, 설정 경로도 달랐어요.',i:'코드는 같아도 "실행 환경"이 다르면 다르게 동작해요.',show:['minji','web','srv'],flow:[['minji','web','ok','로컬: 잘 됨'],['web','srv','q','jar 복사'],['srv','srv','bad','Java 17? 실행 실패']],c:['로컬 실행','–','–','환경 다름'],w:3},
 {note:["web","FROM temurin:21-jre"],t:'환경까지 통째로 묶기: Dockerfile',tag:'해결',cap:'Dockerfile',b:'Dockerfile에 실행 환경을 코드로 적어요.<pre><code>FROM eclipse-temurin:21-jre\nCOPY build/libs/app.jar /app.jar\nEXPOSE 8080\nCMD ["java","-jar","/app.jar"]</code></pre>"이 OS 위에, 이 Java로, 이 파일을 이렇게 실행"이라는 레시피예요.',i:'환경이 문서가 아니라 코드가 되면, 누구나 똑같이 재현할 수 있어요.',show:['minji','web','img'],flow:[['web','web','q','Dockerfile 작성']],c:['–','Dockerfile','–','레시피']},
 {t:'이미지 만들기',tag:'빌드',cap:'이미지',b:'<code>docker build -t app:1.4.0 .</code>을 실행하면 Dockerfile대로 <b>이미지</b>가 만들어져요. 이미지는 OS 파일, Java, 앱 jar가 층층이 쌓인 읽기 전용 꾸러미예요.',i:'이미지는 "설치가 끝난 상태의 스냅샷", 컨테이너는 그 이미지로 실행 중인 프로세스예요.',show:['minji','web','img'],flow:[['web','img','ok','docker build'],['img','img','ok','레이어 쌓기']],c:['빌드','app:1.4.0','4개 레이어','–'],good:1},
 {t:'레이어와 빌드 캐시',tag:'원리',cap:'레이어',b:'이미지의 각 줄은 레이어가 돼요. 다음 빌드 때 바뀌지 않은 레이어는 캐시를 재사용해요. 그래서 자주 바뀌는 앱 jar는 아래쪽(마지막)에, 잘 안 바뀌는 의존성은 위쪽에 두면 빌드가 빨라요.',i:'Dockerfile의 줄 순서가 빌드 속도를 바꿔요.',show:['minji','web','img'],flow:[['web','img','ok','base: 캐시 사용'],['web','img','q','app.jar만 새로']],c:['빌드','app:1.4.1','캐시 3 + 새 1','빨라짐'],good:2,note:['img','base · jre · deps · app.jar']},
 {note:["reg","app:1.4.0"],t:'레지스트리에 올리기',tag:'배포',cap:'push',b:'<code>docker push</code>로 이미지를 레지스트리(Docker Hub, ECR 등)에 올려요. 운영 서버는 코드가 아니라 <b>이미 만들어진 이미지</b>를 받아 가요.',i:'태그는 <code>latest</code> 말고 버전이나 커밋 해시로. 무엇이 배포됐는지 정확히 알 수 있어요.',show:['minji','web','img','reg'],flow:[['img','reg','ok','docker push app:1.4.0']],c:['업로드','app:1.4.0','레지스트리','–']},
 {note:["srv","docker run app:1.4.0"],t:'어디서든 똑같이 실행',tag:'실행',cap:'run',b:'운영 서버는 <code>docker pull</code> 후 <code>docker run -p 8080:8080 app:1.4.0</code>. 성준 노트북에서 돌던 것과 <b>똑같은 이미지</b>가 실행돼요. 설정값은 환경 변수로 바꿔 끼워요.',i:'"같은 이미지 + 다른 설정"이 컨테이너 배포의 기본 원칙이에요.',show:['minji','web','img','reg','srv'],flow:[['reg','srv','ok','docker pull'],['srv','srv','ok','docker run → 실행 ✓']],c:['운영 실행','app:1.4.0','같은 이미지','환경 일치'],good:3},
 {t:'가상 머신과 무엇이 다를까',tag:'개념',cap:'VM 비교',b:'가상 머신은 OS 전체를 통째로 띄워 무겁고 느리게 시작해요. 컨테이너는 호스트 OS의 커널을 함께 쓰고 프로세스만 격리해서 <b>가볍고 몇 초 만에</b> 떠요. 한 서버에 여러 개를 띄우기도 쉬워요.',i:'격리 수준은 VM이 더 강하고, 가볍고 빠른 건 컨테이너예요.',show:['minji','web','img','reg','srv'],flow:[['srv','srv','ok','컨테이너 ×3 (수 초)']],c:['운영 실행','app:1.4.0','프로세스 격리','가벼움'],good:3},
 {t:'컨테이너 사용 습관',tag:'정리',cap:'정리',b:'① 비밀번호·키를 이미지에 넣지 않기(환경 변수나 시크릿으로). ② 작은 베이스 이미지(jre, slim)로 크기 줄이기. ③ 버전 태그 고정. ④ 컨테이너 안에 데이터를 남기지 않기(지우면 사라져요).',i:'이미지는 누구에게나 전달될 수 있다고 생각하고 만들어요.',show:['minji','web','img','reg','srv'],flow:[['web','img','ok','작고 안전한 이미지'],['img','reg','ok','버전 태그'],['reg','srv','ok','같은 실행']],c:['정리','app:1.4.0','시크릿 분리','–'],good:3}
];
const LEARN=[['환경 차이 문제',0],['Dockerfile',1],['이미지와 컨테이너',2],['레이어와 빌드 캐시',3],['레지스트리와 태그',4],['컨테이너 vs 가상 머신',6]];
