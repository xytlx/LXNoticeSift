// Optional artwork export. Uses only local SVG paths and an offline renderer.
const {session} = require('../tests/browser.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
session(null,async page=>{
  fs.mkdirSync('extension/icons',{recursive:true});
  await page.addScriptTag({path:'extension/filters.js'});
  for (const size of [16,32,48,128]) {
    const data = await page.evaluate(async size=>{
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.scale(size/32,size/32);
      ctx.fillStyle = '#087767';
      ctx.beginPath();
      ctx.roundRect(0,0,32,32,8);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = size>16 ? 2.2 : 2.8;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.translate(3.5,4);
      ctx.stroke(new Path2D(InboxFilters.icon('logo').firstChild.getAttribute('d')));
      return canvas.toDataURL().split(',')[1];
    },size);
    const png = Buffer.from(data,'base64');
    assert.equal(png.readUInt32BE(16),size);
    fs.writeFileSync('extension/icons/'+size+'.png',png);
  }
}).catch(e=>{console.error(e);process.exitCode=1});
