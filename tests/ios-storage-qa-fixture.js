/* Staging-only fixture; no real account, no server request. */
const qaPrefix=QA_DB+':',qaOwner='fixture',qaLocalKey=k=>'hanzi-user:'+qaOwner+':'+k;
const qaKeys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1','recall-checkpoint-v1:due','recall-checkpoint-v1:cumulative'];
const qaStatus=document.getElementById('instructions'),qaResult=document.getElementById('result'),qaStart=document.getElementById('start');
const qaDemo=new URLSearchParams(location.search).get('demo')==='1';
const qaInstalled=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const qaPhone=/iPhone|iPod/.test(navigator.userAgent);
const qaGet=k=>localStorage.getItem(qaPrefix+k),qaSet=(k,v)=>localStorage.setItem(qaPrefix+k,v);
let qaCap=false,qaRefusals=0;
const qaStorage={getItem:qaGet,setItem(k,v){v=String(v);if(qaCap&&v.length>1000){qaRefusals++;throw new DOMException('fixture injected Web Storage quota','QuotaExceededError');}qaSet(k,v)},removeItem:k=>localStorage.removeItem(qaPrefix+k)};
function qaExpected(xp,count,current=1){return [JSON.stringify({hanzi:{seen:3}}),JSON.stringify({xp}),JSON.stringify({current}),JSON.stringify({version:1,history:'中文𠮷🐱 Tiếng Việt '.repeat(10000),count}),JSON.stringify({version:1,kind:'due',payload:{answer:2}}),null]}
function qaAssert(ok,message){if(!ok)throw Error(message)}
function qaLine(s){qaResult.textContent+=s+'\n'}
function qaFail(e){qaStart.hidden=true;qaStatus.textContent='FAIL / CHƯA ĐẠT — gửi ảnh màn hình này.';qaLine(String(e?.name||'Error')+': '+String(e?.message||e));}
function qaLoad(name){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='./'+name;el.onload=resolve;el.onerror=()=>reject(Error('Không tải được '+name));document.head.append(el)})}
async function qaBoot(){
  qaLine('Candidate '+QA_SHA.slice(0,12)+' · '+(qaDemo?'DEMO (không phải iPhone gate)':qaPhone&&qaInstalled?'iPhone installed PWA':'chưa cài PWA'));
  if(!qaDemo&&(!qaPhone||!qaInstalled)){qaStatus.textContent='Mở bằng Safari iPhone → Chia sẻ → Thêm vào MH chính. Mở icon Hanzi QA. Không dùng icon app thật.';return;}
  if(!navigator.serviceWorker||!navigator.locks?.request||!window.indexedDB)throw Error('Thiếu native service worker, Web Locks hoặc IndexedDB');
  if(navigator.onLine!==false){await navigator.serviceWorker.register('./sw.js',{scope:'./'});await navigator.serviceWorker.ready;}
  if(!navigator.serviceWorker.controller){qaStatus.textContent='Đang chuẩn bị offline shell; mở lại trang sau khi kết nối.';navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});return;}
  const phase=qaGet('phase')||'new';
  if(phase==='new'){
    qaStatus.textContent='Bấm để chạy 100 lượt lưu và mô phỏng quota đầy. Không tắt app khi đang chạy.';
    qaStart.hidden=false;qaStart.onclick=async()=>{qaStart.disabled=true;try{
      qaSet('phase','running');qaSet('hanzi-active-player',qaOwner);qaSet('hanzi-device','fixture-device');qaSet(qaLocalKey('reset-epoch'),'fixture-epoch');
      qaExpected(10,0).forEach((v,i)=>{if(v!==null)qaSet(qaLocalKey(qaKeys[i]),v)});
      qaCap=true;await qaLoad('save-merge.js');await qaLoad('normal.js');await qaLoad('runner.js');await qaRun('running');
    }catch(e){qaFail(e)}};
    return;
  }
  if(phase==='running')throw Error('Lượt QA bị gián đoạn; không tự ghi đè fixture');
  if(phase==='await_offline'&&!qaDemo&&navigator.onLine!==false){qaStatus.textContent='Bật chế độ máy bay, tắt Wi-Fi, vuốt đóng icon Hanzi QA rồi mở lại (không xoá app).';return;}
  if(phase==='await_online'&&!qaDemo&&navigator.onLine===false){qaStatus.textContent='Tắt chế độ máy bay, bật mạng, vuốt đóng Hanzi QA rồi mở lại.';return;}
  qaCap=true;await qaLoad('save-merge.js');await qaLoad(phase==='await_offline'?'rollback.js':'normal.js');await qaLoad('runner.js');await qaRun(phase);
}
qaBoot().catch(qaFail);
