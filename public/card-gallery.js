// Context browsing never records a review or changes the card's learning identity.
function galleryKey(card){
 return JSON.stringify([cardId(card),card.lesson,card.h]);
}
function cardContexts(d,paired=[]){
 if(d.radical||d.kind==='radical'||d.pos==='Bộ thủ')return [d];
 const isContext=card=>card.h===d.h && !(card.radical||card.kind==='radical'||card.pos==='Bộ thủ');
 const rows=[...hskCards.filter(card=>isContext(card)&&!card.legacyAlias),...paired.filter(isContext).map(currentCardContext),currentCardContext(d)];
 const seen=new Set();
 return rows.filter(card=>{
  const key=galleryKey(card);
  if(seen.has(key))return false;
  seen.add(key);
  return true;
 });
}
function contextIndex(rows,d){
 const key=galleryKey(d);
 const exact=rows.findIndex(card=>galleryKey(card)===key);
 return exact>=0?exact:Math.max(0,rows.findIndex(card=>cardId(card)===cardId(d)));
}
function detailCardIdentity(card){
 const radical=card.radical || card.kind==='radical' || card.pos==='Bộ thủ' ||
  card.senseId?.startsWith('radical-') || (!card.hsk && cardType(card)==='radical');
 if(!radical)return currentCardContext(card);
 const entry=lessonRadicalCards.get(radicalByForm.get(card.h)||card.h);
 return entry ? {...card,...entry} : card;
}
const fullCardLesson=renderLesson;
renderLesson=function(d,pair){
 const content=fullCardLesson(d,pair);
 if(currentView!=='play'||!content)return content;
 return `<details class="play-card-notes"${(globalThis.matchMedia?.('(min-width: 680px) and (min-height: 500px) and (any-pointer: coarse)')?.matches || (mode===3 && compoundStudyNotes[d.h])) ? ' open' : ''}><summary>Chi tiết thẻ</summary>${content}</details>`;
};
const contextDisplayCard=displayCard;
displayCard=function(d,pair=null){
 d=detailCardIdentity(d);
 prepareRecording(d);
 if(pair)pair=pair.map(detailCardIdentity);
 const distinct=[...new Map([...(pair||[]),d].map(card=>[card.h,card])).values()];
 const selectedWord=distinct.findIndex(card=>card.h===d.h);
 const groups=distinct.map(card=>cardContexts(card,pair||[]));
 const indices=groups.map((rows,i)=>contextIndex(rows,distinct[i]));
 let activeWord=selectedWord;
 if(!pair&&groups.every(rows=>rows.length===1)){contextDisplayCard(d,null);return}
 function paint(preserve=false,focusIndex=null){
  const body=$('#detailbody'),dialog=$('#detail'),top=body.scrollTop,dialogTop=dialog.scrollTop;
  const cards=groups.map((rows,i)=>rows[indices[i]]);
  prepareRecording(cards[activeWord]);
  contextDisplayCard(cards[activeWord],null);
  if(distinct.length>1){
   const picker=document.createElement('div');picker.className='paired-word-picker';
   picker.setAttribute('role','group');picker.setAttribute('aria-label','Chọn chữ cùng bộ');
   const label=document.createElement('small');label.textContent='Cùng bộ '+cardRadical(d);picker.append(label);
   distinct.forEach((word,index)=>{
    const button=document.createElement('button');button.type='button';
    button.textContent=word.h+' · '+word.p;button.setAttribute('aria-pressed',String(index===activeWord));
    button.onclick=()=>{activeWord=index;paint();};picker.append(button);
   });
   body.prepend(picker);
  }
  body.querySelectorAll('.study-summary').forEach(summary=>{
   const i=activeWord;
   const rows=groups[i];if(rows.length<2)return;
   const picture=summary.querySelector('.word-art, .radical-clue, .radical-pending');if(!picture)return;
   const gallery=document.createElement('div');gallery.className='card-context-gallery';
   gallery.setAttribute('role','region');gallery.setAttribute('aria-label','Các ngữ cảnh của '+distinct[i].h);
   picture.replaceWith(gallery);gallery.append(picture);
   const controls=document.createElement('div');controls.className='card-context-controls';
   controls.innerHTML=`<button type="button" data-context-prev aria-label="Ngữ cảnh trước">‹</button><span aria-live="polite">${indices[i]+1} / ${rows.length}</span><button type="button" data-context-next aria-label="Ngữ cảnh sau">›</button>`;
   gallery.append(controls);
   function move(delta){indices[i]=(indices[i]+delta+rows.length)%rows.length;paint(true,i)}
   controls.querySelector('[data-context-prev]').onclick=()=>move(-1);
   controls.querySelector('[data-context-next]').onclick=()=>move(1);
   gallery.tabIndex=0;
   gallery.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
   let start=null;
   gallery.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
   gallery.addEventListener('touchcancel',()=>{start=null},{passive:true});
   gallery.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1)},{passive:true});
   if(focusIndex===i)focusForKeyboard(gallery);
  });
  if(preserve){body.scrollTop=top;dialog.scrollTop=dialogTop}
 }
 paint();
};
// Navigation may restore a deep-linked card before this extension finishes loading.
if($('#detail').open&&location.hash.startsWith('#card/'))openCardRoute(location.hash);
