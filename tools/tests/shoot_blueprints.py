import subprocess,time,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOTS=os.path.join(ROOT,'shots');os.makedirs(SHOTS,exist_ok=True)
from playwright.sync_api import sync_playwright
from PIL import Image
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=ROOT+'/site',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1600,'height':960});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
    for k in sys.argv[1:]:
        pg.goto(f'http://localhost:8765/bp-{k}.html');pg.evaluate('localStorage.clear()');pg.reload();pg.wait_for_timeout(1300)
        ims=[]
        for i in range(6):
            pg.screenshot(path=f'/tmp/s{i}.png');ims.append(Image.open(f'/tmp/s{i}.png').resize((800,480)))
            if i<5: pg.click('#n-next');pg.wait_for_timeout(1400)
        sheet=Image.new('RGB',(1600,1440));[sheet.paste(im,((i%2)*800,(i//2)*480)) for i,im in enumerate(ims)]
        sheet.save(f'{SHOTS}/bp5_{k}.png')
    pg.goto('http://localhost:8765/blueprints.html');pg.wait_for_timeout(500);pg.screenshot(path=SHOTS+'/bp_list.png')
    print(e);b.close()
srv.terminate()
