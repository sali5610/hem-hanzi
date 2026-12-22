const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/../public/navigation.js','utf8')
const code=src.slice(0,src.indexOf('/* Navigation'))+src.slice(src.indexOf('function readingTabs('),src.indexOf('// Wrap Han runs'))
const state={progress:[{read:11,total:71},{read:0,total:39},{read:1,total:29}],unread:60,pool:[],groups:[{priority:60,items:[{h:'大家，再见！',fresh:true},{h:'我朋友',fresh:true}]}]}
const page={querySelectorAll:()=>[],querySelector:()=>({})}
const render=new Function('state','page',code+`
transferShopState=()=>state
const herbBackLink=()=>'',transferUrgentWords=()=>[],escapeText=x=>x
return ()=>{renderTransferDrawer(page);return page.innerHTML}
`)(state,page)
let html=render()
for(const s of ['11/71','0/39','1/29','60 câu chưa đọc','大家，再见！','2 câu mới','60% ưu tiên'])assert.ok(html.includes(s),s)
assert.ok(!html.includes('我朋友'))
assert.equal(html.match(/class="reading-meter"/g).length,3)
state.unread=0
state.groups[0].items[0].fresh=false
assert.match(render(),/Đã đọc hết.*1\/2 câu mới/s)
state.groups=[]
state.progress[0]={read:0,total:0}
assert.match(render(),/Chưa có câu.*id="startreading" disabled/s)
console.log('Reading drawer PASS')
state.groups=[{priority:64,items:[{h:'我是泰国人。她是我的姐姐。她是中文老师。',fresh:true}]}]
assert.match(render(),/我是泰国人。<\/small>/)
assert.ok(!render().includes('她是我的姐姐'))
assert.equal(state.groups[0].items[0].h,'我是泰国人。她是我的姐姐。她是中文老师。')
