const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync('public/card-gallery.js','utf8').split('const contextDisplayCard')[0];
const css=fs.readFileSync('public/town-theme.css','utf8');
const query='(min-width: 680px) and (min-height: 500px) and (any-pointer: coarse)';
const rule=css.split('@media '+query)[1].split('}')[0];
for(const selector of ['.study-summary > .word-art','.card-context-gallery > .word-art','max-height: min(220px, 20vh)','object-fit: contain'])assert(rule.includes(selector));
for(const matches of [true,false]){
 const ctx={currentView:'play',mode:1,renderLesson:()=> 'notes',compoundStudyNotes:{你好:1},
 matchMedia(q){assert.equal(q,query);return {matches}}};
 vm.runInNewContext(js,ctx);
 for(const h of ['示','人','你好'])assert.equal(ctx.renderLesson({h}).includes(' open>'),matches);
 ctx.mode=3;
 assert(ctx.renderLesson({h:'你好'}).includes(' open>'));
 ctx.currentView='collection';
 assert.equal(ctx.renderLesson({h:'示'}),'notes');
}
