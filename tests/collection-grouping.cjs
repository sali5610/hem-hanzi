const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');const {run,elements}=makeApp();
run(`for(const d of hskCards.filter(x=>x.h==='家'&&!x.support)){book[cardId(d)]={...d,seen:1,tier:1};}renderCollectionResults()`);
assert.equal((elements.get('#booklist').innerHTML.match(/class="collection-card /g)||[]).length,1);
assert.equal(elements.get('#collectioncount').textContent,'1 / 1 thẻ');
run(`collectionLesson='7';renderCollectionResults()`);
assert.equal((elements.get('#booklist').innerHTML.match(/class="collection-card /g)||[]).length,1);
assert(elements.get('#booklist').innerHTML.includes('nhà; chỗ ở'));
run(`collectionLesson='all';collectionQuery='gia đình';renderCollectionResults()`);
assert.equal((elements.get('#booklist').innerHTML.match(/class="collection-card /g)||[]).length,1);
assert(run(`Object.keys(book).filter(k=>book[k].h==='家').length`)>1);
assert.equal(run(`groupedCollectionCards([{h:'口',kind:'radical'},{h:'口',kind:'character'},{h:'口',kind:'character',senseId:'口-4'}]).length`),2);
console.log('Collection grouping passed: single tile, matching lesson/search context, counts, preserved progress, separate radicals.');

run(`{
 collectionQuery='';
 const categoryOptions=collectionCategoryOptions.map(([id])=>{
  const option=document.createElement('button');
  const count=document.createElement('span');
  option.dataset.category=id;
  option.querySelector=()=>count;
  return option;
 });
 const cardBadge=document.createElement('span');
 cardBadge.dataset.category='noun';
 cardBadge.querySelector=()=>null;
 document.querySelectorAll=selector=>{
  if(selector==='[data-category]')return [...categoryOptions,cardBadge];
  if(selector==='#category-picker button[data-category]')return categoryOptions;
  return [];
 };
 go('#collection');
 $('#category-picker').open=true;
 categoryOptions.find(option=>option.dataset.category==='verb').click();
}`);
assert.match(elements.get('#collectionfilters').innerHTML,/<\/svg>Bộ lọc<\/summary>/);
assert.equal((elements.get('#collectionfilters').innerHTML.match(/data-category=/g)||[]).length,9);
assert.equal(elements.get('#category-picker').open,false);
assert.match(elements.get('#category-value').innerHTML,/category-swatch.*Động từ/);
assert.equal(elements.get('#collectioncount').textContent,'0 / 1 thẻ');
run("$('#clearfilters').click()");
assert.match(elements.get('#category-value').innerHTML,/Tất cả loại từ/);
assert.equal(elements.get('#collectioncount').textContent,'1 / 1 thẻ');
