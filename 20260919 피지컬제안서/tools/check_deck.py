from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=next(Path('.').glob('SportsMPS*.html')).resolve()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless=True)
 page=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=1)
 page.goto(p.as_uri());page.evaluate("document.fonts.ready");page.wait_for_timeout(500)
 results=[]
 for i in range(12):
  page.evaluate(f'show({i})');page.evaluate("document.body.classList.add('idle')");page.add_style_tag(content='#ui,#progress{visibility:hidden}')
  page.screenshot(path=f'review/slide-{i+1:02}.png')
  results.append(page.evaluate('''()=>{const s=document.querySelector('.slide.active'),r=s.getBoundingClientRect();return {slide:index+1,photos:[...s.querySelectorAll('figure img')].map(x=>({src:x.alt,loaded:x.complete&&x.naturalWidth>0})),overflow:[...s.querySelectorAll('h1,h3,p,figcaption,.card,.note,.explain,.metrics,.smallprint')].filter(x=>{const a=x.getBoundingClientRect();return a.bottom>r.bottom-60||a.right>r.right-40||x.scrollHeight>x.clientHeight+2}).map(x=>x.outerHTML.slice(0,120))}}'''))
 page.pdf(path='SportsMPS_피지컬장비_해석가이드_16x9.pdf',width='1600px',height='900px',print_background=True,prefer_css_page_size=True)
 page.evaluate('show(0)');page.wait_for_timeout(200);page.keyboard.press('ArrowRight');page.wait_for_timeout(200);print('Keyboard right:',page.locator('#count').text_content());assert page.locator('#count').text_content()=='2 / 12'
 page.keyboard.press('End');assert page.locator('#count').text_content()=='12 / 12'
 page.set_viewport_size({'width':390,'height':844});page.evaluate('show(3)');page.screenshot(path='review/mobile.png')
 Path('review/validation.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));print(json.dumps(results,ensure_ascii=False))
 b.close()
