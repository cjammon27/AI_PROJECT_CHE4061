const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('console.template.html').replace('__MODEL__',()=>read('model.js')).replace('__APP__',()=>read('app.js')).replace('__PFD__',()=>read('pfd.html'));
fs.writeFileSync(path.join(__dirname,'Meat-Process-Lab-v2.html'),html);
console.log('Built standalone HTML ('+Buffer.byteLength(html)+' bytes)');
