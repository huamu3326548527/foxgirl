/* =========================================================
   effects.js · 特效层
   —— 打字机、故障闪屏、抖动、数字漂移、极简环境音。
   —— 不参与剧情推进，纯表现。
   ========================================================= */

window.FOXE = (function () {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 打字机 ---------------- */

  /**
   * 逐字写入
   * @param {HTMLElement} el   目标容器（会被清空）
   * @param {string} text
   * @param {{cps?:number, caret?:boolean, jitter?:number}} opts 每秒字符数
   */
  async function type(el, text, opts) {
    const { cps = 26, caret = true, jitter = 0.55 } = opts || {};
    el.textContent = "";
    if (caret) el.classList.add("caret");
    const base = 1000 / Math.max(1, cps);

    for (const ch of text) {
      el.appendChild(document.createTextNode(ch));
      let d = base * (1 + (Math.random() - 0.5) * jitter);
      if ("，、；：".includes(ch)) d += base * 2.2;
      if ("。！？…".includes(ch)) d += base * 3.4;
      await wait(reduced ? 0 : d);
    }
    el.classList.remove("caret");
  }

  /** 多行逐段打字 */
  async function typeLines(el, lines, opts) {
    const { gap = 320 } = opts || {};
    el.textContent = "";
    for (const line of lines) {
      const p = document.createElement("p");
      p.className = "mono-line";
      el.appendChild(p);
      await type(p, line, opts);
      await wait(reduced ? 0 : gap);
    }
  }

  /* ---------------- 视觉故障 ---------------- */

  let glitchTimer = null;

  /** 一次短促闪屏 */
  function flash(ms) {
    const layer = $("#glitch-layer");
    if (!layer || reduced) return;
    layer.classList.add("on");
    setTimeout(() => layer.classList.remove("on"), ms || 90);
  }

  /** 连续故障，持续时间 ms */
  function burst(ms) {
    if (reduced) return;
    clearTimeout(glitchTimer);
    const until = Date.now() + (ms || 600);
    (function loop() {
      flash(60 + Math.random() * 70);
      if (Date.now() < until) {
        glitchTimer = setTimeout(loop, 90 + Math.random() * 160);
      }
    })();
  }

  /* ---------------- 小动作 ---------------- */

  function shake(el, ms) {
    if (!el || reduced) return;
    el.classList.remove("shake");
    void el.offsetWidth; /* 强制重排以重启动画 */
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), ms || 520);
  }

  /** 数字缓慢漂移 468 -> 467 */
  function countTo(el, to, ms, formatter) {
    if (!el) return;
    const from = parseInt(el.textContent.replace(/[^\d-]/g, ""), 10) || 0;
    const dur = ms || 900;
    const fmt = formatter || ((n) => String(n));
    const token = (el.__countToken = (el.__countToken || 0) + 1);

    const t0 = performance.now();
    (function step(t) {
      if (el.__countToken !== token) return; /* 有更新的动画，放弃这次 */
      const k = Math.max(0, Math.min(1, (t - t0) / dur));
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());

    /* 兜底：即使 rAF 被节流（后台标签页等），最终值也一定落定 */
    setTimeout(() => {
      if (el.__countToken === token) el.textContent = fmt(to);
    }, dur + 80);
  }

  /* ---------------- 消息提示音（assets/audio/message.mp3） ---------------- */

  const messageAudio = (function () {
    try {
      const a = new Audio("assets/audio/message.mp3");
      a.preload = "auto";
      a.volume = 0.85;
      return a;
    } catch (e) {
      return null;
    }
  })();

  let audioPrimed = false;

  /* 浏览器要求先有一次用户手势才允许发声：第一次点击/按键时静默解锁 */
  function primeAudio() {
    if (audioPrimed || !messageAudio) return;
    audioPrimed = true;
    const vol = messageAudio.volume;
    try {
      messageAudio.volume = 0;
      const p = messageAudio.play();
      if (p && p.then) {
        p.then(() => {
          messageAudio.pause();
          messageAudio.currentTime = 0;
          messageAudio.volume = vol;
        }).catch(() => { messageAudio.volume = vol; });
      } else {
        messageAudio.volume = vol;
      }
    } catch (e) {
      messageAudio.volume = vol;
    }
  }

  ["pointerdown", "keydown"].forEach((ev) =>
    window.addEventListener(ev, primeAudio, { once: true, passive: true }));

  function playMessage() {
    if (!messageAudio) return;
    try {
      messageAudio.currentTime = 0;
      const p = messageAudio.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* 自动播放被拦就静默 */ }
  }

  /* ---------------- 提示条 ---------------- */

  function toast(msg, ms) {
    const root = $("#toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity .3s ease, transform .3s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      setTimeout(() => el.remove(), 320);
    }, ms || 2200);
  }

  /* ---------------- 环境音（默认关，需用户点击开启） ---------------- */

  const sound = {
    on: false,
    ctx: null,
    master: null,
    _drone: null,
    _hb: null,

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.55;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },

    toggle() {
      this.on ? this.stop() : this.start();
      return this.on;
    },

    start() {
      const ctx = this.ensure();
      if (!ctx) return;
      this.on = true;

      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 3);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 400;

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.value = 55;

      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.value = 55.7; /* 极慢的拍频，听久了会不舒服 */

      o1.connect(lp);
      o2.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      o1.start();
      o2.start();

      this._drone = { g, o1, o2 };
    },

    stop() {
      this.on = false;
      clearInterval(this._hb);
      this._hb = null;
      const d = this._drone;
      if (!d || !this.ctx) return;
      const t = this.ctx.currentTime;
      d.g.gain.cancelScheduledValues(t);
      d.g.gain.setValueAtTime(Math.max(0.0001, d.g.gain.value), t);
      d.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      setTimeout(() => {
        try { d.o1.stop(); d.o2.stop(); } catch (e) { /* 已停止 */ }
      }, 620);
      this._drone = null;
    },

    /** 短音 */
    blip(freq, dur, vol) {
      if (!this.on) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = freq || 720;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.12));
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + (dur || 0.12) + 0.02);
    },

    /** 心跳：坏结局用 */
    heartbeat(period) {
      if (!this.on) return;
      clearInterval(this._hb);
      const beat = () => {
        this.thump(0);
        this.thump(0.24);
      };
      beat();
      this._hb = setInterval(beat, period || 1100);
    },

    thump(delay) {
      const ctx = this.ensure();
      if (!ctx || !this.on) return;
      const t = ctx.currentTime + (delay || 0);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(84, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.3, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.34);
    }
  };

  return { $, $$, wait, type, typeLines, flash, burst, shake, countTo, toast, sound, playMessage, reduced };
})();
