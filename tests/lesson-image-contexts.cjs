const assert=require('node:assert/strict');
const foodPaths=new Set('part-7c73 l8-996d l6-7c73-996d part-997a l5-997a-5b50 l6-5305-5b50 part-9762 l5-9762-6761-513f part-996d'.split(' ').map(name=>'hsk/'+name));
const marketPaths=new Set('l10-82f9-679c l10-6c34-679c part-679c l8-591a l10-5c11 l10-65a4 l6-4e70 l13-5356 l10-94b1'.split(' ').map(name=>'hsk/'+name));
const transportPaths=new Set('l11-8f66 l6-51fa-79df-8f66 l11-5f00-8f66 l6-5750 l13-5750 l14-706b-8f66 l15-98de-673a l15-673a-573a l15-5927-5174-673a-573a'.split(' ').map(name=>'hsk/'+name));
const calendarPaths=new Set('approved-yesterday approved-today approved-tomorrow l5-661f-671f modern-approved-month part-671f modern-approved-last-year part-4eca modern-approved-next-year'.split(' ').map(name=>'hsk/'+name));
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

for(const pair of ['小 猫','前边 猫','前边 小','读 读书','说 说话','卖 售','哥 哥哥','弟 弟弟','蛋 鸡蛋','写 字','写 汉字','课 上课','班 课','班 上课']){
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
   if(split&&["现在 时间","现在 点"].includes(pair)){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=time-20261228'))}finally{tiles=old}})()"),pair);continue;}
   if([a,b].every(r=>foodPaths.has(r.asset))){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=food-20261228'))}finally{tiles=old}})()"),pair);continue;}
   if([a,b].every(r=>marketPaths.has(r.asset))){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=market-20261228'))}finally{tiles=old}})()"),pair);continue;}
   if([a,b].every(r=>transportPaths.has(r.asset))){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=transport-20261228'))}finally{tiles=old}})()"),pair);continue;}
   if([a,b].every(r=>calendarPaths.has(r.asset))){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=calendar-20261228'))}finally{tiles=old}})()"),pair);continue;}
   assert.equal(run('(()=>{const old=tiles;try{tiles='+data+'.map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes("radical-clue"))}finally{tiles=old}})()'),split,pair);
  }
 }
}

// Inspect every sense, including the chair vs vehicle and train vs driving scenes.
for(const pair of ['上 火车','上 开','火车 开','坐 出租车','坐 车','坐 开车','坐 开',
 '出租车 车','出租车 开车','车 开','开车 开','出租车 开','机场 大兴机场','飞机 机场',
 '接 机场','去 出','上 上学','上 上课','上学 上课','到 回','下班 下','手机 打电话','打电话 打']){
 const [x,y]=pair.split(' ');
 const rows=run('hskCards.filter(c=>'+JSON.stringify([x,y])+'.includes(c.h)).map(c=>({c,id:cardImage(c).split("/").pop()}))');
 const expected={坐:'l6-5750',去:'l6-53bb',下:'modern-finish',
  上:['上 上学','上 上课'].includes(pair)?'l14-4e0a-school':'l14-4e0a',
  开:['上 开','火车 开'].includes(pair)?'l14-5f00':'modern-drive'};
 let hits=0;
 for(const a of rows.filter(r=>r.c.h===x))for(const b of rows.filter(r=>r.c.h===y)){
  const split=(!expected[x]||expected[x]===a.id)&&(!expected[y]||expected[y]===b.id);
  if(split)hits++;
  for(const order of [[a.c,b.c],[b.c,a.c]]){
   const data=JSON.stringify(order),label=pair+' '+a.id+' '+b.id;
   for(const balanced of [false,true])
    assert.equal(run('recognitionBoards('+data+',12,true,'+balanced+').length'),split?2:1,label);
   assert.equal(run('recognitionBoards('+data+',12,false).length'),1,label);
   if([a,b].every(r=>transportPaths.has("hsk/"+r.id))){assert(run("(()=>{const old=tiles;try{tiles="+data+".map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes('.webp?v=transport-20261228'))}finally{tiles=old}})()"),pair);continue;}
   assert.equal(run('(()=>{const old=tiles;try{tiles='+data+'.map((d,key)=>({d,key,image:true}));return tiles.every(t=>boardArt(t).includes("radical-clue"))}finally{tiles=old}})()'),split,label);
  }
 }
 assert(hits,pair);
}

// Explicit neighbours, not a transitive closure across shared props.
const sceneChecks=[
 ['u5b66-751f','part-4e60'],
 ['family-mother','l11-5f1f-5f1f'],
 ['l6-8d85-5e02','l10-5546-5e97'],
 ['modern-book-unit','l11-8bfb'],
 ['l10-8863-670d','l10-7a7f'],
 ['l10-7a7f','modern-approved-scene-opinion'],
 ['l12-770b-75c5','modern-approved-scene-doctor'],
 ['l13-670d-52a1-5458','l10-552e-8d27-5458'],
 ['part-751f-student','u5b66-751f l9-5b66-4e60 part-4e60'],
 ['modern-respect','u8c22-8c22'],
 ['part-8c22','modern-approved-sorry'],
 ['modern-approved-scene-breath','part-606f l12-51b7'],
 ['modern-joy','l14-5c0f-5b66-751f u9ad8-5174'],
 ['modern-china','u4e2d-56fd'],
 ['part-6cd5','u6cd5-56fd'],
 ['part-6cf0','u6cf0-56fd'],
 ['part-54e5','l15-597d-73a9-513f'],
 ['part-513f','part-7238'],
 ['part-4eca','part-671f l4-4eca-5e74'],
 ['part-671f','l4-4eca-5e74'],
 ['part-606f','l12-51b7'],
 ['part-997a','l5-997a-5b50'],
 ['modern-suffix','l13-9e21-86cb part-86cb'],
 ['modern-looks-good','modern-shape'],
 ['part-770b','modern-noon'],
 ['part-6b22','l9-73a9'],
 ['part-8bdd','part-8bed l14-6c49-8bed'],
 ['part-5e02','l6-8d85-5e02 l10-5546-5e97 modern-approved-scene-cheap'],
 ['modern-approved-scene-belongings','l6-4e1c-897f'],
 ['part-975e','u4e0d'],
 ['modern-tastes-good','l6-597d-5403 part-996d l6-7c73-996d l8-996d'],
 ['part-51fa','part-5916'],
 ['modern-approved-scene-peaceful','l11-7761-89c9 part-89c9'],
 ['part-65f6','part-949f l15-65f6-95f4'],
 ['part-533b','l12-770b-75c5 modern-approved-scene-doctor'],
 ['part-623f','part-95f4'],
 ['part-95f4','l15-4f4f'],
 ['part-75c5','l12-75c5 l12-751f-75c5'],
 ['part-4e60','l14-5199 l14-6c49-5b57'],
 ['part-8bfb','modern-book-unit'],
 ['modern-sounds-good','l9-597d-542c'],
 ['part-552e','part-5546 l10-552e-8d27-5458'],
 ['part-5458','l13-670d-52a1-5458'],
 ['modern-approved-scene-apple','l10-82f9-679c'],
 ['part-5546','l10-552e-8d27-5458'],
 ['part-8863','l10-7a7f'],
 ['part-670d','modern-approved-scene-opinion'],
 ['modern-understand','l11-77e5-9053'],
 ['part-8d77','l11-8d77-5e8a'],
 ['part-5e8a','l11-7761-89c9'],
 ['part-6628','part-671f'],
 ['part-670d-serve','l13-670d-52a1-5458'],
 ['modern-title','l13-5973-58eb'],
 ['part-9762-flour','l13-9762-5305'],
 ['part-8bed','l14-6c49-8bed'],
 ['modern-fun','part-73a9 l15-597d-73a9-513f'],
 ['modern-approved-scene-west','part-5e38'],
 ['part-4eac','l15-5317-4eac'],
 ['part-95f4-interval','l15-65f6-95f4'],
 ['numeral-brush-2','numeral-brush-2-classifier'],
 ['l6-4e9b','l14-6709-4e9b'],
 ['l6-4e9b','l10-8fd9-4e9b'],
 ['l6-4e9b','l8-591a'],
 ['l14-6709-4e9b','l10-8fd9-4e9b'],
 ['l14-6709-4e9b','l8-591a'],
 ['l10-8fd9-4e9b','l8-591a'],
 ['l6-4e9b','l13-8fd9-4e2a'],
 ['l10-8fd9-4e9b','l13-8fd9-4e2a'],
 ['l10-8fd9-4e9b','l14-54ea-4e9b'],
 ['l13-8fd9-4e2a','l7-91cc'],
 ['modern-approved-general-counter','l10-82f9-679c'],
 ['modern-approved-really','l8-5927'],
 ['modern-basket-big','modern-approved-scene-small'],
 ['modern-review-extremely','l12-70ed'],
 ['l12-51b7','part-6c14'],
 ['l12-51b7','l12-96ea'],
 ['part-6c14','l12-96ea'],
 ['u592a','l6-597d-5403'],
 ['l7-665a-4e0a','part-665a'],
 ['l7-665a-4e0a','l14-665a'],
 ['part-90a3','modern-there'],
 ['part-8fd9','l13-8fd9-4e2a'],
 ['part-6ca1','l10-94b1'],
 ['context-those-clothes','modern-garment-unit'],
 ['u5f88','l12-70ed'],
 ['u5f88','l12-5929-6c14'],
 ['modern-feel','l8-6f02-4eae l5-597d-770b l5-559c-6b22 u60f3 l6-60f3'],
 ['u4f60-597d','modern-approved-sorry'],
 ['u4f60-597d','modern-approved-okay'],
 ['u4f60-597d','modern-approved-scene-facing'],
 ['u4f60-597d','u8bf7-95ee'],
 ['u60a8','modern-approved-sorry'],
 ['u60a8','u4f60-597d'],
 ['u4f60-4eec','u4f60'],
 ['u518d-89c1','l7-89c1'],
 ['u8bf7-95ee','modern-approved-okay'],
 ['u8bf7-95ee','modern-approved-scene-facing'],
 ['u540d-5b57','part-540d u6211'],
 ['part-540d','u6211'],
 ['modern-approved-okay','modern-approved-scene-facing'],
 ['u5979','l4-4ed6'],
 ['l14-542c','part-89c1-hear'],
 ['part-542c','part-89c1-hear'],
 ['context-that-book','l14-5979-4eec'],
 ['u5b66-751f','l9-5b66-4e60'], // 学生 → 学习
 ['u8001-5e08','u738b-8001-5e08 part-5e08 l7-8bfe l7-4e0a-8bfe context-class-ongoing'], // 老师 → 王老师 师 课 上课 班
 ['u8c22-8c22','modern-approved-welcome part-8c22'], // 谢谢 → 不客气 谢
 ['modern-approved-welcome','part-8c22'], // 不客气 → 谢
 ['u540c-5b66','l9-5b66-4e60 l9-8bfb-4e66'], // 同学 → 学习 读书
 ['modern-approved-sorry','modern-approved-okay modern-approved-fine'], // 对不起 → 没关系 没事
 ['modern-approved-okay','modern-approved-fine'], // 没关系 → 没事
 ['u6211-4eec','part-670b l9-670b-53cb'], // 我们 → 朋 朋友
 ['part-5b50','l11-5f1f-5f1f part-5988'], // 子 → 弟弟 妈
 ['modern-classroom-learning','l7-4e0a-8bfe'], // 学 → 上课
 ['part-5bb6','part-623f'], // 家 → 房
 ['l4-54e5-54e5','part-73a9'], // 哥哥 → 玩
 ['family-father','part-7238'], // 爸爸 → 爸
 ['family-son','part-513f'], // 儿子 → 儿
 ['family-children','l9-73a9'], // 孩子 → 玩
 ['l5-4f11-606f','part-4f11'], // 休息 → 休
 ['l5-5b83','l14-5b83-4eec l15-7231'], // 它 → 它们 爱
 ['l6-624b-673a','l6-7535-8bdd'], // 手机 → 电话
 ['l6-7535-8bdd','l13-6253-7535-8bdd'], // 电话 → 打电话
 ['l6-8d85-5e02','l6-4e70'], // 超市 → 买
 ['l6-4e70','l13-5356 l10-4fbf-5b9c l10-552e-8d27-5458'], // 买 → 卖 便宜 售货员
 ['l7-8bfe','u738b-8001-5e08'], // 课 → 王老师
 ['l7-7535-5f71-9662','l7-7535-5f71'], // 电影院 → 电影
 ['l7-4e0a-8bfe','u738b-8001-5e08'], // 上课 → 王老师
 ['context-class-ongoing','u738b-8001-5e08'], // 班 → 王老师
 ['l7-5bb6','part-623f'], // 家 → 房
 ['l7-533b-9662','l8-533b-751f'], // 医院 → 医生
 ['l7-5e97','modern-shop-count'], // 店 → 家
 ['l8-623f-95f4','part-5e8a l15-4f4f'], // 房间 → 床 住
 ['modern-animal-count','l9-72d7 l14-5b83-4eec'], // 只 → 狗 它们
 ['l8-5c0f','l14-5b83-4eec'], // 小 → 它们
 ['l8-684c-5b50','part-684c'], // 桌子 → 桌
 ['l8-5b66-6821','part-6821'], // 学校 → 校
 ['l8-4e66-5e97','l10-5546-5e97'], // 书店 → 商店
 ['l8-533b-751f','l8-80e1-533b-751f l11-533b l12-770b-75c5'], // 医生 → 胡医生 医 看病
 ['l8-80e1-533b-751f','l11-533b l12-770b-75c5 modern-examine'], // 胡医生 → 医 看病 看
 ['modern-shop-count','l10-5546-5e97 part-5e97'], // 家 → 商店 店
 ['l9-6905-5b50','part-6905'], // 椅子 → 椅
 ['modern-book-unit','l9-5b66-4e60 l9-8bfb-4e66'], // 本 → 学习 读书
 ['l9-4e66','l9-8bfb-4e66'], // 书 → 读书
 ['l9-5b66-4e60','l9-8bfb-4e66'], // 学习 → 读书
 ['l9-670b-53cb','part-670b'], // 朋友 → 朋
 ['l9-72d7','l14-5b83-4eec'], // 狗 → 它们
 ['l9-73a9','l15-597d-73a9-513f'], // 玩 → 好玩儿
 ['l10-552e-8d27-5458','l13-5356'], // 售货员 → 卖
 ['l10-94b1','l10-5757 l10-5143'], // 钱 → 块 元
 ['l10-5757','l10-5143'], // 块 → 元
 ['l10-65a4','l10-82f9-679c'], // 斤 → 苹果
 ['l10-82f9-679c','l10-4fbf-5b9c'], // 苹果 → 便宜
 ['l10-4fbf-5b9c','l13-5356'], // 便宜 → 卖
 ['l10-8863-670d','modern-garment-unit part-8863'], // 衣服 → 件 衣
 ['modern-garment-unit','part-8863 l10-7a7f part-670d'], // 件 → 衣 穿 服
 ['l10-7a7f','part-670d'], // 穿 → 服
 ['l11-5927-5b66','l11-5927-5b66-751f'], // 大学 → 大学生
 ['l11-533b','l12-770b-75c5'], // 医 → 看病
 ['l11-5f1f-5f1f','part-5988'], // 弟弟 → 妈
 ['l11-8d77-5e8a','part-5e8a'], // 起床 → 床
 ['l12-5929-6c14','l12-70ed'], // 天气 → 热
 ['l12-770b-75c5','modern-examine'], // 看病 → 看
 ['l14-542c-89c1','part-8bdd'], // 听见 → 话
 ['l14-542c','part-8bdd'], // 听 → 话
 ['l14-4e2d-5b66','l14-4e0a-5b66 part-6821'], // 中学 → 上学 校
 ['l14-5c0f-5b66','l14-5c0f-5b66-751f'], // 小学 → 小学生
 ['l14-4e0a-5b66','part-6821'], // 上学 → 校
 ['l14-4ed6-4eec','l14-5b83-4eec'], // 他们 → 它们
 ['l14-5979-4eec','l14-5b83-4eec'], // 她们 → 它们
 ['l15-597d-73a9-513f','part-73a9'], // 好玩儿 → 玩
 ['l15-4f4f','part-5e8a'], // 住 → 床
 ['u738b-8001-5e08','part-5e08'], // 王老师 → 师
 ['part-54e5','part-73a9'], // 哥 → 玩
];
const checkScene=run(`(()=>{
 const cards=new Map(hskCards.map(c=>[originalScene(c),c]));
 return (x,y,split)=>{
  const pair=[cards.get('hsk/'+x),cards.get('hsk/'+y)];
  if(!pair.every(Boolean))return false;
  const old=tiles;
  try{
   for(const order of [pair,[...pair].reverse()]){
    if(recognitionBoards(order,12,false).length!==1)return false;
    for(const balanced of [true,false])
     if(recognitionBoards(order,12,true,balanced).length!==(split?2:1))return false;
    tiles=order.map((d,key)=>({d:{...d,image:'stale-image'},key,image:true}));
    if(foodArtwork.has("hsk/"+x)&&foodArtwork.has("hsk/"+y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=food-20261228')))return false;
     continue;
    }
    if(marketArtwork.has("hsk/"+x)&&marketArtwork.has("hsk/"+y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=market-20261228')))return false;
     continue;
    }
    if(transportArtwork.has("hsk/"+x)&&transportArtwork.has("hsk/"+y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=transport-20261228')))return false;
     continue;
    }
    if(calendarArtwork.has("hsk/"+x)&&calendarArtwork.has("hsk/"+y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=calendar-20261228')))return false;
     continue;
    }
    if(timeArtwork.has("hsk/"+x)&&timeArtwork.has("hsk/"+y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=time-20261228')))return false;
     continue;
    }
    const school=['u5b66-751f', 'u8001-5e08', 'u540c-5b66', 'l8-5b66-6821', 'l7-4e0a-8bfe', 'l7-4e0b-8bfe', 'l9-5b66-4e60', 'l9-8bfb-4e66', 'l14-5199', 'l14-5c0f-5b66', 'l14-4e2d-5b66', 'l11-5927-5b66', 'part-6821', 'part-8bfb', 'part-4e60', 'part-751f-student', 'part-9662'];
    if(school.includes(x)&&school.includes(y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=school-20261228')))return false;
     continue;
    }
    const updated=['l11-533b','l7-533b-9662','l8-533b-751f','l8-80e1-533b-751f','l8-75c5-4eba','l12-770b-75c5','modern-examine','l12-751f-75c5','l12-75c5'];
    if(updated.includes(x)&&updated.includes(y)){
     if(!tiles.every(t=>boardArt(t).includes('.webp?v=medical-20261228')))return false;
     continue;
    }
    const cue=split||['modern-next part-671f'].includes(x+' '+y);
    if(!tiles.every(t=>boardArt(t).includes('radical-clue')===cue))return false;
   }
   return true;
  }finally{tiles=old}
 }
})()`);
for(const [x,list] of sceneChecks)for(const y of list.split(' '))assert(checkScene(x,y,true),x+' '+y);
for(const [x,y] of [['numeral-brush-1','l10-82f9-679c'],['modern-approved-general-counter','numeral-brush-1'],['modern-feel','u592a'],['modern-feel','l6-597d-5403'],['l5-4e00-4e9b','part-5c0f'],['modern-approved-scene-apple','numeral-brush-1'],['modern-am','modern-pm'],['part-670d-serve','l10-552e-8d27-5458'],['l6-597d-5403','l6-7c73-996d'],['modern-next','part-671f'],['modern-approved-scene-xian','u4e2d-56fd'],['part-5ba2','part-5bb6'],['numeral-brush-1','l10-6c34-679c'],['l12-51b7','l12-70ed'],['modern-basket-big','part-5c0f'],['l7-665a-4e0a','part-65e9'],['u60a8','modern-approved-okay'],['part-4ed6','part-5979'],['u4f60-597d','u518d-89c1'],['l4-5bb6','l10-5546-5e97'],['part-770b','l12-770b-75c5'],['l11-8d77-5e8a','l8-623f-95f4']])
 assert(checkScene(x,y,false),x+' '+y);

// Check all lesson inputs for dropped cards, duplicates, overflow or reintroduced conflicts.
assert(run(`(()=>{
 const rows=hskCards.filter(c=>!c.componentOnly);
 for(const lesson of new Set(rows.map(c=>c.lesson))){
  const group=rows.filter(c=>c.lesson===lesson);
  for(const balanced of [true,false]){
   const boards=recognitionBoards(group,12,true,balanced);
   const flat=boards.flat(),seen=new Set(flat);
   if(flat.length!==group.length||seen.size!==group.length||!group.every(c=>seen.has(c)))return false;
   if(boards.some(b=>!b.length||b.length>12||b.some((x,i)=>b.slice(i+1).some(y=>visualConflict(x,y)))))return false;
  }
 }
 return true;
})()`));

// Exercise the actual prerequisite-aware lesson planner, including restored layouts.
const packedAudit=run(`(()=>{
 let pages=0;
 for(let lesson=1;lesson<=15;lesson++){
  const session=makeSession(lessonContext(lesson));
  const groups=groupsForSession(session);
  const signature=g=>JSON.stringify(['characters','radicals'].map(k=>[g.batchNumbers[k],g[k].map(b=>b.map(c=>cardId(c)))]));
  if(signature(groups)!==signature(groupsForSession(JSON.parse(JSON.stringify(session)))))throw Error('restore '+lesson);
  for(const [node,loc] of groups.locations){
   if(node.deps.some(d=>groups.locations.get(d).batch>loc.batch))throw Error('prerequisite '+lesson);
  }
  for(const k of ['characters','radicals']){
   const pool=session.activities.find(a=>a.key===k)?.pool||[];
   const flat=groups[k].flat();
   if(flat.length!==pool.length||new Set(flat).size!==pool.length||pool.some(c=>!flat.includes(c)))throw Error('coverage '+lesson);
   for(const b of groups[k]){
    if(k==='characters'&&session.characterBoardVersion){if(b.length<2||b.length>(session.characterBoardVersion===1?6:12)||new Set(b.map(c=>c.h)).size!==b.length)throw Error('character board '+lesson);}
    else if(b.length<2||b.length>12||b.some((a,i)=>b.slice(i+1).some(c=>visualConflict(a,c))))throw Error('picture board '+lesson+' '+k);
    pages++;
   }
  }
  const legacy={...session};
  delete legacy.pictureBalance;
  const old=groupsForSession(legacy);
  if(signature(groups)!==signature(old)&&!old.characters.some(b=>b.length===1))throw Error('unrelated lesson '+lesson);
  const locked={...session,groupPlanLockedThrough:99};
  if(signature(groupsForSession(locked))!==signature(groupsForSession({...locked,pictureBalance:0})))throw Error('locked lesson');
 }
 return pages;
})()`);
console.log('Packed lesson recognition boards',packedAudit);

// All two-lesson selections, street gates and representative related-due plans.
const mixedAudit=run(`(()=>{
 let boards=0,changed=0;
 const signature=g=>JSON.stringify(['characters','radicals'].map(k=>g[k].map(b=>b.map(c=>cardId(c)))));
 function audit(ctx,previous=false){
  const s=makeSession(ctx);
  if(previous)delete s.characterBoardVersion;
  else if(s.characterBoardVersion)audit(ctx,true);
  const g=groupsForSession(s);
  if(previous&&ctx.type==='mix'){
   const legacy={...s};
   if(ctx.ids.length>=3)legacy.pictureBalance=2;
   else delete legacy.pictureBalance;
   const before=groupsForSession(legacy);
   if(signature(before)!==signature(g)){
    changed++;
    if(!before.characters.concat(before.radicals).some(b=>b.length===1))throw Error('unnecessary regrouping '+ctx.ids);
    if(signature(groupsForSession(JSON.parse(JSON.stringify(s))))!==signature(g))throw Error('mix restore');
    const lock=Math.max(...before.batchNumbers.characters);
    if(signature(groupsForSession({...s,groupPlanLockedThrough:lock}))!==signature(groupsForSession({...legacy,groupPlanLockedThrough:lock})))throw Error('locked mix');
   }
  }
  for(const [n,pos] of g.locations)if(n.deps.some(d=>g.locations.get(d).batch>pos.batch))throw Error('dependency '+ctx.ids);
  for(const key of ['characters','radicals']){
   const cards=s.activities.find(a=>a.key===key)?.pool||[];
   const flat=g[key].flat(),seen=new Set(flat);
   if(flat.length!==cards.length||seen.size!==cards.length||cards.some(c=>!seen.has(c)))throw Error('coverage '+ctx.ids);
   for(const b of g[key]){
    if(key==='characters'&&s.characterBoardVersion){if(b.length<2||b.length>(s.characterBoardVersion===1?6:12)||new Set(b.map(c=>c.h)).size!==b.length)throw Error('character board '+ctx.ids);}
    else if(b.length<2||b.length>12||b.some((a,i)=>b.slice(i+1).some(c=>visualConflict(a,c))))throw Error('board '+ctx.type+' '+ctx.ids);
    boards++;
   }
  }
 }
 for(let i=1;i<=15;i++)for(let j=i+1;j<=15;j++)audit({type:'mix',ids:[i,j]});
 for(let i=1;i<=15;i++)for(let j=i+1;j<=15;j++)for(let k=j+1;k<=15;k++)audit({type:'mix',ids:[i,j,k]});
 for(let i=1;i<=15;i+=3){
  const ids=[i,i+1,i+2];
  audit({type:'challenge',ids});

  audit({type:'review',dueBatch:true,relatedDue:2,ids:[],reviewIds:hskCards.filter(c=>ids.includes(c.lesson)&&!c.componentOnly).slice(0,12).map(cardId)});
 }
 return {boards,changed};
})()`);
assert(mixedAudit.changed>=4);
console.log('Mixed, challenge and due recognition boards',mixedAudit);

assert(run(`(()=>{
 const pool=hskCards.filter(c=>!c.componentOnly).slice(0,16);
 const pages=balancedReviewBoards(pool,16,'image');
 const indices=pages.flatMap(p=>p.indices);
 return pages.length>=2&&indices.length===pool.length&&new Set(indices).size===pool.length&&
  pages.every(p=>p.indices.length<=12&&p.indices.every((a,i)=>p.indices.slice(i+1).every(b=>!visualConflict(pool[a],pool[b]))));
})()`),'Retry pages respect the 12-card cap even with a larger requested limit');

const retryAudit=run(`(()=>{
 let checked=0,forced=0;
 function verify(pool,pages){
  const flat=pages.flatMap(p=>p.indices);
  if(flat.length!==pool.length||new Set(flat).size!==pool.length||pool.some((_,i)=>!flat.includes(i)))throw Error('retry coverage');
  for(const {indices} of pages)if(!indices.length||indices.length>12||indices.some((x,i)=>indices.slice(i+1).some(y=>visualConflict(pool[x],pool[y]))))throw Error('retry conflict');
 }
 for(let lesson=1;lesson<=15;lesson++){
  const cards=makeSession(lessonContext(lesson)).activities.find(a=>a.key==='characters').pool;
  for(let n=4;n<=12;n++)for(let i=0;i+n<=cards.length;i++){
   const pool=cards.slice(i,i+n),pages=balancedReviewBoards(pool,12,'image');
   verify(pool,pages);
   checked++;
   if(!pages.some(p=>p.indices.length===1))continue;
   // Three mutually conflicting cards require three pages and at least six cards.
   const triangle=pool.some((a,j)=>pool.slice(j+1).some((b,k)=>visualConflict(a,b)&&
    pool.slice(j+k+2).some(c=>visualConflict(a,c)&&visualConflict(b,c))));
   if(n>=6||!triangle)throw Error('avoidable singleton '+pool.map(c=>c.h).join(''));
   forced++;
  }
 }
 const cards=makeSession(lessonContext(2)).activities.find(a=>a.key==='characters').pool;
 const subset=['起','没','关','系'].map(h=>cards.find(c=>c.h===h));
 const plan=srsCandidatePlan(subset.map(card=>({card,id:cardId(card),rows:[{skill:'meaning'}]})));
 const activity=plan.activities.find(a=>a.key==='characters');
 verify(activity.pool,activity.plan);
 if(activity.pool.length!==4||activity.plan.some(p=>p.indices.length!==2||p.skill!=='meaning'||p.prerequisiteIds.length))throw Error('adaptive picture plan');
 return {checked,forced};
})()`);
console.log('Picture retry windows',retryAudit);
for(const [lesson,h,asset,hash] of [
 [11,'小','part-5c0f','a16e80f9b7c00baad0da8eff06b94e65e0bb54764e4c3ab1faba283b61be38b6'],
 [12,'觉得','modern-feel','01013eced500a52d2303e326dbebc0b4ffd8b15ebae790e0fdd338b94ba9c04b']
]){
 const bytes=readFileSync(join(__dirname,'../public/assets/hsk',asset+'.webp'));
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),hash);
 const card=run('hskCards.find(c=>c.lesson==='+lesson+'&&c.h==='+JSON.stringify(h)+')');
 for(const row of [card,{...card,image:'stale',componentImage:'stale'}])
  for(const cls of ['','tile-art'])assert(run('art('+JSON.stringify(row)+','+JSON.stringify(cls)+','+(!cls)+')').includes(asset+'.webp?v=leaf-opinion-1'));
}
assert(run("hskCards.filter(c=>c.h==='小'&&[8,14,15].includes(c.lesson)).every(c=>cardImage(c)===(c.lesson===8?'hsk/l8-5c0f':'hsk/modern-approved-scene-small'))"));
