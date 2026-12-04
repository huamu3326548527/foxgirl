/* =========================================================
   main.js · 渲染层
   —— 三条线：私信邀约 / 一步步的引诱 / 三种结局
   ========================================================= */

(function () {
  "use strict";

  const D  = window.FOX_DATA;
  const E  = window.FOXE;
  const DR = window.FOXD;
  const $  = E.$, $$ = E.$$;
  const wait = E.wait;

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  const mmss = (sec) =>
    String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");

  /* 吧友 / 群友的真实头像（同名映射） */
  const USER_AVATARS = {
    "AlyaOWO": "assets/img/avatars/hannah.jpg",
    "Hannah Dubois": "assets/img/avatars/hannah.jpg",
    "四叶草豌小豆": "assets/img/avatars/siyecao.jpg",
    "云莱海茶狐": "assets/img/avatars/yunlai.jpg",
    "尘星📞": "assets/img/avatars/chenxing.jpg",
    "夜色牢朦胧": "assets/img/avatars/yezhi.jpg",
    "浅奈川千绪": "assets/img/avatars/chinami.jpg",
    "想喝甜咖啡": "assets/img/avatars/tiankafei.jpg"
  };

  /* 头像：吧主用立绘，零壹用角色图，认识的人用真实头像，其余色块字 */
  function av(name, hue, cls) {
    const k = cls || "";
    if (name === D.forum.mod.name) {
      return '<span class="avatar ' + k + ' avatar-photo"><img src="assets/img/owner.png" alt=""></span>';
    }
    if (name === D.ai.name) {
      return '<span class="avatar ' + k + ' avatar-zero"><img src="assets/img/zero-face.jpg" alt=""></span>';
    }
    if (USER_AVATARS[name]) {
      return '<span class="avatar ' + k + ' avatar-user"><img src="' + USER_AVATARS[name] + '" alt=""></span>';
    }
    return '<span class="avatar ' + k + '" style="--h:' + hue + '">' +
      esc(String(name == null ? "?" : name).slice(0, 1)) + "</span>";
  }

  /* QQ 窗口里的方形头像 */
  function qqAv(name, hue) {
    if (name === D.forum.mod.name) {
      return '<span class="qq-ava qq-photo"><img src="assets/img/owner.png" alt=""></span>';
    }
    if (name === D.ai.name) {
      return '<span class="qq-ava avatar-zero"><img src="assets/img/zero-face.jpg" alt=""></span>';
    }
    if (USER_AVATARS[name]) {
      return '<span class="qq-ava avatar-user"><img src="' + USER_AVATARS[name] + '" alt=""></span>';
    }
    return '<span class="qq-ava" style="--h:' + hue + '">' +
      esc(String(name == null ? "?" : name).slice(0, 1)) + "</span>";
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /** 横幅和右栏两处数字一起漂移，避免两处对不上 */
  function driftCounts(followTo, postsTo, dur) {
    ["#stat-follow", "#fc-follow"].forEach((s) => {
      const el = $(s);
      if (el) E.countTo(el, followTo, dur || 1400);
    });
    ["#stat-posts", "#fc-posts"].forEach((s) => {
      const el = $(s);
      if (el) E.countTo(el, postsTo, dur || 1400);
    });
  }

  let closePostFn = null;
  let currentLure = null;   /* 当前挂着的引诱 UI */

  /* =========================================================
     一、帖子列表
     ========================================================= */

  function threadCard(t, isNew) {
    const el = document.createElement("article");
    el.className = "thread" +
      (t.pinned ? " is-pinned" : "") +
      (t.isOdd ? " is-odd" : "") +
      (t.isLure ? " is-lure" : "") +
      (isNew ? " is-new" : "");

    const lv = lvFor(t.author);
    const title = titleFor(t.author);

    el.innerHTML =
      av(t.author, t.hue, "lg") +
      '<div class="thread-main">' +
        '<div class="thread-meta">' +
          '<span class="author">' + esc(t.author) + "</span>" +
          '<span class="lv">LV' + lv + "</span>" +
          (title ? '<span class="author-title">' + esc(title) + "</span>" : "") +
          '<span class="sep">·</span><span>回复于 ' + esc(t.time) + "</span>" +
        "</div>" +
        '<h3 class="thread-title' + (t.isOdd ? " corrupt" : "") + '">' +
          (t.tag ? '<span class="chip ' + (t.pinned ? "chip-pin" : "") + '">' + esc(t.tag) + "</span>" : "") +
          esc(t.title) +
        "</h3>" +
        '<p class="thread-excerpt">' + esc(t.excerpt) + "</p>" +
      "</div>" +
      '<div class="thread-stats"><b>' + (t.replyCount || 0) + "</b><span>回复</span></div>";

    el.addEventListener("click", () => {
      zeroSay(Z.threads[t.tid] || Z.threadFallback, { face: "smile" });
      setTimeout(() => openPost(t), 1050);
    });
    return el;
  }

  /* 时间倒序：置顶永远在最上面 */
  function timeRank(t) {
    if (!t.time || t.time === "刚刚") return 999999;
    const m = /^(\d{1,2})-(\d{1,2})$/.exec(t.time);
    return m ? Number(m[1]) * 100 + Number(m[2]) : 0;
  }

  function sortedThreads() {
    const pinned = D.threads.filter((t) => t.pinned);
    const rest = D.threads.filter((t) => !t.pinned);
    rest.sort((a, b) => timeRank(b) - timeRank(a));
    return pinned.concat(rest);
  }

  function renderThreads() {
    const list = $("#thread-list");
    list.innerHTML = "";
    sortedThreads().forEach((t) => list.appendChild(threadCard(t)));
  }

  function prependThread(t, isNew) {
    const list = $("#thread-list");
    const pinned = list.querySelector(".thread.is-pinned");
    const anchor = pinned ? pinned.nextSibling : list.firstChild;
    const card = threadCard(t, isNew);
    list.insertBefore(card, anchor);
    return card;
  }

  /* =========================================================
     二、帖子详情
     ========================================================= */

  function openPost(t) {
    DR.noteView();

    const root = $("#post-root");
    if (root.firstChild) return;

    if (t.isOdd) E.burst(320);
    E.sound.blip(520, 0.08, 0.03);

    const mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "post-mask";

    const replies = (t.replyList || []).length
      ? t.replyList.map((r) =>
          '<div class="reply">' +
            av(r.name, r.hue, "") +
            '<div class="reply-body">' +
              '<div class="reply-name">' + esc(r.name) + (r.op ? '<span class="op">楼主</span>' : "") + "</div>" +
              '<div class="reply-text">' + esc(r.text) + "</div>" +
            "</div>" +
          "</div>"
        ).join("")
      : (t.hideReplyNote ? "" : '<p style="font-size:13px;color:#8a929e">暂无回复</p>');

    const foot = t.isLure
      ? '<button class="btn btn-ghost" id="post-refuse">不感兴趣</button>' +
        '<button class="btn btn-blue" id="post-accept">进群看看</button>'
      : '<button class="btn btn-blue" id="post-close">返回列表</button>';

    mask.innerHTML =
      '<div class="post-modal" role="dialog" aria-modal="true">' +
        '<div class="post-head">' +
          "<h2>" + esc(t.title) + "</h2>" +
          '<div class="post-sub"><span>' + esc(t.author) + "</span>" +
            '<span class="lv">LV' + lvFor(t.author) + "</span>" +
            (titleFor(t.author) ? "<span>· " + esc(titleFor(t.author)) + "</span>" : "") +
            "<span>· 回复于 " + esc(t.time) + "</span></div>" +
        "</div>" +
        '<div class="post-body">' +
          (t.body || []).map((p) => "<p>" + esc(p) + "</p>").join("") +
          (t.img
            ? '<figure class="post-figure">' +
              (t.imgCaption ? "<figcaption>" + esc(t.imgCaption) + "</figcaption>" : "") +
              '<img src="' + esc(t.img) + '" alt="">' +
              "</figure>"
            : "") +
        "</div>" +
        '<div class="post-replies">' + replies + "</div>" +
        '<div class="post-foot' + (t.isLure ? " post-foot-split" : "") + '">' + foot + "</div>" +
      "</div>";

    root.appendChild(mask);

    let onEsc = null;
    const close = () => {
      if (onEsc) document.removeEventListener("keydown", onEsc);
      if (closePostFn === close) closePostFn = null;
      mask.classList.add("is-closing");
      setTimeout(() => { root.innerHTML = ""; }, 180);
    };
    closePostFn = close;

    onEsc = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);
    mask.addEventListener("click", (e) => { if (e.target === mask) close(); });

    const btnClose = mask.querySelector("#post-close");
    if (btnClose) btnClose.addEventListener("click", close);

    if (t.isLure) {
      mask.querySelector("#post-accept").addEventListener("click", () => { close(); DR.accept(); });
      mask.querySelector("#post-refuse").addEventListener("click", () => {
        close();
        removeLureThread();
        DR.refuse();
      });
    }
  }

  /* =========================================================
     三、私聊（铃铛入口 + 顶部提醒 + 消息中心弹窗）
     ========================================================= */

  let dmUnlocked = false;        /* 剧情没到，铃铛点不出东西 */
  let dmQueue = [];              /* { text, seen } —— 后台一直在攒 */
  let dmDripTimers = [];
  let panelPending = [];         /* 待逐条"打出来"的消息 */
  let panelBusy = false;

  const unseenCount = () => dmQueue.filter((m) => !m.seen).length;

  /* 群号是否已经发出来过 */
  const hasGroupNumber = () =>
    dmQueue.some((m) => String(m.text).indexOf(D.dm.invite.groupId) >= 0);

  /* 群邀请卡：只有群号出现之后才浮出来 */
  function revealInvite() {
    const inv = document.querySelector("#dm-mask .mm-invite");
    if (inv) inv.classList.add("show");
  }

  function updateBell() {
    const dot = $("#bell-dot");
    const bell = $("#bell");
    if (!dot || !bell) return;
    const n = unseenCount();
    if (n <= 0) {
      dot.hidden = true;
      dot.textContent = "";
      dot.classList.remove("is-num");
      bell.classList.remove("has-msg");
      return;
    }
    dot.hidden = false;
    dot.classList.toggle("is-num", n > 1);
    dot.textContent = n > 99 ? "99+" : (n > 1 ? String(n) : "");
    bell.classList.add("has-msg");

    bell.classList.remove("ping");
    void bell.offsetWidth;
    bell.classList.add("ping");
  }

  function clearBell() {
    const dot = $("#bell-dot");
    if (dot) { dot.hidden = true; dot.textContent = ""; dot.classList.remove("is-num"); }
    const bell = $("#bell");
    if (bell) bell.classList.remove("has-msg", "ping");
  }

  /* 手机系统通知样式的那条横幅 */
  function showTopNotice() {
    const old = $("#dm-notice");
    if (old) old.remove();

    const el = document.createElement("div");
    el.className = "dm-notice";
    el.id = "dm-notice";
    el.innerHTML =
      '<span class="dn-icon">贴</span>' +
      '<div class="dn-main">' +
        '<div class="dn-top">' +
          '<span class="dn-app">' + esc(D.dm.app) + "</span>" +
          '<span class="dn-time">现在</span>' +
        "</div>" +
        '<div class="dn-text">' + esc(D.dm.pushText) + "</div>" +
      "</div>";

    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));

    el.addEventListener("click", () => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 260);
      openDM();
    });

    clearTimeout(showTopNotice.timer);
    showTopNotice.timer = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => { if (el.parentNode) el.remove(); }, 300);
    }, 5000);
  }

  /* 后台来一条消息；silent=true 时不弹手机通知（用于强行弹窗） */
  function pushDM(text, silent) {
    const item = { text: text, seen: false };
    dmQueue.push(item);

    if ($("#dm-thread")) {
      /* 面板开着：直接排进"正在输入"队列 */
      item.seen = true;
      panelPending.push(text);
      drainPanel();
      clearBell();
      return;
    }

    updateBell();
    if (silent) return;

    showTopNotice();
    E.playMessage();
    document.title = "狐娘吧-贴吧（" + unseenCount() + " 条私信）";

    /* 群里出现群号 → 系统"检测到群聊" */
    if (!detectShown && String(text).indexOf(D.dm.invite.groupId) >= 0) {
      setTimeout(showDetect, 900);
    }
  }

  function stopDMDrip() {
    dmDripTimers.forEach(clearTimeout);
    dmDripTimers = [];
  }

  /** 长按铃铛：把未读一次性标成已读（不动聊天记录） */
  function markAllDMRead() {
    let n = 0;
    dmQueue.forEach((m) => { if (!m.seen) { m.seen = true; n += 1; } });
    const notice = $("#dm-notice");
    if (notice) notice.remove();
    clearBell();
    return n;
  }

  /** 进结局时把私信这条线整体收掉 */
  function stopDMFlow() {
    stopDMDrip();
    panelPending = [];
    clearBell();
    const n = $("#dm-notice");
    if (n) n.remove();
  }

  /* 剧情触发：开始一条条发 */
  function startDMDrip() {
    const msgs = D.dm.messages;
    const delays = [700, 5000, 11000, 18000];
    msgs.forEach((m, i) => {
      dmDripTimers.push(setTimeout(() => pushDM(m), delays[i] || 18000 + i * 9000));
    });
  }

  function showDM() {
    if (showDM.done) return;
    showDM.done = true;

    dmUnlocked = true;
    startDMDrip();
    E.sound.blip(760, 0.12, 0.04);

    const bell = $("#bell");
    if (bell) {
      bell.classList.add("pulse-red");
      setTimeout(() => bell.classList.remove("pulse-red"), 5000);
    }
  }

  /* 逐条"打出来" */
  async function renderIncoming(text) {
    const thread = $("#dm-thread");
    if (!thread) return;

    const typing = document.createElement("div");
    typing.className = "mm-typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    thread.appendChild(typing);
    thread.scrollTop = thread.scrollHeight;

    await wait(900 + Math.random() * 700);
    if (!typing.parentNode) return; /* 面板已经关了 */

    typing.remove();
    const line = document.createElement("div");
    line.className = "mm-msg";
    line.textContent = text;
    thread.appendChild(line);
    thread.scrollTop = thread.scrollHeight;
    E.sound.blip(620, 0.05, 0.02);

    /* 群号这条发出来之后，邀请卡才浮出来 */
    if (String(text).indexOf(D.dm.invite.groupId) >= 0) revealInvite();
  }

  async function drainPanel() {
    if (panelBusy) return;
    panelBusy = true;
    while (panelPending.length) {
      await renderIncoming(panelPending.shift());
      if (!$("#dm-thread")) break;
    }
    panelBusy = false;
    if (panelPending.length && $("#dm-thread")) drainPanel();
  }

  function openDM() {
    if ($("#dm-mask")) return;
    if (!dmUnlocked) { E.toast("暂时没有新的私信"); return; }

    const dm = D.dm;
    if (closePostFn) closePostFn();

    const rail = [
      { key: "chat",  label: "私信",  color: "pink",   active: true },
      { key: "reply", label: "回复",  color: "orange" },
      { key: "at",    label: "@我的", color: "green"  },
      { key: "fan",   label: "粉丝",  color: "blue"   }
    ].map((r) =>
      '<button class="mm-rail-item' + (r.active ? " is-active" : "") + '" type="button">' +
        '<span class="mm-ico ' + r.color + '">' + icon(r.key, 17) + "</span>" +
        "<span>" + r.label + "</span>" +
      "</button>"
    ).join("");

    const mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "dm-mask";
    mask.innerHTML =
      '<div class="mm-modal" role="dialog" aria-modal="true">' +
        '<div class="mm-head">' +
          "<h3>私信</h3>" +
          '<button class="mm-close" id="dm-close" aria-label="关闭">×</button>' +
        "</div>" +
        '<div class="mm-body">' +
          '<nav class="mm-rail">' + rail + "</nav>" +
          '<div class="mm-pane">' +
            '<div class="mm-conv-head">' +
              av(dm.from, 14, "sm") +
              '<div class="mm-conv-id">' +
                '<div class="mm-conv-name">' + esc(dm.from) + "</div>" +
                '<div class="mm-conv-sub">' + esc(dm.fromTitle) + " · 刚刚</div>" +
              "</div>" +
            "</div>" +
            '<div class="mm-thread" id="dm-thread"></div>' +
            '<div class="mm-invite">' +
              '<p class="mm-detect-line">【' + esc(dm.detect.title) + " " +
                "<b>" + esc(dm.invite.group) + "</b> " + esc(dm.detect.note) + "】</p>" +
              '<div class="mm-invite-actions">' +
                '<button class="btn btn-ghost" id="dm-refuse">' + esc(dm.invite.refuse) + "</button>" +
                '<button class="btn btn-blue" id="dm-accept">' + esc(dm.invite.accept) + "</button>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    document.body.appendChild(mask);

    const close = () => {
      panelPending = [];
      mask.classList.add("is-closing");
      setTimeout(() => { if (mask.parentNode) mask.remove(); }, 180);
    };

    mask.addEventListener("click", (e) => { if (e.target === mask) close(); });
    mask.querySelector("#dm-close").addEventListener("click", close);

    mask.querySelector("#dm-accept").addEventListener("click", () => {
      close();
      stopDMDrip();
      clearBell();
      DR.accept();
    });
    mask.querySelector("#dm-refuse").addEventListener("click", () => {
      close();
      stopDMDrip();
      clearBell();
      DR.refuse();
    });

    /* 消息：读过的直接铺开，没读过的逐条"打出来" */
    const thread = mask.querySelector("#dm-thread");

    dmQueue.filter((m) => m.seen).forEach((m) => {
      const line = document.createElement("div");
      line.className = "mm-msg";
      line.textContent = m.text;
      thread.appendChild(line);
    });

    /* 群号已经发过，邀请卡直接摊开；否则继续等 */
    if (hasGroupNumber()) revealInvite();

    const backlog = dmQueue.filter((m) => !m.seen);
    backlog.forEach((m) => { m.seen = true; panelPending.push(m.text); });
    thread.scrollTop = thread.scrollHeight;

    /* 打开只是"读了"，她不会因此停下；只有你给了答复才停 */
    clearBell();
    document.title = "狐娘吧-贴吧";
    drainPanel();
  }

  /* =========================================================
     三·五、"检测到群聊"系统弹窗
     ========================================================= */

  let detectShown = false;

  function closeDM() {
    const m = $("#dm-mask");
    if (!m) return;
    panelPending = [];
    m.classList.add("is-closing");
    setTimeout(() => { if (m.parentNode) m.remove(); }, 180);
  }

  function showDetect(onCancel, force) {
    if (!force && detectShown) return;
    if (["good", "normal", "bad"].includes(DR.phase)) return;
    if ($("#detect-mask")) return;
    detectShown = true;

    const inv = D.dm.invite;
    const d = D.dm.detect;

    const mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "detect-mask";
    mask.innerHTML =
      '<div class="detect" role="dialog" aria-modal="true">' +
        '<div class="detect-head">' + esc(d.title) + "</div>" +
        '<div class="detect-body">' +
          '<span class="detect-ico">贴</span>' +
          '<div class="detect-main">' +
            '<div class="detect-group">' + esc(inv.group) + "</div>" +
            '<div class="detect-meta">群号 ' + esc(inv.groupId) + " · " + esc(inv.members) + "</div>" +
          "</div>" +
        "</div>" +
        '<div class="detect-note">' + esc(d.note) + "</div>" +
        '<div class="detect-actions">' +
          '<button class="btn btn-ghost" id="detect-cancel">' + esc(d.cancel) + "</button>" +
          '<button class="btn btn-blue" id="detect-join">' + esc(d.accept) + "</button>" +
        "</div>" +
      "</div>";

    document.body.appendChild(mask);
    E.sound.blip(900, 0.1, 0.05);

    const close = () => {
      mask.classList.add("is-closing");
      setTimeout(() => { if (mask.parentNode) mask.remove(); }, 180);
    };

    mask.querySelector("#detect-join").addEventListener("click", () => {
      close();
      closeDM();
      stopDMFlow();
      DR.accept();
    });

    mask.querySelector("#detect-cancel").addEventListener("click", () => {
      close();
      closeDM();
      stopDMFlow();
      if (typeof onCancel === "function") onCancel();
      else DR.refuse();
    });
  }

  /* =========================================================
     四、三波引诱
     ========================================================= */

  function clearLure() {
    if (currentLure && currentLure.parentNode) currentLure.remove();
    currentLure = null;
  }

  function presentLure(index) {
    const lure = D.lures[index];
    if (!lure) return;

    /* 第一次被拒绝之后，页面开始"记时" */
    if (index === 0) {
      const stay = $("#stay-line");
      if (stay) stay.hidden = false;
      driftCounts(467, 1657, 1400);
    }

    if (lure.kind === "dm") forceOpenDM(lure);
    else if (lure.kind === "thread") showLureThread(lure);
  }

  /* 波次 1：不再用右下角小条，直接把私信窗口顶到脸上 */
  function forceOpenDM(lure) {
    dmUnlocked = true;
    if (lure && lure.push) pushDM(lure.push, true);
    /* 演示/跳转路径下还没发过群号，补一条，保证邀请卡有出现的依据 */
    if (!hasGroupNumber()) pushDM("群号 " + D.dm.invite.groupId + "。", true);
    if ($("#dm-mask")) return;

    openDM();

    const mask = $("#dm-mask");
    const modal = mask && mask.querySelector(".mm-modal");
    if (!modal) return;

    /* 强开时也只按"群号是否已发"来决定邀请卡 */
    if (hasGroupNumber()) revealInvite();

    E.burst(380);
    E.shake(modal);
    E.sound.blip(430, 0.16, 0.05);
  }

  /* 波次 2：列表里多出一个招募帖（顺手让一条"不对劲"的帖子冒出来） */
  function showLureThread(lure) {
    const t = D.recruitThread;
    const card = prependThread(t, true);
    currentLure = card;

    if (D.oddThreads && D.oddThreads[0]) prependThread(D.oddThreads[0], true);

    E.toast(lure.title);
    E.sound.blip(700, 0.1, 0.04);
    E.burst(260);

    E.countTo($("#stat-posts"), 1657, 1200);
    const fcPosts = $("#fc-posts");
    if (fcPosts) E.countTo(fcPosts, 1657, 1200);
  }

  function removeLureThread() {
    if (currentLure && currentLure.classList && currentLure.classList.contains("thread")) {
      currentLure.remove();
      currentLure = null;
    }
  }

  /* 波次 3：最后一次邀请（带倒计时） */
  function showFinalInvite() {
    if ($("#invite-mask")) return;
    const lure = D.lures[2];
    const root = $("#invite-root");

    if (D.oddThreads && D.oddThreads[1]) prependThread(D.oddThreads[1], true);
    E.burst(320);

    const mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "invite-mask";
    mask.innerHTML =
      '<div class="invite" role="dialog" aria-modal="true">' +
        '<div class="invite-head">' + esc(lure.head) + "</div>" +
        '<div class="invite-body">' +
          '<div class="invite-row">' +
            '<div class="invite-avatar">狐</div>' +
            "<div>" +
              '<div class="invite-group">' + esc(D.dm.invite.group) + "</div>" +
              '<div class="invite-meta">群号 ' + esc(D.dm.invite.groupId) + " · " + esc(D.dm.invite.members) + "</div>" +
            "</div>" +
          "</div>" +
          '<div class="invite-note">' + esc(lure.note) + "</div>" +
        "</div>" +
        '<div class="invite-actions">' +
          '<button class="btn btn-refuse" id="final-refuse">' + esc(lure.refuse) + "</button>" +
          '<button class="btn btn-accept" id="final-accept">' + esc(lure.accept) + "</button>" +
        "</div>" +
        '<div class="invite-count">邀请将在 <b id="count-left">00:25</b> 后失效' +
          '<div class="invite-bar"><i id="count-bar"></i></div>' +
        "</div>" +
      "</div>";

    root.appendChild(mask);
    currentLure = mask;

    mask.querySelector("#final-accept").addEventListener("click", () => { closeInvite(); DR.accept(); });
    mask.querySelector("#final-refuse").addEventListener("click", () => { closeInvite(); DR.refuse(); });

    updateCountdown(DR.state.left);
    E.sound.blip(880, 0.12, 0.05);
  }

  function closeInvite() {
    const root = $("#invite-root");
    if (!root.firstChild) return;
    const mask = root.firstChild;
    mask.classList.add("is-closing");
    setTimeout(() => { root.innerHTML = ""; }, 180);
    currentLure = null;
  }

  function updateCountdown(left) {
    const txt = $("#count-left");
    const bar = $("#count-bar");
    if (txt) txt.textContent = "00:" + String(Math.max(0, left)).padStart(2, "0");
    if (bar) bar.style.width = Math.max(0, (left / DR.CFG.finalCountdown) * 100) + "%";
  }

  /* =========================================================
     五、结局 · QQ 风格群聊窗口
     ========================================================= */

  const ICONS = {
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H8.6L4 23v-4.9A8.5 8.5 0 1 1 21 11.5Z"/>',
    users: '<circle cx="9" cy="9" r="3.2"/><path d="M3.2 19.5c0-3.4 2.6-5.2 5.8-5.2s5.8 1.8 5.8 5.2"/><circle cx="17.2" cy="10" r="2.4"/><path d="M15.6 19.5c0-2.4 1.4-3.6 3.6-3.6"/>',
    star: '<path d="M12 3.4l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.8l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
    hash: '<path d="M9.5 3.5L7.5 20.5M16.5 3.5l-2 17M3.8 9h17M3 15h17"/>',
    folder: '<path d="M3.2 7.4c0-1.1.9-2 2-2h4l1.8 2h7.8c1.1 0 2 .9 2 2v8.2c0 1.1-.9 2-2 2H5.2c-1.1 0-2-.9-2-2z"/>',
    game: '<rect x="3" y="8.2" width="18" height="8.6" rx="4.3"/><path d="M8.2 12.5h3M9.7 11v3M15.6 12h.01M17.6 14h.01"/>',
    bell: '<path d="M6.2 16.2V11a5.8 5.8 0 1 1 11.6 0v5.2l1.8 2H4.4z"/><path d="M10 20.2a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.6v2.6M12 18.8v2.6M4.3 4.3l1.9 1.9M17.8 17.8l1.9 1.9M2.6 12h2.6M18.8 12h2.6M4.3 19.7l1.9-1.9M17.8 6.2l1.9-1.9"/>',
    phone: '<path d="M4.6 3.6h3.2l1.6 4.2-1.9 1.2a12.4 12.4 0 0 0 6.4 6.4l1.2-1.9 4.2 1.6v3.2a2 2 0 0 1-2 2A16.4 16.4 0 0 1 2.6 5.6a2 2 0 0 1 2-2z"/>',
    video: '<rect x="2.8" y="6.2" width="12" height="11.6" rx="2"/><path d="M14.8 11l6.4-3.2v8.4L14.8 13z"/>',
    monitor: '<rect x="2.8" y="4.4" width="18.4" height="12" rx="1.6"/><path d="M9 20.4h6"/>',
    grid: '<rect x="3.6" y="3.6" width="7" height="7" rx="1"/><rect x="13.4" y="3.6" width="7" height="7" rx="1"/><rect x="3.6" y="13.4" width="7" height="7" rx="1"/><rect x="13.4" y="13.4" width="7" height="7" rx="1"/>',
    plus: '<path d="M12 4.8v14.4M4.8 12h14.4"/>',
    more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
    smile: '<circle cx="12" cy="12" r="8.4"/><path d="M8.6 14.2a4 4 0 0 0 6.8 0"/><circle cx="9.2" cy="9.8" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="9.8" r=".9" fill="currentColor" stroke="none"/>',
    image: '<rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2"/><circle cx="9" cy="10" r="1.4"/><path d="M4.4 17.4l4.6-4.4 3.2 3 3-2.6 4.4 4"/>',
    mic: '<rect x="9.2" y="3.2" width="5.6" height="10.8" rx="2.8"/><path d="M5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6V21"/>',
    person: '<circle cx="12" cy="8" r="3.4"/><path d="M5.4 20c0-3.6 3-5.4 6.6-5.4s6.6 1.8 6.6 5.4"/>',
    reply: '<path d="M9.5 7.5L4.5 12l5 4.5"/><path d="M4.5 12h8.8a6 6 0 0 1 6 6v1.4"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 12v1.8a3 3 0 0 0 6 0V12a10 10 0 1 0-4 8"/>',
    fan: '<circle cx="12" cy="8" r="3.4"/><path d="M5.4 20c0-3.6 3-5.4 6.6-5.4s6.6 1.8 6.6 5.4"/>'
  };

  const icon = (name, size) =>
    '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" ' +
    'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    ICONS[name] + "</svg>";

  /* 群等级：按名字算一个稳定的假等级（2 级起，对应吧头衔表） */
  const lvOf = (name) => {
    let h = 0;
    for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) % 9973;
    return 2 + (h % 15);
  };

  const titleOf = (lv) => {
    const t = (D.titles || []).find((x) => x.lv === lv);
    return t ? t.name : "";
  };

  /* 吧主固定 11 级，主视角固定 2 级，其他人按名字算 */
  const lvFor = (name) => {
    if (name === D.forum.mod.name) return D.forum.mod.lv;
    if (name === D.forum.me.name) return D.forum.me.lv;
    return lvOf(name);
  };
  const titleFor = (name) => (name === D.forum.me.name ? "你" : titleOf(lvFor(name)));

  function qqTemplate(chat) {
    const sessions = D.qqSessions || [];
    const rows = sessions.map((s) =>
      '<div class="qq-row' + (s.active ? " is-active" : "") + '">' +
        '<span class="qq-ava' + (s.avatar ? " qq-photo" : "") + '" style="--h:' + s.hue + '">' +
          (s.avatar ? '<img src="' + s.avatar + '" alt="">' : esc(s.name.slice(0, 1))) + "</span>" +
        '<div class="qq-row-main">' +
          '<div class="qq-row-top"><span class="qq-row-name">' + esc(s.name) + "</span>" +
          '<span class="qq-row-time">' + esc(s.time) + "</span></div>" +
          '<div class="qq-row-sub">' +
            (s.active
              ? '<span id="qq-live-preview">你已加入群聊</span>'
              : esc(s.preview) + (s.badge ? '<span class="qq-badge">' + s.badge + "</span>" : "")) +
          "</div>" +
        "</div>" +
      "</div>"
    ).join("");

    const rail = [["chat", 1], ["users"], ["star"], ["hash"], ["folder"], ["game"], ["bell"], ["gear"]]
      .map(([k, active]) =>
        '<span class="qq-rail-item' + (active ? " is-active" : "") + '">' + icon(k, 19) + "</span>")
      .join("");

    return (
      '<div class="qq-titlebar">' +
        '<span class="qq-logo"><img src="assets/img/groups/fox.jpg" alt=""></span>' +
        '<span class="qq-title-name">' + esc(chat.name) + "</span>" +
        '<span class="qq-title-sub">群聊 · 12 人</span>' +
        '<div class="qq-win-actions"><i>—</i><i>▢</i><i>×</i></div>' +
      "</div>" +
      '<div class="qq-main">' +
        '<nav class="qq-rail">' + rail + "</nav>" +
        '<aside class="qq-side">' +
          '<div class="qq-side-search">搜索</div>' +
          '<div class="qq-rows">' + rows + "</div>" +
        "</aside>" +
        '<section class="qq-chat">' +
          '<div class="qq-chat-head">' +
            '<div class="qq-chat-title">' + esc(chat.name) + ' <em>(12)</em></div>' +
            '<div class="qq-chat-icons">' +
              icon("phone", 16) + icon("video", 16) + icon("monitor", 16) +
              icon("grid", 16) + icon("plus", 16) + icon("more", 16) +
            "</div>" +
          "</div>" +
          '<div class="qq-chat-body" id="qq-body"></div>' +
          '<div class="qq-composer">' +
            '<div class="qq-tools">' +
              icon("smile", 15) + icon("folder", 15) + icon("image", 15) +
              icon("mic", 15) + icon("person", 15) +
            "</div>" +
            '<div class="qq-inputrow">' +
              '<div class="qq-input">输入消息…</div>' +
              '<button class="qq-send" type="button">发送<span>▾</span></button>' +
            "</div>" +
          "</div>" +
        "</section>" +
      "</div>"
    );
  }

  async function playQQ(host, chat) {
    const el = document.createElement("div");
    el.className = "qq";
    el.innerHTML = qqTemplate(chat);
    host.appendChild(el);

    const body = el.querySelector("#qq-body");
    let mins = 11 * 60 + 54;

    const addTime = () => {
      const t = document.createElement("div");
      t.className = "qq-time";
      t.textContent = Math.floor(mins / 60) + ":" + String(mins % 60).padStart(2, "0");
      body.appendChild(t);
    };

    addTime();

    for (let i = 0; i < chat.messages.length; i++) {
      const m = chat.messages[i];
      if (i > 0 && i % 5 === 0) { mins += 1; addTime(); }

      if (m.type === "system") {
        const s = document.createElement("div");
        s.className = "qq-system";
        s.textContent = m.text;
        body.appendChild(s);
      } else {
        const mine = !!m.me;
        const isImg = m.type === "image";
        const node = document.createElement("div");
        node.className = "qq-msg" + (mine ? " is-me" : "");
        node.innerHTML =
          qqAv(m.name, m.hue) +
          '<div class="qq-msg-main">' +
            (mine ? "" :
              '<div class="qq-msg-meta"><span class="qq-lv">LV' + lvFor(m.name) + "</span>" +
              "<span>" + esc(m.name) + "</span></div>") +
            (isImg
              ? '<div class="qq-bubble qq-img"><img src="' + esc(m.src) + '" alt="' +
                esc(m.alt || "图片") + '" loading="lazy"></div>'
              : '<div class="qq-bubble">' + esc(m.text) + "</div>") +
          "</div>";
        body.appendChild(node);
      }

      /* 最后一句「……」落下时，她收起笑容 */
      if (m.name === D.ai.name && m.text === "……") {
        const stand = document.querySelector(".zero-stand");
        if (stand && !stand.classList.contains("is-blank")) {
          stand.classList.add("is-blank");
          stand.src = "assets/img/zero-blank.webp";
        }
      }

      /* 左侧会话列表跟着显示最新一句，别串到别的结局 */
      if (m.type === "msg" || m.type === "image") {
        const live = el.querySelector("#qq-live-preview");
        if (live) {
          const text = m.type === "image" ? "[图片]" : m.text;
          const line = (m.me ? "我：" : m.name + "：") + text;
          live.textContent = line.length > 18 ? line.slice(0, 18) + "…" : line;
        }
      }

      body.scrollTop = body.scrollHeight;
      requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });

      await wait(520 + Math.random() * 380);
    }

    return el;
  }

  function mountOverlay(id, extraClass) {
    const root = $("#ending-root");
    root.innerHTML =
      '<div class="ending ' + (extraClass || "") + '" id="' + id + '">' +
        '<div class="ending-inner"></div>' +
      "</div>";
    const overlay = $("#" + id);
    requestAnimationFrame(() => {
      overlay.classList.add("show");
      requestAnimationFrame(() => overlay.classList.add("is-visible"));
    });
    return overlay;
  }

  function showFoundTwist() {
    if (document.getElementById("found-twist")) return;
    const el = document.createElement("div");
    el.className = "found-twist";
    el.id = "found-twist";
    el.innerHTML =
      '<img class="found-cg" src="assets/img/endings/cg-found.jpg" alt="">' +
      '<div class="found-words" id="found-words"></div>' +
      '<div class="found-final">找到你了</div>' +
      '<div class="found-note">——她一直在门后面。</div>' +
      '<button class="found-restart" type="button">重新开始</button>';
    document.body.appendChild(el);

    const box = el.querySelector("#found-words");
    for (let i = 0; i < 30; i++) {
      const s = document.createElement("span");
      s.textContent = "找到你了";
      s.style.left = (Math.random() * 86 + 2) + "%";
      s.style.top = (Math.random() * 84 + 3) + "%";
      s.style.fontSize = (12 + Math.random() * 44) + "px";
      s.style.setProperty("--o", (0.35 + Math.random() * 0.6).toFixed(2));
      s.style.transform = "rotate(" + (Math.random() * 24 - 12) + "deg)";
      s.style.animationDelay = (Math.random() * 2.4) + "s";
      box.appendChild(s);
    }
    el.querySelector(".found-restart").addEventListener("click", () => location.reload());

    E.burst(1400);
    E.shake(document.body);
    E.sound.thump(0);
  }

  async function runChatEnding(kind) {
    stopDMFlow();
    zeroClose();
    const aiBox = $("#ai-chat");
    if (aiBox) aiBox.remove();
    const data = D.endings[kind];
    const light = kind === "good";
    document.title = data.chat.name;

    const overlay = mountOverlay("end-" + kind, (light ? "is-light " : "") + "is-qq");
    const inner = overlay.querySelector(".ending-inner");

    /* 普通结局：零壹立在暗处，看着这个群 */
    if (kind === "normal") {
      const stand = document.createElement("img");
      stand.className = "zero-stand";
      stand.src = "assets/img/zero-cut.webp";
      stand.alt = "";
      overlay.appendChild(stand);
    }

    const host = document.createElement("div");
    host.className = "qq-host";
    inner.appendChild(host);

    const qq = await playQQ(host, data.chat);

    await wait(1300);
    qq.style.transition = "opacity .8s ease, transform .8s ease";
    qq.style.opacity = "0";
    qq.style.transform = "scale(.985)";
    await wait(750);
    qq.style.display = "none";
    host.style.display = "none";
    inner.style.height = "auto";
    inner.style.width = "min(92vw, 720px)";

    const card = document.createElement("div");
    card.className = "ending-card";
    card.innerHTML =
      '<div class="ending-kicker">' + esc(data.kicker) + "</div>" +
      '<h2 class="ending-title">' + esc(data.title) + "</h2>" +
      '<p class="ending-sub">' + esc(data.sub) + "</p>" +
      '<div class="ending-actions"><button class="btn btn-ghost" id="btn-restart">重新开始</button></div>';
    inner.appendChild(card);

    /* 反转：点「重新开始」才会发现她一直在门后 */
    card.querySelector("#btn-restart").addEventListener("click", () => location.reload());
  }


  /* =========================================================
     六、坏结局：质问 → 崩溃
     ========================================================= */

  /* 崩溃之后：把页面改写成"她" */
  function rewritePageToHer() {
    const titles = [
      "你怎么又来了？",
      "【别走】",
      "【我在这里】",
      "【再看一会儿】",
      "【门锁上了】",
      "【第 1657 个帖子】"
    ];

    const list = $("#thread-list");
    list.innerHTML = "";
    titles.forEach((title, i) => {
      const t = {
        tid: "her-" + i,
        title: title,
        excerpt: pick([
          "你还在看吗。",
          "没关系，我不急。",
          "下一页也是我。",
          "刷新没有用哦。",
          "你可以一直看下去。"
        ]),
        author: "她",
        authorTitle: "",
        hue: 348,
        isOdd: true,
        replyCount: i === 0 ? 1 : 0,
        shares: 0,
        time: "刚刚",
        body: ["……", "你点开了它。", "很好。"],
        replyList: []
      };
      list.appendChild(threadCard(t));
    });

    const intro = $("#forum-intro");
    if (intro) intro.textContent = "你回来了。这里一直给你留着位置。";
    const checkin = $("#side-checkin");
    if (checkin) checkin.textContent = "连签 1 天";
    driftCounts(1, 1658, 1200);
  }

  function crashScreen() {
    return new Promise((resolve) => {
      const c = D.endings.bad.crash;
      const el = document.createElement("div");
      el.className = "crash show";
      el.id = "crash";

      const normal =
        '<div class="crash-face">:(</div>' +
        "<h1>" + esc(c.title) + "</h1>" +
        "<p>" + esc(c.sub) + "</p>" +
        '<div class="crash-code">' + esc(c.code) + "</div>" +
        '<button class="crash-btn" id="crash-btn">' + esc(c.button) + "</button>";

      el.innerHTML = normal;
      document.body.appendChild(el);
      document.title = "喔唷，崩溃啦。";
      E.sound.blip(180, 0.25, 0.07);

      let done = false;
      const overtake = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        el.classList.add("is-her");
        const o = D.endings.bad.overtake;
        el.innerHTML =
          '<div class="crash-face her">狐</div>' +
          o.lines.map((l) => '<p class="crash-line">' + esc(l) + "</p>").join("") +
          '<div class="crash-note">' + esc(o.note) + "</div>";
        E.burst(700);
        E.sound.blip(320, 0.3, 0.05);
        setTimeout(() => { el.remove(); resolve(); }, 3000);
      };

      el.querySelector("#crash-btn").addEventListener("click", overtake);
      const timer = setTimeout(overtake, 3200);
    });
  }

  async function runBadEnding(reason) {
    stopDMFlow();
    zeroClose();
    const aiBox = $("#ai-chat");
    if (aiBox) aiBox.remove();
    if (closePostFn) closePostFn();
    clearLure();
    closeInvite();

    const b = D.endings.bad;
    const overlay = mountOverlay("end-bad", "");
    const inner = overlay.querySelector(".ending-inner");

    /* 她站在暗处，画面已经开始出错了 */
    const stand = document.createElement("img");
    stand.className = "zero-stand";
    stand.src = "assets/img/zero-glitch.webp";
    stand.alt = "";
    overlay.appendChild(stand);

    const mono = document.createElement("div");
    mono.className = "monologue";
    inner.appendChild(mono);

    document.title = "狐娘吧（1）";
    E.burst(900);
    E.shake(document.body);
    E.sound.heartbeat(1100);

    await wait(700);
    const lines = reason === "returned" && b.monologueReturned ? b.monologueReturned : b.monologue;
    await E.typeLines(mono, lines, { cps: 9, gap: 480 });

    /* 她的质问 */
    await wait(600);
    mono.style.transition = "opacity .7s ease";
    mono.style.opacity = "0";
    await wait(650);
    mono.style.display = "none";

    const q = document.createElement("div");
    q.className = "bad-question";
    inner.appendChild(q);
    await E.type(q, b.question, { cps: 6, caret: true });
    q.classList.remove("caret");

    E.burst(1400);
    E.shake(document.body);
    E.sound.thump(0);

    /* 质问出口的瞬间，她的笑容回来了——带着故障 */
    setTimeout(() => {
      stand.src = "assets/img/zero-glitch-smile.webp";
      stand.classList.add("is-shift");
      setTimeout(() => stand.classList.remove("is-shift"), 600);
    }, 260);
    await wait(900);

    q.style.transition = "opacity .5s ease";
    q.style.opacity = "0";
    await wait(500);
    q.style.display = "none";

    /* 网页崩溃 */
    await crashScreen();

    /* 她不在屏幕里——她穿过来了（电脑端用显示器 CG，手机端用手机 CG） */
    if (window.matchMedia("(max-width: 860px)").matches) {
      await showBadCG("phone", "凌晨 23:11。手机自己亮了。\n你明明已经把它关机了。");
    } else {
      await showBadCG("desktop", "你回过头。显示器上多了一个洞。\n她伸出的那只手，是朝着屏幕外面的。");
    }

    /* 崩溃之后，页面已经不属于你了 */
    rewritePageToHer();
    await wait(900);

    const card = document.createElement("div");
    card.className = "ending-card";
    card.innerHTML =
      '<div class="ending-kicker">' + esc(b.kicker) + "</div>" +
      '<h2 class="ending-title">' + esc(b.title) + "</h2>" +
      '<p class="ending-sub">' + esc(b.sub) + "</p>" +
      '<div class="ending-actions"><button class="btn btn-ghost" id="btn-restart">重新开始</button></div>';
    inner.appendChild(card);

    /* 反转：点「重新开始」才会发现她一直在门后 */
    card.querySelector("#btn-restart").addEventListener("click", () => location.reload());
  }

  const BAD_CG_SRC = {
    phone: "assets/img/endings/cg-phone.jpg",
    desktop: "assets/img/endings/cg-desktop.jpg"
  };

  async function showBadCG(kind, caption) {
    const el = document.createElement("div");
    el.className = "bad-cg is-" + kind;
    el.innerHTML =
      '<img src="' + BAD_CG_SRC[kind] + '" alt="">' +
      '<div class="bad-cg-cap" id="bad-cg-cap"></div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    E.burst(900);
    await wait(500);
    await E.type(el.querySelector("#bad-cg-cap"), caption, { cps: 16 });
    await wait(1700);
    el.classList.remove("show");
    await wait(500);
    el.remove();
  }

  /* =========================================================
     六·五、零壹：Galgame 立绘 + 对话框
     ========================================================= */

  const Z = D.zero;
  let zeroSeq = null;        /* 正在播放的台词序列 */
  let zeroTypeToken = 0;     /* 跳过打字用 */
  let zeroTyping = false;
  let zeroCurrent = "";
  let escapeEnding = false;
  let unfollowCount = 0;

  const zeroDialogEl = () => $("#zero-dialog");
  const zeroTextEl = () => $("#zd-text");

  /* 立绘表情：smile / sad / tear / sweet / blank */
  const ZERO_FACES = {
    smile: "assets/img/zero-cut.webp",
    sad: "assets/img/zero-full-sad.webp",
    tear: "assets/img/zero-full-tear.webp",
    sweet: "assets/img/zero-full-sweet.webp",
    blank: "assets/img/zero-blank.webp"
  };

  function zeroFace(kind) {
    const img = $("#zero-sprite");
    if (!img) return;
    const src = ZERO_FACES[kind] || ZERO_FACES.smile;
    if (img.getAttribute("src") === src) return;
    img.style.opacity = "0";
    setTimeout(() => { img.src = src; img.style.opacity = ""; }, 180);
  }

  function zeroOpen(face) {
    const stage = $("#zero-stage");
    const dlg = zeroDialogEl();
    if (stage) { stage.hidden = false; stage.classList.remove("is-away"); }
    if (dlg) dlg.hidden = false;
    if (face) zeroFace(face);
  }

  function zeroClose() {
    const stage = $("#zero-stage");
    const dlg = zeroDialogEl();
    if (stage) stage.classList.add("is-away");
    if (dlg) dlg.hidden = true;
  }

  let warningTimer = null;

  function startWarningFlood() {
    stopWarningFlood();
    const layer = document.createElement("div");
    layer.className = "warning-layer";
    layer.id = "warning-layer";
    document.body.appendChild(layer);
    const lines = ["我会找到你", "我会找到你", "找到你", "跑不掉的"];
    let n = 0;
    const spawn = () => {
      if (!document.getElementById("warning-layer")) return;
      const sp = document.createElement("span");
      sp.textContent = lines[Math.floor(Math.random() * lines.length)];
      sp.style.left = (Math.random() * 78 + 2) + "%";
      sp.style.top = (Math.random() * 60 + 4) + "%";
      sp.style.fontSize = (18 + Math.random() * 40) + "px";
      sp.style.setProperty("--o", (0.4 + Math.random() * 0.45).toFixed(2));
      sp.style.transform = "rotate(" + (Math.random() * 14 - 7) + "deg)";
      layer.appendChild(sp);
      n += 1;
    };
    for (let i = 0; i < 6; i++) spawn();
    warningTimer = setInterval(() => {
      if (n > 18) { clearInterval(warningTimer); warningTimer = null; return; }
      spawn();
    }, 420);
  }

  function stopWarningFlood() {
    if (warningTimer) { clearInterval(warningTimer); warningTimer = null; }
    const layer = document.getElementById("warning-layer");
    if (layer) layer.remove();
    const dlg = document.getElementById("zero-dialog");
    if (dlg) dlg.classList.remove("is-broken");
  }

  async function zeroType(text) {
    const el = zeroTextEl();
    if (!el) return;
    const token = ++zeroTypeToken;
    zeroTyping = true;
    zeroCurrent = text;
    el.textContent = "";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      zeroTyping = false;
      return;
    }
    for (const ch of text) {
      if (token !== zeroTypeToken) return;
      el.textContent += ch;
      await wait(24 + Math.random() * 20);
    }
    if (token === zeroTypeToken) zeroTyping = false;
  }

  function zeroFinish() {
    zeroTypeToken++;
    const el = zeroTextEl();
    if (el) el.textContent = zeroCurrent;
    zeroTyping = false;
  }

  function zeroChoices(list) {
    const box = $("#zd-choices");
    if (!box) return;
    box.innerHTML = "";
    (list || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c.label;
      if (i === 0) b.className = "is-primary";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        box.innerHTML = "";
        const dlg = zeroDialogEl();
        if (dlg) dlg.classList.remove("is-threat");
        c.onPick();
      });
      box.appendChild(b);
    });
  }

  function zeroSay(text, opts, keepSeq) {
    opts = opts || {};
    if (!keepSeq) zeroSeq = null;
    zeroOpen(opts.face);
    const dlg = zeroDialogEl();
    if (dlg) dlg.classList.toggle("is-threat", !!opts.threat);
    if (opts.broken) {
      if (dlg) dlg.classList.add("is-broken");
      startWarningFlood();
    }
    zeroChoices(opts.choices);
    const next = $("#zd-next");
    if (next) next.hidden = !!opts.choices || !zeroSeq;
    zeroType(text);
  }

  /* 一连串台词，点对话框往下翻 */
  function zeroPlay(lines, opts) {
    zeroSeq = { lines: lines.slice(), i: 0, opts: opts || {} };
    zeroNext();
  }

  function zeroNext() {
    const seq = zeroSeq;
    if (!seq) return;
    if (seq.i >= seq.lines.length) {
      zeroSeq = null;
      zeroChoices(null);
      const next = $("#zd-next");
      if (next) next.hidden = true;
      if (seq.opts.done) seq.opts.done();
      return;
    }
    zeroSay(seq.lines[seq.i++], seq.opts, true);
  }

  /* 点对话框：打字中→直接出全；否则→下一句 */
  function zeroTap() {
    if (zeroTyping) { zeroFinish(); return; }
    if (zeroSeq) zeroNext();
  }

  /* ---------------- 取消关注线 ---------------- */

  function escapeStep() {
    if (["good", "normal", "bad", "halted"].includes(DR.phase) || escapeEnding) return;
    unfollowCount += 1;

    /* 第四次真的走掉 */
    if (unfollowCount >= 4) { runEscapeEnding(); return; }

    const e = Z.escape;
    const btn = $("#btn-follow");
    if (btn) E.shake(btn);
    E.burst(200);

    const choices = [
      { label: "坚持取消关注", onPick: escapeStep },
      { label: "继续关注", onPick: onStayFollow }
    ];

    if (unfollowCount === 1) {
      zeroSay(e.retain, { face: "sad", choices: choices });
    } else if (unfollowCount === 2) {
      zeroSay(e.plead, { face: "tear", choices: choices });
    } else {
      zeroSay(e.threat, { face: "blank", threat: true, broken: true, choices: choices });
    }
  }

  /** 反悔：继续关注 → 她发群号 → 弹「检测到群聊」，进不进群由你选 */
  function onStayFollow() {
    if (["good", "normal", "bad", "halted"].includes(DR.phase) || escapeEnding) return;
    stopWarningFlood();
    const btn = $("#btn-follow");
    if (btn) btn.textContent = "已关注";
    zeroSay(Z.escape.stay, { face: "sweet" });

    setTimeout(() => {
      if (["good", "normal", "bad", "halted"].includes(DR.phase)) return;
      showDetect(() => {
        /* 都到这一步了还不进群 → 坏结局 */
        DR.bad("returned");
      }, true);
    }, 1600);
  }

  async function runEscapeEnding() {
    if (escapeEnding) return;
    escapeEnding = true;
    stopWarningFlood();
    DR.halt();
    stopDMFlow();
    if (closePostFn) closePostFn();

    const btn = $("#btn-follow");
    if (btn) btn.textContent = "关注";

    zeroSay(Z.escape.last, { face: "blank" });
    await wait(1300);
    zeroClose();
    await wait(800);

    const data = D.endings.escape;
    const overlay = mountOverlay("end-escape", "is-light");
    const inner = overlay.querySelector(".ending-inner");

    await wait(500);

    const card = document.createElement("div");
    card.className = "ending-card";
    card.innerHTML =
      '<div class="ending-kicker">' + esc(data.kicker) + "</div>" +
      '<h2 class="ending-title">' + esc(data.title) + "</h2>" +
      '<p class="ending-sub">' + esc(data.sub) + "</p>" +
      '<div class="ending-actions"><button class="btn btn-ghost" id="btn-restart">重新开始</button></div>';
    inner.appendChild(card);

    /* 反转：点「重新开始」才会发现她一直在门后 */
    card.querySelector("#btn-restart").addEventListener("click", () => showFoundTwist());
  }

  /* =========================================================
     七、事件接线
     ========================================================= */

  document.addEventListener("fox:dm", showDM);

  document.addEventListener("fox:dm-nudge", () => {
    /* 45 秒还没回，她再多发几句（后面每隔一会儿补一句） */
    const lines = (D.dm.followups || []).slice();
    let i = 0;
    const step = () => {
      if (i >= lines.length) return;
      pushDM(lines[i++]);
      dmDripTimers.push(setTimeout(step, 18000));
    };
    step();
  });

  document.addEventListener("fox:lure", (e) => presentLure(e.detail.index));
  document.addEventListener("fox:final", showFinalInvite);
  document.addEventListener("fox:final-tick", (e) => updateCountdown(e.detail.left));

  document.addEventListener("fox:closed", () => {
    clearLure();
    closeInvite();
  });

  document.addEventListener("fox:good", () => runChatEnding("good"));
  document.addEventListener("fox:normal", () => runChatEnding("normal"));
  document.addEventListener("fox:bad", (e) => runBadEnding(e.detail.reason));

  /* 停留计时：从第一波引诱开始（不走 closed 事件，避免和清理逻辑抢顺序） */
  document.addEventListener("fox:second", (e) => {
    const stay = $("#stay-time");
    const line = $("#stay-line");
    if (stay && line && !line.hidden) stay.textContent = mmss(e.detail.elapsed);
  });

  /* ---- 页面上的假按钮 ---- */

  $("#zero-dialog").addEventListener("click", zeroTap);

  $("#btn-follow").addEventListener("click", escapeStep);
  $("#btn-checkin").addEventListener("click", () => {
    zeroSay(Z.checkin);
    E.toast("今天已经签到过了（连签 1 天）");
  });
  $("#btn-apply").addEventListener("click", () => {
    zeroSay(Z.apply);
    E.toast("小吧主申请已提交，等待吧主审核");
  });
  $("#btn-rules").addEventListener("click", () => {
    zeroSay(Z.rules);
    E.toast("完整吧规：友善讨论，不引战不拉踩。");
  });

  /* 铃铛 = 消息入口；长按 = 清空未读 */
  const bellEl = $("#bell");
  if (bellEl) {
    let pressTimer = null;
    let longPressed = false;

    const cancelPress = () => {
      if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
    };

    bellEl.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      longPressed = false;
      cancelPress();
      pressTimer = setTimeout(() => {
        pressTimer = null;
        longPressed = true;
        const n = markAllDMRead();
        E.toast(n > 0 ? "已清空 " + n + " 条未读" : "没有未读私信");
      }, 550);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
      bellEl.addEventListener(ev, cancelPress));

    bellEl.addEventListener("contextmenu", (e) => e.preventDefault());

    bellEl.addEventListener("click", () => {
      if (longPressed) { longPressed = false; return; }
      zeroSay(Z.bell);
      setTimeout(openDM, 950);
    });
  }

  $$(".js-publish, #btn-publish").forEach((b) => {
    b.addEventListener("click", () => {
      if (DR.phase === "bad") return E.toast("你没有权限发帖。");
      zeroSay(Z.publish);
      E.toast("发布功能维护中");
    });
  });

  $("#search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#search-input").value.trim();
    if (DR.phase === "bad") return E.toast(v ? "「" + v + "」只搜得到她。" : "只搜得到她。");
    zeroSay(Z.search);
    E.toast(v ? "没有找到与「" + v + "」相关的贴子" : "请输入关键词");
  });

  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      $$(".tab").forEach((x) => x.classList.remove("is-active"));
      tab.classList.add("is-active");
      zeroSay(Z.tabs[tab.dataset.tab] || Z.threadFallback);
      E.toast("这个分类下暂时还没有帖子");
    });
  });

  $("#logo").addEventListener("click", (e) => {
    e.preventDefault();
    zeroSay(Z.home);
  });

  /* 左侧导航：其他吧 / 狐娘吧 */
  $$(".nav-basic .nav-item").forEach((a, i) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      zeroSay(i === 0 ? Z.home : Z.mine);
    });
  });

  $$(".nav-forum").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      zeroSay(a.textContent.trim() === "狐娘吧" ? Z.navFox : Z.navOther);
    });
  });

  /* 顶栏几个摆设按钮 */
  $$(".tb-top-right .tb-icon").forEach((b, i) => {
    if (b.id === "bell" || b.id === "sound-toggle") return;
    b.addEventListener("click", () => {
      zeroSay([Z.share, Z.download, Z.game][i] || Z.more);
    });
  });

  const moreEl = $(".fc-more");
  if (moreEl) {
    moreEl.addEventListener("click", (e) => {
      e.preventDefault();
      zeroSay(Z.more);
    });
  }

  /* 右侧卡片里的零碎链接 */
  const rankEl = $$(".exp-meta a")[0];
  if (rankEl) {
    rankEl.addEventListener("click", (e) => {
      e.preventDefault();
      zeroSay("榜单？你在第 1656 位。最后一名，也是一种名次。");
    });
  }
  const pixivEl = $(".fc-links a");
  if (pixivEl) {
    pixivEl.addEventListener("click", (e) => {
      e.preventDefault();
      zeroSay("Pixiv？她的图都在那儿。……别去。");
    });
  }

  $("#sound-toggle").addEventListener("click", (e) => {
    zeroSay(Z.sound);
    const on = E.sound.toggle();
    const btn = e.currentTarget;
    btn.classList.toggle("is-on", on);
    btn.title = on ? "环境音：开" : "环境音：关";
  });

  /* ---- 演示快捷键 ---- */
  const KEYS = { "1": "dm", "2": "lure", "3": "good", "4": "normal", "5": "bad" };
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea")) return;
    if (KEYS[e.key]) { e.preventDefault(); DR.devJump(KEYS[e.key]); }
  });

  /* ---- 手机端：把顶栏按钮搬进手机头部 ---- */
  let mobileMoved = false;
  function setupMobileHead() {
    if (mobileMoved) return;
    if (!window.matchMedia("(max-width: 860px)").matches) return;
    const move = (sel, slot) => {
      const el = $(sel), box = $(slot);
      if (el && box) box.appendChild(el);
    };
    move("#btn-publish", "#m-pub-slot");
    move("#bell", "#m-bell-slot");
    move("#btn-follow", "#m-follow-slot");
    const sign = $("#m-sign");
    const checkin = $("#btn-checkin");
    if (sign && checkin) sign.addEventListener("click", () => checkin.click());
    mobileMoved = true;
  }
  setupMobileHead();
  window.addEventListener("resize", setupMobileHead);

  /* ---- 启动 ---- */
  renderThreads();
  DR.start();

  /* 零壹登场：介绍狐娘吧现状 */
  setTimeout(() => {
    if (["good", "normal", "bad"].includes(DR.phase)) return;
    zeroPlay(Z.intro, { face: "smile" });
  }, 900);

  const dev = new URLSearchParams(location.search).get("dev");
  if (dev) {
    setTimeout(() => {
      DR.devJump(dev === "dmopen" ? "dm" : dev);
      if (dev === "dmopen") setTimeout(openDM, 1400); /* 演示：直接打开私信面板 */
    }, 400);
  }

  window.__fox = { DR, E, D, pushDM, markAllDMRead, openDM };
})();
