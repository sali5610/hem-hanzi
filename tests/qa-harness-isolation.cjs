const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');

const a=makeApp(),b=makeApp();
for(const [name,host] of Object.entries({JSON,Math,Set,Map})){
 assert.notEqual(a.run(name),host,name+' must use its own realm');
 assert.notEqual(a.run(name),b.run(name),name+' must not leak across sessions');
}
a.run('Math.__qaProbe=123;Date.now=()=>1800000000000');
assert.equal(b.run('Math.__qaProbe'),undefined);
assert.equal(Math.__qaProbe,undefined);
assert.equal(a.run('new Date().getTime()'),1800000000000);
assert.notEqual(b.run('Date.now()'),1800000000000);
a.run('startLesson(1);pick(0)');
const key='hanzi-match-navigation-v1';
const checkpoint=a.storage.get(key),token=a.run('roundToken'),tiles=a.run('JSON.stringify(tiles)');
assert.equal(typeof checkpoint,'string','real serialization, not an in-memory object shortcut');
assert.doesNotThrow(()=>JSON.parse(checkpoint));
assert.notEqual(b.storage.get(key),checkpoint,'independent sessions');
const restored=makeApp(a.storage,'#play/lesson-1');
assert.equal(restored.run('roundToken'),token);
assert.equal(restored.run('JSON.stringify(tiles)'),tiles);
assert.equal(restored.run('selected[0]'),0);
console.log('Native QA context: isolated intrinsics, Date and storage; serialized partial selection restored exactly.');
