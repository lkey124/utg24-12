/**
 * Phim Ngắn Giáng Sinh Kỷ Niệm 3D (Three.js + ACESFilmic + UnrealBloomPass + GSAP Cinema Director)
 *
 * Kịch bản tương tác tối giản như một bộ phim 3D:
 * - Mở đầu: HỘP QUÀ NGỌC TRAI NƠ LỤA CỠ LỚN (~45% chiều cao khung hình) lơ lửng lấp lánh giữa trời sao,
 *   đứng yên nhịp thở chờ người nhận chạm mở.
 * - Khi người nhận bấm mở hộp quà (1 chạm duy nhất):
 *   + Tự động mở khóa âm thanh hộp nhạc Giáng Sinh dịu êm.
 *   + Cảnh 1 & 2: Nắp hộp bay xoay 3D hóa bụi sao -> Luồng sáng sao chổi phóng ra chạy xoắn ốc từ gốc lên ngọn,
 *     quét tới đâu hiện hình cây thông 24.200 hạt, dải ruy-băng hồng, trái tim và 6 viên pha lê vàng tới đó.
 *   + Cảnh 3: Camera điện ảnh dịch khung mượt mà, lần lượt 6 Khung ảnh Kỷ niệm 3D tự bay từ 6 viên pha lê ra
 *     không gian 3D bên cạnh tán thông, được quét hiện hình bởi tia sáng vàng-hồng kèm phụ đề nổi không khung hộp.
 *   + Cảnh 4: Cao trào mưa sao băng hồng-vàng xẹt ngang bầu trời đêm và từng đoạn lời thư tâm tình hiện lên giữa trời sao.
 *   + Cảnh 5: Khung kết toàn cảnh cây thông lấp lánh dưới tuyết rơi cùng chữ chúc Merry Christmas · To: ...
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gsap } from 'gsap';

// ============================================================================
// 1. DỮ LIỆU KỶ NIỆM, TRANH MINH HỌA SAO ĐÊM & LƯU TRỮ LOCALSTORAGE
// ============================================================================
const STORAGE_KEY = 'noel_3d_memories_v2';
const urlParams = new URLSearchParams(window.location.search);

function getDefaultMemories() {
  return [
    {
      date: '14.02.2026',
      title: 'Ngày đầu tiên gặp gỡ',
      caption: 'Giữa phố đông ánh đèn vàng, khoảnh khắc ánh mắt chạm nhau làm cả mùa đông bỗng trở nên thật dịu dàng.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 0
    },
    {
      date: '22.04.2026',
      title: 'Chuyến đi xa đầu tiên',
      caption: 'Ngồi cạnh nhau nghe list nhạc quen, nhìn hoàng hôn nhuộm hồng cả bầu trời phía cuối con đường.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 1
    },
    {
      date: '18.07.2026',
      title: 'Cơn mưa mùa hạ',
      caption: 'Trú mưa dưới hiên quán nhỏ, hai ly trà nóng và những câu chuyện tưởng như chẳng bao giờ có điểm dừng.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 2
    },
    {
      date: '05.10.2026',
      title: 'Đêm đầy sao bên nhau',
      caption: 'Ngước nhìn bầu trời đêm tĩnh lặng, thầm ước mọi mùa lễ hội sau này đều có hình bóng của nhau.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 3
    },
    {
      date: '20.11.2026',
      title: 'Góc quán quen ngày gió lạnh',
      caption: 'Bàn tay đan nhẹ sưởi ấm giữa tiết trời se lạnh, bình yên đến mức muốn thời gian trôi thật chậm.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 4
    },
    {
      date: '24.12.2026',
      title: 'Đêm Giáng Sinh của chúng mình',
      caption: 'Cây thông ánh sáng này dành riêng tặng người thương — cảm ơn vì đã là điều ấm áp nhất trong năm qua.',
      photo: null,
      enabled: true,
      showText: true,
      artTheme: 5
    }
  ];
}

function getDefaultConfig(recipientFromUrl, msgFromUrl) {
  const recipient = recipientFromUrl || 'Quynh Anh';
  return {
    recipient,
    message: msgFromUrl || 'Merry Christmas',
    enablePhotos: true,
    showPhotoText: true,
    enableLetter: true,
    showGreeting: true,
    enableCode: true,
    autoLoop: false,
    letterHeading: `Gửi ${recipient} thương mến,`,
    letterBody:
      'Giữa hàng vạn vì sao của đêm Giáng Sinh, anh đã gom những hạt ánh sáng đẹp nhất để dựng nên cây thông nhỏ này dành riêng cho em.\n\nMỗi viên pha lê lấp lánh trên tán cây cất giữ một mảnh ký ức dịu dàng mà mình đã đi qua cùng nhau.\n\nChúc em một mùa Giáng Sinh thật ấm áp, bình yên và mong rằng thật nhiều mùa đông về sau nữa, chúng mình vẫn luôn nắm tay nhau như thế.',
    letterSign: 'Thương gửi ngàn điều ước ✦',
    memories: getDefaultMemories()
  };
}

function applyUrlFeatureOverrides(cfg) {
  if (urlParams.has('photos')) cfg.enablePhotos = urlParams.get('photos') !== '0';
  if (urlParams.has('ptext')) cfg.showPhotoText = urlParams.get('ptext') !== '0';
  if (urlParams.has('letter')) cfg.enableLetter = urlParams.get('letter') !== '0';
  if (urlParams.has('greet')) cfg.showGreeting = urlParams.get('greet') !== '0';
  if (urlParams.has('code')) cfg.enableCode = urlParams.get('code') !== '0';
  return cfg;
}

function loadSavedState() {
  const urlTo = (urlParams.get('to') || '').trim();
  const urlMsg = (urlParams.get('msg') || '').trim();
  const defaults = applyUrlFeatureOverrides(getDefaultConfig(urlTo, urlMsg));

  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('noel_3d_memories_v1');
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const merged = {
      ...defaults,
      ...parsed,
      memories: Array.isArray(parsed.memories) && parsed.memories.length === 6
        ? parsed.memories.map((m, idx) => ({
            ...defaults.memories[idx],
            ...m,
            enabled: m.enabled !== false,
            showText: m.showText !== false,
            artTheme: idx
          }))
        : defaults.memories
    };
    if (urlTo) {
      merged.recipient = urlTo;
      if (!parsed.letterHeading || parsed.letterHeading.includes(parsed.recipient || '')) {
        merged.letterHeading = `Gửi ${urlTo} thương mến,`;
      }
    }
    if (urlMsg) merged.message = urlMsg;
    return applyUrlFeatureOverrides(merged);
  } catch {
    return defaults;
  }
}

// Kho lưu trữ IndexedDB dung lượng lớn dành riêng cho 6 ảnh kỷ niệm nét cao (tránh lỗi tràn 5MB của localStorage!)
let photosDbPromise = null;
function openPhotosDB() {
  if (photosDbPromise) return photosDbPromise;
  photosDbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      photosDbPromise = null;
      reject(new Error('No IndexedDB'));
      return;
    }
    const req = indexedDB.open('noel_3d_photos_db', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('photos')) {
        db.createObjectStore('photos');
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        photosDbPromise = null;
      };
      db.onclose = () => {
        photosDbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      photosDbPromise = null;
      reject(req.error);
    };
  });
  return photosDbPromise;
}

async function savePhotosToIndexedDB(memoriesList) {
  const db = await openPhotosDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    const store = tx.objectStore('photos');
    for (let i = 0; i < 6; i++) {
      const photoVal = memoriesList[i] && memoriesList[i].photo ? memoriesList[i].photo : null;
      store.put(photoVal, `slot_${i}`);
    }
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function loadPhotosFromIndexedDB() {
  const db = await openPhotosDB();
  return new Promise((resolve) => {
    const tx = db.transaction('photos', 'readonly');
    const store = tx.objectStore('photos');
    const results = new Array(6).fill(undefined);
    let done = 0;
    for (let i = 0; i < 6; i++) {
      const g = store.get(`slot_${i}`);
      g.onsuccess = () => {
        results[i] = g.result;
        done++;
        if (done === 6) resolve(results);
      };
      g.onerror = () => {
        done++;
        if (done === 6) resolve(results);
      };
    }
  });
}

async function clearPhotosFromIndexedDB() {
  try {
    const db = await openPhotosDB();
    await new Promise((resolve) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Bỏ qua nếu không mở được IndexedDB
  }
}

function saveStateToStorage() {
  try {
    // Dọn sạch bản lưu cũ v1 để giải phóng bộ nhớ localStorage
    localStorage.removeItem('noel_3d_memories_v1');

    // Chỉ lưu cấu hình chữ & cờ bật/tắt gọn nhẹ (~2KB) vào localStorage, ảnh nặng lưu vào IndexedDB!
    const slimMemories = state.memories.map((m) => ({
      date: m.date,
      title: m.title,
      caption: m.caption,
      enabled: m.enabled !== false,
      showText: m.showText !== false,
      artTheme: m.artTheme,
      photo: null
    }));

    const metaPayload = {
      recipient: state.recipient,
      message: state.message,
      enablePhotos: state.enablePhotos !== false,
      showPhotoText: state.showPhotoText !== false,
      enableLetter: state.enableLetter !== false,
      showGreeting: state.showGreeting !== false,
      enableCode: state.enableCode !== false,
      autoLoop: Boolean(state.autoLoop),
      letterHeading: state.letterHeading,
      letterBody: state.letterBody,
      letterSign: state.letterSign,
      memories: slimMemories
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(metaPayload));
  } catch (e) {
    console.warn('Không thể lưu cấu hình vào localStorage:', e);
  }

  return savePhotosToIndexedDB(state.memories).catch((err) => {
    console.warn('IndexedDB bị chặn, thử fallback localStorage:', err);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        recipient: state.recipient,
        message: state.message,
        enablePhotos: state.enablePhotos !== false,
        showPhotoText: state.showPhotoText !== false,
        enableLetter: state.enableLetter !== false,
        showGreeting: state.showGreeting !== false,
        enableCode: state.enableCode !== false,
        autoLoop: Boolean(state.autoLoop),
        letterHeading: state.letterHeading,
        letterBody: state.letterBody,
        letterSign: state.letterSign,
        memories: state.memories
      }));
    } catch {
      // Bỏ qua nếu vượt quota ở chế độ ẩn danh
    }
  });
}

function buildFullPresetPayload(source = state) {
  return {
    recipient: source.recipient,
    message: source.message,
    enablePhotos: source.enablePhotos !== false,
    showPhotoText: source.showPhotoText !== false,
    enableLetter: source.enableLetter !== false,
    showGreeting: source.showGreeting !== false,
    enableCode: source.enableCode !== false,
    autoLoop: Boolean(source.autoLoop),
    letterHeading: source.letterHeading,
    letterBody: source.letterBody,
    letterSign: source.letterSign,
    memories: (source.memories || []).map((m, idx) => ({
      date: m.date || '',
      title: m.title || '',
      caption: m.caption || '',
      enabled: m.enabled !== false,
      showText: m.showText !== false,
      artTheme: idx,
      photo: m.photo || null
    }))
  };
}

async function savePresetToServer(source = state) {
  try {
    await fetch('./api/preset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildFullPresetPayload(source))
    });
  } catch (err) {
    console.warn('Không thể ghi preset.json lên server:', err);
  }
}

async function createGiftSnapshotOnServer(source = state) {
  const res = await fetch('./api/gift', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildFullPresetPayload(source))
  });
  if (!res.ok) throw new Error('API /api/gift lỗi');
  return res.json();
}

// Thư mục gốc của ứng dụng (hỗ trợ chạy trong đường dẫn con như GitHub Pages: /utg24-12/)
function getAppBasePath() {
  let p = window.location.pathname;
  p = p.replace(/\/admin\/?$/i, '/').replace(/index\.html$/i, '');
  if (!p.endsWith('/')) p += '/';
  return p;
}

function detectInitialAdminRoute() {
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return (
    cleanPath.endsWith('/admin') ||
    urlParams.get('admin') === '1' ||
    window.location.hash.toLowerCase() === '#admin'
  );
}

const loaded = loadSavedState();
const state = {
  ...loaded,
  isAdmin: detectInitialAdminRoute(),
  cleanMode: urlParams.get('clean') === '1',
  soundEnabled: false,
  soundManuallyMuted: false,
  waitingForGiftClick: true,
  filmPlaying: false,
  filmFinished: false,
  editingSlotIdx: 0,
  loopTimer: null
};

/**
 * Vẽ 6 bức tranh minh họa bầu trời sao đêm cho 6 khung ảnh 3D mặc định
 */
const artCanvasCache = new Map();
function getRomanticArtworkCanvas(themeIdx) {
  if (artCanvasCache.has(themeIdx)) return artCanvasCache.get(themeIdx);

  const w = 640;
  const h = 480;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const palettes = [
    ['#090614', '#261338', '#7d3766', '#f2a7c3'],
    ['#08091c', '#1e2552', '#8f4779', '#f7be9d'],
    ['#060b16', '#172940', '#4d5d85', '#e8afc8'],
    ['#05040d', '#191233', '#5c2d66', '#ffd1e3'],
    ['#110912', '#331a29', '#87435e', '#f5cba7'],
    ['#07040c', '#241029', '#8c3568', '#ffd9e8']
  ];
  const pal = palettes[themeIdx % palettes.length];

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0.0, pal[0]);
  sky.addColorStop(0.45, pal[1]);
  sky.addColorStop(0.82, pal[2]);
  sky.addColorStop(1.0, pal[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const moonX = w * (0.24 + (themeIdx % 3) * 0.26);
  const moonY = h * (0.24 + (themeIdx % 2) * 0.08);
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 135);
  moonGlow.addColorStop(0, 'rgba(255, 248, 242, 0.95)');
  moonGlow.addColorStop(0.22, 'rgba(255, 205, 224, 0.45)');
  moonGlow.addColorStop(1, 'rgba(255, 160, 200, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#fff9f5';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 19, 0, Math.PI * 2);
  ctx.fill();

  let rng = (themeIdx + 1) * 9301;
  const rand = () => {
    rng = (rng * 49297 + 233280) % 233280;
    return rng / 233280;
  };

  for (let s = 0; s < 140; s++) {
    const sx = rand() * w;
    const sy = rand() * h * 0.76;
    const sr = 0.6 + Math.pow(rand(), 3) * 2.3;
    ctx.fillStyle = `rgba(255, 245, 250, ${0.3 + rand() * 0.7})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 235, 245, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const stX = w * 0.7;
  const stY = h * 0.17;
  ctx.moveTo(stX, stY);
  ctx.lineTo(stX - 96, stY + 42);
  ctx.stroke();

  ctx.fillStyle = 'rgba(18, 10, 26, 0.65)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 20) {
    const y = h * 0.76 + Math.sin(x * 0.01 + themeIdx) * 24 + Math.cos(x * 0.023) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  for (let b = 0; b < 26; b++) {
    const bx = rand() * w;
    const by = h * 0.56 + rand() * h * 0.36;
    const br = 4 + rand() * 14;
    const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    const isGold = b % 2 === 0;
    bg.addColorStop(0, isGold ? 'rgba(255, 220, 168, 0.55)' : 'rgba(255, 168, 208, 0.52)');
    bg.addColorStop(1, 'rgba(255, 168, 208, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#090510';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.88);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const drawMiniPine = (px, py, scale) => {
    ctx.fillStyle = '#07040d';
    for (let t = 0; t < 4; t++) {
      const tw = (16 + t * 12) * scale;
      const th = 22 * scale;
      const ty = py - (3 - t) * 15 * scale;
      ctx.beginPath();
      ctx.moveTo(px, ty - th);
      ctx.lineTo(px - tw, ty);
      ctx.lineTo(px + tw, ty);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawMiniPine(w * 0.14, h * 0.89, 1.15);
  drawMiniPine(w * 0.86, h * 0.9, 1.3);

  if (themeIdx === 5) {
    const gx = w * 0.5;
    const gy = h * 0.83;
    const tg = ctx.createRadialGradient(gx, gy - 45, 4, gx, gy - 45, 85);
    tg.addColorStop(0, 'rgba(255, 225, 238, 0.88)');
    tg.addColorStop(0.45, 'rgba(255, 130, 182, 0.35)');
    tg.addColorStop(1, 'rgba(255, 110, 170, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(gx, gy - 45, 85, 0, Math.PI * 2);
    ctx.fill();
  }

  artCanvasCache.set(themeIdx, c);
  return c;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const MAX_DIM = 1080;
        let width = img.naturalWidth || img.width || 640;
        let height = img.naturalHeight || img.height || 480;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        // Lót nền trắng kem ngọc trai để ảnh PNG/WebP tách nền trong suốt không bị biến thành nền đen
        ctx.fillStyle = '#fdf8fa';
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        resolve(c.toDataURL('image/jpeg', 0.92));
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };

    img.src = objectUrl;
  });
}

// ============================================================================
// 2. THAM CHIẾU DOM
// ============================================================================
const canvas = document.getElementById('webgl-canvas');
const giftOpenPromptEl = document.getElementById('gift-open-prompt');
const miniCodeStageEl = document.getElementById('mini-code-stage');
const miniCodeLinesEl = document.getElementById('mini-code-lines');

const cinemaMemorySubEl = document.getElementById('cinema-memory-sub');
const cineMemDateEl = document.getElementById('cine-mem-date');
const cineMemTitleEl = document.getElementById('cine-mem-title');
const cineMemCaptionEl = document.getElementById('cine-mem-caption');

const cinemaLetterStageEl = document.getElementById('cinema-letter-stage');
const cineLetterEyebrowEl = cinemaLetterStageEl.querySelector('.cine-letter-eyebrow');
const cineLetterHeadingEl = document.getElementById('cine-letter-heading');
const cineLetterBodyEl = document.getElementById('cine-letter-body');
const cineLetterSignEl = document.getElementById('cine-letter-sign');

const greetingPanelEl = document.getElementById('greeting-panel');
const greetingTitleWrap = document.getElementById('greeting-title-wrap');
const greetingTitleEl = document.getElementById('greeting-title');
const greetingOrnamentEl = document.getElementById('greeting-ornament');
const greetingRecipientEl = document.getElementById('greeting-recipient');
const hudControlsEl = document.getElementById('hud-controls');

if (state.cleanMode) {
  hudControlsEl.classList.add('clean-hidden');
}

// Tự ẩn thanh công cụ sau 2.4 giây không di chuột để màn hình sạch như phim chiếu rạp
let hudIdleTimer = null;
function revealHudTemporarily() {
  if (state.cleanMode) return;
  hudControlsEl.classList.remove('idle-hidden');
  if (hudIdleTimer) clearTimeout(hudIdleTimer);
  hudIdleTimer = setTimeout(() => {
    if (!hudControlsEl.matches(':hover')) {
      hudControlsEl.classList.add('idle-hidden');
    }
  }, 2400);
}

// ============================================================================
// 3. KHỞI TẠO SÂN KHẤU THREE.JS (MAIN BLOOM SCENE + CRISP CARD OVERLAY SCENE)
// ============================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010103);

const cardScene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

const camControl = {
  baseZ: 11.35,
  zoomMul: 0.62,
  parallaxX: 0.0,
  parallaxY: 0.0,
  focusX: 0.0,
  focusY: -0.18,
  lookX: 0.0,
  lookY: -0.05
};

function computeBaseCamZ() {
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  camera.aspect = aspect;
  const refAspect = 16 / 9;
  const zoomScale = aspect < refAspect
    ? Math.pow(refAspect / Math.max(aspect, 0.65), 0.52)
    : 1.0;
  camControl.baseZ = 11.35 * zoomScale;
  camera.updateProjectionMatrix();
}
computeBaseCamZ();

const getOptimalPR = () => Math.min(window.devicePixelRatio || 1, 1.75);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  stencil: false,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(getOptimalPR());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const composer = new EffectComposer(renderer);
composer.setPixelRatio(getOptimalPR());

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(
    Math.floor(window.innerWidth * 0.8),
    Math.floor(window.innerHeight * 0.8)
  ),
  0.58,
  0.33,
  0.29
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// Ánh sáng 3 điểm tươi sáng tôn sắc Hồng Phấn & Nơ Lụa Vàng Kim rực rỡ rõ khối 3D
const ambientLight = new THREE.AmbientLight(0xffe3ef, 0.64);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.22);
keyLight.position.set(2.8, 4.8, 5.4);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xff9ec7, 0.52);
fillLight.position.set(-3.4, 1.2, 3.6);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffcf86, 0.96);
rimLight.position.set(-2.5, 2.8, -3.5);
scene.add(rimLight);

const cardAmbient = new THREE.AmbientLight(0xffffff, 1.05);
cardScene.add(cardAmbient);
const cardDirLight = new THREE.DirectionalLight(0xfff4f8, 0.55);
cardDirLight.position.set(1.8, 3.2, 5.5);
cardScene.add(cardDirLight);

function createSoftGlowTexture(innerRgba = 'rgba(255, 240, 247, 0.95)', midRgba = 'rgba(255, 165, 202, 0.55)') {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.28, midRgba);
  grad.addColorStop(0.62, 'rgba(255, 120, 172, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 95, 155, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const glowTexture = createSoftGlowTexture();
const goldGlowTexture = createSoftGlowTexture('rgba(255, 248, 228, 0.95)', 'rgba(255, 198, 135, 0.52)');

// ============================================================================
// 4. BẦU TRỜI SAO ĐÊM, TUYẾT RƠI 3D, MƯA SAO BĂNG & BỤI SAO THEO CHUỘT
// ============================================================================
function createBackgroundStars() {
  const count = 1350;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffe0ed'),
    new THREE.Color('#cfd0df'),
    new THREE.Color('#ffaccb')
  ];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28.0;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 17.0;
    positions[i * 3 + 2] = -1.5 - Math.random() * 14.0;

    const col = palette[Math.floor(Math.random() * palette.length)];
    const dim = 0.32 + Math.random() * 0.62;
    colors[i * 3] = col.r * dim;
    colors[i * 3 + 1] = col.g * dim;
    colors[i * 3 + 2] = col.b * dim;

    sizes[i] = 1.2 + Math.pow(Math.random(), 2.8) * 3.5;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: getOptimalPR() }
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform float uPixelRatio;

      void main() {
        vec3 p = vec3(
          position.x + sin(uTime * 0.18 + aPhase) * 0.04,
          position.y + cos(uTime * 0.15 + aPhase) * 0.04,
          position.z
        );
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.5 + 0.5 * sin(uTime * (1.1 + fract(aPhase) * 2.0) + aPhase * 3.0);
        vColor = color;
        vAlpha = twinkle * 0.78;
        gl_PointSize = aSize * uPixelRatio * (11.0 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vColor, core * core * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, mat };
}

const bgStars = createBackgroundStars();

function createSnowfall3D() {
  const count = 260;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18.0;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 11.0;
    positions[i * 3 + 2] = -5.5 + Math.random() * 8.8;
    speeds[i] = 0.22 + Math.random() * 0.34;
    phases[i] = Math.random() * Math.PI * 2;
    sizes[i] = 1.4 + Math.random() * 2.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: getOptimalPR() },
      uOpacity: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      attribute float aSpeed;
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uOpacity;
      varying float vAlpha;

      void main() {
        if (uOpacity <= 0.005) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }
        vec3 p = position;
        p.y = 5.5 - mod(uTime * aSpeed + aPhase * 3.0, 11.0);
        p.x += sin(uTime * 0.55 + aPhase) * 0.28;
        p.z += cos(uTime * 0.42 + aPhase) * 0.16;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float edgeFade = smoothstep(-5.5, -3.8, p.y) * (1.0 - smoothstep(3.8, 5.5, p.y));
        vAlpha = uOpacity * edgeFade * 0.32;
        gl_PointSize = aSize * uPixelRatio * (9.5 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float soft = pow(1.0 - d * 2.0, 1.8);
        gl_FragColor = vec4(vec3(1.0, 0.93, 0.96), soft * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, uniforms: mat.uniforms };
}

const snowfall = createSnowfall3D();

function createShootingStarSystem() {
  const MAX_METEORS = 10;
  const TRAIL_PTS = 26;
  const TOTAL = MAX_METEORS * TRAIL_PTS;

  const positions = new Float32Array(TOTAL * 3);
  const aAlphas = new Float32Array(TOTAL);
  const aSizes = new Float32Array(TOTAL);
  const aColors = new Float32Array(TOTAL * 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(aAlphas, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(aSizes, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColors, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: getOptimalPR() } },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aSize;
      attribute vec3 aColor;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying vec3 vColor;

      void main() {
        if (aAlpha <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vAlpha = aAlpha;
        vColor = aColor;
        gl_PointSize = aSize * uPixelRatio * (11.0 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float g = pow(1.0 - d * 2.0, 2.0);
        gl_FragColor = vec4(vColor, g * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  const meteors = Array.from({ length: MAX_METEORS }, () => ({
    active: false,
    t: 0,
    duration: 1.15,
    x0: 0,
    y0: 0,
    z0: -3.5,
    vx: -5.5,
    vy: -2.4,
    goldTint: false
  }));

  let slotCursor = 0;

  function spawnOne(delaySec = 0, goldTint = false) {
    const m = meteors[slotCursor % MAX_METEORS];
    slotCursor++;
    setTimeout(() => {
      m.active = true;
      m.t = 0;
      m.duration = 0.98 + Math.random() * 0.45;
      m.x0 = -1.2 + Math.random() * 9.8;
      m.y0 = 2.1 + Math.random() * 3.1;
      m.z0 = -2.2 - Math.random() * 4.5;
      const speed = 6.2 + Math.random() * 3.2;
      const angle = Math.PI * (1.13 + Math.random() * 0.12);
      m.vx = Math.cos(angle) * speed;
      m.vy = Math.sin(angle) * speed;
      m.goldTint = goldTint;
    }, delaySec * 1000);
  }

  function triggerShower(count = 8) {
    for (let i = 0; i < count; i++) {
      spawnOne(i * 0.18, i % 2 === 0);
    }
    playWishArpeggio();
  }

  function update(dt) {
    let dirty = false;
    for (let i = 0; i < MAX_METEORS; i++) {
      const m = meteors[i];
      const baseIdx = i * TRAIL_PTS;
      if (!m.active) {
        if (aAlphas[baseIdx] !== 0) {
          for (let k = 0; k < TRAIL_PTS; k++) aAlphas[baseIdx + k] = 0;
          dirty = true;
        }
        continue;
      }

      dirty = true;
      m.t += dt;
      const prog = m.t / m.duration;
      if (prog >= 1.25) {
        m.active = false;
        for (let k = 0; k < TRAIL_PTS; k++) aAlphas[baseIdx + k] = 0;
        continue;
      }

      for (let k = 0; k < TRAIL_PTS; k++) {
        const idx = baseIdx + k;
        const idx3 = idx * 3;
        const trailFrac = k / TRAIL_PTS;
        const sampleTime = Math.max(0, m.t - trailFrac * 0.22);
        const sProg = sampleTime / m.duration;

        positions[idx3] = m.x0 + m.vx * sampleTime;
        positions[idx3 + 1] = m.y0 + m.vy * sampleTime - 0.35 * sampleTime * sampleTime;
        positions[idx3 + 2] = m.z0;

        const lifeFade = Math.sin(THREE.MathUtils.clamp(sProg, 0, 1) * Math.PI);
        const tailFade = Math.pow(1.0 - trailFrac, 1.85);
        aAlphas[idx] = lifeFade * tailFade * (k === 0 ? 0.96 : 0.72);
        aSizes[idx] = k === 0 ? 4.2 : 3.0 * (1.0 - trailFrac * 0.65);

        if (m.goldTint) {
          aColors[idx3] = 1.0;
          aColors[idx3 + 1] = THREE.MathUtils.lerp(0.96, 0.78, trailFrac);
          aColors[idx3 + 2] = THREE.MathUtils.lerp(0.95, 0.62, trailFrac);
        } else {
          aColors[idx3] = 1.0;
          aColors[idx3 + 1] = THREE.MathUtils.lerp(0.95, 0.45, trailFrac);
          aColors[idx3 + 2] = THREE.MathUtils.lerp(0.98, 0.72, trailFrac);
        }
      }
    }

    if (dirty) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
    }
  }

  return { points, mat, spawnOne, triggerShower, update };
}

const shootingStars = createShootingStarSystem();

// ============================================================================
// 5. HỘP QUÀ 3D BO CẠNH NGỌC TRAI CỠ BỰ + NƠ LỤA 4 CÁNH & BỤI KIM CƯƠNG VIỀN HỘP
// ============================================================================
function createRoundedBoxGeo(w, h, d, r, segs = 4) {
  const iw = Math.max(0.01, w - r * 2);
  const ih = Math.max(0.01, h - r * 2);
  const id = Math.max(0.01, d - r * 2);
  const hw = iw * 0.5;
  const hh = ih * 0.5;
  const cr = Math.min(r * 0.6, hw * 0.4, hh * 0.4);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: id,
    bevelEnabled: true,
    bevelSegments: segs,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: segs * 2
  });
  geo.center();
  return geo;
}

function createBoxEdgeSparkles(w, h, d, count, yCenter) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sz = new Float32Array(count);
  const seed = new Float32Array(count);

  const cPink = new THREE.Color('#ff9ec4');
  const cGold = new THREE.Color('#ffe2b8');
  const cWhite = new THREE.Color('#ffffff');
  const tmp = new THREE.Color();

  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;

  for (let i = 0; i < count; i++) {
    seed[i] = Math.random();
    const edge = i % 14;
    const t = (Math.random() - 0.5) * 2.0;
    let x = 0;
    let y = 0;
    let z = 0;

    if (edge < 4) {
      x = (edge & 1 ? 1 : -1) * hw;
      z = (edge & 2 ? 1 : -1) * hd;
      y = t * hh;
    } else if (edge < 8) {
      const e = edge - 4;
      y = (e & 1 ? 1 : -1) * hh;
      z = (e & 2 ? 1 : -1) * hd;
      x = t * hw;
    } else if (edge < 12) {
      const e = edge - 8;
      x = (e & 1 ? 1 : -1) * hw;
      y = (e & 2 ? 1 : -1) * hh;
      z = t * hd;
    } else if (edge === 12) {
      const side = Math.random() < 0.5 ? 1 : -1;
      x = (Math.random() - 0.5) * 0.08;
      y = t * hh;
      z = side * (hd + 0.008);
    } else {
      const side = Math.random() < 0.5 ? 1 : -1;
      z = (Math.random() - 0.5) * 0.08;
      y = t * hh;
      x = side * (hw + 0.008);
    }

    pos[i * 3] = x + (Math.random() - 0.5) * 0.024;
    pos[i * 3 + 1] = yCenter + y + (Math.random() - 0.5) * 0.024;
    pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.024;

    const rCol = Math.random();
    if (rCol < 0.35) tmp.copy(cWhite);
    else if (rCol < 0.68) tmp.copy(cPink);
    else tmp.copy(cGold);

    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
    sz[i] = 1.5 + Math.random() * 2.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uPixelRatio: { value: getOptimalPR() }
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (uOpacity <= 0.004) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }
        vec3 p = position;
        p.x += sin(uTime * 2.2 + aSeed * 20.0) * 0.008;
        p.y += cos(uTime * 1.9 + aSeed * 17.0) * 0.008;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.45 + 0.55 * sin(uTime * (2.6 + aSeed * 3.5) + aSeed * 30.0);
        vColor = aColor;
        vAlpha = uOpacity * tw * 0.85;
        gl_PointSize = aSize * uPixelRatio * (10.5 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float g = pow(1.0 - d * 2.0, 2.2);
        gl_FragColor = vec4(vColor, g * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, mat };
}

function createMagicalGiftBox() {
  const root = new THREE.Group();

  // Thân hộp sắc Hồng Đào / Hồng Ngọc Trai tươi tắn, tự phát sáng ấm áp mà vẫn giữ rõ cạnh khối 3D
  const boxMat = new THREE.MeshPhysicalMaterial({
    color: 0xff7eb0,
    emissive: 0xc92666,
    emissiveIntensity: 0.24,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.82,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 1
  });

  // Dải ruy-băng & Nơ lụa 4 cánh sắc Vàng Kim Champagne phát sáng nổi bật trên nền hộp hồng tươi
  const bodyRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4a3,
    emissive: 0xd98224,
    emissiveIntensity: 0.28,
    roughness: 0.2,
    metalness: 0.26,
    clearcoat: 0.76,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 1
  });

  const lidBoxMat = boxMat.clone();
  const lidRibbonMat = bodyRibbonMat.clone();

  // Ngọc tâm nơ ánh kim cương hồng-trắng lấp lánh
  const goldPearlMat = new THREE.MeshStandardMaterial({
    color: 0xfff5fa,
    emissive: 0xff6ea8,
    emissiveIntensity: 0.48,
    roughness: 0.14,
    metalness: 0.45,
    transparent: true,
    opacity: 1
  });

  const bodyGroup = new THREE.Group();
  const bodyMesh = new THREE.Mesh(createRoundedBoxGeo(0.38, 0.29, 0.38, 0.024, 5), boxMat);
  bodyMesh.position.y = 0.145;
  bodyGroup.add(bodyMesh);

  const vBand1 = new THREE.Mesh(createRoundedBoxGeo(0.074, 0.296, 0.392, 0.01, 3), bodyRibbonMat);
  vBand1.position.y = 0.145;
  bodyGroup.add(vBand1);

  const vBand2 = new THREE.Mesh(createRoundedBoxGeo(0.392, 0.296, 0.074, 0.01, 3), bodyRibbonMat);
  vBand2.position.y = 0.145;
  bodyGroup.add(vBand2);

  const bodySparkles = createBoxEdgeSparkles(0.4, 0.3, 0.4, 560, 0.145);
  bodyGroup.add(bodySparkles.pts);
  root.add(bodyGroup);

  const lidFloatGroup = new THREE.Group();
  lidFloatGroup.position.set(0, 0.285, 0);

  const lidMesh = new THREE.Mesh(createRoundedBoxGeo(0.418, 0.08, 0.418, 0.02, 5), lidBoxMat);
  lidMesh.position.y = 0.04;
  lidFloatGroup.add(lidMesh);

  const lidBand1 = new THREE.Mesh(createRoundedBoxGeo(0.078, 0.086, 0.428, 0.008, 3), lidRibbonMat);
  lidBand1.position.y = 0.041;
  lidFloatGroup.add(lidBand1);

  const lidBand2 = new THREE.Mesh(createRoundedBoxGeo(0.428, 0.086, 0.078, 0.008, 3), lidRibbonMat);
  lidBand2.position.y = 0.041;
  lidFloatGroup.add(lidBand2);

  const bowGroup = new THREE.Group();
  bowGroup.position.y = 0.082;

  const petalAngles = [0.55, 2.58, 3.72, 5.73];
  petalAngles.forEach((ang, idx) => {
    const len = idx < 2 ? 0.138 : 0.118;
    const hPeak = idx < 2 ? 0.09 : 0.074;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.005, 0),
      new THREE.Vector3(len * 0.48, hPeak, 0.036),
      new THREE.Vector3(len, hPeak * 0.58, 0),
      new THREE.Vector3(len * 0.52, 0.014, -0.036),
      new THREE.Vector3(0, 0.005, 0)
    ]);
    const petalGeo = new THREE.TubeGeometry(curve, 28, 0.017, 10, false);
    const petalMesh = new THREE.Mesh(petalGeo, lidRibbonMat);
    petalMesh.scale.set(1.0, 0.85, 1.35);
    petalMesh.rotation.y = ang;
    bowGroup.add(petalMesh);
  });

  [-1, 1].forEach((dir) => {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.012, 0),
      new THREE.Vector3(dir * 0.065, 0.025, 0.065),
      new THREE.Vector3(dir * 0.13, -0.008, 0.145),
      new THREE.Vector3(dir * 0.17, -0.055, 0.215)
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 22, 0.014, 8, false);
    const tailMesh = new THREE.Mesh(tailGeo, lidRibbonMat);
    tailMesh.scale.set(1.25, 0.55, 1.0);
    bowGroup.add(tailMesh);
  });

  const silkKnot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), lidRibbonMat);
  silkKnot.scale.set(1.15, 0.82, 1.15);
  silkKnot.position.y = 0.022;
  bowGroup.add(silkKnot);

  const goldGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.019, 0), goldPearlMat);
  goldGem.position.set(0, 0.045, 0.012);
  bowGroup.add(goldGem);

  lidFloatGroup.add(bowGroup);

  const lidSparkles = createBoxEdgeSparkles(0.43, 0.14, 0.43, 300, 0.06);
  lidFloatGroup.add(lidSparkles.pts);
  root.add(lidFloatGroup);

  const seamGlowMat = new THREE.SpriteMaterial({
    map: goldGlowTexture,
    color: 0xffcf96,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const seamGlow = new THREE.Sprite(seamGlowMat);
  seamGlow.position.set(0, 0.29, 0);
  seamGlow.scale.set(1.06, 0.46, 1);
  root.add(seamGlow);

  const fountainGlowMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffa8cc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fountainGlow = new THREE.Sprite(fountainGlowMat);
  fountainGlow.position.set(0, 0.46, 0);
  fountainGlow.scale.set(1.15, 1.55, 1);
  root.add(fountainGlow);

  const floorHaloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xff5c9e,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const floorHalo = new THREE.Sprite(floorHaloMat);
  floorHalo.position.set(0, 0.01, 0);
  floorHalo.scale.set(1.36, 0.36, 1);
  root.add(floorHalo);

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.24, 0);
  root.add(hitMesh);

  root.rotation.y = 0.56;
  scene.add(root);

  const animState = {
    bodyOpacity: 1.0,
    lidOpacity: 1.0,
    sparkleOpacity: 0.85,
    haloFactor: 0.34,
    emissiveBoost: 1.0,
    hoverActive: 1.0,
    baseY: -0.96,
    idleSpin: 1.0
  };

  function syncMaterials() {
    const ba = animState.bodyOpacity;
    const la = animState.lidOpacity;
    const eb = animState.emissiveBoost;
    boxMat.opacity = ba;
    bodyRibbonMat.opacity = ba;
    lidBoxMat.opacity = la;
    lidRibbonMat.opacity = la;
    goldPearlMat.opacity = la;

    boxMat.emissiveIntensity = 0.24 * eb;
    lidBoxMat.emissiveIntensity = 0.24 * eb;
    bodyRibbonMat.emissiveIntensity = 0.28 * eb;
    lidRibbonMat.emissiveIntensity = 0.28 * eb;

    bodySparkles.mat.uniforms.uOpacity.value = ba * animState.sparkleOpacity;
    lidSparkles.mat.uniforms.uOpacity.value = la * animState.sparkleOpacity;
    floorHaloMat.opacity = ba * animState.haloFactor;

    bodyGroup.visible = ba > 0.004;
    lidFloatGroup.visible = la > 0.004;
    root.visible = ba > 0.004 || la > 0.004;
  }

  function update(time, dt) {
    bodySparkles.mat.uniforms.uTime.value = time;
    lidSparkles.mat.uniforms.uTime.value = time;

    // Hộp quà BỰ phát sáng sắc hồng đào - vàng kim tươi tắn, lấp lánh cuốn hút
    if (animState.hoverActive > 0.01) {
      const h = animState.hoverActive;
      root.position.y = animState.baseY + Math.sin(time * 2.0) * 0.055 * h;
      root.rotation.z = Math.sin(time * 1.5) * 0.025 * h;
      if (animState.idleSpin > 0.01) {
        root.rotation.y += dt * 0.32 * animState.idleSpin;
        seamGlowMat.opacity = 0.22 + 0.09 * Math.sin(time * 2.6);
      }
    }
  }

  return {
    root,
    bodyGroup,
    lidFloatGroup,
    hitMesh,
    seamGlow,
    seamGlowMat,
    fountainGlow,
    fountainGlowMat,
    floorHaloMat,
    bodySparkles,
    lidSparkles,
    animState,
    syncMaterials,
    update
  };
}

const giftBox = createMagicalGiftBox();

// ============================================================================
// 6. HỆ HẠT CÂY THÔNG & ĐẦU SAO CHỔI "LUỒNG SÁNG CHẠY HIỆN HÌNH"
// ============================================================================
const TREE_BASE_Y = -2.56;
const TREE_TOP_Y = 2.94;
const FLOOR_Y = -2.95;

function samplePineTreePoint() {
  const TIERS = 7;
  const areaSample = 1.0 - Math.sqrt(Math.random());
  const tierIdx = Math.min(TIERS - 1, Math.floor(areaSample * TIERS));

  const tierBottomH = tierIdx / TIERS;
  const tierTopH = Math.min(1.0, (tierIdx + 1.16) / TIERS);

  const localT = Math.pow(Math.random(), 0.64);
  const h = THREE.MathUtils.lerp(tierTopH, tierBottomH, localT);

  const envelopeR = 2.18 * Math.pow(1.0 - h * 0.965, 0.88);
  const tierFlare = tierIdx === TIERS - 1
    ? 0.14 + 0.86 * localT
    : 0.34 + 0.72 * Math.pow(localT, 0.74);

  const theta = Math.random() * Math.PI * 2;
  const lobes = 6 + (tierIdx % 3);
  const tierPhase = tierIdx * 1.43;

  const branchWave =
    1.0 +
    0.15 * Math.cos(lobes * theta + tierPhase) +
    0.07 * Math.sin((lobes * 2 + 1) * theta - tierPhase * 0.65);

  const maxR = envelopeR * tierFlare * branchWave;

  const isShell = Math.random() < 0.66;
  const radialFill = isShell
    ? 0.75 + 0.25 * Math.pow(Math.random(), 0.45)
    : 0.14 + 0.64 * Math.sqrt(Math.random());

  const r = maxR * radialFill;
  const droop =
    0.18 *
    Math.pow(radialFill, 1.65) *
    localT *
    (1.0 - h * 0.55) *
    (0.85 + 0.32 * Math.cos(lobes * theta + tierPhase));

  const x = r * Math.cos(theta) + (Math.random() - 0.5) * 0.04;
  const z = r * Math.sin(theta) + (Math.random() - 0.5) * 0.04;
  const y = THREE.MathUtils.lerp(TREE_BASE_Y, TREE_TOP_Y, h) - droop + (Math.random() - 0.5) * 0.035;

  const tipHighlight = isShell ? (0.35 + 0.65 * localT) : 0.15;
  return { x, y, z, h, tipHighlight, isShell };
}

function createLightStreamTreeSystem() {
  const TREE_COUNT = 21500;
  const FLOOR_RING_COUNT = 2700;
  const TOTAL = TREE_COUNT + FLOOR_RING_COUNT;

  const aTarget = new Float32Array(TOTAL * 3);
  const aJitter = new Float32Array(TOTAL * 3);
  const aColor = new Float32Array(TOTAL * 3);
  const aSize = new Float32Array(TOTAL);
  const aSeed = new Float32Array(TOTAL);
  const aAlphaWeight = new Float32Array(TOTAL);

  const colWhite = new THREE.Color('#ffffff');
  const colPastelPink = new THREE.Color('#ffd0e2');
  const colRosePink = new THREE.Color('#f794be');
  const colDeepRose = new THREE.Color('#cf6594');
  const tempCol = new THREE.Color();

  for (let i = 0; i < TOTAL; i++) {
    const idx3 = i * 3;
    aSeed[i] = Math.random();

    if (i < TREE_COUNT) {
      const pt = samplePineTreePoint();
      aTarget[idx3] = pt.x;
      aTarget[idx3 + 1] = pt.y;
      aTarget[idx3 + 2] = pt.z;

      const apexAttenuation = THREE.MathUtils.lerp(1.04, 0.52, Math.pow(pt.h, 1.45));
      if (pt.isShell && Math.random() < 0.27) {
        tempCol.copy(colWhite).lerp(colPastelPink, 0.15 + Math.random() * 0.3);
        aSize[i] = 2.35 + Math.random() * 2.3;
        aAlphaWeight[i] = apexAttenuation * 0.96;
      } else if (pt.isShell) {
        tempCol.copy(colRosePink).lerp(colWhite, pt.tipHighlight * 0.7);
        aSize[i] = 1.8 + Math.random() * 1.8;
        aAlphaWeight[i] = apexAttenuation * 0.86;
      } else {
        tempCol.copy(colDeepRose).lerp(colPastelPink, Math.random() * 0.68);
        aSize[i] = 1.45 + Math.random() * 1.4;
        aAlphaWeight[i] = apexAttenuation * 0.6;
      }
    } else {
      const ringBands = [0.75, 1.38, 2.02, 2.68, 3.25];
      const bandCenter = ringBands[i % ringBands.length];
      const r = bandCenter + (Math.random() - 0.5) * 0.36;
      const ang = Math.random() * Math.PI * 2;

      aTarget[idx3] = Math.cos(ang) * r;
      aTarget[idx3 + 1] = FLOOR_Y + (Math.random() - 0.5) * 0.03;
      aTarget[idx3 + 2] = Math.sin(ang) * r * 0.82;

      const fadeOut = THREE.MathUtils.clamp(1.14 - r / 3.7, 0.22, 0.84);
      tempCol.copy(colRosePink).lerp(colWhite, Math.random() * 0.55);
      aSize[i] = 1.3 + Math.random() * 1.85;
      aAlphaWeight[i] = fadeOut * 0.7;
    }

    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const rr = 0.25 + Math.random() * 0.75;
    const sq = Math.sqrt(1 - u * u);
    aJitter[idx3] = sq * Math.cos(phi) * rr;
    aJitter[idx3 + 1] = u * rr;
    aJitter[idx3 + 2] = sq * Math.sin(phi) * rr;

    aColor[idx3] = tempCol.r;
    aColor[idx3 + 1] = tempCol.g;
    aColor[idx3 + 2] = tempCol.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aTarget, 3));
  geo.setAttribute('aJitter', new THREE.BufferAttribute(aJitter, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  geo.setAttribute('aAlphaWeight', new THREE.BufferAttribute(aAlphaWeight, 1));

  const uniforms = {
    uTime: { value: 0 },
    uTreeRot: { value: 0 },
    uPixelRatio: { value: getOptimalPR() },
    uMorph: { value: 0.0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aJitter;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      attribute float aAlphaWeight;

      uniform float uTime;
      uniform float uTreeRot;
      uniform float uPixelRatio;
      uniform float uMorph;

      varying vec3 vColor;
      varying float vAlpha;

      const float TB = -2.56;
      const float TT = 2.94;
      const float RIB_START = -1.41371669;
      const float RIB_TURNS = 4.85;

      void cull() {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        vAlpha = 0.0;
        vColor = vec3(0.0);
      }

      void main() {
        if (uMorph <= 0.0005) { cull(); return; }

        float sweep = uMorph * 1.14;
        float isFloor = 1.0 - step(-2.74, position.y);

        float hNorm = clamp((position.y - TB) / (TT - TB), 0.0, 1.0);
        float ptAng = atan(position.x, position.z);
        float spiralLag = fract((RIB_START + hNorm * 6.2831853 * RIB_TURNS - ptAng) / 6.2831853) * 0.045;

        float ringDelay = clamp(length(position.xz) / 3.6, 0.0, 1.0) * 0.08;
        float startAt = mix(hNorm * 0.96 + spiralLag, ringDelay, isFloor) + aSeed * 0.03;
        float local = clamp((sweep - startAt) / 0.10, 0.0, 1.0);
        if (local <= 0.001) { cull(); return; }

        float e = 1.0 - pow(1.0 - local, 3.0);

        float rC = 2.12 * pow(max(0.0, 1.0 - hNorm * 0.95), 0.89);
        float aC = RIB_START + clamp(hNorm / 0.88, 0.0, 1.0) * 6.2831853 * RIB_TURNS;
        vec3 streamOrigin = vec3(rC * sin(aC), position.y - 0.08, rC * cos(aC));

        vec3 origin = mix(streamOrigin, vec3(0.0, -2.88, 0.35), isFloor) + aJitter * 0.24;
        vec3 pos = mix(origin, position, e);
        pos.y += sin(local * 3.14159265) * 0.08 * (1.0 - isFloor);

        float c = cos(uTreeRot);
        float s = sin(uTreeRot);
        pos.xz = vec2(c * pos.x - s * pos.z, s * pos.x + c * pos.z);

        pos.x += sin(uTime * 1.5 + aSeed * 25.0) * 0.011;
        pos.y += cos(uTime * 1.3 + aSeed * 19.0) * 0.011;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float flash = pow(1.0 - local, 1.75);
        float twinkle = 0.68 + 0.32 * sin(uTime * (2.2 + aSeed * 3.6) + aSeed * 40.0);
        vec3 warmBeam = vec3(1.0, 0.92, 0.82);

        vColor = mix(aColor, warmBeam, flash * 0.62) * (1.0 + flash * 1.45);
        vAlpha = aAlphaWeight * twinkle * smoothstep(0.0, 0.14, local);
        gl_PointSize = aSize * (1.0 + flash * 0.72) * uPixelRatio * (10.5 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.002) discard;
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 1.88);
        gl_FragColor = vec4(vColor, glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, uniforms };
}

const dustSystem = createLightStreamTreeSystem();

function createCometLightStream() {
  const TRAIL_LEN = 54;
  const positions = new Float32Array(TRAIL_LEN * 3);
  const alphas = new Float32Array(TRAIL_LEN);
  const sizes = new Float32Array(TRAIL_LEN);
  const colors = new Float32Array(TRAIL_LEN * 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: getOptimalPR() } },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aSize;
      attribute vec3 aColor;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        if (aAlpha <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vAlpha = aAlpha;
        vColor = aColor;
        gl_PointSize = aSize * uPixelRatio * (11.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float g = pow(1.0 - d * 2.0, 1.85);
        gl_FragColor = vec4(vColor, g * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const trailPoints = new THREE.Points(geo, mat);
  trailPoints.frustumCulled = false;
  scene.add(trailPoints);

  const headHaloMat = new THREE.SpriteMaterial({
    map: goldGlowTexture,
    color: 0xffd2e4,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const headHalo = new THREE.Sprite(headHaloMat);
  headHalo.scale.set(0.95, 0.95, 1);
  scene.add(headHalo);

  const rStart = 2.12 * Math.pow(1.0 - ((-2.36 - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y)) * 0.95, 0.89);
  const aStart = -Math.PI * 0.45;
  const launchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.35, 0.45),
    new THREE.Vector3(0.38, 1.15, 0.95),
    new THREE.Vector3(1.48, 0.25, 1.42),
    new THREE.Vector3(1.75, -1.55, 1.15),
    new THREE.Vector3(rStart * Math.sin(aStart), -2.36, rStart * Math.cos(aStart))
  ]);

  const st = {
    opacity: 0.0,
    phase: 0.0
  };

  const tmpVec = new THREE.Vector3();
  function evalStreamPos(p, treeRot, out) {
    if (p <= 1.0) {
      launchCurve.getPoint(THREE.MathUtils.clamp(p, 0, 1), out);
      return;
    }
    const t = THREE.MathUtils.clamp(p - 1.0, 0, 1.08);
    const y = THREE.MathUtils.lerp(-2.36, TREE_TOP_Y + 0.38, Math.min(t / 1.06, 1.0));
    const hNorm = THREE.MathUtils.clamp((y - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y), 0, 1.04);
    const r = hNorm <= 1.0
      ? 2.12 * Math.pow(Math.max(0, 1.0 - hNorm * 0.95), 0.89)
      : 0.0;
    const ang = aStart + Math.min(t, 1.0) * Math.PI * 2 * 4.85;
    const lx = r * Math.sin(ang);
    const lz = r * Math.cos(ang);
    const c = Math.cos(treeRot);
    const s = Math.sin(treeRot);
    out.set(c * lx - s * lz, y, s * lx + c * lz);
  }

  function reset() {
    st.opacity = 0.0;
    st.phase = 0.0;
    headHaloMat.opacity = 0.0;
    for (let i = 0; i < TRAIL_LEN; i++) alphas[i] = 0;
    geo.attributes.aAlpha.needsUpdate = true;
  }

  function update(treeRot) {
    if (st.opacity <= 0.004) {
      if (headHaloMat.opacity > 0) headHaloMat.opacity = 0;
      return;
    }

    evalStreamPos(st.phase, treeRot, tmpVec);
    headHalo.position.copy(tmpVec);
    headHaloMat.opacity = st.opacity * 0.92;

    for (let i = 0; i < TRAIL_LEN; i++) {
      const frac = i / TRAIL_LEN;
      const sampleP = Math.max(0, st.phase - frac * 0.17);
      evalStreamPos(sampleP, treeRot, tmpVec);

      positions[i * 3] = tmpVec.x;
      positions[i * 3 + 1] = tmpVec.y;
      positions[i * 3 + 2] = tmpVec.z;

      const tailFade = Math.pow(1.0 - frac, 1.75);
      alphas[i] = st.opacity * tailFade * (i === 0 ? 1.0 : 0.84);
      sizes[i] = i === 0 ? 7.5 : (5.4 * (1.0 - frac * 0.72));

      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = THREE.MathUtils.lerp(0.95, 0.36, frac);
      colors[i * 3 + 2] = THREE.MathUtils.lerp(0.88, 0.62, frac);
    }

    geo.attributes.position.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
    geo.attributes.aColor.needsUpdate = true;
  }

  return { trailPoints, mat, headHalo, st, reset, update };
}

const cometStream = createCometLightStream();

// ============================================================================
// 7. DẢI RUY-BĂNG ÁNH SÁNG HỒNG NEON & TRÁI TIM ĐỈNH CÂY
// ============================================================================
function createSpiralRibbon() {
  const CORE_COUNT = 4600;
  const AURA_COUNT = 2600;
  const TOTAL = CORE_COUNT + AURA_COUNT;

  const positions = new Float32Array(TOTAL * 3);
  const aScatterOffset = new Float32Array(TOTAL * 3);
  const aProgress = new Float32Array(TOTAL);
  const aColor = new Float32Array(TOTAL * 3);
  const aSize = new Float32Array(TOTAL);
  const aSeed = new Float32Array(TOTAL);

  const TURNS = 4.85;
  const START_ANGLE = -Math.PI * 0.45;
  const Y_START = -2.36;
  const Y_END = 2.38;

  const colBrightCore = new THREE.Color('#fff2f7');
  const colHotNeonPink = new THREE.Color('#ff5593');
  const colDeepPinkAura = new THREE.Color('#ff367e');
  const tempCol = new THREE.Color();

  for (let i = 0; i < TOTAL; i++) {
    const isCore = i < CORE_COUNT;
    const t = isCore ? i / CORE_COUNT : Math.random();
    aProgress[i] = t;
    aSeed[i] = Math.random();

    const yBase = THREE.MathUtils.lerp(Y_START, Y_END, t);
    const hNorm = (yBase - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y);
    const coneRadius = 2.12 * Math.pow(1.0 - hNorm * 0.95, 0.89);
    const angle = START_ANGLE + t * Math.PI * 2 * TURNS;

    const spread = isCore ? 0.022 : 0.095;
    const jitterR = (Math.random() + Math.random() - 1.0) * spread;
    const jitterY = (Math.random() + Math.random() - 1.0) * (isCore ? 0.02 : 0.085);
    const jitterZ = (Math.random() + Math.random() - 1.0) * spread;

    const r = coneRadius + jitterR;
    positions[i * 3] = r * Math.sin(angle);
    positions[i * 3 + 1] = yBase + jitterY;
    positions[i * 3 + 2] = r * Math.cos(angle) + jitterZ;

    aScatterOffset[i * 3] = (Math.random() - 0.5) * 0.34;
    aScatterOffset[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
    aScatterOffset[i * 3 + 2] = (Math.random() - 0.5) * 0.34;

    if (isCore) {
      tempCol.copy(colHotNeonPink).lerp(colBrightCore, 0.52 + Math.random() * 0.42);
      aSize[i] = 2.35 + Math.random() * 1.55;
    } else {
      tempCol.copy(colDeepPinkAura).lerp(colHotNeonPink, Math.random() * 0.75);
      aSize[i] = 2.6 + Math.random() * 2.2;
    }

    aColor[i * 3] = tempCol.r;
    aColor[i * 3 + 1] = tempCol.g;
    aColor[i * 3 + 2] = tempCol.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScatterOffset', new THREE.BufferAttribute(aScatterOffset, 3));
  geo.setAttribute('aProgress', new THREE.BufferAttribute(aProgress, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));

  const uniforms = {
    uTime: { value: 0 },
    uTreeRot: { value: 0 },
    uPixelRatio: { value: getOptimalPR() },
    uTrace: { value: 0.0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aScatterOffset;
      attribute float aProgress;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;

      uniform float uTime;
      uniform float uTreeRot;
      uniform float uPixelRatio;
      uniform float uTrace;

      varying vec3 vColor;
      varying float vAlpha;

      mat2 rot2D(float a) {
        float s = sin(a);
        float c = cos(a);
        return mat2(c, -s, s, c);
      }

      void main() {
        float leadDelta = uTrace - aProgress;
        if (uTrace <= 0.001 || leadDelta < -0.025) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }

        float settle = clamp((leadDelta + 0.025) / 0.1, 0.0, 1.0);
        float easedSettle = settle * settle * (3.0 - 2.0 * settle);

        vec3 pos = position + aScatterOffset * (1.0 - easedSettle);
        pos.xz = rot2D(-uTreeRot) * pos.xz;
        pos.y += sin(uTime * 2.0 + aProgress * 18.0 + aSeed * 6.0) * 0.008;

        float radialLen = max(length(pos.xz), 0.001);
        float frontDynamic = pos.z / radialLen;
        float depthShade = mix(0.14, 1.0, smoothstep(-0.35, 0.32, frontDynamic));

        float cometHead = exp(-abs(leadDelta) * 52.0) * step(uTrace, 0.996);
        float shimmer = 0.8 + 0.2 * sin(uTime * 3.4 + aSeed * 30.0 - aProgress * 20.0);
        float topAtten = mix(0.94, 0.62, pow(aProgress, 1.45));

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        vColor = aColor * (1.0 + cometHead * 1.4);
        vAlpha = easedSettle * depthShade * shimmer * topAtten;

        float sizeBoost = 1.0 + cometHead * 1.25;
        gl_PointSize = aSize * sizeBoost * uPixelRatio * (10.5 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.002) discard;
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.05);
        gl_FragColor = vec4(vColor, glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, uniforms };
}

const spiralRibbon = createSpiralRibbon();

function createStarTopper() {
  const RIM_COUNT = 1150;
  const FACET_COUNT = 880;
  const RAY_COUNT = 270;
  const TOTAL = RIM_COUNT + FACET_COUNT + RAY_COUNT;

  const aTarget = new Float32Array(TOTAL * 3);
  const aStart = new Float32Array(TOTAL * 3);
  const aColor = new Float32Array(TOTAL * 3);
  const aSize = new Float32Array(TOTAL);
  const aSeed = new Float32Array(TOTAL);
  const aRevealOrder = new Float32Array(TOTAL);
  const aWeight = new Float32Array(TOTAL);

  const STAR_CENTER_Y = 3.38;
  const OUTER_R = 0.38;
  const INNER_R = 0.152;

  // 10 đỉnh ngôi sao 5 cánh cân đối, mũi trên cùng hướng thẳng lên trời (PI / 2)
  const verts = [];
  for (let k = 0; k < 10; k++) {
    const ang = Math.PI * 0.5 + k * (Math.PI / 5);
    const rad = k % 2 === 0 ? OUTER_R : INNER_R;
    verts.push({
      x: rad * Math.cos(ang),
      y: rad * Math.sin(ang),
      isOuter: k % 2 === 0,
      ang
    });
  }

  const colDiamondWhite = new THREE.Color('#fffdf6');
  const colChampagneGold = new THREE.Color('#ffd88a');
  const colWarmRoseGold = new THREE.Color('#ffafd0');
  const tempCol = new THREE.Color();

  for (let i = 0; i < TOTAL; i++) {
    aSeed[i] = Math.random();
    let lx = 0;
    let ly = 0;
    let lz = 0;

    if (i < RIM_COUNT) {
      // Viền 10 cạnh ngôi sao 5 cánh sắc nét như pha lê cắt giác
      const edgeIdx = i % 10;
      const v0 = verts[edgeIdx];
      const v1 = verts[(edgeIdx + 1) % 10];
      const u = Math.random();
      lx = THREE.MathUtils.lerp(v0.x, v1.x, u) + (Math.random() - 0.5) * 0.011;
      ly = THREE.MathUtils.lerp(v0.y, v1.y, u) + (Math.random() - 0.5) * 0.011;
      lz = (Math.random() - 0.5) * 0.026;

      const isGlint = Math.random() < 0.44;
      tempCol.copy(colChampagneGold).lerp(colDiamondWhite, isGlint ? 0.85 : 0.42);
      if (Math.random() < 0.25) tempCol.lerp(colWarmRoseGold, 0.45);
      aSize[i] = isGlint ? (1.95 + Math.random() * 1.25) : (1.42 + Math.random() * 0.9);
      aWeight[i] = 0.84;
    } else if (i < RIM_COUNT + FACET_COUNT) {
      // Khối đa diện 3D nổi gờ kim tự tháp từ tâm ngôi sao ra 5 cánh
      const secIdx = i % 10;
      const vA = verts[secIdx];
      const vB = verts[(secIdx + 1) % 10];
      let r1 = Math.random();
      let r2 = Math.random();
      if (r1 + r2 > 1.0) {
        r1 = 1.0 - r1;
        r2 = 1.0 - r2;
      }
      const wCenter = 1.0 - r1 - r2;
      const sideSign = Math.random() < 0.5 ? 1 : -1;

      lx = vA.x * r1 + vB.x * r2;
      ly = vA.y * r1 + vB.y * r2;
      lz = sideSign * (0.095 * wCenter + (Math.random() - 0.5) * 0.014);

      tempCol.copy(colChampagneGold).lerp(colWarmRoseGold, 0.28 + Math.random() * 0.3);
      tempCol.lerp(colDiamondWhite, wCenter * 0.52);
      aSize[i] = 1.15 + Math.random() * 1.05;
      aWeight[i] = 0.5;
    } else {
      // Tia lấp lánh mảnh quanh 5 đỉnh sao & tâm kim cương ấm
      const rayPick = i % 5;
      const tipAng = Math.PI * 0.5 + rayPick * ((Math.PI * 2) / 5);
      const dist = Math.pow(Math.random(), 1.65) * (OUTER_R * 1.22);
      lx = Math.cos(tipAng) * dist + (Math.random() - 0.5) * 0.016;
      ly = Math.sin(tipAng) * dist + (Math.random() - 0.5) * 0.016;
      lz = (Math.random() - 0.5) * 0.04;

      tempCol.copy(colDiamondWhite).lerp(colChampagneGold, 0.35 + Math.random() * 0.4);
      aSize[i] = 1.35 + Math.random() * 1.4;
      aWeight[i] = 0.62;
    }

    const tx = lx;
    const ty = STAR_CENTER_Y + ly;
    aTarget[i * 3] = tx;
    aTarget[i * 3 + 1] = ty;
    aTarget[i * 3 + 2] = lz;

    const radialNorm = THREE.MathUtils.clamp(Math.hypot(lx, ly) / (OUTER_R * 1.2), 0.0, 1.0);
    aRevealOrder[i] = radialNorm * 0.44 + aSeed[i] * 0.14;

    const ang = Math.random() * Math.PI * 2;
    const rad = 0.06 + Math.random() * 0.3;
    aStart[i * 3] = Math.cos(ang) * rad;
    aStart[i * 3 + 1] = TREE_TOP_Y - 0.15 + Math.random() * 0.28;
    aStart[i * 3 + 2] = Math.sin(ang) * rad;

    aColor[i * 3] = tempCol.r;
    aColor[i * 3 + 1] = tempCol.g;
    aColor[i * 3 + 2] = tempCol.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aTarget, 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(aStart, 3));
  geo.setAttribute('aTarget', new THREE.BufferAttribute(aTarget, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  geo.setAttribute('aRevealOrder', new THREE.BufferAttribute(aRevealOrder, 1));
  geo.setAttribute('aWeight', new THREE.BufferAttribute(aWeight, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: getOptimalPR() },
    uForm: { value: 0.0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aStart;
      attribute vec3 aTarget;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      attribute float aRevealOrder;
      attribute float aWeight;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uForm;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float localT = clamp((uForm - aRevealOrder) / 0.42, 0.0, 1.0);
        if (localT <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }

        float eased = localT * localT * (3.0 - 2.0 * localT);
        vec3 pos = mix(aStart, aTarget, eased);

        float starReady = smoothstep(0.85, 1.0, uForm);
        float pulse = 1.0 + 0.024 * sin(uTime * 2.4) * starReady;
        float sway = sin(uTime * 0.95) * 0.16 * starReady;
        float cs = cos(sway);
        float sn = sin(sway);

        vec3 rel = vec3(pos.x * pulse, (pos.y - 3.38) * pulse, pos.z * pulse);
        pos.x = rel.x * cs - rel.z * sn;
        pos.z = rel.x * sn + rel.z * cs;
        pos.y = 3.38 + rel.y;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.66 + 0.34 * sin(uTime * 4.2 + aSeed * 35.0);
        vColor = aColor;
        vAlpha = eased * aWeight * twinkle;

        gl_PointSize = aSize * uPixelRatio * (10.5 / -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.002) discard;
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.45);
        gl_FragColor = vec4(vColor, glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  return { points, uniforms };
}

const starTopper = createStarTopper();

// ============================================================================
// 8. SÁU VIÊN PHA LÊ TRÊN TÁN THÔNG & SÂN KHẤU KHUNG ẢNH 3D TỰ TRÌNH CHIẾU
// ============================================================================
function createMemoryOrbs() {
  const group = new THREE.Group();
  scene.add(group);

  const ORB_SPECS = [
    { h: 0.16, angle: 0.42 },
    { h: 0.28, angle: 1.55 },
    { h: 0.42, angle: 2.75 },
    { h: 0.55, angle: 3.92 },
    { h: 0.67, angle: 5.08 },
    { h: 0.79, angle: 0.98 }
  ];

  const orbs = [];
  const crystalGeo = new THREE.OctahedronGeometry(0.072, 0);
  const ringGeo = new THREE.TorusGeometry(0.112, 0.006, 8, 28);

  ORB_SPECS.forEach((spec, idx) => {
    const holder = new THREE.Group();
    const y = THREE.MathUtils.lerp(TREE_BASE_Y, TREE_TOP_Y, spec.h);
    const r = 2.02 * Math.pow(1.0 - spec.h * 0.95, 0.88);

    holder.position.set(r * Math.cos(spec.angle), y, r * Math.sin(spec.angle));
    holder.scale.set(0, 0, 0);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffe6c2,
      emissive: 0xc98236,
      emissiveIntensity: 0.5,
      roughness: 0.16,
      metalness: 0.28,
      transparent: true,
      opacity: 0.96
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    holder.add(crystal);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd2a6,
      transparent: true,
      opacity: 0.58
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 0.65;
    holder.add(ring);

    const haloMat = new THREE.SpriteMaterial({
      map: goldGlowTexture,
      color: 0xffcf9e,
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(0.45, 0.45, 1);
    holder.add(halo);

    group.add(holder);
    orbs.push({
      idx,
      spec,
      holder,
      crystal,
      ring,
      haloMat,
      revealScale: 0,
      highlightBoost: 1,
      worldPos: new THREE.Vector3()
    });
  });

  function revealSelected(tl, startTime, activeIndices) {
    activeIndices.forEach((orbIdx, orderIdx) => {
      const orb = orbs[orbIdx];
      if (!orb) return;
      tl.to(
        orb,
        { revealScale: 1, duration: 0.8, ease: 'back.out(1.75)' },
        startTime + orderIdx * 0.09
      );
    });
  }

  function resetAll() {
    orbs.forEach((orb) => {
      orb.revealScale = 0;
      orb.highlightBoost = 1;
      orb.holder.scale.set(0, 0, 0);
    });
  }

  function update(time, treeRot) {
    group.rotation.y = -treeRot;
    group.updateMatrixWorld(true);

    orbs.forEach((orb) => {
      orb.holder.getWorldPosition(orb.worldPos);
      const pulse = 1.0 + 0.08 * Math.sin(time * 2.5 + orb.idx * 1.3);
      const s = orb.revealScale * orb.highlightBoost * pulse;
      orb.holder.scale.setScalar(s);

      orb.crystal.rotation.y = time * 0.9 + orb.idx;
      orb.ring.rotation.z = time * 0.65 + orb.idx;
      orb.ring.rotation.y = Math.sin(time * 0.8 + orb.idx) * 0.5;
      orb.haloMat.opacity = (0.46 + 0.14 * Math.sin(time * 2.6 + orb.idx)) * orb.highlightBoost * orb.revealScale;
    });
  }

  return { group, orbs, revealSelected, resetAll, update };
}

const memoryOrbs = createMemoryOrbs();

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(ctx, imgSource, dx, dy, dw, dh) {
  const sw = imgSource.width || 640;
  const sh = imgSource.height || 480;
  const srcAspect = sw / sh;
  const dstAspect = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcAspect > dstAspect) {
    sWidth = sh * dstAspect;
    sx = (sw - sWidth) * 0.5;
  } else {
    sHeight = sw / dstAspect;
    sy = (sh - sHeight) * 0.5;
  }
  ctx.drawImage(imgSource, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

/**
 * HỆ THỐNG KHUNG ẢNH ĐIỆN ẢNH 3D TỰ TRÌNH CHIẾU (CINEMA 3D PHOTO STAGE):
 * Trong Cảnh 3, từng khung ảnh Polaroid 3D tự động bay từ viên pha lê tương ứng trên tán cây ra khoảng trời sao
 * bên phải cây thông, được quét luồng sáng vàng-hồng hiện hình rõ nét, trôi nhẹ Ken-Burns 3D rồi tan mượt nhường cảnh kế!
 */
function createCinemaPhotoStage3D() {
  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const cardItems = [];

  const CARD_W = 1.68;
  const CARD_H = 2.02;
  const frontGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
  const backGeo = createRoundedBoxGeo(CARD_W * 0.99, CARD_H * 0.99, 0.024, 0.012, 2);

  for (let i = 0; i < 6; i++) {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 720;
    texCanvas.height = 860;
    const texture = new THREE.CanvasTexture(texCanvas);
    // Giữ nguyên texel sRGB 1:1 từ Canvas 2D xuất thẳng ra màn hình (tránh giải mã gamma 2.2 làm sẫm tối ảnh!)
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = maxAniso;

    const holder = new THREE.Group();
    holder.visible = false;

    const frontMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uOpacity: { value: 0.0 },
        uSweep: { value: 0.0 }
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uOpacity;
        uniform float uSweep;
        varying vec2 vUv;

        void main() {
          if (uOpacity <= 0.003) discard;
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a <= 0.01) discard;

          if (uSweep >= 0.998) {
            gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
            return;
          }

          float coord = vUv.y * 0.86 + (1.0 - vUv.x) * 0.14;
          float front = uSweep * 1.32 - 0.12;
          float revealed = 1.0 - smoothstep(front - 0.055, front + 0.015, coord);

          float beamDist = abs(coord - front);
          float beamCore = exp(-beamDist * 52.0);
          float beamHalo = exp(-beamDist * 16.0) * 0.55;

          float borderMask = step(0.955, max(abs(vUv.x - 0.5) * 2.0, abs(vUv.y - 0.5) * 2.0));
          float borderTrace = borderMask * (1.0 - smoothstep(front, front + 0.22, coord)) * 0.85;

          vec3 beamCol = mix(vec3(1.0, 0.48, 0.74), vec3(1.0, 0.95, 0.85), beamCore);
          vec3 rgb = tex.rgb * revealed + beamCol * (beamCore * 0.95 + beamHalo + borderTrace * 0.65);
          float alpha = tex.a * uOpacity * clamp(revealed + beamCore + beamHalo * 0.85 + borderTrace, 0.0, 1.0);

          gl_FragColor = vec4(rgb, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    });

    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = 0.016;
    frontMesh.renderOrder = 2;
    holder.add(frontMesh);

    const backMat = new THREE.MeshStandardMaterial({
      color: 0xf4e8ee,
      roughness: 0.35,
      metalness: 0.08,
      transparent: true,
      depthWrite: false,
      opacity: 0
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.renderOrder = 1;
    holder.add(backMesh);

    cardScene.add(holder);

    const bloomBackingMat = new THREE.SpriteMaterial({
      map: goldGlowTexture,
      color: 0xffd2e2,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const bloomBacking = new THREE.Sprite(bloomBackingMat);
    bloomBacking.visible = false;
    scene.add(bloomBacking);

    cardItems.push({
      idx: i,
      texCanvas,
      texture,
      holder,
      frontMat,
      backMat,
      bloomBacking,
      bloomBackingMat,
      flyProgress: 0.0,
      sweepVal: 0.0,
      opacityVal: 0.0,
      driftProgress: 0.0
    });
  }

  function paintCardCanvas(idx, imgElementOrCanvas, isUserPhoto = false) {
    const item = cardItems[idx];
    const mem = state.memories[idx];
    const c = item.texCanvas;
    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Nền giấy ảnh Polaroid Trắng Kem Ngọc Trai sáng sang trọng giúp tôn màu bức ảnh tươi trong
    roundRectPath(ctx, 5, 5, W - 10, H - 10, 32);
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#fffcfd');
    bgGrad.addColorStop(0.55, '#f9f1f5');
    bgGrad.addColorStop(1, '#f2e6ec');
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Viền ánh Vàng Champagne & Hồng Ngọc mảnh tinh tế
    ctx.lineWidth = 3.0;
    const borderGrad = ctx.createLinearGradient(0, 0, W, H);
    borderGrad.addColorStop(0, 'rgba(246, 206, 162, 0.92)');
    borderGrad.addColorStop(0.5, 'rgba(245, 174, 202, 0.72)');
    borderGrad.addColorStop(1, 'rgba(244, 198, 154, 0.9)');
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    const textEnabled = state.showPhotoText !== false && mem.showText !== false;
    const cleanDate = (mem.date || '').trim();
    const cleanTitle = (mem.title || '').trim();
    const hasCardFooter = textEnabled && Boolean(cleanDate || cleanTitle);

    const pad = hasCardFooter ? 32 : 26;
    const photoW = W - pad * 2;
    const photoH = hasCardFooter ? 632 : (H - pad * 2);

    ctx.save();
    roundRectPath(ctx, pad, pad, photoW, photoH, 20);
    ctx.clip();
    if (isUserPhoto) {
      // Tăng nhẹ độ trong trẻo, tươi tắn & ấm màu cho ảnh chụp điện thoại mà vẫn giữ tự nhiên
      ctx.filter = 'brightness(1.06) contrast(1.04) saturate(1.1)';
    }
    drawCoverImage(ctx, imgElementOrCanvas, pad, pad, photoW, photoH);
    ctx.filter = 'none';
    ctx.restore();

    // Đường viền mảnh tách nhẹ mép ảnh trên nền giấy kem ngọc trai (không phủ bóng tối lên mặt ảnh!)
    roundRectPath(ctx, pad, pad, photoW, photoH, 20);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(186, 148, 164, 0.28)';
    ctx.stroke();

    // Chữ in trên chân Polaroid Trắng Kem (khi người dùng bật chữ ảnh)
    if (hasCardFooter) {
      ctx.textAlign = 'center';
      if (cleanDate && cleanTitle) {
        ctx.fillStyle = '#9c6654';
        ctx.font = '400 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText(cleanDate, W * 0.5, pad + photoH + 68);

        ctx.fillStyle = '#2d1b26';
        ctx.font = 'italic 500 31px "Playfair Display", "Be Vietnam Pro", Georgia, serif';
        const titleStr = cleanTitle.length > 26 ? `${cleanTitle.slice(0, 25)}…` : cleanTitle;
        ctx.fillText(titleStr, W * 0.5, pad + photoH + 118);
      } else if (cleanTitle) {
        ctx.fillStyle = '#2d1b26';
        ctx.font = 'italic 500 31px "Playfair Display", "Be Vietnam Pro", Georgia, serif';
        const titleStr = cleanTitle.length > 26 ? `${cleanTitle.slice(0, 25)}…` : cleanTitle;
        ctx.fillText(titleStr, W * 0.5, pad + photoH + 98);
      } else if (cleanDate) {
        ctx.fillStyle = '#9c6654';
        ctx.font = '400 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText(cleanDate, W * 0.5, pad + photoH + 98);
      }
    }

    item.texture.needsUpdate = true;
  }

  function refreshCardTexture(idx) {
    const mem = state.memories[idx];
    if (mem.photo) {
      const img = new Image();
      img.onload = () => paintCardCanvas(idx, img, true);
      img.src = mem.photo;
    } else {
      paintCardCanvas(idx, getRomanticArtworkCanvas(idx), false);
    }
  }

  function refreshAllTextures() {
    for (let i = 0; i < 6; i++) refreshCardTexture(i);
  }

  function resetAll() {
    cardItems.forEach((it) => {
      it.flyProgress = 0;
      it.sweepVal = 0;
      it.opacityVal = 0;
      it.driftProgress = 0;
      it.holder.visible = false;
      it.bloomBacking.visible = false;
    });
  }

  function update(time) {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const heroX = aspect < 0.85 ? 0.0 : 2.15;
    const heroY = aspect < 0.85 ? 0.85 : 0.78;
    const heroZ = 3.85;

    cardItems.forEach((it, i) => {
      if (it.opacityVal <= 0.003 || it.flyProgress <= 0.002) {
        it.holder.visible = false;
        it.bloomBacking.visible = false;
        return;
      }

      it.holder.visible = true;
      it.bloomBacking.visible = true;

      const orbPos = memoryOrbs.orbs[i].worldPos;
      const t = it.flyProgress;
      const arcLift = Math.sin(t * Math.PI) * 0.55;

      // Trôi nhẹ Ken-Burns tiến thêm về phía người xem trong lúc đang ngắm ảnh
      const kenBurnsZ = it.driftProgress * 0.32;
      const kenBurnsY = it.driftProgress * 0.12;

      const px = THREE.MathUtils.lerp(orbPos.x, heroX, t);
      const py = THREE.MathUtils.lerp(orbPos.y, heroY, t) + arcLift + kenBurnsY + Math.sin(time * 1.5 + i) * 0.025;
      const pz = THREE.MathUtils.lerp(orbPos.z, heroZ, t) + kenBurnsZ;

      it.holder.position.set(px, py, pz);

      const scale = THREE.MathUtils.lerp(0.05, 1.18 + it.driftProgress * 0.05, t);
      it.holder.scale.setScalar(scale);

      // Nghiêng nhẹ 3D hướng duyên dáng về phía cây thông & ống kính
      const rotY = THREE.MathUtils.lerp(0.85, -0.14 + Math.sin(time * 0.9 + i) * 0.035, t);
      const rotX = THREE.MathUtils.lerp(0.25, Math.cos(time * 0.8 + i) * 0.025, t);
      it.holder.rotation.set(rotX, rotY, (1 - t) * -0.12);

      it.frontMat.uniforms.uOpacity.value = it.opacityVal;
      it.frontMat.uniforms.uSweep.value = it.sweepVal;
      it.backMat.opacity = it.opacityVal * THREE.MathUtils.smoothstep(it.sweepVal, 0.85, 1.0);

      it.bloomBacking.position.set(px, py, pz - 0.1);
      it.bloomBacking.scale.set(scale * 2.45, scale * 2.75, 1);
      it.bloomBackingMat.opacity = it.opacityVal * 0.24;
    });
  }

  function hasAnyVisible() {
    for (let i = 0; i < 6; i++) {
      if (cardItems[i].opacityVal > 0.003 && cardItems[i].flyProgress > 0.002) return true;
    }
    return false;
  }

  return {
    cardItems,
    refreshCardTexture,
    refreshAllTextures,
    resetAll,
    hasAnyVisible,
    update
  };
}

const photoStage = createCinemaPhotoStage3D();
photoStage.refreshAllTextures();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => photoStage.refreshAllTextures());
}

function applyRemoteConfigToState(remoteCfg) {
  if (!remoteCfg || typeof remoteCfg !== 'object') return;
  const defaults = getDefaultConfig(remoteCfg.recipient, remoteCfg.message);
  state.recipient = remoteCfg.recipient || defaults.recipient;
  state.message = remoteCfg.message || defaults.message;
  state.enablePhotos = remoteCfg.enablePhotos !== false;
  state.showPhotoText = remoteCfg.showPhotoText !== false;
  state.enableLetter = remoteCfg.enableLetter !== false;
  state.showGreeting = remoteCfg.showGreeting !== false;
  state.enableCode = remoteCfg.enableCode !== false;
  state.autoLoop = Boolean(remoteCfg.autoLoop);
  state.letterHeading = remoteCfg.letterHeading || defaults.letterHeading;
  state.letterBody = remoteCfg.letterBody !== undefined ? remoteCfg.letterBody : defaults.letterBody;
  state.letterSign = remoteCfg.letterSign || defaults.letterSign;

  if (Array.isArray(remoteCfg.memories) && remoteCfg.memories.length === 6) {
    state.memories = remoteCfg.memories.map((m, idx) => ({
      ...defaults.memories[idx],
      ...m,
      enabled: m.enabled !== false,
      showText: m.showText !== false,
      artTheme: idx,
      photo: m.photo || null
    }));
  }

  // Vẫn tôn trọng tham số ghi đè trên URL nếu có (?to=...)
  const urlTo = (urlParams.get('to') || '').trim();
  const urlMsg = (urlParams.get('msg') || '').trim();
  if (urlTo) state.recipient = urlTo;
  if (urlMsg) state.message = urlMsg;
  applyUrlFeatureOverrides(state);
}

// Khôi phục ảnh cá nhân, tải link quà tặng (?id=...) hoặc tự động chốt lưu bản hiện tại xuống preset.json!
(async function hydrateAndMigratePhotos() {
  try {
    // 1. Nếu người nhận mở từ Link Quà Tặng (?id=noel-xxxx), tải đúng snapshot quà tặng đó
    const giftId = (urlParams.get('id') || '').trim();
    if (giftId && /^[a-zA-Z0-9_-]+$/.test(giftId)) {
      const giftRes = await fetch(`./gifts/${encodeURIComponent(giftId)}.json`, { cache: 'no-store' });
      if (giftRes.ok) {
        const giftCfg = await giftRes.json();
        applyRemoteConfigToState(giftCfg);
        refreshGreetingTexts();
        buildLetterStanzasDOM();
        if (typeof syncFeatureToggleUI === 'function') syncFeatureToggleUI();
        photoStage.refreshAllTextures();
        return;
      }
    }

    // 2. Đọc ảnh trong IndexedDB trình duyệt hiện tại trước
    const hadLegacyV1 = Boolean(localStorage.getItem('noel_3d_memories_v1'));
    let dbPhotos = new Array(6).fill(undefined);
    try {
      dbPhotos = await loadPhotosFromIndexedDB();
    } catch {
      // Bỏ qua nếu trình duyệt chặn IndexedDB
    }

    let migratedFromLocal = false;
    let updatedAny = false;
    let hasAnyLocalData = Boolean(localStorage.getItem(STORAGE_KEY) || hadLegacyV1);

    for (let i = 0; i < 6; i++) {
      if (dbPhotos[i] !== undefined) {
        hasAnyLocalData = true;
        if (state.memories[i].photo !== dbPhotos[i]) {
          state.memories[i].photo = dbPhotos[i];
          updatedAny = true;
        }
      } else if (state.memories[i].photo) {
        migratedFromLocal = true;
      }
    }

    if (migratedFromLocal || hadLegacyV1) {
      await saveStateToStorage();
    }

    // 3. Kiểm tra preset.json cố định trên server (dùng /api/preset-status trước để Console sạch 0 báo 404)
    let presetExists = true;
    try {
      const stRes = await fetch('./api/preset-status', { cache: 'no-store' });
      if (stRes.ok) {
        const stJson = await stRes.json();
        presetExists = Boolean(stJson.exists);
      }
    } catch {
      // Nếu chạy trên static host không có /api/preset-status thì vẫn thử tải ./preset.json trực tiếp
      presetExists = true;
    }

    if (presetExists) {
      const presetRes = await fetch('./preset.json', { cache: 'no-store' });
      if (presetRes.ok) {
        const presetCfg = await presetRes.json();
        applyRemoteConfigToState(presetCfg);
        refreshGreetingTexts();
        buildLetterStanzasDOM();
        if (typeof syncFeatureToggleUI === 'function') syncFeatureToggleUI();
        updatedAny = true;
      }
    } else if (hasAnyLocalData) {
      // Lần đầu tiên chưa có preset.json -> Tự động chốt lưu toàn bộ ảnh & cấu hình hiện tại xuống preset.json!
      await savePresetToServer(state);
    }

    if (updatedAny) {
      photoStage.refreshAllTextures();
      if (customModal && !customModal.classList.contains('hidden') && draftMemories.length === 6) {
        for (let i = 0; i < 6; i++) {
          draftMemories[i].photo = state.memories[i].photo;
        }
        renderSlotChips();
        loadSlotIntoForm(state.editingSlotIdx);
      }
    }
  } catch (e) {
    console.warn('Không thể đồng bộ cấu hình ảnh:', e);
  }
})();

// ============================================================================
// 9. NHẠC NỀN "LAST CHRISTMAS" (POLYPHONIC MUSIC BOX + SYNTH PAD + TÙY CHỌN MP3)
//    Tự động vang lên ngay khoảnh khắc người xem bấm mở Hộp quà!
// ============================================================================
let audioCtx = null;
let masterAudioBus = null;
let schedulerTimer = null;
let customAudioEl = null;
let customAudioUrl = null;
let usingCustomMp3 = false;

// Lưu/đọc file MP3 tùy chọn qua IndexedDB để không vượt giới hạn 5MB của localStorage
function openAudioDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('No IndexedDB'));
      return;
    }
    const req = indexedDB.open('noel_3d_audio_db', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('tracks')) {
        db.createObjectStore('tracks');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveCustomAudioBlob(blob, fileName) {
  try {
    const db = await openAudioDB();
    const tx = db.transaction('tracks', 'readwrite');
    tx.objectStore('tracks').put({ blob, fileName }, 'custom_bgm');
  } catch (e) {
    console.warn('Không thể lưu MP3 vào IndexedDB:', e);
  }
}

async function clearCustomAudioBlob() {
  try {
    const db = await openAudioDB();
    const tx = db.transaction('tracks', 'readwrite');
    tx.objectStore('tracks').delete('custom_bgm');
  } catch {
    // Bỏ qua nếu trình duyệt chặn IndexedDB
  }
}

function attachCustomAudioBlob(blob, labelText) {
  if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
  customAudioUrl = URL.createObjectURL(blob);
  if (!customAudioEl) {
    customAudioEl = new Audio();
    customAudioEl.loop = true;
    customAudioEl.volume = 0.72;
  }
  customAudioEl.src = customAudioUrl;
  usingCustomMp3 = true;
  const stEl = document.getElementById('audio-source-status');
  if (stEl) stEl.textContent = `✓ Đang dùng nhạc MP3: ${labelText}`;
}

(async function restoreSavedOrLocalMp3() {
  // 1. Ưu tiên khôi phục file MP3 người dùng đã chọn trong trình duyệt
  try {
    const db = await openAudioDB();
    const rec = await new Promise((resolve) => {
      const tx = db.transaction('tracks', 'readonly');
      const g = tx.objectStore('tracks').get('custom_bgm');
      g.onsuccess = () => resolve(g.result || null);
      g.onerror = () => resolve(null);
    });
    if (rec && rec.blob) {
      attachCustomAudioBlob(rec.blob, rec.fileName || 'Last Christmas.mp3');
      return;
    }
  } catch {
    // Tiếp tục dùng bộ tổng hợp Last Christmas tích hợp sẵn
  }
})();

// Tần số chuẩn cung Rê Trưởng (D Major — đúng tone gốc Last Christmas của Wham!, ~108 BPM)
const NOTE_HZ = {
  B2: 123.47,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0
};

const BEAT_SEC = 60 / 107; // ~107 BPM chuẩn nhịp Last Christmas
const LOOP_BEATS = 32; // Chu kỳ điệp khúc 8 ô nhịp (32 phách): Dmaj7 -> Bm7 -> Em7 -> A9sus4

// Giai điệu chính xác điệp khúc "Last Christmas, I gave you my heart..." (tính theo phách 0..32)
const LAST_CHRISTMAS_MELODY = [
  // Ô nhịp 1-2 (Dmaj7): "Last Christ-mas, I gave you my heart"
  { b: 0.0, d: 1.5, f: NOTE_HZ.E5, v: 1.0 },
  { b: 1.5, d: 1.5, f: NOTE_HZ.E5, v: 0.96 },
  { b: 3.0, d: 1.25, f: NOTE_HZ.D5, v: 0.94 },
  { b: 4.5, d: 0.5, f: NOTE_HZ.A4, v: 0.78 },
  { b: 5.0, d: 0.5, f: NOTE_HZ.E5, v: 0.92 },
  { b: 5.5, d: 0.5, f: NOTE_HZ.E5, v: 0.92 },
  { b: 6.0, d: 0.5, f: NOTE_HZ.Fs5, v: 0.98 },
  { b: 6.5, d: 1.5, f: NOTE_HZ.D5, v: 0.94 },

  // Ô nhịp 3-4 (Bm7): "But the ve-ry next day, you gave it a-way"
  { b: 8.5, d: 0.5, f: NOTE_HZ.B4, v: 0.8 },
  { b: 9.0, d: 0.5, f: NOTE_HZ.B4, v: 0.84 },
  { b: 9.5, d: 0.5, f: NOTE_HZ.E5, v: 0.92 },
  { b: 10.0, d: 0.5, f: NOTE_HZ.E5, v: 0.94 },
  { b: 10.5, d: 1.0, f: NOTE_HZ.Fs5, v: 1.0 },
  { b: 11.5, d: 1.5, f: NOTE_HZ.D5, v: 0.92 },
  { b: 13.5, d: 0.5, f: NOTE_HZ.B4, v: 0.82 },
  { b: 14.0, d: 0.75, f: NOTE_HZ.Cs5, v: 0.88 },
  { b: 14.75, d: 0.75, f: NOTE_HZ.D5, v: 0.92 },
  { b: 15.5, d: 0.5, f: NOTE_HZ.Cs5, v: 0.86 },
  { b: 16.0, d: 1.5, f: NOTE_HZ.B4, v: 0.9 },

  // Ô nhịp 5-6 (Em7): "This year, to save me from tears"
  { b: 18.0, d: 1.0, f: NOTE_HZ.Fs5, v: 1.0 },
  { b: 19.0, d: 2.0, f: NOTE_HZ.E5, v: 0.95 },
  { b: 21.5, d: 0.5, f: NOTE_HZ.B4, v: 0.8 },
  { b: 22.0, d: 0.75, f: NOTE_HZ.Fs5, v: 0.96 },
  { b: 22.75, d: 0.75, f: NOTE_HZ.G5, v: 1.0 },
  { b: 23.5, d: 0.5, f: NOTE_HZ.Fs5, v: 0.92 },
  { b: 24.0, d: 1.5, f: NOTE_HZ.E5, v: 0.94 },

  // Ô nhịp 7-8 (A9sus4 -> A7): "I'll give it to some-one spe-cial..."
  { b: 26.0, d: 0.5, f: NOTE_HZ.B4, v: 0.82 },
  { b: 26.5, d: 0.5, f: NOTE_HZ.Cs5, v: 0.86 },
  { b: 27.0, d: 0.5, f: NOTE_HZ.D5, v: 0.9 },
  { b: 27.5, d: 0.5, f: NOTE_HZ.Cs5, v: 0.86 },
  { b: 28.0, d: 1.0, f: NOTE_HZ.D5, v: 0.95 },
  { b: 29.0, d: 1.0, f: NOTE_HZ.Cs5, v: 0.9 },
  { b: 30.0, d: 0.75, f: NOTE_HZ.D5, v: 0.96 },
  { b: 30.75, d: 1.25, f: NOTE_HZ.A4, v: 0.88 }
];

// Vòng hòa âm 4 hợp âm đặc trưng của Last Christmas (mỗi hợp âm ngân 8 phách = 2 ô nhịp)
const LAST_CHRISTMAS_CHORDS = [
  {
    b: 0,
    bass: NOTE_HZ.D3,
    pad: [NOTE_HZ.D4, NOTE_HZ.Fs4, NOTE_HZ.A4, NOTE_HZ.Cs5],
    arp: [NOTE_HZ.D4, NOTE_HZ.A4, NOTE_HZ.Fs4, NOTE_HZ.A4, NOTE_HZ.D5, NOTE_HZ.A4, NOTE_HZ.Fs4, NOTE_HZ.A4]
  },
  {
    b: 8,
    bass: NOTE_HZ.B2,
    pad: [NOTE_HZ.B3, NOTE_HZ.D4, NOTE_HZ.Fs4, NOTE_HZ.A4],
    arp: [NOTE_HZ.B3, NOTE_HZ.Fs4, NOTE_HZ.D4, NOTE_HZ.Fs4, NOTE_HZ.A4, NOTE_HZ.Fs4, NOTE_HZ.D4, NOTE_HZ.Fs4]
  },
  {
    b: 16,
    bass: NOTE_HZ.E3,
    pad: [NOTE_HZ.E4, NOTE_HZ.G4, NOTE_HZ.B4, NOTE_HZ.D5],
    arp: [NOTE_HZ.E4, NOTE_HZ.B4, NOTE_HZ.G4, NOTE_HZ.B4, NOTE_HZ.D5, NOTE_HZ.B4, NOTE_HZ.G4, NOTE_HZ.B4]
  },
  {
    b: 24,
    bass: NOTE_HZ.A3 * 0.5,
    pad: [NOTE_HZ.A3, NOTE_HZ.D4, NOTE_HZ.E4, NOTE_HZ.G4],
    arp: [NOTE_HZ.A3, NOTE_HZ.E4, NOTE_HZ.D4, NOTE_HZ.E4, NOTE_HZ.G4, NOTE_HZ.E4, NOTE_HZ.Cs4, NOTE_HZ.E4]
  }
];

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();

      // Tạo Master Bus kèm hiệu ứng vang vọng ấm áp kiểu thập niên 80s & hộp nhạc pha lê
      masterAudioBus = audioCtx.createGain();
      masterAudioBus.gain.value = 0.88;

      const delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.value = BEAT_SEC * 0.5;
      const feedbackGain = audioCtx.createGain();
      feedbackGain.gain.value = 0.26;
      const wetFilter = audioCtx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2400;
      const wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.28;

      masterAudioBus.connect(audioCtx.destination);
      masterAudioBus.connect(delayNode);
      delayNode.connect(wetFilter);
      wetFilter.connect(feedbackGain);
      feedbackGain.connect(delayNode);
      wetFilter.connect(wetGain);
      wetGain.connect(audioCtx.destination);
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function scheduleBellTone(freq, when, durationSec = 1.1, gainLevel = 0.046) {
  if (!audioCtx || !masterAudioBus) return;
  const osc = audioCtx.createOscillator();
  const chime = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  const chimeGain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, when);

  chime.type = 'triangle';
  chime.frequency.setValueAtTime(freq * 2.0, when);
  chimeGain.gain.setValueAtTime(0.16, when);
  chimeGain.gain.exponentialRampToValueAtTime(0.01, when + Math.min(durationSec, 0.45));

  env.gain.setValueAtTime(0.0001, when);
  env.gain.linearRampToValueAtTime(gainLevel, when + 0.016);
  env.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

  osc.connect(env);
  chime.connect(chimeGain);
  chimeGain.connect(env);
  env.connect(masterAudioBus);

  osc.start(when);
  chime.start(when);
  osc.stop(when + durationSec + 0.04);
  chime.stop(when + durationSec + 0.04);
}

function scheduleWarmPadChord(bassFreq, chordFreqs, when, durationSec) {
  if (!audioCtx || !masterAudioBus) return;

  // Bass ấm dịu
  const bassOsc = audioCtx.createOscillator();
  const bassFilter = audioCtx.createBiquadFilter();
  const bassEnv = audioCtx.createGain();
  bassOsc.type = 'triangle';
  bassOsc.frequency.setValueAtTime(bassFreq, when);
  bassFilter.type = 'lowpass';
  bassFilter.frequency.setValueAtTime(420, when);

  bassEnv.gain.setValueAtTime(0.0001, when);
  bassEnv.gain.linearRampToValueAtTime(0.036, when + 0.12);
  bassEnv.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

  bassOsc.connect(bassFilter);
  bassFilter.connect(bassEnv);
  bassEnv.connect(masterAudioBus);
  bassOsc.start(when);
  bassOsc.stop(when + durationSec + 0.05);

  // Lớp đệm Synth Pad mơ màng
  chordFreqs.forEach((f) => {
    const padOsc = audioCtx.createOscillator();
    const padEnv = audioCtx.createGain();
    padOsc.type = 'sine';
    padOsc.frequency.setValueAtTime(f, when);

    padEnv.gain.setValueAtTime(0.0001, when);
    padEnv.gain.linearRampToValueAtTime(0.012, when + 0.35);
    padEnv.gain.setValueAtTime(0.011, when + Math.max(0.4, durationSec - 0.5));
    padEnv.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

    padOsc.connect(padEnv);
    padEnv.connect(masterAudioBus);
    padOsc.start(when);
    padOsc.stop(when + durationSec + 0.05);
  });
}

function playCelestaNote(freq, durationSec = 1.15, gainLevel = 0.04) {
  if (!state.soundEnabled) return;
  ensureAudioContext();
  if (!audioCtx) return;
  scheduleBellTone(freq, audioCtx.currentTime + 0.01, durationSec, gainLevel);
}

function playWishArpeggio() {
  if (!state.soundEnabled || usingCustomMp3) return;
  ensureAudioContext();
  if (!audioCtx) return;
  const base = audioCtx.currentTime + 0.02;
  const notes = [NOTE_HZ.D4, NOTE_HZ.Fs4, NOTE_HZ.A4, NOTE_HZ.D5, NOTE_HZ.Fs5];
  notes.forEach((f, i) => {
    scheduleBellTone(f, base + i * 0.075, 1.2, 0.032);
  });
}

let loopStartAudioTime = 0;
let scheduledUpToBeat = -1;

function pumpLastChristmasScheduler() {
  if (!state.soundEnabled || usingCustomMp3 || !audioCtx) return;
  const now = audioCtx.currentTime;
  const elapsedBeats = (now - loopStartAudioTime) / BEAT_SEC;
  const horizonBeat = elapsedBeats + 2.5; // Lên lịch trước ~1.4 giây để nhịp chuẩn tuyệt đối

  const startCycle = Math.max(0, Math.floor((scheduledUpToBeat + 0.001) / LOOP_BEATS));
  const endCycle = Math.floor(horizonBeat / LOOP_BEATS);

  for (let cyc = startCycle; cyc <= endCycle; cyc++) {
    const cycleBaseBeat = cyc * LOOP_BEATS;

    // 1. Lên lịch Giai điệu chính Last Christmas
    for (const ev of LAST_CHRISTMAS_MELODY) {
      const absBeat = cycleBaseBeat + ev.b;
      if (absBeat > scheduledUpToBeat && absBeat <= horizonBeat) {
        const when = loopStartAudioTime + absBeat * BEAT_SEC;
        if (when >= now - 0.05) {
          const dur = Math.max(0.45, ev.d * BEAT_SEC * 1.35);
          scheduleBellTone(ev.f, Math.max(now, when), dur, 0.054 * ev.v);
        }
      }
    }

    // 2. Lên lịch Hòa âm Pad, Bass & Rải đàn hộp nhạc (Arpeggio)
    for (const ch of LAST_CHRISTMAS_CHORDS) {
      const chordBeat = cycleBaseBeat + ch.b;
      if (chordBeat > scheduledUpToBeat && chordBeat <= horizonBeat) {
        const when = loopStartAudioTime + chordBeat * BEAT_SEC;
        if (when >= now - 0.05) {
          scheduleWarmPadChord(ch.bass, ch.pad, Math.max(now, when), 7.8 * BEAT_SEC);
        }
      }

      // Rải nốt hộp nhạc nhẹ mỗi phách giúp nền nhạc đầy đặn, lãng mạn
      for (let step = 0; step < 8; step++) {
        const arpBeat = cycleBaseBeat + ch.b + step;
        if (arpBeat > scheduledUpToBeat && arpBeat <= horizonBeat) {
          const when = loopStartAudioTime + arpBeat * BEAT_SEC;
          if (when >= now - 0.05) {
            const arpFreq = ch.arp[step % ch.arp.length];
            scheduleBellTone(arpFreq, Math.max(now, when), BEAT_SEC * 1.4, 0.017);
          }
        }
      }
    }
  }

  scheduledUpToBeat = horizonBeat;
}

function startMusicBoxLoop() {
  stopMusicBoxLoop();
  if (!state.soundEnabled) return;

  if (usingCustomMp3 && customAudioEl) {
    customAudioEl.currentTime = 0;
    customAudioEl.play().catch((err) => console.warn('Không thể phát MP3:', err));
    return;
  }

  ensureAudioContext();
  if (!audioCtx) return;

  // Khởi động ngay câu hát "Last Christmas, I gave you my heart..." sau tiếng chuông mở hộp 0.35s
  loopStartAudioTime = audioCtx.currentTime + 0.32;
  scheduledUpToBeat = -0.01;
  pumpLastChristmasScheduler();
  schedulerTimer = setInterval(pumpLastChristmasScheduler, 320);
}

function stopMusicBoxLoop() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  if (customAudioEl && !customAudioEl.paused) {
    customAudioEl.pause();
  }
}

// ============================================================================
// 10. ĐẠO DIỄN BỘ PHIM 3D 5 CẢNH TỰ TRÌNH CHIẾU (CHỜ BẤM MỞ HỘP QUÀ BỰ -> CHẠY HẾT PHIM)
// ============================================================================
let masterTimeline = null;
let accumulatedRot = 0;
let rotVelocity = 0;
let directedRotTarget = null;

// Hộp quà mở đầu BỰ GẤP ~4.45 LẦN, chiếm ~45% chiều cao màn hình ngay chính diện!
const HERO_BOX_SCALE = 4.45;
const HERO_BOX_Y = -0.98;

function buildLetterStanzasDOM() {
  cineLetterHeadingEl.textContent = state.letterHeading || `Gửi ${state.recipient} thương mến,`;
  cineLetterSignEl.textContent = state.letterSign || 'Thương gửi ngàn điều ước ✦';
  cineLetterBodyEl.innerHTML = '';

  const rawParagraphs = (state.letterBody || '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const stanzas = rawParagraphs.length > 0
    ? rawParagraphs.slice(0, 4)
    : ['Chúc người thương một mùa Giáng Sinh thật bình yên và ấm áp.'];

  return stanzas.map((txt) => {
    const p = document.createElement('p');
    p.className = 'cine-letter-stanza';
    p.textContent = txt;
    cineLetterBodyEl.appendChild(p);
    return p;
  });
}

function getActiveMemoryIndices() {
  if (state.enablePhotos === false) return [];
  const list = [];
  state.memories.forEach((m, idx) => {
    if (m.enabled !== false) list.push(idx);
  });
  return list;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Xây dựng 4-5 dòng code nhỏ tinh tế góc trái và gõ chữ mượt theo nhịp cây thông mọc lên
function buildMiniCodeDefinitions(activeMemCount) {
  const shortTo = (state.recipient || 'You').slice(0, 18);
  const lines = [
    [
      { cls: 'tok-comment', text: '// christmas_night.js' }
    ],
    [
      { cls: 'tok-kw', text: 'const ' },
      { cls: '', text: 'light ' },
      { cls: 'tok-punc', text: '= ' },
      { cls: 'tok-kw', text: 'await ' },
      { cls: 'tok-fn', text: 'gift.open' },
      { cls: 'tok-punc', text: '();' }
    ],
    [
      { cls: 'tok-kw', text: 'const ' },
      { cls: '', text: 'tree ' },
      { cls: 'tok-punc', text: '= ' },
      { cls: 'tok-fn', text: 'light.growStar' },
      { cls: 'tok-punc', text: '(' },
      { cls: 'tok-str', text: '"★"' },
      { cls: 'tok-punc', text: ');' }
    ]
  ];

  if (activeMemCount > 0) {
    lines.push([
      { cls: 'tok-kw', text: 'await ' },
      { cls: 'tok-fn', text: 'tree.memories' },
      { cls: 'tok-punc', text: `(${activeMemCount});` }
    ]);
  }

  if (state.enableLetter !== false || state.showGreeting !== false) {
    lines.push([
      { cls: 'tok-fn', text: 'wish.send' },
      { cls: 'tok-punc', text: '(' },
      { cls: 'tok-str', text: `"${shortTo}"` },
      { cls: 'tok-punc', text: ');' }
    ]);
  } else {
    lines.push([
      { cls: 'tok-fn', text: 'tree.sparkle' },
      { cls: 'tok-punc', text: '(' },
      { cls: 'tok-str', text: '"Forever ✦"' },
      { cls: 'tok-punc', text: ');' }
    ]);
  }

  return lines;
}

function renderMiniCodeProgress(defs, charBudget, showCursor) {
  let rem = Math.floor(charBudget);
  let html = '';
  let cursorPlaced = false;

  for (let i = 0; i < defs.length; i++) {
    if (rem <= 0 && i > 0) break;
    const tokens = defs[i];
    let lineHtml = '';
    let lineFullLen = 0;
    for (const tk of tokens) lineFullLen += tk.text.length;

    let lineUsed = 0;
    for (const tk of tokens) {
      if (rem <= 0) break;
      const slice = tk.text.slice(0, rem);
      rem -= slice.length;
      lineUsed += slice.length;
      const safe = escapeHtml(slice);
      lineHtml += tk.cls ? `<span class="${tk.cls}">${safe}</span>` : safe;
    }

    if (showCursor && !cursorPlaced && (lineUsed < lineFullLen || i === defs.length - 1)) {
      if (rem <= 0) {
        lineHtml += '<span class="mini-code-cursor">▍</span>';
        cursorPlaced = true;
      }
    }
    html += `<div class="mini-code-line">${lineHtml}</div>`;
  }
  miniCodeLinesEl.innerHTML = html;
}

function refreshGreetingTexts() {
  greetingTitleEl.textContent = state.message;
  greetingRecipientEl.textContent = `To: ${state.recipient}`;
  greetingPanelEl.classList.toggle('hidden-by-setting', state.showGreeting === false);
  miniCodeStageEl.classList.toggle('hidden-by-setting', state.enableCode === false);
}

/**
 * Đưa sân khấu về Cảnh 0: Hộp Quà Bự Đứng Chờ Người Nhận Bấm Mở (Dịu Sáng Sang Trọng)
 */
function prepareWaitingGiftStage() {
  if (masterTimeline) {
    masterTimeline.kill();
    masterTimeline = null;
  }
  if (state.loopTimer) {
    clearTimeout(state.loopTimer);
    state.loopTimer = null;
  }

  state.waitingForGiftClick = true;
  state.filmPlaying = false;
  state.filmFinished = false;
  directedRotTarget = null;

  stopMusicBoxLoop();
  if (!state.soundManuallyMuted) {
    state.soundEnabled = false;
    const bs = document.getElementById('btn-sound');
    if (bs) bs.textContent = '♪ Last Christmas: Tắt';
  }

  refreshGreetingTexts();
  buildLetterStanzasDOM();
  if (typeof syncFeatureToggleUI === 'function') syncFeatureToggleUI();

  giftOpenPromptEl.classList.remove('hidden');
  miniCodeStageEl.classList.remove('visible');
  miniCodeLinesEl.innerHTML = '';
  canvas.style.cursor = 'pointer';

  gsap.set(cinemaMemorySubEl, { opacity: 0, y: 12 });
  gsap.set(cinemaLetterStageEl, { opacity: 0 });
  gsap.set([cineLetterEyebrowEl, cineLetterHeadingEl, cineLetterSignEl], { opacity: 0, y: 10 });
  gsap.set(greetingPanelEl, { opacity: 1 });
  gsap.set(greetingTitleWrap, { opacity: 0, clipPath: 'inset(-20% 100% -25% -10%)' });
  gsap.set(greetingOrnamentEl, { opacity: 0, scaleX: 0.72 });
  gsap.set(greetingRecipientEl, { opacity: 0, y: 6 });

  dustSystem.uniforms.uMorph.value = 0.0;
  spiralRibbon.uniforms.uTrace.value = 0.0;
  starTopper.uniforms.uForm.value = 0.0;
  snowfall.uniforms.uOpacity.value = 0.22;
  memoryOrbs.resetAll();
  photoStage.resetAll();
  cometStream.reset();

  // Camera đặt cận cảnh tôn hộp quà lớn ngay chính giữa màn hình
  camControl.zoomMul = 0.62;
  camControl.focusX = 0.0;
  camControl.focusY = -0.22;
  camControl.lookX = 0.0;
  camControl.lookY = 0.02;
  camera.position.set(0, 0.34 + camControl.focusY, camControl.baseZ * camControl.zoomMul);

  giftBox.animState.bodyOpacity = 1.0;
  giftBox.animState.lidOpacity = 1.0;
  giftBox.animState.sparkleOpacity = 0.85;
  giftBox.animState.haloFactor = 0.34;
  giftBox.animState.emissiveBoost = 1.0;
  giftBox.animState.hoverActive = 1.0;
  giftBox.animState.idleSpin = 1.0;
  giftBox.animState.baseY = HERO_BOX_Y;
  giftBox.syncMaterials();

  giftBox.root.position.set(0, HERO_BOX_Y, 0.38);
  giftBox.root.scale.setScalar(HERO_BOX_SCALE);
  giftBox.root.rotation.set(0.14, 0.56, 0);

  giftBox.lidFloatGroup.position.set(0, 0.285, 0);
  giftBox.lidFloatGroup.rotation.set(0, 0, 0);
  giftBox.lidFloatGroup.scale.set(1, 1, 1);
  giftBox.seamGlow.scale.set(1.06, 0.46, 1);
  giftBox.seamGlowMat.opacity = 0.24;
  giftBox.fountainGlowMat.opacity = 0.0;
}

/**
 * Ngay khi người nhận chạm vào Hộp Quà Bự -> Tự động co giãn & diễn trọn bộ phim 3D theo các tính năng đang Bật!
 */
function startCinematicFilmFromGiftClick() {
  if (!state.waitingForGiftClick) return;
  state.waitingForGiftClick = false;
  state.filmPlaying = true;

  giftOpenPromptEl.classList.add('hidden');
  canvas.style.cursor = 'default';

  if (!state.soundManuallyMuted) {
    state.soundEnabled = true;
    const btnSoundEl = document.getElementById('btn-sound');
    if (btnSoundEl) btnSoundEl.textContent = '♪ Last Christmas: Bật';
    startMusicBoxLoop();
  }
  playWishArpeggio();

  refreshGreetingTexts();
  const stanzaEls = buildLetterStanzasDOM();
  const activeMemIndices = getActiveMemoryIndices();
  const hasPhotosAct = activeMemIndices.length > 0;
  const hasLetterAct = state.enableLetter !== false;
  const hasGreetingText = state.showGreeting !== false;
  const S = HERO_BOX_SCALE;

  const tl = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => {
      state.filmPlaying = false;
      state.filmFinished = true;
      directedRotTarget = null;
      shootingStars.spawnOne(0.3, true);

      if (state.autoLoop) {
        state.loopTimer = setTimeout(() => {
          prepareWaitingGiftStage();
          startCinematicFilmFromGiftClick();
        }, 10000);
      }
    }
  });
  masterTimeline = tl;

  // ==========================================================================
  // GÕ NHẸ 4-5 DÒNG CODE TINH TẾ GÓC TRÁI KHI MỞ QUÀ (NẾU ĐANG BẬT)
  // ==========================================================================
  if (state.enableCode !== false) {
    const codeDefs = buildMiniCodeDefinitions(activeMemIndices.length);
    const totalChars = codeDefs.reduce(
      (acc, line) => acc + line.reduce((s, tk) => s + tk.text.length, 0),
      0
    );
    const typerState = { chars: 0 };
    tl.call(() => miniCodeStageEl.classList.add('visible'), null, 0.35);
    tl.to(
      typerState,
      {
        chars: totalChars,
        duration: 4.8,
        ease: 'none',
        onUpdate: () => renderMiniCodeProgress(codeDefs, typerState.chars, true),
        onComplete: () => renderMiniCodeProgress(codeDefs, totalChars, false)
      },
      0.42
    );
  }

  // ==========================================================================
  // CẢNH 1 (0.0s -> 1.15s): HỘP QUÀ BỰ BỪNG MỞ NẮP XOAY 3D HÓA BỤI SAO
  // ==========================================================================
  tl.to(giftBox.animState, { idleSpin: 0.0, duration: 0.3, ease: 'sine.out' }, 0.0);
  tl.to(giftBox.seamGlowMat, { opacity: 0.72, duration: 0.38, ease: 'power2.out' }, 0.0);
  tl.to(giftBox.seamGlow.scale, { x: 1.45, y: 0.72, duration: 0.38, ease: 'power2.out' }, 0.0);

  tl.to(giftBox.root.scale, { x: S * 1.06, y: S * 0.92, z: S * 1.06, duration: 0.22, ease: 'sine.inOut' }, 0.0);
  tl.to(giftBox.root.scale, { x: S, y: S * 1.03, z: S, duration: 0.32, ease: 'back.out(2.2)' }, 0.22);

  tl.to(giftBox.lidFloatGroup.position, { x: 0.22, y: 0.78, z: -0.14, duration: 1.04, ease: 'power2.out' }, 0.26);
  tl.to(giftBox.lidFloatGroup.rotation, { x: -0.82, y: 1.38, z: -0.42, duration: 1.04, ease: 'power2.out' }, 0.26);
  tl.to(giftBox.lidFloatGroup.scale, { x: 0.68, y: 0.68, z: 0.68, duration: 1.04, ease: 'sine.inOut' }, 0.26);
  tl.to(
    giftBox.animState,
    {
      lidOpacity: 0.0,
      duration: 0.82,
      ease: 'sine.inOut',
      onUpdate: () => giftBox.syncMaterials()
    },
    0.48
  );
  tl.to(giftBox.fountainGlowMat, { opacity: 0.76, duration: 0.42, ease: 'sine.out' }, 0.26);

  // ==========================================================================
  // CẢNH 2 (0.30s -> 6.10s): LUỒNG SÁNG SAO CHỔI CHẠY HIỆN HÌNH CÂY THÔNG & NGÔI SAO 3D
  // ==========================================================================
  tl.to(cometStream.st, { opacity: 1.0, duration: 0.22, ease: 'sine.out' }, 0.3);
  tl.to(cometStream.st, { phase: 1.0, duration: 0.92, ease: 'power1.inOut' }, 0.3);

  tl.to(
    camControl,
    {
      zoomMul: 1.0,
      focusX: 0.0,
      focusY: 0.0,
      lookX: 0.0,
      lookY: 0.34,
      duration: 2.5,
      ease: 'power2.inOut'
    },
    0.38
  );

  tl.to(giftBox.fountainGlowMat, { opacity: 0.0, duration: 0.54, ease: 'sine.inOut' }, 0.78);
  tl.to(giftBox.seamGlowMat, { opacity: 0.0, duration: 0.54, ease: 'sine.inOut' }, 0.76);
  tl.to(
    giftBox.animState,
    {
      bodyOpacity: 0.0,
      hoverActive: 0.0,
      duration: 0.54,
      ease: 'sine.inOut',
      onUpdate: () => giftBox.syncMaterials()
    },
    0.78
  );

  tl.to(
    cometStream.st,
    {
      phase: 2.06,
      duration: 4.2,
      ease: 'power1.inOut',
      onUpdate: () => {
        const sweepP = THREE.MathUtils.clamp((cometStream.st.phase - 1.0) / 1.04, 0, 1);
        dustSystem.uniforms.uMorph.value = sweepP;
        spiralRibbon.uniforms.uTrace.value = THREE.MathUtils.clamp((cometStream.st.phase - 1.0) / 0.98, 0, 1);
      }
    },
    1.22
  );

  // Hộp quà nhỏ kết tinh ấm áp khít nắp dưới gốc cây
  tl.call(
    () => {
      giftBox.lidFloatGroup.position.set(0, 0.285, 0);
      giftBox.lidFloatGroup.rotation.set(0, 0, 0);
      giftBox.lidFloatGroup.scale.set(1, 1, 1);
      giftBox.animState.baseY = FLOOR_Y - 0.02;
      giftBox.root.position.set(0, FLOOR_Y - 0.02, 0.72);
      giftBox.root.rotation.set(0.06, 0.56, 0);
      giftBox.root.scale.set(0.84, 0.84, 0.84);
      giftBox.animState.sparkleOpacity = 0.55;
      giftBox.animState.haloFactor = 0.36;
      giftBox.animState.emissiveBoost = 1.15;
    },
    null,
    1.4
  );
  tl.to(
    giftBox.animState,
    {
      bodyOpacity: 0.98,
      lidOpacity: 0.98,
      duration: 0.95,
      ease: 'sine.out',
      onUpdate: () => giftBox.syncMaterials()
    },
    1.44
  );

  tl.to(snowfall.uniforms.uOpacity, { value: 1.0, duration: 2.0, ease: 'sine.inOut' }, 2.6);

  // Vẽ bừng Ngôi Sao 5 Cánh 3D đỉnh cây & các viên pha lê ảnh (nếu đang bật tính năng Xem ảnh)
  tl.to(starTopper.uniforms.uForm, { value: 1.0, duration: 1.05, ease: 'power2.out' }, 5.15);
  tl.to(cometStream.st, { opacity: 0.0, duration: 0.65, ease: 'sine.out' }, 5.38);
  if (hasPhotosAct) {
    memoryOrbs.revealSelected(tl, 5.65, activeMemIndices);
  }

  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  const sideCamX = aspect < 0.85 ? 0.0 : 1.05;
  const sideLookX = aspect < 0.85 ? 0.0 : 0.78;

  let cursorTime = 6.45;

  // ==========================================================================
  // CẢNH 3 (TÙY CHỌN BẬT/TẮT): HÀNH TRÌNH LƯỚT QUA CÁC KHUNG ẢNH KỶ NIỆM 3D
  // ==========================================================================
  if (hasPhotosAct) {
    tl.addLabel('actPhotos', cursorTime);
    tl.to(
      camControl,
      {
        zoomMul: 0.94,
        focusX: sideCamX,
        focusY: 0.08,
        lookX: sideLookX,
        lookY: 0.36,
        duration: 1.35,
        ease: 'power2.inOut'
      },
      cursorTime
    );

    const MEM_START = cursorTime + 0.3;
    const MEM_SLOT_DUR = 3.25;

    activeMemIndices.forEach((memIdx, stepOrder) => {
      const t0 = MEM_START + stepOrder * MEM_SLOT_DUR;
      const card = photoStage.cardItems[memIdx];
      const orb = memoryOrbs.orbs[memIdx];
      const memSnapshot = state.memories[memIdx];
      const showSubForSlot =
        state.showPhotoText !== false &&
        memSnapshot.showText !== false &&
        Boolean(
          (memSnapshot.date && memSnapshot.date.trim()) ||
          (memSnapshot.title && memSnapshot.title.trim()) ||
          (memSnapshot.caption && memSnapshot.caption.trim())
        );

      tl.call(
        () => {
          const mem = state.memories[memIdx];
          if (showSubForSlot) {
            const dStr = (mem.date || '').trim();
            const tStr = (mem.title || '').trim();
            const cStr = (mem.caption || '').trim();
            cineMemDateEl.textContent = dStr;
            cineMemDateEl.style.display = dStr ? '' : 'none';
            cineMemTitleEl.textContent = tStr;
            cineMemTitleEl.style.display = tStr ? '' : 'none';
            cineMemCaptionEl.textContent = cStr;
            cineMemCaptionEl.style.display = cStr ? '' : 'none';
          } else {
            gsap.set(cinemaMemorySubEl, { opacity: 0 });
          }

          const desiredAngle = Math.PI * 0.34;
          const rawTarget = desiredAngle - orb.spec.angle;
          const twoPi = Math.PI * 2;
          const delta = THREE.MathUtils.euclideanModulo(rawTarget - accumulatedRot + Math.PI, twoPi) - Math.PI;
          directedRotTarget = accumulatedRot + delta;
        },
        null,
        t0
      );

      tl.to(orb, { highlightBoost: 1.55, duration: 0.45, ease: 'power2.out' }, t0);
      tl.to(orb, { highlightBoost: 1.0, duration: 0.65, ease: 'sine.inOut' }, t0 + MEM_SLOT_DUR - 0.5);

      tl.to(card, { opacityVal: 1.0, duration: 0.32, ease: 'sine.out' }, t0);
      tl.to(card, { flyProgress: 1.0, duration: 0.92, ease: 'power3.out' }, t0);
      tl.to(card, { sweepVal: 1.0, duration: 0.98, ease: 'power2.inOut' }, t0 + 0.14);
      tl.to(card, { driftProgress: 1.0, duration: MEM_SLOT_DUR, ease: 'none' }, t0);

      const tOut = t0 + MEM_SLOT_DUR - 0.52;
      tl.to(card, { opacityVal: 0.0, duration: 0.5, ease: 'sine.inOut' }, tOut);

      if (showSubForSlot) {
        tl.fromTo(
          cinemaMemorySubEl,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.62, ease: 'power2.out' },
          t0 + 0.28
        );
        tl.to(cinemaMemorySubEl, { opacity: 0, y: -8, duration: 0.44, ease: 'sine.in' }, tOut);
      }
    });

    cursorTime = MEM_START + activeMemIndices.length * MEM_SLOT_DUR + 0.15;
  }

  // ==========================================================================
  // CẢNH 4 (TÙY CHỌN BẬT/TẮT): MƯA SAO BĂNG & LỜI THƯ CHÚC GIỮA TRỜI ĐÊM
  // ==========================================================================
  if (hasLetterAct) {
    const LETTER_START = cursorTime;
    tl.addLabel('actLetter', LETTER_START);

    tl.call(
      () => {
        directedRotTarget = null;
        shootingStars.triggerShower(9);
      },
      null,
      LETTER_START
    );

    tl.to(
      camControl,
      {
        zoomMul: 0.95,
        focusX: sideCamX * 1.05,
        focusY: 0.22,
        lookX: sideLookX * 1.05,
        lookY: 0.56,
        duration: 1.6,
        ease: 'sine.inOut'
      },
      LETTER_START
    );

    tl.set(cinemaLetterStageEl, { opacity: 1 }, LETTER_START + 0.2);
    tl.to(cineLetterEyebrowEl, { opacity: 0.9, y: 0, duration: 0.7, ease: 'power2.out' }, LETTER_START + 0.25);
    tl.to(cineLetterHeadingEl, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }, LETTER_START + 0.55);

    stanzaEls.forEach((stanzaEl, idx) => {
      tl.to(
        stanzaEl,
        { opacity: 1, y: 0, duration: 0.95, ease: 'power2.out' },
        LETTER_START + 1.15 + idx * 1.45
      );
    });

    const signAppearTime = LETTER_START + 1.35 + stanzaEls.length * 1.45;
    tl.call(() => shootingStars.triggerShower(6), null, signAppearTime - 0.3);
    tl.to(cineLetterSignEl, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, signAppearTime);

    const LETTER_END = signAppearTime + 2.85;
    tl.to(
      cinemaLetterStageEl,
      { opacity: 0, duration: 0.95, ease: 'sine.inOut' },
      LETTER_END
    );

    cursorTime = LETTER_END + 0.55;
  }

  // ==========================================================================
  // CẢNH 5 (KHUNG KẾT): TOÀN CẢNH CÂY THÔNG NGÔI SAO & LỜI CHÚC KẾT (NẾU BẬT)
  // ==========================================================================
  const FINALE_START = cursorTime;
  tl.addLabel('actFinale', FINALE_START);

  if (!hasLetterAct) {
    tl.call(
      () => {
        directedRotTarget = null;
        shootingStars.triggerShower(6);
      },
      null,
      FINALE_START + 0.2
    );
  }

  tl.to(
    camControl,
    {
      zoomMul: 1.0,
      focusX: 0.0,
      focusY: 0.0,
      lookX: 0.0,
      lookY: 0.34,
      duration: 1.8,
      ease: 'power2.inOut'
    },
    FINALE_START
  );

  if (hasGreetingText) {
    tl.to(
      greetingTitleWrap,
      {
        opacity: 1,
        clipPath: 'inset(-20% -10% -25% -10%)',
        duration: 1.4,
        ease: 'sine.inOut'
      },
      FINALE_START + 0.45
    );
    tl.to(
      greetingOrnamentEl,
      { opacity: 1, scaleX: 1, duration: 0.85, ease: 'power2.out' },
      FINALE_START + 1.18
    );
    tl.to(
      greetingRecipientEl,
      { opacity: 1, y: 0, duration: 0.95, ease: 'power2.out' },
      FINALE_START + 1.35
    );
  }
}

// ============================================================================
// 11. TƯƠNG TÁC TỐI GIẢN: 1 CHẠM MỞ HỘP QUÀ BỰ + XOAY NHẸ Ở CẢNH KẾT NẾU MUỐN
// ============================================================================
let isPointerDown = false;
let lastPointerX = 0;
let dragDist = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (state.waitingForGiftClick) {
    startCinematicFilmFromGiftClick();
    return;
  }
  isPointerDown = true;
  lastPointerX = e.clientX;
  dragDist = 0;
});

window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
  const ny = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;

  camControl.parallaxX = nx * 0.12;
  camControl.parallaxY = ny * 0.07;

  // Chỉ hiện nhẹ thanh cài đặt khi rê chuột xuống vùng góc dưới phải màn hình
  if (
    window.innerWidth - e.clientX < 470 &&
    window.innerHeight - e.clientY < 96
  ) {
    revealHudTemporarily();
  }

  if (isPointerDown && !state.waitingForGiftClick) {
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    dragDist += Math.abs(dx);
    rotVelocity = -dx * 0.0055;
    accumulatedRot += rotVelocity;
  }
});

window.addEventListener('pointerup', () => {
  isPointerDown = false;
});

// ============================================================================
// 12. VÒNG LẶP RENDER KÉP (BLOOM COMPOSER + CRISP 3D PHOTO STAGE)
// ============================================================================
gsap.ticker.lagSmoothing(0);

let lastTickerTime = 0;
let nextAmbientMeteorTime = 12.0;

gsap.ticker.add((time) => {
  const dt = lastTickerTime > 0 ? Math.min(time - lastTickerTime, 0.1) : 0.016;
  lastTickerTime = time;

  if (state.filmFinished && time > nextAmbientMeteorTime) {
    shootingStars.spawnOne(0, Math.random() < 0.45);
    nextAmbientMeteorTime = time + 5.5 + Math.random() * 4.0;
  }

  if (directedRotTarget !== null && !isPointerDown) {
    accumulatedRot += (directedRotTarget - accumulatedRot) * Math.min(1, dt * 3.2);
  } else if (!isPointerDown) {
    rotVelocity *= Math.pow(0.92, dt * 60);
    const settledTree = THREE.MathUtils.smoothstep(dustSystem.uniforms.uMorph.value, 0.82, 1.0);
    accumulatedRot += rotVelocity + dt * 0.12 * settledTree;
  }

  const targetCamX = camControl.focusX + camControl.parallaxX;
  const targetCamY = 0.34 + camControl.focusY + camControl.parallaxY;
  const targetCamZ = camControl.baseZ * camControl.zoomMul;
  camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 4.5);
  camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 4.5);
  camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 4.5);
  camera.lookAt(camControl.lookX, camControl.lookY, 0);

  bgStars.mat.uniforms.uTime.value = time;
  snowfall.uniforms.uTime.value = time;

  giftBox.update(time, dt);
  cometStream.update(accumulatedRot);

  dustSystem.uniforms.uTime.value = time;
  dustSystem.uniforms.uTreeRot.value = accumulatedRot;

  spiralRibbon.uniforms.uTime.value = time;
  spiralRibbon.uniforms.uTreeRot.value = accumulatedRot;

  starTopper.uniforms.uTime.value = time;

  memoryOrbs.update(time, accumulatedRot);
  photoStage.update(time);
  shootingStars.update(dt);

  composer.render();

  if (photoStage.hasAnyVisible()) {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(cardScene, camera);
    renderer.autoClear = true;
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pr = getOptimalPR();

  computeBaseCamZ();

  renderer.setPixelRatio(pr);
  renderer.setSize(w, h);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  bloomPass.setSize(Math.floor(w * 0.8), Math.floor(h * 0.8));

  bgStars.mat.uniforms.uPixelRatio.value = pr;
  snowfall.uniforms.uPixelRatio.value = pr;
  shootingStars.mat.uniforms.uPixelRatio.value = pr;
  giftBox.bodySparkles.mat.uniforms.uPixelRatio.value = pr;
  giftBox.lidSparkles.mat.uniforms.uPixelRatio.value = pr;
  cometStream.mat.uniforms.uPixelRatio.value = pr;
  dustSystem.uniforms.uPixelRatio.value = pr;
  spiralRibbon.uniforms.uPixelRatio.value = pr;
  starTopper.uniforms.uPixelRatio.value = pr;
});

// ============================================================================
// 13. HỘP THOẠI CÀI ĐẶT & CÔNG TẮC NHANH BẬT / TẮT XEM ẢNH, LỜI CHÚC, CODE
// ============================================================================
const btnTogglePhotos = document.getElementById('btn-toggle-photos');
const btnToggleWishes = document.getElementById('btn-toggle-wishes');
const btnReplay = document.getElementById('btn-replay');
const btnCustomize = document.getElementById('btn-customize');
const btnLockAdmin = document.getElementById('btn-lock-admin');
const btnSound = document.getElementById('btn-sound');
const slashCmdPillEl = document.getElementById('slash-cmd-pill');

const customModal = document.getElementById('custom-modal');
const modalTabBtns = document.querySelectorAll('.modal-tab');
const modalTabPanes = document.querySelectorAll('.modal-tab-pane');

const inputEnablePhotos = document.getElementById('input-enable-photos');
const inputEnablePhotosTab2 = document.getElementById('input-enable-photos-tab2');
const inputShowPhotoText = document.getElementById('input-show-photo-text');
const inputEnableLetter = document.getElementById('input-enable-letter');
const inputEnableLetterTab3 = document.getElementById('input-enable-letter-tab3');
const inputShowGreeting = document.getElementById('input-show-greeting');
const inputEnableCode = document.getElementById('input-enable-code');

const memoriesEditorWrap = document.getElementById('memories-editor-wrap');
const slotTextFieldsWrap = document.getElementById('slot-text-fields-wrap');
const labelSlotShowText = document.getElementById('label-slot-show-text');
const letterEditorWrap = document.getElementById('letter-editor-wrap');

const inputRecipient = document.getElementById('input-recipient');
const inputMessage = document.getElementById('input-message');
const inputAutoLoop = document.getElementById('input-auto-loop');

const memorySlotTabsEl = document.getElementById('memory-slot-tabs');
const slotLivePreviewCard = document.getElementById('slot-live-preview-card');
const slotLiveHeadingEl = document.getElementById('slot-live-heading');
const slotLivePreviewImg = document.getElementById('slot-live-preview-img');
const btnThumbPick = document.getElementById('btn-thumb-pick');
const btnPickMemFile = document.getElementById('btn-pick-mem-file');
const inputSlotEnabled = document.getElementById('input-slot-enabled');
const inputSlotShowText = document.getElementById('input-slot-show-text');
const inputMemTitle = document.getElementById('input-mem-title');
const inputMemDate = document.getElementById('input-mem-date');
const inputMemCaption = document.getElementById('input-mem-caption');
const inputMemFile = document.getElementById('input-mem-file');
const btnResetMemPhoto = document.getElementById('btn-reset-mem-photo');
const memPhotoStatus = document.getElementById('mem-photo-status');

const defaultThumbCache = new Map();
function getDefaultThumbUrl(idx) {
  if (!defaultThumbCache.has(idx)) {
    defaultThumbCache.set(idx, getRomanticArtworkCanvas(idx).toDataURL('image/jpeg', 0.72));
  }
  return defaultThumbCache.get(idx);
}

function getSlotPreviewSrc(mem, idx) {
  return (mem && mem.photo) ? mem.photo : getDefaultThumbUrl(idx);
}

const inputLetterHeading = document.getElementById('input-letter-heading');
const inputLetterSign = document.getElementById('input-letter-sign');
const inputLetterBody = document.getElementById('input-letter-body');

const btnCopyLink = document.getElementById('btn-copy-link');
const btnResetDefaults = document.getElementById('btn-reset-defaults');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const btnLockModal = document.getElementById('btn-lock-modal');
const btnApplyModal = document.getElementById('btn-apply-modal');
const shareLinkWrap = document.getElementById('share-link-wrap');
const shareLinkInput = document.getElementById('share-link-input');
const copyFeedback = document.getElementById('copy-feedback');

let slashToastTimer = null;
function showSlashPillMessage(text, autoHideMs = 2600) {
  if (!slashCmdPillEl) return;
  slashCmdPillEl.textContent = text;
  slashCmdPillEl.classList.remove('hidden');
  if (slashToastTimer) clearTimeout(slashToastTimer);
  if (autoHideMs > 0) {
    slashToastTimer = setTimeout(() => {
      slashCmdPillEl.classList.add('hidden');
    }, autoHideMs);
  }
}

function setAdminMode(enabled, opts = {}) {
  state.isAdmin = Boolean(enabled);
  document.body.classList.toggle('viewer-locked', !state.isAdmin);
  document.body.classList.toggle('admin-unlocked', state.isAdmin);

  if (state.isAdmin) {
    hudControlsEl.classList.remove('idle-hidden');
    if (opts.toast !== false) {
      showSlashPillMessage('🛠 Đã mở quyền Quản trị (/admin)', 2800);
    }
    if (opts.openModal) {
      openCustomizeModal('tab-general', 0);
    }
  } else {
    customModal.classList.add('hidden');
    hudControlsEl.classList.add('idle-hidden');
    // Dọn sạch dấu vết /admin trên thanh địa chỉ để xem đúng như người nhận
    const cleanUrl = new URL(window.location.href);
    if (cleanUrl.pathname.replace(/\/+$/, '').toLowerCase().endsWith('/admin')) {
      cleanUrl.pathname = getAppBasePath();
    }
    cleanUrl.searchParams.delete('admin');
    if (cleanUrl.hash.toLowerCase() === '#admin') {
      cleanUrl.hash = '';
    }
    window.history.replaceState({}, '', cleanUrl.toString());
    if (opts.toast !== false) {
      showSlashPillMessage('🔒 Đã khóa về chế độ Người nhận (gõ /admin để sửa)', 2600);
    }
  }
}

function syncFeatureToggleUI() {
  const photosOn = state.enablePhotos !== false && getActiveMemoryIndices().length > 0;
  const wishesOn = state.enableLetter !== false || state.showGreeting !== false;

  if (btnTogglePhotos) {
    btnTogglePhotos.textContent = photosOn ? '🖼 Ảnh: Bật' : '🖼 Ảnh: Tắt';
    btnTogglePhotos.classList.toggle('is-on', photosOn);
    btnTogglePhotos.classList.toggle('is-off', !photosOn);
  }
  if (btnToggleWishes) {
    btnToggleWishes.textContent = wishesOn ? '💌 Lời chúc: Bật' : '💌 Lời chúc: Tắt';
    btnToggleWishes.classList.toggle('is-on', wishesOn);
    btnToggleWishes.classList.toggle('is-off', !wishesOn);
  }
}

function syncSlotTextFieldsDisabledState() {
  const globalTextOn = inputShowPhotoText.checked;
  const slotTextOn = inputSlotShowText.checked;
  if (labelSlotShowText) {
    labelSlotShowText.classList.toggle('is-disabled', !globalTextOn);
  }
  if (slotTextFieldsWrap) {
    slotTextFieldsWrap.classList.toggle('is-disabled', !globalTextOn || !slotTextOn);
  }
}

function syncModalEditorDisabledStates() {
  const pOn = inputEnablePhotos.checked;
  const lOn = inputEnableLetter.checked;
  inputEnablePhotosTab2.checked = pOn;
  inputEnableLetterTab3.checked = lOn;
  memoriesEditorWrap.classList.toggle('is-disabled', !pOn);
  letterEditorWrap.classList.toggle('is-disabled', !lOn);
  syncSlotTextFieldsDisabledState();
}

inputEnablePhotos.addEventListener('change', () => {
  inputEnablePhotosTab2.checked = inputEnablePhotos.checked;
  syncModalEditorDisabledStates();
});

inputEnablePhotosTab2.addEventListener('change', () => {
  inputEnablePhotos.checked = inputEnablePhotosTab2.checked;
  syncModalEditorDisabledStates();
});

inputShowPhotoText.addEventListener('change', () => {
  syncSlotTextFieldsDisabledState();
});

inputEnableLetter.addEventListener('change', () => {
  inputEnableLetterTab3.checked = inputEnableLetter.checked;
  syncModalEditorDisabledStates();
});

inputEnableLetterTab3.addEventListener('change', () => {
  inputEnableLetter.checked = inputEnableLetterTab3.checked;
  syncModalEditorDisabledStates();
});

function switchModalTab(tabId) {
  modalTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  modalTabPanes.forEach((p) => p.classList.toggle('active', p.id === tabId));
}

modalTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchModalTab(btn.dataset.tab));
});

let draftMemories = [];

function saveCurrentSlotDraft() {
  if (!draftMemories[state.editingSlotIdx]) return;
  draftMemories[state.editingSlotIdx].enabled = inputSlotEnabled.checked;
  draftMemories[state.editingSlotIdx].showText = inputSlotShowText.checked;
  draftMemories[state.editingSlotIdx].title = inputMemTitle.value.trim();
  draftMemories[state.editingSlotIdx].date = inputMemDate.value.trim();
  draftMemories[state.editingSlotIdx].caption = inputMemCaption.value.trim();
}

function loadSlotIntoForm(slotIdx, customStatusMsg = null) {
  state.editingSlotIdx = slotIdx;
  const mem = draftMemories[slotIdx];
  inputSlotEnabled.checked = mem.enabled !== false;
  inputSlotShowText.checked = mem.showText !== false;
  inputMemTitle.value = mem.title || '';
  inputMemDate.value = mem.date || '';
  inputMemCaption.value = mem.caption || '';

  if (slotLiveHeadingEl) {
    slotLiveHeadingEl.textContent = `Đang chỉnh: Cảnh ảnh 0${slotIdx + 1}`;
  }
  if (slotLivePreviewImg) {
    slotLivePreviewImg.src = getSlotPreviewSrc(mem, slotIdx);
  }
  if (btnPickMemFile) {
    btnPickMemFile.textContent = mem.photo
      ? `📷 Thay ảnh khác cho Ảnh 0${slotIdx + 1}`
      : `📷 Chọn ảnh từ máy cho Ảnh 0${slotIdx + 1}`;
  }

  memPhotoStatus.classList.remove('is-error');
  if (customStatusMsg) {
    memPhotoStatus.textContent = customStatusMsg;
  } else {
    memPhotoStatus.textContent = mem.photo
      ? `✓ Ảnh 0${slotIdx + 1} đang dùng ảnh riêng của bạn`
      : `Ảnh 0${slotIdx + 1} đang dùng tranh minh họa sao đêm`;
  }

  memorySlotTabsEl.querySelectorAll('.slot-chip').forEach((chip, idx) => {
    chip.classList.toggle('active', idx === slotIdx);
    chip.classList.toggle('slot-off', draftMemories[idx].enabled === false);
    const thumbImg = chip.querySelector('.slot-chip-thumb');
    if (thumbImg) thumbImg.src = getSlotPreviewSrc(draftMemories[idx], idx);
    const hiddenTag = chip.querySelector('.slot-chip-hidden-tag');
    if (hiddenTag) hiddenTag.style.display = draftMemories[idx].enabled === false ? '' : 'none';
  });
  syncSlotTextFieldsDisabledState();
}

inputSlotEnabled.addEventListener('change', () => {
  if (!draftMemories[state.editingSlotIdx]) return;
  draftMemories[state.editingSlotIdx].enabled = inputSlotEnabled.checked;
  renderSlotChips();
});

inputSlotShowText.addEventListener('change', () => {
  if (!draftMemories[state.editingSlotIdx]) return;
  draftMemories[state.editingSlotIdx].showText = inputSlotShowText.checked;
  syncSlotTextFieldsDisabledState();
});

function renderSlotChips() {
  memorySlotTabsEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isOff = draftMemories[i] && draftMemories[i].enabled === false;
    btn.className = `slot-chip${i === state.editingSlotIdx ? ' active' : ''}${isOff ? ' slot-off' : ''}`;

    const img = document.createElement('img');
    img.className = 'slot-chip-thumb';
    img.alt = `Ảnh 0${i + 1}`;
    img.src = getSlotPreviewSrc(draftMemories[i], i);

    const lbl = document.createElement('span');
    lbl.className = 'slot-chip-label';
    lbl.textContent = `Ảnh 0${i + 1}`;

    const hiddenTag = document.createElement('span');
    hiddenTag.className = 'slot-chip-hidden-tag';
    hiddenTag.textContent = 'Ẩn';
    hiddenTag.style.display = isOff ? '' : 'none';

    btn.appendChild(img);
    btn.appendChild(lbl);
    btn.appendChild(hiddenTag);

    btn.addEventListener('click', () => {
      saveCurrentSlotDraft();
      loadSlotIntoForm(i);
    });
    memorySlotTabsEl.appendChild(btn);
  }
}

function openCustomizeModal(initialTab = 'tab-general', slotIdx = 0) {
  if (!state.isAdmin) return;
  draftMemories = state.memories.map((m) => ({
    ...m,
    enabled: m.enabled !== false,
    showText: m.showText !== false
  }));
  inputEnablePhotos.checked = state.enablePhotos !== false;
  inputEnablePhotosTab2.checked = state.enablePhotos !== false;
  inputShowPhotoText.checked = state.showPhotoText !== false;
  inputEnableLetter.checked = state.enableLetter !== false;
  inputEnableLetterTab3.checked = state.enableLetter !== false;
  inputShowGreeting.checked = state.showGreeting !== false;
  inputEnableCode.checked = state.enableCode !== false;

  inputRecipient.value = state.recipient;
  inputMessage.value = state.message;
  inputAutoLoop.checked = Boolean(state.autoLoop);

  inputLetterHeading.value = state.letterHeading || `Gửi ${state.recipient} thương mến,`;
  inputLetterSign.value = state.letterSign || '';
  inputLetterBody.value = state.letterBody || '';

  syncModalEditorDisabledStates();
  state.editingSlotIdx = slotIdx;
  renderSlotChips();
  loadSlotIntoForm(slotIdx);

  copyFeedback.textContent = '';
  if (shareLinkWrap) shareLinkWrap.classList.add('hidden');
  switchModalTab(initialTab);
  customModal.classList.remove('hidden');
}

function triggerMemFilePicker() {
  // Xóa value cũ trước khi mở hộp thoại để chọn lại bất kỳ file nào cũng luôn kích hoạt sự kiện change
  inputMemFile.value = '';
  inputMemFile.click();
}

if (btnPickMemFile) {
  btnPickMemFile.addEventListener('click', triggerMemFilePicker);
}
if (btnThumbPick) {
  btnThumbPick.addEventListener('click', triggerMemFilePicker);
}

let pendingPhotoDecodePromise = null;

async function handleSelectedPhotoFile(file, targetSlotIdx = state.editingSlotIdx) {
  if (!file) return;
  memPhotoStatus.classList.remove('is-error');
  memPhotoStatus.textContent = `⏳ Đang xử lý & lưu ảnh mới cho Ảnh 0${targetSlotIdx + 1}...`;

  const task = (async () => {
    try {
      const dataUrl = await compressImageFile(file);
      if (draftMemories[targetSlotIdx]) {
        draftMemories[targetSlotIdx].photo = dataUrl;
        draftMemories[targetSlotIdx].enabled = true;
      }
      // Lưu trực tiếp ngay vào state + đợi IndexedDB commit hoàn tất để F5 ngay lập tức cũng giữ chắc chắn ảnh mới!
      if (state.memories[targetSlotIdx]) {
        state.memories[targetSlotIdx].photo = dataUrl;
        state.memories[targetSlotIdx].enabled = true;
        photoStage.refreshCardTexture(targetSlotIdx);
        await Promise.all([saveStateToStorage(), savePresetToServer(state)]);
        syncFeatureToggleUI();
      }

      if (state.editingSlotIdx === targetSlotIdx) {
        loadSlotIntoForm(targetSlotIdx, `✓ Đã thay & lưu ảnh mới cho Ảnh 0${targetSlotIdx + 1} (${file.name})`);
      } else {
        renderSlotChips();
      }
    } catch (err) {
      console.error('Lỗi đọc ảnh:', err);
      memPhotoStatus.classList.add('is-error');
      memPhotoStatus.textContent = '⚠ Không đọc được file này — vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP!';
    }
  })();

  pendingPhotoDecodePromise = task;
  await task;
  if (pendingPhotoDecodePromise === task) pendingPhotoDecodePromise = null;
}

inputMemFile.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const targetSlotIdx = state.editingSlotIdx;
  await handleSelectedPhotoFile(file, targetSlotIdx);
  inputMemFile.value = '';
});

// Hỗ trợ kéo-thả trực tiếp file ảnh từ máy tính vào khung xem trước để thay ảnh nhanh
if (slotLivePreviewCard) {
  slotLivePreviewCard.addEventListener('dragover', (e) => {
    e.preventDefault();
    slotLivePreviewCard.classList.add('is-dragover');
  });
  slotLivePreviewCard.addEventListener('dragleave', () => {
    slotLivePreviewCard.classList.remove('is-dragover');
  });
  slotLivePreviewCard.addEventListener('drop', async (e) => {
    e.preventDefault();
    slotLivePreviewCard.classList.remove('is-dragover');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      await handleSelectedPhotoFile(file, state.editingSlotIdx);
    }
  });
}

btnResetMemPhoto.addEventListener('click', async () => {
  const targetSlotIdx = state.editingSlotIdx;
  if (draftMemories[targetSlotIdx]) {
    draftMemories[targetSlotIdx].photo = null;
  }
  if (state.memories[targetSlotIdx]) {
    state.memories[targetSlotIdx].photo = null;
    photoStage.refreshCardTexture(targetSlotIdx);
    await Promise.all([saveStateToStorage(), savePresetToServer(state)]);
  }
  loadSlotIntoForm(targetSlotIdx, `Đã đổi Ảnh 0${targetSlotIdx + 1} về tranh minh họa sao đêm`);
});

btnCustomize.addEventListener('click', () => openCustomizeModal('tab-general', 0));

btnCancelModal.addEventListener('click', () => {
  customModal.classList.add('hidden');
});

customModal.addEventListener('click', (e) => {
  if (e.target === customModal) {
    customModal.classList.add('hidden');
  }
});

function buildViewerShareUrl(recipientVal, messageVal, flags = state, giftId = '') {
  const u = new URL(getAppBasePath(), window.location.origin);
  if (giftId) {
    u.searchParams.set('id', giftId);
  }
  u.searchParams.set('to', recipientVal);
  if (messageVal && messageVal !== 'Merry Christmas') {
    u.searchParams.set('msg', messageVal);
  }
  if (!giftId) {
    if (flags.enablePhotos === false) u.searchParams.set('photos', '0');
    if (flags.showPhotoText === false) u.searchParams.set('ptext', '0');
    if (flags.enableLetter === false) u.searchParams.set('letter', '0');
    if (flags.showGreeting === false) u.searchParams.set('greet', '0');
    if (flags.enableCode === false) u.searchParams.set('code', '0');
  }
  return u.toString();
}

async function persistAdminChanges() {
  const pLocal = saveStateToStorage();
  const pServer = savePresetToServer(state);
  syncFeatureToggleUI();
  refreshGreetingTexts();
  await Promise.all([pLocal, pServer]);
}

function applyDraftFormIntoState() {
  saveCurrentSlotDraft();
  state.enablePhotos = inputEnablePhotos.checked;
  state.showPhotoText = inputShowPhotoText.checked;
  state.enableLetter = inputEnableLetter.checked;
  state.showGreeting = inputShowGreeting.checked;
  state.enableCode = inputEnableCode.checked;
  state.recipient = inputRecipient.value.trim() || 'Quynh Anh';
  state.message = inputMessage.value.trim() || 'Merry Christmas';
  state.autoLoop = inputAutoLoop.checked;
  state.letterHeading = inputLetterHeading.value.trim() || `Gửi ${state.recipient} thương mến,`;
  state.letterSign = inputLetterSign.value.trim() || 'Thương gửi ngàn điều ước ✦';
  state.letterBody = inputLetterBody.value.trim();
  state.memories = draftMemories.map((m) => ({ ...m }));
  photoStage.refreshAllTextures();
}

// Công tắc nhanh trên thanh HUD (chỉ hiển thị khi đang ở /admin)
btnTogglePhotos.addEventListener('click', () => {
  if (!state.isAdmin) return;
  const currentlyOn = state.enablePhotos !== false && getActiveMemoryIndices().length > 0;
  state.enablePhotos = !currentlyOn;
  if (state.enablePhotos && state.memories.every((m) => m.enabled === false)) {
    state.memories.forEach((m) => {
      m.enabled = true;
    });
  }
  persistAdminChanges();

  if (state.waitingForGiftClick) return;
  prepareWaitingGiftStage();
  startCinematicFilmFromGiftClick();
});

btnToggleWishes.addEventListener('click', () => {
  if (!state.isAdmin) return;
  const currentlyOn = state.enableLetter !== false || state.showGreeting !== false;
  const nextOn = !currentlyOn;
  state.enableLetter = nextOn;
  state.showGreeting = nextOn;
  persistAdminChanges();

  if (state.waitingForGiftClick) return;

  if (state.filmFinished) {
    gsap.set(cinemaLetterStageEl, { opacity: 0 });
    if (nextOn) {
      gsap.to(greetingTitleWrap, {
        opacity: 1,
        clipPath: 'inset(-20% -10% -25% -10%)',
        duration: 0.75,
        ease: 'sine.out'
      });
      gsap.to(greetingOrnamentEl, { opacity: 1, scaleX: 1, duration: 0.65, ease: 'power2.out' });
      gsap.to(greetingRecipientEl, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' });
    }
    return;
  }

  prepareWaitingGiftStage();
  startCinematicFilmFromGiftClick();
});

if (btnLockAdmin) {
  btnLockAdmin.addEventListener('click', () => setAdminMode(false));
}

btnCopyLink.addEventListener('click', async () => {
  if (!state.isAdmin) return;
  if (pendingPhotoDecodePromise) {
    await pendingPhotoDecodePromise;
  }
  copyFeedback.textContent = '⏳ Đang lưu gói quà & tạo link gửi người nhận...';
  applyDraftFormIntoState();
  await saveStateToStorage();

  let giftId = '';
  try {
    const resp = await createGiftSnapshotOnServer(state);
    if (resp && resp.giftId) giftId = resp.giftId;
  } catch (err) {
    console.warn('Fallback link tĩnh:', err);
    await savePresetToServer(state);
  }

  const shareUrl = buildViewerShareUrl(state.recipient, state.message, state, giftId);
  if (shareLinkWrap && shareLinkInput) {
    shareLinkInput.value = shareUrl;
    shareLinkWrap.classList.remove('hidden');
    shareLinkInput.focus();
    shareLinkInput.select();
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    copyFeedback.textContent = '✓ Đã lưu & sao chép Link gửi người nhận (đã khóa chỉnh sửa, người nhận chỉ mở quà xem phim)!';
  } catch {
    copyFeedback.textContent = '✓ Đã tạo Link gửi người nhận ở ô bên trên — bạn hãy sao chép gửi đi nhé!';
  }
});

btnResetDefaults.addEventListener('click', async () => {
  if (!state.isAdmin) return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('noel_3d_memories_v1');
  await clearPhotosFromIndexedDB();
  const fresh = getDefaultConfig('Quynh Anh', 'Merry Christmas');
  Object.assign(state, fresh, { isAdmin: true });
  photoStage.refreshAllTextures();
  await persistAdminChanges();
  customModal.classList.add('hidden');
  prepareWaitingGiftStage();
});

btnApplyModal.addEventListener('click', async () => {
  if (!state.isAdmin) return;
  if (pendingPhotoDecodePromise) {
    await pendingPhotoDecodePromise;
  }
  applyDraftFormIntoState();
  await persistAdminChanges();

  customModal.classList.add('hidden');
  showSlashPillMessage('✓ Đã lưu chốt cấu hình mặc định!', 2400);
  prepareWaitingGiftStage();
});

if (btnLockModal) {
  btnLockModal.addEventListener('click', async () => {
    if (!state.isAdmin) return;
    if (pendingPhotoDecodePromise) {
      await pendingPhotoDecodePromise;
    }
    applyDraftFormIntoState();
    await persistAdminChanges();
    prepareWaitingGiftStage();
    setAdminMode(false);
  });
}

const inputCustomAudio = document.getElementById('input-custom-audio');
const btnResetAudio = document.getElementById('btn-reset-audio');
const audioSourceStatus = document.getElementById('audio-source-status');

if (inputCustomAudio) {
  inputCustomAudio.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    attachCustomAudioBlob(file, file.name);
    await saveCustomAudioBlob(file, file.name);
    if (state.soundEnabled) {
      startMusicBoxLoop();
    }
    inputCustomAudio.value = '';
  });
}

if (btnResetAudio) {
  btnResetAudio.addEventListener('click', async () => {
    usingCustomMp3 = false;
    if (customAudioEl) customAudioEl.pause();
    await clearCustomAudioBlob();
    if (audioSourceStatus) {
      audioSourceStatus.textContent = 'Đang dùng Hộp nhạc Last Christmas tích hợp sẵn';
    }
    if (state.soundEnabled) {
      startMusicBoxLoop();
    }
  });
}

btnReplay.addEventListener('click', () => {
  stopMusicBoxLoop();
  if (!state.soundManuallyMuted) {
    state.soundEnabled = false;
    btnSound.textContent = '♪ Last Christmas: Tắt';
  }
  prepareWaitingGiftStage();
});

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  state.soundManuallyMuted = !state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? '♪ Last Christmas: Bật' : '♪ Last Christmas: Tắt';
  if (state.soundEnabled) {
    startMusicBoxLoop();
  } else {
    stopMusicBoxLoop();
  }
});

// Bộ lắng nghe lệnh gõ bàn phím `/admin` (và `/lock` để khóa lại) ngay trên trang web
let slashBuffer = '';
let slashClearTimer = null;

function resetSlashBuffer(hidePill = true) {
  slashBuffer = '';
  if (slashClearTimer) {
    clearTimeout(slashClearTimer);
    slashClearTimer = null;
  }
  if (hidePill && slashCmdPillEl) {
    slashCmdPillEl.classList.add('hidden');
  }
}

function evaluateSlashCommand(cmdRaw) {
  const cmd = cmdRaw.trim().toLowerCase();
  if (cmd === '/admin') {
    resetSlashBuffer(false);
    setAdminMode(true, { openModal: true });
    return true;
  }
  if (cmd === '/lock' || cmd === '/exit') {
    resetSlashBuffer(false);
    setAdminMode(false);
    return true;
  }
  return false;
}

window.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  const isTypingField = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

  if (!customModal.classList.contains('hidden')) {
    if (e.key === 'Escape') customModal.classList.add('hidden');
    return;
  }

  if (!isTypingField) {
    if (e.key === '/') {
      e.preventDefault();
      slashBuffer = '/';
      showSlashPillMessage('Lệnh: /', 4500);
      if (slashClearTimer) clearTimeout(slashClearTimer);
      slashClearTimer = setTimeout(() => resetSlashBuffer(true), 4500);
      return;
    }

    if (slashBuffer.startsWith('/')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetSlashBuffer(true);
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        slashBuffer = slashBuffer.slice(0, -1);
        if (!slashBuffer) {
          resetSlashBuffer(true);
        } else {
          showSlashPillMessage(`Lệnh: ${slashBuffer}`, 4500);
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!evaluateSlashCommand(slashBuffer)) {
          showSlashPillMessage(`⚠ Lệnh không hợp lệ (${slashBuffer}) — gõ /admin để mở Quản trị`, 2400);
          slashBuffer = '';
        }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        slashBuffer = (slashBuffer + e.key).slice(0, 16);
        showSlashPillMessage(`Lệnh: ${slashBuffer}`, 4500);
        if (slashClearTimer) clearTimeout(slashClearTimer);
        slashClearTimer = setTimeout(() => resetSlashBuffer(true), 4500);
        evaluateSlashCommand(slashBuffer);
        return;
      }
    }
  }

  if ((e.key === ' ' || e.key === 'Enter') && state.waitingForGiftClick) {
    e.preventDefault();
    startCinematicFilmFromGiftClick();
    return;
  }
  if (e.key === 'r' || e.key === 'R') {
    prepareWaitingGiftStage();
  } else if ((e.key === 'c' || e.key === 'C') && state.isAdmin) {
    openCustomizeModal('tab-general', 0);
  }
});

// Khởi tạo trạng thái khóa Người nhận hoặc mở Quản trị nếu vào qua URL /admin
prepareWaitingGiftStage();
if (state.isAdmin) {
  setAdminMode(true, { openModal: true, toast: true });
} else {
  setAdminMode(false, { toast: false });
}
