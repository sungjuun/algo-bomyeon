"""검색·링크 미리보기 정보를 모든 페이지에 넣고 sitemap.xml·robots.txt를 만든다.
build_lessons.py·build_blueprints.py 다음에 돌린다(그 둘이 페이지를 새로 쓰면 이 정보가 빠지니까).
- 페이지마다 <title> 바로 뒤의 <!--meta:start--> … <!--meta:end--> 사이를 새로 쓴다(없으면 넣는다).
- 설명: 일반 페이지는 아래 DESC, 레슨은 <p class="sub">, 설계도는 머리말 <p>.
- 미리보기 이미지는 site/og.png 하나 (tools/shoot_og.py로 만든다).
python tools/build_meta.py"""
import glob, html, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = ROOT + '/site'
URL = 'https://algo-bomyeon.vercel.app'
DESC = {
    'index.html': '대학생, 취준생, 1~3년 차 개발자를 위한 단계형 인터랙티브 강의. 로그인, 동시성, 캐시, 네트워크, 알고리즘을 그림으로 한 단계씩 넘기며 배워요.',
    'blueprints.html': '쇼핑몰, 선착순, 채팅, 결제, 랭킹, 뉴스피드, 알림 같은 서비스가 사용자 100명에서 1,000만 명으로 커질 때 구조가 어떻게 자라는지 슬라이더로 봐요.',
    'cheatsheet.html': '섹션별 핵심 용어, 흐름, 비교표를 한 페이지에 모은 CS·백엔드 치트시트.',
    'interview.html': '레슨과 이어지는 CS·백엔드 면접 질문과 답. 답을 가리고 먼저 말해 본 뒤 확인해요.',
    'lab.html': '장애 해결 시나리오, 약점 찾기, 계산하기, 빠른 점검으로 배운 내용을 직접 써 보는 실험실.',
    'lab-rush.html': '선착순 이벤트를 브라우저 안에서 직접 돌려 보며 동시성 전략별 결과와 실제 k6 측정값을 비교해요.',
    'practice.html': '그림에서 약점과 병목을 찾고, 용량과 지연을 직접 계산하고, 섹션별 문제로 배운 내용을 점검해요.',
}
START, END = '<!--meta:start-->', '<!--meta:end-->'


def text(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(re.sub(r'\s+', ' ', s)).strip()
    return s if len(s) <= 155 else s[:154].rstrip(' ,.·') + '…'


def describe(name, s):
    if name in DESC:
        return DESC[name]
    m = re.search(r'<p class="sub">(.*?)</p>', s, re.S)  # 레슨
    if m:
        return text(m.group(1))
    m = re.search(r'<div class="top">.*?<p>(.*?)</p>', s, re.S)  # 설계도
    if m:
        return text(m.group(1))
    return None


def block(name, title, desc, nl):
    url = URL + '/' + ('' if name == 'index.html' else name)
    e = lambda v: html.escape(v, quote=True)
    return nl.join([
        START,
        f'<meta name="description" content="{e(desc)}">',
        f'<link rel="canonical" href="{url}">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="알고 보면">',
        '<meta property="og:locale" content="ko_KR">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{URL}/og.png">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        END])


def main():
    pages = sorted(os.path.basename(p) for p in glob.glob(SITE + '/*.html'))
    bad = []
    for name in pages:
        path = f'{SITE}/{name}'
        s = open(path, encoding='utf8', newline='').read()
        nl = '\r\n' if '\r\n' in s else '\n'  # 파일의 줄바꿈을 그대로 (윈도에서 만든 파일은 CRLF)
        s = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\r?\n?', '', s, flags=re.S)
        m = re.search(r'<title>(.*?)</title>\r?\n?', s)
        desc = describe(name, s)
        if not m or not desc:
            bad.append(name)
            continue
        title = html.unescape(m.group(1))
        s = s[:m.end()] + ('' if s[m.end() - 1] == '\n' else nl) + block(name, title, desc, nl) + nl + s[m.end():]
        open(path, 'w', encoding='utf8', newline='').write(s)
    urls = [URL + '/'] + [f'{URL}/{p}' for p in pages if p != 'index.html']
    open(SITE + '/sitemap.xml', 'w', encoding='utf8', newline='\n').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    open(SITE + '/robots.txt', 'w', encoding='utf8', newline='\n').write(f'User-agent: *\nAllow: /\n\nSitemap: {URL}/sitemap.xml\n')
    if bad:
        print('제목이나 설명을 찾지 못한 페이지:', ', '.join(bad), '(build_meta.py의 DESC에 추가하세요)')
        sys.exit(1)
    print(f'페이지 {len(pages)}개 · sitemap.xml · robots.txt')


if __name__ == '__main__':
    main()
