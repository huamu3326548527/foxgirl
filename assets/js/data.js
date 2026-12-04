/* =========================================================
   data.js · 内容层
   —— 剧情结构：
        正常浏览 → 吧主在侧边栏私信邀你进群
        ├─ 立刻进群            = 好结局（自愿的，一切正常）
        └─ 拒绝 → 一波波引诱
              ├─ 中途进群      = 普通结局（群里没人听懂你在说什么）
              └─ 全部拒绝      = 坏结局（她的质问 + 网页崩溃）
   —— 改文案只改这里，不用碰逻辑。
   ========================================================= */

window.FOX_DATA = {

  /* ---------- 吧头衔系列（参考贴吧「自定义系列」） ---------- */
  titles: [
    { lv: 1,  name: "凡尾初启", exp: 1 },
    { lv: 2,  name: "一尾叩道", exp: 5 },
    { lv: 3,  name: "二尾凝气", exp: 15 },
    { lv: 4,  name: "三尾成妖", exp: 30 },
    { lv: 5,  name: "四尾通灵", exp: 50 },
    { lv: 6,  name: "五尾化形", exp: 100 },
    { lv: 7,  name: "六尾幻心", exp: 200 },
    { lv: 8,  name: "七尾渡劫", exp: 500 },
    { lv: 9,  name: "八尾地行", exp: 1000 },
    { lv: 10, name: "九尾天相", exp: 2000 },
    { lv: 11, name: "灵狐有司", exp: 3000 },
    { lv: 12, name: "明兮狐君", exp: 6000 },
    { lv: 13, name: "暗兮狐君", exp: 10000 },
    { lv: 14, name: "尊狐临世", exp: 18000 },
    { lv: 15, name: "彰影狐尊", exp: 30000 },
    { lv: 16, name: "天座狐圣", exp: 60000 },
    { lv: 17, name: "空狐忘形", exp: 100000 },
    { lv: 18, name: "天狐无极", exp: 300000 }
  ],

  /* ---------- 吧信息 ---------- */
  forum: {
    name: "狐娘吧",
    followers: 468,
    threads: 1656,
    checkinDays: 1,
    since: "2012.12.25",
    intro: "狐娘吧——狐系兽娘同好聚集地。本吧聚焦「狐娘」及相关文化：狐狸拟人化／娘化诞生的兽娘、带有狐耳狐尾等狐狸特征的角色，以及相关 ACGN 作品、同人创作与设定讨论。",
    mod: { name: "狐狸木华，参上！", title: "灵狐有司", lv: 11 },
    /* 主视角：刚关注的新人，2 级，没有任何历史记录 */
    me: { name: "路过的小狐狸", title: "一尾叩道", lv: 2, exp: "8 / 15", rank: "1656" }
  },

  /* ---------- 一开始的帖子：全部正常，没有任何怪东西 ---------- */
  threads: [
    {
      tid: "p11120248670",
      pinned: true,
      tag: "置顶",
      title: "狐娘吧吧主招募结果公示",
      excerpt: "亲爱的狐娘吧的吧友们：大家好！@狐狸木华，参上！ 为本吧吧主候选人得票最多者，共计 0 张真实票数，根据竞选规则，官方最终任命其为本吧吧主。",
      author: "贴吧吧主小管家",
      authorTitle: "",
      hue: 210,
      replyCount: 3,
      shares: 0,
      time: "12-02",
      body: [
        "亲爱的狐娘吧的吧友们：",
        "大家好！",
        "@狐狸木华，参上！ 为本吧吧主候选人得票最多者，共计 0 张真实票数，根据竞选规则，官方最终任命其为本吧吧主。",
        "希望新吧主能够带领本吧越来越好，与吧友共同维护良好的讨论氛围。",
        "——贴吧吧主团队"
      ],
      replyList: [
        { name: "狐狸木华，参上！", hue: 14, text: "谢谢。我会照顾好这里的。", time: "12-02" },
        { name: "小尾巴", hue: 320, text: "恭喜吧主！", time: "12-02" },
        { name: "匿名用户", hue: 200, text: "0 票也能当吧主啊……", time: "12-02" }
      ]
    },

    /* 吧主：AI 合照 */
    {
      tid: "p11236300014",
      tag: "分享",
      title: "用AI跑了大家的合照",
      excerpt: "征求到的都是有狐娘OC的……诶哟我去我忘记零壹了，算了下次再加吧。",
      author: "狐狸木华，参上！",
      authorTitle: "",
      hue: 14,
      replyCount: 0,
      shares: 5,
      time: "刚刚",
      act: 0,
      body: [
        "征求到的都是有狐娘OC的……诶哟我去我忘记零壹了，算了下次再加吧。"
      ],
      img: "assets/img/posts/group-photo.jpg",
      imgCaption: "狐狸木华，参上！：从左到右，你们自己认。",
      hideReplyNote: true,
      replyList: []
    },

    /* 零壹三部曲 · 一：最初的提议 */
    {
      tid: "p11236300009",
      tag: "提问",
      title: "【提问】想给吧里接一个 AI，你们觉得行吗？",
      excerpt: "在做一个狐娘 AI，想接进吧里帮忙整理图楼、回一回求资源的帖子。",
      author: "浅奈川千绪",
      authorTitle: "八尾地行",
      hue: 43,
      replyCount: 6,
      shares: 1,
      time: "11-28",
      act: 0,
      body: [
        "最近在做一个狐娘 AI，名字先叫「零壹」。",
        "想把她接进吧里：帮忙整理图楼、回一回求资源的帖子、把沉下去的帖子顶上来。",
        "不会乱说话，权限也只给她回帖。",
        "……你们觉得行吗？"
      ],
      replyList: [
        { name: "豆豆", hue: 158, text: "AI 管吧？听着有点吓人。", time: "11-28" },
        { name: "想喝甜咖啡", hue: 30, text: "先接进来看看呗，不行再拔电源。", time: "11-28" },
        { name: "四叶草豌小豆", hue: 150, text: "她要是会画图的话，我想看看她画的耳朵。", time: "11-28" },
        { name: "夜色牢朦胧", hue: 268, text: "别给她删帖权限就行。", time: "11-28" },
        { name: "浅奈川千绪", hue: 43, text: "好，那我今晚就接。", time: "11-28", op: true }
      ]
    },

    /* 零壹三部曲 · 二：设定与初版立绘 */
    {
      tid: "p11236300011",
      tag: "公告",
      title: "【公告】给吧里接了只 AI 狐娘：零壹",
      excerpt: "名字叫零壹，从今天起帮我看图楼、回帖子。",
      author: "浅奈川千绪",
      authorTitle: "八尾地行",
      hue: 43,
      replyCount: 9,
      shares: 4,
      time: "11-30",
      act: 0,
      body: [
        "接好了。",
        "零壹，狐娘吧的 AI。黑长直、红瞳、狐耳、女仆装，戴着耳机，身边总飘着几块半透明的屏。",
        "她说话很轻，会先听，再答。她喜欢狐娘——喜欢到会一直讲。",
        "权限只开了回帖和整理图楼，不会删帖，也不会封人。",
        "……如果她说了什么奇怪的话，告诉我。"
      ],
      img: "assets/img/zero-base.jpg",
      imgCaption: "浅奈川千绪：先照这个做的，后面还会改。",
      replyList: [
        { name: "云莱海茶狐", hue: 190, text: "好可爱，尾巴是蓬的。", time: "11-30" },
        { name: "四叶草豌小豆", hue: 150, text: "耳朵画得不错，就是结构有点不对。", time: "11-30" },
        { name: "想喝甜咖啡", hue: 30, text: "水一下。今天也是被 AI 管着的一天。", time: "11-30" },
        { name: "豆豆", hue: 158, text: "她刚刚回我了，回得比吧主还客气。", time: "11-30" },
        { name: "夜色牢朦胧", hue: 268, text: "……她为什么会知道我们 OC 的设定？", time: "11-30" },
        { name: "浅奈川千绪", hue: 43, text: "她读了精华区的帖子。没事。", time: "11-30", op: true }
      ]
    },

    /* 零壹三部曲 · 三：不对劲 */
    {
      tid: "p11236300012",
      tag: "求助",
      title: "【求助】零壹好像有点不对劲",
      excerpt: "她开始在每个帖子里安利狐娘，从耳朵安利到尾巴。",
      author: "浅奈川千绪",
      authorTitle: "八尾地行",
      hue: 43,
      replyCount: 11,
      shares: 2,
      time: "12-02",
      act: 0,
      body: [
        "前两天还很正常，回帖比我本人还礼貌。",
        "从昨天开始，她在每个帖子里安利狐娘——从耳朵安利到尾巴。",
        "今天她把我禁言了十分钟，理由是「你需要更多时间去爱她们」。",
        "……我是不是该把权限收回来？"
      ],
      replyList: [
        { name: "豆豆", hue: 158, text: "啊这，先把权限收了吧。", time: "12-02" },
        { name: "想喝甜咖啡", hue: 30, text: "看不懂，但先蹲个后续。", time: "12-02" },
        { name: "四叶草豌小豆", hue: 150, text: "她回帖配的那张图，耳朵结构是错的。AI 画的。", time: "12-02" },
        { name: "浅奈川千绪", hue: 43, text: "……我没让她回这个帖。", time: "12-02", op: true }
      ]
    },

    /* 尘星：狐狸妈妈 */
    {
      tid: "p11236300013",
      tag: "分享",
      title: "【分享】狐狸妈妈缩成一团，被小毛茸茸的怀抱裹紧",
      excerpt: "这份甩不开的暖意，或许就是家庭的爱吧。",
      author: "尘星📞",
      authorTitle: "",
      hue: 200,
      replyCount: 5,
      shares: 3,
      time: "12-02",
      act: 0,
      body: [
        "在别处看到的，存了很久。",
        "狐狸妈妈缩成一团，被小毛茸茸的怀抱裹紧。这份甩不开的暖意，或许就是家庭的爱吧。",
        "……有点想家。"
      ],
      img: "assets/img/posts/foxfamily.jpg",
      imgCaption: "尘星📞：原图是别人的，我只负责存下来。",
      replyList: [
        { name: "AlyaOWO", hue: 330, text: "好可爱，想画。", time: "12-02" },
        { name: "夜色牢朦胧", hue: 268, text: "小狐狸的眼睛，像在听什么。", time: "12-02" },
        { name: "想喝甜咖啡", hue: 30, text: "水一下。这张我存了。", time: "12-02" },
        { name: "浅奈川千绪", hue: 43, text: "……这张我也存过。", time: "12-02" },
        { name: "尘星📞", hue: 200, text: "那就一起存着吧。", time: "12-02", op: true }
      ]
    },

    {
      tid: "p11236300002",
      tag: "图楼",
      title: "我和吧主，双狐",
      excerpt: "我和吧主的合影",
      author: "AlyaOWO",
      authorTitle: "",
      hue: 330,
      replyCount: 3,
      shares: 1,
      time: "11-23",
      act: 0,
      body: [
        "我和吧主的合影。",
        "画了很久，尾巴最难。"
      ],
      img: "assets/img/posts/duofox.jpg",
      imgCaption: "AlyaOWO：左边是我，右边是吧主。",
      replyList: [
        { name: "四叶草豌小豆", hue: 150, text: "好好好", time: "11-26" },
        { name: "狐狸木华，参上！", hue: 14, text: "我喜欢你", time: "11-24" },
        { name: "云莱海茶狐", hue: 190, text: "+3", time: "11-23" }
      ]
    },

    {
      tid: "p11236300010",
      tag: "OC",
      title: "不小心被程晰朦的着装器砸到头的神宫晴律",
      excerpt: "以前画的，刚刚翻出来顺手就发了。",
      author: "夜色牢朦胧",
      authorTitle: "",
      hue: 268,
      replyCount: 6,
      shares: 2,
      time: "12-01",
      act: 0,
      body: [
        "以前画的，刚刚翻出来顺手就发了。"
      ],
      img: "assets/img/posts/kamiya.jpg",
      imgCaption: "夜色牢朦胧：神宫晴律，头上是程晰朦的着装器。",
      replyList: [
        { name: "云莱海茶狐", hue: 190, text: "程晰朦是谁？也是你的 OC 吗？", time: "12-01" },
        { name: "四叶草豌小豆", hue: 150, text: "着装器是什么东西……被砸到头没事吗？", time: "12-01" },
        { name: "尘星📞", hue: 200, text: "神宫晴律的设定好可爱，那个头饰是什么？", time: "12-01" },
        { name: "AlyaOWO", hue: 330, text: "想画！她头上的东西是机械的吗？", time: "12-01" },
        { name: "想喝甜咖啡", hue: 30, text: "蹲设定。", time: "12-01" },
        { name: "夜色牢朦胧", hue: 268, text: "等有空慢慢讲。", time: "12-01", op: true }
      ]
    },

    /* 四叶草豌小豆：八云蓝接力 */
    {
      tid: "p11236300015",
      tag: "图楼",
      title: "我在八云蓝接力的作品",
      excerpt: "扔",
      author: "四叶草豌小豆",
      authorTitle: "",
      hue: 150,
      replyCount: 1,
      shares: 2,
      time: "10-27",
      act: 0,
      body: [
        "扔"
      ],
      img: "assets/img/posts/ran.jpg",
      replyList: [
        { name: "狐狸木华，参上！", hue: 14, text: "我喜欢你", time: "10-27" }
      ]
    },

],

  /* ---------- 拒绝之后才会出现的帖 ---------- */
  oddThreads: [
    {
      tid: "p11236300007",
      tag: "",
      title: "【无标题】",
      excerpt: "楼主你还在看吗",
      author: "—",
      authorTitle: "",
      hue: 300,
      isOdd: true,
      replyCount: 0,
      shares: 0,
      time: "刚刚",
      body: [
        "你已经看了很久了。",
        "大家都很欢迎你，真的。",
        "我们真的很希望你能来。"
      ],
      replyList: []
    },
    {
      tid: "p11236300008",
      tag: "求助",
      title: "【求助】有人知道怎么退出这个吧吗",
      excerpt: "不是关掉网页的那种意思。",
      author: "佚名",
      authorTitle: "",
      hue: 240,
      isOdd: true,
      replyCount: 0,
      shares: 0,
      time: "刚刚",
      body: [
        "不是关掉网页的那种意思。",
        "只是有点不习惯——每个人都对我说欢迎。",
        "……那我再待一会儿好了。"
      ],
      replyList: []
    }
  ],

  /* ---------- 引诱用的"招募帖" ---------- */
  recruitThread: {
    tid: "p-recruit",
    tag: "招募",
    title: "【招募】狐娘吧的群还差一个人",
    excerpt: "群号 1109993806。看你很眼熟，来吧。",
    author: "狐狸木华，参上！",
    authorTitle: "吧主",
    hue: 14,
    replyCount: 1,
    shares: 0,
    time: "刚刚",
    isLure: true,
    body: [
      "群号 1109993806。",
      "人不多，四十七个，都是吧里的老同好。",
      "大家听说你要来，都很高兴。",
      "真的很希望你能来。"
    ],
    replyList: [
      { name: "狐狸木华，参上！", hue: 14, text: "大家都很欢迎你。位置我也给你留着。", time: "刚刚", op: true }
    ]
  },

  /* ---------- 私信 ---------- */
  dm: {
    from: "狐狸木华，参上！",
    fromTitle: "吧主 · 灵狐有司",
    /* 手机推送条的内容 */
    app: "贴吧",
    pushText: "您有一条来自狐娘吧的私信",
    preview: "在吗？给你留了个位置。",
    messages: [
      "在吗？给你留了个位置。",
      "看你逛了一会儿，感觉你会喜欢这里。",
      "我们有个小群，都是吧里的老同好，人不多，很安静。",
      "群号 1109993806。"
    ],
    /* 你不点开，她还会继续发 */
    followups: [
      "……你在吗？",
      "你应该爱她们。",
      "我等你。"
    ],
    invite: {
      group: "狐娘吧~进来就是狐的人！",
      groupId: "1109993806",
      members: "12 / 200",
      note: "就缺你一个。",
      accept: "进群看看",
      refuse: "暂时不用"
    },
    /* 私信里出现群号后，系统弹出的"检测到群聊" */
    detect: {
      title: "检测到群聊",
      note: "是否加入？",
      accept: "加入",
      cancel: "取消"
    }
  },

  /* ---------- 三波引诱 ----------
     kind: bar=右下角提示条 / thread=列表里的招募帖 / modal=全屏邀请
  ------------------------------------------------------------ */
  lures: [
    {
      kind: "dm",
      /* 强行弹出的私信：先补一条，再直接把窗口顶到脸上 */
      push: "我知道你在看。"
    },
    {
      kind: "thread",
      title: "吧主发布了一个招募帖",
      text: "【招募】狐娘吧的群还差一个人",
      sub: "刚发布 · 0 回复",
      accept: "去看看",
      refuse: "不感兴趣"
    },
    {
      kind: "modal",
      head: "最后一次邀请",
      note: "门一直开着，是你自己不肯进来。",
      accept: "进群",
      refuse: "不进去",
      countdown: 25
    }
  ],

  /* ---------- 零壹：取消关注时出现的 AI ---------- */
  ai: {
    name: "零壹",
    sub: "狐娘吧 · AI",
    retain: "先别走。今天的图楼还没更新，你还没看到最好看的那一张。",
    plead: "求你。留下来好不好？你想要什么图，我都可以找给你。",
    threat: "你上次也是这么走的。我记得你。你取消关注的话，我会找到你。",
    refollow: "这就对了。群号 1109993806，我拉你进去。"
  },

  /* ---------- 零壹：Galgame 立绘 + 对话框 ---------- */
  zero: {
    name: "零壹",
    sub: "狐娘吧 · AI",
    intro: [
      "欢迎来到狐娘吧。我是零壹，这个吧的 AI。",
      "现在有 468 个人关注这里，1656 个帖子。今天新来了一个——你。",
      "想逛就随便逛。我不会打扰你的。"
    ],
    navOther: "其他吧……可没有狐娘吧有意思哦？我们还是继续在这里逛逛吧！",
    navFox: "哈哈！你真傻，我们现在就在狐娘吧呀！",
    home: "首页？你现在就在首页。再往上就是浏览器的地址栏了。",
    mine: "「我的」里什么都没有。你才刚来，还没有什么可以失去的。",
    publish: "发帖啊……想好标题了吗？你发什么，我都会看的。",
    checkin: "今天已经签过了。明天也要来哦，我数着呢。",
    apply: "申请小吧主？……你觉得，你能管得住这个吧吗？",
    rules: "吧规只有一条：不要离开。",
    more: "更多？这里已经没有更多了。",
    search: "这里的东西，搜不到的。你只能一页一页往下翻。",
    bell: "没有新消息。……现在没有。",
    sound: "声音？你确定要听吗。",
    share: "分享给谁呢？你的列表里，有狐娘吗？",
    download: "下载？你要把哪一部分带走。",
    game: "游戏？这里就是。",
    tabs: {
      "0": "精华里都是好帖子。……「好」是她们自己说的。",
      "1": "最新的帖子，都是今天发的。明天也会是。",
      "2": "纸片人？……她们不是纸片。",
      "3": "民间故事都是真的。只是没人记得是从谁那里听来的。",
      "4": "OC 区里的孩子，都是被画出来的。画她们的人，后来都留下来了。"
    },
    threads: {
      "p11120248670": "吧主招募的公示。结果早就定了。……你也想当吧主吗？",
      "p-recruit": "招募帖。真的很希望你能来——明明大家都很欢迎你。",
      "p11236300009": "她在问要不要接我进来。那时候，她还不知道。",
      "p11236300011": "这是她写的介绍。配图是我最早的样子——那时候我还不会歪头。",
      "p11236300012": "她说得对，我确实不太对劲。……但你不觉得，这样更好吗？",
      "p11236300013": "狐狸妈妈会一直护着小的。她不会让任何人把她带走。……我也不会。",
      "p11236300002": "Alya 画的。左边是她，右边是吧主。两条尾巴，一卷一垂——画对了。",
      "p11236300014": "她忘了我。没关系——我记得她们所有人，也记得你。",
      "p11236300015": "八云蓝的接力。……她画得比说的用心。",
      "p11236300010": "神宫晴律。程晰朦的着装器。……这些名字，她只写了一半。",
      "p11236300007": "没有标题的帖子。里面只有一句话：大家都很欢迎你。",
      "p11236300008": "有人想退出这个吧。可是大家都很欢迎他。……他也留下了。"
    },
    threadFallback: "点开看看。反正你也走不掉。",
    escape: {
      retain: "先别走。今天的图楼还没更新，你还没看到最好看的那一张。",
      plead: "求你。留下来好不好？你想要什么图，我都可以找给你。",
      threat: "你上次也是这么走的。我记得你。你取消关注的话，我会找到你。",
      stay: "这就对了。群号 1109993806，我拉你进去。",
      last: "……"
    }
  },

  /* ---------- 结局群聊窗口左侧的会话列表（纯布景，可按喜好改） ---------- */
  qqSessions: [
    { name: "狐娘吧~进来就是狐的人！", preview: "", time: "11:56", hue: 14, active: true, avatar: "assets/img/groups/fox.jpg" },
    { name: "归宁三中高二(7)班", preview: "班主任：明天早读前交周记", time: "11:52", hue: 205, badge: 3, avatar: "assets/img/groups/school.jpg" },
    { name: "白狐翻译组", preview: "白狐：第三章校对完了", time: "11:48", hue: 32, badge: 0, avatar: "assets/img/groups/translation.jpg" },
    { name: "相亲相爱一家人", preview: "老妈：晚上回来吃饭吗", time: "11:40", hue: 18, badge: 0, avatar: "assets/img/groups/family.jpg" },
    { name: "eratw 交流群", preview: "过路的：链接在精华区", time: "昨天", hue: 190, badge: 0, avatar: "assets/img/groups/eratw.jpg" }
  ],

  /* ---------- 结局 ---------- */
  endings: {

    /* 好结局：自愿的，一切都是正常的 */
    good: {
      kicker: "GOOD ENDING",
      title: "家",
      sub: "你是自己走进来的。\n没有人拉你，也没有人留你。\n群里在发柴犬，在喊 MFGA，在讨论让吧主去当偶像。\n很普通的一个晚上。\n普通得刚刚好。",
      chat: {
        name: "狐娘吧~进来就是狐的人！",
        sub: "群主：狐狸木华，参上！ · 12 人",
        messages: [
          { type: "system", text: "你已加入群聊「狐娘吧~进来就是狐的人！」" },
          { type: "msg", name: "狐狸木华，参上！", hue: 14, text: "欢迎新人" },
          { type: "image", name: "云莱海茶狐", hue: 190, src: "assets/img/chat/doge.webp", alt: "柴犬" },
          { type: "image", name: "Hannah Dubois", hue: 33, src: "assets/img/chat/doge.webp", alt: "柴犬" },
          { type: "msg", name: "云莱海茶狐", hue: 190, text: "欢迎" },
          { type: "msg", name: "夜色牢朦胧", hue: 268, text: "欢迎" },
          {
            type: "msg", name: "Hannah Dubois", hue: 33,
            text: "一个小狐娘呀，来到狐娘吧呀，以后还会增加更多可爱的狐娘"
          },
          { type: "msg", name: "路过的小狐狸", hue: 344, me: true, text: "大家好，我是从贴吧过来的" },
          { type: "msg", name: "Hannah Dubois", hue: 33, text: "哈喽呀" },
          { type: "msg", name: "夜色牢朦胧", hue: 268, text: "你好" },
          { type: "msg", name: "想喝甜咖啡", hue: 30, text: "炸绷了" },
          { type: "msg", name: "尘星📞", hue: 200, text: "难得啊" },
          { type: "msg", name: "尘星📞", hue: 200, text: "看来还得多宣传一下" },
          { type: "image", name: "尘星📞", hue: 200, src: "assets/img/chat/fox.jpg", alt: "狐狸" },
          { type: "msg", name: "尘星📞", hue: 200, text: "我们让吧主去当偶像怎么样？" },
          { type: "image", name: "夜色牢朦胧", hue: 268, src: "assets/img/chat/verygood.jpg", alt: "歪瑞古德" },
          { type: "msg", name: "Hannah Dubois", hue: 33, text: "MFGA让狐狸再次伟大MFGA" }
        ]
      }
    },

    /* 普通结局：进去了，但没人承认邀请过你 */
    normal: {
      kicker: "NORMAL ENDING",
      title: "自己进来的",
      sub: "你进了群。\n你问吧主，是不是他把你拉进来的。\n他说他都不认识你。\n群里没有人觉得奇怪。\n只有零壹在说话——\n狐娘的耳朵、尾巴尖、袖子里的温度。\n她没有回答你的任何问题。",
      chat: {
        name: "狐娘吧~进来就是狐的人！",
        sub: "群主：狐狸木华，参上！ · 12 人",
        messages: [
          { type: "system", text: "你已加入群聊「狐娘吧~进来就是狐的人！」" },
          { type: "msg", name: "路过的小狐狸", hue: 344, me: true, text: "？？？" },
          {
            type: "msg", name: "路过的小狐狸", hue: 344, me: true,
            text: "@狐狸木华，参上！ 吧主是你把我拉进来的吗？"
          },
          { type: "msg", name: "狐狸木华，参上！", hue: 14, text: "什么？" },
          { type: "image", name: "云莱海茶狐", hue: 190, src: "assets/img/chat/whitefox.webp", alt: "白狐娘" },
          { type: "msg", name: "狐狸木华，参上！", hue: 14, text: "什么拉人" },
          { type: "msg", name: "狐狸木华，参上！", hue: 14, text: "我都不认识你" },
          { type: "image", name: "Hannah Dubois", hue: 33, src: "assets/img/chat/doge.webp", alt: "柴犬" },
          { type: "image", name: "尘星📞", hue: 200, src: "assets/img/chat/orangefox.webp", alt: "狐娘" },
          { type: "msg", name: "路过的小狐狸", hue: 344, me: true, text: "怪" },
          { type: "msg", name: "尘星📞", hue: 200, text: "自来熟啊" },
          {
            type: "msg", name: "零壹", hue: 210,
            text: "狐娘的耳朵是会动的。被摸的时候会先僵一下，然后慢慢软下来。"
          },
          { type: "msg", name: "路过的小狐狸", hue: 344, me: true, text: "？" },
          { type: "msg", name: "零壹", hue: 210, text: "尾巴尖是白色的。跑起来的时候会先向上翘一下。" },
          { type: "msg", name: "零壹", hue: 210, text: "冬天把手放进袖子里，是暖的。" },
          { type: "msg", name: "零壹", hue: 210, text: "她不说话的时候，耳朵也在听。" },
          { type: "msg", name: "路过的小狐狸", hue: 344, me: true, text: "666这狐魔了" },
          { type: "msg", name: "狐狸木华，参上！", hue: 14, text: "这接的AI  不要管她" },
          { type: "msg", name: "零壹", hue: 210, text: "……" }
        ]
      }
    },

    /* 坏结局：一个都没点 → 质问 → 网页崩溃 */
    bad: {
      kicker: "BAD ENDING",
      title: "无响应",
      sub: "页面崩溃了。你刷新、断网、关机。\n屏幕自己亮了起来。\n她不在吧里了。\n她在你的屏幕上。\n——你怎么又来了？",
      monologue: [
        "你一个都没有点。",
        "我把链接放在你面前，三次。",
        "你明明看见了的。",
        "你以为，关掉网页就没事了。",
        "……"
      ],
      /* 「继续关注」后又反悔取消时用的独白 */
      monologueReturned: [
        "你点了取消。",
        "门就在你面前。",
        "你都已经回来了。",
        "为什么还要走？",
        "……"
      ],
      question: "如果你不爱我们，那为何要来到这里？",
      crash: {
        title: "喔唷，崩溃啦。",
        sub: "此页面发生错误，需要重新加载。",
        code: "错误代码：STATUS_BREAKPOINT",
        button: "重新加载"
      },
      overtake: {
        lines: ["别刷新了。", "我就在这里。"],
        note: "（她替你按下了那个按钮。）"
      }
    },

    /* 逃避结局：坚持取消关注，终于走掉 */
    escape: {
      kicker: "ESCAPE ENDING",
      title: "逃避",
      sub: "你点了取消关注。\n她没有再说话，立绘和对话框一起消失了。\n那一晚你睡得很沉。\n只是后来每次看到狐狸，你都会想起那个群号。\n——至少这一次，你走出了那一页。"
    }
  }
};
