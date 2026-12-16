"""README에 넣을 화면 캡처를 docs/images/에 다시 만든다.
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

            # 메인: 취업 준비 경로를 고른 상태
            pg.goto(f'{BASE}/index.html')
            pg.evaluate("localStorage.clear(); localStorage.setItem('ab.path', JSON.stringify('job'))")
            pg.reload()
            pg.wait_for_timeout(800)
            shot('main')

            # 레슨: 요청 흐름 4단계, 움직임이 지나간 뒤
            pg.goto(f'{BASE}/http-flow.html')
            pg.click('.dots button >> nth=3')
            pg.wait_for_timeout(2600)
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

            # 면접 질문: 첫 답을 펼친 상태
            pg.goto(f'{BASE}/interview.html#java')
            pg.wait_for_timeout(600)
            pg.click('[data-act=show] >> nth=0')
            pg.wait_for_timeout(300)
            shot('interview')
            b.close()
    finally:
        srv.terminate()


if __name__ == '__main__':
    main()
