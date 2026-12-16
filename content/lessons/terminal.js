const N={
  minji:{x:60,y:350,label:'성준',k:'person'},
  web:{x:235,y:249,label:'터미널',sub:'글자로 명령하기',k:'laptop'},
  shell:{x:410,y:148,label:'셸',sub:'bash · zsh · PowerShell',k:'server',tone:'lav',icon:'chat'},
  fs:{x:585,y:249,label:'파일 시스템',sub:'폴더와 파일',k:'store',tone:'amber',icon:'store'},
  prog:{x:585,y:47,label:'프로그램',sub:'java · git · python',k:'server',tone:'green',icon:'bolt'}
};
const LINKS=[['minji','web'],['web','shell'],['shell','fs'],['shell','prog']];
const S=[
 {note:['web','마우스 대신 글자'],t:'왜 검은 화면을 써야 할까',tag:'시작',cap:'왜',b:'개발을 시작하면 곧 <b>터미널</b>을 만나요. 마우스로 클릭하는 대신 글자로 명령을 입력하는 창이에요. 이유는 세 가지예요. ① 서버에는 화면이 없어서 원격으로 접속해 <b>글자로만</b> 다뤄요. ② Git, 빌드 도구, 도커 같은 개발 도구가 명령어로 돼 있어요. ③ 같은 작업을 기록하고 <b>자동화</b>하기 쉬워요.',i:'처음엔 낯설지만 자주 쓰는 명령은 열 개 남짓이에요. 이 레슨에서 그 열 개를 익혀요.',show:['minji','web'],
  flow:[['minji','web','q','명령 입력']],c:['서버엔 화면 없음','개발 도구','자동화','–']},
 {note:['shell','명령을 해석'],t:'프롬프트와 첫 명령',tag:'셸',cap:'프롬프트',b:'터미널을 열면 깜빡이는 줄이 보여요. 여기에 명령을 쓰고 Enter를 누르면, <b>셸</b>이라는 프로그램이 명령을 해석해 실행하고 결과를 보여 줘요.<pre>$ pwd\n/home/seongjun\n$ ls\nDesktop  Documents  projects</pre><code>pwd</code>는 지금 있는 폴더, <code>ls</code>는 그 안의 목록이에요. <code>$</code>는 입력을 기다린다는 표시(프롬프트)예요.',i:'윈도우의 PowerShell에서도 <code>pwd</code>, <code>ls</code>, <code>cd</code>는 똑같이 써요. macOS와 리눅스는 보통 bash나 zsh예요.',show:['web','shell','fs'],
  flow:[['web','shell','q','pwd · ls'],['shell','fs','q','지금 위치?'],['fs','shell','ok','/home/seongjun'],['shell','web','ok','목록 출력']],c:['명령','셸이 해석','파일 시스템','결과 출력']},
 {note:['fs','폴더 안의 폴더'],t:'경로: 파일의 주소',tag:'경로',cap:'경로',b:'파일은 폴더 안의 폴더 안에 있어요. 그 위치를 <code>/</code>로 이어 적은 것이 <b>경로</b>예요.<pre>/home/seongjun/projects/shop/README.md\n\n~    내 홈 폴더\n.    지금 폴더\n..   한 단계 위 폴더</pre><code>/</code>로 시작하면 맨 꼭대기부터 적은 <b>절대 경로</b>, 아니면 지금 위치에서 출발하는 <b>상대 경로</b>예요.',i:'"파일을 찾을 수 없음" 오류의 대부분은 <b>지금 내가 어느 폴더에 있는지</b> 착각해서 생겨요. 헷갈리면 <code>pwd</code>부터 쳐 봐요.',show:['shell','fs'],
  flow:[['shell','fs','q','projects/shop'],['fs','shell','ok','README.md 찾음']],c:['/ 꼭대기','~ 홈','. 지금','.. 위']},
 {note:['fs','shop 폴더 생성'],t:'이동하고 만들기',tag:'명령',cap:'cd · mkdir',b:'<pre>$ cd projects        # projects로 이동\n$ mkdir shop         # shop 폴더 만들기\n$ cd shop\n$ echo "# 쇼핑몰" > README.md\n$ cat README.md      # 내용 보기\n# 쇼핑몰\n$ cd ..              # 한 단계 위로</pre>',i:'<b>Tab 키</b>를 누르면 폴더·파일 이름을 자동으로 완성해 줘요. <b>위 화살표</b>는 방금 쓴 명령을 다시 불러와요. 이 두 개만 써도 오타가 확 줄어요.',show:['web','shell','fs'],
  flow:[['web','shell','q','mkdir shop'],['shell','fs','ok','폴더 생성'],['web','shell','q','cd shop'],['shell','fs','ok','이동']],c:['cd','mkdir','echo · cat','Tab · ↑'],good:3},
 {note:['prog','PATH에서 찾아 실행'],t:'프로그램 실행하기',tag:'실행',cap:'실행',b:'명령의 첫 단어는 보통 <b>실행할 프로그램 이름</b>이에요.<pre>$ java -version\nopenjdk version "21"\n$ python app.py\n$ git status</pre>셸은 <code>PATH</code>라는 목록에 적힌 폴더들에서 그 이름의 프로그램을 찾아 실행해요.',i:'"command not found"(명령을 찾을 수 없음)가 나오면 그 프로그램이 설치되지 않았거나, 설치된 폴더가 PATH에 없는 거예요.',show:['web','shell','prog'],
  flow:[['web','shell','q','java -version'],['shell','prog','q','PATH에서 java 찾기'],['prog','shell','ok','openjdk 21'],['shell','web','ok','']],c:['프로그램 이름','PATH 검색','실행','not found = 설치·PATH 확인']},
 {note:['shell','명령 · 옵션 · 인자'],t:'옵션과 인자',tag:'명령',cap:'옵션',b:'명령 뒤에 <b>옵션</b>(보통 <code>-</code>나 <code>--</code>로 시작)과 <b>인자</b>(대상)를 붙여 동작을 바꿔요.<pre>$ ls -l            # 자세히\n$ ls -a            # 숨김 파일까지\n$ git log --oneline -5\n$ cp a.txt b.txt   # 복사\n$ mv a.txt docs/   # 옮기기</pre>',i:'옵션이 기억나지 않으면 <code>명령 --help</code>로 사용법을 볼 수 있어요. 모든 걸 외울 필요는 없어요.',show:['web','shell','fs'],
  flow:[['web','shell','q','ls -l'],['shell','fs','q',''],['fs','shell','ok','크기 · 날짜 포함'],['shell','web','ok','']],c:['명령','-옵션','인자','--help']},
 {note:['fs','휴지통 없이 삭제'],t:'조심해야 할 명령',tag:'주의',cap:'rm',b:'<code>rm</code>은 파일을 지워요. 터미널의 삭제는 <b>휴지통을 거치지 않아서 되돌릴 수 없어요</b>.<pre>$ rm old.txt       # 파일 삭제\n$ rm -r build/     # 폴더째 삭제\n$ rm -rf /         # 절대 하면 안 됨</pre><code>-f</code>는 "묻지 말고 강제로"라는 뜻이에요.',i:'인터넷에서 복사한 명령은 <b>무엇을 하는지 이해한 뒤</b> 실행해요. 특히 <code>sudo</code>(관리자 권한), <code>rm -rf</code>가 들어 있으면 한 번 더 확인해요.',show:['web','shell','fs'],
  flow:[['web','shell','q','rm -rf build/'],['shell','fs','bad','즉시 삭제 · 복구 불가']],c:['rm','휴지통 없음','-f 강제','이해한 뒤 실행'],w:1},
 {note:['web','열 개면 충분'],t:'정리: 자주 쓰는 명령',tag:'정리',cap:'정리',b:'<pre>pwd      지금 위치\nls       목록 보기\ncd       이동 (.. 위로, ~ 홈)\nmkdir    폴더 만들기\ncat      파일 내용 보기\ncp · mv  복사 · 옮기기\nrm       삭제 (되돌릴 수 없음)\n--help   사용법</pre>',i:'다음 레슨에서는 터미널로 가장 많이 쓰는 개발 도구, <b>Git</b>으로 코드의 역사를 남기고 GitHub에 올려 봐요.',show:['minji','web','shell','fs','prog'],
  flow:[['minji','web','q',''],['web','shell','q',''],['shell','fs','ok',''],['shell','prog','ok','']],c:['이동','보기','만들기 · 옮기기','삭제 조심'],good:3}
];
const LEARN=[['터미널을 쓰는 이유',0],['셸과 프롬프트',1],['절대 경로와 상대 경로',2],['이동, 만들기, Tab 자동 완성',3],['프로그램 실행과 PATH',4],['위험한 명령',6]];
