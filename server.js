// Server HTTP phục vụ Phim Ngắn Giáng Sinh 3D + API Quản trị (/admin) lưu preset.json & tạo link quà tặng
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;
const PRESET_PATH = path.join(ROOT, 'preset.json');
const GIFTS_DIR = path.join(ROOT, 'gifts');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2'
};

const MAX_BODY_BYTES = 40 * 1024 * 1024; // Đủ rộng cho 6 ảnh chất lượng cao 1080px

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate'
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Payload quá lớn'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function writeJsonAtomic(filePath, obj) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function sanitizePayload(body) {
  if (!body || typeof body !== 'object') {
    throw new Error('Dữ liệu không hợp lệ');
  }
  return {
    recipient: String(body.recipient || 'Quynh Anh').slice(0, 60),
    message: String(body.message || 'Merry Christmas').slice(0, 60),
    enablePhotos: body.enablePhotos !== false,
    showPhotoText: body.showPhotoText !== false,
    enableLetter: body.enableLetter !== false,
    showGreeting: body.showGreeting !== false,
    enableCode: body.enableCode !== false,
    autoLoop: Boolean(body.autoLoop),
    letterHeading: String(body.letterHeading || '').slice(0, 100),
    letterBody: String(body.letterBody || '').slice(0, 1500),
    letterSign: String(body.letterSign || '').slice(0, 100),
    memories: Array.isArray(body.memories)
      ? body.memories.slice(0, 6).map((m, idx) => ({
          date: String((m && m.date) || '').slice(0, 40),
          title: String((m && m.title) || '').slice(0, 80),
          caption: String((m && m.caption) || '').slice(0, 240),
          enabled: !m || m.enabled !== false,
          showText: !m || m.showText !== false,
          artTheme: idx,
          photo: m && typeof m.photo === 'string' && m.photo.startsWith('data:image/') ? m.photo : null
        }))
      : [],
    updatedAt: new Date().toISOString()
  };
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(reqUrl.pathname);

  // 1. API kiểm tra trạng thái preset mặc định
  if (req.method === 'GET' && pathname === '/api/preset-status') {
    sendJson(res, 200, { exists: fs.existsSync(PRESET_PATH) });
    return;
  }

  // 2. API lưu cứng cấu hình & bộ ảnh mặc định ("Lưu lại như này")
  if (req.method === 'POST' && pathname === '/api/preset') {
    try {
      const body = await readJsonBody(req);
      const clean = sanitizePayload(body);
      writeJsonAtomic(PRESET_PATH, clean);
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  // 3. API tạo snapshot Link quà tặng riêng để gửi người khác (/gifts/<giftId>.json)
  if (req.method === 'POST' && pathname === '/api/gift') {
    try {
      const body = await readJsonBody(req);
      const clean = sanitizePayload(body);
      const giftId = `noel-${crypto.randomBytes(4).toString('hex')}`;
      writeJsonAtomic(path.join(GIFTS_DIR, `${giftId}.json`), clean);
      // Đồng thời cập nhật preset mặc định
      writeJsonAtomic(PRESET_PATH, clean);
      sendJson(res, 200, { ok: true, giftId });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  // 4. Route SPA cho trang chính và đường dẫn /admin
  if (pathname === '/' || pathname === '/admin' || pathname === '/admin/') {
    pathname = '/index.html';
  }

  const safePath = path.normalize(path.join(ROOT, pathname));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    fs.createReadStream(safePath).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Noel 3D Particle Server dang chay tai http://localhost:${PORT}`);
});
