#!/usr/bin/env node
// Kiểm tra máy đã đủ đồ nghề chưa.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ffmpegBin, ROOT, serve } from './lib.mjs';

let ok = true;
const say = (good, msg, fix) => {
  console.log(`${good ? '✓' : '✗'} ${msg}`);
  if (!good) { ok = false; if (fix) console.log(`  → ${fix}`); }
};

const major = +process.versions.node.split('.')[0];
say(major >= 18, `Node.js ${process.versions.node}`, 'Cài Node 18 trở lên: https://nodejs.org');

const ff = spawnSync(ffmpegBin(), ['-hide_banner', '-encoders'], { encoding: 'utf8' });
say(ff.status === 0 && /libx264/.test(ff.stdout), 'ffmpeg có libx264', 'Cài ffmpeg (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg) hoặc đặt biến FFMPEG_PATH');

for (const dep of ['three', 'playwright', 'msedge-tts']) say(fs.existsSync(path.join(ROOT, 'node_modules', dep)), `thư viện ${dep}`, 'Chạy: npm run setup');

if (fs.existsSync(path.join(ROOT, 'node_modules', 'playwright'))) {
  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
    const { server, url } = await serve(ROOT);
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    await page.goto(`${url}/engine/player.html`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
    const gl = await page.evaluate(() => document.querySelector('canvas').getContext('webgl2')?.getParameter(0x1f01) || 'không rõ');
    say(true, `Chromium + WebGL (${gl})`);
    if (/swiftshader/i.test(gl)) console.log('  ! Đang dùng WebGL phần mềm — quay vẫn được nhưng chậm. Máy có card đồ họa sẽ nhanh hơn nhiều.');
    await browser.close();
    server.close();
  } catch (e) {
    say(false, `Chromium: ${e.message.split('\n')[0]}`, 'Chạy: npx playwright install chromium');
  }
}
console.log(ok ? '\nSẵn sàng. Thử: node scripts/make.mjs examples/vuot-may/story.json --nhanh' : '\nSửa các mục ✗ ở trên rồi chạy lại: npm run check');
process.exit(ok ? 0 : 1);
