const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp([],'#learn',null,{legacyStorage:true});

// Every lesson context must survive gallery selection and stale saved image fields.
const contexts=run(`hskCards.filter(c=>!c.componentOnly).map(c=>{
 const saved={...c,image:'stale-image',componentImage:'stale-part'};
 const gallery=cardContexts(saved);
 const chosen=gallery[contextIndex(gallery,saved)];
 const asset=cardImage(c);
 const expected='assets/'+asset+'.webp?';
 return {h:c.h,lesson:c.lesson,word:c.exampleWord,asset,
  ok:[c,saved,chosen].every(row=>row && cardImage(row)===asset &&
    art(row,'',true).includes(expected) && art(row,'tile-art').includes(expected))};
})`);
assert(contexts.length>0);
const assets=new Set();
for(const row of contexts){
 assert(row.asset && row.ok,JSON.stringify(row));
 assets.add(row.asset);
}

const {readFileSync}=require('node:fs');
const {join}=require('node:path');
for(const asset of assets){
 const bytes=readFileSync(join(__dirname,'../public/assets',asset+'.webp'));
 assert(bytes.length>20 && bytes.toString('ascii',0,4)==='RIFF' &&
   bytes.toString('ascii',8,12)==='WEBP' && bytes.readUInt32LE(4)+8===bytes.length,asset);
}
console.log('Lesson image contexts and WebP containers',contexts.length,assets.size);

for(const pair of ['小 猫','前边 猫','前边 小','觉得 下雨','觉得 雨','读 读书','说 说话','卖 售','哥 哥哥','弟 弟弟','蛋 鸡蛋','写 字','写 汉字','课 上课','班 课','班 上课']){
 const rows=run(JSON.stringify(pair.split(' '))+'.map(h=>hskCards.find(c=>c.h===h))');
 assert.equal(run('recognitionBoards('+JSON.stringify(rows)+',12,true).length'),2,pair);
 assert.equal(run('recognitionBoards('+JSON.stringify(rows)+',12,false).length'),1,pair);
}
assert(run("!visualConflict(hskCards.find(c=>c.h==='班'&&c.m==='ca làm'),hskCards.find(c=>c.h==='课'))"));

assert(run("!visualConflict(...['前边','车'].map(h=>hskCards.find(c=>c.h===h)))"));

for(const pair of ['下 猫','下 桌子','下 小','下 前边','下 它','上 椅子','上 书','外 雨','外 下雨','外边 玩','里 水果','前边 它']){
 const [h,k]=pair.split(' ');
 const rows=run('hskCards.filter(c=>c.h==='+JSON.stringify(h)+'||c.h==='+JSON.stringify(k)+')');
 const target=rows.find(c=>c.h===k);
 assert(target,pair);
 const sources=rows.filter(c=>c.h===h);
 assert(sources.length,pair);
 for(const source of sources){
  const separate=['前边','外边'].includes(h)||['下-8','外-8','里-7'].includes(source.senseId)||source.image==='context-books-on-chair';
  for(const order of [[source,target],[target,source]]){
   const cards=JSON.stringify(order);
   assert.equal(run('recognitionBoards('+cards+',12,true).length'),separate?2:1,pair+' '+source.m);
   assert.equal(run('recognitionBoards('+cards+',12,false).length'),1,pair);
  }
 }
}

// Check the resolved pictures, including restored boards and alternate senses.
for(const pair of ['牛奶 奶','吃 好吃','吃 面条儿','好吃 面条儿','面条儿 面',
 '晚饭 午饭','晚饭 饭店','午饭 饭店','水果 果','水果 苹果','果 苹果','杯 茶','喝 水','西安饭店 饭店',
 '号 月','号 日','号 今天','号 昨天','号 明天','日 天','日 白天','白天 天',
 '星期 星期日','星期 星期天','现在 时间','现在 时候','时间 时候','现在 点']){
 const [x,y]=pair.split(' ');
 const cards=run('hskCards.filter(c=>'+JSON.stringify([x,y])+'.includes(c.h)).map(c=>({c,asset:cardImage(c)}))');
 const left=cards.filter(row=>row.c.h===x),right=cards.filter(row=>row.c.h===y);
 assert(left.length&&right.length,pair);
 for(const a of left)for(const b of right){
  const split=![a,b].some(row=>['hsk/l6-53f7','hsk/l12-5929','hsk/modern-small-degree','hsk/part-9762-flour','hsk/part-676f'].includes(row.asset));
  for(const order of [[a.c,b.c],[b.c,a.c]]){
   const data=JSON.stringify(order);
   for(const balanced of [false,true])
    assert.equal(run('recognitionBoards('+data+',12,true,'+balanced+').length'),split?2:1,pair+' '+a.asset+' '+b.asset);
   assert.equal(run('recognitionBoards('+data+',12,false).length'),1,pair);
   assert.equal(run('(()=>{const old=tiles;try{tiles='+data+'.map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes("radical-clue"))}finally{tiles=old}})()'),split,pair);
  }
 }
}
