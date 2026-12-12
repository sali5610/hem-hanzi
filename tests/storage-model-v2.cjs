const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
(async()=>{
 const {lessonIdentity,seedIdentity,buildIdentityRegistry,legacyToRecords,recordsToLegacy}=await import('../public/storage-model-v2.mjs');
 const app=makeApp();
 // Foundation catalogue checks operate on the full runtime arrays before deduplication.
 const audit=JSON.parse(app.run(`JSON.stringify((()=>{
  const ids=new Set(hskCards.map(cardId)),lessonIds=new Set(hskLessons.map(l=>l.id));
  const grouped=new Map();for(const card of hskCards){const id=cardId(card);if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(card);}
  return {
   invalidLessons:hskCards.filter(c=>!lessonIds.has(c.lesson)).map(cardId),
   contextCollisions:hskCards.length-new Set(hskCards.map(lessonCardContextKey)).size,
   invalidSharedIds:[...grouped].filter(([id,cs])=>cs.length>1&&(!cs.every(c=>c.wordComponent&&c.h===cs[0].h&&c.kind===cs[0].kind)||new Set(cs.map(c=>c.lesson)).size!==cs.length)).map(([id])=>id),
   missingSentenceIds:Object.values(cardSentenceTargets).flat().filter(id=>!ids.has(id)),
   missingRadicals:hskLessons.flatMap(l=>l.radicals.filter(g=>!radicalByForm.has(g))),
   missingAssembly:hskLessons.flatMap(l=>l.assembly.filter(g=>!hskCards.some(c=>c.h===g&&c.kind==='character')))
  };
 })())`));
 assert.deepEqual(audit.invalidLessons,[]);
 assert.equal(audit.contextCollisions,0);
 assert.deepEqual(audit.invalidSharedIds,[],'Repeated legacy IDs must be explicit component contexts, not silent identity collisions');
 assert.deepEqual(audit.missingSentenceIds,[]);
 assert.deepEqual(audit.missingRadicals,[]);
 assert.deepEqual(audit.missingAssembly,[]);
 const cards=JSON.parse(app.run('JSON.stringify([...hskCards,...lessonRadicalCards.values()])'));
 const forms=JSON.parse(app.run('JSON.stringify([...radicalByForm])'));
 const registry=buildIdentityRegistry(cards,forms);
 const {HSK1_IDENTITY}=await import('../public/storage-identity-hsk1.mjs');
 const ids=new Set(cards.filter(c=>!c.radical).map(c=>c.senseId||c.h));
 assert.deepEqual([...ids].sort(),Object.keys(HSK1_IDENTITY.cards).sort(),'catalog changes require identity review');
 for(const id of ids)assert.equal(registry.resolve(id),HSK1_IDENTITY.cards[id],id);
 assert.equal(registry.conflicts.length,0);
 for(const group of HSK1_IDENTITY.reviewedGroups)assert(group.every(id=>registry.resolve(id)===registry.resolve(group[0])),group.join('/'));
 for(const id of HSK1_IDENTITY.mixedLegacyIds)assert.equal(registry.resolve(id),seedIdentity('legacy',id));
 assert.equal(registry.resolve('component-阝',{h:'阝',radical:true}),seedIdentity('legacy','component-阝'));
 assert.notEqual(registry.resolve('part-8-子'),registry.resolve('子'));
 assert.notEqual(registry.resolve('part-15-西'),registry.resolve('part-西'));
 assert.notEqual(registry.resolve('part-7-班'),registry.resolve('班-class-7'));
 assert.notEqual(registry.resolve('在-8'),registry.resolve('在-11'));
 assert.equal(HSK1_IDENTITY.lessons.length,15);
 const aliasSave={'hanzi-garden-v1':{'水':{h:'水',tier:1},'水-12':{h:'水',tier:3}}};
 const aliasBundle=legacyToRecords(aliasSave,registry);
 assert.equal(aliasBundle.records.filter(r=>r.kind==='card').length,2);
 assert.equal(new Set(aliasBundle.records.filter(r=>r.kind==='card').map(r=>r.cardId)).size,1);
 assert.deepEqual(recordsToLegacy(aliasBundle).save,aliasSave);
 for(const c of cards)assert.equal(typeof registry.resolve(c.senseId||c.h,c),'string');
 assert.equal(registry.resolve('component-氵'),registry.resolve('radical-水'));
 assert.notEqual(registry.resolve('radical-阜'),registry.resolve('radical-邑'));
 assert.notEqual(registry.resolve('在-7'),registry.resolve('在-8'));
 assert.notEqual(registry.resolve('家-4'),registry.resolve('家-9'));
 assert.equal(registry.resolve('又-repeat-13'),registry.resolve('又-13'));
 const first={h:'我',kind:'character',senseId:'我'};
 const next={h:'我',kind:'character',senseId:'hsk2-example',globalSenseId:seedIdentity('character','我')};
 const synthetic=buildIdentityRegistry([first,next]);
 assert.equal(synthetic.resolve('我'),synthetic.resolve('hsk2-example'));
 assert.notEqual(lessonIdentity('new-hsk-course','2026',1,1),lessonIdentity('new-hsk-course','2026',2,1));
 assert.notEqual(lessonIdentity('new-hsk-course','2026',1,1),lessonIdentity('new-hsk-course','2027',1,1));
 assert.notEqual(lessonIdentity('new-hsk-course','2026',1,1),lessonIdentity('other-course','2026',1,1));
 assert.throws(()=>lessonIdentity('x','y',0,1));
 // Real synthetic save from the existing SRS fixture, no live data.
 const original=require('./memory-srs.cjs').fullSaveFixture;
 assert(original&&Object.keys(original['hanzi-garden-v1']).length>=800);
 const save=JSON.parse(JSON.stringify(original));
 const book=save['hanzi-garden-v1'];
 const firstCard=Object.values(book)[0];
 firstCard.futureUnknown={empty:{},array:[null,false,0,'中文 😀']};
 const nav=save['hanzi-match-navigation-v1'];
 const session=Object.values(nav.sessions)[0];
 session.pendingGrade={futureId:'unresolved',nested:[1,2]};
 session.futureUnknown={archived:true};
 const meta={owner:'synthetic',revision:37,resetEpoch:'old-epoch',receipts:{device:'mutation'},unknown:[false,null]};
 Object.defineProperty(save,'__proto__',{value:{future:true},enumerable:true});
 save.extraUnknown={constructor:'safe',empty:[],null:null};
 book['unknown-legacy-id']={h:'未知',tier:3,nextReviewAt:123,unknown:{x:1}};
 const bundle=legacyToRecords(save,registry,meta);
 const restored=recordsToLegacy(JSON.parse(JSON.stringify(bundle)));
 assert.deepEqual(restored,{save,accountMetadata:meta});
 assert.equal(JSON.stringify(restored.save),JSON.stringify(save));
 assert(bundle.records.some(r=>r.kind==='card'&&r.cardId===seedIdentity('legacy','unknown-legacy-id')));
 for(const kind of ['card','skill','review-event','session','board'])assert(bundle.records.some(r=>r.kind===kind),kind);
 assert.throws(()=>recordsToLegacy({...bundle,records:[...bundle.records,bundle.records[0]]}));
 assert.throws(()=>recordsToLegacy({...bundle,records:bundle.records.slice(0,-1)}));
 assert.throws(()=>recordsToLegacy({...bundle,records:[...bundle.records,{path:['orphan'],kind:'unknown',value:null}]}));
 assert.deepEqual(recordsToLegacy(legacyToRecords({},registry)),{save:{},accountMetadata:{}});
 console.log('Storage V2 logical records:',bundle.records.length,'catalog IDs:',registry.aliases.size,'identity conflicts:',registry.conflicts.length,'lossless full fixture, distinct senses, radical aliases, future shared sense, metadata and malformed bundles PASS');
 if(registry.conflicts.length)console.log('Identity conflicts requiring review:',JSON.stringify(registry.conflicts));
})().catch(error=>{console.error(error);process.exitCode=1});
