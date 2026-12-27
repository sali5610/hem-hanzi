// Phase 8: descriptive snapshot only. No writes, network, raw text or IDs in output.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {analyzeArchive} from './adaptive-shadow-report.mjs';

function tally(groups,key,correct){
 const row=groups[key]??={correct:0,n:0};
 row.n++;
 if(correct)row.correct++;
}
export function learningSnapshot(archive,now=Date.now()){
 const {recall}=analyzeArchive(archive,now);
 const recognition={},reading={},days=new Map();
 const excluded={unknown:recall.unknown.length,conflicts:recall.conflicts.length,rejectedReceipts:recall.rejected.length,
  skipped:0,invalidTime:0,noFirstReading:0,revealed:0};
 for(const e of recall.events){
  if(e.outcome==='skipped'){excluded.skipped++;continue;}
  if(!Number.isSafeInteger(e.at)||e.at<0||e.at>now||e.at>8.64e15-25200000){excluded.invalidTime++;continue;}
  tally(recognition,[e.context,e.skill,e.hint?'hint':'choices'].join('/'),e.outcome==='correct');
  if(e.context!=='due')continue;
  const day=new Date(e.at+25200000).toISOString().slice(0,10);
  if(!days.has(day))days.set(day,new Set());
  days.get(day).add(e.cardId);
 }
 const nav=archive.data['hanzi-match-navigation-v1'];
 for(const r of Object.values(nav?.reading||{})){
  const f=r?.first;
  if(!Number.isSafeInteger(r?.at)||r.at<0||r.at>now||typeof f?.correct!=='boolean'||!Array.isArray(f.hints)||!f.hints.every(x=>typeof x==='string')){
   excluded.noFirstReading++;continue;
  }
  if(f.hints.includes('Phân tích')){excluded.revealed++;continue;}
  const exposure=['lesson','panel','card','audio'].includes(f.exposure)?f.exposure:'unknown';
  const mode=f.hints.includes('Nghe')?'audio':f.hints.length?'assisted':'noHint';
  tally(reading,exposure+'/'+mode,f.correct);
 }
 return {version:1,recognition,firstReading:reading,excluded,
  observedDueCardsByDayICT:Object.fromEntries([...days].sort(([a],[b])=>a.localeCompare(b)).map(([d,ids])=>[d,ids.size])),
  unaidedRetention:null,heldOutComprehension:null,activeMinutes:null};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const file=process.argv[2];
  if(!file||fs.statSync(file).size>12000000)throw Error();
  console.log(JSON.stringify(learningSnapshot(JSON.parse(fs.readFileSync(file,'utf8'))),null,2));
 }catch{console.error('Không thể phân tích bản xuất. Kiểm tra file tiến trình Hẻm Hanzi v1.');process.exitCode=1;}
}
