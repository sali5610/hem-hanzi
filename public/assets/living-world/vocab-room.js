/* Shared read-only lesson-room renderer. Original raster previews; no learning writes. */
(function(){
 'use strict';
 const sceneSize=[1000,780];
 // Registration: preserve natural sprite ratios; floor contact behind shelf / under table.
 const placements=[
  ['wall',0,0,1000],['floor-continuation',0,605,1000],
  ['lattice-window-001',100,90,220],['lantern-square-001',540,78,108],
  ['shelf-display-001',708,340,270],['table-001',125,338,570],
  ['apple-basket-001',190,220,195,'苹果'],['cup-001',510,294,92,'杯子']
 ];
 const css=`
 .pw-vocab-room{position:relative;overflow:hidden;isolation:isolate;width:100%;aspect-ratio:1000/780;background:#e8dcc5;touch-action:pan-y}
 .pw-vocab-room .pw-room-raster,.pw-vocab-room .pw-room-object{position:absolute;display:block;margin:0;padding:0;max-width:none;min-width:0;min-height:0;border:0;box-shadow:none;background:none;border-radius:0;transform:none;pointer-events:none}
 .pw-vocab-room .pw-room-raster{height:auto}
 .pw-vocab-room .pw-room-object{pointer-events:auto;cursor:pointer;overflow:visible}
 .pw-vocab-room .pw-room-object img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
 .pw-vocab-room .pw-room-object::after{content:'';position:absolute;top:6%;right:3%;height:10px;width:10px;border-radius:50%;background:#fff3b2;border:2px solid #a57536;box-shadow:0 0 0 3px #fff4c57a;pointer-events:none}
 .pw-vocab-room .pw-room-object:focus-visible{outline:3px solid #f9edb1;outline-offset:2px}
 .pw-vocab-room .pw-room-object:active img{filter:brightness(1.07)}
 #lessonpage .town-lesson-heading.pw-room-heading{padding:0;min-height:0;display:block;overflow:hidden}
 #lessonpage .town-lesson-heading.pw-room-heading::after{display:none;content:none}
 #lessonpage .pw-room-heading .pw-heading-copy{padding:clamp(16px,3vw,30px)}
 .pw-vocab-room .pw-room-object:disabled{pointer-events:none;opacity:1}
 .pw-vocab-room .pw-room-object:disabled::after{display:none}
 `;
 function mount(root,onSelect,available){
  if(!root||!window.PWRoomAssets)return false;
  if(!document.getElementById('pw-vocab-room-style')){const st=document.createElement('style');st.id='pw-vocab-room-style';st.textContent=css;document.head.append(st)}
  root.classList.add('pw-vocab-room');root.setAttribute('aria-label','Gian hàng: chạm đồ vật để xem thẻ từ');root.replaceChildren();
  for(const [id,x,y,w,word] of placements){const a=PWRoomAssets[id];if(!a)throw Error('Missing room asset '+id);const img=document.createElement('img');img.src=a.src;img.alt='';img.draggable=false;const height=w*a.h/a.w;
   let el=img;if(word){el=document.createElement('button');el.type='button';el.className='pw-room-object';el.dataset.word=word;el.setAttribute('aria-label',word==='苹果'?'Xem thẻ quả táo':'Xem thẻ cái cốc');el.disabled=available? !available(word):false;el.append(img);el.onclick=()=>onSelect(word,el)}
   else el.className='pw-room-raster';
   el.style.left=x/sceneSize[0]*100+'%';el.style.top=y/sceneSize[1]*100+'%';el.style.width=w/sceneSize[0]*100+'%';if(word)el.style.height=height/sceneSize[1]*100+'%';root.append(el);
  }
  return true;
 }
 window.PWVocabRoom={mount};
})();
