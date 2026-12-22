const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');
const css = read('public/buttons.css');
const html = read('public/index.html');
const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
assert.ok(styles.includes('context-practice.css')&&styles.at(-1)==='buttons.css', 'shared stylesheet must follow screen styles');
for (const selector of ['#checkassembly', '#grade-yes', '#nextstage', '#show-results']) {
  const source = selector === '#checkassembly' ? read('public/app.js') : html;
  assert.match(source, new RegExp('id="'+selector.slice(1)+'" class="primary"'), selector+' uses shared primary role');
}
for (const selector of ['#hint','#restart','#grade-no','#reset-progress','#sync-now','.match-type button','.archive-status button','button[data-usage-answer]','.archive-dashboard-cta']) assert.ok(css.includes(selector), selector+' shares the contract');
assert.match(css, /--button-height: 44px/);
assert.match(css, /:focus-visible/);
assert.match(css, /:disabled:not\(:where\(\.usage-valid,\.usage-invalid\)\)/);
assert.match(css, /\[aria-pressed="true"\]/);
assert.match(css, /#continue-round:not\(\[hidden\]\) \+ #show-results/);
assert.doesNotMatch(read('public/town-theme.css'), /#playpage #continue-round:not\(\[hidden\]\) \+ #show-results/);
assert.doesNotMatch(css, /\.tile|\.assembly-pieces|\.collection-card|\.street-gate|\.herb-drawer/);
console.log('Button contract: stylesheet order, action roles, states and game surface exclusions PASS');

const scope = css.match(/:root body :is\([\s\S]*?\) \{\n  --action-bg/)[0].replace(/ \{\n  --action-bg$/, '');
assert.ok(scope.includes('#show-results'), 'secondary result button remains in contract after primary removed');
for (const state of [':hover', ':focus-visible', ':disabled', ':active']) assert.ok(css.includes(scope+state), 'all shared actions have '+state);
assert.match(read('public/navigation.js'), /classList\.toggle\('primary',!showNext\)/);

for (const role of [':where(button.primary', ':where(.match-type button', ':where(button.archive-icon-control', ':where(.card-context-controls button)', ':where(.paired-word-picker button)', ':where(.usage-menu button[data-usage-group])']) assert.ok(css.includes(scope+role), 'role/size rules must share base specificity: '+role);

// No independent selected paint for shared controls in legacy screen styles.
for (const [path, role] of [['game.css','match-type'],['assembly.css','game-choices'],['hsk.css','lesson-tabs'],['study-cards.css','paired-word-picker'],['collection.css','archive-status'],['town-theme.css','match-type']]) {
  assert.doesNotMatch(read('public/'+path), new RegExp('\\.'+role+'[^{]*button\\[aria-pressed'), path+' must defer selected paint to buttons.css');
}

const focusApp=read('public/app.js');
assert.match(focusApp,/let appKeyboardFocus=false/);
assert.match(focusApp,/\['pointerdown','touchstart','mousedown'\]/);
assert.match(focusApp,/if\(appKeyboardFocus&&target&&target\.isConnected!==false\)target\.focus/);
for(const path of ['navigation.js','context-practice.js','card-gallery.js']) {
  const source=read('public/'+path);
  assert.ok(source.includes('focusForKeyboard('),path+' uses shared policy');
  assert.doesNotMatch(source,/\.focus\s*\(/,path+' must not force focus directly');
}
assert.equal((focusApp.match(/\.focus\s*\(/g)||[]).length,1);
assert.match(html, /id="detailbody" tabindex="-1" autofocus/);
assert.match(html, /id="settings-title" tabindex="-1" autofocus/);
assert.match(read('public/navigation.js'), /group-menu-content" tabindex="-1" autofocus/);
assert.match(read('public/context-practice.js'), /<h2 tabindex="-1" autofocus>/);
console.log('Focus policy: shared keyboard-only transfers and static modal anchors PASS');

assert.match(css, /#review-grade:not\(\[hidden\]\).*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
assert.match(css, /#review-grade > :is\(#grade-no, #grade-yes\).*height: var\(--button-height\).*box-shadow: none/);
assert.match(read('public/style.css'), /--hanzi-fallback: "LXGW WenKai Screen"/);


// Settings content and footer are separate siblings; the close action is
// outside the scrolling region and closed native dialogs keep UA display.
const settings = html.match(/<dialog id="settings-dialog"[\s\S]*?<\/dialog>/)[0];
const settingsCss = read('public/feedback.css');
assert.match(settings, /<div class="settings-body">[\s\S]*id="audio-credits"[\s\S]*<\/div>\s*<div class="settings-footer">\s*<button id="settings-close" type="button" class="primary">Đóng<\/button>\s*<\/div>\s*<\/dialog>/);
assert.equal((settings.match(/id="settings-close"/g)||[]).length,1);
assert.match(settingsCss, /#settings-dialog\s*\{[^}]*overflow: hidden;[^}]*padding: 0;/);
assert.match(settingsCss, /#settings-dialog\[open\]\s*\{[^}]*display: flex;[^}]*flex-direction: column;/);
assert.match(settingsCss, /#settings-dialog \.settings-body\s*\{[^}]*min-height: 0;[^}]*overflow-y: auto;/);
assert.match(settingsCss, /#settings-dialog \.settings-footer\s*\{[^}]*flex: 0 0 auto;/);
assert.match(settingsCss, /#settings-dialog #settings-close\s*\{[^}]*width: 100%;/);
console.log('Settings fixed footer structure and shared button contract PASS');

// Reader actions, lesson example audio and recall choices use the complete
// shared contract, without treating the in-lesson activity row as a CTA.
for(const selector of ['button[data-transfer]:not(.activity-row)', ':where(#transfer-reader) button', '[data-recall-option]', '[data-pattern]']) {
  assert.ok(scope.includes(selector), selector+' in every shared role/state');
}
assert.match(css, /button\[data-difficulty\], button\[data-recall-option\]\)\[aria-pressed="true"\]/);
assert.match(css, /:where\([^}]+#transfer-reader button\[data-exit\][^}]+\) \{\n  width: var\(--button-height\)/);
const readerCSS=read('public/town-theme.css');
assert.doesNotMatch(readerCSS, /#transfer-reader \.primary\{background:/);
assert.doesNotMatch(readerCSS, /#transfer-reader \.options button:disabled/);
assert.doesNotMatch(readerCSS, /\.usage-content \[data-difficulty\]\[aria-pressed=true\]/);
assert.match(read('public/navigation.js'), /if\(!b\|\|b.disabled\|\|gameStorage.fenced\)return\n const lesson=Number\(b.dataset.transfer\)/);
console.log('Phase 7 reader shared action roles, selected states and activity-row exclusion PASS');
