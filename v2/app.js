'use strict';
const $=id=>document.getElementById(id),M=MeatModel;
const specs={
 'feed-inputs':[['feed','Prepared feed','kg/min',0,60,.1],['fat','Fat fraction','kg fat/kg feed',0,1,.01],['protein','Protein fraction','kg protein/kg feed',0,1,.01],['feedT','Feed temperature','°C',5,45,1],['water','Mixed process-water demand','kg/min',0,20,.1],['recycle','Clarified water to reuse','fraction · remainder purged',0,.85,.05]],
 'thermal-inputs':[['sp','Temperature setpoint','°C',20,95,1],['manualSteam','Manual steam valve','fraction of 4 kg/min',0,1,.05]],
 'air-inputs':[['airSP','Suspended-load setpoint','mg/kg',1000,200000,1000],['manualAir','Manual air effectiveness','normalized fraction',0,1,.05]],
 'tuning-inputs':[['kpT','Temperature Kp','fraction/°C',0,.15,.005],['tiT','Temperature Ti','min',.5,30,.5],['kpAir','DAF Kp','fraction/(mg/kg)',0,.0005,.00001],['tiAir','DAF Ti','min',.5,30,.5]]
};
let p=M.defaults(),state=M.initial(p),history=[],running=false,timer=null,valid=true;
const sum=a=>a.reduce((v,x)=>v+x,0),f=(x,n=2)=>Number(x).toFixed(n),sci=x=>Math.abs(x)<1e-13?'0.0e+0':x.toExponential(2);
Object.entries(specs).forEach(([target,rows])=>{$(target).innerHTML=rows.map(([id,label,unit,min,max,step])=>`<label class="control" for="${id}"><span>${label}<small>${unit}</small></span><input type="number" id="${id}" min="${min}" max="${max}" step="any" value="${p[id]}" aria-label="${label}"></label>`).join('');rows.forEach(([id])=>$(id).addEventListener('input',change));});
function readInputs(){
 const q={...p};Object.values(specs).flat().forEach(([id])=>{if($(id).value==='')throw Error('Enter a number for '+id);q[id]=Number($(id).value)});
 q.autoT=$('autoT').checked;q.autoAir=$('autoAir').checked;M.validate(q);
 Object.values(specs).flat().forEach(([id,,unit,min,max])=>{if(q[id]<min||q[id]>max)throw Error(id+' is outside the assumed input range ('+min+'–'+max+' '+unit+')')});return q;
}
function change(){try{p=readInputs();valid=true;record();render()}catch(e){valid=false;pause();$('status').textContent=e.message;$('status').className='status error';['run','step','advance','disturb','export'].forEach(id=>$(id).disabled=true);}}
function snapshot(){
 const m=M.metrics(state,p),row={time_min:state.t,temperature_C:m.temperature,setpoint_C:p.sp,steam_kg_min:m.steam,steam_valve_fraction:state.y[16],DAF_suspended_mg_kg:m.airC,DAF_soluble_protein_mg_kg:m.dissolvedC,DAF_setpoint_mg_kg:p.airSP,air_fraction:state.y[18],freshwater_kg_min:m.fresh,reused_kg_min:m.reused,recycle_contaminants_kg_min:m.returnContaminants,holdup_kg:m.holdup,external_in_kg_min:m.inTotal,external_out_kg_min:m.outTotal,accumulation_kg_min:m.accumTotal,total_closure_kg:m.totalClosure,water_closure_kg:m.closure[0],fat_closure_kg:m.closure[1],protein_closure_kg:m.closure[2],CN_scaled_residual:state.solver.residual,CN_iterations:state.solver.iterations,CN_substeps:state.solver.substeps,CN_rejections:state.solver.rejected};
 const names=['W','Fs','Fl','Pn','Pc'];for(const [key,stream] of [['feed',m.feed],['fat_product',m.fatProduct],['protein_product',m.proteinProduct],['wastewater',m.wastewater],['DAF_skim',m.skim],['clarified',m.clarified],['recycle_in',m.recycleIn],['reuse',m.recycleOut],['purge',m.purge],['overflow',m.overflow]])stream.forEach((v,i)=>row[key+'_'+names[i]+'_kg_min']=v);
 state.y.forEach((v,i)=>row['state_'+i]=v);Object.entries(p).forEach(([k,v])=>row['parameter_'+k]=v);return row;
}
function record(){history.push(snapshot())}
function historyCSV(){const cols=Object.keys(history[0]);return cols.join(',')+'\n'+history.map(row=>cols.map(k=>row[k]).join(',')).join('\n')+'\n'}
function advance(dt){if(!valid)return;try{let left=dt,aggregate={substeps:0,rejected:0,iterations:0,residual:0};while(left>1e-8){const h=Math.min(.1,left);state=M.step(state,p,h);aggregate.substeps+=state.solver.substeps;aggregate.rejected+=state.solver.rejected;aggregate.iterations=Math.max(aggregate.iterations,state.solver.iterations);aggregate.residual=Math.max(aggregate.residual,state.solver.residual);record();left-=h}state={...state,solver:aggregate};history[history.length-1]=snapshot();render()}catch(e){pause();valid=false;$('status').textContent='Solver stopped: '+e.message;$('status').className='status error';['run','step','advance','export'].forEach(id=>$(id).disabled=true);}}
function pause(){running=false;clearInterval(timer);timer=null;$('run').textContent='Run simulation';$('run-state').textContent='PAUSED'}
function reset(){pause();p=M.defaults();state=M.initial(p);Object.values(specs).flat().forEach(([id])=>$(id).value=p[id]);$('autoT').checked=p.autoT;$('autoAir').checked=p.autoAir;valid=true;history=[];record();render()}
function render(){
 const m=M.metrics(state,p);$('clock').textContent=f(state.t,1);$('run-state').textContent=running?'RUNNING':'PAUSED';$('temperature').textContent=f(m.temperature,1);$('steam').textContent=f(m.steam);$('steam-valve').textContent=f(state.y[16]*100,1);$('sp-readout').textContent=f(p.sp,0);$('freshwater').textContent=f(m.fresh);$('reuse').textContent=f(m.reused);$('load').textContent=f(m.airC,0);$('air-valve').textContent=f(state.y[18]*100,1);
 $('manualSteam').disabled=p.autoT;$('manualAir').disabled=p.autoAir;['kpT','tiT'].forEach(id=>$(id).disabled=!p.autoT);['kpAir','tiAir'].forEach(id=>$(id).disabled=!p.autoAir);
 ['run','step','advance','disturb','export'].forEach(id=>$(id).disabled=false);
 const rate=a=>f(sum(a))+' kg/min',fraction=(a,i)=>sum(a)>0?f(100*M.groups(a)[i]/sum(a),1)+'%':'—';
 $('pfd-feed').textContent=rate(m.feed);$('pfd-feed-composition').textContent=`F ${fraction(m.feed,1)} / P ${fraction(m.feed,2)}`;
 $('pfd-steam-rate').textContent=f(m.steam)+' kg/min';$('pfd-steam-energy').textContent=f(m.steam*p.steamH/60,1)+' kW gross enthalpy';$('pfd-valve').textContent=f(state.y[16]*100,1)+'% open';
 $('pfd-tic').textContent=`SP ${f(p.sp,1)} °C · ${p.autoT?'PI':'MANUAL'}`;$('pfd-temperature').textContent=f(m.temperature,1)+' °C';$('pfd-heater').textContent=f(m.temperature,1)+' °C · '+f(sum(m.H),1)+' kg';
 $('pfd-makeup').textContent=f(m.fresh)+' kg/min · water';$('pfd-hot').textContent=rate(m.heaterOut);$('pfd-liquid').textContent=rate(m.heaterOut.map((v,i)=>v-m.proteinProduct[i]));
 $('pfd-protein').textContent=rate(m.proteinProduct);$('pfd-protein-comp').textContent=fraction(m.proteinProduct,2)+' protein · wet solids';$('pfd-fat').textContent=rate(m.fatProduct);$('pfd-fat-comp').textContent=fraction(m.fatProduct,1)+' fat';
 $('pfd-wastewater').textContent=rate(m.wastewater);$('pfd-skim').textContent=rate(m.skim);$('pfd-skim-comp').textContent=`F ${f(M.groups(m.skim)[1],2)} / Pcoag ${f(M.groups(m.skim)[2],2)} kg/min`;
 $('pfd-daf').textContent=f(m.airC,0)+' mg/kg suspended';$('pfd-clarified').textContent=rate(m.clarified);$('pfd-soluble').textContent='Psol '+f(m.dissolvedC/1000,1)+'k mg/kg';$('pfd-purge').textContent=f(sum(m.purge));$('pfd-recycle-in').textContent=rate(m.recycleIn);$('pfd-bleed').textContent=f(sum(m.overflow));
 $('pfd-tank').textContent=f(sum(m.R),1)+' kg';$('pfd-reuse').textContent=f(m.reused)+' kg/min · assumed 25 °C';$('pfd-reuse-comp').textContent=`Residual fat + protein ${f(m.returnContaminants,3)} kg/min; not fresh-water quality`;$('pfd-air').textContent=`${f(state.y[18]*100,1)}% · ${p.autoAir?'PI':'MANUAL'} · SP ${f(p.airSP/1000,0)}k mg/kg`;
 $('return-info').innerHTML=`↶ TK-301 → H-101: <b>${f(m.reused)} kg/min</b> returned mixture, including <b>${f(m.returnContaminants,3)} kg/min fat + protein</b>. Fresh makeup <b>${f(m.fresh)} kg/min</b> closes a <b>${f(p.water)} kg/min</b> mixed-water demand. Reuse is not fresh-water quality.`;
 $('thermal-info').textContent=`Steam gross enthalpy: ${f(m.steam*p.steamH/60,1)} kW · 100% condensate included`;
 $('transform-info').textContent=`Fat melting: ${f(m.melt)} · Protein coagulation: ${f(m.coag)} kg/min`;
 for(const [id,value] of [['mass-in',m.inTotal],['mass-out',m.outTotal],['mass-accum',m.accumTotal],['holdup',m.holdup]])$(id).textContent=f(value,3);
 for(const [id,value] of [['mass-closure',m.totalClosure],['water-closure',m.closure[0]],['fat-closure',m.closure[1]],['protein-closure',m.closure[2]]])$(id).textContent=sci(value);
 $('solver').textContent=`Crank–Nicolson · max h 0.1 min · last advance: ${state.solver.substeps} accepted substep(s), ${state.solver.rejected} rejected trial(s), max ${state.solver.iterations} iterations · worst scaled endpoint residual ${sci(state.solver.residual)} (limit 1e−11).`;
 const rows=[['Prepared feed',m.feed],['Freshwater',[m.fresh,0,0,0,0]],['Condensed steam',[m.steam,0,0,0,0]],['Heater discharge',m.heaterOut],['Fat-rich product',m.fatProduct],['Protein-rich solids',m.proteinProduct],['Wastewater to DAF',m.wastewater],['DAF fat + protein skim',m.skim],['Clarified DAF outlet',m.clarified],['Clarified to reuse tank',m.recycleIn],['Reuse to heater (internal)',m.recycleOut],['Clarified-water purge',m.purge],['Reuse-tank excess bleed',m.overflow]];
 $('stream-rows').innerHTML=rows.map(([label,x])=>'<tr><td>'+label+'</td><td>'+f(sum(x),3)+'</td>'+M.groups(x).map(v=>'<td>'+f(v,3)+'</td>').join('')+'</tr>').join('');
 const skim=M.groups(m.skim);$('dissolved-info').textContent=`Skim captures ${f(skim[1],3)} kg/min fat and ${f(skim[2],3)} kg/min coagulated protein, plus ${f(skim[0],3)} kg/min entrained water. Clarified soluble/native protein: ${f(m.dissolvedC,0)} mg/kg. This soluble load remains in both purge and process-water recycle.`;
 const warning=[m.saturatedT?'Steam actuator at limit; temperature setpoint may be unreachable.':'',m.saturatedAir?'DAF air at limit; suspended-load setpoint may be unreachable.':'',m.temperature<20||m.temperature>95?'Temperature outside assumed 20–95 °C domain; no boiling/pressure prediction.':''].filter(Boolean).join(' ');
 $('status').className='status'+(warning?' warning':'');$('status').textContent=`${running?'Running':'Paused'} · Steam ${p.autoT?'PI':'manual'} / DAF ${p.autoAir?'PI':'manual'} · ${warning||'Inventories and recycle are coupled. Warm-start transient; all coefficients assumed.'}`;
 draw('thermal-chart',[['temperature_C','#205944',''],['setpoint_C','#ad7c23','6 4'],['steam_valve_pct','#497f95','3 3']],Math.max(100,m.temperature*1.05),'°C / valve %');
 draw('daf-chart',[['DAF_suspended_mg_kg','#205944',''],['DAF_setpoint_mg_kg','#ad7c23','6 4']],0,'mg/kg');
}
function draw(id,series,fixedMax,unit){
 const start=Math.max(0,state.t-120),end=Math.max(start+10,state.t),all=history.filter(v=>v.time_min>=start),stride=Math.max(1,Math.floor(all.length/800)),rows=all.filter((r,i)=>i%stride===0||i===all.length-1);
 const value=(r,key)=>key==='steam_valve_pct'?100*r.steam_valve_fraction:r[key];const ymax=fixedMax||Math.max(1000,...rows.flatMap(r=>series.map(([key])=>value(r,key))))*1.1;
 const x=t=>55+440*(t-start)/(end-start),y=v=>205-175*v/ymax;let svg=`<text x="55" y="15" fill="#626d66" font-size="11" font-family="Consolas,monospace">${unit}</text>`;
 for(let j=0;j<5;j++){const v=j*ymax/4;svg+=`<path d="M55 ${y(v)}H495" stroke="#d6d9cf"/><text x="49" y="${y(v)+4}" text-anchor="end" fill="#626d66" font-size="11" font-family="Consolas,monospace">${v>=1000?f(v/1000,0)+'k':f(v,0)}</text>`;const t=start+(end-start)*j/4;svg+=`<text x="${x(t)}" y="224" text-anchor="middle" fill="#626d66" font-size="10" font-family="Consolas,monospace">${f(t,1)}</text>`}
 svg+='<text x="492" y="242" text-anchor="end" fill="#626d66" font-size="10">Time / min · latest 120</text>';
 series.forEach(([key,color,dash])=>{svg+=`<polyline points="${rows.map(r=>x(r.time_min)+','+y(value(r,key))).join(' ')}" stroke="${color}" fill="none" stroke-width="2.3" stroke-dasharray="${dash}"/>`;if(rows.length===1)svg+=`<circle cx="${x(rows[0].time_min)}" cy="${y(value(rows[0],key))}" r="3" fill="${color}"/>`});$(id).innerHTML=svg;
}
$('run').onclick=()=>{if(running)pause();else{running=true;$('run').textContent='Pause simulation';timer=setInterval(()=>advance(.1),100)}render()};
$('step').onclick=()=>advance(.1);$('advance').onclick=()=>advance(10);$('reset').onclick=reset;
$('disturb').onclick=()=>{$('feed').value=Math.min(60,p.feed*1.25);change()};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([historyCSV()],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Meat-Process-Lab-v2-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('autoT').onchange=change;$('autoAir').onchange=change;
for(const tab of ['console','notes'])$('tab-'+tab).onclick=()=>{for(const id of ['console','notes']){$(id).hidden=id!==tab;$('tab-'+id).setAttribute('aria-selected',String(id===tab));$('tab-'+id).setAttribute('aria-pressed',String(id===tab))}};
let pfdScale=1;
function zoomPFD(scale){pfdScale=Math.max(.2,Math.min(2,scale));$('pfd').style.width=(1280*pfdScale)+'px';$('pfd-scale').textContent=Math.round(100*pfdScale)+'%'}
$('pfd-zoom-in').onclick=()=>zoomPFD(pfdScale+.15);$('pfd-zoom-out').onclick=()=>zoomPFD(pfdScale-.15);$('pfd-fit').onclick=()=>zoomPFD(Math.min(1,($('pfd-viewport').clientWidth-4)/1280));
window.Lab={get state(){return state},get parameters(){return {...p}},get history(){return history},metrics:()=>M.metrics(state,p),advance,reset,historyCSV};
record();render();
