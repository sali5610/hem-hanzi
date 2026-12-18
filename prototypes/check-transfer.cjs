require('./transfer.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
const html=require('fs').readFileSync('Hem-Hanzi-Phase6.html','utf8')
const nodes={}
const context={assert,window:{scrollTo(){}},document:{getElementById:id=>nodes[id]??={innerHTML:''}}}
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+`
const expected='我是老师。 我有两个哥哥。 我下午三点上课。 我要三斤苹果。 请给我两杯茶。 我下午六点下班。 他坐出租车去医院。 我上午在家看电视。 书店前 你买的书 不客气！ 我妈妈也在医院工作。 我有两个妹妹。 我下午四点上课。 他坐出租车去学校。'.split(' ')
assert.equal(data.length,15)
for(let k=0;k<15;k++){
 show(k)
 assert.equal(d.h,expected[k])
 assert(!el.innerHTML.includes(d.m))
 if(k===1){hint();word(0);reveal(0,0)}
 if(k===2)analyse()
 if(k===3)reveal(0,2)
 if(k===11)clue()
 answer(k%2);answer(0)
 assert.equal(logs.length,k+1)
 assert.equal(logs[k].correct,k%2===0)
 assert(document.getElementById('analysis').innerHTML.includes('pattern-example-slot'))
}
assert.equal(logs.filter(x=>x.fresh).length,11)
assert.equal(logs.slice(0,4).map(x=>x.mode).join(','),'Tự đọc,Có gợi ý,Đã xem lời giải,Có gợi ý')
report();assert(el.innerHTML.includes('1 lượt loại khỏi điểm'))
`,context)
console.log('Transfer assertions passed')
const read=name=>require('node:fs').readFileSync('public/'+name+'.js','utf8')
const audit=vm.runInNewContext(read('hsk-data')+'\n'+read('context-data')+`
;({cards:hskCards,groups:lessonPatternGroups.flat(),targets:Object.keys(cardSentenceTargets),extras:cardExtraSentenceRows,usage:usageGroups,lexical:lessonPatternLexicalByText})`)
const patterns=audit.groups.flatMap(g=>g.structures)
const count=(a,key)=>Object.fromEntries([...new Set(a.map(key))].map(k=>[k,a.filter(x=>key(x)===k).length]))
console.log(audit.cards.length,count(audit.groups,g=>g.kind),count(patterns,p=>p.kind||'sentence'),audit.groups.flatMap(g=>g.examples).length,audit.targets.length,audit.extras.length,audit.usage.length,audit.usage.flatMap(g=>g.questions).length,Object.keys(audit.lexical).length)
for(const d of vm.runInNewContext('data',context)){
 for(const [w,c] of d.t)if(c)assert(audit.cards.some(x=>x.h===w),w)
}
