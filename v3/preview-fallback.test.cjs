const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('START-HERE.html','utf8');
for(const name of ['water','fat','protein','feed','temperature']) {
  const el=html.match(new RegExp(`<input[^>]*id="${name}"[^>]*>`));
  assert(el&&/value="[0-9.]+"/.test(el[0]), `A static default is visible for ${name}`);
}
for(const name of ['tank-chart','outlet-chart']) {
  const inner=html.match(new RegExp(String.raw`<svg[^>]*id="${name}"[^>]*>([\s\S]*?)<\/svg>`));
  assert(inner&&/<path\b/.test(inner[1])&&/<text\b/.test(inner[1]),`${name} has static axes and traces when scripts are unavailable`);
}
for (const name of ['clock','purity','skim','bottom-protein']) {
  const el=html.match(new RegExp(String.raw`id="${name}"[^>]*>([^<]+)<`));
  assert(el && !/[—-]/.test(el[1]) && !/^0[.]0$/.test(el[1]), `${name} has a sample-run value`);
}
for (const id of ['tank-chart-mobile','outlet-chart-mobile']) {
 const svg=html.match(new RegExp(String.raw`<svg[^>]*id="${id}"[^>]*>([\s\S]*?)<\/svg>`));
 assert(svg && /<path\b/.test(svg[1]),`${id} supplies readable narrow axes without JavaScript`);
}
assert(!html.includes('Loading model…'),'No indefinite loading copy when scripts are unavailable');
console.log('Static graph and input fallback verified');
