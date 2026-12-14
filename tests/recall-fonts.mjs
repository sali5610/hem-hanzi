import assert from 'node:assert/strict';
import * as api from '../public/recall-fonts.js';
async function runFontTests(api,assert){
 const {recallFontFamilies,recallQuestionGlyphs,chooseRecallFont,createBrowserRecallFonts}=api;
 const q={prompt:'Nghỉ ngơi',options:[{label:'休'},{label:'体'},{label:'𠮷'},{label:'休'}],hint:'亻 + 木'};
 assert.deepEqual(recallQuestionGlyphs(q),['休','体','𠮷','亻','木']);
 const coverage=Object.fromEntries(recallQuestionGlyphs(q).map(g=>[g,true]));
 const faces=recallFontFamilies.map(f=>({...f,loaded:true,coverage:{...coverage}}));
 assert.equal(chooseRecallFont(q,faces,0).style,'kai');
 assert.equal(chooseRecallFont(q,faces,1).style,'song');
 assert.equal(chooseRecallFont(q,faces,2).style,'hei');
 delete faces[1].coverage['𠮷'];
 assert.equal(chooseRecallFont(q,faces,1).style,'hei');
 faces[2].loaded=false;assert.equal(chooseRecallFont(q,faces,1).style,'kai');
 delete faces[0].coverage['木'];assert.equal(chooseRecallFont(q,faces,1).coverage,'unverified');
 assert.equal(chooseRecallFont({prompt:'hello',options:[]},faces).style,'baseline');
 assert.equal(chooseRecallFont(null,faces).style,'baseline');
 assert.equal(chooseRecallFont(q,[{...faces[0],family:'injected',coverage}]).style,'baseline');
 const noApi=await createBrowserRecallFonts({document:{},FontFace:null});assert.equal(noApi.select(q).style,'baseline');
 const registered=[],calls={n:0};let mask=0;
 class Face{
  constructor(family,src){this.family=family;this.src=src;this.status='unloaded'}
  async load(){if(this.family==='HH Recall Hei')throw Error('not installed');this.status='loaded';return this}
 }
 const ctx={font:'',clearRect(){},fillText(glyph){
  calls.n++;
  const isKai=this.font.includes('HH Recall Kai'),isSong=this.font.includes('HH Recall Song');
  const generic=this.font.includes('monospace')?2:1;
  if(glyph==='\u0378'||glyph==='\u{10FFFF}')mask=7;
  else if(isKai)mask=glyph==='𠮷'?generic:3;
  else if(isSong)mask=4;
  else mask=generic;
 },getImageData(){const data=new Uint8ClampedArray(112*112*4);data[mask*4+3]=255;return {data}}};
 const doc={fonts:{add(face){registered.push(face.family)}},createElement(){return {getContext:()=>ctx}}};
 const browser=await createBrowserRecallFonts({document:doc,FontFace:Face,timeoutMs:5});
 assert.deepEqual(registered.sort(),['HH Recall Kai','HH Recall Song']);
 assert.equal(browser.select(q,0).style,'song');
 const before=calls.n;assert.equal(browser.select(q,0).style,'song');assert.equal(calls.n,before);
 assert.equal(browser.select({prompt:'休',options:[{label:'体'}]},0).style,'kai');
 const blankDoc={...doc,createElement(){return {getContext:()=>({...ctx,getImageData:()=>({data:new Uint8ClampedArray(112*112*4)})})}}};
 const blank=await createBrowserRecallFonts({document:blankDoc,FontFace:Face,timeoutMs:5});
 assert.equal(blank.select(q).style,'baseline');
 return 'whole-question recall font selection passed';
}
console.log(await runFontTests(api,assert));
