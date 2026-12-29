const assert=require('node:assert/strict')
const {makeApp}=require('./game-harness.cjs')
const {run}=makeApp(undefined,'#review/due',null,{adaptive:true})
const html=run(`transferResultHTML([
 {h:'一',correct:true,mode:'Tự đọc'}, {h:'二',correct:false,mode:'Tự đọc'},
 {h:'三',correct:true,mode:'Có gợi ý'}, {h:'四',correct:true,mode:'Đã xem lời giải'}
],5,true)`)
assert.match(html,/Nên xem lại \(3\)/)
assert.match(html,/Tự đọc đúng <b>1<\/b>/)
assert.match(html,/Bỏ qua 1/)
assert(!html.includes('<details open'))
assert(html.indexOf('>二<')<html.indexOf('>一<'))
assert.match(html,/四<\/span> · Không tính điểm/)
const examples=run(`studyExamples(['我','你','好','明','天','天'].map(h=>[h,'p','m',h]),'Từ')`)
assert.equal((examples.match(/data-example=/g)||[]).length,5)
assert.match(examples,/Xem thêm 1 ví dụ/)
assert.equal((examples.split('Xem thêm')[0].match(/data-example=/g)||[]).length,4)
assert(run(`(()=>{
 let node={open:false},page={querySelector:()=>node}
 introduceHelp(page,'test',true)
 if(!node.open)return false
 node.open=false;introduceHelp(page,'test',true)
 return !node.open
})()`))
assert(run(`(()=>{
 let selected=-1
 const options=['a','b'].map((id,i)=>({dataset:{recallOption:id},focus(){selected=i}}))
 const page={contains:()=>true,querySelectorAll:()=>options}
 document.activeElement=options[1];appKeyboardFocus=true
 paintRecallScreen(page,'new')
 return selected===1
})()`))
const panel=run(`(()=>{
 const c=cardFor('你'),now=Date.now()
 book[cardId(c)]={...c,seen:3}
 const core={skill:'face',due:now+3*864e5,retrievability:0.98,verified:true,stability:4}
 srsCardStatus=()=>({due:core.due,rows:[core]})
 srsSupplementalRows=()=>[{skill:'reading',due:now-1,available:true,retrievability:null}]
 return srsMemoryPanel(c,now)
})()`)
assert.match(panel,/<details class="study-memory">/)
assert.match(panel,/<b>Ôn ngay<\/b>[^]*?Chưa đo · <span[^>]*>Âm đọc<\/span>/)
assert.match(panel,/Đã đo 1\/2/)
assert(!panel.includes('NaN'))
console.log('Progressive examples, independent reading, first-use help, keyboard selection and earliest skill PASS')
