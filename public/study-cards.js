const wordComponents={
水果:[['水','shuǐ','nước'],['果','guǒ','quả']],
火山:[['火','huǒ','lửa'],['山','shān','núi']],
人口:[['人','rén','người'],['口','kǒu','miệng; dùng để đếm người trong gia đình']],
木马:[['木','mù','gỗ'],['马','mǎ','ngựa','馬']],
火车站:[['火车','huǒchē','tàu hỏa','火車'],['站','zhàn','ga; trạm']],
图书馆:[['图书','túshū','sách','圖書'],['馆','guǎn','cơ sở; tòa nhà','館']]
};
function wordComponentBoxes(h){return `<div class="structure-card compact-structure word-component-boxes"><div class="structure-branches">${wordComponents[h].map(([c,p,m,t])=>`<div class="structure-part word-component"><div class="part-identity"><b lang="zh-CN">${c}</b><span class="part-pinyin">${p}</span></div><p>${m}</p>${t?`<span class="compact-traditional">Phồn thể: <span lang="zh-TW">${t}</span></span>`:''}</div>`).join('')}</div></div>`}
const radicalMeta={木:{name:'Mộc',strokes:4,variants:['木']},水:{name:'Thủy',strokes:4,variants:['水','氵','氺']},火:{name:'Hỏa',strokes:4,variants:['火','灬']},口:{name:'Khẩu',strokes:3,variants:['口']},日:{name:'Nhật',strokes:4,variants:['日']},山:{name:'Sơn',strokes:3,variants:['山']}};
const radicalInfo={人:['Nhân',2,['人','亻']],女:['Nữ',3,['女']],子:['Tử',3,['子']],心:['Tâm',4,['心','忄']],口:['Khẩu',3,['口']],宀:['Miên',3,['宀']],水:['Thủy',4,['水','氵']],言:['Ngôn',7,['言','讠','訁']],囗:['Vi',3,['囗']],木:['Mộc',4,['木']]};
const visualParts={
河:[['氵','shuǐ','nước','Gợi nghĩa','meaning'],['可','kě','có thể; được phép','Gợi âm','sound']],
海:[['氵','shuǐ','nước','Gợi nghĩa','meaning'],['每','měi','mỗi; từng','Gợi âm','sound']],
林:[['木','mù','cây; gỗ','Gợi nghĩa','meaning'],['木','mù','cây; gỗ','Gợi nghĩa','meaning']],
森:[['木','mù','cây; gỗ','Gợi nghĩa','meaning'],['林','lín','rừng','Gợi nghĩa','meaning']],
吃:[['口','kǒu','miệng','Gợi nghĩa','meaning'],['乞','qǐ','xin; cầu xin','Dạng hiện nay','historic']],
喝:[['口','kǒu','miệng','Gợi nghĩa','meaning'],['曷','hé','gì; sao (văn cổ)','Gợi âm','sound']]
};
function compactTraditional(h,t){if(!t || h===t)return '';return `<span class="compact-traditional">Phồn thể: <span lang="zh-TW">${t}</span></span>`}
function radicalVariants(card){
 const radical = card.radical || card.kind === 'radical' || (!card.hsk && radicalMeta[card.h]);
 const forms = radical ? radicalInfo[radicalByForm.get(card.h) || card.h]?.[2] || [] : [];
 return [...new Set(forms)].filter(form => form !== card.h);
}
function studyGlyphs(card){
 const variants = radicalVariants(card);
 if(!variants.length)return `<strong lang="zh-CN">${card.h}</strong>`;
 return `<strong class="summary-glyphs" lang="zh-CN"><span>${card.h}</span>${variants.map(form => `<span>${form}</span>`).join('')}</strong>`;
}
function studyHeader(d,pair){return `<div class="study-top"><span class="study-level">${pair?'CÙNG BỘ '+cardRadical(d):radicalMeta[d.h]?'BỘ THỦ':wordLessons[d.h]?'TỪ VỰNG':'CHỮ HÁN'}</span><button id="listen" aria-label="Nghe phát âm">Nghe phát âm</button></div><div class="study-summaries ${pair?'paired':''}">${(pair||[d]).map(x=>{const rad=radicalMeta[x.h],origin=hanziOrigins[x.h],traditional=wordLessons[x.h]?.traditional||origin?.[0]||x.h;return `<section class="study-summary">${art(x,'',true)}<div class="summary-copy"><div class="summary-name">${studyGlyphs(x)}<span class="study-pinyin">${x.p}</span></div><h2>${x.m}</h2><div class="summary-meta" data-category="${x.category||''}" style="--detail-tint:${x.bg||'#efe6d2'}">${rad?`Bộ ${rad.name}`:x.pos}</div>${compactTraditional(x.h,traditional)}</div></section>`}).join('')}</div>`}
// Lesson IDs track learning progress; example lists identify the displayed content.
function uniqueStudyExamples(rows, charactersOnly=false){
 const seen=new Set();
 return rows.filter(([h,p,m,t])=>{
  const normalize=value=>String(value||'').normalize('NFC').trim().replace(/\s+/g,' ');
  const fields=charactersOnly?[h,p,t||h]:[h,p,m,t||h];
  const key=JSON.stringify(fields.map(normalize));
  if(seen.has(key))return false;
  seen.add(key);
  return true;
 });
}
function studyExamples(rows,title,charactersOnly=false){rows=uniqueStudyExamples(rows,charactersOnly);if(!rows.length)return "";return `<section class="study-examples"><h3>${title}</h3><div class="example-chips">${rows.map(([h,p,m,t,n])=>`<details class="example-chip"><summary><b lang="zh-CN">${h}</b><span>${p}</span>${m?`<span class="example-meaning">${m}</span>`:''}</summary><div>${n?`<p>${n}</p>`:''}${compactTraditional(h,t)}<button data-example="${h}" data-reading="${p}">Nghe ${h}</button></div></details>`).join('')}</div></section>`}
function structureDiagram(h,pair){const d=canonical(h),parts=visualParts[h],family=familyLessonFor(d);return `<article class="structure-card compact-structure">${pair?`<h3>Cấu tạo ${h}</h3>`:''}<div class="structure-branches">${parts.map(([c,p,m])=>{const info=family.components.find(x=>x.h===c),role=componentRole(h,c);return `<div class="structure-part ${role.kind}"><span class="part-role">${role.label}</span><div class="part-identity"><b lang="zh-CN">${c}</b><span class="part-pinyin">${p}</span></div><p>${m}</p>${componentSoundHTML(h,c,role,p)}</div>`}).join('')}</div>${['吃','喝'].includes(h)?`<p class="structure-note">${hanziOrigins[h][2]}</p>`:''}</article>`}
// Keep distinct traditional forms, without repeating an identical sentence.
function sentenceExampleEscape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sentenceExampleRowsHTML(rows){
 const esc=sentenceExampleEscape;
 return `<div class="sentence-examples">${rows.map(([h,p,m,t])=>`<article class="sentence-example"><div class="sentence-hanzi" lang="zh-CN">${typeof renderAnnotatedHanzi==="function"&&typeof lessonPatternLexicalByText!=="undefined"?renderAnnotatedHanzi(h,lessonPatternLexicalByText[h]):esc(h)}</div><p class="example-pinyin">${esc(p)}</p><p>${esc(m)}</p><div class="sentence-foot">${compactTraditional(esc(h),t?esc(t):'')}<button type="button" data-example="${esc(h)}" aria-label="Nghe ${esc(h)}">Nghe câu</button></div></article>`).join('')}</div>`;
}
sentencesHTML=function(rows,{expandable=false}={}){
 rows=uniqueStudyExamples(rows);
 // The first four sentences are visible on the card: count them as pattern exposure.
 if(typeof notePatternSeen==='function')notePatternSeen(rows.slice(0,4).flatMap(([h])=>patternIdsFor(h)),'card');
 if(!expandable||rows.length<=4)return '<h3>Câu ví dụ</h3>'+sentenceExampleRowsHTML(rows);
 // Keep a short reader on mobile; every remaining sentence is rendered
 // and its audio button is bound by the existing shared handler.
 return '<h3>Câu ví dụ</h3>'+sentenceExampleRowsHTML(rows.slice(0,4))+
  '<details class="more-sentence-examples"><summary>Xem thêm '+(rows.length-4)+' câu</summary>'+sentenceExampleRowsHTML(rows.slice(4))+'</details>';
};
renderLesson=function(d,pair){const rad=radicalLessons[d.h],family=familyLessonFor(d),word=wordLessons[d.h];if(rad)return `<div class="lesson-notes visual-lesson compact-lesson">${studyExamples(rad.chars,'Chữ chứa bộ này',true)}${sentencesHTML(rad.sentences)}${sourcesHTML([d.h,...rad.chars.map(x=>x[0])])}</div>`;
if(family){const chars=pair?pair.map(x=>x.h):[d.h];return `<div class="lesson-notes visual-lesson compact-lesson">${pair?`<p class="shared-family">${family.shared}</p>`:'<h3>Cấu tạo chữ</h3>'}${(pair||[d]).map(card=>characterStructureHTML(card.h,card)).join('')}${studyExamples(family.examples.filter(r=>chars.some(h=>r[0].includes(h))),'Từ / cụm từ')}${sentencesHTML(chars.flatMap(h=>characterSentences[h]))}${sourcesHTML(family.sources)}</div>`}
if(word)return `<div class="lesson-notes visual-lesson compact-lesson"><h3>Thành phần của từ</h3>${wordComponentBoxes(d.h)}${compoundNotesHTML(d.h)}${wordCharacterStructuresHTML(d.h,{...d,traditional:word.traditional})}${sentencesHTML(word.sentences)}</div>`;
return `<div class="note">${d.n}</div>`};

function bindExampleAudio(root) {
 for (const button of root.querySelectorAll('[data-example]')) {
  button.onclick = () => {
   if (button.dataset.reading) {
    speakCards([{h:button.dataset.example,p:button.dataset.reading}],button);
   } else {
    const sentence = button.closest('.sentence-example')?.querySelector('.sentence-hanzi');
    speak(sentence?.textContent || button.dataset.example,button);
   }
  };
 }
}
