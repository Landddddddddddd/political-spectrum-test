// 合并 ja/es/fr/de 翻译产物进 question_bank.json
// 用法: node tmp_translate/merge_community.mjs
// 前置: tmp_translate/out_community.{ja,es,fr,de}.json 存在且格式合法
import fs from 'fs';
const BASE = 'C:/Users/xiaol/WorkBuddy/2026-08-02-19-46-55/';
const QFILE = BASE + 'question_bank.json';
const LANGS = ['ja', 'es', 'fr', 'de'];
const BATCH = 'community';

// 1) 备份
const bak = BASE + 'question_bank.json.bak_before_4lang_community';
if (!fs.existsSync(bak)) fs.copyFileSync(QFILE, bak);

// 2) 读源与产物
const qs = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
const src = JSON.parse(fs.readFileSync(BASE + `tmp_translate/src_${BATCH}.json`, 'utf8'));
const outs = {};
for (const l of LANGS) {
  outs[l] = JSON.parse(fs.readFileSync(BASE + `tmp_translate/out_${BATCH}.${l}.json`, 'utf8'));
}

// 3) 校验：id 集一致、每语条数一致、opts 数量一致
const srcIds = src.map(x => x.id).sort((a, b) => a - b);
let errors = [];
const srcById = new Map(src.map(x => [x.id, x]));
for (const l of LANGS) {
  const arr = outs[l];
  if (!Array.isArray(arr)) { errors.push(`${l}: 不是数组`); continue; }
  if (arr.length !== src.length) errors.push(`${l}: 条数 ${arr.length} != 源 ${src.length}`);
  const ids = arr.map(x => x.id);
  if (ids.join(',') !== src.map(x => x.id).join(',')) errors.push(`${l}: id 顺序/集合不一致`);
  for (const item of arr) {
    const s = srcById.get(item.id);
    if (!s) { errors.push(`${l}: 未知 id ${item.id}`); continue; }
    if (!Array.isArray(item.opts) || item.opts.length !== s.options.length) {
      errors.push(`${l} 题${item.id}: opts ${item.opts ? item.opts.length : 'null'} != 源 ${s.options.length}`);
    }
    if (!item.scene || !String(item.scene).trim()) errors.push(`${l} 题${item.id}: scene 为空`);
  }
}
if (errors.length) {
  console.error('校验失败:\n' + errors.join('\n'));
  process.exit(1);
}

// 4) 合并：写回 scene_<lang> / options[].t_<lang>
const byLang = {};
for (const l of LANGS) byLang[l] = new Map(outs[l].map(x => [x.id, x]));
let mergedQ = 0, mergedOpt = 0;
for (const q of qs) {
  const s = srcById.get(q.id);
  if (!s) continue;
  for (const l of LANGS) {
    const t = byLang[l].get(q.id);
    if (!t) continue;
    q['scene_' + l] = t.scene;
    q.options.forEach((o, i) => { o['t_' + l] = t.opts[i]; });
    mergedQ++; mergedOpt += t.opts.length;
  }
}

// 5) 写回 + 复读验证
fs.writeFileSync(QFILE, JSON.stringify(qs, null, 1), 'utf8');
const check = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
const cov = {};
for (const l of LANGS) cov[l] = check.filter(x => x['scene_' + l]).length + '/' + check.length;
console.log('合并完成: 场景条目', mergedQ / LANGS.length, '题, 选项', mergedOpt, '条');
console.log('全库覆盖:', JSON.stringify(cov));
console.log('备份在:', bak);
