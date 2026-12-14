/* Phase 4.4: conservative, device-local recall typography.
 * No new font download. Local faces are optional; raster checks are a
 * heuristic, not a cmap audit or proof of region-specific glyph correctness.
 * Every Han glyph in the prompt AND choices must pass before choosing a face.
 */
export const recallFontFamilies=Object.freeze([
 Object.freeze({style:'kai',family:'HH Recall Kai',locals:Object.freeze(['Kaiti SC Regular','Kaiti SC','STKaiti','KaiTi','KaiTi Regular','AR PL KaitiM GB'])}),
 Object.freeze({style:'song',family:'HH Recall Song',locals:Object.freeze(['Songti SC Regular','Songti SC','SimSun','NSimSun','AR PL SungtiL GB','Noto Serif CJK SC Regular','Noto Serif CJK SC'])}),
 Object.freeze({style:'hei',family:'HH Recall Hei',locals:Object.freeze(['PingFang SC Regular','PingFang SC','Microsoft YaHei','SimHei','Noto Sans CJK SC Regular','Noto Sans CJK SC'])})
]);
const fallback=Object.freeze({style:'baseline',family:null,coverage:'unverified'});
export function recallQuestionGlyphs(q){
 if(!q||!Array.isArray(q.options))return [];
 const strings=[q.prompt,...q.options.map(o=>o.label),q.hint];
 return [...new Set(strings.flatMap(s=>typeof s==='string'?[...s].filter(ch=>/\p{Script=Han}/u.test(ch)):[]))];
}
export function chooseRecallFont(q,faces,offset=0){
 const glyphs=recallQuestionGlyphs(q);
 if(!glyphs.length||!Array.isArray(faces))return fallback;
 const i=Number.isSafeInteger(offset)&&offset>=0?offset%recallFontFamilies.length:0;
 for(let n=0;n<recallFontFamilies.length;n++){
  const spec=recallFontFamilies[(i+n)%recallFontFamilies.length];
  const face=faces.find(f=>f.style===spec.style&&f.family===spec.family&&f.loaded===true);
  if(face&&glyphs.every(g=>face.coverage?.[g]===true))return Object.freeze({style:spec.style,family:spec.family,coverage:'raster-probed'});
 }
 return fallback;
}
// Fixed aliases are used in CSS; no card text or arbitrary family names are
// interpolated into styles. A local() face is registered only after loading.
export async function createBrowserRecallFonts({document:doc=globalThis.document,FontFace:Face=globalThis.FontFace,timeoutMs=1500}={}){
 if(!doc?.fonts?.add||typeof Face!=='function'||!doc.createElement)return {select:()=>fallback};
 let canvas,ctx;
 try{canvas=doc.createElement('canvas');canvas.width=112;canvas.height=112;ctx=canvas.getContext('2d',{willReadFrequently:true});}catch{}
 if(!ctx)return {select:()=>fallback};
 const faces=[];
 const timeout=ms=>new Promise(resolve=>setTimeout(()=>resolve(null),ms));
 async function load(spec){
  try{
   const local=spec.locals.map(name=>'local("'+name+'")').join(',');
   const face=new Face(spec.family,local,{style:'normal',weight:'400'});
   const loaded=await Promise.race([face.load(),timeout(timeoutMs)]);
   if(!loaded||loaded.status!=='loaded')return;
   doc.fonts.add(loaded);
   faces.push({...spec,loaded:true,coverage:Object.create(null)});
  }catch{}
 }
 await Promise.all(recallFontFamilies.map(load));
 function raster(font,glyph){
  try{
   ctx.clearRect(0,0,112,112);ctx.font='400 64px '+font;
   ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle='#000';
   ctx.fillText(glyph,12,82);
   const pixels=ctx.getImageData(0,0,112,112).data;
   // Compare alpha masks; count ink to reject blank/failed rendering.
   let ink=0;const alpha=new Uint8Array(112*112);
   for(let i=0;i<alpha.length;i++){alpha[i]=pixels[i*4+3];if(alpha[i])ink++;}
   return ink?alpha:null;
  }catch{return null;}
 }
 const equal=(a,b)=>!!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 function probe(face,glyph){
  if(Object.hasOwn(face.coverage,glyph))return face.coverage[glyph];
  const name='"'+face.family+'"',a=raster(name+', serif',glyph),b=raster(name+', monospace',glyph);
  const fa=raster('serif',glyph),fb=raster('monospace',glyph);
  // Reject missing, blank, fallback-identical, or fallback-dependent glyphs.
  // False negatives are acceptable: prefer the established baseline.
  const missing=[raster(name+', serif','\u0378'),raster(name+', serif','\u{10FFFF}')];
  const ok=!!a&&!!b&&!!fa&&!!fb&&equal(a,b)&&!equal(a,fa)&&!equal(a,fb)&&!missing.some(mask=>equal(a,mask));
  face.coverage[glyph]=ok;
  return ok;
 }
 return {select(q,offset=0){
  const glyphs=recallQuestionGlyphs(q);
  // Probe all candidates for the whole frozen question, never one answer at a time.
  for(const f of faces)for(const g of glyphs)probe(f,g);
  return chooseRecallFont(q,faces,offset);
 }};
}
