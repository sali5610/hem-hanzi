/* Context practice supplements recognition; never alters existing card mastery. */
const renderUsagePage = (function () {
 const name = 'Bắt mạch dùng từ';
 const path = '#review/usage';
 const categories = [
  { kind: 'shape', title: 'Chữ gần giống nhau', groups: usageGroups.filter(group => group.kind === 'shape').map(group => group.id) },
  { title: 'Giao tiếp', groups: ['polite', 'address', 'identity', 'ask', 'copula-matter', 'third-person', 'pretty-looking', 'hot-cold'] },
  { title: 'Hỏi đáp & phủ định', groups: ['questions', 'negation', 'how-what', 'which', 'whose', 'demonstratives', 'demonstratives-plural'] },
  { title: 'Hành động & khả năng', groups: ['come-go', 'eat-drink', 'know', 'repeat-again', 'see', 'hear', 'trade', 'classes', 'language', 'intent', 'ride', 'ability', 'home', 'study', 'ill', 'make-work', 'make-sit', 'at-again', 'have-again', 'like-love', 'work-shift', 'class-lesson', 'read-look'] },
  { title: 'Số lượng & vị trí', groups: ['two', 'location', 'deictic', 'quantity', 'degree-hen-tai', 'units', 'count', 'where', 'price', 'collective', 'place-variants', 'number-name', 'meal-food'] },
  { title: 'Giờ giấc', groups: ['clock', 'minutes', 'dates', 'doing', 'years', 'morning-am', 'morning-evening', 'now-progress', 'year-age'] },
 ];
 const wordCategories = {
  verb: 'Vàng — Động từ', grammar: 'Xám — Ngữ pháp & chức năng',
  noun: 'Hồng nhạt — Danh từ & nơi chốn', number: 'Xanh lá đậm — Số từ',
  people: 'Đỏ/hồng — Người & đại từ', time: 'Xanh dương nhạt — Thời gian',
  measure: 'Xanh lá nhạt — Lượng từ', adjective: 'Tím — Tính chất & trạng thái',
 };
 const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const page = document.querySelector('#usagepage');
 const dialog = document.createElement('dialog');
 dialog.id = 'usage-dialog';
 dialog.setAttribute('aria-label', name);
 document.body.append(dialog);
 let returnFocus, returnReaderScroll;

 function eligible(lesson) {
  if (!lesson) return usageGroups;
  const radicals = hskLessons.find(entry => entry.id === lesson)?.radicals || [];
  return usageGroups.filter(group => group.words.some(word => (group.kind === 'shape' && radicals.includes(word.radical || word.h)) || hskCards.some(card =>
   card.h === word.h && card.lesson === lesson
  )));
 }

 function label(group) {
  if (group.kind === 'shape') return group.words.map(word => '<span lang="zh-CN">'+esc(word.h)+'</span>').join(' / ');
  return group.words.map(word => '<span lang="zh-CN">'+esc(word.h)+'</span> · '+esc(word.p)).join(' / ');
 }

 function comparison(group) {
  if (group.kind === 'shape') return '<div class="usage-comparison shape-comparison">' + group.words.map(word =>
   `<article><h3 lang="zh-CN">${esc(word.h)}</h3><span>${esc(word.p)} · ${esc(word.meaning)}</span><p>${esc(word.use)}</p></article>`).join('') + '</div>';
  return '<div class="usage-comparison">' + group.words.map(word => {
   const card = hskCards.find(card => card.h === word.h);
   return `<article style="--word-color:${esc(card?.bg || '#dededc')}">
    <h3 lang="zh-CN">${esc(word.h)}</h3><span>${esc(word.p)}</span>
    <b>${esc(word.meaning)}</b><p>${esc(word.use)}</p>
    ${card ? `<small>${esc(card.pos)} · ${esc(wordCategories[card.category] || 'Màu theo thẻ từ')}</small>` : ''}
   </article>`;
  }).join('') + '</div>' + (group.note ? '<p class="usage-note">' + esc(group.note) + '</p>' : '');
 }

 function practice(surface, inDialog) {
  let active, queue, index, correct, answered, lesson;
  let menuFilter = 'all', menuScroll=0, comparisonScroll=0;
  const menuURL = () => path + (lesson ? '?lesson=' + lesson : '');
  const heading = title => inDialog ? `<h2 tabindex="-1" autofocus>${esc(title)}</h2>` : `<h1 tabindex="-1">${esc(title)}</h1>`;
  const backToGroups = () => inDialog
   ? '<button type="button" data-usage-menu>Các nhóm từ</button>'
   : `<a href="${menuURL()}">Các nhóm từ</a>`;
  const isMenu = () => !active;

  function render(html, focus = true) {
   const back = lesson ? '#lesson/' + lesson : '#review';
   const navigation = inDialog
    ? `<div class="usage-head"><span>${name}</span><button type="button" data-usage-close aria-label="Đóng luyện dùng từ">✕</button></div>`
    : `<nav class="usage-crumb" aria-label="Điều hướng luyện dùng từ">${herbBackLink(back,lesson ? 'Bài ' + lesson : 'Tiệm thuốc bắc')}${isMenu() ? '' : backToGroups()}</nav>`;
   surface.innerHTML = navigation + '<div class="usage-content">' + html + '</div>';
   if (focus) {
    if (inDialog) surface.scrollTop = 0;
    else window.scrollTo(0, 0);
    focusForKeyboard(surface.querySelector('h1, h2'));
   }
  }

  function showMenu(focus = true) {
   active = null;
   const groups = new Map(eligible(lesson).map(group => [group.id, group]));
   const available = categories.map(category => ({
    ...category,
    kind: category.kind || 'usage',
    items: category.groups.map(id => groups.get(id)).filter(Boolean)
   })).filter(category => category.items.length);
   const filters = [
    ['all', 'Tất cả'],
    ['shape', 'So nét chữ'],
    ['usage', 'Theo tình huống'],
   ].filter(([id]) => id === 'all' || available.some(category => category.kind === id));
   if (!filters.some(([id]) => id === menuFilter)) menuFilter = 'all';
   const chips = filters.length > 1 ? '<div class="usage-filters" role="group" aria-label="Lọc dạng luyện tập">' +
    filters.map(([id, label]) => `<button type="button" data-usage-filter="${id}" aria-pressed="${id === menuFilter}">${label}</button>`).join('') + '</div>' : '';
   const sections = available.filter(category => menuFilter === 'all' || category.kind === menuFilter).map(({title, items}) => {
    return `<section class="usage-category"><${inDialog ? 'h3' : 'h2'}>${title}</${inDialog ? 'h3' : 'h2'}><div class="usage-menu">${items.map(group => {
     const content = `<b>${esc(group.title)}</b><span class="usage-terms">${label(group)}</span>`;
     return inDialog
      ? `<button type="button" data-usage-group="${group.id}">${content}</button>`
      : `<a href="${path}/${group.id}${lesson ? '?lesson=' + lesson : ''}">${content}</a>`;
    }).join('')}</div></section>`;
   }).join('');
   render(heading(name) + chips
    + (sections ? '<div class="usage-categories">' + sections + '</div>' : '<p>Chưa có nhóm từ cho bài này.</p>'), focus);
  }

  function showGroup(group) {
   active = group;
   const shape = group.kind === 'shape';
   render((inDialog ? backToGroups() : '') + heading(shape ? 'Phân biệt nét chữ' : group.title)
    + (shape ? '<button type="button" class="primary" data-usage-start>Luyện nhận mặt chữ</button><details><summary>Xem bảng so sánh</summary>'+comparison(group)+'</details>' : comparison(group)+'<button type="button" class="primary" data-usage-start>Luyện tình huống</button>'));
  }

  function showQuestion() {
   answered = false;
   const question = queue[index];
   const shape = active.kind === 'shape';
   const target = shape ? active.words.find(word => word.h === question.answers[0]) : null;
   const options = shuffle([...active.words]).map(word =>
    `<button type="button" data-usage-answer="${esc(word.h)}"><b lang="zh-CN">${esc(word.h)}</b>${active.kind === 'shape' ? '' : `<span>${esc(word.p)}</span>`}</button>`
   ).join('');
   render(`<p>Câu ${index + 1} / ${queue.length}${shape ? '' : ' · '+esc(active.title)}</p>${heading(shape ? 'Chọn đúng mặt chữ' : question.scene)}
    ${shape ? `<p class="shape-prompt"><strong>${esc(target.meaning)}</strong> · ${esc(target.p)}</p>` : '<p>Có thể có nhiều cách nói phù hợp. Chọn một đáp án.</p>'}
    <div class="usage-options${shape ? ' shape-options' : ''}">${options}</div><div class="usage-feedback" aria-live="polite"></div>`);
  }

  surface.addEventListener('click', event => {
   const button = event.target.closest('button');
   if (!button) return;
   if (button.hasAttribute('data-usage-close')) dialog.close();
   else if (button.dataset.usageFilter) {
    menuFilter = button.dataset.usageFilter;
    showMenu(false);
    focusForKeyboard(surface.querySelector('[data-usage-filter][aria-pressed="true"]'));
   }
   else if (button.hasAttribute('data-usage-menu')) {showMenu();if(inDialog)surface.scrollTop=menuScroll;}
   else if (button.dataset.usageGroup) {
    const returning=active?.id===button.dataset.usageGroup;
    if(inDialog&&!active)menuScroll=surface.scrollTop;
    showGroup(usageGroups.find(group => group.id === button.dataset.usageGroup));
    if(returning){if(inDialog)surface.scrollTop=comparisonScroll;else window.scrollTo(0,comparisonScroll);}
   }
   else if (button.hasAttribute('data-usage-start')) {
    if(!queue||!answered)comparisonScroll=inDialog?surface.scrollTop:window.scrollY;
    const missed=navigationData.usageMisses?.[active.id]||{};
    queue = shuffle([...active.questions]).sort((a,b)=>Number(!!missed[b.scene])-Number(!!missed[a.scene]));
    index = correct = 0;
    showQuestion();
   } else if (button.dataset.usageAnswer && !answered) {
    answered = true;
    const question = queue[index];
    const ok = question.answers.includes(button.dataset.usageAnswer);
    const misses=(navigationData.usageMisses||={});
    (misses[active.id]||={})[question.scene]=!ok;
    navPersist();
    if (ok) correct++;
    surface.querySelectorAll('[data-usage-answer]').forEach(option => {
     option.disabled = true;
     option.classList.toggle('usage-valid', question.answers.includes(option.dataset.usageAnswer));
     option.classList.toggle('usage-invalid', option === button && !ok);
    });
    surface.querySelector('.usage-feedback').innerHTML = `<h3>${active.kind === 'shape' ? (ok ? 'Đúng mặt chữ!' : 'Nhìn lại nét khác nhau') : (ok ? 'Đúng tình huống!' : 'Chưa hợp tình huống này')}</h3>
     <p>${esc(question.why)}</p>${!ok && active.kind === 'shape' ? '<p>' + esc(button.dataset.usageAnswer) + ' · ' + esc(active.words.find(w => w.h === button.dataset.usageAnswer).use) + '</p>' : ''}<p>${active.kind === 'shape' ? 'Mặt chữ đúng' : 'Cách nói phù hợp'}: <b>${question.answers.map(esc).join(' / ')}</b></p>
     <details><summary>${active.kind === 'shape' ? 'Xem lại nét khác nhau' : 'So sánh lại các từ'}</summary>${comparison(active)}</details>
     <button type="button" class="primary" data-usage-next>${index + 1 === queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>`;
   } else if (button.hasAttribute('data-usage-next')) {
    index++;
    if (index < queue.length) showQuestion();
    else render(heading('Đã luyện xong!') + `<p>${correct} / ${queue.length} câu đúng ở lần chọn đầu.</p>
     <div class="usage-actions"><button type="button" class="primary" data-usage-start>Luyện lại</button>
     <button type="button" data-usage-group="${active.id}">Xem bảng so sánh</button>${backToGroups()}</div>`);
   }
  });

  return function open(groupId, lessonId) {
   if (lesson !== lessonId) menuFilter = 'all';
   if(inDialog){menuScroll=0;comparisonScroll=0;}
   queue=null;answered=false;
   lesson = lessonId;
   const group = (inDialog ? usageGroups : eligible(lesson)).find(group => group.id === groupId);
   if (group) showGroup(group);
   else showMenu();
  };
 }

 const showPage = practice(page, false);
 const showCardPractice = practice(dialog, true);
 dialog.addEventListener('close', () => {
  focusForKeyboard(returnFocus);
  if(returnReaderScroll&&$('#detail').open){$('#detailbody').scrollTop=returnReaderScroll.body;$('#detail').scrollTop=returnReaderScroll.dialog;}
  returnReaderScroll=null;
 });
 document.addEventListener('click', event => {
  const button = event.target.closest('[data-open-usage]');
  if (!button) return;
  returnFocus = button;
  returnReaderScroll={body:$('#detailbody').scrollTop,dialog:$('#detail').scrollTop};
  showCardPractice(button.dataset.openUsage);
  dialog.showModal();
 });

 const oldLesson = renderLessonPage;
 renderLessonPage = function (lesson) {
  oldLesson.apply(this, arguments);
  if (eligible(lesson).length) document.querySelector('#lesson-resources').insertAdjacentHTML('beforeend',
   `<details class="lesson-vocabulary usage-lesson-entry"><summary>${name}</summary><div class="usage-lesson-body"><p>So sánh cách dùng và mặt chữ</p><a class="usage-entry-link" href="${path}?lesson=${lesson}">Mở Bắt mạch</a></div></details>`);
 };
 const oldNotes = renderLesson;
 renderLesson = function (card, pair) {
  const html = oldNotes.apply(this, arguments);
  const cards = pair || [card];
  return html + usageGroups.filter(group => cards.some(entry => (group.kind === 'shape' || !entry.radical) && group.words.some(word => word.h === entry.h || (group.kind === 'shape' && entry.radical && word.radical === (radicalByForm.get(entry.h) || entry.h))))).map(group =>
   `<section class="usage-entry"><h3>${group.kind === 'shape' ? 'Dễ nhầm mặt chữ' : 'Dễ nhầm cách dùng'}</h3><p>${label(group)}</p>
    <button type="button" data-open-usage="${group.id}">${group.kind === 'shape' ? 'Phân biệt nét chữ' : 'So cách dùng & luyện tình huống'}</button></section>`
  ).join('');
 };

 if (currentView === 'lesson') {
  const route=location.hash.startsWith('#card/')
   ? new URLSearchParams(location.hash.split('?')[1]).get('from')
   : location.hash;
  const lesson=Number(route?.match(/^#lesson\/(\d+)$/)?.[1]);
  if (unlockedLesson(lesson)) renderLessonPage(lesson);
 }

 return function (hash) {
  const [route, query] = hash.split('?');
  const lesson = Number(new URLSearchParams(query).get('lesson'));
  showPage(route.split('/')[2], unlockedLesson(lesson) ? lesson : null);
 };
})();
if (currentView === 'usage') renderUsagePage(location.hash);
