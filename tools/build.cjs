const addFinder = require('../workspace.cjs');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const {version,icons} = JSON.parse(read('extension/manifest.json'));
const parts = {
  version, favicon:fs.readFileSync(path.join(root,'extension',icons['32'])).toString('base64'),
  locale:read('demo/locale.js'),styles:read('demo/style.css'),core:read('extension/core.js'),
  filters:read('extension/filters.js'),demo:read('demo/demo.js')
};
let output= read('demo/index.html').replace('</body>',()=>'<!--\n'+read('LICENSE').replace(/\r\n/g,'\n')+'\n-->\n</body>').replace(/{{(\w+)}}/g,(_,name)=>{
  assert.ok(Object.hasOwn(parts,name),'Unknown placeholder '+name);
  return parts[name];
});
output = addFinder(output);
if (process.argv.includes('--check')) assert.equal(read('LXNoticeSift.html')===output,true,'Run node tools/build.cjs');
else fs.writeFileSync(path.join(root,'LXNoticeSift.html'),output);
console.log('LXNoticeSift',version,Buffer.byteLength(output),'bytes');
