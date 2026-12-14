// BetterFilius — petit serveur sans dépendance :
//  - sert l'application (dossier public/)
//  - POST /api/chat : relaie la conversation vers le CLI `claude` (claude -p, stream-json) et renvoie la réponse en SSE
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 5173;
const PUBLIC = path.join(__dirname, 'public');
const CLAUDE_BIN = process.env.CLAUDE_BIN || 'claude';
// Dossier de travail dédié : les sessions claude sont rangées par dossier, et on évite de charger le CLAUDE.md d'un projet.
const CHAT_CWD = path.join(__dirname, '.claude-chat');
fs.mkdirSync(CHAT_CWD, { recursive: true });
const SYSTEM_PROMPT = fs.readFileSync(path.join(__dirname, 'prompts', 'system.md'), 'utf8');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function readBody(req, limit = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('Requête trop volumineuse')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleChat(req, res) {
  let body;
  try { body = JSON.parse(await readBody(req)); } catch (e) { res.writeHead(400); return res.end(e.message); }
  const { prompt, image, sessionId, model } = body;
  if (!prompt) { res.writeHead(400); return res.end('prompt manquant'); }

  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const send = obj => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose',
    '--include-partial-messages', '--tools', '', '--system-prompt', SYSTEM_PROMPT];
  if (model) args.push('--model', model);
  if (sessionId) args.push('--resume', sessionId);

  const content = [{ type: 'text', text: prompt }];
  if (image && typeof image === 'string') {
    const m = image.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
    if (m) content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
  }

  let child;
  try {
    child = spawn(CLAUDE_BIN, args, { cwd: CHAT_CWD, env: process.env, windowsHide: true });
  } catch (e) {
    send({ type: 'error', message: `Impossible de lancer « ${CLAUDE_BIN} » : ${e.message}` });
    return res.end();
  }

  let finished = false, stderr = '', buf = '';
  child.on('error', e => {
    if (finished) return; finished = true;
    send({ type: 'error', message: `Impossible de lancer « ${CLAUDE_BIN} » (${e.code || e.message}). Le CLI Claude Code est-il installé et dans le PATH ?` });
    res.end();
  });
  child.stderr.on('data', d => { stderr += d; });
  child.stdout.on('data', d => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      let j; try { j = JSON.parse(line); } catch { continue; }
      if (j.type === 'system' && j.subtype === 'init') send({ type: 'session', id: j.session_id, model: j.model });
      else if (j.type === 'stream_event' && j.event?.type === 'content_block_delta' && j.event.delta?.type === 'text_delta') send({ type: 'delta', text: j.event.delta.text });
      else if (j.type === 'result') {
        finished = true;
        send({ type: 'done', sessionId: j.session_id, isError: !!j.is_error, result: j.result, cost: j.total_cost_usd, durationMs: j.duration_ms });
      }
    }
  });
  child.on('close', code => {
    if (!finished) {
      finished = true;
      send({ type: 'error', message: `claude s'est arrêté (code ${code}). ${stderr.trim().slice(-800)}` });
    }
    res.end();
  });
  res.on('close', () => { if (child.exitCode === null) child.kill(); });

  child.stdin.on('error', () => {});
  child.stdin.end(JSON.stringify({ type: 'user', message: { role: 'user', content } }) + '\n');
}

function handleHealth(res) {
  execFile(CLAUDE_BIN, ['--version'], { windowsHide: true, timeout: 15000 }, (err, stdout) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(err ? { ok: false, error: err.message } : { ok: true, version: stdout.trim() }));
  });
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.normalize(path.join(PUBLIC, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Introuvable'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/chat') return handleChat(req, res);
  if (req.method === 'GET' && req.url === '/api/health') return handleHealth(res);
  if (req.method === 'GET') return serveStatic(req, res);
  res.writeHead(405); res.end();
}).listen(PORT, '127.0.0.1', () => {
  console.log(`BetterFilius prêt : http://localhost:${PORT}`);
});
