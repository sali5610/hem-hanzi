const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {makeApp}=require('./game-harness.cjs')
const app=makeApp(undefined,undefined,null,{legacyStorage:true}),{run}=app
const id=run('scoped(NAV_KEY)')
app.setFailureKey(id)
run("const k=transferKey(),d={h:'你好',keys:[],fresh:true}")
assert.equal(run('transferSave(k,d,[],true)'),false)
assert(run('gameStorage.fenced'))
assert.equal(run("document.querySelector('#app-loading-retry').textContent"),'Thử lưu lại')
run('retryLegacyFailure()')
assert.equal(app.reloads(),0)
app.setFailureKey(null)
run('retryLegacyFailure();retryLegacyFailure()')
assert.equal(app.reloads(),1)
assert.equal(JSON.parse(app.storage.get(id)).reading['你好'].attempts,1)
const simple=makeApp()
assert.equal(simple.run("const base=gameStorage.setItem;gameStorage.setItem=()=>{throw Error('quota')};transferWrite({})"),false)
assert.equal(simple.run("gameStorage.setItem=base;transferWrite({})"),true)
const html=fs.readFileSync('public/index.html','utf8')
const js=html.split('id="system-notice"')[1].split('<script>')[1].split('</script>')[0]
const events={},attrs={},bar={children:[{},{},{}]},badge={},settings={setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]}}
let observe,expire,retries=0
const sync={click(){retries++}},nodes={'#system-notice':bar,'#save-status':badge,'#open-settings':settings,'#sync-now':sync}
const listen=(k,f)=>events[k]=f,navigator={onLine:false}
vm.runInNewContext(js,{window:{},navigator,document:{querySelector:k=>nodes[k],addEventListener:listen},
 addEventListener:listen,MutationObserver:class{constructor(f){observe=f}observe(){}},
 clearTimeout(){},setTimeout(f,ms){if(ms===5000)expire=f}})
expire()
assert(bar.hidden)
assert.match(settings.title,/ngoại tuyến/)
navigator.onLine=true;events.pageshow()
assert.match(settings.title,/Chưa xác nhận/)
function report(message){badge.textContent=message;observe()}
report('Đã gửi tiến độ · Dữ liệu mới sẽ cập nhật khi thoát bàn chơi')
assert.doesNotMatch(bar.children[0].textContent,/Đã đồng bộ/)
report('Chưa đồng bộ được')
bar.children[1].onclick();bar.children[1].onclick()
assert.equal(retries,1)
report('Đã đồng bộ với tài khoản Google')
assert(!attrs['data-connection'])
const target={closest(){return this},isConnected:true}
let blocked=0
const tap=(timeStamp,detail=1)=>events.click({target,timeStamp,detail,clientX:5,clientY:5,preventDefault(){blocked++},stopImmediatePropagation(){}})
tap(1);tap(60);tap(100,0);tap(400)
assert.equal(blocked,1)
console.log('Recovery: quota, retry once, offline state, sync, duplicate taps PASS')
;(async()=>{
 const src=fs.readFileSync('public/cloud-save.js','utf8')
 const dialog={querySelector(){return {}},addEventListener(k,f){this.finish=f},showModal(){}}
 const ctx={scope:'guest',activeEpoch:'1',document:{getElementById:()=>dialog},
  activeLegacyScope:()=>true,generationChanged:()=>false,legacyFailure:null,resetting:false,signingOut:false,recallCommitInFlight:false}
 vm.runInNewContext(src.slice(src.indexOf('let confirmingProgress'),src.indexOf('function setupProgressTransfer')),ctx)
 const ask=()=>ctx.confirmProgress('test','test')
 let pending=ask()
 assert.equal(await ask(),false)
 dialog.returnValue='cancel';dialog.finish();assert.equal(await pending,false)
 pending=ask();dialog.returnValue='accept';dialog.finish();assert.equal(await pending,true)
 pending=ask();ctx.activeEpoch='2';dialog.returnValue='accept';dialog.finish();assert.equal(await pending,false)
 console.log('Confirm: cancel, duplicate, accept and changed epoch PASS')
})().catch(e=>{console.error(e);process.exitCode=1})
