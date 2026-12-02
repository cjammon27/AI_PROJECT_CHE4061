const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('HEAT-DIFFUSION.html','utf8');
const diagram=html.split('<svg id="pipe-visual"')[1]?.split('</svg>')[0];
assert(diagram,'axial pipe illustration exists');
assert(/<clipPath[^>]*id="pipe-wall-clip"/.test(diagram),'temperature strips clipped to metal wall');
assert(/id="pipe-bore"/.test(diagram),'open, unfilled bore is visibly drawn');
assert(/id="pipe-left-rim"/.test(diagram)&&/id="pipe-right-rim"/.test(diagram),'both annular metal rims are visibly drawn');
assert(/id="pipe-strips"/.test(diagram),'calculated bands remain connected to illustration');
assert(/distance x/i.test(html)&&/metal wall/i.test(html)&&/no fluid flow/i.test(html),'axial coordinate, wall, and flow boundary explained');
assert(/cooler/i.test(diagram)&&/hot end/i.test(diagram),'end labels explain temperature direction');
assert(/id="pipe-right-label"[^>]*text-anchor="end"/.test(diagram),'long right-end states stay inside the SVG');
assert(!/marker-end=/.test(diagram),'coordinate must not resemble a process-flow arrow');
assert(/now\[i\]/.test(html)&&!/\(now\[i\]\+now\[i\+1\]\)\/2/.test(html),'wall colors use node-centered temperatures, not segment averages');
assert(/id="pipe-left-rim"/.test(diagram)&&/id="pipe-right-rim"/.test(diagram),'both visible annular rims have explicit targets');
assert(/get\('pipe-left-rim'\)\.setAttribute\('fill',temperatureColor\(left\)\)/.test(html),'left annulus uses exact fixed left node');
assert(/get\('pipe-right-rim'\)\.setAttribute\('fill',temperatureColor\(right\)\)/.test(html),'right annulus uses exact fixed right node');
assert(/class="pipe-axis-key"[^>]*>[^<]*x[^<]*distance/i.test(html),'phone has a readable HTML distance-coordinate label');
assert(/\.pipe-end-key,\.pipe-axis-key\{display:none\}/.test(html)&&/@media\(max-width:600px\)\{#pipe-visual text\{display:none\}\.pipe-axis-key\{display:block/.test(html),'distance label is displayed on phone');
assert(/pipe-color-key/.test(html),'temperature palette has an explicit legend');
assert(!/Source and scope/.test(html)&&!/<pre/.test(html),'no visible source listing or scope card');
assert(/step<=10000/.test(html)&&/profiles\.length/.test(html),'notebook history remains intact');
assert.equal((html.match(/class="question"/g)||[]).length,5,'five homework answers remain');
console.log('v8 pipe diagram geometry, semantics, data binding and retained content passed');

// Run the actual local page in an isolated installed Chrome, with no new dependency.
async function browserRegression(){
 const path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
 assert(fs.existsSync(chrome),'installed Chrome required for browser DOM regression');
 const scratch=path.join(os.homedir(),'AppData','Local','hermes','cache','scratch');
 fs.mkdirSync(scratch,{recursive:true});
 const profile=fs.mkdtempSync(path.join(scratch,'heat-v8-test-'));
 let child,ws,id=0;const pending=new Map();
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
  child=cp.spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'file:///'+path.join(__dirname,'HEAT-DIFFUSION.html').replace(/\\/g,'/')],{stdio:'ignore'});
  const portFile=path.join(profile,'DevToolsActivePort');let port;
  for(let n=0;n<80;n++){if(fs.existsSync(portFile)){port=Number(fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0]);break}await sleep(125)}
  assert(port,'headless Chrome started');
  let target;
  for(let n=0;n<40;n++){const pages=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();target=pages.find(x=>x.type==='page'&&x.url.includes('HEAT-DIFFUSION.html'));if(target)break;await sleep(100)}
  assert(target,'local heat page opened');
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
  ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const [resolve,reject]=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(Error(JSON.stringify(msg.error))):resolve(msg.result)}});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const k=++id;pending.set(k,[resolve,reject]);ws.send(JSON.stringify({id:k,method,params}))});
  const evaluate=async expr=>{const out=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.text);return out.result.value};
  for(let n=0;n<80;n++){if(await evaluate('document.readyState==="complete" && document.querySelectorAll("#pipe-strips rect").length===21'))break;await sleep(125)}
  assert.equal(await evaluate('document.querySelectorAll("#pipe-strips rect").length'),21);
  for(const width of [1366,390]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
   for(const [state,action] of [
    ['reset','document.getElementById("reset").click()'],
    ['uniform','for(const id of ["left","right","inside"])document.getElementById(id).value=40;document.getElementById("left").dispatchEvent(new Event("change"))'],
    ['reversed','document.getElementById("left").value=40;document.getElementById("right").value=100;document.getElementById("inside").value=20;document.getElementById("left").dispatchEvent(new Event("change"))']]){
    const v=await evaluate(`(() => {${action};const g=s=>getComputedStyle(document.querySelector(s));const color=s=>g(s).backgroundColor.match(/\\d+/g).slice(0,3).join(',');const fill=s=>g(s).fill.match(/\\d+/g).slice(0,3).join(',');return {legend:document.querySelector('.pipe-color-key').innerText,cool:color('.pipe-cool-swatch'),left:fill('#pipe-left-rim'),right:fill('#pipe-right-rim'),first:fill('#pipe-strips rect:first-child'),last:fill('#pipe-strips rect:last-child'),hot:g('.pipe-hot-swatch').display,gradient:g('.pipe-gradient').display,hotText:g('#pipe-hot-key').display,axis:g('.pipe-axis-key').display,overflow:document.documentElement.scrollWidth>innerWidth}})()`);
    assert(!v.overflow,`${width} ${state}: no overflow`);
    assert.equal(v.left,v.first,`${width} ${state}: left rim maps to node`);
    assert.equal(v.right,v.last,`${width} ${state}: right rim maps to node`);
    assert.equal(v.axis,width===390?'block':'none',`${width} ${state}: coordinate visible on phone`);
    if(state==='uniform'){
     assert.match(v.legend,/Uniform metal · 40 °C/,`${width} uniform: truthful legend`);
     assert.equal(v.cool,v.left,`${width} uniform: swatch matches actual wall`);
     for(const key of ['hot','gradient','hotText'])assert.equal(v[key],'none',`${width} uniform: ${key} hidden`);
    }else{
     assert.match(v.legend,/Cooler metal/);assert.match(v.legend,/Hotter metal/);
     for(const key of ['hot','gradient','hotText'])assert.notEqual(v[key],'none',`${width} ${state}: ${key} visible`);
    }
    console.log(`Browser ${width}px ${state}: legend, computed colors, rims and visibility passed`);
   }
  }
 }finally{
  if(ws&&ws.readyState===WebSocket.OPEN)ws.close();
  if(child){child.kill();await sleep(150)}
  fs.rmSync(profile,{recursive:true,force:true});
 }
}
browserRegression().catch(error=>{console.error(error);process.exitCode=1});
