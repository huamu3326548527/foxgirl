/* =========================================================
   director.js · 导演层（三结局状态机）
   ---------------------------------------------------------
   calm ──(私信到达)──> offered
                          ├─ 进群 ──> good
                          └─ 拒绝 ──> waiting ─> lure(0) ─> …
                                        └─ 每一轮都可进群 ──> normal
                                        全部拒绝 / 最后倒计时归零 ──> bad

   对外只广播事件，不碰 DOM：
     fox:second / fox:dm / fox:dm-nudge / fox:lure / fox:final
     fox:final-tick / fox:closed / fox:good / fox:normal / fox:bad
   ========================================================= */

window.FOXD = (function () {
  "use strict";

  const CFG = {
    dmAt: 12,             /* 秒：吧主私信到达 */
    unlockViews: 0,       /* 至少点开几个帖子（0=不设门槛） */
    nudgeAfter: 45,       /* 秒：私信一直没回，补一句 */
    lureGap: 9,           /* 秒：拒绝之后隔多久来下一波 */
    finalCountdown: 25,   /* 秒：最后一次邀请的有效期 */
    maxRefusals: 4        /* 私信 + 三波，全拒绝 = 坏结局 */
  };

  const PHASES = ["calm", "offered", "waiting", "lure", "final", "good", "normal", "bad"];

  const state = {
    phase: "calm",
    elapsed: 0,
    dmAtElapsed: 0,
    views: 0,
    refusals: 0,
    left: 0,
    nudged: false,
    started: false
  };

  let clock = null;

  const emit = (name, detail) =>
    document.dispatchEvent(new CustomEvent("fox:" + name, { detail: detail || {} }));

  function setPhase(p) {
    state.phase = p;
    PHASES.forEach((x) => document.body.classList.remove("act-" + x));
    document.body.classList.add("act-" + p);
    document.body.dataset.phase = p;
  }

  /* ---------------- 主循环 ---------------- */

  function tick() {
    state.elapsed += 1;
    emit("second", { elapsed: state.elapsed });

    /* 私信 */
    if (state.phase === "calm" && state.elapsed >= CFG.dmAt && state.views >= CFG.unlockViews) {
      offer();
      return;
    }

    /* 私信久久不回，她再问一句 */
    if (state.phase === "offered" && !state.nudged &&
        state.elapsed - state.dmAtElapsed >= CFG.nudgeAfter) {
      state.nudged = true;
      emit("dm-nudge");
    }

    /* 最后通牒倒计时 */
    if (state.phase === "final") {
      state.left -= 1;
      emit("final-tick", { left: Math.max(0, state.left) });
      if (state.left <= 0) bad("timeout");
    }
  }

  /* ---------------- 迁移 ---------------- */

  function offer() {
    setPhase("offered");
    state.dmAtElapsed = state.elapsed;
    emit("dm");
  }

  /** 进群：第一次犹豫都没有 = 好结局；犹豫过 = 普通结局 */
  function accept() {
    if (["good", "normal", "bad"].includes(state.phase)) return;
    stopClock();
    const kind = state.refusals === 0 ? "good" : "normal";
    setPhase(kind);
    emit(kind, { refusals: state.refusals });
  }

  /** 拒绝一次 → 排下一波 */
  function refuse() {
    if (!["offered", "lure", "final"].includes(state.phase)) return;
    state.refusals += 1;
    emit("closed", { refusals: state.refusals });

    if (state.refusals >= CFG.maxRefusals) {
      bad("refuse");
      return;
    }

    setPhase("waiting");
    const index = state.refusals - 1; /* 0、1 → 第一二波；2 → 最后通牒 */
    setTimeout(() => presentLure(index), CFG.lureGap * 1000);
  }

  function presentLure(index) {
    if (state.phase !== "waiting") return;

    if (index >= 2) {
      state.left = CFG.finalCountdown;
      setPhase("final");
      emit("final", { left: state.left });
      return;
    }

    setPhase("lure");
    emit("lure", { index: index });
  }

  function bad(reason) {
    if (["good", "normal", "bad"].includes(state.phase)) return;
    stopClock();
    setPhase("bad");
    emit("bad", { reason: reason || "unknown", refusals: state.refusals });
  }

  /** 从其他入口结束故事（例如逃避结局），彻底停掉时间线 */
  function halt() {
    stopClock();
    setPhase("halted");
    emit("halt");
  }

  /* ---------------- 时钟 ---------------- */

  function startClock() {
    if (clock) return;
    clock = setInterval(tick, 1000);
  }
  function stopClock() {
    clearInterval(clock);
    clock = null;
  }

  /* ---------------- 对外 ---------------- */

  function start() {
    if (state.started) return;
    state.started = true;
    setPhase("calm");
    startClock();
  }

  function noteView() {
    state.views += 1;
    emit("view", { views: state.views });
  }

  function devJump(target) {
    switch (target) {
      case "dm":     offer(); break;
      case "lure":   state.refusals = 1; setPhase("lure"); emit("lure", { index: 0 }); break;
      case "thread": state.refusals = 2; setPhase("lure"); emit("lure", { index: 1 }); break;
      case "final":  state.refusals = 3; state.left = CFG.finalCountdown;
                     setPhase("final"); emit("final", { left: state.left }); break;
      case "good":   accept(); break;
      case "normal": state.refusals = 2; accept(); break;
      case "bad":    bad("dev"); break;
      default: break;
    }
  }

  return {
    CFG,
    state,
    start,
    noteView,
    accept,
    refuse,
    offer,
    bad,
    halt,
    devJump,
    get phase() { return state.phase; }
  };
})();
