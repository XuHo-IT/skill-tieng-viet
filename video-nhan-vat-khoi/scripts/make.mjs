#!/usr/bin/env node
// Làm trọn một video: giọng đọc → ảnh soát cảnh → quay MP4.
//   node scripts/make.mjs du-an/<ten>/story.json [--size 1080] [--music nhac.mp3] [--nhanh]
//   --nhanh  quay 720p để xem thử (nhanh gấp ~2 lần)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { parseArgs, ROOT } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const story = args._[0];
if (!story) {
  console.error('Cách dùng: node scripts/make.mjs du-an/<ten>/story.json [--size 1080] [--music nhac.mp3] [--nhanh]');
  process.exit(1);
}
const run = (script, extra = []) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', script), story, ...extra], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
};
const pass = [];
for (const k of ['music', 'musicVolume', 'jobs', 'fps', 'out']) if (args[k] !== undefined) pass.push(`--${k}`, String(args[k]));
console.log('1/3 Giọng đọc');
run('voice.mjs', [...(args.voice ? ['--voice', args.voice] : []), ...(args.rate ? ['--rate', args.rate] : [])]);
console.log('2/3 Ảnh soát cảnh');
run('render.mjs', ['--sheet', '--size', '540']);
console.log('3/3 Quay video');
run('render.mjs', ['--size', args.nhanh ? '720' : String(args.size || 1080), ...pass]);
