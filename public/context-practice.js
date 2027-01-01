/* Context practice supplements recognition; never alters existing card mastery. */
/* Phonetic practice uses the actual curriculum, including contextual components.
   No new cards or mastery IDs. A bare homophone is never a listening answer. */
// Reviewed word-level third-tone units. Written pinyin is never overwritten.
// Third-tone chains across arbitrary phrase/prosodic boundaries are not inferred.
const soundThirdToneWords={"你好":["nǐ hǎo","ní hǎo","2"],"水果":["shuǐguǒ","shuíguǒ","2"],"哪里":["nǎlǐ","nálǐ","2"],"可以":["kěyǐ","kéyǐ","2"],"有点儿":["yǒudiǎnr","yóudiǎnr","2"],"老师":["lǎoshī","lǎoshī","3"],"好看":["hǎokàn","hǎokàn","3"],"好吃":["hǎochī","hǎochī","3"],"好听":["hǎotīng","hǎotīng","3"],"好玩儿":["hǎowánr","hǎowánr","3"]};
function soundThirdToneGroup(cards){
 const words=[];
 for(const [h,[written,spoken,answer]] of Object.entries(soundThirdToneWords)){
  const senses=cards.filter(c=>c.h===h&&c.hsk&&c.kind==='word'&&!c.support&&!c.radical&&!c.legacyAlias&&soundReadings(c.p).includes(soundReadings(written)[0]));
  if(!senses.length||!recordedMandarin.has(recordingKey(senses[0])))continue;
  words.push({h,p:soundReadings(written)[0],written,spoken,answer,meaning:senses[0].m,use:senses[0].m,cards:senses});
 }
 return words.length?{id:'sound-third-tone-sandhi',kind:'sound',soundMode:'sandhi',title:'Biến thanh 3',words}:null;
}
// Whole-word recordings and explicit syllable positions; no arbitrary segmentation.
const soundNeutralWords={"不客气":["bú kèqi",3,"0"],"什么":["shénme",2,"0"],"名字":["míngzi",2,"0"],"没关系":["méi guānxi",3,"0"],"女朋友":["nǚpéngyou",3,"0"],"姐姐":["jiějie",2,"0"],"我们":["wǒmen",2,"0"],"多少":["duōshao",2,"0"],"哥哥":["gēge",2,"0"],"爸爸":["bàba",2,"0"],"妈妈":["māma",2,"0"],"妹妹":["mèimei",2,"0"],"儿子":["érzi",2,"0"],"孩子":["háizi",2,"0"],"休息":["xiūxi",2,"0"],"饺子":["jiǎozi",2,"0"],"喜欢":["xǐhuan",2,"0"],"东西":["dōngxi",2,"0"],"包子":["bāozi",2,"0"],"怎么":["zěnme",2,"0"],"早上":["zǎoshang",2,"0"],"晚上":["wǎnshang",2,"0"],"桌子":["zhuōzi",2,"0"],"漂亮":["piàoliang",2,"0"],"前边":["qiánbian",2,"0"],"那个":["nàge",2,"0"],"外边":["wàibian",2,"0"],"椅子":["yǐzi",2,"0"],"朋友":["péngyou",2,"0"],"杯子":["bēizi",2,"0"],"便宜":["piányi",2,"0"],"衣服":["yīfu",2,"0"],"时候":["shíhou",2,"0"],"弟弟":["dìdi",2,"0"],"觉得":["juéde",2,"0"],"男朋友":["nánpéngyou",3,"0"],"这个":["zhège",2,"0"],"先生":["xiānsheng",2,"0"],"他们":["tāmen",2,"0"],"她们":["tāmen",2,"0"],"它们":["tāmen",2,"0"],"哪个":["nǎge",2,"0"],"认识":["rènshi",2,"0"],"对不起":["duìbuqǐ",2,"0"],"怎么样":["zěnmeyàng",2,"0"],"小朋友":["xiǎopéngyǒu",3,"3"],"牛奶":["niúnǎi",2,"3"],"学生":["xuéshēng",2,"1"],"中文":["Zhōngwén",2,"2"],"早饭":["zǎofàn",2,"4"],"西安":["Xī’ān",2,"1"]};
const soundYiBuWords={"不客气":["bú kèqi",1,"2","不 đứng trước 客 (thanh 4) nên đọc bú."],"不要":["búyào",1,"2","不 đứng trước 要 (thanh 4) nên đọc bú."],"一些":["yìxiē",1,"4","一 đứng trước 些 (thanh 1) nên đọc yì."],"一点儿":["yìdiǎnr",1,"4","一 đứng trước 点 (thanh 3) nên đọc yì; 儿 hóa không tạo thêm âm tiết."],"一下":["yíxià",1,"2","一 đứng trước 下 (thanh 4) nên đọc yí."],"一半":["yíbàn",1,"2","一 đứng trước 半 (thanh 4) nên đọc yí."]};
function soundProsodyGroup(cards,id,title,table){
 const words=[];
 for(const [h,[written,position,answer,note]] of Object.entries(table)){
  const p=soundReadings(written)[0];
  const senses=cards.filter(c=>c.h===h&&c.hsk&&c.kind==='word'&&!c.support&&!c.radical&&!c.legacyAlias&&soundReadings(c.p).includes(p));
  if(!senses.length||!recordedMandarin.has(recordingKey(senses[0])))continue;
  words.push({h,p,written,position,answer,note,meaning:senses[0].m,use:senses[0].m,cards:senses});
 }
 return words.length?{id,kind:'sound',soundMode:'prosody',title,words}:null;
}
function buildSoundGroups(cards){
 const entries=new Map();
 for(const c of cards){
  if(!c.h||!c.hsk||c.radical||c.legacyAlias||!/^\p{Script=Han}+$/u.test(c.h))continue;
  for(const p of soundCardReadings(c)){
   const key=c.h+'|'+p;
   const previous=entries.get(key);
   const row=previous||{h:c.h,p,meaning:c.m||'',use:c.m||'',cards:[]};
   row.cards.push(c);
   if(previous&&previous.cards[0].support&&!c.support){row.meaning=c.m||row.meaning;row.use=row.meaning;}
   entries.set(key,row);
  }
 }
 const all=[...entries.values()], singles=all.filter(w=>[...w.h].length===1);
 const by=(rows,key)=>{const m=new Map();for(const w of rows){const k=key(w);if(!m.has(k))m.set(k,[]);m.get(k).push(w);}return m;};
 const groups=[];
 const idKey=p=>encodeURIComponent(p).replace(/%/g,'_');
 const add=(id,title,mode,words)=>groups.push({id:'sound-'+id,kind:'sound',soundMode:mode,title,words});
 for(const [p,words] of by(all,w=>w.p)){
  if(new Set(words.map(w=>w.h)).size>1)add('same-'+idKey(p),'Đồng âm · '+p,'same',words);
 }
 for(const [base,words] of by(singles,w=>soundBase(w.p))){
  const voiced=words.filter(w=>soundTone(w.p)&&recordedMandarin.has(base+soundTone(w.p)));
  if(new Set(voiced.map(w=>w.p)).size>1)add('tone-'+idKey(base),'Khác thanh · '+base,'tone',voiced);
 }
 const readings=[...by(singles,w=>w.p)].filter(([p])=>soundTone(p)&&recordedMandarin.has(soundBase(p)+soundTone(p)));
 for(let i=0;i<readings.length;i++)for(let j=i+1;j<readings.length;j++){
  const [a,aa]=readings[i],[b,bb]=readings[j];
  if(soundBase(a)!==soundBase(b)&&soundNear(a,b))add('near-'+idKey(a)+'-'+idKey(b),'Gần âm · '+a+' / '+b,'tone',[...aa,...bb]);
 }
 const sandhi=soundThirdToneGroup(cards);
 if(sandhi)groups.push(sandhi);
 for(const group of [soundProsodyGroup(cards,'sound-neutral-tone','Âm nhẹ',soundNeutralWords),soundProsodyGroup(cards,'sound-yi-bu','Biến thanh 一／不',soundYiBuWords)])if(group)groups.push(group);
 return groups;
}
function soundCardMatch(word,card){return !card.radical&&word.h===card.h&&soundCardReadings(card).includes(word.p);}
// Match acquisition by the actual sense ID, not just the surface glyph.
// Older stored cards may not carry all metadata; only the known ID + reading qualifies.
function soundLearnedSenses(word,known){
 return word.cards.filter(c=>known.some(k=>!k.radical&&!k.legacyAlias&&cardId(k)===cardId(c)&&k.h===c.h&&
  soundReadings(k.p).some(p=>soundReadings(c.p).includes(p)||soundCardReadings(c).includes(p)))&&
  (soundReadings(c.p).includes(word.p)||known.some(k=>!k.radical&&!k.legacyAlias&&cardId(k)===cardId(lessonExampleWord(c)||{}))));
}
function soundGloss(s){
 return String(s||'').replace(/\p{Script=Han}+/gu,'').replace(/\s+/g,' ').trim();
}
function soundGlossParts(s){
 return new Set(soundGloss(s).toLowerCase().normalize('NFC').replace(/\([^)]*\)/g,'').split(/[;,/]/).map(v=>v.replace(/[“”"'.!?]/g,'').trim()).filter(Boolean));
}
function soundGlossOverlap(a,b){
 const aa=soundGlossParts(a),bb=soundGlossParts(b);
 return [...aa].some(x=>bb.has(x));
}
// Distinct written plural referents must not be merged by their shared gloss.
function soundSenseConflict(a,b){
 const distinctPlural=new Set(['他们','她们','它们']);
 if(a.h!==b.h&&distinctPlural.has(a.h)&&distinctPlural.has(b.h))return false;
 return soundGlossOverlap(a.m,b.m);
}
// Rank only after sense/host exclusions. Randomize ties and keep small pools.
function soundAlternatives(answer,values){
 const distance=v=>Math.abs([...v].length-[...answer].length);
 return shuffle([...values]).sort((a,b)=>distance(a)-distance(b)).slice(0,3);
}
function soundQuestions(group,known){
 const usable=known.filter(c=>!c.radical&&!c.legacyAlias);
 const learned=group.words.map(w=>({...w,senses:soundLearnedSenses(w,usable)})).filter(w=>w.senses.length);
 const knownIds=new Set(usable.map(cardId));
 const knownGlyphs=new Set(usable.flatMap(c=>[...c.h]));
 const clean=soundGloss,questions=[];
 if(group.soundMode==='prosody'){
  return learned.map(w=>{
   const tones=['0',w.answer,...shuffle(['1','2','3','4'].filter(n=>n!==w.answer))];
   const options=[...new Set(tones)].slice(0,4).map(n=>({value:n,label:n==='0'?'Âm nhẹ':'Thanh '+n}));
   return {id:'prosody:'+w.h+':'+w.position,answer:w.answer,options,key:recordingKey(w.senses[0]),clue:clean(w.senses[0].m),
    prompt:'Nghe và chọn thanh của âm thứ '+w.position,
    why:w.h+' · '+w.written+'. '+(w.note||(w.answer==='0'?'Âm thứ '+w.position+' là âm nhẹ (không có dấu thanh trong pinyin). Độ cao phụ thuộc âm trước, thường ngắn và nhẹ.':'Âm thứ '+w.position+' vẫn mang thanh '+w.answer+' theo pinyin của từ này, không phải âm nhẹ.'))};
  });
 }
 if(group.soundMode==='sandhi'){
  return learned.map(w=>({id:'sandhi:'+w.h,answer:w.answer,
   options:[1,2,3,4].map(n=>({value:String(n),label:'Thanh '+n})),
   key:recordingKey(w.senses[0]),clue:clean(w.senses[0].m),
   why:w.h+' · Pinyin gốc: '+w.written+' · Cách đọc liền: '+w.spoken+'. '+(w.answer==='2'?
    'Hai thanh 3 liền nhau trong cụm này: âm đầu đổi thành thanh 2, âm sau giữ thanh 3.':
    'Âm đầu vẫn là thanh 3; trước thanh khác nó thường đọc thấp, không cần uốn lên hết như khi đọc riêng.')+' Pinyin trên thẻ giữ nguyên.'}));
 }
 if(group.soundMode==='tone'){
  const options=[...new Set(learned.map(w=>w.p))];
  if(options.length<2)return [];
  return options.map(p=>({id:'tone:'+p,answer:p,options:[p,...shuffle(options.filter(v=>v!==p)).slice(0,3)].map(v=>({value:v,label:v})),key:soundBase(p)+soundTone(p),why:'Âm vừa nghe: '+p+'. '+learned.filter(w=>w.p===p).map(w=>w.h+' · '+[...new Set(w.senses.map(c=>clean(c.m)))].join(' / ')).join(' / ')}));
 }
 if(new Set(learned.map(w=>w.h)).size<2)return [];
 const emitted=new Set();
 for(const w of learned){
  const others=learned.filter(v=>v.h!==w.h);
  // Use a sense from the supplied pool and its own host; never borrow another sense's meaning.
  const senses=[...w.senses].sort((a,b)=>Number(!!a.support)-Number(!!b.support)||a.lesson-b.lesson);
  for(const sense of senses){
   const catalogHost=typeof lessonExampleWord==='function'?lessonExampleWord(sense):null;
   const host=catalogHost&&knownIds.has(cardId(catalogHost))&&catalogHost.h!==w.h?catalogHost:null;
   // Components are not independent vocabulary questions without their host.
   if(sense.wordComponent&&!host)continue;
   const ownGloss=clean(sense.m);
   const clue=clean(host?.m||sense.m);
   if(!clue||!ownGloss)continue;
   const masked=host?host.h.split(w.h).join('＿'):'';
   // A bare gloss is not reliable when a distractor shares a gloss fragment.
   // With a host, reject alternatives that form another known curriculum word.
   const alternatives=[...new Set(others.filter(v=>
    host ? !hskCards.some(k=>k.kind==='word'&&!k.legacyAlias&&k.h===masked.split('＿').join(v.h))
         : !v.senses.some(c=>soundSenseConflict(c,sense))
   ).map(v=>v.h))];
   if(!alternatives.length)continue;
   const choices=[w.h,...soundAlternatives(w.h,alternatives)].map(h=>({value:h,label:h}));
   const key=host?recordingKey(host):soundTone(w.p)&&[...w.h].length===1?soundBase(w.p)+soundTone(w.p):recordingKey(w);
   const recorded=recordedMandarin.has(key);
   const speech=host?.h||([...w.h].length>1?w.h:'');
   const primary=[...w.cards].filter(c=>!c.wordComponent).sort((a,b)=>Number(!!a.support)-Number(!!b.support)||a.lesson-b.lesson)[0];
   const id='same:'+w.h+':'+(host?.h||w.p)+(!host&&primary&&cardId(primary)!==cardId(sense)?':sense:'+cardId(sense):'');
   if(!emitted.has(id)){
    emitted.add(id);
    questions.push({id,answer:w.h,options:choices,clue,masked,key:recorded?key:null,speech:recorded?'':speech,
     why:w.h+' · '+w.p+' · '+ownGloss+(host?' — '+host.h+' · '+host.p+' · '+clue:'')+'. Các chữ cùng âm không thể phân biệt chỉ bằng âm đứng riêng.'});
   }
   // A reviewed sense-linked example is eligible only if every glyph is in the supplied pool,
   // exactly one target occurrence is masked, and the selected distractors do not
   // share the target gloss or form another known word in the host.
   if(typeof cardSentenceRows==='function'){
    const sentenceAlternatives=alternatives.filter(h=>!others.find(v=>v.h===h)?.senses.some(c=>soundSenseConflict(c,sense)));
    if(!sentenceAlternatives.length)continue;
    const row=cardSentenceRows(host||sense).find(r=>r[0].split(w.h).length===2&&clean(r[2])&&
     [...r[0]].every(h=>!/\p{Script=Han}/u.test(h)||knownGlyphs.has(h)));
    if(row){
     const sentence=row[0],maskedSentence=sentence.replace(w.h,'＿'),qid='sentence:'+w.h+':'+sentenceContentKey(sentence);
     if(!emitted.has(qid)){
      emitted.add(qid);
      questions.push({id:qid,answer:w.h,options:[w.h,...soundAlternatives(w.h,sentenceAlternatives)].map(h=>({value:h,label:h})),
       clue:clean(row[2])+' · Phần cần điền: '+ownGloss,masked:maskedSentence,speech:sentence,
       why:sentence+' · '+row[1]+' · '+row[2]+' — '+(host?host.h+' · '+host.p+' · '+clue+'; '+w.h+' · '+w.p:w.h+' mang nghĩa '+ownGloss)+'.'});
     }
    }
   }
  }
 }
 return questions;
}

const renderUsagePage = (function () {
 const name = 'Bắt mạch dùng từ';
 const path = '#review/usage';
 const soundGroups = buildSoundGroups(hskCards);
 const allGroups = [...usageGroups,...soundGroups];
 registerKnowledgeComparisonGroups(allGroups);
 // Comparison is a learning reference, independent of collection/SRS ownership.
 // Use the full reviewed catalog for both availability and the actual questions.
 const comparisonQuestions = group => group.kind==='sound'?soundQuestions(group,hskCards):group.questions;
 const categories = [
  { kind: 'sound', title: 'Đồng âm', groups: soundGroups.filter(g=>g.soundMode==='same').map(g=>g.id) },
  { kind: 'sound', title: 'Khác thanh & gần âm', groups: soundGroups.filter(g=>g.soundMode==='tone').map(g=>g.id) },
  { kind: 'sound', title: 'Biến thanh', groups: soundGroups.filter(g=>g.soundMode==='sandhi'||g.soundMode==='prosody').map(g=>g.id) },
  { kind: 'shape', title: 'Chữ gần giống nhau', groups: usageGroups.filter(group => group.kind === 'shape').map(group => group.id) },
  { title: 'Giao tiếp', groups: ['polite', 'address', 'identity', 'ask', 'copula-matter', 'third-person', 'pretty-looking', 'hot-cold'] },
  { title: 'Hỏi đáp & phủ định', groups: ['questions', 'negation', 'how-what', 'which', 'whose', 'demonstratives', 'demonstratives-plural'] },
  { title: 'Hành động & khả năng', groups: ['come-go', 'eat-drink', 'know', 'repeat-again', 'see', 'hear', 'trade', 'classes', 'language', 'intent', 'ride', 'ability', 'home', 'study', 'ill', 'make-work', 'make-sit', 'at-again', 'have-again', 'like-love', 'work-shift', 'class-lesson', 'read-look'] },
  { title: 'Số lượng & vị trí', groups: ['two', 'location', 'deictic', 'quantity', 'degree-hen-tai', 'units', 'count', 'where', 'price', 'collective', 'place-variants', 'number-name', 'meal-food'] },
  { title: 'Giờ giấc', groups: ['clock', 'minutes', 'dates', 'doing', 'years', 'morning-am', 'morning-evening', 'now-progress', 'year-age'] },
 ];
 const wordCategories = {
  verb: 'Vàng — Động từ', grammar: 'Xám — Ngữ pháp & chức năng',
  noun: 'Hồng nhạt — Danh từ & nơi chốn', number: 'Xanh lá đậm — Số từ',
  people: 'Đỏ/hồng — Người & đại từ', time: 'Xanh dương nhạt — Thời gian',
  measure: 'Xanh lá nhạt — Lượng từ', adjective: 'Tím — Tính chất & trạng thái',
 };
 const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const page = document.querySelector('#usagepage');
 const dialog = document.createElement('dialog');
 dialog.id = 'usage-dialog';
 dialog.setAttribute('aria-label', name);
 document.body.append(dialog);
 let returnFocus, returnReaderScroll;

 function eligible(lesson) {
  return knowledgeLessonComparisonGroups(lesson,allGroups);
 }

 // Resolve comparison terms by their meaning, not just the first matching glyph.
 function comparisonCards(word){
  const candidates=(word.cards||hskCards.filter(c=>c.h===word.h&&!c.legacyAlias)).filter(c=>vocabularyTint(c));
  const normalize=s=>String(s||'').trim().toLowerCase();
  const exact=candidates.filter(c=>normalize(c.m)===normalize(word.meaning));
  const pool=exact.length?exact:candidates.filter(c=>!c.support);
  return pool.length?pool:candidates;
 }
 function comparisonTint(rows){
  const tints=[...new Set(rows.map(vocabularyTint).filter(Boolean))];
  return tints.length===1?tints[0]:'';
 }
 function comparisonTerm(word,showPinyin=true){
  const tint=comparisonTint(comparisonCards(word));
  return `<span class="usage-term${tint}"><span lang="zh-CN">${esc(word.h)}</span>${showPinyin?' · '+esc(word.p):''}</span>`;
 }
 function comparisonSenseLabels(rows){
  const distinct=[...new Map(rows.map(c=>[c.category,c])).values()];
  return distinct.map(c=>`<small class="usage-sense${vocabularyTint(c)}" aria-label="${esc(c.pos)} · ${esc(wordCategories[c.category]||'')}">${esc(c.pos)}${distinct.length>1?' · '+esc(c.m):''}</small>`).join('');
 }
 function groupContent(group) {
  return `<b>${esc(group.title)}</b><span class="usage-terms">${label(group)}</span>`;
 }

 function label(group) {
  if(knowledgeComparisonRelation(group)==='pronunciation-practice')return group.words.length+' từ luyện nghe';
  if (group.kind === 'sound') return [...new Map(group.words.map(word=>[word.h+' · '+word.p,word])).values()].map(word=>comparisonTerm(word)).join(' / ');
  if (group.kind === 'shape') return group.words.map(word => '<span lang="zh-CN">'+esc(word.h)+'</span>').join(' / ');
  return group.words.map(word => comparisonTerm(word)).join(' / ');
 }

 function soundSenses(cards){
  const groups=new Map();
  for(const card of cards){
   const key=JSON.stringify([card.category,card.pos]);
   if(!groups.has(key))groups.set(key,{card,lines:new Set()});
   const example=card.wordComponent&&card.exampleWord?'<b lang="zh-CN">'+esc(card.exampleWord)+'</b> · ':'';
   groups.get(key).lines.add(example+esc(card.m));
  }
  return [...groups].map(([key,{card,lines}])=>{
   const [category,pos]=JSON.parse(key);
   return `<div class="sound-sense${vocabularyTint(card)}">${[...lines].map(line=>'<p>'+line+'</p>').join('')}<small class="usage-sense" aria-label="${esc(pos)} · ${esc(wordCategories[category]||'')}">${esc(pos)}</small></div>`;
  }).join('');
 }
 function comparison(group) {
  if (group.kind === 'shape') return '<div class="usage-comparison shape-comparison">' + group.words.map(word =>
   `<article><h3 lang="zh-CN">${esc(word.h)}</h3><span>${esc(word.p)} · ${esc(word.meaning)}</span><p>${esc(word.use)}</p></article>`).join('') + '</div>';
  if(group.soundMode==='prosody')return '<div class="usage-comparison">'+group.words.map(word=>`<article class="${comparisonTint(comparisonCards(word)).trim()}"><h3 lang="zh-CN">${esc(word.h)}</h3><p>${esc(word.meaning)} · ${esc(word.written)}</p><p>Âm thứ ${word.position}: ${word.answer==='0'?'âm nhẹ':'thanh '+esc(word.answer)}</p>${word.note?'<p>'+esc(word.note)+'</p>':''}</article>`).join('')+'</div>';
  if(group.soundMode==='sandhi')return '<div class="usage-comparison">'+group.words.map(word=>
   `<article class="${comparisonTint(comparisonCards(word)).trim()}"><h3 lang="zh-CN">${esc(word.h)}</h3><p>${esc(word.meaning)}</p><p>Pinyin gốc: ${esc(word.written)}</p><p>Cách đọc liền: ${esc(word.spoken)}</p></article>`).join('')+'</div>';
  if(group.kind==='sound')return '<div class="usage-comparison">'+group.words.map(word=>{
   return `<article class="sound-card${comparisonTint(word.cards)}"><div class="sound-heading"><h3 lang="zh-CN">${esc(word.h)}</h3><span>${esc(word.p)}</span></div>${soundSenses(word.cards)}</article>`;
  }).join('')+'</div>';
  return '<div class="usage-comparison">' + group.words.map(word => {
   const rows=comparisonCards(word);
   return `<article class="${comparisonTint(rows).trim()}">
    <h3 lang="zh-CN">${esc(word.h)}</h3><span>${esc(word.p)}</span>
    <b>${esc(word.meaning)}</b><p>${esc(word.use)}</p>
    ${comparisonSenseLabels(rows)}
   </article>`;
  }).join('') + '</div>' + (group.note ? '<p class="usage-note">' + esc(group.note) + '</p>' : '');
 }

 function practice(surface, inDialog) {
  let active, queue, index, correct, answered, lesson;
  let heard=false, listeningToken=0,listening=false,listenButton=null;
  function endListening(){
   listeningToken++;listening=false;
   const button=listenButton;listenButton=null;
   if(button)button.disabled=false;
   if(button&&typeof activeSpeech!=='undefined'&&activeSpeech?.button===button)stopSpeech();
  }
  if(inDialog)surface.addEventListener('close',endListening);
  let menuFilter = 'all', comparisonScroll=0, cardGroupIds=null, mergedShape=null;
  const sourceGroup=q=>q.sourceGroupId?allGroups.find(g=>g.id===q.sourceGroupId):active;
  const menuURL = () => path + (lesson ? '?lesson=' + lesson : '');
  const heading = title => inDialog ? `<h2 tabindex="-1" autofocus>${esc(title)}</h2>` : `<h1 tabindex="-1">${esc(title)}</h1>`;
  const backToGroups = () => inDialog ? ''
   : `<a href="${menuURL()}">Các nhóm từ</a>`;
  const isMenu = () => !active;

  function render(html, focus = true) {
   endListening();
   const back = lesson ? '#lesson/' + lesson : '#review';
   const navigation = inDialog
    ? `<div class="usage-head"><span>${name}</span></div>`
    : `<nav class="usage-crumb" aria-label="Điều hướng luyện dùng từ">${herbBackLink(back,lesson ? 'Bài ' + lesson : 'Tiệm thuốc bắc')}${isMenu() ? '' : backToGroups()}</nav>`;
   surface.innerHTML = navigation + '<div class="usage-content">' + html + '</div>' +
    (inDialog ? '<footer class="popup-actions"><button type="button" data-usage-close aria-label="Đóng luyện dùng từ">✕</button></footer>' : '');
   if(inDialog){
    const footer=surface.querySelector('.popup-actions');
    for(const control of surface.querySelectorAll('.usage-content .usage-actions, .usage-content > [data-usage-start]'))footer.append(control);
   }
   if (focus) {
    if(!inDialog){
     const height=document.querySelector('#mainnav')?.getBoundingClientRect?.().height;
     if(height)surface.style?.setProperty?.('--usage-nav',Math.ceil(height)+'px');
    }
    if (inDialog) surface.scrollTop = 0;
    else window.scrollTo(0, 0);
    focusForKeyboard(surface.querySelector('h1, h2'));
   }
  }

  function showMenu(focus = true) {
   active = null;
   const groups = new Map(eligible(lesson).filter(group => !cardGroupIds || cardGroupIds.has(group.id)).map(group => [group.id, group]));
   const available = categories.map(category => ({
    ...category,
    kind: category.kind || 'usage',
    items: category.groups.map(id => groups.get(id)).filter(Boolean)
   })).filter(category => category.items.length);
   const filters = [
    ['all', 'Tất cả'],
    ['shape', 'So nét chữ'],
    ['usage', 'Theo tình huống'],
    ['sound', 'So âm chữ'],
   ].filter(([id]) => id === 'all' || available.some(category => category.kind === id));
   if (!filters.some(([id]) => id === menuFilter)) menuFilter = 'all';
   const chips = filters.length > 1 ? '<div class="usage-filters" role="group" aria-label="Lọc dạng luyện tập">' +
    filters.map(([id, label]) => `<button type="button" data-usage-filter="${id}" aria-pressed="${id === menuFilter}">${label}</button>`).join('') + '</div>' : '';
   const sections = available.filter(category => menuFilter === 'all' || category.kind === menuFilter).map(({title, items}) => {
    return `<section class="usage-category"><${inDialog ? 'h3' : 'h2'}>${title}</${inDialog ? 'h3' : 'h2'}><div class="usage-menu">${items.map(group => {
     const content = groupContent(group);
     return inDialog
      ? `<button type="button" data-usage-group="${group.id}">${content}</button>`
      : `<a href="${path}/${group.id}${lesson ? '?lesson=' + lesson : ''}">${content}</a>`;
    }).join('')}</div></section>`;
   }).join('');
   render(heading(name) + chips
    + (sections ? '<div class="usage-categories">' + sections + '</div>' : '<p>Chưa có nhóm từ cho bài này.</p>'), focus);
  }

  function showGroup(group) {
   active = group;
   if(group.kind==='sound'){
    const count=comparisonQuestions(group).length;
    const preview=group.soundMode==='same'?'<div class="usage-pair" lang="zh-CN">'+group.words.slice(0,4).map(w=>'<b>'+esc(w.h)+'</b>').join('')+'</div>':'';
    render(heading(group.title)+preview
     +(group.soundMode==='prosody'?'<p>Nghe cả từ, chú ý âm tiết được hỏi. Chọn thanh hoặc âm nhẹ.</p>':group.soundMode==='sandhi'?'<p>Nghe cả từ và chọn thanh của âm đầu khi nói liền. Pinyin gốc không đổi.</p>':'<p>Cùng âm phải dựa vào nghĩa hoặc từ ghép; khác thanh nghe trước khi chọn.</p>')
     +'<button type="button" class="primary" data-usage-start'+(count?'':' disabled')+'>Luyện so âm</button>'
     +(count?'':'<p>Nhóm này chưa có câu luyện phù hợp. Vẫn có thể xem bảng so sánh.</p>')
     +comparison(group));
    return;
   }
   const shape = group.kind === 'shape';
   render(heading(shape ? 'Phân biệt nét chữ' : group.title)
    + (shape ? '<button type="button" class="primary" data-usage-start>Luyện nhận mặt chữ</button>'+comparison(group) : comparison(group)+'<button type="button" class="primary" data-usage-start>Luyện tình huống</button>'));
  }

  let outcomes=[];
  function progressStrip(){
   return '<div class="usage-strip" aria-hidden="true">'+queue.map((_,i)=>
    '<i class="'+(i<outcomes.length?(outcomes[i]?'hit':'miss'):i===index?'current':'')+'"></i>').join('')+'</div>';
  }
  function markAnswer(ok){
   outcomes.push(ok);
   gameTone(ok?'right':'wrong');
   const strip=surface.querySelector('.usage-strip');
   if(strip)strip.outerHTML=progressStrip();
  }

  function showQuestion() {
   answered = false;
   const question = queue[index];
   if(active.kind==='sound'){
    heard=!(question.key||question.speech);
    const options=shuffle([...question.options]).map(option=>`<button type="button" data-usage-answer="${esc(option.value)}"${heard?'':' disabled'}><b${active.soundMode==='same'?' lang="zh-CN"':''}>${esc(option.label)}</b></button>`).join('');
    render(progressStrip()+`<p>Câu ${index+1} / ${queue.length}</p>`+heading(question.prompt||(active.soundMode==='sandhi'?'Nghe và chọn thanh của âm đầu':active.soundMode==='tone'?'Nghe và chọn âm đúng':'Chọn chữ theo ngữ cảnh'))
     +(question.clue?`<p><strong>${esc(question.clue)}</strong></p>`:'')
     +(question.masked?`<p lang="zh-CN" class="shape-prompt">${esc(question.masked)}</p>`:'')
     +(question.masked?.split('＿').length>2?'<p>Điền cùng một chữ vào các ô trống.</p>':'')
     +(heard?'<p>Chữ đồng âm: dựa vào nghĩa, không đoán bằng âm đứng riêng.</p>':'<button type="button" data-usage-listen="">Nghe</button><p data-usage-audio-status role="status">Nghe hết âm trước khi chọn.</p>')
     +`<div class="usage-options sound-options">${options}</div><div class="usage-feedback" aria-live="polite"></div>`);
    return;
   }
   const shape = active.kind === 'shape';
   const origin=sourceGroup(question);
   const target = shape ? origin.words.find(word => word.h === question.answers[0]) : null;
   const options = shuffle([...origin.words]).map(word =>
    `<button type="button" data-usage-answer="${esc(word.h)}"><b lang="zh-CN">${esc(word.h)}</b>${active.kind === 'shape' ? '' : `<span>${esc(word.p)}</span>`}</button>`
   ).join('');
   render(progressStrip()+`<p>Câu ${index + 1} / ${queue.length}${shape ? '' : ' · '+esc(active.title)}</p>${heading(shape ? 'Chọn đúng mặt chữ' : question.scene)}
    ${shape ? `<p class="shape-prompt"><strong>${esc(target.meaning)}</strong> · ${esc(target.p)}</p>` : '<p>Có thể có nhiều cách nói phù hợp. Chọn một đáp án.</p>'}
    <div class="usage-options${shape ? ' shape-options' : ''}">${options}</div><div class="usage-feedback" aria-live="polite"></div>`);
  }

  surface.addEventListener('click', event => {
   const button = event.target.closest('button');
   if (!button) return;
   if (button.hasAttribute('data-usage-close')) {endListening();dialog.close();}
   else if (button.dataset.usageFilter) {
    gameTone('select');
    menuFilter = button.dataset.usageFilter;
    showMenu(false);
    focusForKeyboard(surface.querySelector('[data-usage-filter][aria-pressed="true"]'));
   }
   else if (button.dataset.usageGroup) {
    const returning=active?.id===button.dataset.usageGroup;
    const selected=mergedShape?.id===button.dataset.usageGroup?mergedShape:allGroups.find(group => group.id === button.dataset.usageGroup);
    if(!selected)return;
    gameTone('drawer');
    showGroup(selected);
    if(returning){if(inDialog)surface.scrollTop=comparisonScroll;else window.scrollTo(0,comparisonScroll);}
   }
   else if (button.hasAttribute('data-usage-start')) {
    if(!queue||!answered)comparisonScroll=inDialog?surface.scrollTop:window.scrollY;
    const missed=q=>!!navigationData.usageMisses?.[q.sourceGroupId||active.id]?.[q.id||q.scene];
    const questions=comparisonQuestions(active);
    if(!questions.length){showGroup(active);return;}
    queue = shuffle([...questions]).sort((a,b)=>Number(missed(b))-Number(missed(a)));
    outcomes=[];
    index = correct = 0;
    gameTone('opening');
    showQuestion();
   } else if (button.hasAttribute('data-usage-listen') && active?.kind==='sound' && queue && !answered) {
    if(listening)return;
    const question=queue[index],status=surface.querySelector('[data-usage-audio-status]');
    const enableAnswers=enabled=>surface.querySelectorAll('[data-usage-answer]').forEach(b=>b.disabled=!enabled);
    heard=false;enableAnswers(false);
    if(mixerLevels.speech===0){status.textContent='Bật âm lượng Phát âm trong Cài đặt rồi nghe lại.';return;}
    const token=++listeningToken;
    listening=true;listenButton=button;button.disabled=true;
    status.textContent='Đang tải hoặc phát âm…';
    const current=()=>token===listeningToken&&!answered&&queue?.[index]===question;
    const finish=()=>{listening=false;listenButton=null;button.disabled=false;};
    const interrupted=reason=>{
     if(!current())return;
     finish();heard=false;enableAnswers(false);
     status.textContent=mixerLevels.speech===0||reason==='muted'?'Bật âm lượng Phát âm trong Cài đặt rồi nghe lại.':reason==='failed'?'Chưa phát được âm. Chạm Nghe để thử lại.':'Âm bị gián đoạn. Nghe lại từ đầu.';
    };
    const done=()=>{
     if(!current())return;
     if(surface.hidden||(inDialog&&!surface.open)||document.hidden||mixerLevels.speech===0){interrupted('interrupted');return;}
     finish();heard=true;button.textContent='Nghe lại';gameTone('tap');status.textContent='Chọn đáp án hoặc nghe lại.';enableAnswers(true);
    };
    if(question.key&&typeof Audio!=='undefined')playCardRecordings([question.key],button,done,interrupted);
    else if(question.speech&&!question.key)speak(question.speech,button,done,interrupted);
    else interrupted('failed');
   } else if (button.dataset.usageAnswer && !answered && active?.kind==='sound') {
    if(!heard||!queue)return;
    const question=queue[index];
    if(!question.options.some(o=>o.value===button.dataset.usageAnswer))return;
    answered=true;endListening();
    const ok=question.answer===button.dataset.usageAnswer;
    ( (navigationData.usageMisses||={})[active.id]||={} )[question.id]=!ok;navPersist();
    if(ok)correct++;
    markAnswer(ok);
    surface.querySelectorAll('[data-usage-answer]').forEach(option=>{
     option.disabled=true;
     option.classList.toggle('usage-valid',option.dataset.usageAnswer===question.answer);
     option.classList.toggle('usage-invalid',option===button&&!ok);
    });
    surface.querySelector('.usage-feedback').innerHTML=`<h3>${ok?'Đúng rồi!':'Nghe và đối chiếu lại'}</h3>${question.masked?'<p class="usage-explanation">'+esc(question.why).replace(' — ','<br>').replaceAll(' · ','<br>')+'</p>':'<p>'+esc(question.why)+'</p>'}<button type="button" class="primary" data-usage-next>${index+1===queue.length?'Xem kết quả':'Câu tiếp theo'}</button>${comparison(active)}`;
   } else if (button.dataset.usageAnswer && !answered && queue) {
    const question = queue[index];
    const origin=sourceGroup(question);
    if(!origin.words.some(w=>w.h===button.dataset.usageAnswer))return;
    answered = true;
    const ok = question.answers.includes(button.dataset.usageAnswer);
    const misses=(navigationData.usageMisses||={});
    (misses[origin.id]||={})[question.scene]=!ok;
    navPersist();
    if (ok) correct++;
    markAnswer(ok);
    surface.querySelectorAll('[data-usage-answer]').forEach(option => {
     option.disabled = true;
     option.classList.toggle('usage-valid', question.answers.includes(option.dataset.usageAnswer));
     option.classList.toggle('usage-invalid', option === button && !ok);
    });
    surface.querySelector('.usage-feedback').innerHTML = `<h3>${active.kind === 'shape' ? (ok ? 'Đúng mặt chữ!' : 'Nhìn lại nét khác nhau') : (ok ? 'Đúng tình huống!' : 'Chưa hợp tình huống này')}</h3>
     <p>${esc(question.why)}</p>${!ok && active.kind === 'shape' ? '<p>' + esc(button.dataset.usageAnswer) + ' · ' + esc(origin.words.find(w => w.h === button.dataset.usageAnswer).use) + '</p>' : ''}<p>${active.kind === 'shape' ? 'Mặt chữ đúng' : 'Cách nói phù hợp'}: <b>${question.answers.map(esc).join(' / ')}</b></p>
     <button type="button" class="primary" data-usage-next>${index + 1 === queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>${comparison(origin)}`;
   } else if (button.hasAttribute('data-usage-next') && answered) {
    index++;
    if(index===queue.length)gameTone(scoreCue(correct,queue.length));
    if (index < queue.length) {gameTone('paper');showQuestion();}
    else render(heading('Đã luyện xong!') + progressStrip() + `<p>${correct} / ${queue.length} câu đúng ở lần chọn đầu.</p>
     <div class="usage-actions"><button type="button" class="primary" data-usage-start>Luyện lại</button>
     <button type="button" data-usage-group="${active.id}">Xem bảng so sánh</button>${backToGroups()}</div>`);
   }
   if(answered && button.dataset.usageAnswer){
    surface.querySelector('.usage-feedback')?.scrollIntoView?.({block:'nearest'});
   }
   if(inDialog){const next=surface.querySelector('.usage-feedback [data-usage-next]');if(next)surface.querySelector('.popup-actions').append(next);}
  });

  return function open(groupId, lessonId, relatedIds) {
   cardGroupIds=inDialog&&relatedIds?.length>1?new Set(relatedIds):null;
   if(cardGroupIds)menuFilter='all';
   if (lesson !== lessonId) menuFilter = 'all';
   if(inDialog){comparisonScroll=0;}
   queue=null;answered=false;
   lesson = lessonId;
   const group = (inDialog ? allGroups : eligible(lesson)).find(group => group.id === groupId);
   mergedShape=null;
   const related=cardGroupIds?allGroups.filter(g=>cardGroupIds.has(g.id)):[];
   if(related.length>1&&related.every(g=>g.kind==='shape')){
    const words=new Map();
    for(const g of related)for(const w of g.words){
     const prior=words.get(w.h);
     if(!prior)words.set(w.h,{...w});
     else if(!prior.use.split(' • ').includes(w.use))prior.use+=' • '+w.use;
    }
    mergedShape={id:'card-shape-combined',kind:'shape',title:'Phân biệt nét chữ',words:[...words.values()],
     questions:related.flatMap(g=>g.questions.map(q=>({...q,sourceGroupId:g.id})))};
    showGroup(mergedShape);
   }else if(group&&!cardGroupIds)showGroup(group);
   else showMenu();
  };
 }

 const showPage = practice(page, false);
 const showCardPractice = practice(dialog, true);
 dialog.addEventListener('close', () => {
  focusForKeyboard(returnFocus);
  if(returnReaderScroll&&$('#detail').open){$('#detailbody').scrollTop=returnReaderScroll.body;$('#detail').scrollTop=returnReaderScroll.dialog;}
  returnReaderScroll=null;
 });
 document.addEventListener('click', event => {
  const button = event.target.closest('[data-open-usage]');
  if (!button) return;
  returnFocus = button;
  returnReaderScroll={body:$('#detailbody').scrollTop,dialog:$('#detail').scrollTop};
  const ids=button.dataset.openUsage.split(' ').filter(Boolean);
  showCardPractice(ids[0],undefined,ids);
  dialog.showModal();
 });

 const oldLesson = renderLessonPage;
 renderLessonPage = function (lesson) {
  oldLesson.apply(this, arguments);
  const groups = eligible(lesson);
  if (!groups.length) return;
  const cases = groups.map(group =>
   `<button type="button" data-open-usage="${esc(group.id)}">${groupContent(group)}</button>`
  ).join('');
  document.querySelector('#lesson-resources').insertAdjacentHTML('beforeend',
   `<details class="lesson-vocabulary usage-lesson-entry"><summary>${name}</summary><div class="usage-lesson-body usage-menu">${cases}</div></details>`);
 };
 const oldNotes = renderLesson;
 renderLesson = function (card, pair) {
  const html = oldNotes.apply(this, arguments);
  const cards = pair || [card];
  const related = knowledgeComparisonGroups(cards,allGroups);
  const sections = new Map();
  for(const group of related){
   const kind=knowledgeComparisonRelation(group)==='pronunciation-practice'?'pronunciation':group.kind||'usage';
   if(!sections.has(kind))sections.set(kind,[]);
   sections.get(kind).push(group);
  }
  return html + [...sections].map(([kind,groups])=>{
   // A shared pronunciation rule does not make every item in its drill a
   // sound-alike. Preserve the drill links without flooding the card.
   if(kind==='pronunciation')return `<section class="usage-entry"><h3>Luyện phát âm</h3><p>${groups.map(group=>esc(group.title)).join(' / ')}</p><button type="button" data-open-usage="${groups.map(group=>esc(group.id)).join(' ')}">Luyện nghe</button></section>`;
   const words=[...new Map(groups.flatMap(group=>group.words).map(word=>[kind==='shape'?word.h:word.h+'|'+word.p,word])).values()];
   const title=kind==='sound'?'Dễ nhầm âm đọc':kind==='shape'?'Dễ nhầm mặt chữ':'Dễ nhầm cách dùng';
   const action=kind==='sound'?'So âm chữ':kind==='shape'?'Phân biệt nét chữ':'So cách dùng & luyện tình huống';
   return `<section class="usage-entry"><h3>${title}</h3><p>${label({kind,words})}</p><button type="button" data-open-usage="${groups.map(group=>esc(group.id)).join(' ')}">${action}</button></section>`;
  }).join('');
 };

 if (currentView === 'lesson') {
  const route=location.hash.startsWith('#card/')
   ? new URLSearchParams(location.hash.split('?')[1]).get('from')
   : location.hash;
  const lesson=Number(route?.match(/^#lesson\/(\d+)$/)?.[1]);
  if (unlockedLesson(lesson)) renderLessonPage(lesson);
 }

 return function (hash) {
  const [route, query] = hash.split('?');
  const lesson = Number(new URLSearchParams(query).get('lesson'));
  showPage(route.split('/')[2], unlockedLesson(lesson) ? lesson : null);
 };
})();
if (currentView === 'usage') renderUsagePage(location.hash);
