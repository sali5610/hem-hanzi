const assert=require('node:assert/strict');
// Evaluate the complete production definitions without automatically running the
// top-level browser bootstrap. Nested async callbacks must remain in the source.
function cloudSaveBeforeBoot(source){
 const markers=[...source.matchAll(/^\(async\(\)=>\{\r?$/gm)];
 assert.equal(markers.length,1,'expected exactly one top-level cloud-save bootstrap');
 return source.slice(0,markers[0].index);
}
module.exports={cloudSaveBeforeBoot};
