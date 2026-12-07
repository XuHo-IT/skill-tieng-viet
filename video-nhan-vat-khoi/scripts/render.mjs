#!/usr/bin/env node
// Quay video từ build/timeline.json.
//   node scripts/render.mjs du-an/<ten>/story.json [--size 1080] [--fps 30] [--jobs 2]
//        [--from 0 --to 5]      quay thử một đoạn
//        [--still 3.2]          chỉ chụp 1 khung hình tại giây 3.2 (xem nhanh)
//        [--music nhac.mp3]     nhạc nền (tự hạ nhỏ dưới giọng đọc)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { parseArgs, runFfmpeg, ffmpegBin, serve, ROOT, probeDuration } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), { size: '1080', fps: '30', jobs: '2', crf: '19', quality: '92' });
const storyPath = args._[0];
if (!storyPath) {
  console.error('Cách dùng: node scripts/render.mjs du-an/<ten>/story.json [--size 1080] [--jobs 2] [--still 3.2]');
  process.exit(1);
}
const dir = path.dirname(path.resolve(storyPath));
const build = path.join(dir, 'build');
const tlPath = path.join(build, 'timeline.json');
if (!fs.existsSync(tlPath)) {
  console.error('Chưa có build/timeline.json — chạy trước: node scripts/voice.mjs ' + storyPath);
  process.exit(1);
}
const timeline = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const fps = +args.fps;
const size = +args.size;
const W = 540, H = 960;
const scale = size / W;

const { chromium } = await import('playwright');
const { server, url } = await serve(ROOT);

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  page.on('pageerror', (e) => console.error('  lỗi trang:', e.message));
  await page.goto(`${url}/engine/player.html`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  const info = await page.evaluate((tl) => window.__load(tl), timeline);
  return { page, info };
}

const launchArgs = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=default', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ channel: 'chromium', args: launchArgs }).catch(() => chromium.launch({ args: launchArgs }));

try {
  if (args.sheet) {
    // one frame from the middle of every shot, tiled — quick visual check
    const { page } = await openPage(browser);
    const dirS = path.join(build, 'sheet');
    fs.rmSync(dirS, { recursive: true, force: true });
    fs.mkdirSync(dirS, { recursive: true });
    for (const [k, s] of timeline.shots.entries()) {
      await page.evaluate((t) => window.__frame(t), s.start + s.dur * 0.6);
      await page.screenshot({ path: path.join(dirS, `${String(k).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    const cols = Math.min(8, timeline.shots.length);
    const out = args.out || path.join(build, 'contact-sheet.jpg');
    await runFfmpeg(['-framerate', '1', '-i', path.join(dirS, '%03d.jpg'), '-vf', `scale=240:-2,tile=${cols}x${Math.ceil(timeline.shots.length / cols)}:padding=4:color=black`, '-frames:v', '1', out]);
    console.log(`✓ ${out} (${timeline.shots.length} cảnh)`);
  } else if (args.still !== undefined) {
    const { page, info } = await openPage(browser);
    const ts = String(args.still).split(',').map(Number);
    for (const t of ts) {
      await page.evaluate((t) => window.__frame(t), t);
      const out = args.out && ts.length === 1 ? args.out : path.join(build, `still-${t.toFixed(2)}.jpg`);
      await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
      console.log(`✓ ${out}`);
    }
    console.log(`  (${info.gl})`);
  } else {
    const from = +(args.from ?? 0);
    const to = Math.min(+(args.to ?? timeline.duration), timeline.duration);
    const total = Math.round((to - from) * fps);
    const jobs = Math.max(1, Math.min(+args.jobs, Math.ceil(total / (fps * 2))));
    const per = Math.ceil(total / jobs);
    const segDir = path.join(build, 'seg');
    fs.mkdirSync(segDir, { recursive: true });
    let done = 0;
    const t0 = Date.now();
    const tick = setInterval(() => {
      const el = (Date.now() - t0) / 1000;
      const eta = done ? (el / done) * (total - done) : 0;
      process.stdout.write(`\r  ${done}/${total} khung · ${(done / Math.max(el, 0.1)).toFixed(1)} khung/s · còn ~${Math.round(eta)}s   `);
    }, 1000);
    const segs = await Promise.all(
      Array.from({ length: jobs }, async (_, j) => {
        const a = j * per;
        const b = Math.min(total, a + per);
        const seg = path.join(segDir, `seg-${String(j).padStart(2, '0')}.mp4`);
        if (a >= b) return null;
        const { page, info } = await openPage(browser);
        if (j === 0) console.log(`  WebGL: ${info.gl} · ${jobs} luồng · ${size}x${Math.round(size * 16 / 9)} @${fps}fps`);
        const ff = spawn(ffmpegBin(), ['-hide_banner', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', args.crf, '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
        const closed = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg lỗi khi ghép khung')))));
        for (let n = a; n < b; n++) {
          const t = from + n / fps;
          await page.evaluate((t) => window.__frame(t), t);
          const buf = await page.screenshot({ type: 'jpeg', quality: +args.quality });
          if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
          done++;
        }
        ff.stdin.end();
        await closed;
        await page.close();
        return seg;
      })
    );
    clearInterval(tick);
    process.stdout.write('\n');
    const list = path.join(segDir, 'list.txt');
    fs.writeFileSync(list, segs.filter(Boolean).map((s) => `file '${s.replace(/\\/g, '/')}'`).join('\n'));
    const silent = path.join(build, 'video-silent.mp4');
    await runFfmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);

    // audio: voice (+ music ducked under it)
    const voice = path.join(build, 'voice.wav');
    const outName = args.out || path.join(dir, 'out', `${path.basename(dir)}${args.from || args.to ? `-${from}-${to}` : ''}.mp4`);
    fs.mkdirSync(path.dirname(outName), { recursive: true });
    const music = args.music || timeline.music;
    const musicPath = music && (path.isAbsolute(music) ? music : path.resolve(dir, music));
    const inputs = ['-i', silent];
    const len = (to - from).toFixed(3);
    const hasVoice = fs.existsSync(voice);
    const hasMusic = musicPath && fs.existsSync(musicPath);
    if (hasVoice) inputs.push('-ss', String(from), '-t', len, '-i', voice);
    if (hasMusic) inputs.push('-stream_loop', '-1', '-i', musicPath);
    const mv = args.musicVolume || timeline.musicVolume || 0.16;
    let filter;
    if (hasVoice && hasMusic) {
      // music ducks under the voice
      filter = `[1:a]aresample=48000,asplit[v][vs];[2:a]aresample=48000,volume=${mv},atrim=0:${len}[m];[m][vs]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=450[md];[md][v]amix=inputs=2:normalize=0,atrim=0:${len}[a]`;
    } else if (hasVoice) filter = `[1:a]aresample=48000,apad,atrim=0:${len}[a]`;
    else if (hasMusic) filter = `[1:a]aresample=48000,volume=${mv},atrim=0:${len}[a]`;
    else {
      inputs.push('-f', 'lavfi', '-t', len, '-i', 'anullsrc=r=48000:cl=stereo');
      filter = `[1:a]anull[a]`;
    }
    await runFfmpeg([...inputs, '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '160k', '-c:v', 'copy', '-movflags', '+faststart', outName]);
    console.log(`✓ ${outName} (${probeDuration(outName).toFixed(1)}s, ${((Date.now() - t0) / 1000).toFixed(0)}s quay)`);
    fs.rmSync(segDir, { recursive: true, force: true });
  }
} finally {
  await browser.close();
  server.close();
}
