const assert=require('node:assert/strict')
const {makeApp}=require('./game-harness.cjs')
const {run}=makeApp()
run(`
 const screenB=(main,extra=0,errors=[],ready=[],singleRadical=null)=>dueReviewOverviewHTML({
   dueCount:main+extra,count:Math.min(main,6),split:{screenable:Array(main),freshCount:main},
   errors,practiceBatch:ready,supplemental:Array.from({length:extra},()=>({row:{skill:'reading'}})),singleRadical
 })
 const errB={card:{h:'口',radical:true},skill:'face',id:'r'}
`)
const main=expr=>{
 const html=run(expr)
 assert.equal((html.match(/due-review-action primary/g)||[]).length,1,html)
 assert.doesNotMatch(html,/\b0 thẻ|<strong>0<\/strong> thẻ/)
 return html
}
assert.match(main('screenB(0)'),/due-home/)
const extra=main('screenB(0,9)')
assert.match(extra,/Chọn pinyin · 6 thẻ/)
assert.doesNotMatch(extra,/startneeded|due-task-repair/)
const waiting=main("screenB(10,2,[errB,{...errB,skill:'meaning'}])")
assert.match(waiting,/2 lỗi kỹ năng trên 1 thẻ/)
assert.match(waiting,/Còn thiếu 5 thẻ/)
assert.match(waiting,/Kiểm tra 6 thẻ/)
const later=main('screenB(0,0,[errB])')
assert.match(later,/ngày khác/)
assert.doesNotMatch(later,/Đã gom|startneeded/)
assert.match(main('screenB(0,0,[errB],[],errB)'),/start-radical-recheck/)
assert.match(main("screenB(0,0,[{...errB,id:'好',card:cardFor('好')}],[{id:'好',card:cardFor('好'),rows:[{skill:'face'}]}])"),/start-recall-errors/)
run("startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'assembly')")
assert(run("(()=>{for(const [h,c] of lessonRadicalCards)book[cardId(c)]={...c,seen:1};newAssembly();return assemblyPieces.length===12&&new Set(assemblyPieces.map(p=>radicalByForm.get(p.h)||p.h)).size===12})()"))
run("locked=true;updateHUD();const beforeB=JSON.stringify(assemblyPieces);restartBoard()")
assert(run("$('#hint').disabled&&$('#restart').disabled&&JSON.stringify(assemblyPieces)===beforeB"))
run("locked=false;updateHUD()")
assert(run("!$('#hint').disabled&&!$('#restart').disabled"))
console.log('Due actions, skill deduplication, short repair, lone radical, 12 pieces and locked controls PASS')
