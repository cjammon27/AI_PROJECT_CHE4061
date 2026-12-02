/* 1-D axial heat equation teaching model; no radial pipe-wall or fluid convection. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.HeatModel=api})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
function config(length,n,alpha,dt){if(![length,n,alpha,dt].every(Number.isFinite)||length<=0||!Number.isInteger(n)||n<3||n>201||alpha<=0||dt<=0)throw Error('Invalid grid');const dx=length/(n-1),q=alpha*dt/(dx*dx);return {length,n,alpha,dt,dx,q,r:q/2}}
function initial(c,left=80,right=40,inside=20){if(![left,right,inside].every(Number.isFinite))throw Error('Invalid temperatures');return Array.from({length:c.n},(_,i)=>i===0?left:i===c.n-1?right:inside)}
function step(old,c,scheme){if(old.length!==c.n||old.some(v=>!Number.isFinite(v)))throw Error('Invalid state');const n=c.n,q=c.q,r=c.r,ans=old.slice();if(scheme==='FTCS'){for(let i=1;i<n-1;i++)ans[i]=old[i]+q*(old[i-1]-2*old[i]+old[i+1]);return ans}
if(scheme!=='CN')throw Error('Unknown scheme');const m=n-2,b=Array(m),d=Array(m),rhs=Array(m);for(let j=0;j<m;j++){const i=j+1;d[j]=1+2*r;rhs[j]=old[i]+r*(old[i-1]-2*old[i]+old[i+1]);if(j===0)rhs[j]+=r*old[0];if(j===m-1)rhs[j]+=r*old[n-1]}
for(let j=1;j<m;j++){const factor=-r/d[j-1];d[j]+=factor*r;rhs[j]-=factor*rhs[j-1]}
ans[n-2]=rhs[m-1]/d[m-1];for(let j=m-2;j>=0;j--)ans[j+1]=(rhs[j]+r*ans[j+2])/d[j];return ans}
return {config,initial,step}
});
