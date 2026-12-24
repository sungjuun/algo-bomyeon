"""README에 넣을 화면 캡처를 docs/images/에 다시 만든다. (움직이는 그림은 shoot_readme_gif.py,
   여기 PNG는 README에서 움직임 줄이기를 켠 사람에게 대신 보여 준다)
   python3 tools/shoot_readme.py   (pip install playwright && playwright install chromium)"""
import os
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'images')
PORT = 8767
BASE = f'http://localhost:{PORT}'
W, H = 1440, 860


def main():
    os.makedirs(OUT, exist_ok=True)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': W, 'height': H})

            def shot(name):
                pg.screenshot(path=os.path.join(OUT, name + '.png'))
                print('saved', name)

            # 메인: 레슨 두 개를 보고 하나는 보는 중인 상태
            pg.goto(f'{BASE}/index.html')
            pg.evaluate("""localStorage.clear();
              localStorage.setItem('ab.progress', JSON.stringify({'what-is-program': {s: 7, t: 8, d: true},
                'client-server': {s: 7, t: 8, d: true}, 'variables-types': {s: 3, t: 8, d: false}}));
              localStorage.setItem('ab.last', JSON.stringify('variables-types'))""")
            pg.reload()
            pg.wait_for_timeout(3800)   # 첫 질문 그림이 서너 번째 이동까지 재생된 뒤
            shot('main')

            # 레슨: 요청 흐름 7단계(응답), 이동 두 개가 끝난 뒤(한 바퀴 3.1초 안). 움직이는 그림 lesson.gif의 마지막 장면과 같게
            pg.goto(f'{BASE}/http-flow.html')
            pg.click('.dots button >> nth=6')
            pg.wait_for_timeout(2300)
            shot('lesson')

            # 설계도: 쇼핑몰 4단계
            pg.goto(f'{BASE}/bp-shop.html#s4')
            pg.wait_for_timeout(1500)
            shot('blueprint')

            # 실험실: 단서 두 개를 연 장애 시나리오
            pg.goto(f'{BASE}/lab.html#pool-exhaust')
            pg.wait_for_timeout(800)
            pg.click('.chk > button >> nth=0')
            pg.click('.chk > button >> nth=1')
            pg.wait_for_timeout(500)
            shot('lab')

            # 레슨 마지막 단계: 퀴즈 버튼과 면접 질문(첫 답을 펼친 상태)
            pg.goto(f'{BASE}/cache-aside.html')
            pg.click('.dots button >> nth=-1')
            pg.wait_for_timeout(2600)
            pg.click('#ab-iv summary >> nth=0')
            pg.evaluate("document.getElementById('ab-iv').scrollIntoView({block: 'end'})")
            pg.wait_for_timeout(300)
            shot('lesson-end')
            b.close()
    finally:
        srv.terminate()


if __name__ == '__main__':
    main()
