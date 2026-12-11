#!/usr/bin/env node
/**
 * Theo dõi hằng ngày (chạy bằng .github/workflows/theo-doi.yml, hoặc tay: `GITHUB_TOKEN=... node scripts/theo-doi.mjs`).
 *
 *  1. CAP-NHAT.md — mỗi skill trong repo so với bản gốc: bản gốc có đổi file của skill đó kể từ commit đã dịch không.
 *     Skill nào đổi được ghi vào data/da-doi.json để workflow mở issue "dịch lại".
 *  2. TRENDING.md — repo skill/agent đang lên, CHỈ các chủ đề hợp với MMOwithAI (video, nội dung, marketing, SEO,
 *     bán hàng, affiliate, prompt ảnh, tự động hoá) và CHỈ giấy phép mở (MIT, Apache-2.0, BSD, ISC, CC0, CC-BY).
 *     Xếp theo số sao tăng trong 7 ngày (lịch sử sao lưu ở data/sao.json), giống kiểu "momentum" của các trang trending.
 *
 * Không dùng thư viện ngoài. Cần Node 20+ và một GITHUB_TOKEN (token mặc định của Actions là đủ).
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const TODAY = new Date().toISOString().slice(0, 10);

const OPEN_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'CC-BY-4.0', 'Unlicense', '0BSD']);

/**
 * Chủ đề hợp với MMOwithAI. Mỗi dòng là một truy vấn GitHub search; nhãn hiện trong bảng.
 * Thêm/bớt ở đây là đổi phạm vi theo dõi.
 */
const TOPICS = [
  { label: 'Skill cho agent', q: 'topic:agent-skills' },
  { label: 'Skill cho agent', q: 'topic:claude-skills' },
  { label: 'Skill cho agent', q: '"SKILL.md" claude skills in:readme,description' },
  { label: 'Video AI', q: 'ai video generator agent in:description,readme' },
  { label: 'Video AI', q: 'short video tiktok reels automation in:description' },
  { label: 'Nội dung & mạng xã hội', q: 'social media content agent in:description' },
  { label: 'Marketing & SEO', q: 'marketing skills agent in:description' },
  { label: 'Marketing & SEO', q: 'seo agent llm in:description' },
  { label: 'Bán hàng & affiliate', q: 'ecommerce affiliate ai agent in:description' },
  { label: 'Prompt ảnh/video', q: 'image prompts nano banana OR veo OR midjourney in:description' },
  { label: 'MCP', q: 'topic:mcp-server marketing OR video OR social' },
];

/**
 * Một repo chỉ được vào bảng khi mô tả hoặc topic có ít nhất một từ khoá MMO. Truy vấn tìm kiếm rộng
 * ("skill cho agent") kéo về cả công cụ lập trình chung; lớp lọc này giữ bảng đúng chủ đề MMOwithAI.
 */
const MMO_WORDS =
  /\b(video|shorts?|reels?|tiktok|youtube|podcast|clip|subtitle|caption|voice|tts|avatar|content|social|post|instagram|facebook|threads|twitter|linkedin|marketing|seo|ads?|advertis|copywrit|brand|growth|newsletter|email|ecommerce|e-commerce|shop|shopify|amazon|affiliate|sales|lead|crm|image|photo|illustration|thumbnail|design|canva|midjourney|veo|sora|flux|prompt|creator|influencer|ugc|media|music|animation|motion|storytell|writing|blog)\b/i;

function isMmo(r) {
  return MMO_WORDS.test(`${r.description ?? ''} ${(r.topics ?? []).join(' ')}`);
}

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'skill-tieng-viet-theo-doi',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : fallback);
const ago = (iso) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days <= 0 ? 'hôm nay' : `${days} ngày trước`;
};
const num = (n) => new Intl.NumberFormat('vi-VN').format(n);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- 1. skill trong repo
async function checkSkills() {
  const rows = [];
  const changed = [];
  const dirs = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(ROOT, d.name, 'free.json')));
  for (const d of dirs) {
    const meta = JSON.parse(readFileSync(join(ROOT, d.name, 'free.json'), 'utf8'));
    const m = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/tree\/([0-9a-f]{7,40})\/(.+)$/.exec(meta.sourceUrl ?? '');
    if (!m && !meta.sourceUrl && meta.author === 'MMOwithAI') {
      // Skill MMOwithAI tự viết: không có bản gốc để so.
      rows.push({ skill: d.name, title: meta.title, note: 'MMOwithAI tự viết, không có bản gốc để theo dõi' });
      continue;
    }
    if (!m) {
      rows.push({ skill: d.name, title: meta.title, note: 'free.json thiếu sourceUrl dạng .../tree/<commit>/<path>' });
      continue;
    }
    const [, owner, repo, pinned, path] = m;
    try {
      const info = await gh(`/repos/${owner}/${repo}`);
      const cmp = await gh(`/repos/${owner}/${repo}/compare/${pinned}...${info.default_branch}`);
      const files = (cmp.files ?? []).filter((f) => f.filename === path || f.filename.startsWith(`${path}/`));
      const [last] = await gh(`/repos/${owner}/${repo}/commits?path=${encodeURIComponent(path)}&per_page=1`);
      const lastDate = last?.commit?.committer?.date ?? info.pushed_at;
      if (files.length) changed.push({ skill: d.name, repo: `${owner}/${repo}`, path, pinned, head: cmp.commits?.at(-1)?.sha ?? info.default_branch, files: files.map((f) => f.filename) });
      rows.push({
        skill: d.name,
        title: meta.title,
        source: `[${owner}/${repo}](https://github.com/${owner}/${repo}/tree/${info.default_branch}/${path})`,
        stars: info.stargazers_count,
        upstream: lastDate,
        pinned: pinned.slice(0, 7),
        status: files.length ? `bản gốc đổi ${files.length} file — cần dịch lại` : 'mới nhất',
      });
    } catch (err) {
      rows.push({ skill: d.name, title: meta.title, note: `không đọc được bản gốc (${err.message})` });
    }
    await sleep(300);
  }

  const lines = [
    '# Tình trạng cập nhật',
    '',
    `Tự động kiểm hằng ngày bằng GitHub Actions. Lần kiểm gần nhất: **${TODAY}**.`,
    '',
    '"Mới nhất" nghĩa là bản gốc chưa đổi file nào của skill đó kể từ commit đã dịch. Skill nào bản gốc đã đổi sẽ có issue "dịch lại" tự mở.',
    '',
    '| Skill | Tên tiếng Việt | Bản gốc | ⭐ bản gốc | Bản gốc sửa lần cuối | Dịch theo commit | Trạng thái |',
    '|---|---|---|---:|---|---|---|',
    ...rows.map((r) =>
      r.note
        ? `| \`${r.skill}\` | ${cell(r.title)} | | | | | ${cell(r.note)} |`
        : `| \`${r.skill}\` | ${cell(r.title)} | ${r.source} | ${num(r.stars)} | ${ago(r.upstream)} | \`${r.pinned}\` | ${r.status} |`
    ),
    '',
  ];
  writeFileSync(join(ROOT, 'CAP-NHAT.md'), lines.join('\n'));
  mkdirSync(join(ROOT, 'data'), { recursive: true });
  writeFileSync(join(ROOT, 'data', 'da-doi.json'), `${JSON.stringify(changed, null, 2)}\n`);
  return changed;
}

// ---------------------------------------------------------------- 2. trending hợp MMOwithAI
async function trending() {
  const since = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
  const found = new Map();
  for (const t of TOPICS) {
    const q = encodeURIComponent(`${t.q} pushed:>${since} stars:>=30 archived:false`);
    try {
      const res = await gh(`/search/repositories?q=${q}&sort=stars&order=desc&per_page=50`);
      for (const r of res.items ?? []) {
        const license = r.license?.spdx_id;
        if (!OPEN_LICENSES.has(license) || !isMmo(r)) continue;
        const prev = found.get(r.full_name);
        found.set(r.full_name, {
          name: r.full_name,
          url: r.html_url,
          desc: r.description ?? '',
          stars: r.stargazers_count,
          pushed: r.pushed_at,
          created: r.created_at,
          license,
          labels: new Set([...(prev?.labels ?? []), t.label]),
        });
      }
    } catch (err) {
      console.error(`[trending] ${t.q}: ${err.message}`);
    }
    await sleep(2500); // search API: 30 truy vấn/phút
  }

  // Lịch sử sao: giữ 35 ngày, mỗi ngày một số.
  const histPath = join(ROOT, 'data', 'sao.json');
  const hist = readJson(histPath, {});
  const cutoff = new Date(Date.now() - 35 * 86_400_000).toISOString().slice(0, 10);
  for (const r of found.values()) {
    const h = (hist[r.name] ?? []).filter((p) => p.d >= cutoff && p.d !== TODAY);
    h.push({ d: TODAY, s: r.stars });
    hist[r.name] = h;
  }
  for (const name of Object.keys(hist)) {
    hist[name] = hist[name].filter((p) => p.d >= cutoff);
    if (!hist[name].length) delete hist[name];
  }
  writeFileSync(histPath, `${JSON.stringify(hist, null, 0)}\n`);

  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
  const list = [...found.values()].map((r) => {
    const h = hist[r.name] ?? [];
    const base = h.filter((p) => p.d <= weekAgo).at(-1) ?? h[0];
    const delta = base && base.d !== TODAY ? r.stars - base.s : null;
    // Chưa đủ lịch sử: ước "đà" bằng sao chia số ngày tuổi (repo mới nổi nhanh vẫn lên đầu).
    const ageDays = Math.max(1, (Date.now() - new Date(r.created).getTime()) / 86_400_000);
    return { ...r, delta, score: delta ?? (r.stars / ageDays) * 7 };
  });
  list.sort((a, b) => b.score - a.score);
  const top = list.slice(0, 40);

  const lines = [
    '# Đang lên tuần này',
    '',
    `Repo skill / agent / công cụ AI đang tăng sao nhanh, **chỉ các chủ đề hợp với MMOwithAI** (video AI, nội dung & mạng xã hội, marketing & SEO, bán hàng & affiliate, prompt ảnh/video, MCP) và **chỉ giấy phép mở**. Cập nhật tự động hằng ngày. Lần cập nhật gần nhất: **${TODAY}**.`,
    '',
    '"+7 ngày" là số sao tăng trong tuần; dấu ~ là ước lượng khi chưa đủ một tuần lịch sử. Có tên ở đây không có nghĩa là đã kiểm chất lượng hay đã dịch: các skill đã dịch nằm ở [README](README.md).',
    '',
    '| # | Repo | Mô tả | Chủ đề | ⭐ | +7 ngày | Cập nhật | Giấy phép |',
    '|---:|---|---|---|---:|---:|---|---|',
    ...top.map(
      (r, i) =>
        `| ${i + 1} | [${r.name}](${r.url}) | ${cell(r.desc).slice(0, 140)} | ${[...r.labels].join(', ')} | ${num(r.stars)} | ${r.delta === null ? `~${num(Math.round(r.score))}` : `+${num(r.delta)}`} | ${ago(r.pushed)} | ${r.license} |`
    ),
    '',
    'Muốn đề xuất một repo để dịch? Mở issue kèm link repo.',
    '',
  ];
  writeFileSync(join(ROOT, 'TRENDING.md'), lines.join('\n'));
  return top.length;
}

const changed = await checkSkills();
const n = await trending();
console.log(`skill bản gốc đã đổi: ${changed.length}; trending: ${n} repo`);
