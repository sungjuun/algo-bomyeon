import subprocess,time,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOTS=os.path.join(ROOT,'shots');os.makedirs(SHOTS,exist_ok=True)
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=ROOT+'/site',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1600,'height':960});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:300]))
    for lid in sys.argv[1:]:
        pg.goto(f'http://localhost:8765/{lid}');pg.wait_for_timeout(400)
        n=int(pg.evaluate("document.querySelectorAll('#dots button').length"));shots=[]
        for i in range(n):
            if i: pg.keyboard.press('ArrowRight')
            pg.wait_for_timeout(2400)
            f=f'{SHOTS}/a_{lid}_{i+1}.png';pg.screenshot(path=f,clip={'x':272,'y':60,'width':1328,'height':860});shots.append(f)
        ims=[Image.open(f).resize((664,430)) for f in shots]
        W=Image.new('RGB',(1328,430*((len(ims)+1)//2)),'white')
        for i,im in enumerate(ims): W.paste(im,((i%2)*664,(i//2)*430))
        W.save(f'{SHOTS}/g_{lid}.png')
        pg.evaluate("localStorage.clear()")
    print('errors',e);b.close()
srv.terminate()
