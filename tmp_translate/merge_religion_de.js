const fs = require('fs');
const path = require('path');
const dir = 'C:/Users/xiaol/WorkBuddy/2026-08-02-19-46-55/tmp_translate';
const src = JSON.parse(fs.readFileSync(path.join(dir, 'src_religion.json'), 'utf8'));
let out = [];
for (const p of ['religion_de_p1.json', 'religion_de_p2.json', 'religion_de_p3.json', 'religion_de_p4.json']) {
  out = out.concat(JSON.parse(fs.readFileSync(path.join(dir, p), 'utf8')));
}
// validate
let ok = true;
if (out.length !== src.length) { console.log('COUNT MISMATCH', out.length, src.length); ok = false; }
const cjk = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/;
for (let i = 0; i < src.length; i++) {
  const s = src[i], d = out[i];
  if (!d) { console.log('MISSING', s.id); ok = false; continue; }
  if (s.id !== d.id) { console.log('ID MISMATCH', s.id, d.id); ok = false; }
  if (!d.scene || d.scene === '德语' || d.scene === 'Deutsch') { console.log('BAD SCENE', d.id); ok = false; }
  if (!Array.isArray(d.opts) || d.opts.length !== s.options.length) { console.log('OPT COUNT', d.id, d.opts && d.opts.length, s.options.length); ok = false; }
  const all = [d.scene].concat(d.opts || []);
  for (const t of all) {
    if (cjk.test(t)) { console.log('CJK LEFT', d.id, t.slice(0, 40)); ok = false; }
    if (!t.trim()) { console.log('EMPTY', d.id); ok = false; }
  }
  if (Object.keys(d).join(',') !== 'id,scene,opts') { console.log('KEYS', d.id, Object.keys(d)); ok = false; }
}
fs.writeFileSync(path.join(dir, 'out_religion.de.json'), JSON.stringify(out, null, 1), 'utf8');
const back = JSON.parse(fs.readFileSync(path.join(dir, 'out_religion.de.json'), 'utf8'));
console.log('items:', back.length, 'opts total:', back.reduce((a, b) => a + b.opts.length, 0), 'valid:', ok);
