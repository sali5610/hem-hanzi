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
 function begin({session,boards,studied,now,rng=Math.random,attemptId}={}){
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
  // Deterministic selection: first complete eligible board in original plan order.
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
  if(!turn||turn.version!==1||review.current(turn)||session?.id!==turn.challengeId||session.context?.type!=='challenge'||JSON.stringify(session.context.ids)!==JSON.stringify(turn.lessonIds)||session.finished||Object.keys(session.boards||{}).length||session.completed?.length)return null;
  const {index,page}=turn.position;
  const board=boards.find(b=>b.index===index&&b.page===page);
  if(!board||session.activities?.[index]?.key!=='characters'||page%2||JSON.stringify(board.cards.map(idOf))!==JSON.stringify(turn.cardIds))return null;
  const observations=[];
  for(const i of turn.items){
   const r=engine.result(i.question,i.state);
   if(!r||r.context!=='cumulative'||r.cardId!==i.id)return null;
   const observation={...r,id:JSON.stringify([turn.sessionId,i.question.questionId,i.id]),startedAt:turn.createdAt,answeredAt:i.state.answeredAt??null,ratedAt:i.state.ratedAt??null};
   if(!validateRecallEvidence(observation))return null;
   observations.push(observation);
  }
  const pass=observations.filter(r=>r.qualified).map(r=>r.cardId);
  return {version:1,challengeId:turn.challengeId,position:{index,page},cardIds:turn.cardIds.slice(),observations,pass,retainBoard:pass.length!==turn.cardIds.length,proposedReplacement:pass.length===turn.cardIds.length};
 }
 return Object.freeze({begin,current:review.current,advance:review.advance,view:review.view,finalize});
}
