const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {join}=require('node:path');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const approved='hsk/modern-classroom-learning';
const rows=run("hskCards.filter(c=>c.h==='学')");
assert(rows.length>=6);
assert(existsSync(join(__dirname,'../public/assets',approved+'.webp')));
for(const row of rows){
 const current=JSON.stringify(row);
 const saved=JSON.stringify({...row,image:'l11-5b66',componentImage:'part-5b66'});
 for(const card of [current,saved]){
  assert.equal(run('cardImage('+card+')'),approved, row.lesson);
  assert.match(run('art('+card+', "", true)'),/modern-classroom-learning\.webp/);
  assert.match(run('art('+card+', "tile-art")'),/modern-classroom-learning\.webp/);
 }
 if(row.wordComponent){
  assert.equal(run('wordPartImage('+current+')'),approved);
  assert.notEqual(run('cardImage(lessonExampleWord('+current+'))'),approved);
 }
}
const gallery=run("cardContexts(hskCards.find(c=>c.h==='学'))");
assert(gallery.length>=6);
for(const row of gallery)assert.equal(run('cardImage('+JSON.stringify(row)+')'),approved);
assert.equal(run("cardImage({h:'学',p:'xué',m:'học',lesson:99,support:true,componentImage:'part-5b66'})"),approved);
assert.notEqual(run("cardImage(cardFor('学校-8'))"),approved);
assert.notEqual(run("cardImage(cardFor('学习-9'))"),approved);
assert.notEqual(run("cardImage(cardFor('会'))"),approved);
console.log('Approved 学 illustration: '+rows.length+' catalog contexts, '+gallery.length+' gallery contexts, restored cards, game and detail; compound and 会 artwork preserved.');

// Three approved sheet cells formerly included the next panel at the bottom.
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
for(const [lesson,glyph,word,scene,sha] of [
 [2,'起','对不起','rise','388633898b6db647568da42ad615a21737e693f9'],
 [2,'对','对不起','facing','d17a552fe3f3b92d884ea2cb8ae127f59d6db227'],
 [6,'东','东西','belongings','4bb7d13859bbad1c7e2a7026bdcab8247bbb5a8b']
]){
 const asset='hsk/modern-approved-scene-'+scene;
 const bytes=readFileSync(join(__dirname,'../public/assets',asset+'.webp'));
 // Pin the visually reviewed lossless crop; a reintroduced sheet edge changes the blob.
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha,scene);
 const card=run('hskCards.find(c=>c.lesson==='+lesson+' && c.h==='+JSON.stringify(glyph)+' && c.exampleWord==='+JSON.stringify(word)+')');
 assert(card,scene);
 for(const snapshot of [card,{...card,componentImage:'stale-image'}]){
  const json=JSON.stringify(snapshot);
  assert.equal(run('cardImage('+json+')'),asset,scene);
  for(const cls of ['', 'tile-art'])assert(run('art('+json+','+JSON.stringify(cls)+','+(cls===''?'true':'false')+')').includes(asset+'.webp?v=scene-crop-1'),scene);
 }
}
console.log('Approved scene crops: all three reviewed assets, game/detail cache versions and restored cards verified.');

// 14 user-approved painted numeral assets remain legible at thumbnail size.
// Pin each exact crop and test every lesson / legacy context, not just reported 五 and 两.
const numeralAssets=[
 ['零','0','f267d256dbd643ad2f0f60b83118f5a70f7210de'],
 ['一','1','7f939d80b18f8ac5fef826b5c35e7aafb861ccb4'],
 ['二','2','917e471603616472a5db3f3ca0a0e175ba56089b'],
 ['三','3','c26b2ed379c7cafe5d915879d53ac41d12051248'],
 ['四','4','c309bedb313c5bb38200fb4d1004669b550ac970'],
 ['五','5','4cad0b1e971ae4254c2764a2799bac463bbd71ae'],
 ['六','6','57ff5f2955589d423f6d5347150aa16f769a6720'],
 ['七','7','cc124f39e7539a6acdce62134726fdcbfc6b75bb'],
 ['八','8','8e339574b2fd6f8f851badcdb391793cb67246a8'],
 ['九','9','44fd57516895bbab91cfb34f00c4857860cce234'],
 ['十','10','43910387567737506d244cd2b751721210e7b0dc'],
 ['百','100','b08bbe96f955e5310cc7647783e06f228e6a4cf5'],
 ['千','1000','e06852b9280aec3f53e0265408fdb613030a87b5'],
 ['两','2-classifier','75273eeafd69530135111d52a512d5f9cf9bbe77']
];
let numeralContexts=0;
for(const [glyph,number,hash] of numeralAssets){
 const asset='hsk/numeral-brush-'+number;
 const bytes=readFileSync(join(__dirname,'../public/assets',asset+'.webp'));
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),hash,glyph);
 const rows=run('hskCards.filter(c=>c.h==='+JSON.stringify(glyph)+' && c.category==="number")');
 assert(rows.length,glyph);
 for(const row of rows){
  numeralContexts++;
  for(const snapshot of [row,{...row,image:'stale-old-numeral',componentImage:'stale-part'}, {h:row.h,p:row.p,m:row.m,kind:row.kind,lesson:99,image:'stale-image'}]){
   const json=JSON.stringify(snapshot);
   assert.equal(run('cardImage('+json+')'),asset,glyph);
   for(const cls of ['', 'tile-art','prompt-art'])assert(run('art('+json+','+JSON.stringify(cls)+')').includes(asset+'.webp?'),glyph);
   if(snapshot.wordComponent)assert.equal(run('wordPartImage('+json+')'),asset,glyph);
   for(const context of run('cardContexts('+json+')'))assert.equal(run('cardImage('+JSON.stringify(context)+')'),asset,glyph);
  }
 }
}
assert(numeralContexts>=17);
for(const [glyph,number] of [['一',1],['二',7],['八',12],['十',24]]){
 assert.equal(run('cardImage('+JSON.stringify({h:glyph,radical:true,kind:'radical'})+')'),'radicals/'+number);
}
for(const [glyph,asset] of [['半','hsk/l7-534a'],['一半','hsk/l13-4e00-534a'],['一些','hsk/l5-4e00-4e9b'],['一点儿','hsk/l12-4e00-70b9-513f'],['几','hsk/l15-51e0']]){
 assert.equal(run('cardImage(hskCards.find(c=>c.h==='+JSON.stringify(glyph)+' && c.category==="number"))'),asset,glyph);
}
assert(run(`(()=>{
 const pair=['二','两'].map(h=>hskCards.find(c=>c.h===h && c.category==='number'));
 const original=tiles;
 try{
  if(recognitionBoards(pair,12,false).length!==1)return false;
  if(recognitionBoards(pair,12,true).length!==2)return false;
  tiles=pair.map((d,key)=>({d:{...d,image:'stale'},image:true,key}));
  return tiles.every(t=>boardArt(t).includes('radical-clue')) &&
    boardArt(tiles[0])!==boardArt(tiles[1]);
 }finally{tiles=original}
})()`),'same numeric value must not be an ambiguous image match on a new or restored board');
assert(run("!visualConflict(hskCards.find(c=>c.h==='一'&&c.category==='number'),hskCards.find(c=>c.h==='苹果'))"));
assert(run("!visualConflict(hskCards.find(c=>c.h==='五'),hskCards.find(c=>c.h==='六'))"));
console.log('Approved numeral artwork: 14 exact assets, '+numeralContexts+' catalog contexts; galleries, old snapshots, both matching modes and radical images verified.');

// Resume an actual old review checkpoint, preserving the matching and grade.
const oldNumeralReview=makeApp();
oldNumeralReview.run(`
 startContext({type:'review',ids:[4],reviewIds:['五'],origin:'#review'},'characters');
 const oldNumeralBoard=playSession.boards[boardKey()];
 for(const tile of oldNumeralBoard.tiles)tile.d.image='u4e94';
 navPersist();
`);
const restoredNumeralReview=makeApp(oldNumeralReview.storage,oldNumeralReview.run('location.hash'));
assert(restoredNumeralReview.run("tiles.every(tile=>cardImage(tile.d)==='hsk/numeral-brush-5')"));
restoredNumeralReview.run('pick(0);pick(1)');
restoredNumeralReview.advance(480);
assert.match(restoredNumeralReview.run("$('#detailbody').innerHTML"),/numeral-brush-5\.webp/);
assert.equal(restoredNumeralReview.run('playSession.pendingGrade'),'五');
console.log('Old 五 review checkpoint resumes and opens the current numeral, without losing grading.');

// Portrait memory tiles must preserve edge details of square illustrations.
assert.match(require('node:fs').readFileSync(join(__dirname,'../public/rewards.css'),'utf8'),
  /\.image-board \.tile \.tile-art\s*\{[^}]*object-fit:\s*contain\b/);

// The board, not the revealed picture, determines both faces' geometry.
const squareRule=require('node:fs').readFileSync(join(__dirname,'../public/rewards.css'),'utf8')
  .match(/#board\.image-board\s*>\s*\.tile\s*\{([^}]*)\}/)?.[1];
assert(squareRule);
for(const property of ['box-sizing:border-box','width:100%','height:auto','min-height:0','aspect-ratio:1 / 1','align-self:start'])
  assert(squareRule.split(';').includes(property),property);

const tileCSS=require('node:fs').readFileSync(join(__dirname,'../public/rewards.css'),'utf8');
assert.match(tileCSS,/#board\.image-board \.tile-face\{container-type:inline-size\}/);
assert.match(tileCSS,/\.long-text \.tile-hanzi\{[^}]*clamp\(20px,24cqi,30px\)/);
assert.match(tileCSS,/\.image-board \.radical-clue\{[^}]*overflow-wrap:anywhere[^}]*15cqi/);
const words=run('hskCards.map(d=>d.h).filter(h=>h.length>1)');
for(const width of [60,72,80,94,110,128,160,200]){
  const em=Math.min(30,Math.max(20,width*.24));
  for(const word of words){
    const lines=Math.ceil([...word].length/Math.floor(width/em));
    assert(lines*1.12*em<=width,word+' at '+width);
  }
}
console.log('Square tile text geometry:',words.length,'entries at 8 inner widths');

assert(run(`(()=>{
 const old=tiles;
 try{
  const d=hskCards.find(d=>quizMeaning(d)==='lượng từ chung cho người và vật');
  const t={d,key:1,image:true};
  tiles=[t];
  const full=boardClue(t);
  if(compactBoardClue(t,full)!=='đếm người, vật'||visibleTileLabel(t)!==full)return false;
  if(compactBoardClue(t,'nghĩa khác')!=='nghĩa khác')return false;
  tiles.push({key:2,image:true,d:{h:'A',m:'đếm người, vật'}});
  return compactBoardClue(t,full)===full &&
   [...compactBoardMeanings].every(([meaning,cue])=>cue.length<=18&&cue.length<meaning.length);
 }finally{tiles=old}
})()`),'shorten only known senses and preserve distinct accessible clues');

// Correct only the three distorted exports, including restored context galleries.
const sunScenes=new Map([['hsk/modern-am','sun-path'],['hsk/modern-pm','sun-path'],['hsk/part-5348','sun-noon']]);
const solarCards=run("hskCards.filter(c=>['上','下','午','上午','下午','中午'].includes(c.h))");
const corrected=[];
for(const card of solarCards){
 const id=run('cardId('+JSON.stringify(card)+')');
 const asset=run('cardImage('+JSON.stringify(card)+')');
 const frame=sunScenes.get(asset);
 if(frame)corrected.push(id);
 for(const row of [card,{...card,image:'stale',componentImage:'stale'}]){
  const json=JSON.stringify(row);
  for(const cls of ['','tile-art','prompt-art']){
   const markup=run('art('+json+','+JSON.stringify(cls)+','+(!cls)+')');
   assert.equal(markup.includes('sun-art'),!!frame,id);
   if(!frame)continue;
   assert(markup.includes('sun-art '+cls+' '+frame),id);
   assert(markup.includes('assets/'+asset+'.webp?v=time-20261228'),id);
   assert.equal((markup.match(/alt="Minh họa:/g)||[]).length,1,id);
   assert.equal((markup.match(/aria-hidden="true"/g)||[]).length,frame==='sun-path'?1:0,id);
  }
 }
}
assert.deepEqual(corrected.sort(),['part-14-午','part-7-上','part-7-下','part-7-午','part-8-午'].sort());
console.log('Sun proportions: five contexts, current and saved cards, detail, tile and prompt.');
// Avoid distorting a future replacement that already has a circular disk.
const sunHashes={"modern-am":"e856a2f650f9993c396c5cb531cfea9693d33c44","modern-pm":"6467cea0005aaa0f7c56c9955ce2099212c8ef13","part-5348":"6257bb45aa39bbfc3a9a8658a0afa24caacb993c"};
const sunCSS=readFileSync(join(__dirname,'../public/style.css'),'utf8');
assert.match(sunCSS,/#detail #detailbody \.study-summary \.sun-art\{aspect-ratio:1\}/);
for(const [asset,width,height,axis] of [
 ['modern-am',59,68,'y'],['modern-pm',59,68,'y'],['part-5348',100,115,'x']
]){
 const bytes=readFileSync(join(__dirname,'../public/assets/hsk',asset+'.webp'));
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),
   sunHashes[asset],asset+' changed, recheck sun proportions');
 const rule=axis==='y'?/\.sun-art>span>img\{[^}]*height:([\d.]+)%/:/\.sun-noon>span>img\{[^}]*width:([\d.]+)%/;
 const factor=Number(sunCSS.match(rule)?.[1])/100;
 assert(Math.abs(axis==='y'?width-height*factor:width*factor-height)<1,asset);
}
