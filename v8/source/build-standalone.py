"""Export page 2 and the two-page offline HTML without changing originals."""
from pathlib import Path
import base64
import re
ROOT = Path(__file__).resolve().parent
DOWNLOADS = Path.home() / 'Downloads'
home = (ROOT / 'START-HERE.html').read_text(encoding='utf-8')
heat = (ROOT / 'HEAT-DIFFUSION.html').read_text(encoding='utf-8')
model = (ROOT / 'heat-model.js').read_text(encoding='utf-8')
notebook = (ROOT / 'HeatDiffusion_CrankNicolson.ipynb').read_bytes()
heat = heat.replace('<script src="heat-model.js"></script>', '<script>' + model + '</script>')
assert '<script src="heat-model.js"></script>' not in heat
heat = heat.replace('href="HeatDiffusion_CrankNicolson.ipynb"', 'href="data:application/x-ipynb+json;base64,' + base64.b64encode(notebook).decode() + '"')
standalone = heat.replace('href="START-HERE.html"', 'href="OPEN-ME-Conner-v8-Two-Pages.html"')
(DOWNLOADS / 'OPEN-PAGE-2-Conner-v8.html').write_text(standalone, encoding='utf-8')
# Fill the tested standalone wrapper template with the current pages.
old = (ROOT / 'standalone.template.html').read_text(encoding='utf-8')
home = home.replace('href="HEAT-DIFFUSION.html"', 'href="#page2" data-switch="second"')
heat = heat.replace('href="START-HERE.html"', 'href="#page1" data-switch="first"')
bridge = "<script>document.querySelectorAll('[data-switch]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();parent.postMessage({kind:'conner-v5-nav',page:link.dataset.switch},'*')}));</script>"
home = home.replace('</body></html>', bridge + '</body></html>')
heat = heat.replace('</body></html>', bridge + '</body></html>')
for marker, content in [('@@PAGE1@@', home), ('@@PAGE2@@', heat)]:
    assert old.count(marker) == 1
    old = old.replace(marker, base64.b64encode(content.encode('utf-8')).decode())
(DOWNLOADS / 'OPEN-ME-Conner-v8-Two-Pages.html').write_text(old, encoding='utf-8')
print('Wrote single-file page 2 and two-page site')
