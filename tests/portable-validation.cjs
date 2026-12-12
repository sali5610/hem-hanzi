const assert=require('node:assert/strict'),fs=require('node:fs');
const client=fs.readFileSync('public/cloud-save.js','utf8');
const server=fs.readFileSync('worker/portable-progress-validation.mjs','utf8');
const extract=s=>s.slice(s.indexOf('const TRANSFER_LIMIT='),s.indexOf('\n}',s.indexOf('  return data;\n}'))+2).replace('export function','function');
assert.equal(extract(client),extract(server),'Portable validation must remain identical across browser and Worker');
console.log('Portable validator parity PASS');
