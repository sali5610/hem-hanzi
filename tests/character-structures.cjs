const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
const cards=run('allData');
let words=0;
for(const card of cards){
 const html=run('renderLesson('+JSON.stringify(card)+')');
 if(card.h.length>1){
  words++;
  assert(!/structure-credit|lesson-sources/.test(html),card.h+' should not show source annotations');
  assert(html.includes('Cấu tạo và lục thư của từng chữ'),card.h);
  const analyses=Array.from(html.matchAll(/data-character-analysis="([^"]+)"/g),m=>m[1]);
  assert.deepEqual(analyses,[...new Set([...card.h])],card.h);
 }else if(card.radical || run('cardType('+JSON.stringify(card)+')')==='radical'){
  assert(!/data-character-analysis|lục thư/i.test(html),card.h);
 }else{
  assert(html.includes('data-character-analysis="'+card.h+'"'),card.h);
 }
 assert(!html.includes('undefined'),card.h);
}
assert(words>100);
for(const card of run('[...lessonRadicalCards.values()]')){
 const html=run('renderLesson('+JSON.stringify(card)+')');
 assert(!/data-character-analysis|lục thư|undefined/i.test(html),card.h);
 assert(!/\d+ nét/.test(html),card.h);
 assert(!/<span>(?:undefined)?<\/span><\/summary>/.test(html),card.h);
}
assert.equal(run("parseCharacterStructure('⿳亠口小').children.length"),3);
assert.equal(run("structureLabel(parseCharacterStructure('⿰亻⿱夂彡').children[1])"),'夂 + 彡');
assert(run("characterOriginHTML('妈')").includes('形声'));
assert(run("characterOriginHTML('好')").includes('Hội ý'));
assert(run("characterOriginHTML('的')").includes('Hình thanh'));
assert.equal(run("[...new Set(allData.flatMap(c=>[...c.h]))].filter(h=>!characterStructures[h]).length"),0);
for(const [h,expected] of [
 ['们',['Gợi nghĩa','Gợi âm']],
 ['好',['Gợi nghĩa','Gợi nghĩa']],
 ['喝',['Gợi nghĩa','Gợi âm']],
 ['想',['Gợi âm','Gợi nghĩa']],
 ['妈',['Gợi nghĩa','Gợi âm']]
]){
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 const labels=Array.from(html.matchAll(/class="part-role">([^<]+)/g),m=>m[1].replace(/ âm cổ$/,' âm'));
 assert.deepEqual(labels,expected,h);
}
for(const card of cards){
 const html=run('renderLesson('+JSON.stringify(card)+')');
 for(const [,label] of html.matchAll(/class="part-role">([^<]+)/g)){
  assert(['Gợi nghĩa','Gợi âm','Gợi âm cổ','Gợi nghĩa & âm cổ','Gợi nghĩa & âm','Hình thể hiện nay','Hình chữ','Mô phỏng hình dáng','Dấu chỉ ý','Chữ được mượn','Liên hệ nghĩa'].includes(label),card.h+': '+label);
 }
}
assert.equal(run("componentRole('的','白').label"),'Gợi nghĩa');
console.log('Character structures passed for every card, repeated characters, IDS and etymology availability.');

for(const [h,labels] of [['你',['Gợi nghĩa','Gợi âm']],['什',['Gợi nghĩa','Gợi nghĩa & âm']],['是',['Hình thể hiện nay','Gợi âm']]]){
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 assert.deepEqual(Array.from(html.matchAll(/class="part-role">([^<]+)/g),m=>m[1].replace(/ âm cổ$/,' âm')),labels);
 assert.equal((html.match(/class="liushu-badge /g)||[]).length,1);
 assert(!html.includes('nguồn gốc'));
}


for(const [h,entry] of run('Object.entries(notionHanzi)')){
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 for(const [,label] of html.matchAll(/class="part-role">([^<]+)/g))assert(!run('Object.keys(liushuKinds)').includes(label),h);
}
assert(run("characterStructureHTML('你')").includes('data-component-sound="尔"'));
assert(run("characterStructureHTML('什')").includes('data-component-sound="十"'));
assert(!run("characterStructureHTML('休')").includes('data-component-sound'));
assert(run("characterStructureHTML('休')").includes('tựa vào'));
assert(run("characterStructureHTML('上')").includes('phía trên'));
assert.equal((run("characterStructureHTML('水')").match(/class="structure-part /g)||[]).length,1);
run("var playedComponent=null;speakCards=(cards,button)=>playedComponent={cards,button};var soundButton={dataset:{componentSound:'尔',componentPinyin:'ěr'}};$('#detail').querySelectorAll=()=>[soundButton];bindComponentSounds();soundButton.onclick()");
assert.equal(run('playedComponent.cards[0].h'),'尔');
assert.equal(run('playedComponent.cards[0].p'),'ěr');

for(const h of ['您','他','住','机','租','现']){
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 const roles=Array.from(html.matchAll(/class="part-role">([^<]+)/g),m=>m[1].replace(/ âm cổ$/,' âm'));
 assert(roles.includes('Gợi nghĩa'),h);
 assert(roles.includes('Gợi âm'),h);
 assert(!roles.includes('Hình thể hiện nay'),h);
 assert(html.includes('data-component-sound='),h);
}
assert(run("characterStructureHTML('您')").includes('data-component-sound="你"'));
assert(run("characterStructureHTML('您好')").includes('undefined')===false);

const layout=run("characterStructureHTML('你')");
assert(layout.indexOf('Thành phần')<layout.indexOf('liushu-badge'));
const wordLayout=run("wordCharacterStructuresHTML('谢谢')");
assert.equal((wordLayout.match(/class="word-character"/g)||[]).length,1);
assert(!wordLayout.includes('<details class="word-origins">'));

// A source's whole-character class must agree with the displayed roles,
// including characters nested in words and alternate traditional identities.
for(const h of run('Object.keys(notionHanzi)')){
 const type=run('characterLiushu('+JSON.stringify(h)+')');
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 if(['Hội ý','Tượng hình','Chỉ sự','Giả tá','Chuyển chú'].includes(type))
  assert(!html.includes('data-component-sound='),h+' must not inherit phonetics from a competing account');
}
for(const [h,source,wrong] of [['家','豭','豕'],['雪','彗','彐'],['觉','學','⺍'],['蛋','延','疋'],['医','殹','匸'],['可','丂','口'],['到','刀','刂']]){
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 assert(html.includes('data-component-sound="'+source+'"'),h+' should play the identified phonetic');
 assert(!html.includes('data-component-sound="'+wrong+'"'),h+' should not play an unrelated modern remnant');
}
for(const h of ['有','穿','些','没','卖','商'])assert(!run('characterStructureHTML('+JSON.stringify(h)+')').includes('data-component-sound='),h);
assert(run("characterStructureHTML('有')").includes('thịt'));
assert.equal(run("characterLiushu('面',{h:'面包',traditional:'麵包'})"),'Hình thanh');
assert.equal(run("characterLiushu('面',{h:'前面',traditional:'前面'})"),'Tượng hình');
assert(run("characterStructureHTML('面',{h:'面包',traditional:'麵包'})").includes('Cấu tạo của 麵'));
assert(!run("characterStructureHTML('面',{h:'前面',traditional:'前面'})").includes('data-component-sound='));
assert.equal(run("characterLiushu('几',{h:'几',traditional:'幾'})"),'Hội ý');
assert.equal(run("characterLiushu('几',{h:'几',traditional:'几'})"),'Tượng hình');
assert(run("characterStructureHTML('里',{h:'那里',traditional:'那裡'})").includes('data-component-sound="里"'));
assert(!run("characterStructureHTML('里',{h:'里',traditional:'里'})").includes('data-component-sound='));
assert(run("characterStructureHTML('只',{h:'只',traditional:'隻'})").includes('隹'));
assert(!run("characterStructureHTML('只',{h:'只',traditional:'隻'})").includes('<b lang="zh-CN">八</b>'));
assert(run("wordCharacterStructuresHTML('面包',hskCards.find(c=>c.h==='面包'))").includes('Cấu tạo của 麵'));
assert(run("renderLesson(hskCards.find(c=>c.h==='面'))").includes('Cấu tạo của 麵'));
// The phonetic sound, not the shape displayed in the box, reaches speech.
run("soundButton={dataset:{componentSound:'豭',componentPinyin:'jiā'}};$('#detail').querySelectorAll=()=>[soundButton];bindComponentSounds();soundButton.onclick()");
assert.equal(run('playedComponent.cards[0].h'),'豭');
assert.equal(run('playedComponent.cards[0].p'),'jiā');
assert.equal(run("standaloneSpeech['句'].gōu"),'勾');
console.log('Etymology audit: class/role consistency, historical sound targets and context-specific forms passed.');

for(const lesson of run('hskLessons')){
 const radicals=run('poolFor("radicals",lessonContext('+lesson.id+'))');
 assert.equal(radicals.length,new Set(radicals.map(card=>card.h)).size);
 for(const card of radicals){
  assert(card.p && card.m);
  assert.equal(run('cardFor('+JSON.stringify(card.senseId||card.h)+').h'),card.h);
 }
}
assert(run("hskLessons[0].radicalExamples.get('豕').has('家')"));

assert(run("componentMapFor('那').radicals.has('邑') && !componentMapFor('那').radicals.has('阜')"));
assert(run("componentMapFor('院').radicals.has('阜') && !componentMapFor('院').radicals.has('邑')"));
assert(run("componentMapFor('脑').radicals.has('肉') && !componentMapFor('脑').radicals.has('月')"));
assert(run("componentMapFor('期').radicals.has('月')"));
assert(run("componentMapFor('谢').branches.get('射').map(x=>x.glyph).join('+')==='身+寸'"));
for(const h of ['桌','谢','那','院','脑','期','好'])assert(!run('characterStructureHTML('+JSON.stringify(h)+')').includes('Nhìn sâu vào từng phần'),h);
assert(run("characterStructureHTML('桌')").includes('Xem giải thích đầy đủ'));
assert(!run("wordCharacterStructuresHTML('桌子')").includes('Nhìn sâu vào từng phần'));

for(const card of cards){
 for(const glyph of new Set(card.h)){
  const args=JSON.stringify(glyph)+','+JSON.stringify(card);
  if(!run('characterLiushu('+args+')')?.includes('Hội ý'))continue;
  const html=run('characterStructureHTML('+args+')');
  assert(html.includes('structure-note'),glyph+' needs an explanation');
  assert(!/cùng góp ý tạo nghĩa|Các yếu tố cùng góp ý/.test(html),glyph+' needs a specific semantic relationship');
 }
}

for(const [h,word,phrase] of [['家','大家','mọi người'],['子','桌子','đọc nhẹ là zi'],['儿','哪儿','âm đuôi -r'],['生','医生','bác sĩ']]){
 const card=run('hskCards.find(c=>c.h==='+JSON.stringify(h)+' && c.exampleWord==='+JSON.stringify(word)+')');
 const value=JSON.stringify(card),glyph=JSON.stringify(h);
 for(const html of [run('characterStructureHTML('+glyph+','+value+')'),run('wordCharacterStructuresHTML('+JSON.stringify(word)+',{lesson:'+card.lesson+',h:'+JSON.stringify(word)+'})'),run('assemblyResultHTML({h:'+glyph+',parts:['+glyph+'],layout:"horizontal"},'+value+')')])assert(html.includes(phrase),word);
}
assert(run("characterStructureHTML('家',hskCards.find(c=>c.h==='家' && c.category==='measure'))").includes('一家商店'));
assert(!run("characterStructureHTML('家',hskCards.find(c=>c.h==='家' && c.m==='gia đình'))").includes('一家商店'));

for(const [word,focus] of [['面包','ổ bánh'],['面条儿','sợi dài']]){
 const c=run('hskCards.find(c=>c.h==="面" && c.exampleWord==='+JSON.stringify(word)+')');
 const value=JSON.stringify(c);
 for(const html of [run("characterStructureHTML('面',"+value+")"),run('wordCharacterStructuresHTML('+JSON.stringify(word)+',hskCards.find(c=>c.h==='+JSON.stringify(word)+'))'),run("assemblyResultHTML({h:'面',parts:['面'],layout:'horizontal'},"+value+")")]){
  assert(html.includes('麥') && html.includes(focus),word);
 }
}

for(const [word,phrase] of [['对不起','giẫm'],['没关系','yên tâm'],['不客气','cảm ơn'],['没事','cú ngã']]){
 const value=JSON.stringify(word);
 assert(run('wordCharacterStructuresHTML('+value+',hskCards.find(c=>c.h==='+value+'))').includes(phrase),word);
}

for(const [word,phrase] of [['电脑','phép tính'],['电话','giọng người ở xa'],['打电话','bấm số'],['电影院','màn chiếu'],['电视','ti vi']]){
 const c=run('hskCards.find(c=>c.h==="电" && c.exampleWord==='+JSON.stringify(word)+')');
 const value=JSON.stringify(c);
 assert(run('characterStructureHTML("电",'+value+')').includes(phrase),word);
 assert(run('wordCharacterStructuresHTML('+JSON.stringify(word)+',hskCards.find(c=>c.h==='+JSON.stringify(word)+'))').includes(phrase),word);
 assert(run('assemblyResultHTML({h:"电",parts:["电"],layout:"horizontal"},'+value+')').includes(phrase),word);
}

for(const [glyph,word,phrase] of [['兴','高兴','xìng, thanh bốn'],['兴','大兴机场','xīng thanh một'],['觉','睡觉','shuìjiào'],['觉','觉得','juéde']]){
 const value=JSON.stringify(word), h=JSON.stringify(glyph);
 const c=run('hskCards.find(c=>c.h==='+h+' && c.exampleWord==='+value+')');
 assert(run('characterStructureHTML('+h+','+JSON.stringify(c)+')').includes(phrase),word);
 assert(run('wordCharacterStructuresHTML('+value+',hskCards.find(c=>c.h==='+value+'))').includes(phrase),word);
 assert(run('assemblyResultHTML({h:'+h+',parts:['+h+'],layout:"horizontal"},'+JSON.stringify(c)+')').includes(phrase),word);
}

for(const [glyph,word,phrase] of [['员','售货员','chọn và mua'],['员','服务员','nhận món'],['服','衣服','tiếng fu nhẹ'],['服','服务员','thanh hai']]){
 const value=JSON.stringify(word), h=JSON.stringify(glyph);
 const c=run('hskCards.find(c=>c.h==='+h+' && c.exampleWord==='+value+')');
 assert(run('characterStructureHTML('+h+','+JSON.stringify(c)+')').includes(phrase),word);
 assert(run('wordCharacterStructuresHTML('+value+',hskCards.find(c=>c.h==='+value+'))').includes(phrase),word);
 assert(run('assemblyResultHTML({h:'+h+',parts:['+h+'],layout:"horizontal"},'+JSON.stringify(c)+')').includes(phrase),word);
}

for(const [word,phrase] of [['医生','bác sĩ'],['医院','bệnh viện']]){
 const value=JSON.stringify(word), row=run('hskCards.find(c=>c.h==="医" && c.exampleWord==='+value+')');
 assert(run('characterStructureHTML("医",'+JSON.stringify(row)+')').includes(phrase),word);
 assert(run('wordCharacterStructuresHTML('+value+',hskCards.find(c=>c.h==='+value+'))').includes(phrase),word);
 assert(run('assemblyResultHTML({h:"医",parts:["医"],layout:"horizontal"},'+JSON.stringify(row)+')').includes(phrase),word);
}
assert.equal(run("hskCards.find(c=>c.h==='杯' && c.exampleWord==='杯子').category"),'noun');
assert(run("hskCards.some(c=>c.h==='杯' && !c.wordComponent && c.category==='measure')"));

const uncovered = run(`[...new Set(allData.filter(card => !card.radical).flatMap(card => [...card.h]))]
 .filter(h => !learnerReadingNotes[h]?.trim())`);
assert.equal(uncovered.length, 0, 'Missing learner explanations for ' + uncovered.join(', '));

// P2.7B: source-backed historical analysis, not a change to modern assembly.
for(const [h,type,parts] of [["明","Hội ý",[["日","meaning"],["月","meaning"]]],["看","Hội ý",[["手","meaning"],["目","meaning"]]],["半","Hội ý kiêm hình thanh",[["八","both"],["牛","meaning"]]],["好","Hội ý",[["女","meaning"],["子","meaning"]]],["先","Hội ý",[["止","meaning"],["人","meaning"]]],["见","Hội ý",[["目","meaning"],["卩","meaning"]]]]){
 const q=JSON.stringify(h), review=run('characterReview('+q+')');
 assert.equal(review.type,type); assert.deepEqual(JSON.parse(JSON.stringify(review.parts.map(p=>[p.glyph,p.kind]))),parts); // normalize VM-realm arrays before strict comparison
 assert(review.sources[0].includes('humanum.arts.cuhk.edu.hk'));
 const html=run('characterStructureHTML('+q+')'); assert(html.includes(type));
 assert(html.includes('structure-note'));
}
assert(run("characterStructureHTML('半')").includes('data-component-sound=\"八\"'));
assert(run("characterStructureHTML('见')").includes('Cấu tạo của 見'));

// P2.7B: note source evidence is distinct from a selected historical analysis.
const noteEvidenceDoc=require('../docs/etymology-review.json').phase27SourceChecks;
assert.deepEqual(JSON.parse(run('JSON.stringify(learnerOriginEvidence)')),noteEvidenceDoc);
for(const [h,evidence] of Object.entries(noteEvidenceDoc)){
 assert(['entry','excerpt'].includes(evidence.depth));
 assert(run('learnerReadingNotes['+JSON.stringify(h)+']')?.trim(),h);
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 assert(html.includes('structure-note'),h);
 assert(!html.includes('source-checked')&&!html.includes('humanum.arts.cuhk.edu.hk'),h);
}
assert(run("characterStructureHTML('多')").includes('không có nghĩa là hai buổi tối'));
assert(run("characterStructureHTML('早')").includes('棗'));
assert(run("characterStructureHTML('是')").includes('chưa xác định'));

// Modern 舌 in 话 must not play its independent shé as the ancient phonetic.
assert(run("characterStructureHTML('话')").includes('𠯑'));
assert(!run("characterStructureHTML('话')").includes('data-component-sound='));
assert.equal(run("characterLiushu('今')"),'Giả tá');
assert(run("characterStructureHTML('容')").includes('data-component-sound=\"公\"'));
assert(run("characterStructureHTML('多')").includes('miếng thịt'));
assert.deepEqual(require('../docs/etymology-review.json').phase27RemainingInventoryReferenceGaps,[]);

// Historical roles are separate from modern playable parts, including legacy origin renderer.
for(const [h,type,sound] of [['是','Hình thanh','止'],['班','Hội ý',null],['早','Hội ý',null]]){
 assert.equal(run('characterLiushu('+JSON.stringify(h)+')'),type);
 const html=run('characterStructureHTML('+JSON.stringify(h)+')');
 assert(html.includes(type),h);
 assert(run('characterOriginHTML('+JSON.stringify(h)+')').includes(type),h);
 if(sound)assert(html.includes('data-component-sound="'+sound+'"'),h);else assert(!html.includes('data-component-sound='),h);
}
assert(run("characterStructureHTML('班')").includes('珏'));
assert(run("characterStructureHTML('早')").includes('甲'));
assert(!run("characterStructureHTML('是')").includes('data-component-sound=\"正\"'));

// The internal inventory must not contradict the selected shared runtime class.
for(const row of require('../docs/etymology-review.json').inventory){
 assert.equal(run('characterLiushu('+JSON.stringify(row.character)+')'),row.type,row.character+' selected class vs inventory');
}
assert.equal(run("characterLiushu('做')"),'','Do not assign a historical class without evidence');

for(const [h,[word,target,reading]] of Object.entries({"电":["电脑","申","shēn"],"爱":["爱好","兂",""],"关":["关系","卝",""],"桌":["桌子","卓","zhuó"],"亮":["漂亮","京","jīng"],"馆":["饭馆","官","guān"],"新":["新年","辛","xīn"],"售":["售货员","雔","chóu"],"第":["第一","弟","dì"],"找":["找人","戈","gē"]})){
 const review=run('characterReview('+JSON.stringify(h)+')');
 assert.equal(review.parts.find(p=>['sound','both'].includes(p.kind)).glyph,target,h);
 const assembly=run('assemblyResultHTML({h:"'+h+'",parts:["'+h+'"],layout:"horizontal"},{h:"'+h+'"})');
 assert(assembly.includes(review.note),word);
 for(const html of [run('characterStructureHTML("'+h+'")'),run('wordCharacterStructuresHTML("'+word+'")')]){
  assert(html.includes(review.note),word);
  if(reading)assert(html.includes('data-component-sound="'+target+'" data-component-pinyin="'+reading+'"'),word);
  else assert(!html.includes('data-component-sound="'+target+'"'),word);
 }
}

// P2: source forms must not supply unrelated modern audio or replace playable tiles.
for(const h of [...'那对学服么她少系外包市金员正真事']){
 const q=JSON.stringify(h);
 const entry=require('../docs/etymology-review.json').corrections[h];
 const html=run('characterStructureHTML('+q+')');
 assert(html.includes(entry.note),h);
 const actual=Array.from(html.matchAll(/data-component-sound="([^"]+)"/g),m=>m[1]);
 const expected=entry.parts.filter(p=>p.pinyin && ['sound','both'].includes(p.kind)).map(p=>p.glyph);
 assert.deepEqual(actual,expected,h);
 assert.equal(entry.type.includes('hình thanh')||entry.type==='Hình thanh',entry.parts.some(p=>['sound','both'].includes(p.kind)),h);
 for(const card of run('hskCards.filter(c=>c.h==='+q+')')){
  const arg=JSON.stringify(card);
  const note=h==='系'?require('../docs/etymology-review.json').corrections['係'].note:entry.note;
  assert(run('characterStructureHTML('+q+','+arg+')').includes(note),card.h);
  assert(run('assemblyResultHTML({h:'+q+',parts:['+q+'],layout:"horizontal"},'+arg+')').includes(note),card.h);
 }
}
assert(run("wordCharacterStructuresHTML('没关系')").includes('Cấu tạo của 係'));
assert(run("wordCharacterStructuresHTML('没关系',hskCards.find(c=>c.h==='没关系'))").includes('Cấu tạo của 係'));
assert(!run("characterStructureHTML('系',{h:'系统',traditional:'系統'})").includes('Cấu tạo của 係'));
for(const h of '少服真对系外正')assert(!run('characterStructureHTML("'+h+'")').includes('data-component-sound='),h);

// Component explanations are learner-facing, never editorial dictionary placeholders.
assert(run("Object.values(notionHanzi).every(d=>!/(?:tên chữ thành phần|tên thành phần chữ)/i.test(d.components||''))"));
function assertSemanticGlosses(html,h){
 for(const [,role,identity,body] of html.matchAll(/<div class="structure-part ([^"]+)">([\s\S]*?)<\/div>([\s\S]*?)<\/div>/g)){
  if(['meaning','sound','both'].includes(role))assert(body.includes('<p>'),h+' missing gloss for '+identity);
 }
}
for(const card of cards){
 if(card.radical)continue;
 const html=run('renderLesson('+JSON.stringify(card)+')');
 assert(!/tên chữ thành phần/i.test(html),card.h);
 assertSemanticGlosses(html,card.h);
}
const tasks=run("hskLessons.flatMap(l=>lessonPath([l.id]).tasks)");
for(const task of tasks){
 const html=run('assemblyResultHTML('+JSON.stringify(task)+',assemblyCard('+JSON.stringify(task)+'))');
 assert(!/tên chữ thành phần|undefined/i.test(html),task.h);
 assertSemanticGlosses(html,task.h);
}
const naTask=run("characterPath([cardFor('那')]).tasks[0]");
assert.deepEqual([...naTask.parts],['刀','二','阝']); // modern IDS and persisted gameplay
const naSolved=run('assemblyResultHTML('+JSON.stringify(naTask)+",cardFor('那'))");
assert.equal((naSolved.match(/class="assembly-solved-slot"/g)||[]).length,2); // historical regions, not three independent meanings
assert.match(naSolved, /Trái · Dạng cổ/);
assert.match(naSolved, /data-component-sound="冄"/);
assert.match(naSolved, /Gợi nghĩa.*?阝/);
assert.match(naSolved, /không phải nghĩa “dao” cộng “hai”/);
assert(!naSolved.includes('>dāo<')&&!naSolved.includes('>èr<'));
const naCard=run("characterStructureHTML('那')");
assert.match(naCard,/không phải nghĩa “dao” cộng “hai”/);
const zenHtml=run("characterStructureHTML('怎')");
assert.match(zenHtml,/chợt, vừa mới/);
assert.match(zenHtml,/Gợi âm cổ/);
const haoHtml=run("characterStructureHTML('号')");
assert.match(haoHtml,/hình hơi muốn thoát ra/);
assert.match(haoHtml,/kǎo/);
assert(!haoHtml.includes('data-component-sound="丂"'));
const shiTask=run("characterPath([cardFor('识')]).tasks[0]");
const shiSolved=run('assemblyResultHTML('+JSON.stringify(shiTask)+",cardFor('识'))");
assert.match(shiSolved,/Gợi nghĩa.*?讠/);
assert(!shiSolved.includes('data-component-sound="只"'));
assert(!shiSolved.includes('>zhǐ<'));
const dongTask=run("characterPath([cardFor('东')]).tasks[0]");
const dongSolved=run('assemblyResultHTML('+JSON.stringify(dongTask)+",cardFor('东'))");
assert(!dongSolved.includes('>qī<')&&!dongSolved.includes('>bảy<'));
for(const [h,phrase] of [['同','vật đựng'],['法','con thú xử án'],['脑','phần gợi âm của 腦'],['坐','hai dáng người'],['贵','khối nét phía trên'],['候','gợi âm hóu'],['司','nét móc bao'],['茶','dấu vết của 余'],['海','mỗi, từng'],['森','hai cây nằm cạnh nhau'],['图','không mang nghĩa “mùa đông”']]){
 assert(run('characterStructureHTML('+JSON.stringify(h)+')').includes(phrase),h);
}
console.log('Component clarity: full catalogue and lesson assembly renders, source roles, grouped overlap, and rare-shape glosses passed.');
const front=html=>html.split('<details class="nested-components origin-more">')[0];
for(const h of ['好','们','你','怎','那','号']){
 const q=JSON.stringify(h);
 const compact=front(run('characterStructureHTML('+q+')'));
 assert(compact.includes('Mẹo nhớ'),h);
 assert(!compact.includes('gợi âm cổ, không gợi nghĩa'),h);
}
assert(front(zenHtml).includes('Gợi âm cổ'));
assert(!front(run("characterStructureHTML('们')")).includes('Gợi âm cổ'));
assert(front(run("wordCharacterStructuresHTML('怎么')")).includes('Gợi âm cổ'));
assert(front(naSolved).includes('Gợi âm cổ'));
for(const h of run('Object.keys(learnerReadingNotes)')){
 const pair=run('shortOrigins['+JSON.stringify(h)+']');
 assert(pair?.length===2&&pair.every(t=>t.trim()&&t.length<=150),h);
 assert(front(run('characterStructureHTML('+JSON.stringify(h)+')')).includes('origin-tip'),h);
}
assert(front(run("characterStructureHTML('面',{h:'面包',traditional:'麵包'})")).includes('lúa mì'));
assert(front(run("characterStructureHTML('面',{h:'前面',traditional:'前面'})")).includes('khuôn mặt'));
assert(run('hskCards.filter(c=>c.h.length>1).every(c=>compoundStudyNotes[c.h]?.every(Boolean))'));
assert(run("hskLessons.every(l=>lessonPath([l.id]).tasks.every(t=>assemblyResultHTML(t,assemblyCard(t)).includes('origin-tip')))"));
console.log('All short origins, mnemonics, compound notes and solved tasks covered.');

for(const task of run('characterPath(hskCards).tasks')){
 for(const part of task.parts.filter(g=>g.codePointAt(0)>65535)){
  const svg=run('assemblyGlyphHTML('+JSON.stringify(part)+')');
  assert(svg.includes('<path d="M'),task.h+part);
  if(task.h==='后')assert(run("assemblyResultHTML(characterPath([cardFor('后')]).tasks[0],cardFor('后'))").includes(svg));
 }
}
