(function(g){
'use strict';
/** Implicit trapezoid: solve endpoint residual by fixed-point iteration. */
function cn(y0,f,h){
 if(!Array.isArray(y0)||!y0.every(Number.isFinite)||!(h>0&&Number.isFinite(h)))throw Error('Invalid CN inputs');
 const f0=f(y0);let y=y0.slice(),residual=Infinity;
 for(let iterations=1;iterations<=100;iterations++){
  const fy=f(y),next=y0.map((v,i)=>v+h*.5*(f0[i]+fy[i]));
  if(!next.every(Number.isFinite))throw Error('Nonfinite implicit iterate');
  const fn=f(next);residual=Math.max(...next.map((v,i)=>Math.abs(v-y0[i]-h*.5*(f0[i]+fn[i]))/(1+Math.abs(v))));
  y=next;if(residual<1e-11)return {y,iterations,residual};
 }
 throw Error('CN endpoint did not converge');
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sum=a=>a.reduce((s,v)=>s+v,0);
const groups=a=>[a[0],a[1]+a[2],a[3]+a[4]];
function defaults(){return {feed:1000/60,fat:.35,protein:.15,feedT:20,water:8,recycle:.65,sp:72,autoT:true,manualSteam:.35,kpT:.025,tiT:4,airSP:60000,autoAir:true,manualAir:.5,kpAir:.00008,tiAir:5,maxSteam:4,tauH:4,tauD:5,tauR:3,cp:3.5,steamH:2676,latent:60,UA:.2};}
function validate(p){
 for(const k of Object.keys(defaults()))if(typeof defaults()[k]==='number'&&!Number.isFinite(p[k]))throw Error('Nonfinite parameter: '+k);
 if(p.fat<0||p.protein<0||p.fat+p.protein>1)throw Error('Feed fractions must be nonnegative and sum to at most one');
 if(p.feed<0||p.water<0||p.recycle<0||p.recycle>.85||p.manualSteam<0||p.manualSteam>1||p.manualAir<0||p.manualAir>1||p.sp<20||p.sp>95||p.airSP<0||p.kpT<0||p.kpAir<0||p.UA<0||p.latent<0||[p.tauH,p.tauD,p.tauR,p.cp,p.steamH,p.maxSteam,p.tiT,p.tiAir].some(v=>v<=0))throw Error('Parameter outside assumed range');
}
function initial(p=defaults()){
 validate(p);const y=[65,12,12,7,4,100*p.cp*55,90,1,2,3,4,28,.2,.5,1,.3,.35,0,.5,0,0,0,0,0,0,0];
 return {t:0,y,initial:groups(y.slice(0,5).map((v,i)=>v+y[6+i]+y[11+i])),solver:{residual:0,iterations:0,substeps:0,rejected:0}};
}
function rates(y,p){
 const H=y.slice(0,5),D=y.slice(6,11),R=y.slice(11,16),hm=sum(H),rm=sum(R);
 const temperature=y[5]/(p.cp*hm),steam=p.maxSteam*y[16];
 const recycleOut=R.map(v=>v*(rm>0?Math.min(1/p.tauR,p.water/rm):0));
 const overflow=R.map((v,i)=>v/p.tauR-recycleOut[i]);
 const fresh=Math.max(0,p.water-sum(recycleOut));
 const feed=[p.feed*(1-p.fat-p.protein),p.feed*p.fat,0,p.feed*p.protein,0];
 const heaterOut=H.map(v=>v/p.tauH);
 const proteinProduct=heaterOut.map((v,i)=>v*[.02,.02,.02,.03,.9][i]);
 const fatProduct=heaterOut.map((v,i)=>(v-proteinProduct[i])*[.015,.05,.9,.01,.01][i]);
 const wastewater=heaterOut.map((v,i)=>v-proteinProduct[i]-fatProduct[i]);
 const skim=D.map((v,i)=>i===0||i===3?0:v*([0,.08,.04,0,.03][i]+[0,.3,.6,0,.4][i]*y[18]));
 skim[0]=.1*sum(skim)*D[0]/(D[0]+1);
 const clarified=D.map(v=>v/p.tauD),recycleIn=clarified.map(v=>v*p.recycle),purge=clarified.map(v=>v*(1-p.recycle));
 const melt=.4/(1+Math.exp(-(temperature-45)/4))*H[1];
 const coag=.25/(1+Math.exp(-(temperature-65)/4))*H[3];
 const externalIn=groups(feed);externalIn[0]+=fresh+steam;
 const externalOut=groups(fatProduct.map((v,i)=>v+proteinProduct[i]+skim[i]+purge[i]+overflow[i]));
 const airC=1e6*(D[1]+D[2]+D[4])/Math.max(sum(D),1e-9);
 const dissolvedC=1e6*D[3]/Math.max(sum(D),1e-9);
 const rawT=.35+p.kpT*(p.sp-temperature)+y[17],rawA=.5+p.kpAir*(airC-p.airSP)+y[19];
 const commandT=p.autoT?clamp(rawT,0,1):p.manualSteam,commandA=p.autoAir?clamp(rawA,0,1):p.manualAir;
 return {H,D,R,temperature,steam,recycleOut,recycleIn,overflow,fresh,feed,heaterOut,proteinProduct,fatProduct,wastewater,skim,clarified,purge,melt,coag,externalIn,externalOut,airC,dissolvedC,rawT,rawA,commandT,commandA};
}
function derivative(y,p){
 const r=rates(y,p),d=Array(y.length).fill(0);
 for(let i=0;i<5;i++){
  d[i]=r.feed[i]+r.recycleOut[i]+(i===0?r.fresh+r.steam:0)-r.heaterOut[i];
  d[6+i]=r.wastewater[i]-r.clarified[i]-r.skim[i];
  d[11+i]=r.recycleIn[i]-r.recycleOut[i]-r.overflow[i];
 }
 d[1]-=r.melt;d[2]+=r.melt;d[3]-=r.coag;d[4]+=r.coag;
 d[5]=p.cp*(p.feed*p.feedT+r.fresh*20+sum(r.recycleOut)*25-sum(r.heaterOut)*r.temperature)+r.steam*p.steamH-p.UA*(r.temperature-20)-p.latent*r.melt;
 d[16]=(r.commandT-y[16])/.5;
 d[17]=p.autoT?p.kpT*(p.sp-r.temperature)/p.tiT+(r.commandT-r.rawT)/2:(p.manualSteam-.35-p.kpT*(p.sp-r.temperature)-y[17])/.5;
 d[18]=(r.commandA-y[18])/.7;
 d[19]=p.autoAir?p.kpAir*(r.airC-p.airSP)/p.tiAir+(r.commandA-r.rawA)/2:(p.manualAir-.5-p.kpAir*(r.airC-p.airSP)-y[19])/.5;
 for(let i=0;i<3;i++){d[20+i]=r.externalIn[i];d[23+i]=r.externalOut[i];}
 return d;
}
function step(s,p,dt){
 validate(p);if(!(Number.isFinite(dt)&&dt>0&&dt<=10))throw Error('Advance must be >0 and ≤10 min');
 let y=s.y.slice(),remaining=dt,substeps=0,rejected=0,iterations=0,residual=0;
 while(remaining>1e-12){
  let h=Math.min(.1,remaining),sol;
  while(true){
   try{
    sol=cn(y,z=>derivative(z,p),h);
    if(sol.y.slice(0,17).some(v=>v<0)||sol.y[16]>1||sol.y[18]<0||sol.y[18]>1)throw Error('Positivity or actuator bounds');
    break;
   }catch(e){rejected++;h/=2;if(h<1e-6)throw Error('Unable to solve safely: '+e.message);}
  }
  y=sol.y;remaining-=h;substeps++;iterations=Math.max(iterations,sol.iterations);residual=Math.max(residual,sol.residual);
 }
 return {t:s.t+dt,y,initial:s.initial.slice(),solver:{substeps,rejected,iterations,residual}};
}
function metrics(s,p){
 const r=rates(s.y,p),stored=groups(r.H.map((v,i)=>v+r.D[i]+r.R[i]));
 const closure=stored.map((v,i)=>v-s.initial[i]-s.y[20+i]+s.y[23+i]);
 const dy=derivative(s.y,p),accum=groups(dy.slice(0,5).map((v,i)=>v+dy[6+i]+dy[11+i]));
 return {...r,stored,closure,accum,reused:sum(r.recycleOut),returnContaminants:sum(r.recycleOut.slice(1)),inTotal:sum(r.externalIn),outTotal:sum(r.externalOut),accumTotal:sum(accum),totalClosure:sum(closure),holdup:sum(stored),waterSavings:100*sum(r.recycleOut)/Math.max(p.water,1e-9),saturatedT:s.y[16]>.995||s.y[16]<.005,saturatedAir:s.y[18]>.995||s.y[18]<.005};
}
const M={cn,defaults,initial,rates,derivative,validate,groups,step,metrics};g.MeatModel=M;if(typeof module!=='undefined')module.exports=M;
})(globalThis);
