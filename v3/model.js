/* Educational DAF tank model; all capture constants are assumptions, not fitted performance. */
(function(root,factory){const m=factory();if(typeof module==='object'&&module.exports)module.exports=m;root.WaterModel=m})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const defaults=()=>({feed:10,water:87,fat:8,protein:5,temperature:55,ambient:22,air:0.8,conditioned:0.55,tau:10});
const finite=x=>typeof x==='number'&&Number.isFinite(x);
function validate(p){for(const k of ['feed','water','fat','protein','temperature','ambient','air','conditioned','tau'])if(!finite(p[k]))throw Error(k+' must be finite');
 if(p.feed<0||p.feed>30||p.tau<2||p.tau>40||p.temperature<20||p.temperature>85||p.ambient<10||p.ambient>35||p.air<0||p.air>1||p.conditioned<0||p.conditioned>1)throw Error('Input outside teaching range');
 if([p.water,p.fat,p.protein].some(x=>x<0||x>100)||Math.abs(p.water+p.fat+p.protein-100)>1e-7)throw Error('Feed fractions must sum to 100%');return true;}
const total=a=>a.reduce((s,v)=>s+v,0),group=a=>[a[0],a[1],a[2]+a[3]];
function initial(p=defaults()){validate(p);const mass=[87,8,2.75,2.25];return {time:0,mass,temperature:24,cumIn:[0,0,0],cumSkim:[0,0,0],cumBottom:[0,0,0],initial:group(mass)};}
function rates(s,p){validate(p);const [W,F,Pf,Ps]=s.mass,M=total(s.mass);if(M<=0||s.mass.some(v=>!finite(v)||v<0)||!finite(s.temperature))throw Error('Invalid tank state');
 const f=[p.feed*p.water/100,p.feed*p.fat/100,p.feed*p.protein*p.conditioned/100,p.feed*p.protein*(1-p.conditioned)/100];
 const qBottom=M/p.tau,bottom=s.mass.map(v=>qBottom*v/M);
 // Sigmoid is an illustrative mobility assumption; not a measured melting curve.
 const mobile=0.25+0.75/(1+Math.exp(-(s.temperature-38)/7));
 const skim=[0.0015*p.air*W,0.22*p.air*mobile*F,0.22*p.air*0.85*Pf,0];
 const d=s.mass.map((v,i)=>f[i]-bottom[i]-skim[i]);
 const dT=(p.feed/M)*(p.temperature-s.temperature)-(s.temperature-p.ambient)/45;
 return {feed:f,bottom,skim,d,dT,qBottom,mobile,heatDuty:p.feed*3.5*Math.max(0,p.temperature-p.ambient)/60};}
function metrics(s,p){const r=rates(s,p),B=group(r.bottom),S=group(r.skim),I=group(r.feed),stored=group(s.mass),closure=stored.map((v,i)=>v-s.initial[i]-s.cumIn[i]+s.cumSkim[i]+s.cumBottom[i]);
 return {...r,stored,feedGroup:I,skimGroup:S,bottomGroup:B,closure,waterPurity:B[0]/total(B)*100,skimFatProtein:S[1]+S[2],bottomFatMgKg:B[1]/total(B)*1e6,bottomProteinMgKg:B[2]/total(B)*1e6,tankFatMgKg:s.mass[1]/total(s.mass)*1e6,tankProteinMgKg:(s.mass[2]+s.mass[3])/total(s.mass)*1e6,tankWaterMgKg:s.mass[0]/total(s.mass)*1e6,solubleMgKg:s.mass[3]/total(s.mass)*1e6};}
function advance(state,p,dt=0.1){validate(p);if(!finite(dt)||dt<=0||dt>30)throw Error('Advance must be in (0,30] min');let s={...state,mass:[...state.mass],cumIn:[...state.cumIn],cumSkim:[...state.cumSkim],cumBottom:[...state.cumBottom],initial:[...state.initial]};
 const n=Math.ceil(dt/0.05),h=dt/n;
 for(let j=0;j<n;j++){const r=rates(s,p);let next=s.mass.map((v,i)=>v+h*r.d[i]);if(next.some(v=>v< -1e-9||!finite(v)))throw Error('Integration failed material bounds');next=next.map(v=>Math.max(0,v));
 s.mass=next;s.temperature+=h*r.dT;s.time+=h;const A=group(r.feed),S=group(r.skim),B=group(r.bottom);for(let i=0;i<3;i++){s.cumIn[i]+=h*A[i];s.cumSkim[i]+=h*S[i];s.cumBottom[i]+=h*B[i]}}
 return s;}
return {defaults,validate,initial,rates,metrics,advance,group,total};
});
