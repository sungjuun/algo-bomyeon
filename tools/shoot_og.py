"""링크 미리보기 이미지(site/og.png, 1200×630)를 만든다.
쇼핑몰 설계도 4단계 그림을 그대로 가져와 사이트 이름·한 줄 소개 옆에 놓고 찍는다.
python tools/shoot_og.py   (pip install playwright && playwright install chromium)"""
import os, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8790
BASE = f'http://localhost:{PORT}'

CARD = r"""() => {
  const svg = document.getElementById('d');
  [...document.body.children].forEach(e => e.style.display = 'none');  // 원래 화면은 숨기기만 (단계 이름 등은 그대로 둬야 그림 코드가 안 깨짐)
  document.documentElement.dataset.theme = 'light';
  const st = document.createElement('style');
  st.textContent = `
    body{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--bg);font-family:'Pretendard Variable',Pretendard,system-ui,sans-serif;color:var(--ink)}
    .og{display:flex;height:630px;box-sizing:border-box;padding:56px 0 56px 64px;gap:0}
    .txt{flex:0 0 520px;position:relative;z-index:1;display:flex;flex-direction:column;justify-content:center}
    .brand{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:800;letter-spacing:-.5px}
    .brand img{width:52px;height:52px}
    .brand b{color:var(--acc)}
    h1{font-size:42px;line-height:1.3;margin:32px 0 20px;letter-spacing:-1.2px;font-weight:800}
    p{font-size:21px;line-height:1.55;color:var(--mute);margin:0}
    .ogt{display:flex;gap:10px;margin-top:30px;flex-wrap:wrap}
    .ogt span{box-shadow:none;border:1.5px solid var(--line);background:var(--card);border-radius:999px;padding:7px 16px;font-size:18px;font-weight:600}
    .pic{flex:1;position:relative}
    .pic svg{position:absolute;inset:-10px -20px -70px -30px;width:calc(100% + 50px);height:calc(100% + 80px);-webkit-mask-image:radial-gradient(ellipse 60% 60% at 50% 50%,#000 70%,transparent 100%);mask-image:radial-gradient(ellipse 60% 60% at 50% 50%,#000 70%,transparent 100%)}`;
  document.head.appendChild(st);
  const og = document.createElement('div');
  og.className = 'og';
  og.innerHTML = `<div class="txt"><div class="brand"><img src="favicon.svg" alt="">알고 <b>보면</b></div>
    <h1>궁금했던 그 순간,<br>알고 보면 단계의 연속이에요</h1>
    <p>CS와 백엔드를 그림으로 한 단계씩 배우는 강의</p>
    <div class="ogt"><span>레슨</span><span>설계도</span><span>실험실</span><span>면접 질문</span></div></div><div class="pic"></div>`;
  document.body.appendChild(og);
  og.querySelector('.pic').appendChild(svg);
  DR.refit(svg);
  return true;
}"""


def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try:
            urllib.request.urlopen(BASE + '/index.html', timeout=1)
            break
        except OSError:
            time.sleep(0.2)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1440, 'height': 900})
            pg.goto(f'{BASE}/bp-shop.html#s4')
            pg.evaluate('localStorage.clear()')
            pg.reload()
            pg.wait_for_timeout(2500)
            pg.set_viewport_size({'width': 1200, 'height': 630})
            pg.evaluate(CARD)
            pg.wait_for_timeout(1500)
            pg.screenshot(path=os.path.join(ROOT, 'site', 'og.png'))
            b.close()
    finally:
        srv.terminate()
    print('site/og.png')


if __name__ == '__main__':
    main()
