import re,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(ROOT+'/site/bp-shop.html').read()
# 틀에 들어 있는 쇼핑몰 검색·미리보기 정보는 빼고 만든다 (build_meta.py가 페이지마다 다시 넣음)
src=re.sub(r'<!--meta:start-->.*?<!--meta:end-->\r?\n?','',src,flags=re.S)
ICO={
 'bolt':'<path d="M12 2L5 12h6l-1 8 7-10h-6z" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linejoin="round"/>',
 'board':'<rect x="3" y="3" width="16" height="16" rx="2" fill="none" stroke="#2f3833" stroke-width="1.8"/><path d="M7 8h8M7 12h8M7 16h5" stroke="#2f3833" stroke-width="1.8" stroke-linecap="round"/>',
 'chat':'<path d="M4 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linejoin="round"/>',
 'play':'<rect x="3" y="4" width="16" height="14" rx="2" fill="none" stroke="#2f3833" stroke-width="1.8"/><path d="M9.5 8.5v5l4.5-2.5z" fill="#2f3833"/>',
 'feed':'<rect x="3" y="3" width="16" height="16" rx="2" fill="none" stroke="#2f3833" stroke-width="1.8"/><circle cx="7.5" cy="8" r="1.6" fill="#2f3833"/><path d="M11 8h5M7 13h9M7 16h6" stroke="#2f3833" stroke-width="1.8" stroke-linecap="round"/>',
 'bell':'<path d="M6 15V10a5 5 0 0 1 10 0v5l1.5 2h-13z" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 19a1.6 1.6 0 0 0 3 0" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linecap="round"/>',
 'route':'<path d="M11 20s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10z" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linejoin="round"/><circle cx="11" cy="10" r="2.2" fill="#2f3833"/>',
 'trophy':'<path d="M7 3h8v5a4 4 0 0 1-8 0z" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 5H4v1.5A2.5 2.5 0 0 0 7 9M15 5h3v1.5A2.5 2.5 0 0 1 15 9M11 12v4M7.5 19h7M8.5 16h5" fill="none" stroke="#2f3833" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
 'card':'<rect x="2.5" y="5" width="17" height="12" rx="2" fill="none" stroke="#2f3833" stroke-width="1.8"/><path d="M2.5 9h17" stroke="#2f3833" stroke-width="2.2"/><path d="M6 13.5h4" stroke="#2f3833" stroke-width="1.8" stroke-linecap="round"/>',
 'ticket':'<path d="M3 7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4z" fill="none" stroke="#2f3833" stroke-width="1.8"/><path d="M13 6v10" stroke="#2f3833" stroke-width="1.6" stroke-dasharray="2 2"/>'}
B={
 'rush':('선착순 이벤트','bolt','정각에 수십만 명이 같은 버튼을 눌러요. 재고를 넘기지 않으면서 서버도 쓰러지지 않게 버티는 구조가 어떻게 자라는지 봅니다.',['순간 트래픽이 평소의 수백 배','재고는 절대 넘치면 안 돼요','같은 사람이 여러 번 눌러요'],'동시 접속 1,000명에서 100만 명까지'),
 'board':('커뮤니티 게시판','board','글을 쓰고, 읽고, 검색하고. 작은 동호회 게시판이 대형 커뮤니티가 될 때까지 구조가 어떻게 자라는지 봅니다.',['읽기가 쓰기보다 수십 배 많아요','인기 글에 사람이 몰려요','검색은 DB가 약한 일이에요'],'사용자 100명에서 1,000만 명까지'),
 'chat':('실시간 채팅','chat','묻고 답하고 끝나는 게 아니라 연결을 계속 열어 두는 서비스. 서버가 여러 대가 되면 메시지가 어떻게 전달되는지 봅니다.',['연결을 계속 열어 둬요','메시지 순서가 중요해요','받는 사람이 다른 서버에 있어요'],'동시 접속 100명에서 1,000만 명까지'),
 'video':('동영상 스트리밍','play','파일은 거대하고 재생은 끊기면 안 돼요. 업로드한 영상이 화질별 조각이 되어 전 세계로 배달되기까지의 구조를 봅니다.',['파일이 아주 커요','전송 비용이 가장 비싸요','변환에 CPU가 많이 들어요'],'시청자 100명에서 1,000만 명까지'),
 'ticket':('예약·티켓팅','ticket','좌석 하나를 두 사람에게 팔면 안 돼요. 결제하는 동안 자리를 맡아 두고, 오픈 순간의 폭주를 버티는 구조를 봅니다.',['좌석 하나에 예매 하나','결제는 몇 분이 걸려요','오픈 순간에 몰려요'],'예매자 1,000명에서 100만 명까지'),
 'pay':('결제·주문','card','돈이 오가는 기능은 조금 느려도 되지만 틀리면 안 돼요. 두 번 결제, 결제사 장애, 결제 뒤 할 일 누락을 막는 구조가 어떻게 자라는지 봅니다.',['한 번 누르면 한 번만 결제','결제사는 느리고 가끔 멈춰요','돈은 매일 맞아야 해요'],'구매자 100명에서 500만 명까지'),
 'rank':('실시간 랭킹','trophy','점수가 쉬지 않고 바뀌는데 모두가 지금 내 순위를 궁금해해요. DB 정렬에서 시작해 시즌 초기화까지 버티는 구조가 어떻게 자라는지 봅니다.',['정렬은 사람이 늘수록 비싸요','같은 사람 점수가 동시에 올라요','모두가 같은 상위 100명을 봐요'],'플레이어 1,000명에서 1,000만 명까지'),
 'feed':('뉴스피드','feed','팔로우한 사람들의 새 글을 최신순으로. 볼 때 모으기에서 글 쓸 때 나눠 넣기로, 유명인 예외와 무한 스크롤까지 구조가 어떻게 자라는지 봅니다.',['읽기가 쓰기보다 백 배 많아요','팔로워 수가 사람마다 달라요','계속 아래로 내려 봐요'],'사용자 1,000명에서 1,000만 명까지'),
 'notify':('알림 발송','bell','주문 완료, 배송 시작, 할인 소식. 늦지 않게, 두 번 가지 않게, 새벽에 깨우지 않게 보내는 구조가 어떻게 자라는지 봅니다.',['보내는 쪽은 기다리면 안 돼요','실패하면 다시, 두 번은 안 돼요','광고가 몰려도 주문 알림은 먼저'],'사용자 1,000명에서 1,000만 명까지'),
 'traffic':('교통 정보·길찾기','route','차량이 보내는 GPS 점이 도로 위의 속도가 되고, 막힌 길을 피하는 경로와 사고 소식이 되기까지. 점을 쌓는 서버 하나에서 전국 규모까지 구조가 어떻게 자라는지 봅니다.',['점은 그냥 좌표예요','도로 상태는 몇 분마다 바뀌어요','출퇴근에 한꺼번에 몰려요'],'주행 차량 100대에서 300만 대까지'),
}
def sub1(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a)); return s.replace(a,b)
for key in (sys.argv[1:] or B):
    title,ic,p,tags,rng=B[key]
    s=src
    s=sub1(s,'<title>온라인 쇼핑몰 · 설계도 · 알고 보면</title>',f'<title>{title} · 설계도 · 알고 보면</title>')
    s=re.sub(r'<meta name="claude:search" content="[^"]*">',f'<meta name="claude:search" content="{title}의 시스템 구조가 {rng} 어떻게 자라는지 보여주는 인터랙티브 설계도. 슬라이더로 규모를 바꾸며 단계마다 추가되는 부품과 이유를 다이어그램으로 본다.">',s,count=1)
    s=re.sub(r'(<div class="tt"><i>)<svg.*?</svg>(</i><h1>)온라인 쇼핑몰(</h1>)',lambda m:m.group(1)+'<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">'+ICO[ic]+'</svg>'+m.group(2)+title+m.group(3),s,count=1,flags=re.S)
    s=re.sub(r'(<div class="top">.*?)<p>.*?</p>\s*<div class="tags">.*?</div>',lambda m:m.group(1)+f'<p>{p}</p>\n  <div class="tags">'+''.join(f'<span>{t}</span>' for t in tags)+'</div>',s,count=1,flags=re.S)
    s=sub1(s,'aria-label="온라인 쇼핑몰 시스템 구조 다이어그램"',f'aria-label="{title} 시스템 구조 다이어그램"')
    i=s.index('const STOPS=');j=s.index('const CHIPS=');j=s.index('\n',j)+1
    s=s[:i]+open(f'{ROOT}/content/blueprints/{key}.js').read().strip()+'\n'+s[j:]
    s=sub1(s,"k==='db'||k==='replica'?'#ebe4f8':k==='users'?'#efe6d8'","n.k==='db'?'#ebe4f8':n.k==='crowd'?'#efe6d8'")
    s=s.replace('사용자 ${USERS','${UNIT} ${USERS')
    s=sub1(s,"lav:'#ebe4f8'}","lav:'#ebe4f8',red:'#f6dcd5',kakao:'#fbeb8f'}")
    unit=re.search(r"UNIT='([^']+)'",open(f'{ROOT}/content/blueprints/{key}.js').read()).group(1)
    s=sub1(s,'aria-label="사용자 규모"',f'aria-label="{unit} 규모"')
    s=sub1(s,'사용자</label>',f'{unit}</label>')
    assert '쇼핑' not in s,[l[:80] for l in s.split('\n') if '쇼핑' in l]
    open(f'{ROOT}/site/bp-{key}.html','w').write(s); print('built',key)
