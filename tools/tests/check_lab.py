"""실험실 자동 검사.

- 장애 해결: 시나리오마다 단서 없이 넘어가기 막힘 → 단서 열기 → 오답 → 정답 → 근본 해결 → 정리까지 진행.
  정리 화면, 지표 칩, 관련 레슨 링크, 목록의 "해결함" 표시를 확인하고 마지막 화면을 shots/lab_<id>.png로 저장.
- 선착순 직접 해 보기: 전략마다 32명 동시로 보내고 불변식 결과를 확인.
  락 없음은 깨져야 하고, 나머지 네 전략은 항상 지켜야 함. 결과는 shots/lab_rush_<전략>.png.

사용법
  pip install playwright && playwright install chromium
  python tools/tests/check_lab.py              # 전부
  python tools/tests/check_lab.py deadlock     # 특정 시나리오만 (rush: 선착순만)
"""
import os
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOTS = os.path.join(ROOT, 'shots')
os.makedirs(SHOTS, exist_ok=True)
PORT = 8766
BASE = f'http://localhost:{PORT}'

fails = []


def ci_report(title):
    """GitHub Actions에서: 실패를 주석(::error)으로 남기고 실행 요약에 표로 적는다. 로그인 없이 실행 페이지에서 보인다."""
    if not os.environ.get('GITHUB_ACTIONS'):
        return
    for m in fails[:30]:
        print(f'::error title={title}::{m}')
    path = os.environ.get('GITHUB_STEP_SUMMARY')
    if path:
        with open(path, 'a', encoding='utf-8') as f:
            f.write(f'### {title}: ' + ('통과 ✅' if not fails else f'실패 {len(fails)}개 ❌') + '\n\n')
            for m in fails[:100]:
                f.write(f'- {m}\n')
            f.write('\n')


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print('  ✗', msg)


def incident(pg, x):
    sid = x['id']
    pg.goto(f'{BASE}/lab.html#{sid}')
    pg.wait_for_timeout(300)
    check(pg.title().startswith(x['title']), f'{sid}: 제목')
    pg.click('#nx')
    check(pg.inner_text('#sHint') != '', f'{sid}: 단서 없이 넘어가기가 막히지 않음')
    for i in range(len(x['checks'])):
        pg.click(f'.chk:nth-child({i + 1})>button')
    check(pg.locator('.chk.open').count() == len(x['checks']), f'{sid}: 단서가 다 열리지 않음')
    pg.click('#nx')
    right = next(i for i, c in enumerate(x['causes']) if c.get('ok'))
    wrong = next(i for i, c in enumerate(x['causes']) if not c.get('ok'))
    pg.click(f'#sBody button.opt[data-j="{wrong}"]')
    check(pg.locator('.opt.no').count() == 1, f'{sid}: 오답 표시')
    pg.click('#nx', force=True)  # aria-disabled라 강제로 눌러 막히는지 확인
    check('원인' in pg.inner_text('#sTitle'), f'{sid}: 정답 전에 다음 단계로 넘어감')
    pg.click(f'#sBody button.opt[data-j="{right}"]')
    pg.click('#nx')
    best = next(i for i, f in enumerate(x['fixes']) if f['v'] == 'best')
    pg.click(f'#sBody button.opt[data-j="{best}"]')
    pg.click('#nx')
    pg.wait_for_timeout(900)
    check(pg.inner_text('#sTitle') == '정리', f'{sid}: 정리 화면에 도달하지 못함')
    check(pg.locator('.chip.ok').count() == len(x['metrics']), f'{sid}: 해결 후 지표 칩')
    check(pg.locator('.lks a').count() == len(x['lessons']), f'{sid}: 관련 레슨 링크 (없는 레슨 id?)')
    check('ok' in pg.get_attribute('#pAlert', 'class'), f'{sid}: 알림이 해결 상태로 바뀌지 않음')
    pg.screenshot(path=os.path.join(SHOTS, f'lab_{sid}.png'))


def rush(pg):
    pg.goto(f'{BASE}/lab-rush.html')
    pg.wait_for_timeout(400)
    pg.click('#vu button[data-v="32"]')
    pg.click('#sp button[data-v="10"]')
    for st in ['none', 'atomic', 'pess', 'opt', 'redis']:
        pg.click(f'#st button[data-id="{st}"]')
        pg.click('#run')
        pg.wait_for_function('!document.querySelector("#run").disabled', timeout=30000)
        broken = pg.locator('.inv li.x').count()
        if st == 'none':
            check(broken > 0, 'rush/none: 32명 동시인데 불변식이 깨지지 않음')
        else:
            check(broken == 0, f'rush/{st}: 불변식 {broken}개 깨짐')
        print(f'  {st:7s}', pg.inner_text('#cnt').replace('\n', ' '))
        pg.screenshot(path=os.path.join(SHOTS, f'lab_rush_{st}.png'))
    # 한 명씩 보내면 락이 없어도 멀쩡해야 함
    pg.click('#st button[data-id="none"]')
    pg.click('#vu button[data-v="1"]')
    pg.click('#run')
    pg.wait_for_function('!document.querySelector("#run").disabled', timeout=60000)
    check(pg.locator('.inv li.x').count() == 0, 'rush/none 1명씩: 불변식이 깨짐')


def main():
    only = sys.argv[1:]
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):  # 서버가 뜰 때까지 최대 10초
        try:
            urllib.request.urlopen(BASE + '/lab.html', timeout=1)
            break
        except OSError:
            time.sleep(0.2)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1600, 'height': 900})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.goto(f'{BASE}/lab.html')
            pg.evaluate('localStorage.clear()')
            lab = pg.evaluate('LAB.map(x=>({id:x.id,title:x.title,checks:x.checks,causes:x.causes,fixes:x.fixes,metrics:x.metrics,lessons:x.lessons}))')
            for x in lab:
                if only and x['id'] not in only:
                    continue
                print(x['id'])
                incident(pg, x)
            if not only:
                pg.goto(f'{BASE}/lab.html')
                pg.wait_for_timeout(300)
                check(pg.locator('#grid .cd em').count() == len(lab), '목록: "해결함" 표시 개수')
                pg.screenshot(path=os.path.join(SHOTS, 'lab_list.png'), full_page=True)
            if not only or 'rush' in only:
                print('rush')
                rush(pg)
            pg.evaluate('localStorage.clear()')
            b.close()
            for e in errs:
                check(False, 'console: ' + e)
    finally:
        srv.terminate()
    print('\n통과' if not fails else f'\n실패 {len(fails)}개')
    ci_report('실험실 검사')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
