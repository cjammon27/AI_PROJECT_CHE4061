const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('./model.js');
const sum=a=>a.reduce((s,v)=>s+v,0),results=[];
for(const recycle of [0,.35,.85])for(const mode of ['PI','off','full'])for(const fat of [.05,.65]){
 const p={...M.defaults(),recycle,fat,protein:.2,autoT:mode==='PI',manualSteam:mode==='full'?1:0,autoAir:mode==='PI',manualAir:mode==='full'?1:0};
 let s=M.initial(p),peakResidual=0,maxClosure=0;
 for(let i=0;i<600;i++){
  s=M.step(s,p,.1);const m=M.metrics(s,p);peakResidual=Math.max(peakResidual,s.solver.residual);maxClosure=Math.max(maxClosure,...m.closure.map(Math.abs));
  assert.ok(s.y.every(Number.isFinite));assert.ok(s.y.slice(0,17).every(v=>v>=0));assert.ok(s.y[18]>=0&&s.y[18]<=1);assert.ok(m.fresh>=0);
  assert.ok(Math.abs(sum(m.recycleOut)+m.fresh-p.water)<1e-10);
  assert.ok(Math.abs(m.inTotal-m.outTotal-m.accumTotal)<1e-9);assert.ok(maxClosure<1e-7);
 }
 const m=M.metrics(s,p);results.push({recycle,mode,fat,temperature:m.temperature,load:m.airC,closure:maxClosure,residual:peakResidual,holdup:m.holdup});
}
const p={...M.defaults(),autoT:false,autoAir:false};let x=M.initial(p).y;
// Independent explicit RK4 reference is TEST-ONLY, never used in the artifact.
const rhs=x=>M.derivative(x,p),h=.0005;
for(let i=0;i<2000;i++){
 const k1=rhs(x),k2=rhs(x.map((v,j)=>v+h*k1[j]/2)),k3=rhs(x.map((v,j)=>v+h*k2[j]/2)),k4=rhs(x.map((v,j)=>v+h*k3[j]));
 x=x.map((v,j)=>v+h*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6);
}
const error=dt=>{let s=M.initial(p);for(let i=0;i<Math.round(1/dt);i++)s=M.step(s,p,dt);return Math.sqrt(s.y.reduce((e,v,i)=>e+((v-x[i])/(1+Math.abs(x[i])))**2,0))};
const e1=error(.1),e2=error(.05);assert.ok(e1/e2>3.8&&e1/e2<4.2,'coupled process smooth convergence should be second order');
// Direct endpoint residual, independently recomputed for every coupled state.
let s=M.initial(p),n=M.step(s,p,.1),f0=M.derivative(s.y,p),f1=M.derivative(n.y,p);
const direct=Math.max(...n.y.map((v,i)=>Math.abs(v-s.y[i]-.05*(f0[i]+f1[i]))/(1+Math.abs(v))));assert.ok(direct<1e-11);
// A dirty recycle state must affect heater inflow immediately through the coupled RHS.
let dirty=M.initial(p),clean=M.initial(p);dirty.y[14]+=2;clean.y[11]+=2;
assert.ok(M.derivative(dirty.y,p)[3]>M.derivative(clean.y,p)[3]);
// Zero demand, zero feed, extreme temperature target and loading-step rejection remain conservative.
for(const q of [{...p,water:0,feed:0,recycle:.85},{...M.defaults(),sp:95,airSP:1000}]){
 let s=M.initial(q);for(let i=0;i<600;i++)s=M.step(s,q,.1);const m=M.metrics(s,q);assert.ok(m.closure.every(v=>Math.abs(v)<1e-7));assert.ok(s.y.slice(0,17).every(v=>v>=0));
}
let reject=M.initial(),pp=M.defaults();for(let i=0;i<2400;i++){if(i===1200)pp={...pp,feed:pp.feed*1.25};reject=M.step(reject,pp,.1)}
assert.ok(Math.abs(M.metrics(reject,pp).temperature-pp.sp)<.1);
const result={scenario_count:results.length,scenario_minutes:60,worst_component_closure_kg:Math.max(...results.map(r=>r.closure)),worst_scaled_residual:Math.max(...results.map(r=>r.residual)),coupled_CN_order_ratio:e1/e2,direct_endpoint_residual:direct,temperature_after_feed_step:M.metrics(reject,pp).temperature,scenarios:results};
fs.writeFileSync(__dirname+'/numerical-results.json',JSON.stringify(result,null,2));
console.log('PASS '+results.length+' 60-min corner scenarios, full endpoint residual, coupled second order, dirty-recycle feedback, zero-flow limits and PI feed-step rejection');
console.log(JSON.stringify({...result,scenarios:undefined}));
