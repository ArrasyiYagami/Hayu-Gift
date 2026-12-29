/* ======================================================================
   BIRTHDAY QUEST — script.js
   ======================================================================

   ★★★  GANTI SEMUA DATA DI SINI  ★★★
   ------------------------------------------------------------------
   Cukup edit objek CONFIG di bawah ini. Tidak perlu menyentuh kode
   lain. Simpan file, refresh browser, selesai.

   FOTO (letakkan di folder ./assets/):
     foto-utama.jpg     -> foto terbaik pacarmu ( persegi )
     kenangan-1.jpg ..  -> 4 foto untuk Memory Lane
     kenangan-4.jpg
   Ganti path di bawah kalau nama file fotomu berbeda.

   LAGU BACKSOUND (fitur baru):
   - Taruh file lagu di folder ./assets/  (mis. "lagu.mp3",
     boleh juga .ogg / .m4a / .wav).
   - Atur nama file & volume di CONFIG paling atas ( lagu: & volumeLagu: ).
   - Lagu otomatis diputar berulang (loop) mulai dari sentuhan/klik
     pertama. Tombol suara di kanan atas mematikan semuanya.
   - Kalau file lagu tidak ada, musik chiptune bawaan dipakai lagi.
   ====================================================================== */

const CONFIG = {

  /* ★★★ BARU: LAGU BACKSOUND — GANTI DI SINI ★★★
     1. Taruh file lagumu di folder  assets/  (mis. "lagu.mp3").
        Format: .mp3 / .ogg / .m4a / .wav — semuanya bisa.
     2. Tulis nama filenya di baris "lagu:" di bawah ini.
     3. Selesai — lagu otomatis diputar berulang (loop) mulai dari
        sentuhan/klik pertama. Kosongkan ("") untuk musik bawaan. */
  lagu: "./assets/lagu.mp3",

  // Volume lagu: 0.0 (diam) s/d 1.0 (paling keras). Kecilkan kalau kekerasan.
  volumeLagu: 0.55,

  // GANTI: nama panggilan pacarmu (tampil besar di title screen)
  nama: "Sayangku",

  // GANTI: umur barunya
  umur: 16,

  // GANTI: subtitle kecil di title screen
  subtitle: "Sebuah dunia kecil dibuat khusus untuk hari ini.",

  // GANTI: path foto utama (Character Sheet)
  fotoUtama: "./assets/foto-utama.jpg",

  // GANTI: kartu status RPG. persen = panjang bar (0-100).
  // nilai boleh apa saja (teks lucu juga boleh).
  stats: [
    { label: "Kebaikan",  nilai: "999",         persen: 100 },
    { label: "Level Cute", nilai: "MAX",        persen: 100 },
    { label: "Energi",    nilai: "Butuh Mam",  persen: 22  },
    { label: "Charm",     nilai: "Over 9000",   persen: 96  },
  ],

  // GANTI: class & flavor text di kartu
  charClass: "Class: Pemilik Hatiku",
  charFlavor: "Status: Sayangnya acuu — buff permanen: senyumnya.",

  // GANTI: 3 item quest di stage 2 (urutan & ikon: gift / star / coffee)
  questItems: [
    { icon: "gift",   nama: "Kado"   },
    { icon: "star",   nama: "Bintang" },
    { icon: "coffee", nama: "Kopi"   },
  ],

  // GANTI: 4 kenangan untuk Memory Lane.
  // foto, judul, tanggal, caption singkat yang manis.
  kenangan: [
    {
      foto: "./assets/kenangan-1.jpg",
      judul: "Pertama kali...",
      tanggal: "31 Januari 2026",
      caption: "Awal dari semua perjalanan kita dimulai...",
    },
    {
      foto: "./assets/kenangan-2.jpg",
      judul: "FOTO CANTIK KAMU",
      tanggal: "28 Desember 2026",
      caption: "My love izin keluar main.",
    },
    {
      foto: "./assets/kenangan-3.jpg",
      judul: "YEYY LULUS",
      tanggal: "4 Juni 2026",
      caption: "Hari bahagia dimana kamu sudah makin dewasa dengan naik jenjang sekolah.",
    },
    {
      foto: "./assets/kenangan-4.jpg",
      judul: "BEST PERFORM",
      tanggal: "14 Desember 2026",
      caption: "Perform English Camp yang paling aku tunggu dan kamu bener bener buat aku bangga.",
    },
  ],

  // GANTI: ISI SURAT. Ditampilkan dengan efek ketikan di kotak dialog.
  // Token yang bisa dipakai: {{nama}} dan {{umur}}
  surat: [
    "Hai, Hayu My Lovely Person... selamat ulang tahun yang ke 16 barakallah fii umrik, ya.\nKalau hidup ini sebuah game, hari ini kamu resmi naik level — dan aku beruntung sekali karena boleh ikut di party-mu.",
    "Terima kasih sudah jadi tempat pulang paling nyaman, pendengar paling sabar, dan alasan hari-hari beratku terasa seperti side quest yang seru.",
    "Di level baru ini aku cuma punya satu harapan: semoga impianimu terbuka satu per satu, seperti checkpoint yang selalu berhasil kamu capai. Dan kalau lawannya terlalu kuat, ingat — kamu tidak pernah sendirian. Aku selalu di slot pertama party-mu.",
    "Selamat naik level, Hayu.\nKuota 'disayang' untuk kamu itu unlimited, tanpa syarat, sampai kapan pun.\n\n— dari orang yang pilihannya selalu kamu.",
  ],
};

/* ======================================================================
   DIBAWAH INI TIDAK PERLU DIEDIT (kecuali kamu ingin bereksperimen)
   ====================================================================== */

/* ---------------- helper DOM & umum ---------------------------------- */
const $ = (id) => document.getElementById(id);
const el = (id) => $(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const rand = (a, b) => a + Math.random() * (b - a);
const DEG = Math.PI / 180;
function hash2(i, j) { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
function lerpAngle(a, b, t) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
const isTouch = matchMedia("(pointer: coarse)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- ikon SVG pixel-art kustom -------------------------- */
const ICONS = {
  heart: [
    ".XX.XX.",
    "XXXXXXX",
    "XXXXXXX",
    ".XXXXX.",
    "..XXX..",
    "...X...",
  ],
  gift: [
    "...XX...",
    "..X..X..",
    "XXXXXXXX",
    ".XXXXXX.",
    ".X.XX.X.",
    ".X.XX.X.",
    ".X.XX.X.",
    "XXXXXXXX",
  ],
  star: [
    "...X....",
    "..XXX...",
    "XXXXXXXX",
    ".XXXXXX.",
    "..XXXX..",
    ".XX..XX.",
  ],
  coffee: [
    "XXXXXX..",
    "XXXXXX.X",
    "XXXXXX.X",
    "XXXXXX.X",
    "XXXXXX..",
    ".XXXX...",
    "..XX....",
  ],
  arrow: [
    "X.......",
    "XX......",
    "XXX.....",
    "XXXX....",
    "XXX.....",
    "XX......",
    "X.......",
  ],
  close: [
    "XX....XX",
    "XXX..XXX",
    ".XXXXXX.",
    "..XXXX..",
    "..XXXX..",
    ".XXXXXX.",
    "XXX..XXX",
    "XX....XX",
  ],
  sound: [
    "..X.....",
    ".XX..X..",
    "XXX...X.",
    "XXX.X.X.",
    "XXX...X.",
    ".XX..X..",
    "..X.....",
  ],
  soundOff: [
    "..X.....",
    ".XX.....",
    "XXX.X.X.",
    "XXX..X..",
    "XXX.X.X.",
    ".XX.....",
    "..X.....",
  ],
};

function pixelIconSVG(name) {
  const pat = ICONS[name] || ICONS.star;
  const rows = pat.length, cols = Math.max(...pat.map((r) => r.length));
  const s = Math.floor(16 / Math.max(rows, cols)) || 2;
  let rects = "";
  pat.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === "X") {
        rects += `<rect x="${i * s}" y="${j * s}" width="${s}" height="${s}"/>`;
      }
    }
  });
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((n) => {
    n.innerHTML = pixelIconSVG(n.dataset.icon);
  });
}

/* ---------------- placeholder foto kalau file hilang ------------------ */
function makeFallbackImage() {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const g = c.getContext("2d");
    g.fillStyle = "#2a1f4d"; g.fillRect(0, 0, 48, 48);
    g.fillStyle = "#3a2a66"; for (let y = 0; y < 48; y += 6) g.fillRect(0, y, 48, 3);
    g.fillStyle = "#ff6b8a";
    const h = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    h.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "X") g.fillRect(8 + i * 4, 12 + j * 4, 4, 4); });
    return c.toDataURL();
  } catch (e) { return ""; }
}
const FALLBACK_IMG = makeFallbackImage();
function guardImg(img) {
  img.addEventListener("error", () => { if (FALLBACK_IMG) img.src = FALLBACK_IMG; }, { once: true });
}

/* ======================================================================
   AUDIO — chiptune kecil via WebAudio (tanpa file mp3, tetap ringan)
   ====================================================================== */
const AudioSys = (() => {
  let ctx = null, master = null, sfxGain = null, musicGain = null;
  let muted = false;
  try { muted = localStorage.getItem("bq_muted") === "1"; } catch (e) {}
  let noiseBuf = null;
  let step = 0, nextTime = 0, timer = null;

  /* ====================================================================
     LAGU BACKSOUND CUSTOM (fitur baru)
     --------------------------------------------------------------------
     Kalau CONFIG.lagu diisi (mis. "./assets/lagu.mp3"), file lagu itu
     yang jadi backsound — otomatis, berulang (loop), dan mulai sendiri
     di sentuhan/klik pertama (aturan browser: musik memang tidak boleh
     bunyi SEBELUM ada sentuhan, jadi ini sudah se-otomatis mungkin).
     - File lagu tidak ada / gagal? -> chiptune bawaan jalan lagi
       seperti semula, backsound tidak pernah hilang.
     - Semua FX sound (klik, pickup, kembang api, dll) TIDAK berubah.
     ==================================================================== */
  let bgm = null;        // elemen audio lagu custom (dibuat otomatis)
  let bgmFailed = false; // true kalau file lagu gagal dimuat

  function setupBGM() {
    if (bgm || bgmFailed || !CONFIG.lagu) return;
    try {
      bgm = new Audio(CONFIG.lagu);
      bgm.loop = true;
      bgm.preload = "auto";
      const v = Number(CONFIG.volumeLagu);
      bgm.volume = isFinite(v) ? clamp(v, 0, 1) : 0.55;
      bgm.addEventListener("error", () => {
        /* file lagu tidak ketemu / gagal -> kembali ke chiptune bawaan */
        bgm = null;
        bgmFailed = true;
        if (ctx) { nextTime = ctx.currentTime + 0.15; step = 0; }
      });
      bgm.load();
    } catch (e) { bgm = null; bgmFailed = true; }
  }
  function tryStartBGM() {
    setupBGM();
    if (!bgm || !bgm.paused) return;
    const p = bgm.play();
    if (p && p.catch) p.catch(() => { /* autoplay ditolak -> dicoba lagi saat ada sentuhan */ });
  }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.9; sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.14; musicGain.connect(master);
    const len = ctx.sampleRate * 1;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    nextTime = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 120);
    tryStartBGM(); /* mulai lagu custom begitu audio aktif */
    return true;
  }
  function resume() { if (ctx && ctx.state === "suspended") ctx.resume(); }
  function note(freq, t, dur, type, vol, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  /* pola musik: arpeggio lembut C - Am - F - G */
  const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const STEP_DUR = 60 / 84 / 2;
  function scheduleStep(s, t) {
    const bar = Math.floor(s / 8) % 4;
    const st = s % 8;
    const ch = CHORDS[bar];
    const arp = [12, 19, 24, 19, 12, 19, 31, 19];
    note(midi(ch[st % 3] + arp[st]), t, 0.34, "triangle", 0.5, musicGain);
    if (st === 0 || st === 4) note(midi(ch[0] - 12), t, 0.8, "sine", 0.85, musicGain);
  }
  function schedule() {
    if (!ctx) return;
    if (bgm) return; /* lagu custom sedang dipakai -> chiptune backsound di-diamkan */
    while (nextTime < ctx.currentTime + 0.3) {
      scheduleStep(step, nextTime);
      step++; nextTime += STEP_DUR;
    }
  }
  function noise(t, dur, f0, f1, vol) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur);
  }
  const S = {
    unlock() { if (ensure()) resume(); },
    /* coba mulai lagu custom sejak halaman dibuka (kalau browser izinkan) */
    autoStart() { tryStartBGM(); },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem("bq_muted", muted ? "1" : "0"); } catch (e) {}
      if (ctx) master.gain.value = muted ? 0 : 1;
      if (bgm) bgm.muted = muted; /* tombol suara juga membisikan lagu */
      return muted;
    },
    click() { if (!ensure()) return; note(520, ctx.currentTime, 0.05, "square", 0.12); },
    pickup() {
      if (!ensure()) return; const t = ctx.currentTime;
      note(660, t, 0.08, "square", 0.2); note(990, t + 0.07, 0.1, "square", 0.18);
      note(1320, t + 0.14, 0.12, "sine", 0.12);
    },
    pop() { if (!ensure()) return; const t = ctx.currentTime; noise(t, 0.06, 2500, 800, 0.12); note(300, t, 0.09, "sine", 0.22); },
    gate() {
      if (!ensure()) return; const t = ctx.currentTime;
      [392, 523, 659, 784].forEach((f, i) => note(f, t + i * 0.09, 0.22, "square", 0.16));
      noise(t, 0.4, 1200, 3000, 0.06);
    },
    blow() { if (!ensure()) return; const t = ctx.currentTime; noise(t, 0.7, 900, 160, 0.5); },
    fanfare() {
      if (!ensure()) return; const t = ctx.currentTime;
      [523, 659, 784, 1046].forEach((f, i) => note(f, t + i * 0.11, 0.16, "square", 0.18));
      [523, 659, 784].forEach((f) => note(f, t + 0.46, 0.6, "triangle", 0.1));
      noise(t + 0.44, 0.3, 4000, 1500, 0.05);
    },
    tick() { if (!ctx) return; note(1600, ctx.currentTime, 0.015, "square", 0.03); },
    /* cek status lagu backsound (kecil, tidak mengubah apa pun) */
    _bgmDebug() {
      return bgm ? { src: bgm.currentSrc || bgm.src, paused: bgm.paused, time: bgm.currentTime, muted: bgm.muted, vol: bgm.volume } : null;
    },
  };
  return S;
})();

/* ======================================================================
   3D — Three.js voxel world
   ====================================================================== */
let renderer, scene, camera, worldGroup;
let threeOK = false;
let flameMeshes = [], candleLight;
let itemGroups = [], cpGroups = [];
let confetti = null, smoke = [];
let fireflies, stars, fireflyBase = [];
let glowTex, dotTex;
let interactives = [];
let pointerNDC = new THREE.Vector2(10, 10);
let pointerActive = false;
let pointerWorld = null;
const raycaster = new THREE.Raycaster();
const pixelPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3);

/* orbit kamera per stage: yaw, pitch, dist, targetY, fov */
const POSES = {
  1: { yaw: 38, pitch: 17, dist: 15.5, ty: 2.1, fov: 46 },
  2: { yaw: 4, pitch: 23, dist: 17.5, ty: 2.6, fov: 50 },
  3: { yaw: 46, pitch: 47, dist: 16.5, ty: 0.6, fov: 48 },
  4: { yaw: 26, pitch: 13, dist: 9.8, ty: 3.1, fov: 44 },
};
const rig = { yaw: POSES[1].yaw, pitch: POSES[1].pitch, dist: POSES[1].dist * 1.45, ty: POSES[1].ty, fov: POSES[1].fov };
let camTween = null;
let userYaw = 0, userPitch = 0;

/* voxel builder: gabungkan semua kubus statis per warna = sangat hemat */
const unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
function VoxelBuilder() { this.buckets = new Map(); }
VoxelBuilder.prototype.add = function (x, y, z, sx, sy, sz, color, ry) {
  let b = this.buckets.get(color);
  if (!b) { b = { pos: [], norm: [] }; this.buckets.set(color, b); }
  const m = new THREE.Matrix4();
  if (ry) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
  } else {
    m.makeScale(sx, sy, sz); m.setPosition(x, y, z);
  }
  const g = unitBox.clone().applyMatrix4(m);
  b.pos.push.apply(b.pos, g.attributes.position.array);
  b.norm.push.apply(b.norm, g.attributes.normal.array);
  g.dispose();
};
VoxelBuilder.prototype.materialize = function (parent, opts) {
  const mats = [];
  this.buckets.forEach((b, color) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(b.norm, 3));
    const mat = new THREE.MeshLambertMaterial({ color });
    if (opts && opts.emissive) { mat.emissive = new THREE.Color(color); mat.emissiveIntensity = opts.emissive; }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.matrixAutoUpdate = false;
    parent.add(mesh); mats.push(mesh);
  });
  return mats;
};

function makeGlowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.35, "rgba(255,220,150,0.55)");
  gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function makeDotTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(12, 12, 8, 8);
  g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(10, 10, 12, 12);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}
function makeBackgroundTexture() {
  const c = document.createElement("canvas"); c.width = 32; c.height = 256;
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#14102e");
  gr.addColorStop(0.45, "#241a44");
  gr.addColorStop(0.75, "#3a2450");
  gr.addColorStop(1, "#5a2f4e");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 256);
  return new THREE.CanvasTexture(c);
}

function glowSprite(color, scale) {
  const m = new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.scale.set(scale, scale, 1);
  return s;
}

/* ------------------------- dunia ------------------------------------- */
function buildWorld() {
  worldGroup = new THREE.Group();
  scene.add(worldGroup);
  const V = new VoxelBuilder();

  /* --- pulau melayang --- */
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const d = Math.abs(i) + Math.abs(j);
    if (d > 9) continue;
    if (d >= 7 && hash2(i, j) > 0.62) continue;
    V.add(i, -0.5, j, 1, 1, 1, 0x6fbf4a);
  }
  for (let i = -4; i <= 4; i++) for (let j = -4; i * i + j * j <= 20 && j <= 4; j++) {
    V.add(i, -1.5, j, 1, 1, 1, 0x7a5a3d);
  }
  for (let i = -3; i <= 3; i++) for (let j = -3; i * i + j * j <= 11 && j <= 3; j++) {
    V.add(i, -2.5, j, 1, 1, 1, 0x6a4a32);
  }
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) V.add(i, -3.5, j, 1, 1, 1, 0x8a8a9e);
  V.add(0, -4.5, 0, 1, 1, 1, 0x7a7a90);
  [[-1.6, -4.2, 1.1], [2.1, -4.0, -0.7], [0.4, -4.6, -1.9]].forEach((p) => V.add(p[0], p[1], p[2], 0.7, 0.7, 0.7, 0x6a6a80));

  /* --- jalan berpasir + titik checkpoint --- */
  const CP_POS = [new THREE.Vector3(-4.8, 0, 1.2), new THREE.Vector3(-1.4, 0, 3.4), new THREE.Vector3(3.6, 0, 2.6), new THREE.Vector3(4.6, 0, -2.2)];
  const pathPts = [new THREE.Vector3(0, 0, 1.6), CP_POS[0], CP_POS[1], CP_POS[2], CP_POS[3], new THREE.Vector3(2.0, 0, -2.6), new THREE.Vector3(0, 0, -1.6)];
  for (let s = 0; s < pathPts.length - 1; s++) {
    const a = pathPts[s], b = pathPts[s + 1];
    const n = Math.max(1, Math.round(a.distanceTo(b) / 1.2));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(lerp(a.x, b.x, k / n)), z = Math.round(lerp(a.z, b.z, k / n));
      V.add(x, -0.28, z, 0.96, 0.16, 0.96, 0xb8a06a);
    }
  }

  /* pastikan ada rumput di bawah dekorasi penting */
  [[-5, 3], [5, 4], [-4, -4], [5, -3], [-3, 1], [3, 0], [-2, -3], [2, -2]].forEach((p) => V.add(p[0], -0.5, p[1], 1, 1, 1, 0x6fbf4a));

  /* --- pohon & bunga --- */
  [[-4.8, 3.4], [4.7, 3.5], [-3.6, -4.1], [4.9, -3.4]].forEach((p, idx) => {
    V.add(p[0], 0.3, p[1], 0.34, 0.6, 0.34, 0x6a4a32);
    V.add(p[0], 0.95, p[1], 1.05, 0.7, 1.05, idx % 2 ? 0x5ab045 : 0x4a9a3a);
    V.add(p[0], 1.6, p[1], 0.8, 0.55, 0.8, 0x63c452);
    V.add(p[0], 2.05, p[1], 0.45, 0.4, 0.45, 0x7ad45e);
  });
  for (let n = 0; n < 14; n++) {
    const i = Math.round(hash2(n, 3) * 10 - 5), j = Math.round(hash2(n, 7) * 10 - 5);
    if (Math.abs(i) + Math.abs(j) > 8 || (Math.abs(i) < 1 && Math.abs(j) < 1)) continue;
    const cols = [0xff9ec0, 0xffd27a, 0xb18cff];
    V.add(i, -0.36, j, 0.16, 0.3, 0.16, cols[n % 3]);
  }

  /* --- kue ulang tahun voxel (tengah pulau) --- */
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) V.add(i, -0.12, j, 0.97, 0.16, 0.97, 0x4a4a68);
  const CS = 0.78;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) V.add(i * CS, 0.42, j * CS, CS, CS, CS, 0xfff1dd);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) === 2 || Math.abs(j) === 2) V.add(i * CS, 0.86, j * CS, CS * 0.98, CS * 0.36, CS * 0.98, 0xff9ec0);
  [[-2, -1], [1, -2], [2, 2], [-1, 2]].forEach((p) => V.add(p[0] * CS, 0.66, p[1] * CS, 0.24, 0.42, 0.24, 0xff9ec0));
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) V.add(i * CS, 1.24, j * CS, CS, CS, CS, 0xf7d9e8);
  [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach((p) => V.add(p[0] * CS, 1.75, p[1] * CS, 0.3, 0.3, 0.3, 0xe8394f));
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) V.add(i * CS, 1.72, j * CS, CS, CS, CS, 0xffc1d4);
  const sprinkles = [0x9adf6a, 0x6bb8ff, 0xffd27a, 0xb18cff];
  for (let n = 0; n < 10; n++) {
    const side = n % 4, t = hash2(n, 11) * 2 - 1;
    const off = 1.55;
    if (side === 0) V.add(t * CS, 1.4, off, 0.14, 0.14, 0.14, sprinkles[n % 4]);
    if (side === 1) V.add(t * CS, 1.5, -off, 0.14, 0.14, 0.14, sprinkles[(n + 1) % 4]);
    if (side === 2) V.add(off, 1.45, t * CS, 0.14, 0.14, 0.14, sprinkles[(n + 2) % 4]);
    if (side === 3) V.add(-off, 1.42, t * CS, 0.14, 0.14, 0.14, sprinkles[(n + 3) % 4]);
  }
  /* lilin */
  const CANDLES = [[-0.75, 0], [0.75, 0], [0, -0.75]];
  CANDLES.forEach((p, i) => {
    V.add(p[0], 2.18, p[1], 0.26, 0.5, 0.26, i % 2 ? 0xff6b8a : 0x6bb8ff);
    V.add(p[0], 2.55, p[1], 0.26, 0.3, 0.26, 0xfff6e0);
  });
  V.materialize(worldGroup);

  /* --- api lilin (dinamis, berkedip) --- */
  flameMeshes = [];
  const flameMatO = new THREE.MeshBasicMaterial({ color: 0xffb347 });
  const flameMatI = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  CANDLES.forEach((p, i) => {
    const g = new THREE.Group();
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.34), flameMatO);
    const inn = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), flameMatI);
    inn.position.y = -0.06;
    g.add(o); g.add(inn);
    g.position.set(p[0], 2.92, p[1]);
    g.userData.phase = i * 2.1;
    worldGroup.add(g);
    flameMeshes.push(g);
    const gl = glowSprite(0xffb347, 1.5); gl.position.copy(g.position); worldGroup.add(gl);
    g.userData.glow = gl;
  });
  candleLight = new THREE.PointLight(0xff9a3c, 1.25, 11, 2);
  candleLight.position.set(0, 3.2, 0);
  worldGroup.add(candleLight);

  /* --- lampion di pinggir jalan --- */
  [[-3.2, 0, 1.1], [2.9, 0, 0.2]].forEach((p) => {
    const V2 = new VoxelBuilder();
    V2.add(p[0], 0.5, p[2], 0.14, 1.0, 0.14, 0x5a4030);
    V2.add(p[0], 1.15, p[2], 0.34, 0.34, 0.34, 0xffb347);
    V2.materialize(worldGroup);
    const l = new THREE.PointLight(0xff9a3c, 0.8, 6.5, 2);
    l.position.set(p[0], 1.3, p[2]); worldGroup.add(l);
    const gl = glowSprite(0xffa040, 1.4); gl.position.set(p[0], 1.15, p[2]); worldGroup.add(gl);
  });

  /* --- 4 beacon checkpoint (kristal bercahaya) --- */
  cpGroups = [];
  CP_POS.forEach((pos, idx) => {
    const V3 = new VoxelBuilder();
    V3.add(pos.x, 0.12, pos.z, 0.5, 0.24, 0.5, 0x8a8a9e);
    V3.add(pos.x, 0.34, pos.z, 0.3, 0.2, 0.3, 0x6a6a80);
    V3.materialize(worldGroup);
    const g = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 1 });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mat);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), mat);
    c1.rotation.y = c2.rotation.y = Math.PI / 4;
    c2.position.y = 0.34;
    g.add(c1); g.add(c2);
    const gl = glowSprite(0xffd27a, 2.1); g.add(gl);
    g.userData = { idx, baseY: 0.85, glow: gl, mat, phase: idx * 1.7, viewed: false };
    g.position.set(pos.x, g.userData.baseY, pos.z);
    worldGroup.add(g);
    cpGroups.push(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(pos.x, 1.1, pos.z);
    hit.userData = { type: "cp", idx };
    worldGroup.add(hit);
    interactives.push(hit);
  });

  /* --- 3 item quest melayang (stage 2) --- */
  itemGroups = [];
  const ITEM_POS = [new THREE.Vector3(4.9, 3.2, 1.9), new THREE.Vector3(-4.5, 2.6, 2.3), new THREE.Vector3(1.2, 3.7, -3.7)];
  CONFIG.questItems.forEach((item, idx) => {
    const g = new THREE.Group();
    const V4 = new VoxelBuilder();
    const colors = { gift: [0xb18cff, 0xffd27a], star: [0xffd27a, 0xfff3b0], coffee: [0xfdf3e3, 0x7a4a3a] }[item.icon] || [0xffd27a, 0xffb347];
    if (item.icon === "gift") {
      V4.add(0, 0, 0, 0.85, 0.65, 0.85, colors[0]);
      V4.add(0, 0.45, 0, 1.0, 0.22, 1.0, colors[0]);
      V4.add(0, 0.45, 0, 1.06, 0.24, 0.2, colors[1]);
      V4.add(0, 0.45, 0, 0.2, 0.24, 1.06, colors[1]);
      V4.add(0, 0.62, 0, 0.24, 0.2, 0.24, colors[1]);
    } else if (item.icon === "star") {
      V4.add(0, 0, 0, 0.5, 0.5, 0.34, colors[0]);
      V4.add(0, 0.3, 0, 0.34, 0.5, 0.34, colors[0]);
      [[0.38, 0.38], [-0.38, 0.38], [0.38, -0.38], [-0.38, -0.38]].forEach((p) => {
        V4.add(p[0], p[1], 0, 0.34, 0.34, 0.34, colors[0], Math.PI / 4);
      });
      V4.add(0, -0.42, 0, 0.34, 0.34, 0.34, colors[0], Math.PI / 4);
    } else {
      V4.add(0, -0.2, 0, 0.8, 0.6, 0.8, colors[0]);
      V4.add(0, 0.15, 0, 0.66, 0.14, 0.66, 0x5a3a28);
      V4.add(0.62, 0.05, 0, 0.34, 0.34, 0.34, colors[0]);
      V4.add(0.62, 0.05, 0, 0.16, 0.16, 0.36, colors[0]);
      V4.add(0, 0.5, 0, 0.16, 0.24, 0.16, 0xb8c8d8);
      V4.add(0.12, 0.72, 0, 0.12, 0.22, 0.12, 0xb8c8d8);
    }
    V4.materialize(g, { emissive: 0.45 });
    const gl = glowSprite(0xffd27a, 2.6); gl.position.y = 0.1; g.add(gl);
    g.userData = { idx, baseY: ITEM_POS[idx].y, phase: idx * 2.3, glow: gl, collected: false, dying: false, dieT: 0 };
    g.position.copy(ITEM_POS[idx]);
    worldGroup.add(g);
    itemGroups.push(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.copy(ITEM_POS[idx]);
    hit.userData = { type: "item", idx };
    worldGroup.add(hit);
    interactives.push(hit);
  });

  /* --- hitbox kue (stage 4: tiup lilin) --- */
  const cakeHit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 5.2), new THREE.MeshBasicMaterial({ visible: false }));
  cakeHit.position.set(0, 1.8, 0);
  cakeHit.userData = { type: "cake" };
  worldGroup.add(cakeHit);
  interactives.push(cakeHit);
}

function buildParticles() {
  /* bintang jauh */
  const nStars = isTouch ? 160 : 240;
  const pos = new Float32Array(nStars * 3);
  for (let i = 0; i < nStars; i++) {
    const r = rand(48, 85);
    const th = rand(0, Math.PI * 2), ph = rand(0.05, Math.PI * 0.62);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph) * 0.9 + 6;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sm = new THREE.PointsMaterial({ color: 0xcfd8ff, size: 0.85, map: dotTex, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
  sm.fog = false;
  stars = new THREE.Points(sg, sm);
  stars.frustumCulled = false;
  scene.add(stars);

  /* kunang-kunang interaktif (mengikuti mouse/sentuhan) */
  const nFly = isTouch ? 46 : 90;
  const fp = new Float32Array(nFly * 3);
  for (let i = 0; i < nFly; i++) {
    const b = [rand(-8.5, 8.5), rand(0.6, 6.2), rand(-8.5, 8.5)];
    fireflyBase.push({ b: b, ph: rand(0, Math.PI * 2), sp: rand(0.5, 1.3) });
    fp[i * 3] = b[0]; fp[i * 3 + 1] = b[1]; fp[i * 3 + 2] = b[2];
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  const fm = new THREE.PointsMaterial({ color: 0xffcf7a, size: 0.42, map: dotTex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  fm.fog = false;
  fireflies = new THREE.Points(fg, fm);
  fireflies.frustumCulled = false;
  scene.add(fireflies);

  /* konfeti 3D piksel (InstancedMesh) */
  const N = isTouch ? 170 : 260;
  const geo = new THREE.BoxGeometry(0.24, 0.24, 0.07);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  confetti = { mesh: new THREE.InstancedMesh(geo, mat, N), items: [], cursor: 0 };
  confetti.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const col = new THREE.Color(0xffffff);
  for (let i = 0; i < N; i++) {
    confetti.mesh.setMatrixAt(i, zero);
    confetti.mesh.setColorAt(i, col);
    confetti.items.push({ alive: false, p: new THREE.Vector3(), v: new THREE.Vector3(), rot: new THREE.Euler(), rv: new THREE.Vector3(), life: 0, s: 1 });
  }
  confetti.mesh.instanceColor.needsUpdate = true;
  confetti.mesh.frustumCulled = false;
  worldGroup.add(confetti.mesh);

  /* asap lilin */
  const smokeMat = () => new THREE.MeshLambertMaterial({ color: 0x9a94b8, transparent: true, opacity: 0 });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), smokeMat());
    m.visible = false;
    smoke.push({ mesh: m, active: false, v: new THREE.Vector3(), t: 0 });
    worldGroup.add(m);
  }
}

function burstConfetti(origin, count, power) {
  if (!confetti) return;
  const COLORS = [0xff6b8a, 0xffd27a, 0x9adf6a, 0x6bb8ff, 0xb18cff, 0xff9ec0, 0xfff3b0];
  let spawned = 0;
  for (let k = 0; k < count; k++) {
    const i = confetti.cursor;
    confetti.cursor = (confetti.cursor + 1) % confetti.items.length;
    const it = confetti.items[i];
    it.alive = true; it.life = rand(3.2, 5.0); it.s = rand(0.6, 1.35);
    it.p.set(origin.x + rand(-0.3, 0.3), origin.y + rand(-0.2, 0.2), origin.z + rand(-0.3, 0.3));
    const a = rand(0, Math.PI * 2), up = rand(0.6, 1) * (power || 1);
    it.v.set(Math.cos(a) * rand(1.5, 4.5) * (power || 1), up * rand(4.5, 7.5), Math.sin(a) * rand(1.5, 4.5) * (power || 1));
    it.rot.set(rand(0, 3), rand(0, 3), rand(0, 3));
    it.rv.set(rand(-4, 4), rand(-4, 4), rand(-4, 4));
    confetti.mesh.setColorAt(i, new THREE.Color(COLORS[k % COLORS.length]));
    spawned++;
  }
  if (spawned) confetti.mesh.instanceColor.needsUpdate = true;
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
function updateConfetti(dt) {
  if (!confetti) return;
  let dirty = false;
  confetti.items.forEach((it, i) => {
    if (!it.alive) return;
    dirty = true;
    it.life -= dt;
    it.v.y -= 6.2 * dt;
    it.v.multiplyScalar(1 - 0.4 * dt);
    it.p.addScaledVector(it.v, dt);
    it.rot.x += it.rv.x * dt; it.rot.y += it.rv.y * dt; it.rot.z += it.rv.z * dt;
    const sc = it.life < 0.6 ? Math.max(0.001, it.s * (it.life / 0.6)) : it.s;
    if (it.life <= 0 || it.p.y < -6) { it.alive = false; _m4.makeScale(0, 0, 0); }
    else {
      _e.set(it.rot.x, it.rot.y, it.rot.z); _q.setFromEuler(_e); _s.set(sc, sc, sc);
      _m4.compose(it.p, _q, _s);
    }
    confetti.mesh.setMatrixAt(i, _m4);
  });
  if (dirty) confetti.mesh.instanceMatrix.needsUpdate = true;
}

function spawnSmoke(origin) {
  let n = 0;
  smoke.forEach((s) => {
    if (s.active || n >= 3) return;
    n++;
    s.active = true; s.t = 0;
    s.mesh.visible = true;
    s.mesh.material.opacity = 0.55;
    s.mesh.scale.setScalar(rand(0.8, 1.4));
    s.mesh.position.set(origin.x + rand(-0.15, 0.15), origin.y, origin.z + rand(-0.15, 0.15));
    s.v.set(rand(-0.3, 0.3), rand(0.8, 1.3), rand(-0.3, 0.3));
  });
}
function updateSmoke(dt) {
  smoke.forEach((s) => {
    if (!s.active) return;
    s.t += dt;
    s.mesh.position.addScaledVector(s.v, dt);
    s.mesh.position.x += Math.sin(s.t * 6) * 0.15 * dt;
    s.mesh.material.opacity = Math.max(0, 0.55 * (1 - s.t / 1.5));
    s.mesh.rotation.y += dt * 1.5;
    if (s.t > 1.5) { s.active = false; s.mesh.visible = false; }
  });
}

/* ------------------------- kamera ------------------------------------ */
function tweenToPose(poseName, dur) {
  const p = POSES[poseName];
  const portrait = innerHeight > innerWidth;
  const to = { yaw: p.yaw * DEG, pitch: p.pitch * DEG, dist: p.dist * (portrait ? 1.18 : 1), ty: p.ty, fov: p.fov + (portrait ? 9 : 0) };
  camTween = { from: { yaw: rig.yaw, pitch: rig.pitch, dist: rig.dist, ty: rig.ty, fov: rig.fov }, to: to, t: 0, dur: dur || 1.7 };
  userYaw = 0; userPitch = 0;
}
function updateCamera(t, dt) {
  if (camTween) {
    camTween.t += dt;
    const k = ease(clamp(camTween.t / camTween.dur, 0, 1));
    rig.yaw = lerpAngle(camTween.from.yaw, camTween.to.yaw, k);
    rig.pitch = lerp(camTween.from.pitch, camTween.to.pitch, k);
    rig.dist = lerp(camTween.from.dist, camTween.to.dist, k);
    rig.ty = lerp(camTween.from.ty, camTween.to.ty, k);
    rig.fov = lerp(camTween.from.fov, camTween.to.fov, k);
    if (camTween.t >= camTween.dur) camTween = null;
  }
  const sway = reduceMotion ? 0 : Math.sin(t * 0.13) * 3.4 * DEG;
  const yaw = rig.yaw + userYaw + sway;
  const pitch = clamp(rig.pitch + userPitch, 0.14, 1.3);
  const cp = Math.cos(pitch);
  camera.position.set(
    Math.sin(yaw) * rig.dist * cp,
    rig.ty + Math.sin(pitch) * rig.dist,
    Math.cos(yaw) * rig.dist * cp
  );
  camera.lookAt(0, rig.ty, 0);
  if (Math.abs(camera.fov - rig.fov) > 0.01) { camera.fov = rig.fov; camera.updateProjectionMatrix(); }
}

/* ------------------------- input ------------------------------------- */
let dragging = false, dragMoved = 0, downX = 0, downY = 0, downT = 0, lastX = 0, lastY = 0;
function bindInput(canvas) {
  canvas.addEventListener("pointerdown", (e) => {
    AudioSys.unlock();
    dragging = true; dragMoved = 0;
    downX = lastX = e.clientX; downY = lastY = e.clientY; downT = performance.now();
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    pointerActive = true;
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      userYaw -= dx * 0.0052;
      userPitch = clamp(userPitch + dy * 0.0038, -0.5, 0.55);
    } else if (e.pointerType === "mouse") {
      hoverCheck();
    }
  });
  canvas.addEventListener("pointerup", (e) => {
    dragging = false;
    const dist = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
    if (dist < 14 && performance.now() - downT < 650) tapAt(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.addEventListener("pointerleave", () => { pointerActive = false; });
}

function ndcFromScreen(x, y) { return new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); }

function pickAt(x, y) {
  raycaster.setFromCamera(ndcFromScreen(x, y), camera);
  const allowed = { item: 2, cp: 3, cake: 4 };
  const list = interactives.filter((o) => allowed[o.userData.type] === Game.stage);
  const hits = raycaster.intersectObjects(list, false);
  if (!hits.length) return null;
  return hits[0].object.userData;
}
function tapAt(x, y) {
  const data = pickAt(x, y);
  if (!data) return;
  if (data.type === "item") Game.collectItem(data.idx);
  else if (data.type === "cp") Game.openCheckpoint(data.idx);
  else if (data.type === "cake") Game.blowCandle();
}
let hoverThrottle = 0;
function hoverCheck() {
  const now = performance.now();
  if (now - hoverThrottle < 90) return;
  hoverThrottle = now;
  raycaster.setFromCamera(pointerNDC, camera);
  const allowed = { item: 2, cp: 3, cake: 4 };
  const list = interactives.filter((o) => allowed[o.userData.type] === Game.stage);
  const hits = raycaster.intersectObjects(list, false);
  let hot = false;
  if (hits.length) {
    const tp = hits[0].object.userData.type;
    if ((tp === "item" && Game.stage === 2) || (tp === "cp" && Game.stage === 3) || (tp === "cake" && Game.stage === 4 && !Game.candleOut)) hot = true;
  }
  renderer.domElement.style.cursor = hot ? "pointer" : "grab";
}

/* ======================================================================
   GAME / UI — state machine 4 stage
   ====================================================================== */
const Game = {
  stage: 0,
  collected: 0,
  candleOut: false,
  blown: false,

  /* ---------- teks dari CONFIG ke DOM ---------- */
  applyConfig() {
    document.title = `LVL ${CONFIG.umur} UNLOCKED — Selamat Ulang Tahun, ${CONFIG.nama}!`;
    el("title-lvl").textContent = `LVL ${CONFIG.umur} UNLOCKED`;
    el("title-name").textContent = `UNTUK: ${CONFIG.nama.toUpperCase()}`;
    el("title-sub").textContent = CONFIG.subtitle;
    el("char-name").textContent = CONFIG.nama.toUpperCase();
    el("char-class").textContent = CONFIG.charClass;
    el("char-flavor").textContent = CONFIG.charFlavor;
    const ul = el("stats");
    ul.innerHTML = "";
    CONFIG.stats.forEach((s) => {
      const li = document.createElement("li");
      li.innerHTML = `<div class="row1"><span class="st-label">${s.label}</span><span class="st-value">${s.nilai}</span></div><div class="bar"><div class="fill" style="--v:${clamp(s.persen, 0, 100)}%"></div></div>`;
      ul.appendChild(li);
    });
    const slots = el("quest-slots");
    slots.innerHTML = "";
    CONFIG.questItems.forEach((q, i) => {
      const d = document.createElement("div");
      d.className = "slot";
      d.id = `slot-${i}`;
      d.innerHTML = `<i data-icon="${q.icon}"></i>`;
      slots.appendChild(d);
    });
    const ft = el("foto-utama");
    guardImg(ft);
    ft.src = CONFIG.fotoUtama;
    paintIcons();
  },

  /* ---------- pergantian stage dengan pixel-wipe ---------- */
  setStage(n) {
    this.stage = n;
    [1, 2, 3, 4].forEach((i) => el(`stage-${i}`).classList.toggle("active", i === n));
    el("hud-stage-num").textContent = `${n}/4`;
    el("hud-stage-name").textContent = ["TITLE", "CHARACTER", "MEMORY LANE", "FINAL BOSS"][n - 1];
    el("hud-quest").classList.toggle("hidden", n !== 2);
    el("hud").classList.remove("hidden");
    if (n === 2) {
      el("hint-2-text").innerHTML = `Klik <b>3 item bercahaya</b> yang melayang di sekitar pulau untuk membuka Gerbang Kenangan.`;
      this.updateQuestHud();
      requestAnimationFrame(() => el("stats").classList.add("grown"));
    }
    if (n === 3) {
      el("cp-count").textContent = `0/4`;
      el("btn-continue").classList.add("hidden");
      el("hint-3-text").innerHTML = `Klik <b>4 titik cahaya</b> di jalur pulau untuk membuka kenangan kita.`;
    }
    if (n === 4) {
      el("hint-4").classList.remove("hidden");
    }
  },
  wipeTo(n) {
    if (Game.busy) return;
    Game.busy = true;
    AudioSys.click();
    const wipe = el("wipe");
    wipe.classList.add("cover");
    setTimeout(() => {
      this.setStage(n);
      tweenToPose(n, 1.8);
      setTimeout(() => wipe.classList.remove("cover"), 120);
      setTimeout(() => { Game.busy = false; }, 900);
    }, 780);
  },

  updateQuestHud() {
    el("hud-quest").textContent = `${this.collected}/3 item`;
    el("hud-quest").classList.remove("hidden");
  },

  /* ---------- stage 2: kumpul item ---------- */
  collectItem(idx) {
    const g = itemGroups[idx];
    if (!g || g.userData.collected || g.userData.dying) return;
    g.userData.collected = true;
    g.userData.dying = true;
    g.userData.dieT = 0;
    this.collected++;
    AudioSys.pickup();
    const slot = el(`slot-${idx}`);
    if (slot) slot.classList.add("got");
    burstConfetti(g.position.clone(), 12, 0.4);
    this.updateQuestHud();
    if (this.collected >= 3) {
      el("hint-2-text").innerHTML = `<b>Gerbang Kenangan terbuka!</b> Perjalananmu berlanjut...`;
      AudioSys.gate();
      setTimeout(() => this.wipeTo(3), 1100);
    }
  },

  /* ---------- stage 3: memory lane ---------- */
  openCheckpoint(idx) {
    const cp = CONFIG.kenangan[idx];
    if (!cp) return;
    AudioSys.pop();
    const img = el("pola-img");
    guardImg(img);
    img.src = cp.foto;
    el("pola-title").textContent = cp.judul;
    el("pola-date").textContent = cp.tanggal;
    el("pola-caption").textContent = cp.caption;
    el("polaroid").classList.remove("hidden");
    const g = cpGroups[idx];
    if (g && !g.userData.viewed) {
      g.userData.viewed = true;
      g.userData.mat.color.set(0x9adf6a);
      g.userData.mat.emissive.set(0x6adf4a);
      g.userData.glow.material.color.set(0x9adf6a);
      const cnt = cpGroups.filter((c) => c.userData.viewed).length;
      el("cp-count").textContent = `${cnt}/4`;
      if (cnt >= 4) {
        el("hint-3-text").innerHTML = `Semua kenangan terkumpul. <b>Satu boss terakhir menunggu...</b>`;
        el("btn-continue").classList.remove("hidden");
      }
    }
  },
  closeCheckpoint() {
    el("polaroid").classList.add("hidden");
    AudioSys.click();
  },

  /* ---------- stage 4: tiup lilin + surat ---------- */
  blowCandle() {
    if (this.candleOut) return;
    this.candleOut = true;
    AudioSys.blow();
    el("hint-4").classList.add("hidden");
    flameMeshes.forEach((f) => { f.userData.out = true; spawnSmoke(f.position); });
    const O = new THREE.Vector3(0, 3.3, 0);
    setTimeout(() => { burstConfetti(O, 150, 1); AudioSys.fanfare(); }, 380);
    setTimeout(() => burstConfetti(O, 120, 1.25), 950);
    setTimeout(() => burstConfetti(O, 90, 1.5), 1600);
    setTimeout(() => el("banner").classList.remove("hidden"), 500);
    setTimeout(() => { el("letter-panel").classList.remove("hidden"); Typewriter.start(); }, 1400);
  },
};

/* ---------------- typewriter surat ------------------------------------ */
const Typewriter = {
  para: 0, pos: 0, lines: [], typing: false, timer: null, done: false,
  render() {
    return CONFIG.surat.map((p) => p.replace(/\{\{nama\}\}/g, CONFIG.nama).replace(/\{\{umur\}\}/g, String(CONFIG.umur)));
  },
  start() {
    this.lines = this.render();
    this.para = 0; this.done = false;
    this.typeParagraph();
  },
  typeParagraph() {
    this.typing = true; this.pos = 0;
    el("letter-next").classList.add("hidden");
    el("letter-skip").textContent = "tap untuk skip";
    const box = el("letter-text");
    box.textContent = "";
    const cur = document.createElement("span");
    cur.className = "cursor";
    box.appendChild(cur);
    const text = this.lines[this.para];
    const step = () => {
      if (!this.typing) return;
      if (this.pos < text.length) {
        const ch = text[this.pos];
        this.pos++;
        box.insertBefore(document.createTextNode(ch), cur);
        if (this.pos % 2 === 0) AudioSys.tick();
        let d = 26 + Math.random() * 22;
        if (".!?".includes(ch)) d = 340; else if (",;".includes(ch)) d = 160; else if (ch === "\n") d = 300;
        this.timer = setTimeout(step, d);
      } else {
        this.typing = false;
        if (this.para < this.lines.length - 1) {
          el("letter-next").classList.remove("hidden");
          el("letter-skip").textContent = "tap untuk lanjut";
        } else {
          this.finish();
        }
      }
    };
    this.timer = setTimeout(step, 300);
  },
  advance() {
    if (this.done) return;
    if (this.typing) {
      this.typing = false;
      clearTimeout(this.timer);
      const box = el("letter-text");
      box.textContent = this.lines[this.para];
      if (this.para < this.lines.length - 1) {
        el("letter-next").classList.remove("hidden");
        el("letter-skip").textContent = "tap untuk lanjut";
      } else this.finish();
      return;
    }
    if (this.para < this.lines.length - 1) {
      this.para++;
      AudioSys.click();
      this.typeParagraph();
    }
  },
  finish() {
    this.done = true;
    el("letter-next").classList.add("hidden");
    el("letter-skip").textContent = "";
    el("btn-replay").classList.remove("hidden");
  },
};

/* ======================================================================
   INIT & MAIN LOOP
   ====================================================================== */
let pixelScale = 3;
let paused = false;
let lastFrame = 0;
let slowFrames = 0, downgraded = 0;

function computeScale() {
  return innerWidth < 700 ? 2 : 3;
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(Math.max(2, Math.floor(w / pixelScale)), Math.max(2, Math.floor(h / pixelScale)), false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function initThree() {
  try {
    if (!window.THREE) throw new Error("THREE gagal dimuat");
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    pixelScale = computeScale();
    scene = new THREE.Scene();
    scene.background = makeBackgroundTexture();
    scene.fog = new THREE.Fog(0x241a44, 24, 58);
    camera = new THREE.PerspectiveCamera(POSES[1].fov, innerWidth / innerHeight, 0.1, 200);
    el("canvas-holder").appendChild(renderer.domElement);
    renderer.domElement.style.cursor = "grab";

    glowTex = makeGlowTexture();
    dotTex = makeDotTexture();

    scene.add(new THREE.AmbientLight(0x7676b8, 0.9));
    const moon = new THREE.DirectionalLight(0x8ea2ff, 0.5);
    moon.position.set(8, 14, 6);
    scene.add(moon);
    const rim = new THREE.DirectionalLight(0xff9a5c, 0.22);
    rim.position.set(-6, 3, -8);
    scene.add(rim);

    buildWorld();
    buildParticles();
    bindInput(renderer.domElement);

    threeOK = true;
  } catch (e) {
    threeOK = false;
    el("fallback").classList.remove("hidden");
    console.warn("WebGL/three tidak tersedia:", e);
  }
}

function animate() {
  if (paused) return;
  requestAnimationFrame(animate);
  const now = performance.now();
  let dt = (now - lastFrame) / 1000;
  lastFrame = now;
  dt = clamp(dt, 0.001, 0.05);
  const t = now / 1000;

  /* kamera */
  updateCamera(t, dt);

  /* pulau mengambang */
  worldGroup.position.y = reduceMotion ? 0 : Math.sin(t * 0.5) * 0.22;

  /* api lilin */
  flameMeshes.forEach((f) => {
    if (f.userData.out) {
      f.scale.multiplyScalar(Math.max(0.001, 1 - dt * 9));
      f.userData.glow.material.opacity = Math.max(0, f.scale.x);
      candleLight.intensity = Math.max(0.05, candleLight.intensity - dt * 2.5);
      return;
    }
    const s = 1 + Math.sin(t * 13 + f.userData.phase) * 0.13 + Math.sin(t * 29 + f.userData.phase) * 0.07;
    f.scale.set(s, 1 + Math.sin(t * 17 + f.userData.phase) * 0.22, s);
    f.position.y = 2.92 + Math.sin(t * 9 + f.userData.phase) * 0.02;
    f.userData.glow.material.opacity = 0.75 + Math.sin(t * 11 + f.userData.phase) * 0.2;
  });
  if (!Game.candleOut) {
    candleLight.intensity = 1.15 + Math.sin(t * 11) * 0.18 + Math.sin(t * 27) * 0.1;
  }

  /* item quest: melayang + berputar; atau animasi terkumpul */
  itemGroups.forEach((g) => {
    const u = g.userData;
    if (u.dying) {
      u.dieT += dt;
      const k = clamp(u.dieT / 0.6, 0, 1);
      g.scale.setScalar(Math.max(0.001, 1 - k));
      g.rotation.y += dt * 14;
      g.position.y = u.baseY + k * 1.4;
      if (k >= 1 && g.visible) g.visible = false;
      return;
    }
    if (!u.collected) {
      g.position.y = u.baseY + Math.sin(t * 1.5 + u.phase) * 0.28;
      g.rotation.y += dt * 1.1;
      u.glow.material.opacity = 0.7 + Math.sin(t * 2.2 + u.phase) * 0.25;
    }
  });

  /* beacon checkpoint */
  cpGroups.forEach((g) => {
    const u = g.userData;
    g.position.y = u.baseY + Math.sin(t * 1.8 + u.phase) * (u.viewed ? 0.08 : 0.2);
    g.rotation.y += dt * (u.viewed ? 0.4 : 1.3);
    u.glow.material.opacity = u.viewed ? 0.3 : 0.6 + Math.sin(t * 2.6 + u.phase) * 0.3;
  });

  /* bintang berputar pelan */
  if (stars) stars.rotation.y += dt * 0.004;

  /* kunang-kunang: drift halus + mencari pointer */
  if (fireflies) {
    const arr = fireflies.geometry.attributes.position.array;
    let tx = 0, ty = 0, tz = 0, hasT = false;
    if (pointerActive) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hit = raycaster.ray.intersectPlane(pixelPlane, new THREE.Vector3());
      if (hit) { tx = hit.x; ty = hit.y; tz = hit.z; hasT = true; }
    }
    const seek = hasT ? 1.6 : 0;
    for (let i = 0; i < fireflyBase.length; i++) {
      const f = fireflyBase[i];
      const wob = reduceMotion ? 0.2 : 1;
      let x = f.b[0] + Math.sin(t * f.sp + f.ph) * 0.7 * wob;
      let y = f.b[1] + Math.sin(t * f.sp * 1.3 + f.ph * 2) * 0.5 * wob;
      let z = f.b[2] + Math.cos(t * f.sp * 0.8 + f.ph) * 0.7 * wob;
      if (seek) {
        x = lerp(x, tx, 0.016 * seek);
        y = lerp(y, ty, 0.014 * seek);
        z = lerp(z, tz, 0.016 * seek);
      }
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    fireflies.geometry.attributes.position.needsUpdate = true;
    fireflies.material.opacity = 0.8 + Math.sin(t * 1.7) * 0.16;
  }

  updateConfetti(dt);
  updateSmoke(dt);
  renderer.render(scene, camera);

  /* adaptif: kalau HP kewalahan, naikkan pixelation (lebih ringan) */
  if (dt > 0.042) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
  if (slowFrames > 110 && downgraded < 2 && pixelScale < 5) {
    pixelScale++; downgraded++;
    slowFrames = 0;
    resize();
  }
}

/* grid kotak untuk transisi pixel-wipe */
function buildWipe() {
  const wipe = el("wipe");
  const cols = 12, rows = 8;
  wipe.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  wipe.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sq = document.createElement("div");
      sq.className = "sq";
      sq.style.transitionDelay = `${(r + c) * 22 + Math.round(Math.random() * 30)}ms`;
      wipe.appendChild(sq);
    }
  }
}

/* ---------------- pasang semua ---------------------------------------- */
function initUI() {
  Game.applyConfig();

  el("btn-start").addEventListener("click", () => {
    AudioSys.unlock();
    Game.wipeTo(2);
  });
  el("btn-continue").addEventListener("click", () => Game.wipeTo(4));
  el("pola-close").addEventListener("click", () => Game.closeCheckpoint());
  el("polaroid").addEventListener("click", (e) => { if (e.target === el("polaroid")) Game.closeCheckpoint(); });
  el("letter-panel").addEventListener("click", () => Typewriter.advance());
  el("btn-replay").addEventListener("click", () => location.reload());
  const muteBtn = el("btn-mute");
  const paintMute = () => { muteBtn.innerHTML = `<i data-icon="${AudioSys.muted ? "soundOff" : "sound"}"></i>`; paintIcons(muteBtn); };
  paintMute();
  muteBtn.addEventListener("click", () => { AudioSys.toggleMute(); paintMute(); AudioSys.click(); });

  /* LAGU: coba mulai otomatis sekarang juga. Kalau browser menolak
     autoplay, lagu mulai tepat di sentuhan/klik pertama di mana pun. */
  AudioSys.autoStart();
  document.addEventListener("pointerdown", () => AudioSys.unlock(), { passive: true });

  el("hud-quest").textContent = "0/3 item";

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      if (!el("polaroid").classList.contains("hidden")) { Game.closeCheckpoint(); return; }
      if (Game.stage === 1) { el("btn-start").click(); }
      else if (Game.stage === 3 && !el("btn-continue").classList.contains("hidden")) { el("btn-continue").click(); }
      else if (Game.stage === 4 && !el("letter-panel").classList.contains("hidden")) { Typewriter.advance(); }
    }
    if (e.key === "Escape" && !el("polaroid").classList.contains("hidden")) Game.closeCheckpoint();
  });

  document.addEventListener("visibilitychange", () => {
    paused = document.hidden;
    if (!paused) { lastFrame = performance.now(); animate(); }
  });

  addEventListener("resize", resize);
  addEventListener("orientationchange", () => setTimeout(resize, 250));

  /* preload foto kenangan biar popup langsung muncul */
  CONFIG.kenangan.forEach((k) => { const im = new Image(); im.src = k.foto; });
}

function boot() {
  paintIcons();
  buildWipe();
  initThree();
  initUI();
  Game.setStage(1); /* tampilkan title screen sejak awal */
  if (threeOK) {
    pixelScale = computeScale();
    resize();
    tweenToPose(1, 2.6);
    lastFrame = performance.now();
    animate();
  }
}
boot();
