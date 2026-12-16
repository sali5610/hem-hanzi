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
