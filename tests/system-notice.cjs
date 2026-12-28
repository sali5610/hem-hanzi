const assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('public/index.html','utf8');
const source=html.split('id="system-notice"')[1].split('<script>')[1].split('</script>')[0];
const events={},label={},action={},close={},bar={children:[label,action,close],hidden:true};
let observe,retries=0;
const badge={},sync={click(){retries++}},navigator={onLine:true},window={};
const nodes={'#system-notice':bar,'#sync-now':sync,'#save-status':badge};
vm.runInNewContext(source,{window,navigator,document:{querySelector:key=>nodes[key]},
 addEventListener:(key,fn)=>events[key]=fn,MutationObserver:class{observe(){ } constructor(fn){observe=fn}},
 clearTimeout(){},setTimeout(){}});
function report(text){badge.textContent=text;observe();}
const reg={waiting:{},addEventListener(){}};
window.watchShellUpdate(reg);
assert(bar.hidden);
reg.active={};
window.watchShellUpdate(reg);
assert.match(label.textContent,/phiên bản mới/);
action.onclick();
assert.match(label.textContent,/đóng hết/);
navigator.onLine=false;events.offline();
assert(action.hidden);
assert.match(label.textContent,/ngoại tuyến/);
navigator.onLine=true;events.online();
assert.match(label.textContent,/có mạng trở lại/);
report('Ngoại tuyến · Đã lưu trên máy');
action.onclick();
assert.equal(retries,1);
report('Đã đồng bộ với tài khoản Google');
assert.match(label.textContent,/Đã đồng bộ/);
close.onclick();
assert.match(label.textContent,/đóng hết/);
report('Không lưu được tiến độ');
assert.match(label.textContent,/Không lưu/);
console.log('System notices PASS');
