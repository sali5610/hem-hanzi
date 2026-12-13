const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const rows=run("cardContexts(hskCards.find(x=>x.h==='家'&&!x.support))");
assert(rows.length>1);
assert(rows.some(x=>x.m==='gia đình'));
for(const row of rows){
 const json=JSON.stringify(row);
 assert.equal(run(`contextIndex(cardContexts(${json}),${json})`),rows.indexOf(row));
 if(row.image)assert(run(`art(${json},'',true)`).includes(row.image+'.webp'));
}
assert.equal(run("cardContexts({...hskCards.find(x=>x.h==='口'),radical:true}).length"),1);
assert(run("cardContexts(hskCards.find(x=>x.h==='家'&&x.support)).length")>1);
assert(run("cardContexts({...hskCards.find(x=>x.h==='家'&&!x.support),hsk:false}).length")>1);
assert.equal(run("cardContexts({h:'不存在的测试词',support:true}).length"),1);
assert.equal(run("cardContexts({h:'口',kind:'radical'}).length"),1);
// Actual auto-open path in play must resolve every context, including assembly cards.
run("currentView='play';progress.autoDetail=true;var openedContexts=[];var getContexts=cardContexts;cardContexts=function(d){const rows=getContexts(d);openedContexts.push(rows.length);return rows};");
for(const card of ["hskCards.find(x=>x.h==='家'&&x.support)","hskCards.find(x=>x.h==='家'&&!x.support)"]){
 run("$('#detail').close();showMatchedDetail("+card+")");
 assert(run('openedContexts.at(-1)')>1);
 assert(run("$('#detail').open"));
}
run("$('#detail').close();progress.autoDetail=false;showMatchedDetail(hskCards.find(x=>x.h==='家'&&x.support))");
assert.equal(run("$('#detail').open"),true);
run("cardContexts=getContexts;currentView='learn'");
const before=run('JSON.stringify({book,progress,lessonState})');
run("displayCard(hskCards.find(x=>x.h==='家'&&!x.support))");
assert.equal(run('JSON.stringify({book,progress,lessonState})'),before);
run("$('#detail').close();displayCard(hskCards.find(x=>x.h==='家'&&!x.support),[hskCards.find(x=>x.h==='家'&&!x.support),hskCards.find(x=>x.h==='字'&&!x.support)])");
assert.equal(run('JSON.stringify({book,progress,lessonState})'),before);
console.log('Gallery: all contexts retained, correct artwork, radical/support isolation, paired cards, no progress mutation.');
// Paired matches render one selected word, never two stacked full-size cards.
run("$('#detail').close();var rest=hskCards.find(x=>x.h==='休'&&x.support);var work=hskCards.find(x=>x.h==='做');displayCard(rest,[rest,work])");
assert.equal(run("($('#detailbody').innerHTML.match(/class=\"study-summary\"/g)||[]).length"),1);
run("$('#detail').close();displayCard(rest,[rest,{...rest,lesson:9}])");
assert.equal(run("($('#detailbody').innerHTML.match(/class=\"study-summary\"/g)||[]).length"),1);
assert(!run("characterStructureHTML('河')").includes('Gợi âm nói về quan hệ khi chữ hình thành'));
console.log('Compact paired cards and removed sound note passed.');

const repeated=run('hskCards.filter(c=>!c.radical && hskCards.some(other=>other!==c && other.h===c.h && !other.radical))');
for(const row of repeated){
 const json=JSON.stringify(row);
 assert(run('cardContexts('+json+').some(x=>galleryKey(x)===galleryKey('+json+'))'));
}
assert(run("cardContexts(cardFor('家')).some(c=>c.exampleWord==='家人')"));
assert(run("cardContexts(cardFor('家')).some(c=>c.exampleWord==='大家')"));

for(const flag of [{pos:'Bộ thủ'},{kind:'radical'},{senseId:'radical-人'}]){
 const card=JSON.stringify({h:'人',hsk:true,...flag});
 assert(!/lục thư|data-character-analysis/i.test(run('renderLesson(detailCardIdentity('+card+'))')));
}
assert(run('renderLesson(detailCardIdentity(hskCards.find(c=>c.h==="人" && !c.radical)))').includes('data-character-analysis'));

// The lesson owns the meaning, example and image, including pre-update saved cards.
const {existsSync,readFileSync}=require('node:fs');
const {join}=require('node:path');
const {run:learn}=makeApp(new Map(),'#lesson/7');
learn("var movie=cardFor('看-7'), shift=cardFor('part-7-班'); showDetail(movie)");
let detail=learn("$('#detailbody').innerHTML");
assert.match(detail,/l7-7535-5f71\.webp/);
assert.match(detail,/<h2>xem<\/h2>/);
assert.match(detail,/我想去电影院看电影/);
assert.doesNotMatch(detail,/l7-770b\.webp/);

learn("$('#detail').close();var savedShift={...shift,m:'lớp; ca làm',pos:'Chữ trong từ ghép',category:'grammar',bg:'#dededc',componentImage:undefined};displayCard(savedShift)");
detail=learn("$('#detailbody').innerHTML");
assert.match(detail,/part-73ed\.webp/);
assert.match(detail,/<h2>ca làm<\/h2>/);
assert.doesNotMatch(detail,/<h2>lớp/);
assert.equal(learn("cardContexts(savedShift).length"),3);
assert.match(detail,/>Danh từ</);
assert.doesNotMatch(detail,/Chữ trong từ ghép/);
assert.equal(learn("cardImage(cardFor('班-class-7'))"),'hsk/context-class-ongoing');
assert.match(learn("art(cardFor('part-班'),'',true)"),/part-73ed/);
assert.match(learn("art(cardFor('part-12-看'),'',true)"),/khám/);
assert.equal(learn("cardContexts(movie).length"),4);

// The saved board can contain an old picture and meaning even when its ID is current.
let reviewing=makeApp();
reviewing.run(`
 startContext({type:'review',ids:[7],reviewIds:['看-7'],origin:'#review'},'characters');
 const board=playSession.boards[boardKey()];
 for(const tile of board.tiles){tile.d.m='xem; nhìn; đọc';tile.d.image='l7-770b'}
 navPersist();
`);
reviewing=makeApp(reviewing.storage,reviewing.run('location.hash'));
assert(reviewing.run("tiles.every(tile=>tile.d.m==='xem' && cardId(tile.d)==='看-7')"));
reviewing.run('pick(0);pick(1)');
reviewing.advance(480);
assert.match(reviewing.run("$('#detailbody').innerHTML"),/l7-7535-5f71\.webp/);
assert.equal(reviewing.run('playSession.pendingGrade'),'看-7');

// Verify media paths for every lesson card and preserve every contextual entry.
for(const markup of learn("hskCards.map(card=>art(card,'',true))")){
 const src=markup.match(/src="([^"?]+)/)?.[1];
 if(src)assert(existsSync(join(__dirname,'../public',src)),src);
}
console.log('Lesson and restored review show current contextual art for the exact card, with valid assets across the catalog.');

const reopened=makeApp(new Map(),'#card/%E7%9C%8B-7?from=%23lesson%2F7');
reopened.run(`document.querySelector('#lesson-resources').insertAdjacentHTML=function(position,html){this.innerHTML+=html};`);
reopened.run(readFileSync(join(__dirname,'../public/context-data.js'),'utf8'));
reopened.run(readFileSync(join(__dirname,'../public/context-practice.js'),'utf8'));
assert.equal(reopened.run('currentView'),'lesson');
assert.match(reopened.run('location.hash'),/^#card\//);
assert.match(reopened.run("$('#detailbody').innerHTML"),/l7-7535-5f71\.webp/);

// Shared art stays consistent in every mode and all 15 lessons.
const allIllustrations=learn(`hskCards.map(card=>({
 lesson:card.lesson, id:cardId(card), board:cardImage(card),
 detail:art(card,'',true).match(/src="assets\\/([^?"]+)\\.webp/)?.[1]
}))`);
assert.deepEqual([...new Set(allIllustrations.map(row=>row.lesson))].sort((a,b)=>a-b),
 Array.from({length:15},(_,i)=>i+1));
for(const {id,board,detail} of allIllustrations){
 assert.equal(detail||'',board||'',id);
 if(board)assert(existsSync(join(__dirname,'../public/assets',board+'.webp')),board);
}
assert.equal(learn("cardImage(cardFor('上班-7'))"),'hsk/l7-4e0a-73ed');
assert.equal(learn("cardImage(cardFor('part-7-班'))"),'hsk/part-73ed');
assert.equal(learn("cardImage(cardFor('part-班'))"),'hsk/part-73ed');
assert.equal(learn("cardImage(cardFor('看见-8'))"),'hsk/context-see-cat');
assert.equal(learn("cardImage(cardFor('part-15-飞'))"),'hsk/modern-fly');

learn(`var suffix=hskCards.find(c=>c.h==='子' && c.lesson===5 && c.wordComponent);
 book['part-子']={...suffix,seen:1};
 var review=makeSession({type:'review',ids:[4,5],reviewIds:['part-子'],origin:'#review'},'characters');
`);
assert.equal(learn("review.activities[0].pool[0].exampleWord"),'饺子');
assert.equal(learn("cardId(review.activities[0].pool[0])"),'part-子');
assert.equal(learn("cardImage(review.activities[0].pool[0])"),'hsk/modern-suffix');
assert.equal(learn("assemblyCard({...suffix,parts:[]}).lesson"),5);
assert.equal(learn("visualConflict(cardFor('part-8-看'),cardFor('part-8-见'))"),false);
assert.equal(learn("visualConflict(cardFor('part-7-班'),cardFor('上班-7'))"),false);
learn(`tiles=['part-8-看','part-8-见'].map((id,key)=>({d:cardFor(id),key,image:true}));`);
assert.match(learn("boardArt(tiles[0])"),/part-770b/);
assert.doesNotMatch(learn("boardArt({d:cardFor('part-7-班'),key:2,image:true})"),/radical-clue/);
console.log('Same media in lesson, image game and detail across 15 lessons; shared review IDs retain their saved context.');

for(const row of learn("hskCards.map(c=>({h:c.h,pos:c.pos,category:c.category}))")){
 assert(row.pos && row.category,row.h);
}
for(const day of learn("hskCards.filter(c=>c.wordComponent && c.h==='天')")){
 const card=JSON.stringify(day);
 assert.equal(day.m,'ngày');
 assert.equal(day.category,'time');
 assert.equal(learn('cardImage('+card+')'),'hsk/l12-5929-day');
}
assert.match(learn("studyHeader(hskCards.find(c=>c.h==='兴' && c.lesson===2))"),/data-category="noun"[^>]*>Danh từ<\/span>.*class="study-usage">Trong <b[^>]*>高兴<\/b>/);

for(const card of learn("hskCards.filter(c=>c.wordComponent)")){
 const value=JSON.stringify(card);
 assert.notEqual(learn('cardImage('+value+')'),learn('cardImage(lessonExampleWord('+value+'))'),card.exampleWord);
}
assert.equal(learn("cardImage(hskCards.find(c=>c.h==='牛'&&c.wordComponent))"),'hsk/part-725b');
assert.equal(learn("cardImage(hskCards.find(c=>c.h==='奶'&&c.wordComponent))"),'hsk/part-5976');
const airport=learn("wordCharacterStructuresHTML('大兴机场',{lesson:15})");
assert.match(airport,/兴<\/b><span>xīng<\/span>/);
assert.match(learn("wordCharacterStructuresHTML('高兴',{lesson:2})"),/兴<\/b><span>xìng<\/span>/);
for(const [word,glyph,pos,category] of [
 ['桌子','子','Hậu tố','grammar'],['哪儿','儿','Hậu tố uốn lưỡi','grammar'],
 ['儿子','儿','Danh từ chỉ người','people'],['售货员','售','Động từ','verb'],
 ['售货员','货','Danh từ','noun'],['一下','下','Lượng từ','measure']
]){
 const card=learn('hskCards.find(c=>c.exampleWord==='+JSON.stringify(word)+' && c.h==='+JSON.stringify(glyph)+')');
 assert.equal(card.pos,pos,word);
 assert.equal(card.category,category,word);
}

for (const [id, image] of Object.entries({'昨天-11':'yesterday','今天':'today','明天':'tomorrow','能-8':'able'})) {
 const card=learn('cardFor('+JSON.stringify(id)+')');
 const saved=JSON.stringify({...card,image:'old-illustration'});
 assert.equal(learn('cardImage('+saved+')'),'hsk/approved-'+image,id);
 assert(learn('art('+saved+')').includes('approved-'+image+'.webp'),id);
}

assert.equal(learn("hskCards.filter(c=>c.wordComponent && !cardImage(c)).length"),0);

for (const [id, scene] of Object.entries({"第-9":"ordinal","都-14":"all","非常":"extremely","那-15":"therefore"})) {
 const card=learn('cardFor('+JSON.stringify(id)+')');
 assert.equal(learn('cardImage('+JSON.stringify({...card,image:'old-image'})+')'),'hsk/modern-review-'+scene);
}
assert.notEqual(learn("cardImage(cardFor('那-9'))"),learn("cardImage(cardFor('那-15'))"));

for(const [id, illustration] of Object.entries({"去年-15":"last-year","明年-14":"next-year","号":"date","月":"month","part-9-白":"daylight","part-13-鸡":"chicken"})){
 const card=learn('cardFor('+JSON.stringify(id)+')');
 const saved={...card,image:'old',componentImage:'old'};
 assert.equal(learn('cardImage('+JSON.stringify(saved)+')'),'hsk/modern-approved-'+illustration,id);
}
assert.notEqual(learn("cardImage(cardFor('号-6'))"),learn("cardImage(cardFor('号'))"));

// P2.7D: clarified meanings must retain the approved single-character artwork.
for(const [lesson,h,host,expected] of [[6,'包','包子','hsk/modern-approved-scene-wrap'],[11,'大','大学','hsk/modern-basket-big'],[11,'生','大学生','hsk/part-751f-student'],[14,'小','小学','hsk/modern-approved-scene-small']]){
 const card=learn(`hskCards.find(c=>c.lesson===${lesson} && c.h===${JSON.stringify(h)} && c.exampleWord===${JSON.stringify(host)})`);
 assert(card,host);
 for(const value of [card,{...card,componentImage:'old-host-image',m:'old meaning'}]){
  assert.equal(learn('cardImage('+JSON.stringify(value)+')'),expected,host);
  assert(learn('art('+JSON.stringify(value)+',"",true)').includes(expected+'.webp'),host);
 }
 assert.notEqual(learn('cardImage(lessonExampleWord('+JSON.stringify(card)+'))'),expected,host);
}
assert.equal(learn('hskCards.filter(c=>!cardImage(c)).length'),0);
