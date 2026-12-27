import {validateRecallEvidence} from './recall-evidence.js';
/* Phase 4.5: cumulative recognition substitution proposal.
 * No scheduler, board completion, coverage or storage writes.
 * Replaces at most one equivalent text-recognition board, never a prerequisite
 * or an image/assembly/word board. The host must commit a genuine receipt
 * before a candidate substitution is activated.
 */
export function createCumulativeRecall(engine,review){
 const idOf=c=>c?.senseId||c?.h;
 function validGroup(ids){return Array.isArray(ids)&&ids.length===3&&ids.every(Number.isInteger)&&ids[0]>0&&(ids[0]-1)%3===0&&ids[1]===ids[0]+1&&ids[2]===ids[1]+1;}
 function begin({session,boards,studied,faceDue,now,rng=Math.random,attemptId}={}){
  const ids=session?.context?.ids;
  if(session?.context?.type!=='challenge'||!validGroup(ids)||!session.groupedCurriculum||session.finished||Object.keys(session.boards||{}).length||session.completed?.length||!Array.isArray(boards)||typeof studied!=='function'||!Number.isFinite(now)||typeof attemptId!=='string'||!attemptId)return null;
  const candidates=[];
  for(const b of boards){
   const a=session.activities?.[b.index],cards=b.cards;
   if(!a||a.key!=='characters'||!Number.isInteger(b.index)||!Number.isInteger(b.page)||b.page<0||b.page%2||!Array.isArray(cards)||!cards.length||cards.length>12||new Set(cards.map(idOf)).size!==cards.length)continue;
   const poolIds=new Set(a.pool.map(idOf));
   if(cards.some(c=>!c||!poolIds.has(idOf(c))||c.componentOnly||c.radical||[...c.h].length!==1||!ids.includes(c.lesson)||!studied(c)||!engine.available(c).includes('meaning-to-glyph')))continue;
   candidates.push(b);
  }
  // Count only the tested skill. Stable ties preserve curriculum order.
  if(typeof faceDue==='function'){
   const scores=new Map(candidates.map(b=>[b,b.cards.filter(c=>faceDue(c)).length]));
   candidates.sort((a,b)=>scores.get(b)-scores.get(a));
  }
  for(const board of candidates){
   const items=board.cards.map((c,i)=>{
    const id=idOf(c);
    const question=engine.makeQuestion(c,{sessionId:attemptId,questionId:'q-'+i,context:'cumulative',modality:'meaning-to-glyph',rng});
    return {id,question,state:question?engine.start(question):null};
   });
   if(items.some(i=>!i.question))continue;
   return {version:1,sessionId:attemptId,challengeId:session.id,lessonIds:ids.slice(),position:{index:board.index,page:board.page},cardIds:items.map(i=>i.id),createdAt:now,items};
  }
  return null;
 }
 function finalize(turn,session,boards){
  if(!turn||turn.version!==1||!Array.isArray(turn.items)||!Array.isArray(turn.cardIds)||!turn.cardIds.length||turn.cardIds.length>12||new Set(turn.cardIds).size!==turn.cardIds.length||turn.items.length!==turn.cardIds.length||typeof turn.sessionId!=='string'||!turn.sessionId||!Number.isFinite(turn.createdAt)||!turn.position||!Array.isArray(boards)||session?.id!==turn.challengeId||session.context?.type!=='challenge'||!validGroup(session.context.ids)||JSON.stringify(session.context.ids)!==JSON.stringify(turn.lessonIds)||!session.groupedCurriculum||session.finished||Object.keys(session.boards||{}).length||session.completed?.length)return null;
  const {index,page}=turn.position;
  if(!Number.isInteger(index)||index<0||!Number.isInteger(page)||page<0||page%2)return null;
  const board=boards.find(b=>b.index===index&&b.page===page);
  const activity=session.activities?.[index];
  if(!board||activity?.key!=='characters'||!Array.isArray(activity.pool)||!Array.isArray(board.cards)||JSON.stringify(board.cards.map(idOf))!==JSON.stringify(turn.cardIds))return null;
  const poolIds=new Set(activity.pool.map(idOf));
  const observations=[];
  for(const [position,i] of turn.items.entries()){
   const card=board.cards[position],q=i?.question;
   if(!card||!poolIds.has(idOf(card))||card.componentOnly||card.radical||[...card.h].length!==1||!session.context.ids.includes(card.lesson)||i?.id!==turn.cardIds[position]||!q||q.sessionId!==turn.sessionId||q.questionId!=='q-'+position||q.context!=='cumulative'||q.modality!=='meaning-to-glyph'||q.ordered!==false||q.repairRequired!==false||!engine.validateFrozenQuestion(card,q)||i.state?.stage!=='done')return null;
   const r=engine.result(q,i.state);
   if(!r||r.context!=='cumulative'||r.cardId!==i.id)return null;
   const observation={...r,id:JSON.stringify([turn.sessionId,i.question.questionId,i.id]),startedAt:turn.createdAt,answeredAt:i.state.answeredAt??null,ratedAt:i.state.ratedAt??null};
   if(!validateRecallEvidence(observation))return null;
   observations.push(observation);
  }
  const pass=observations.filter(r=>r.qualified).map(r=>r.cardId);
  return {version:1,challengeId:turn.challengeId,position:{index,page},cardIds:turn.cardIds.slice(),observations,pass,retainBoard:pass.length!==turn.cardIds.length,proposedReplacement:pass.length===turn.cardIds.length};
 }
 // Stage only a fresh challenge, retaining real evidence even on failure.
 function stage({turn,session,boards,navData,now,selectStart}){
  if(!navData?.sessions||Object.hasOwn(navData.sessions,session?.id)||!Number.isFinite(now)||typeof selectStart!=='function')return null;
  const result=finalize(turn,session,boards);
  if(!result||!result.observations.length||result.observations.length!==result.cardIds.length||result.observations.some((o,i)=>o.cardId!==result.cardIds[i]||o.sessionId!==turn.sessionId||!validateRecallEvidence(o)))return null;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const next=clone(session),navigation=clone(navData);
  const {index,page}=result.position,key=index+':'+page;
  next.screenReceipt={version:1,kind:'cumulative',sessionId:next.id,attemptId:turn.sessionId,position:{index,page},cardIds:result.cardIds.slice(),observations:clone(result.observations),replaced:result.proposedReplacement};
  if(result.proposedReplacement)next.boards[key]={complete:true,recallSubstituted:true};
  next.updated=now;
  selectStart(next);
  if(next.finished||next.completed.length||next.boards[next.index+':'+next.page]?.recallSubstituted)return null;
  navigation.sessions[next.id]=next;navigation.lastSession=next.id;
  return {navigation,session:next,replaced:result.proposedReplacement};
 }
 return Object.freeze({begin,current:review.current,advance:review.advance,view:review.view,finalize,stage});
}
