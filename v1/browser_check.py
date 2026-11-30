from playwright.sync_api import sync_playwright
import json
from pathlib import Path
root=Path.home()/'Downloads'/'Meat-Process-Lab'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
 page=b.new_page(viewport={'width':1440,'height':1100},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((root/'Meat-Process-Lab.html').as_uri())
 assert page.locator('#yield').inner_text()=='618.40'
 page.locator('#s-fat').evaluate('(e)=>{e.value=100;e.dispatchEvent(new Event("input"))}')
 assert '100%' in page.locator('#sep-error').inner_text()
 page.locator('#sep-reset').click()
 assert page.locator('#sep-error').inner_text()==''
 page.screenshot(path=str(root/'desktop.png'),full_page=True)
 page.locator('#tab-daf').click()
 before=page.locator('#pv').inner_text()
 page.locator('#advance').click()
 assert page.locator('#clock').inner_text()=='10.0'
 assert page.locator('#pv').inner_text()!=before
 page.locator('#disturb').click()
 assert page.locator('#d-cin').input_value()=='1250'
 page.locator('#run').click();page.wait_for_timeout(350);page.locator('#run').click()
 assert float(page.locator('#clock').inner_text())>10
 page.locator('#daf-reset').click()
 assert page.locator('#clock').inner_text()=='0.0'
 page.screenshot(path=str(root/'controls.png'),full_page=True)
 page.set_viewport_size({'width':390,'height':844})
 for tab in ['sep','daf','notes']:
  page.locator('#tab-'+tab).click()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),'mobile overflow '+tab
 page.locator('#tab-sep').click();page.screenshot(path=str(root/'mobile.png'),full_page=True)
 assert not errors,errors
 print(json.dumps({'browser':'headless Edge','checks':['defaults','invalid composition','reset separation','tab switching','advance dynamics','feed disturbance','run/pause','reset control state','390px responsive overflow','no JS errors'],'errors':errors}))
 b.close()
