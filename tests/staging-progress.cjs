// Local scoped smoke: exercise the actual generated staging-only seed, not production.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const code=fs.readFileSync('staging-public/cloud-save.js','utf8');
const a=code.indexOf('  if(!Object.keys(book).length){'),b=code.indexOf("  if(new URLSearchParams(location.search).get('fixture')",a);
assert(a>=0&&b>a);
const app=makeApp(undefined,'#learn',null,{adaptive:true});
app.run('gameStorage.runAction=fn=>fn()');
app.run(code.slice(a,b));
const info=app.run('({acquired:acquired().length,due:srsCandidateDue().length,firstBatch:srsBoundedDueCandidates(srsCandidateDue()).length,done:hskLessons.filter(l=>lessonComplete(l.id)).length})');
assert(info.acquired>200);assert.equal(info.due,60);assert.equal(info.firstBatch,12);assert.equal(info.done,8);
const before=app.run('JSON.stringify(book)');app.run(code.slice(a,b));assert.equal(app.run('JSON.stringify(book)'),before);
const restored=makeApp(app.storage,'#review/due',null,{adaptive:true});
assert.equal(restored.run('srsCandidateDue().length'),info.due);
console.log('Staging seed, first full batch, non-overwrite and reload:',info);
