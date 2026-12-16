import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallBank,recallContextBank,recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const cards=new Function(read('hsk-data.js')+'\nreturn hskCards;')();
const structures=new Function(read('character-structure-data.js')+'\nreturn characterStructures;')();
const logic=read('character-structures.js'),start=logic.indexOf('const lessonRadicalIndex = ');
const index=new Function(logic.slice(start,logic.indexOf('];',start)+2)+'\nreturn lessonRadicalIndex;')();
const notes=new Function('const window={};'+read('radical-notes.js')+'\nreturn window.radicalNotes;')();
const radicals=index.map(([forms,p])=>{const h=[...forms][0];return {h,p,m:notes[h][0],senseId:'radical-'+h,kind:'radical',radical:true,forms:[...forms]}});
function auditCatalogue(engine,rows,contextRows,cards,radicals,structures,assert,createSmartReview){
 const key=c=>c.senseId||c.h;
 const catalogue=[...cards,...radicals];
 const ids=new Map(catalogue.map(c=>[key(c),c]));
 const signature=(id,h,p,m)=>JSON.stringify([id,h,p,m]);
 const exact=new Map(catalogue.map(c=>[signature(key(c),c.h,c.p,c.m),c]));
 const allRows=[...rows,...contextRows],rowBySignature=new Map(allRows.map(row=>[signature(...row.slice(0,4)),row]));
 const recordFor=row=>exact.get(signature(...row.slice(0,4)));
 assert.equal(rowBySignature.size,allRows.length,'exact question tuples are unique');
 for(const row of contextRows)assert.ok(rows.some(r=>r[0]===row[0]),'context keeps existing identity '+row[0]);
 assert.equal(exact.size,rowBySignature.size,'every distinct contextual tuple represented');
 for(const [sig,c] of exact)assert.ok(rowBySignature.has(sig),'missing context '+key(c)+' lesson '+c.lesson+' '+c.m);
 const allGlyphs=new Set([...cards,...radicals].flatMap(c=>[...c.h,...(c.traditional||''),...(c.forms||[])]));
 const external=new Set(),covered=new Set(),byMode={},stats={vocab:0,radicals:0,contextual:0,readingOnly:0,structural:0};
 const normal=x=>x.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
 assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
 for(const row of allRows){
  const [id,h,p,m]=row,c=recordFor(row);
  assert.ok(c,'catalogue identity '+id);
  assert.equal(c.h,h);assert.equal(c.p,p);assert.equal(c.m,m);
  if(rows.includes(row)){if(c.radical)stats.radicals++;else{stats.vocab++;if(c.support)stats.contextual++;}}
  if(!row[4].length&&!row[5].length&&!row[7]&&row[6].length)stats.readingOnly++;
  if(row[7]){
   assert.equal(structures[h]?.decomposition?.slice(1),row[7][0].split(' + ').join(''),'structure matches IDS '+id);
   const correctParts=row[7][0].split(' + ').sort().join('|');
   assert.ok(row[7][1].every(x=>x.split(' + ').sort().join('|')!==correctParts),'no reordered equivalent '+id);
   stats.structural++;
  }
  // Inspect every authored distractor, even those omitted by a sampled
  // shuffle. Never count a valid variant, alternate recorded sense/reading,
  // or a composable same-gloss vocabulary item as an incorrect answer.
  const glyphPool=row[4],meaningPool=row[5],readingPool=row[6];
  const variants=new Set([...(c.traditional||''),...(c.forms||[]),...h]);
  assert.ok(glyphPool.every(x=>!variants.has(x)),'full pool variant '+id);
  if(glyphPool.length){
   for(const other of cards){
    if(other.h===h||normal(other.m)!==normal(m)||[...other.h].length!==[...h].length)continue;
    const tiles=[...h,...glyphPool];
    const possible=[...other.h].every(ch=>{const i=tiles.indexOf(ch);if(i<0)return false;tiles.splice(i,1);return true;});
    assert.ok(!possible,'full pool same-gloss alternative '+id+' / '+other.h);
   }
  }
  if(meaningPool.length){
   const validMeanings=[...cards,...radicals].filter(other=>other.h===h).map(other=>normal(other.m));
   assert.ok(meaningPool.every(option=>!validMeanings.includes(normal(option))),'full pool alternate recorded meaning '+id);
  }
  if(readingPool.length&&[...h].length===1&&!c.radical){
   const readings=structures[h]?.pinyin||[];
   assert.ok(readingPool.every(o=>!readings.some(x=>normal(x)===normal(o))),'full pool alternate reading '+id);
  }
  const parts=row[7]?.[0].split(' + ');
  const modes=engine.available(c,parts);
  assert.ok(modes.length>0,'playable '+id);
  covered.add(id);
  if(row[9]!==undefined){
   assert.ok(typeof row[9]==='string'&&row[9].trim().length>0&&!/\p{Script=Han}/u.test(row[9]),'context clue '+id);
   assert.ok(modes.includes('meaning-to-glyph'),'contextual glyph recognition '+id);
   const q=engine.makeQuestion(c,{sessionId:'context',questionId:id,modality:'meaning-to-glyph',rng:()=>.37});
   assert.equal(engine.view(q,engine.start(q)).prompt,row[9]);
   assert.equal(engine.validateFrozenQuestion(c,{...q,prompt:row[9]+' khác'}),false,'altered clue '+id);
   for(const changed of [{...c,m:c.m+' khác'},{...c,p:c.p+'x'},{...c,senseId:'unreviewed-'+id}])
    assert.equal(engine.available(changed).length,0,'exact sense only '+id);
  }
  for(const mode of modes){
   byMode[mode]=(byMode[mode]||0)+1;
   const q=engine.makeQuestion(c,{sessionId:'catalogue',questionId:id,modality:mode,parts,rng:()=>.37});
   assert.ok(q,'valid question '+id+':'+mode);
   const v=engine.view(q,engine.start(q));
   assert.ok(!('answer' in v)&&!('options' in v)&&!('cardId' in v)&&!('hint' in v),'neutral prompt');
   if(mode==='meaning-to-glyph'||mode==='structure')assert.ok(!/\p{Script=Han}/u.test(v.prompt),'no answer glyph in prompt');
   if(mode==='meaning-to-glyph'){
    const variants=new Set([...(c.traditional||''),...(c.forms||[])]);
    for(const o of q.options)if(!q.answer.includes(o.label)){
     assert.ok(!variants.has(o.label),'equivalent glyph distractor '+id);
     if(!allGlyphs.has(o.label))external.add(o.label);
    }
    // Reject an alternate catalogue word with the exact same recorded meaning
    // whenever its characters could be composed from this question's tiles.
    for(const other of cards){
     if(other.h===h||normal(other.m)!==normal(m)||[...other.h].length!==[...h].length)continue;
     const tiles=q.options.map(o=>o.label);
     const possible=[...other.h].every(ch=>{const i=tiles.indexOf(ch);if(i<0)return false;tiles.splice(i,1);return true;});
     assert.ok(!possible,'same-meaning alternate '+id+' / '+other.h);
    }
   }
   if(mode==='glyph-to-reading'&&[...h].length===1&&!c.radical){
    const known=structures[h]?.pinyin||[];
    for(const o of q.options)if(!q.answer.includes(o.label))assert.ok(!known.some(x=>normal(x)===normal(o.label)),'valid alternate pronunciation '+id);
   }
  }
 }

 // Phase 4.2c: audit complete option pools as well as a deterministic sampled question.
 // Known semantic alternatives must never be offered for these exact radical senses.
 const forbiddenRadicalOptions={
  'radical-舟':['船'], 'radical-豕':['豚'], 'radical-髟':['髮','发'],
  'radical-骨':['骸'], 'radical-鬼':['魂'], 'radical-酉':['酒'],
  'radical-頁':['首'], 'radical-身':['躬'], 'radical-黹':['繡','绣'],
  'radical-气':['汽','氛'], 'radical-穴':['空'], 'radical-艸':['屮'],
  'radical-黑':['墨'], 'radical-非':['罪','菲'], 'radical-革':['韋','韦'],
  'radical-釆':['采'], 'radical-玄':['兹'], 'radical-龍':['竜']
 };
 for(const [id,forbidden] of Object.entries(forbiddenRadicalOptions)){
  const row=rows.find(r=>r[0]===id);
  assert.ok(row,'reviewed radical '+id);
  for(const label of forbidden)assert.ok(!row[4].includes(label),'semantic alternative '+id+' / '+label);
 }
 // Phase 4.7b: review known competing readings/meanings in the actual
 // entire pools. A frozen draft with an eliminated alternative must fail
 // closed instead of being marked remembered or substituted.
 const reviewedGlyphAlternatives={
  '去':['至','往'], '吗':['呢','吧','呀'], '病-12':['疾','症','疴'],
  '水-12':['泉'], 'radical-刀':['刃'], 'radical-卜':['占'],
  'radical-石':['岩'], 'radical-水':['泉'], 'radical-宀':['户','戶','厂','廠','冖'],
  'radical-广':['宀','户','戶','厂','廠','冖'], 'radical-瓦':['瓷','瓯','甌'],
  'radical-髟':['髮','发','髻','鬍','彡','鬢','髦'],
  'radical-鬲':['鼎'], 'radical-鼎':['鬲'], 'radical-赤':['朱'],
  'radical-黑':['墨','默'], 'radical-衣':['袁','衰','衷']
 };
 for(const [id,forbidden] of Object.entries(reviewedGlyphAlternatives)){
  const seed=ids.get(id);assert.ok(seed,'reviewed sense '+id);
  for(const [alias,card] of ids){
   if(!!card.radical!==!!seed.radical||card.h!==seed.h||card.p!==seed.p||card.m!==seed.m)continue;
   const row=rows.find(r=>r[0]===alias);if(!row?.[4].length)continue;
   assert.ok(row[4].every(o=>!forbidden.includes(o)),'competing glyph removed '+alias);
   const q=engine.makeQuestion(card,{sessionId:'quality',questionId:alias,modality:'meaning-to-glyph',rng:()=>.37});
   assert.ok(q&&engine.validateFrozenQuestion(card,q));
   const replaceAt=q.options.findIndex(o=>!q.answer.includes(o.label));
   const old={...q,options:q.options.map((o,i)=>i===replaceAt?{...o,label:forbidden[0]}:o)};
   assert.equal(engine.validateFrozenQuestion(card,old),false,'removed answer cannot restore '+alias);
  }
 }
 const contrastiveMeaning={
  '学':['dạy','thi','chấm bài','tốt nghiệp'],
  '哪':['cái này','cái kia','mọi cái','mỗi cái'],
  '早-15':['muộn','đúng giờ','buổi tối','giữa trưa'],
  '看-7':['nghe','nói','viết','đọc thành tiếng'],
  'part-话':['chữ viết','tiếng nhạc','tiếng thở','dấu câu'],
  '们':['tiền tố chỉ thứ tự','hậu tố chỉ nghề nghiệp','hậu tố chỉ kích thước nhỏ','hậu tố chỉ phương vị'],
  '和':['nhưng','hoặc','bởi vì','nếu'],
  '下-8':['phía trên','phía trước','phía sau','ở chính giữa'],
  'radical-凵':['khung mở phía dưới','khung mở bên phải','khung bao kín','mái che hình nắp'],
  'radical-見':['nghe','ngửi','nếm','sờ']
 };
 for(const [id,options] of Object.entries(contrastiveMeaning)){
  const seed=ids.get(id);assert.ok(seed);
  for(const [alias,card] of ids){
   if(!!card.radical!==!!seed.radical||card.h!==seed.h||card.p!==seed.p||card.m!==seed.m)continue;
   const row=rows.find(r=>r[0]===alias);if(!row?.[5].length)continue;
   assert.deepEqual(row[5],options,'contrastive meaning retained '+alias);
  }
 }
 // Phase 4.7: cumulative glyph pools use exact sense, with visually
 // related alternatives but no plausible synonym/alternate answer.
 const cumulativeForbidden={
  'part-系':['聯','联','繫','係','连','連','结','結'],
  '对':['對','正','是','准','準'],
  'part-作':['做','办','辦','干'],
  'part-没':['沒','不','无','無','未','否'],
  '号-6':['號','码','碼','数','數'],
  'part-爸':['父','爹','俺'],
  '些':['点','點','少'],
  'part-哪':['何','几','幾'],
  '和':['与','與','及','跟','同'],
  '下-8':['底','低','下面'],
  '看-7':['观','觀','瞧','视','視','见','見'],
  'part-9-习':['習','练','練','学','學'],
  'part-7-钟':['鐘','鍾','表'],
  'part-8-学':['學','习','習'],
  'part-8-病':['疾','症','疴'],
  '外-8':['表','外面'],
  '第-9':['次','序','等'],
  'part-10-售':['卖','賣','销','銷'],
  'part-14-话':['話','语','語','言','说','說'],
  'part-14-语':['語','话','話','言','文'],
  '接-15':['迎','送','领','領'],
  '早-15':['晨','旦','曉','晓'],
  '那-15':['则','則','就','乃'],
  '给-13':['給','予','授','送'],
  '想':['念','思','忆','憶'],
  '这':['這','此']
 };
 for(const [id,forbidden] of Object.entries(cumulativeForbidden)){
  const seed=ids.get(id);
  assert.ok(seed,'reviewed cumulative seed '+id);
  for(const [key,card] of ids){
   if(card.radical||card.h!==seed.h||card.p!==seed.p||card.m!==seed.m)continue;
   const row=rows.find(r=>r[0]===key);
   assert.ok(row&&row[4].length>=3,'exact reviewed alias '+key);
   assert.ok(row[4].every(o=>!forbidden.includes(o)),'no known alternative '+key);
   const q=engine.makeQuestion(card,{sessionId:'cumulative-audit',questionId:key,modality:'meaning-to-glyph',context:'cumulative',rng:()=>.37});
   assert.ok(q&&engine.validateFrozenQuestion(card,q),'canonical cumulative question '+key);
   assert.equal(engine.available({...card,senseId:'unreviewed-'+key}).length,0);
   assert.equal(engine.available({...card,m:card.m+' khác'}).length,0);
   assert.equal(engine.available({...card,p:card.p+'x'}).length,0);
  }
 }
 // Exercise every supported modality, not just visual glyph choices.
 // Phase 4.2e: newly reviewed contextual readings must match an exact catalogue
 // pronunciation and the recorded single reading. Do not extrapolate to another sense.
 const contextualReadingIds=["心","名","言","木","奶","part-老","part-客","part-名","part-起","part-关","part-泰","part-孩","part-星","part-息","part-饺","part-脑","part-喜","part-欢","part-奶","part-包","part-怎","part-出","part-租","part-安","part-店","part-7-现","part-7-影","part-7-院","part-7-钟","part-8-房","part-8-桌","part-8-店","part-8-胡","part-9-外","part-9-椅","part-9-习","part-9-白","part-10-杯","part-10-售","part-10-货","part-10-果","part-10-商","part-10-店","part-10-怎","part-10-样","part-11-时","part-11-候","part-11-店","part-11-道","part-11-弟","part-11-起","part-11-床","part-11-昨","part-12-公","part-12-司","part-13-以","part-13-题","part-13-务","part-13-士","part-13-包","part-13-鸡","part-13-蛋","part-14-火","part-14-汉","part-15-安","part-15-京","part-15-时"];
 for(const id of contextualReadingIds){
  const row=rows.find(r=>r[0]===id),card=ids.get(id);
  assert.ok(row&&card?.support,'contextual reading identity '+id);
  assert.equal(structures[card.h]?.pinyin?.length,1,'single recorded reading '+id);
  assert.equal(normal(structures[card.h].pinyin[0]),normal(card.p),'context reading matches '+id);
  assert.ok(!/(đọc nhẹ|đuôi uốn|âm nhẹ|đọc piào|đọc pián|đọc xīng|hậu tố danh từ)/i.test(card.m),'no contextual sound substitution '+id);
  assert.ok(engine.available(card).includes('glyph-to-reading'),'reading available '+id);
  assert.equal(engine.available({...card,p:card.p+'x'}).length,0,'changed reading rejected '+id);
  assert.equal(engine.available({...card,m:card.m+' khác'}).length,0,'changed sense rejected '+id);
  assert.equal(engine.available({...card,senseId:'unknown-'+id}).length,0,'unknown identity rejected '+id);
 }
 for(const row of contextRows){
  const card=recordFor(row),canonicalRow=rows.find(r=>r[0]===row[0]),other=recordFor(canonicalRow);
  const q=engine.makeQuestion(card,{sessionId:'alias',questionId:'q-0',modality:'meaning-to-glyph',rng:()=>.37});
  const q2=engine.makeQuestion(other,{sessionId:'alias',questionId:'q-0',modality:'meaning-to-glyph',rng:()=>.37});
  assert.ok(q&&q2&&q.cardId===q2.cardId&&q.prompt!==q2.prompt,'same legacy SRS ID, different clue');
  assert.ok(engine.validateFrozenQuestion(card,q)&&engine.validateFrozenQuestion(other,q2));
  assert.equal(engine.validateFrozenQuestion(other,q),false,'wrong context rejected');
  assert.equal(engine.validateFrozenQuestion(card,q2),false,'wrong context reversed');
 }
 let frozenTrials=0,wrongTrials=0;
 for(const row of allRows){
  const c=recordFor(row),parts=row[7]?.[0].split(' + ');
  for(const mode of engine.available(c,parts)){
   for(const seed of [0,.19,.37,.79,.99]){
    const q=engine.makeQuestion(c,{sessionId:'catalogue-pool',questionId:row[0],modality:mode,parts,rng:()=>seed});
    assert.ok(q&&engine.validateFrozenQuestion(c,q,parts),'frozen question '+row[0]+' '+mode);
    const normalize=x=>mode==='glyph-to-reading'?x.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):mode==='meaning-to-glyph'?x.normalize('NFC').trim():x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
    const choices=engine.transition(q,engine.start(q),{type:'show-options'});
    const remaining=q.options.slice();
    const selected=q.answer.map(label=>remaining.splice(remaining.findIndex(o=>normalize(o.label)===label),1)[0].id);
    let state=engine.transition(q,choices,{type:'submit',ids:selected});
    state=engine.transition(q,state,{type:'rate',remembered:true});
    assert.equal(engine.result(q,state).qualified,true,'correct first attempt '+row[0]);
    frozenTrials++;
    if(seed===.37){
     const wrong=[remaining[0].id,...selected.slice(1)];
     let failed=engine.transition(q,choices,{type:'submit',ids:wrong});
     assert.equal(failed.outcome,'incorrect','wrong first attempt '+row[0]);
     failed=engine.transition(q,failed,{type:'submit',ids:selected});
     assert.equal(failed.outcome,'incorrect','first attempt locked '+row[0]);
     failed=engine.transition(q,failed,{type:'rate',remembered:true});
     assert.equal(engine.result(q,failed).qualified,false,'wrong answer never exempts '+row[0]);
     wrongTrials++;
    }
   }
  }
 }
 // Unreviewed catalogue identities must remain full-remediation targets,
 // never silently treated as remembered or graded by the screening.
 assert.equal(covered.size,ids.size,'complete exact-sense catalogue coverage');
 assert.deepEqual([...ids.keys()].filter(id=>!covered.has(id)),[],'every catalogue identity has a question');
 // Coverage must not vacuously remove the unsupported-path regression.
 const controlCard=ids.get('休');
 const unsupported=[
  ['unreviewed-sense',{...controlCard,senseId:'unreviewed-sense'}],
  ['unreviewed-meaning',{...controlCard,senseId:'unreviewed-meaning',m:controlCard.m+' khác'}],
  ['unreviewed-reading',{...controlCard,senseId:'unreviewed-reading',p:controlCard.p+'x'}]
 ];
 const smart=createSmartReview(engine);
 let fallbackTrials=0;
 for(let i=0;i<unsupported.length;i+=11){
  const group=unsupported.slice(i,i+11);
  const control=ids.get('休');
  assert.ok(control,'reviewed control');
  const records=[...group.map(([,card])=>card),control].map(card=>({card,tier:0,dueAt:1,revision:'fixture'}));
  const turn=smart.begin({sessionId:'fallback-'+i,records,now:2,rng:()=>.37});
  assert.ok(turn,'mixed fallback plan');
  for(const [id,card] of group){
   assert.equal(engine.available(card).length,0,'unsupported catalogue identity '+id);
   assert.equal(turn.items.find(item=>item.id===id).question,null,'no fabricated question '+id);
  }
  let current=smart.current(turn);
  assert.equal(current.id,'休');
  let done=smart.advance(turn,current.question.questionId,{type:'show-options'},3);
  current=smart.current(done);
  const q=current.question;
  const choice=q.options.find(o=>o.label===q.answer[0]);
  done=smart.advance(done,q.questionId,{type:'submit',ids:[choice.id]},4);
  done=smart.advance(done,q.questionId,{type:'rate',remembered:true},5);
  const result=smart.finalize(done,records,6);
  assert.ok(result,'fallback decision');
  assert.equal(result.pass.length,1);
  assert.equal(result.observations.length,1);
  assert.equal(result.remediate.length,group.length);
  for(const [id] of group){
   const target=result.remediate.find(r=>r.id===id);
   assert.ok(target&&target.reason==='unsupported'&&target.grade===null,'legacy review without screening grade '+id);
   assert.ok(result.remediationIds.includes(id),'retained remediation target '+id);
   fallbackTrials++;
  }
 }
 // Exercise every supported identity through the real bounded due coordinator.
 let dueTrials=0;
 // Raw lesson occurrences are all exercised separately, including the
 // repeated IDs. A due group must never contain an ID twice.
 const batches=[];
 let batch=[];
 for(const c of catalogue){
  if(batch.length===12||batch.some(x=>key(x)===key(c))){batches.push(batch);batch=[];}
  batch.push(c);
 }
 if(batch.length)batches.push(batch);
 for(const [offset,group] of batches.entries()){
  const records=group.map(card=>({card,tier:0,dueAt:1,revision:'all-catalogue',parts:rowBySignature.get(signature(key(card),card.h,card.p,card.m))?.[7]?.[0].split(' + ')}));
  let turn=smart.begin({sessionId:'all-catalogue-'+offset,records,now:2,rng:()=>.37});
  assert.ok(turn&&turn.items.every(i=>i.question),'every due card playable');
  while(smart.current(turn)){
   const {question:q}=smart.current(turn);
   const normalize=x=>q.modality==='glyph-to-reading'?x.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):q.modality==='meaning-to-glyph'?x.normalize('NFC').trim():x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
   const remaining=q.options.slice();
   const selected=q.answer.map(label=>remaining.splice(remaining.findIndex(o=>normalize(o.label)===label),1)[0].id);
   turn=smart.advance(turn,q.questionId,{type:'show-options'},3);
   turn=smart.advance(turn,q.questionId,{type:'submit',ids:selected},4);
   turn=smart.advance(turn,q.questionId,{type:'rate',remembered:true},5);
   dueTrials++;
  }
  const decision=smart.finalize(turn,records,6);
  assert.ok(decision&&decision.pass.length===records.length&&decision.observations.length===records.length&&!decision.remediate.length,'all catalogue due receipts');
 }
 assert.equal(dueTrials,catalogue.length);
 const vocabIds=new Set(cards.map(key)),radicalIds=new Set(radicals.map(key));
 return {...stats,frozenTrials,wrongTrials,fallbackTrials,dueTrials,vocabUniverse:vocabIds.size,radicalUniverse:radicalIds.size,covered:covered.size,exactContexts:exact.size,lessonOccurrences:catalogue.length,byMode,externalGlyphs:external.size};
}
console.log('Recall catalogue audit',auditCatalogue(recallEngine,recallBank,recallContextBank,cards,radicals,structures,assert,createSmartReview));
