const assert=require('node:assert/strict');const fs=require('node:fs');
const src=fs.readFileSync('index.template.html','utf8');
const mobile=src.split('<svg class="daf-mobile"')[1].split('</svg>')[0];
const desktop=src.split('<svg class="daf-desktop"')[1].split('</svg>')[0];
// A fixed-size marker keeps its arrowhead out of the trough and branch on a narrow screen.
for(const part of [mobile,desktop]) assert(/markerUnits="userSpaceOnUse"/.test(part),'arrowheads use fixed SVG units, not 4x pipe stroke');
const skim=mobile.match(/<path class="daf-pipe-skim" d="M334 163h(\d+)" marker-end/);assert(skim);
const bottom=mobile.match(/<path class="daf-pipe-water" d="M298 299h(\d+)" marker-end/);assert(bottom);
const markerBack=12*9/10; // marker viewBox width 10, refX 9, marker width 12px
assert(334+Number(skim[1])-markerBack>335+5,'skim arrow clears trough');
assert(298+Number(bottom[1])-markerBack>332+5,'outlet arrow clears recycle tee');
for(const [part,run] of [[desktop,'M447 403H364'],[desktop,'M316 403H265'],[mobile,'M332 299v113H254'],[mobile,'M210 412h-25']]){
  const path=part.match(new RegExp(`<path[^>]+d="${run}"[^>]*>`));assert(path);
  assert(!path[0].includes('marker-end'),'no arrowhead may touch pump or saturator');
}
assert(mobile.includes('d="M310 412H278" marker-end="url(#daf-m-arrow-water)"'),'recycle direction remains shown away from pump');
const release=mobile.match(/d="M109 412H73V279h(\d+)" marker-end/);assert(release);
assert(73+Number(release[1])<=110,'pressure-release arrow ends before first bubble at x124');
console.log('DAF arrowheads clear equipment and branch intersections');
