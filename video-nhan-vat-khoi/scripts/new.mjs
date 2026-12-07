#!/usr/bin/env node
// Tạo dự án mới từ mẫu.
//   node scripts/new.mjs "Tên câu chuyện" [--mau tet-khong-cui]
// → du-an/<ten>/story.json (chép từ templates/story.mau.json hoặc từ một ví dụ)
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, slugify, ROOT } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const title = args._.join(' ').trim();
if (!title) {
  console.error('Cách dùng: node scripts/new.mjs "Tên câu chuyện" [--mau tet-khong-cui|kiem-tra-15-phut|hanh-lang-phong-50|vuot-may]');
  process.exit(1);
}
const slug = slugify(title);
const dir = path.join(ROOT, 'du-an', slug);
const file = path.join(dir, 'story.json');
if (fs.existsSync(file) && !args.force) {
  console.error(`Đã có ${path.relative(ROOT, file)} — thêm --force để ghi đè.`);
  process.exit(1);
}
const src = args.mau ? path.join(ROOT, 'examples', args.mau, 'story.json') : path.join(ROOT, 'templates', 'story.mau.json');
if (!fs.existsSync(src)) {
  console.error(`Không có mẫu ${args.mau}. Xem thư mục examples/.`);
  process.exit(1);
}
const story = JSON.parse(fs.readFileSync(src, 'utf8'));
story.title = title;
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, JSON.stringify(story, null, 2) + '\n');
console.log(`✓ ${path.relative(ROOT, file)}`);
console.log(`  Sửa kịch bản rồi chạy: node scripts/make.mjs ${path.relative(ROOT, file).replace(/\\/g, '/')}`);
