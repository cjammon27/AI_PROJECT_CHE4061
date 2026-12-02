const assert=require('node:assert/strict'),M=require('./heat-model.js');
const c=M.config(.4,21,1.2e-5,10),start=M.initial(c,80,40,20);
assert.ok(Math.abs(c.q-.3)<1e-12);assert.equal(start.length,21);
for(const method of ['FTCS','CN']){
 let a=start.slice();for(let i=0;i<2000;i++)a=M.step(a,c,method);
 assert.equal(a[0],80);assert.equal(a[20],40);
 a.forEach((v,j)=>assert.ok(Math.abs(v-(80-2*j))<.0001,method+' steady '+j+' '+v));
 const constant=Array(21).fill(40);const next=M.step(constant,c,method);next.forEach(v=>assert.ok(Math.abs(v-40)<1e-9));
}
let high=M.config(.4,21,1.2e-5,25),f=M.initial(high,80,40,20),cn=f.slice();
for(let i=0;i<30;i++){f=M.step(f,high,'FTCS');cn=M.step(cn,high,'CN')}
assert.ok(high.q>.5);assert.ok(f.some(v=>v<-100||v>200),'FTCS should diverge');assert.ok(cn.every(v=>v>=20-1e-8&&v<=80+1e-8),'CN should stay bounded for case');
assert.throws(()=>M.config(.4,2,1e-5,10));assert.throws(()=>M.step(start,c,'bad'));
console.log('Heat model: FTCS/CN convergence, fixed ends, constant profile, instability and input bounds passed');
