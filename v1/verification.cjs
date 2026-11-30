const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model.js');
let cases=0;
for(let fat=0;fat<=100;fat+=10)for(let protein=0;protein<=100-fat;protein+=10)for(let r of [0,50,100]){const s=M.separate({flow:1234,fat,protein,rf:r,rp:r,rw:r});for(let i=0;i<3;i++)assert.ok(Math.abs(s.streams.reduce((a,row)=>a+row[i],0)-s.feed[i])<1e-9);assert.ok(s.streams.flat().every(v=>v>=0));cases++}
assert.throws(()=>M.separate({flow:100,fat:90,protein:20,rf:90,rp:90,rw:90}));
assert.equal(M.separate({flow:0,fat:65,protein:10,rf:95,rp:90,rw:95}).streams.flat().reduce((a,b)=>a+b),0);
let p={q:1,v:10,cin:1000,sp:400,kp:.002,ti:8,auto:true,manual:.4},s={t:0,c:100/.23,u:.4,i:0};
for(let n=0;n<1200;n++){s=M.step(s,p,.1);assert.ok(Number.isFinite(s.c)&&s.c>=0&&s.u>=0&&s.u<=1)}
assert.ok(Math.abs(s.c-400)<.1,'PI reaches feasible setpoint');
p.cin=1250;let old=s.c;s=M.step(s,p,.1);assert.ok(Math.abs(s.c-old)<10,'disturbance does not reset state');
for(let n=0;n<1200;n++)s=M.step(s,p,.1);assert.ok(Math.abs(s.c-400)<.1,'PI rejects feed disturbance');
p.sp=1;for(let n=0;n<1200;n++)s=M.step(s,p,.1);assert.ok(s.u<=1&&s.i<5,'saturation and anti-windup bounded');
const html=fs.readFileSync(__dirname+'/Meat-Process-Lab.html','utf8');const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]);assert.equal(scripts.length,2);scripts.forEach(code=>new vm.Script(code));assert.equal(scripts[0],fs.readFileSync(__dirname+'/model.js','utf8'));
console.log(`PASS ${cases} separation cases: component closure and nonnegativity`);console.log('PASS invalid composition and zero flow');console.log('PASS PI convergence, disturbance continuity/rejection, saturation, anti-windup');console.log('PASS embedded model equality and both script syntax checks');
