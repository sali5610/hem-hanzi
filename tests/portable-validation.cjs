const assert=require('node:assert/strict'),fs=require('node:fs');
const client=fs.readFileSync('public/cloud-save.js','utf8');
const server=fs.readFileSync('worker/portable-progress-validation.mjs','utf8');
const extract=s=>s.slice(s.indexOf('const TRANSFER_LIMIT='),s.indexOf('  return data;',s.indexOf('const TRANSFER_LIMIT='))+'  return data;'.length).replace('export function','function');
assert(extract(client).length>1000);
assert.equal(extract(client),extract(server),'Portable validation must remain identical across browser and Worker');
console.log('Portable validator parity PASS');
const empty=s=>s.slice(s.indexOf('function emptyTransferTarget(')).split('\n}\n')[0];
assert.equal(empty(client),empty(server),'Empty target validation must remain identical');
