const assert = require('node:assert/strict')
const read = p => require('node:fs').readFileSync('public/'+p,'utf8')
const css = read('buttons.css')
const actions = css.match(/#complete > :is\(([^)]+)\):not\(\[hidden\]\)\s*\{([^}]+)\}/)
assert(actions)
for (const id of ['nextstage','transfer-finish','replaycomplete','closecomplete']) {
  assert(actions[1].split(',').includes('#'+id))
  assert((id==='transfer-finish'?read('navigation.js'):read('index.html')).includes('id="'+id+'"'))
}
assert.match(actions[2], /width:\s*100%/)
assert.match(actions[2], /margin:\s*16px 0 0/)
const grids = [...css.matchAll(/#resultstats:has\(> :nth-child\(4\):last-child\)\s*\{\s*grid-template-columns:repeat\((\d),/g)]
assert.deepEqual(grids.map(m=>Number(m[1])),[2,4])
assert.match(css,/\.usage-content > button\[data-transfer\][^{]*\{[^}]*margin: 16px/)
assert.match(css,/\.due-priority-help > summary \{ padding:12px 16px/)
