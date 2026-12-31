const assert=require('node:assert/strict');
// Evaluate the complete production definitions without automatically running the
// top-level browser bootstrap. Nested async callbacks must remain in the source.
function cloudSaveBeforeBoot(source){
 const markers=[...source.matchAll(/^\(async\(\)=>\{\r?$/gm)];
 assert.equal(markers.length,1,'expected exactly one top-level cloud-save bootstrap');
 return source.slice(0,markers[0].index);
}
// Pure archive validators use the exact client partition declaration. Never
// evaluate browser storage, boot, or recovery side effects in isolated tests.
function cloudTransferValidators(source){
 const keys=source.match(/^const saveKeys\s*=\s*\[[^\r\n]+\];\r?$/m);
 const start=source.indexOf('const TRANSFER_LIMIT='),end=source.indexOf('function transferCurrent(');
 assert.ok(keys&&start>=0&&end>start,'expected pure client transfer validator boundary');
 return new Function(keys[0]+'\n'+source.slice(start,end)+'\nreturn {validateTransferData,emptyTransferTarget};')();
}
module.exports={cloudSaveBeforeBoot,cloudTransferValidators};
