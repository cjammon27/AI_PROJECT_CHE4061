from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
 page=b.new_page(viewport={'width':1440,'height':1100},device_scale_factor=1,accept_downloads=True)
 errors=[];requests=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
 page.goto((root/'Meat-Process-Lab-v2.html').as_uri())
 assert page.locator('#console').is_visible()
 assert page.locator('#pfd').is_visible(),'engineering PFD must be integrated'
 assert page.evaluate('(()=>{const ids=[...document.querySelectorAll("[id]")].map(e=>e.id);return ids.length===new Set(ids).size})()'),'all DOM IDs must be unique'
 for id in ['pfd-fat','pfd-protein','pfd-reuse']:
  assert 'kg/min' in page.locator('text#'+id).text_content(),'product/recycle rates must render in SVG text, not marker defs'
 assert page.locator('#pfd [data-stream]').count()==14,'PFD must identify all 14 live streams'
 assert page.locator('#pfd .signal').count()>=2,'PFD must show dashed temperature feedback/control'
 for tag in ['H-101','S-101','S-102','DAF-201','TK-301','TCV-101','TIC-101']:
  assert tag in page.locator('#pfd').text_content(),tag
 initial_width=page.locator('#pfd').bounding_box()['width']
 page.locator('#pfd-zoom-in').click();assert page.locator('#pfd').bounding_box()['width']>initial_width
 page.locator('#pfd-zoom-out').click();assert abs(page.locator('#pfd').bounding_box()['width']-initial_width)<1
 page.locator('#pfd-fit').click()
 assert page.locator('#pfd').bounding_box()['width']<=page.locator('#pfd-viewport').bounding_box()['width']
 assert page.evaluate('Array.from(document.querySelectorAll("#pfd text")).every(e=>{let b=e.getBBox();return b.x>=0&&b.y>=0&&b.x+b.width<=1280&&b.y+b.height<=690})'),'PFD text must remain within the drawing sheet'
 assert page.locator('#clock').inner_text()=='0.0'
 assert page.locator('#temperature').inner_text()=='55.0'
 assert page.locator('#thermal-chart circle').count()==3,'initial states must be visible before Run'
 page.screenshot(path=str(root/'desktop.png'),full_page=True)
 page.locator('#pfd-panel').screenshot(path=str(root/'pfd-desktop.png'))
 page.locator('#step').click();assert page.locator('#clock').inner_text()=='0.1'
 page.locator('#advance').click();assert page.locator('#clock').inner_text()=='10.1'
 assert page.evaluate('Lab.state.solver.substeps')==100,'Advance 10 min must report all 100 CN updates'
 assert page.locator('#temperature').inner_text()!='55.0'
 old=page.locator('#feed').input_value();page.locator('#disturb').click();assert float(page.locator('#feed').input_value())>float(old)
 assert abs(float(page.locator('#pfd-feed').text_content().split()[0])-page.evaluate('Lab.parameters.feed'))<.01
 page.locator('#autoT').uncheck();assert page.locator('#manualSteam').is_enabled()
 page.locator('#manualSteam').fill('0.1');page.locator('#manualSteam').dispatch_event('input')
 page.locator('#advance').click();assert page.evaluate('Lab.state.y[16]')<.11
 page.locator('#autoT').check();page.locator('#sp').fill('75');page.locator('#sp').dispatch_event('input')
 page.locator('#recycle').fill('0');page.locator('#recycle').dispatch_event('input')
 for _ in range(6):page.locator('#advance').click()
 assert float(page.locator('#freshwater').inner_text())>7.9
 assert abs(page.evaluate('Lab.metrics().totalClosure'))<1e-7
 page.locator('#run').click();page.wait_for_timeout(450);page.locator('#run').click()
 t=page.locator('#clock').inner_text();page.wait_for_timeout(250);assert page.locator('#clock').inner_text()==t
 with page.expect_download() as dl:page.locator('#export').click()
 dl.value.save_as(str(root/'browser-export.csv'))
 csv=(root/'browser-export.csv').read_text();assert 'temperature_C' in csv and len(csv.splitlines())>100
 page.screenshot(path=str(root/'operating.png'),full_page=True)
 page.locator('#tab-notes').click();assert page.locator('#notes').is_visible()
 page.screenshot(path=str(root/'notes.png'),full_page=True)
 page.locator('#tab-console').click();page.locator('#reset').click();assert page.locator('#clock').inner_text()=='0.0'
 assert page.locator('#sp').input_value()=='72'
 page.locator('#autoAir').uncheck();page.locator('#manualAir').fill('0.2');page.locator('#manualAir').dispatch_event('input')
 page.locator('#advance').click();assert abs(page.evaluate('Lab.state.y[18]')-.2)<.001
 page.locator('#reset').click()
 page.locator('#fat').fill('0.85');page.locator('#fat').dispatch_event('input');page.locator('#protein').fill('0.5');page.locator('#protein').dispatch_event('input')
 assert 'fraction' in page.locator('#status').inner_text().lower()
 assert page.locator('#run').is_disabled()
 page.locator('#reset').click()
 for _ in range(12):page.locator('#advance').click()
 assert abs(page.evaluate('Lab.metrics().temperature')-72)<.1
 assert abs(page.evaluate('Lab.metrics().airC')-60000)<50
 page.screenshot(path=str(root/'steady-state.png'),full_page=True)
 page.locator('#pfd-panel').screenshot(path=str(root/'pfd-steady-state.png'))
 page.locator('#reset').click()
 for width in [390,768]:
  page.set_viewport_size({'width':width,'height':844})
  for tab in ['console','notes']:
   page.locator('#tab-'+tab).click()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),'overflow '+tab+str(width)
 page.set_viewport_size({'width':390,'height':844});page.locator('#tab-console').click()
 assert page.locator('#pfd-viewport').evaluate('(e)=>e.scrollWidth>e.clientWidth')
 page.locator('#pfd-viewport').evaluate('(e)=>{e.scrollLeft=e.scrollWidth;e.scrollTop=200}')
 assert page.locator('#pfd-viewport').evaluate('(e)=>e.scrollLeft>0')
 page.locator('#pfd-panel').screenshot(path=str(root/'pfd-mobile-pan.png'))
 page.locator('#pfd-viewport').evaluate('(e)=>{e.scrollLeft=0;e.scrollTop=0}')
 page.screenshot(path=str(root/'mobile.png'),full_page=True)
 page.locator('#pfd-fit').click()
 assert page.locator('#pfd').bounding_box()['width']<=page.locator('#pfd-viewport').bounding_box()['width']
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('#pfd-panel').screenshot(path=str(root/'pfd-mobile-fit.png'))
 assert not errors,errors
 assert not requests,requests
 result={'browser':'headless Microsoft Edge','passed':True,'checks':['offline local-file startup','integrated console','engineering PFD / 14 live streams','unique IDs / visible product and recycle labels','equipment tags / dashed temperature-control instrumentation','PFD zoom and fit controls','PFD text inside drawing sheet','PFD live feed-rate updates','mobile PFD internal pan and fit','initial chart state markers','step','advance','aggregate CN diagnostics','disturbance','manual steam dynamics','PI mode and setpoint','recycle shutdown/freshwater replacement','mass balance','run/pause','CSV download','notes','reset','manual DAF air dynamics','120-minute dual PI tracking','invalid composition guard','390px/768px overflow','no page errors','zero network requests'],'errors':errors,'network_requests':requests,'csv_rows':len(csv.splitlines())-1}
 (root/'browser-results.json').write_text(json.dumps(result,indent=2))
 print(json.dumps(result))
 b.close()
