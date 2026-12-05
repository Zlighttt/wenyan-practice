#!/usr/bin/env node
/**
 * 题库校验：结构、标记、干扰项质量。
 *
 *   node scripts/validate.mjs
 *
 * 发现任何问题时以非 0 退出码结束，可直接用于 CI。
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');

const words = JSON.parse(read('src/data/words.json'));
const patterns = JSON.parse(read('src/data/patterns.json'));

const errors = [];
const warnings = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };

/** 实词题：{} 标记考查词；句式题：整句为考查对象 */
function validateWords(list) {
  list.forEach((q, i) => {
    const at = `实词第 ${i + 1} 题「${q.w}」`;
    check(typeof q.w === 'string' && q.w.length > 0, `${at}：缺少句子 w`);
    check(typeof q.a === 'string' && q.a.length > 0, `${at}：缺少答案 a`);
    check(Array.isArray(q.d) && q.d.length === 3, `${at}：干扰项 d 必须是 3 个`);
    if (!Array.isArray(q.d)) return;
    check(new Set(q.d).size === q.d.length, `${at}：干扰项内部重复`);
    check(!q.d.includes(q.a), `${at}：干扰项与正确答案相同`);
    const marks = q.w.match(/\{[^}]*\}/g) || [];
    check(marks.length === 1, `${at}：应恰好有 1 个 {} 标记，实际 ${marks.length} 个`);
    check(!/[{}]/.test(q.w.replace(/\{[^}]*\}/g, '')), `${at}：存在多余的花括号`);
    q.d.forEach((x) => check(typeof x === 'string' && x.length > 0, `${at}：干扰项为空`));
  });
}

function validatePatterns(list) {
  list.forEach((q, i) => {
    const at = `句式第 ${i + 1} 题「${q.w}」`;
    check(typeof q.w === 'string' && q.w.length > 0, `${at}：缺少句子 w`);
    check(typeof q.a === 'string' && q.a.length > 0, `${at}：缺少答案 a`);
    check(Array.isArray(q.d) && q.d.length === 3, `${at}：干扰项 d 必须是 3 个`);
    if (!Array.isArray(q.d)) return;
    check(new Set(q.d).size === q.d.length, `${at}：干扰项内部重复`);
    check(!q.d.includes(q.a), `${at}：干扰项与正确答案相同`);
    check(!/[{}]/.test(q.w), `${at}：句式题不应带 {} 标记`);
  });
}

validateWords(words);
validatePatterns(patterns);

/** 重复题干检查（同一句 + 同一答案只应出现一次） */
const seen = new Map();
for (const [type, list] of [['实词', words], ['句式', patterns]]) {
  list.forEach((q) => {
    const key = `${type}|${q.w}|${q.a}`;
    if (seen.has(key)) warnings.push(`重复题目：${key}（与前一条相同）`);
    seen.set(key, true);
  });
}

console.log(`题库规模：实词 ${words.length} 题 + 句式 ${patterns.length} 题 = 共 ${words.length + patterns.length} 题`);
if (warnings.length) {
  console.log(`\n警告 ${warnings.length} 条：`);
  warnings.forEach((w) => console.log('  ! ' + w));
}
if (errors.length) {
  console.error(`\n错误 ${errors.length} 条：`);
  errors.forEach((e) => console.error('  ✗ ' + e));
  process.exit(1);
}
console.log('✓ 题库校验通过');
