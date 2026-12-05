#!/usr/bin/env node
/**
 * 构建脚本：把 src/ 下的模板、题库、第三方库打包成单个可离线运行的 index.html
 *
 *   node scripts/build.mjs          # 生成 dist/index.html
 *   node scripts/build.mjs --check  # 只校验 dist/index.html 是否为最新（CI 用，不写文件）
 *
 * 零依赖，只用 Node 内置模块。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'src');
const OUT_DIR = resolve(ROOT, 'dist');
const OUT_FILE = resolve(OUT_DIR, 'index.html');

const read = (p) => readFileSync(p, 'utf8');

/** 内联进 <script> 前必须转义，避免提前闭合标签 */
const safeInline = (code) => code.replace(/<\/script/gi, '<\\/script');

function build() {
  const template = read(resolve(SRC, 'app.html'));
  const words = JSON.parse(read(resolve(SRC, 'data/words.json')));
  const patterns = JSON.parse(read(resolve(SRC, 'data/patterns.json')));
  const docxLib = read(resolve(SRC, 'vendor/docx.umd.js'));

  for (const marker of ['/*__DATA__*/', '/*__DOCX__*/']) {
    if (!template.includes(marker)) {
      throw new Error(`src/app.html 缺少占位符 ${marker}`);
    }
  }

  const dataCode =
    '/* 题库：由 scripts/build.mjs 从 src/data/*.json 生成，请勿直接修改本文件 */\n' +
    `window.BANK_WORDS = ${JSON.stringify(words)};\n` +
    `window.BANK_PATTERNS = ${JSON.stringify(patterns)};\n`;

  const html = template
    .replace('/*__DATA__*/', () => safeInline(dataCode))
    .replace('/*__DOCX__*/', () => safeInline(docxLib));

  return { html, nWord: words.length, nPattern: patterns.length };
}

const isCheck = process.argv.includes('--check');
const { html, nWord, nPattern } = build();
const size = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(0) + ' KB';

if (isCheck) {
  if (!existsSync(OUT_FILE)) {
    console.error('✗ dist/index.html 不存在，请先运行 npm run build');
    process.exit(1);
  }
  const current = read(OUT_FILE);
  const nojekyll = resolve(OUT_DIR, '.nojekyll');
  if (current !== html || !existsSync(nojekyll)) {
    console.error('✗ dist/index.html 与 src/ 不同步，请重新运行 npm run build 并提交');
    process.exit(1);
  }
  console.log(`✓ dist/index.html 已是最新（实词 ${nWord} 题 + 句式 ${nPattern} 题，${size}）`);
} else {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, html);
  // GitHub Pages 需要 .nojekyll 才会原样发布静态文件
  writeFileSync(resolve(OUT_DIR, '.nojekyll'), '');
  console.log(`✓ 已生成 dist/index.html`);
  console.log(`  实词 ${nWord} 题 + 句式 ${nPattern} 题 = 共 ${nWord + nPattern} 题，${size}`);
}
