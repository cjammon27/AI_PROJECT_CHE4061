(()=>{'use strict';const M=window.WaterModel,$=id=>document.getElementById(id),fmt=(x,n=2)=>Number(x).toFixed(n);let p=M.defaults(),state=M.initial(p),history=[],timer=null;
const keys=['water','fat','protein','feed','temperature','air','conditioned','tau'];
const presets={base:{},'fat-rich':{water:75,fat:20,protein:5},'protein-rich':{water:75,fat:7,protein:18},cool:{temperature:22}};
function snapshot(){const m=M.metrics(state,p);history.push({time:state.time,water:m.tankWaterMgKg,fat:m.tankFatMgKg,protein:m.tankProteinMgKg,skimFat:m.skimGroup[1],skimProtein:m.skimGroup[2],purity:m.waterPurity,temperature:state.temperature,closure:Math.max(...m.closure.map(Math.abs))});if(history.length>1600)history.shift()}
function inputs(){for(const k of keys)$(k).value=Number(p[k].toFixed(6))}
function setInput(k){const value=Number($(k).value);if(!$(k).value.trim()||!Number.isFinite(value)||!$(k).checkValidity()){inputs();$('status').textContent='Input rejected: use the displayed limits.';$('status').className='error';return}
 const next={...p,[k]:value};if(['water','fat','protein'].includes(k)){const others=['water','fat','protein'].filter(x=>x!==k),remaining=100-value,oldSum=p[others[0]]+p[others[1]];next[others[0]]=oldSum>0?remaining*p[others[0]]/oldSum:remaining/2;next[others[1]]=remaining-next[others[0]]}
 try{M.validate(next);p=next;$('preset').value='custom';inputs();snapshot();render()}catch(e){inputs();$('status').textContent=e.message;$('status').className='error'}}
keys.forEach(k=>$(k).addEventListener('change',()=>setInput(k)));inputs();
function escape(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function plot(id,series,unit,maxValue,rightKind=null){
 const svg=$(id),compact=svg.clientWidth<560,W=compact?390:760,H=compact?330:300;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const left=compact?54:70,right=compact?340:684,top=compact?62:48,bottom=compact?267:246;
 const windowStart=Math.max(0,state.time-120),rows=history.filter(r=>r.time>=windowStart),stride=Math.max(1,Math.ceil(rows.length/600));
 let samples=rows.filter((_,i)=>i%stride===0);if(rows.length&&samples.at(-1)!==rows.at(-1))samples.push(rows.at(-1));
 const start=windowStart,span=Math.max(10,state.time-start),xx=t=>left+(right-left)*(t-start)/span;
 const niceMax=value=>{const power=10**Math.floor(Math.log10(Math.max(value,1e-9))),v=value/power;return (v<=1?1:v<=2?2:v<=5?5:10)*power};
 const ymax=niceMax(maxValue),yy=(v,max)=>bottom-(bottom-top)*Math.max(0,Math.min(1,v/max));
 const tick=v=>v===0?'0':v>=1000000?fmt(v/1000000,1)+'M':v>=1000?`${fmt(v/1000,v>=10000?0:1)}k`:v>=1?fmt(v,1):fmt(v,2);
 const rightMax=rightKind==='water'?1000000:100;
 const axisColor='#526b63',gridColor='#dce7e3';
 let out=`<defs><clipPath id="${id}-clip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs>`;
 out+=`<rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="2" fill="#f9fcfa"/>`;
 out+=`<text x="${left}" y="${compact?23:28}" font-size="${compact?13:14}" font-weight="600" fill="#344c42">${unit}</text>`;
 if(rightKind)out+=`<text x="${right}" y="${compact?45:28}" text-anchor="end" font-size="${compact?12:13}" font-weight="600" fill="#257f9e">${rightKind==='water'?'Water · mg/kg':'Water purity · %'}</text>`;
 for(let i=0;i<=4;i++){
  const y=bottom-(bottom-top)*i/4;
  out+=`<path d="M${left} ${y}H${right}" stroke="${gridColor}" stroke-width="${i===0?1.5:1}"/>`;
  out+=`<text x="${left-9}" y="${y+4}" text-anchor="end" font-size="12" fill="${axisColor}">${tick(ymax*i/4)}</text>`;
  if(rightKind)out+=`<text x="${right+8}" y="${y+4}" font-size="12" fill="#257f9e">${rightKind==='water'?tick(rightMax*i/4):fmt(rightMax*i/4,0)+'%'}</text>`;
 }
 for(let i=0;i<=4;i++){
  const x=left+(right-left)*i/4,t=start+span*i/4;
  if(i>0&&i<4)out+=`<path d="M${x} ${top}V${bottom}" stroke="${gridColor}" stroke-width=".7" stroke-dasharray="3 6"/>`;
  out+=`<text x="${x}" y="${bottom+21}" text-anchor="middle" font-size="12" fill="${axisColor}">${fmt(t,0)}</text>`;
 }
 out+=`<text x="${right}" y="${H-8}" text-anchor="end" font-size="12" fill="${axisColor}">Simulated time · min</text>`;
 for(const [key,color,axis] of series){
  const cap=axis?rightMax:ymax,points=samples.map(r=>`${fmt(xx(r.time),2)} ${fmt(yy(r[key],cap),2)}`);
  out+=`<path d="${points.map((p,i)=>(i?'L':'M')+p).join(' ')}" fill="none" stroke="${color}" stroke-width="${compact?3.3:3.1}" stroke-linecap="round" stroke-linejoin="round" ${axis?'stroke-dasharray="8 5"':''} clip-path="url(#${id}-clip)"/>`;
  if(samples.length){const r=samples.at(-1);out+=`<circle cx="${fmt(xx(r.time),2)}" cy="${fmt(yy(r[key],cap),2)}" r="4" fill="${color}" stroke="#fffefa" stroke-width="2"/>`}
 }
 out+=`<g id="${id}-cursor" pointer-events="none"></g><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="transparent"/>`;
 svg.innerHTML=out;
 const show=i=>{if(!samples.length)return;const idx=Math.max(0,Math.min(samples.length-1,i)),r=samples[idx],x=xx(r.time),g=svg.querySelector(`#${id}-cursor`);
  g.innerHTML=`<path d="M${fmt(x,2)} ${top}V${bottom}" stroke="#66887e" stroke-width="1" stroke-dasharray="4 4"/>`+series.map(([key,color,axis])=>`<circle cx="${fmt(x,2)}" cy="${fmt(yy(r[key],axis?rightMax:ymax),2)}" r="${compact?5:6}" fill="#fffefa" stroke="${color}" stroke-width="2.5"/>`).join('');
  const nf=x=>Math.round(x).toLocaleString('en-US');
  const result=id==='tank-chart'?`At ${fmt(r.time,1)} min: water ${nf(r.water)} mg/kg · fat ${nf(r.fat)} mg/kg · protein ${nf(r.protein)} mg/kg`:`At ${fmt(r.time,1)} min: skim fat ${fmt(r.skimFat,3)} kg/min · skim protein ${fmt(r.skimProtein,3)} kg/min · bottom water ${fmt(r.purity,2)}%`;
  $(id+'-readout').textContent=result;svg.dataset.cursor=String(idx);
 };
 show(samples.length-1);
 svg.onpointermove=e=>{const bounds=svg.getBoundingClientRect(),pos=(e.clientX-bounds.left)*W/bounds.width,t=start+(pos-left)/(right-left)*span;let best=0,distance=Infinity;for(let i=0;i<samples.length;i++){const d=Math.abs(samples[i].time-t);if(d<=distance){best=i;distance=d}}show(best)};
 svg.onpointerleave=()=>show(samples.length-1);
 svg.onkeydown=e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();show(Number(svg.dataset.cursor)+(e.key==='ArrowLeft'?-1:1))};
}
function render(){const m=M.metrics(state,p),t=M.total;const B=m.bottomGroup,S=m.skimGroup; $('clock').textContent=fmt(state.time,1);$('purity').textContent=fmt(m.waterPurity,2)+'%';$('skim').textContent=fmt(m.skimFatProtein,3);$('bottom-protein').textContent=fmt(m.bottomProteinMgKg,0);
 $('daf-d-feed').textContent=$('daf-m-feed').textContent=fmt(t(m.feed),2)+' kg/min';
 $('daf-d-skim').textContent=$('daf-m-skim').textContent=fmt(m.skimFatProtein,3)+' kg/min';
 $('daf-d-bottom').textContent=fmt(t(B),2)+' kg/min';
 $('daf-m-bottom').textContent=fmt(t(B),2)+' kg/min · '+fmt(m.waterPurity,2)+'% water';
 $('outlets').innerHTML=[['Top skim',S],['Bottom water-rich outlet',B]].map(([name,v])=>'<tr><td>'+escape(name)+'</td>'+[t(v),...v].map(x=>'<td>'+fmt(x,4)+'</td>').join('')+'</tr>').join('');
 $('detail').textContent='Bottom residual fat: '+fmt(m.bottomFatMgKg,0)+' mg/kg; protein: '+fmt(m.bottomProteinMgKg,0)+' mg/kg. Soluble protein in tank: '+fmt(m.solubleMgKg,0)+' mg/kg. Water mass fraction is not equivalent to safe or reusable water.';
 $('heat-duty').textContent=fmt(m.heatDuty,2);$('closure').textContent='Numerical component-balance residuals (water, fat, protein): '+m.closure.map(x=>x.toExponential(2)).join(' / ')+' kg. Relative to initial tank inventory and integrated external flows.';
 $('status').className='';$('status').textContent=(timer?'Running':'Paused')+' · '+fmt(state.time,1)+' min in the tank · '+fmt(state.temperature,1)+' °C';
 const visible=history.filter(r=>r.time>=Math.max(0,state.time-120));const tankMax=Math.max(1000,...visible.map(r=>Math.max(r.fat,r.protein)))*1.12;plot('tank-chart',[['water','#257f9e','water'],['fat','#9a5d18'],['protein','#92506e']],'Fat + protein · mg/kg',tankMax,'water');
 const maxSkim=Math.max(0.1,...visible.map(r=>Math.max(r.skimFat,r.skimProtein)))*1.15;plot('outlet-chart',[['skimFat','#9a5d18'],['skimProtein','#92506e'],['purity','#257f9e','purity']],'Top skim · kg/min',maxSkim,'purity')}
function advance(dt){try{const steps=Math.ceil(dt),h=dt/steps;for(let i=0;i<steps;i++){state=M.advance(state,p,h);snapshot()}render()}catch(e){pause();$('status').className='error';$('status').textContent=e.message}}
function pause(){if(timer){clearInterval(timer);timer=null}$('run').textContent='Run simulation'}
$('preset').onchange=()=>{const choice=$('preset').value;if(!Object.hasOwn(presets,choice))return;pause();const next={...M.defaults(),...presets[choice]};M.validate(next);p=next;state=M.initial(p);history=[];inputs();snapshot();for(let i=0;i<20;i++){state=M.advance(state,p,1);snapshot()}render()};
$('run').onclick=()=>{if(timer)pause();else{timer=setInterval(()=>advance(.2),100);$('run').textContent='Pause simulation'}render()};$('step').onclick=()=>advance(1);$('advance').onclick=()=>advance(10);$('cool').onclick=()=>{p={...p,temperature:22};$('preset').value='custom';inputs();snapshot();render()};$('reset').onclick=()=>{pause();p=M.defaults();state=M.initial(p);history=[];$('preset').value='base';inputs();snapshot();render()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();render()}});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(render,90)});
window.Lab={get state(){return state},get parameters(){return {...p}},get history(){return history},metrics:()=>M.metrics(state,p),advance,reset:()=>$('reset').click()};snapshot();for(let i=0;i<20;i++){state=M.advance(state,p,1);snapshot()}render();document.documentElement.classList.add('js-ready');})();