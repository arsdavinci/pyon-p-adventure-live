// voice.js — セリフの声（アフレコブースで作った mp3）を流す
// 声は assets/voice/<stage>/manifest.json（{ "<id>": { text, file, v } }）で探す。無ければ何もしない。
// id = セリフ（空白と▼をのぞく）の FNV-1a 32bit（tools/voice_extract.py と同じ計算）
// 音は game.js の audioOut()（全体の音量・ミュート）を通す。日本語のときだけ流す。
const Voice = (() => {
  "use strict";

  const manifests = {};
  const buffers = new Map();
  let current = null;
  let token = 0;

  function fnv(text) {
    const bytes = new TextEncoder().encode(String(text).replace(/[\s▼]/g, ""));
    let h = 0x811c9dc5;
    for (const b of bytes) {
      h ^= b;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }

  function manifest(stage) {
    if (!manifests[stage]) {
      manifests[stage] = fetch(`assets/voice/${stage}/manifest.json`, { cache: "no-cache" })
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}));
    }
    return manifests[stage];
  }

  async function buffer(url) {
    if (!buffers.has(url)) {
      buffers.set(url, fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then(data => getAudioContext().decodeAudioData(data))
        .catch(() => null));
    }
    return buffers.get(url);
  }

  // Only the two fixed game lines use speech synthesis when unrecorded.
  // Never send viewer names or comments to the speech engine.
  function speakLine(text, role) {
    if (!soundEnabled || document.hidden || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const volume = Settings.level("voice");
    if (!volume) return;
    const synth = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices().filter(v => v.localService && /^ja/i.test(v.lang));
    if (voices.length) u.voice = voices[role === "yana" ? 0 : 1] || voices[0];
    u.lang = "ja-JP";
    u.pitch = role === "yana" ? 1.06 : 1.4;
    u.rate = role === "yana" ? 1.03 : .96;
    u.volume = volume;
    const line = { stop() { clearTimeout(timeout); synth.cancel(); } };
    const timeout = setTimeout(() => { if (current === line) stop(); }, 8500);
    u.onend = u.onerror = () => { clearTimeout(timeout); if (current === line) current = null; };
    current = line;
    try { synth.speak(u); } catch { u.onerror(); }
  }
  function stop() {
    token += 1;
    if (current) {
      try { current.stop(); } catch (_) {}
      current = null;
    }
  }

  // 声を読みこみ中か、しゃべっている最中なら true（会話の欄は、しゃべり終わるまで次へ進まない）
  let loading = 0;
  async function play(stage, text, role = null) {
    stop();
    if (typeof language !== "undefined" && language !== "ja") return;
    if (!stage || !text) return;
    const my = token;
    loading = my;
    try { await playInner(stage, text, my, role); } finally { if (loading === my) loading = 0; }
  }

  async function playInner(stage, text, my, role) {
    const entry = (await manifest(stage))[fnv(text)];
    if (my !== token) return;
    if (!entry) {
      if (role) speakLine(text, role);
      return;
    }
    const url = `assets/voice/${stage}/${encodeURIComponent(entry.file || `${fnv(text)}.mp3`)}?v=${entry.v || 0}`;
    const buf = await buffer(url);
    const out = typeof voiceOut === "function" ? voiceOut() : typeof audioOut === "function" ? audioOut() : null;
    if (!buf || !out || my !== token) return;
    const src = getAudioContext().createBufferSource();
    const gain = getAudioContext().createGain();
    gain.gain.value = 1.1;
    src.buffer = buf;
    src.connect(gain);
    gain.connect(out);
    src.onended = () => { if (current === src) current = null; };
    src.start();
    current = src;
  }

  // 次に流れそうな台本の声を先に読んでおく（物語の1行目で待たないように）
  function preload(stage) {
    manifest(stage);
  }

  return { play, stop, preload, fnv, playing: () => !!current, busy: () => !!current || (loading !== 0 && loading === token) };
})();
