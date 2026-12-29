const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('public/character-structures.js','utf8');
const render=src.slice(src.indexOf('function assemblyResultHTML(')).split('\n}')[0];
assert.doesNotMatch(render,/assembly-explanation/);assert.match(render,/note.*id="nextassembly"/);
assert.match(render,/characterComponentHTML/);
const css=fs.readFileSync('public/assembly.css','utf8');
assert.match(css,/table-surface:has\(> #board\.board\.assembly-board\)[^{]+\{[^}]*min-height:432px/);
assert.match(css,/assembly-pieces button\s*\{\s*width:calc\(\(100% - 18px\)\/4\)/);
