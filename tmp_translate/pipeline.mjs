// 题目级四语翻译管线（通用版）
// 用法:
//   node tmp_translate/pipeline.mjs extract <slug> "<中文域名>"   # 提取源文件 src_<slug>.json
//   node tmp_translate/pipeline.mjs merge <slug> "<中文域名>"     # 校验并合并 out_<slug>.{ja,es,fr,de}.json
import fs from 'fs';
const BASE = 'C:/Users/xiaol/WorkBuddy/2026-08-02-19-46-55/';
const QFILE = BASE + 'question_bank.json';
const LANGS = ['ja', 'es', 'fr', 'de'];
const [cmd, slug, domain] = process.argv.slice(2);

function load() {
  const qs = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
  return qs;
}

if (cmd === 'extract') {
  const qs = load();
  const batch = qs.filter(q => q.domain === domain);
  if (!batch.length) { console.error('域未找到:', domain); process.exit(1); }
  const src = batch.map(q => ({ id: q.id, scene: q.scene, scene_en: q.scene_en, options: q.options.map(o => ({ t: o.t, t_en: o.t_en })) }));
  fs.writeFileSync(BASE + `tmp_translate/src_${slug}.json`, JSON.stringify(src, null, 1), 'utf8');
  console.log(`提取 ${batch.length} 题 (id ${src[0].id}~${src[src.length-1].id}), ${fs.statSync(BASE + `tmp_translate/src_${slug}.json`).size} bytes`);
  process.exit(0);
}

if (cmd === 'merge') {
  const bak = BASE + `question_bank.json.bak_before_4lang_${slug}`;
  if (!fs.existsSync(bak)) fs.copyFileSync(QFILE, bak);
  const qs = load();
  const src = JSON.parse(fs.readFileSync(BASE + `tmp_translate/src_${slug}.json`, 'utf8'));
  const outs = {};
  const available = [];
  for (const l of LANGS) {
    const p = BASE + `tmp_translate/out_${slug}.${l}.json`;
    if (!fs.existsSync(p)) continue;
    outs[l] = JSON.parse(fs.readFileSync(p, 'utf8'));
    available.push(l);
  }
  if (!available.length) { console.error(`没有任何 out_${slug}.*.json，中止`); process.exit(1); }
  console.log('可用语种:', available.join(', '), '| 缺失:', LANGS.filter(l => !available.includes(l)).join(',') || '无');
  const errors = [];
  const srcById = new Map(src.map(x => [x.id, x]));
  for (const l of available) {
    const arr = outs[l];
    if (!Array.isArray(arr)) { errors.push(`${l}: 不是数组`); continue; }
    if (arr.length !== src.length) errors.push(`${l}: 条数 ${arr.length} != 源 ${src.length}`);
    if (arr.map(x => x.id).join(',') !== src.map(x => x.id).join(',')) errors.push(`${l}: id 顺序/集合不一致`);
    for (const item of arr) {
      const s = srcById.get(item.id);
      if (!s) { errors.push(`${l}: 未知 id ${item.id}`); continue; }
      if (!Array.isArray(item.opts) || item.opts.length !== s.options.length) {
        errors.push(`${l} 题${item.id}: opts ${item.opts ? item.opts.length : 'null'} != 源 ${s.options.length}`);
      }
      if (!item.scene || !String(item.scene).trim()) errors.push(`${l} 题${item.id}: scene 为空`);
      if (item.opts && item.opts.some(o => !o || !String(o).trim())) errors.push(`${l} 题${item.id}: 存在空选项`);
    }
  }
  if (errors.length) { console.error('校验失败:\n' + errors.join('\n')); process.exit(1); }

  const byLang = {};
  for (const l of available) byLang[l] = new Map(outs[l].map(x => [x.id, x]));
  let n = 0;
  for (const q of qs) {
    if (!srcById.has(q.id)) continue;
    for (const l of available) {
      const t = byLang[l].get(q.id);
      if (!t) continue;
      q['scene_' + l] = t.scene;
      q.options.forEach((o, i) => { o['t_' + l] = t.opts[i]; });
      n++;
    }
  }
  fs.writeFileSync(QFILE, JSON.stringify(qs, null, 1), 'utf8');
  const check = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
  const cov = {};
  for (const l of LANGS) cov[l] = check.filter(x => x['scene_' + l]).length + '/' + check.length;
  console.log(`合并完成: ${n / LANGS.length} 题 × 4 语 | 全库覆盖: ${JSON.stringify(cov)} | 备份: ${bak}`);
  process.exit(0);
}
console.error('未知命令', cmd); process.exit(1);
