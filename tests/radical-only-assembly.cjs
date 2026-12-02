const assert = require('node:assert/strict');
const {run} = require('./game-harness.cjs').makeApp();
assert.equal(run("characterPath(['子','儿','女','木'].map(cardFor)).tasks.length"), 0);
assert.equal(run("characterPath([cardFor('好')]).tasks[0].parts.join('')"), '女子');
assert.equal(run(`hskLessons.every(l=>lessonPath([l.id]).tasks.every(task=>
 !radicalByForm.has(task.h) && task.parts.every(g=>g==='阝' ||
 (g!==task.h && radicalInfo[radicalByForm.get(g)]?.[1]!==1))))`), true);
const before = require('./game-harness.cjs').makeApp();
before.run(`const session=makeSession(lessonContext(1));
const idx=session.activities.findIndex(a=>a.key==='assembly');
session.activities[idx].pool.push({h:'子',parts:['了','一']});
session.boards[idx+':0']={assemblyWords:[{h:'子',parts:['了','一']}]};
navigationData.sessions[session.id]=session;navPersist()`);
const after = require('./game-harness.cjs').makeApp(before.storage);
assert.equal(after.run("getSession('lesson-1').activities.find(a=>a.key==='assembly').pool.some(d=>d.h==='子')"), false);
assert.equal(after.run("Object.values(getSession('lesson-1').boards).some(b=>b.assemblyWords?.some(d=>d.h==='子'))"), false);

for(const [h,expected] of Object.entries({做:'亻故',作:'亻乍',坐:'从土',班:'王刂王',亮:'亠口冖几'})){
 const {run}=require('./game-harness.cjs').makeApp();
 run("startContext({type:'mix',ids:[1],origin:'#review'},'assembly')");
 run(`assemblyWords=characterPath([{h:'${h}'}]).tasks;assemblyIndex=0;matched=0;newAssembly()`);
 assert.equal(run("assemblyWords[0].parts.join('')"),expected);
 assert.equal(run("assemblySlots.length"),[...expected].length);
 run('chosenPiece=assemblyPieces.find(p=>p.h!==assemblyWords[0].parts[0]).id;placeAssembly(0);checkAssembly()');
 assert.equal(run('matched'),0);
 run('assemblySlots=assemblyWords[0].parts.map((_,i)=>i);checkAssembly()');
 assert.equal(run('matched'),1);
}
