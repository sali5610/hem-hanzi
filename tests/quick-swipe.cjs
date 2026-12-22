const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(__dirname+'/../public/app.js','utf8');
const handlers = {};
let visible = false;
const panel = {
 addEventListener(type, fn) { handlers[type] = fn; },
 classList: {add(){visible=true},remove(){visible=false}}
};
const show = new Function('$','window',source.slice(source.indexOf('let quickPopupTimer;'),source.indexOf('function updateQuick('))+';return showQuickPopup;')(
 ()=>panel,{matchMedia:()=>({matches:true})});
for(const [x,y,hide,interrupt] of [[0,-60,true],[60,0,true],[-60,0,true],[0,60,false],[0,-12,false],[0,0,false],[60,0,false,'cancel'],[60,0,false,'replace']]){
 show();
 handlers.touchstart({touches:[{clientX:0,clientY:0,identifier:1}]});
 if(interrupt==='cancel') handlers.touchcancel();
 if(interrupt==='replace') show();
 const point={clientX:x,clientY:y,identifier:1};
 let prevented=false;
 handlers.touchmove({touches:[point],cancelable:true,preventDefault(){}});
 handlers.touchend({changedTouches:[point],cancelable:true,preventDefault(){prevented=true}});
 assert.equal(visible,!hide);
 assert.equal(prevented,hide);
}
console.log('8 quick popup cases PASS');
