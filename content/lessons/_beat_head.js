const N={
  users:{x:100,y:280,label:'사용자 200명',k:'crowd'},
  api:{x:330,y:235,label:'API 서버',sub:'Spring Boot',k:'server',icon:'api'},
  redis:{x:585,y:135,label:'Redis',sub:'재고 카운터',k:'redis'},
  db:{x:585,y:335,label:'MySQL',sub:'이벤트·신청 내역',k:'db',icon:'db'}
};
const LINKS=[['users','api'],['api','db'],['api','redis']];
const BENCH=[['Atomic',82.40,128.95,370.47],['Pessimistic',79.07,138.40,385.32],['Optimistic',106.13,367.16,295.46],['Redis',20.29,30.36,1390.39]];
// beat = 동시에 움직이는 요청들. leg = [from,to,kind,bubble,tokenText]  kind: req | ok | fail | wait | lock
