const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const {version,icons} = JSON.parse(read('extension/manifest.json'));
const parts = {
  version, favicon:fs.readFileSync(path.join(root,'extension',icons['32'])).toString('base64'),
  styles:read('demo/style.css'),core:read('extension/core.js'),
  filters:read('extension/filters.js'),demo:read('demo/demo.js')
};
const output = read('demo/index.html').replace(/{{(\w+)}}/g,(_,name)=>{
  assert.ok(Object.hasOwn(parts,name),'Unknown placeholder '+name);
  return parts[name];
});
if (process.argv.includes('--check')) assert.equal(read('InboxLens.html')===output,true,'Run node tools/build.cjs');
else fs.writeFileSync(path.join(root,'InboxLens.html'),output);
console.log('InboxLens',version,Buffer.byteLength(output),'bytes');
