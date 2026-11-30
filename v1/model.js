(function(g){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function separate(p){
 const vals=Object.values(p);if(!vals.every(Number.isFinite)||p.flow<0||p.fat<0||p.protein<0||p.fat+p.protein>100||[p.rf,p.rp,p.rw].some(v=>v<0||v>100))throw Error('Use nonnegative feed fractions with fat + protein ≤ 100%, and recoveries between 0 and 100%.');
 const feed=[p.flow*p.fat/100,p.flow*(100-p.fat-p.protein)/100,p.flow*p.protein/100];
 const r=p.rp/100,f=p.rf/100,w=p.rw/100;
 const solid=feed.map((v,i)=>v*(i===2?r:0.02));
 const liquid=feed.map((v,i)=>v-solid[i]);
 const fat=[liquid[0]*f,liquid[1]*(1-w),liquid[2]*0.1];
 const water=liquid.map((v,i)=>v-fat[i]);
 return {feed,streams:[fat,water,solid]};
}
function step(s,p,dt){
 if(!(dt>0&&dt<=0.2&&p.q>0&&p.v>0&&p.cin>=0&&p.ti>0))throw Error('Outside dynamic model domain');
 const e=s.c-p.sp, raw=0.4+p.kp*e+s.i;
 const command=p.auto?clamp(raw,0,1):clamp(p.manual,0,1);
 const i=p.auto?s.i+((raw>=1&&e>0)||(raw<=0&&e<0)?0:p.kp*e/p.ti*dt):command-0.4-p.kp*e;
 const u=command+(s.u-command)*Math.exp(-dt/1);
 const k=0.01+0.3*u,a=p.q/p.v+k,ss=(p.q/p.v)*p.cin/a;
 const c=ss+(s.c-ss)*Math.exp(-a*dt);
 return {t:s.t+dt,c,u,i};
}
const M={separate,step};g.MeatModel=M;if(typeof module!=='undefined')module.exports=M;
})(globalThis);