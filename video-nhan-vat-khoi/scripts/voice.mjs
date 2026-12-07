#!/usr/bin/env node
// Giọng đọc + mốc thời gian.
//   node scripts/voice.mjs du-an/<ten>/story.json
// Đọc từng câu `say` bằng giọng TTS (Edge, miễn phí), lấy mốc thời gian từng chữ,
// rồi ghi build/timeline.json (độ dài mỗi cảnh, phụ đề) và build/voice.wav.
// Cần mạng Internet (dịch vụ đọc của Microsoft Edge). Câu nào đã đọc thì lưu lại, chạy lại không tốn thêm.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { parseArgs, runFfmpeg, probeDuration, ffmpegBin } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const storyPath = args._[0];
if (!storyPath) {
  console.error('Cách dùng: node scripts/voice.mjs du-an/<ten>/story.json [--voice vi-VN-NamMinhNeural] [--rate +8%]');
  process.exit(1);
}
const story = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
const dir = path.dirname(storyPath);
const build = path.join(dir, 'build');
const vdir = path.join(build, 'voice');
fs.mkdirSync(vdir, { recursive: true });

const voice = args.voice || story.voice || 'vi-VN-NamMinhNeural';
const rate = args.rate || story.rate || '+8%';
const pitch = story.pitch || '+0Hz';
const LEAD = story.lead ?? 0.08; // seconds of air before each line
const TAIL = story.tail ?? 0.22; // after the last word

async function tts(text, file, boundaries = true) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');
  const t = new MsEdgeTTS();
  await t.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: boundaries });
  const tmp = fs.mkdtempSync(path.join(vdir, '.tmp-'));
  const { audioFilePath, metadataFilePath } = await t.toFile(tmp, text, { rate, pitch });
  fs.renameSync(audioFilePath, file);
  const meta = boundaries ? JSON.parse(fs.readFileSync(metadataFilePath, 'utf8')) : null;
  fs.rmSync(tmp, { recursive: true, force: true });
  t.close?.();
  if (!boundaries) return estimateWords(text, file);
  const words = meta.Metadata.filter((m) => m.Type === 'WordBoundary').map((m) => ({
    text: m.Data.text.Text,
    start: m.Data.Offset / 1e7,
    end: (m.Data.Offset + m.Data.Duration) / 1e7,
  }));
  return words;
}

// When the service gives audio but no word marks: find where speech starts and
// ends, then share that span between the words by length. Vietnamese words are
// single syllables, so this lands close enough for 1–3 word captions.
function estimateWords(text, file) {
  const r = spawnSync(ffmpegBin(), ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], { encoding: 'utf8' });
  const total = probeDuration(file);
  const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const starts = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const a = ends.length && starts[0] < 0.05 ? ends[0] : 0.05;
  const b = starts.length && starts[starts.length - 1] > a ? starts[starts.length - 1] : total;
  const tokens = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const weight = (w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2 + (/[,.!?…;:]$/.test(w) ? 3 : 0);
  const sum = tokens.reduce((s, w) => s + weight(w), 0);
  let t = a;
  return tokens.map((w) => {
    const len = ((b - a) * weight(w)) / sum;
    const out = { text: w.replace(/[^\p{L}\p{N}]/gu, ''), start: t, end: t + len * 0.85, estimated: true };
    t += len;
    return out;
  });
}

// Split TTS words back onto the written line so captions keep punctuation and quotes.
function attachPunctuation(say, words) {
  const tokens = say.split(/\s+/).filter(Boolean);
  const bare = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  let ti = 0;
  return words.map((w) => {
    const target = bare(w.text);
    let shown = w.text;
    for (let k = ti; k < Math.min(tokens.length, ti + 4); k++) {
      if (bare(tokens[k]) === target) {
        shown = tokens[k];
        ti = k + 1;
        break;
      }
    }
    return { ...w, shown };
  });
}

function chunkWords(words, { maxWords = 3, maxChars = 15 } = {}) {
  const chunks = [];
  let cur = [];
  const len = (arr) => arr.map((w) => w.shown).join(' ').length;
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || len([...cur, w]) > maxChars)) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.,!?…:;"”]$/.test(w.shown)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

const shotsOut = [];
const captions = [];
const audioParts = [];
let t = 0;
const capOpts = { maxWords: story.captionWords || 3, maxChars: story.captionChars || 15 };

for (const [i, shot] of story.shots.entries()) {
  const n = String(i + 1).padStart(2, '0');
  let dur = shot.dur || 2;
  let words = [];
  if (shot.say) {
    const hash = crypto.createHash('sha1').update(`${voice}|${rate}|${pitch}|${shot.say}`).digest('hex').slice(0, 10);
    const mp3 = path.join(vdir, `${n}-${hash}.mp3`);
    const wj = mp3.replace(/\.mp3$/, '.json');
    if (fs.existsSync(mp3) && fs.existsSync(wj)) words = JSON.parse(fs.readFileSync(wj, 'utf8'));
    else {
      // the free service drops some requests: retry, then fall back to audio
      // without word marks (timings estimated)
      for (let attempt = 1; ; attempt++) {
        try {
          words = await tts(shot.say, mp3, attempt <= 5);
          if (attempt > 5) console.log(`  câu ${n}: mốc chữ ước lượng`);
          break;
        } catch (e) {
          if (attempt >= 14) throw new Error(`Không đọc được câu ${n} (dịch vụ giọng đọc đang lỗi, thử lại sau): ${e.message || e}`);
          await new Promise((r) => setTimeout(r, 800 + 400 * attempt));
        }
      }
      fs.writeFileSync(wj, JSON.stringify(words));
    }
    if (!words.length) throw new Error(`Câu ${n} không có mốc chữ — thử lại.`);
    words = attachPunctuation(shot.say, words);
    const first = words[0].start;
    const last = words[words.length - 1].end;
    const cut = Math.max(0, first - LEAD);
    dur = Math.max(shot.minDur || 0.9, last - cut + TAIL + (shot.pause || 0));
    audioParts.push({ file: mp3, at: t, trim: cut, len: dur });
    words = words.map((w) => ({ ...w, start: w.start - cut + t, end: w.end - cut + t }));
    const em = (shot.em || []).map((s) => s.toLowerCase());
    for (const ch of chunkWords(words, capOpts)) {
      captions.push({
        start: ch[0].start,
        words: ch.map((w) => ({ text: w.shown, em: em.some((e) => w.shown.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').includes(e)) })),
      });
    }
  }
  // cuts: several camera angles inside one line, switching at word boundaries
  const parts = shot.cuts?.length ? shot.cuts : [{}];
  const bounds = [t];
  for (let k = 1; k < parts.length; k++) {
    const target = t + (dur * k) / parts.length;
    const w = words.reduce((best, w) => (Math.abs(w.start - target) < Math.abs(best - target) ? w.start : best), target);
    bounds.push(Math.max(bounds[k - 1] + 0.4, w - 0.04));
  }
  bounds.push(t + dur);
  parts.forEach((cut, k) => {
    const { cuts, ...base } = shot;
    const merged = { ...base, ...cut, actors: cut.actors || base.actors };
    const start = bounds[k];
    const len = bounds[k + 1] - start;
    // a 3D word appears when the narrator says it
    let wordAt = merged.wordAt;
    if (merged.word && wordAt === undefined) {
      const wt = (typeof merged.word === 'string' ? merged.word : merged.word.text).split(/\s|\n/)[0].toLowerCase();
      const hit = words.find((w) => w.start >= start - 0.05 && w.shown.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === wt.replace(/[^\p{L}\p{N}]/gu, ''));
      wordAt = hit ? Math.max(0, hit.start - start - 0.05) : 0.12;
    }
    shotsOut.push({ ...merged, start, dur: len, wordAt, line: i + 1 });
  });
  t += dur;
}
// caption end = next caption start, capped at its shot end
for (let k = 0; k < captions.length; k++) {
  const next = captions[k + 1]?.start ?? t;
  captions[k].end = Math.min(next, captions[k].start + 2.4);
}
const duration = +t.toFixed(3);

// one voice track, each line placed at its start
const wav = path.join(build, 'voice.wav');
if (audioParts.length) {
  const inputs = audioParts.flatMap((p) => ['-i', p.file]);
  const filters = audioParts.map((p, k) => `[${k}:a]atrim=start=${p.trim.toFixed(3)}:duration=${p.len.toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000,adelay=${Math.round(p.at * 1000)}:all=1[a${k}]`);
  const mix = `${audioParts.map((_, k) => `[a${k}]`).join('')}amix=inputs=${audioParts.length}:normalize=0:duration=longest,apad=whole_dur=${duration},atrim=0:${duration}[out]`;
  // ffmpeg's command line gets long: write the graph to a file
  const graph = path.join(build, 'voice.filter');
  fs.writeFileSync(graph, [...filters, mix].join(';\n'));
  await runFfmpeg([...inputs, '-filter_complex_script', graph, '-map', '[out]', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
}

const timeline = { title: story.title, cast: story.cast, time: story.time, snow: story.snow, music: story.music, duration, shots: shotsOut, captions };
fs.writeFileSync(path.join(build, 'timeline.json'), JSON.stringify(timeline, null, 1));
console.log(`✓ ${story.shots.length} câu → ${shotsOut.length} cảnh, dài ${duration.toFixed(1)}s (giọng ${voice}, tốc độ ${rate})`);
if (audioParts.length) console.log(`✓ ${wav} (${probeDuration(wav).toFixed(1)}s)`);
