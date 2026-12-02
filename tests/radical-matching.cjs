const assert = require('node:assert/strict');
const {makeApp} = require('./game-harness.cjs');

for (const restored of [false, true]) {
  for (const pairs of [['叫名','吗哪'], ['叫吗','名哪'], ['叫哪','名吗']]) {
    const app = makeApp();
    const run = app.run;
    // The current mix route has no pairs activity. Exercise the legacy board directly.
    run(`mode=2; tiles=[...'叫名吗哪你他'].map((text,key)=>({text,key,d:cardFor(text),done:false}));
      matched=0;selected=[];locked=false;`);
    assert.equal(run("mode"),2);
    if (restored) run(`
      tiles.forEach(t=>t.key=['叫','名'].includes(t.text)?7:9);
      playSession={format:'text'};
      const savedBoard=JSON.parse(JSON.stringify(captureBoard()));
      playSession=null;
      restoreBoard(savedBoard);
    `);
    const pickChar = h => run('pick(tiles.findIndex(t=>t.text===' + JSON.stringify(h) + '))');
    pickChar('叫');
    pickChar('你');
    app.flush();
    assert.equal(run('matched'), 0);
    for (const pair of pairs) {
      for (const h of pair) pickChar(h);
      app.flush();
    }
    assert.equal(run('matched'), 2);
  }
}
const {run} = makeApp();
for (const [standard, variant] of [['水','氵'],['水','氺'],['心','忄'],['火','灬'],['言','讠'],['言','訁'],['人','亻']]) {
  const cards = JSON.stringify([{h:'甲',family:standard},{h:'乙',family:variant}]);
  assert.equal(run('reviewFamilyPool('+cards+',new Set(["甲"])).length'),2);
  assert.equal(run('mode=2;matchingTiles(...'+cards+'.map(d=>({d})))'),true);
}
assert.equal(run("mode=2;matchingTiles({d:{h:'甲'}},{d:{h:'乙'}})"),false);
assert.equal(run("mode=2;matchingTiles({d:{h:'口',kind:'radical'}},{d:{h:'囗',kind:'radical'}})"),false);
assert.equal(run("mode=1;matchingTiles({key:1,d:{h:'叫'}},{key:2,d:{h:'吗'}})"),false);
console.log('Radical matching, review selection and restored boards passed.');
