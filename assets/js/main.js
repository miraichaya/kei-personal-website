/* ==========================================================================
   天童ケイ / TENDOU KEI — PERSONAL ARCHIVE
   main.js — interactions (no dependencies)
   ========================================================================== */
'use strict';

(() => {
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ----------------------------------------------------------------------
     1. Scroll UI — progress bar, sticky header, back-to-top, active nav
     ---------------------------------------------------------------------- */
  const header = $('#siteHeader');
  const progress = $('#scrollProgress');
  const backTop = $('#backTop');
  const navLinks = $$('.primary-nav a[href^="#"]');
  const sectionIds = navLinks.map((a) => a.getAttribute('href').slice(1));

  let scrollTicking = false;

  function updateScrollUI() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);

    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;

    if (backTop) backTop.classList.toggle('is-visible', y > 760);

    let current = 'home';
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
    }
    navLinks.forEach((a) => {
      const active = a.getAttribute('href') === '#' + current;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });

    scrollTicking = false;
  }

  function requestScrollUI() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  updateScrollUI();

  if (backTop) {
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }

  /* ----------------------------------------------------------------------
     2. Mobile navigation
     ---------------------------------------------------------------------- */
  const navToggle = $('.nav-toggle');
  const primaryNav = $('#primaryNav');

  function setNav(open) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    primaryNav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    const label = navToggle.querySelector('.sr-only');
    if (label) label.textContent = open ? '关闭导航' : '打开导航';
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    primaryNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && primaryNav.classList.contains('is-open')) setNav(false);
    });
  }

  /* ----------------------------------------------------------------------
     3. Scroll reveal + stagger
     ---------------------------------------------------------------------- */
  const revealEls = $$('.reveal');
  $$('.like-grid > .reveal').forEach((el, i) => el.style.setProperty('--delay', Math.min(i * 70, 350) + 'ms'));
  $$('.skills-grid > .reveal').forEach((el, i) => el.style.setProperty('--delay', (i % 2) * 90 + 'ms'));
  $$('.timeline > .reveal').forEach((el) => el.style.setProperty('--delay', '40ms'));

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ----------------------------------------------------------------------
     4. Hero — pointer glow, halo easter egg, ID card tilt, starfield
     ---------------------------------------------------------------------- */
  const hero = $('#home');
  if (hero && !reduceMotion.matches) {
    hero.addEventListener(
      'pointermove',
      (event) => {
        const rect = hero.getBoundingClientRect();
        const mx = ((event.clientX - rect.left) / rect.width) * 100;
        const my = ((event.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty('--mx', mx.toFixed(1) + '%');
        hero.style.setProperty('--my', my.toFixed(1) + '%');
      },
      { passive: true }
    );
  }

  const toast = $('#toast');
  let toastTimer = 0;
  function showToast(message, duration = 4200) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), duration);
  }

  const halo = $('#haloTouch');
  const haloLines = [
    '……喂，别乱碰。……算了。既然你碰了，就当是打招呼吧。',
    '……那里不是按钮。……设计成可以按的，是我的问题吗。',
    '……喜欢就多看两眼。别再戳了。',
  ];
  let haloCount = 0;
  if (halo) {
    halo.addEventListener('click', () => {
      halo.classList.remove('is-poked');
      void halo.offsetWidth;
      halo.classList.add('is-poked');
      window.setTimeout(() => halo.classList.remove('is-poked'), 800);
      showToast(haloLines[haloCount % haloLines.length]);
      haloCount += 1;
    });
  }

  const tiltCard = $('[data-tilt]');
  if (tiltCard && !reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
    const zone = tiltCard.parentElement || hero;
    zone.addEventListener(
      'pointermove',
      (event) => {
        const rect = tiltCard.getBoundingClientRect();
        const px = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const py = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        if (Math.abs(px) > 1.6 || Math.abs(py) > 1.6) return;
        tiltCard.style.setProperty('--ry', (px * 5).toFixed(2) + 'deg');
        tiltCard.style.setProperty('--rx', (-py * 4).toFixed(2) + 'deg');
      },
      { passive: true }
    );
    zone.addEventListener('pointerleave', () => {
      tiltCard.style.removeProperty('--rx');
      tiltCard.style.removeProperty('--ry');
    });
  }

  (function starfield() {
    const canvas = $('#starfield');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let stars = [];
    let frameId = 0;
    let active = true;
    let lastTime = 0;
    const tint = ['255,255,255', '255,255,255', '255,255,255', '255,214,228', '255,157,191'];

    function buildStars() {
      const count = Math.round(Math.min(180, Math.max(42, (width * height) / 10500)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() < 0.1 ? 1.7 + Math.random() * 1.4 : 0.4 + Math.random() * 1.05,
        vx: (Math.random() - 0.5) * 0.075,
        vy: -(0.05 + Math.random() * 0.32),
        a: 0.18 + Math.random() * 0.62,
        tw: Math.random() * Math.PI * 2,
        tws: 0.006 + Math.random() * 0.018,
        square: Math.random() < 0.09,
        c: tint[Math.floor(Math.random() * tint.length)],
      }));
    }

    function drawStars() {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        const alpha = Math.max(0, s.a * (0.62 + 0.38 * Math.sin(s.tw)));
        ctx.fillStyle = 'rgba(' + s.c + ',' + alpha.toFixed(3) + ')';
        if (s.square) {
          ctx.fillRect(s.x, s.y, s.r * 1.7, s.r * 1.7);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      drawStars();
    }

    function frame(time) {
      frameId = 0;
      if (!active) return;
      if (!lastTime) lastTime = time;
      const dt = Math.min(32, time - lastTime) / 16.667;
      lastTime = time;
      for (const s of stars) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.tw += s.tws * dt;
        if (s.y < -8) {
          s.y = height + 8;
          s.x = Math.random() * width;
        }
        if (s.x < -8) s.x = width + 8;
        else if (s.x > width + 8) s.x = -8;
      }
      drawStars();
      if (active && !reduceMotion.matches) frameId = requestAnimationFrame(frame);
    }

    function start() {
      if (reduceMotion.matches || frameId || !active) return;
      lastTime = 0;
      frameId = requestAnimationFrame(frame);
    }

    function stop() {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
    }

    resize();
    if (reduceMotion.matches) {
      drawStars();
      return;
    }

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver(
        (entries) => {
          active = entries[0].isIntersecting;
          if (active) start();
          else stop();
        },
        { threshold: 0.01 }
      );
      visibilityObserver.observe(canvas);
    }
    start();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (active) start();
    });
  })();

  /* ----------------------------------------------------------------------
     5. Quote terminal
     ---------------------------------------------------------------------- */
  const quotes = [
    {
      jp: 'こんにちは、ケイです。何をそんなに慌てているんですか……？はぁ……これから、先生のことを見守らせていただきますね。',
      zh: '你好，我是凯伊。……这么慌张做什么？唉……从今往后，就由我来看顾老师了。',
      src: '获得学生',
    },
    {
      jp: '可愛いって言うのやめてください！',
      zh: '请不要说我可爱！……我是说，除了可爱之外，也请说点别的。',
      src: '大厅台词',
    },
    {
      jp: '私、そこまで幼くないですから。いつかその身にしかと分からせてやるんですから！！',
      zh: '我才没有看起来那么小。总有一天，会让你好好记住的！！',
      src: '大厅台词',
    },
    {
      jp: '何ですか？用がないなら呼ばないでください。',
      zh: '有什么事吗？没事的话，请不要叫我。',
      src: '大厅台词',
    },
    {
      jp: '私は、私です。',
      zh: '我是我。——不需要别的名字。',
      src: '羁绊剧情',
    },
    {
      jp: '心配しないでください。私が消えることはありません。……だから大丈夫、絶対大丈夫です。私はずっとここにいます。',
      zh: '请不要担心，我不会消失的。……所以，没事的。我会一直在这里。',
      src: '记忆大厅',
    },
    {
      jp: '光よ——————！！！！',
      zh: '光啊——————！！！！',
      src: '主线 Vol.EX',
    },
    {
      jp: '私は抗い続けます！',
      zh: '我会抵抗到底！',
      src: '被动技能',
    },
    {
      jp: '',
      zh: '然后，我其实并不讨厌老师哦。',
      src: '羁绊剧情',
    },
    {
      jp: '',
      zh: '早睡早起有益这点，对大人也适用的唷。',
      src: '大厅台词',
    },
    {
      jp: '',
      zh: '这次我一定要杀了老师！！！然后！！！我也去死！！！！',
      src: '羁绊剧情 — 被老师逗急了的时候',
    },
    {
      jp: '',
      zh: '……这样的交流，我也不讨厌。',
      src: '大厅台词',
    },
  ];

  const quoteBody = $('#quoteBody');
  const quoteJp = $('#quoteJp');
  const quoteZh = $('#quoteZh');
  const quoteSrc = $('#quoteSrc');
  const quoteIndexEl = $('#quoteIndex');
  const quoteTotalEl = $('#quoteTotal');
  const quotePrev = $('#quotePrev');
  const quoteNext = $('#quoteNext');
  const quoteDots = $('#quoteDots');

  let quoteIndex = 0;
  let quoteTimer = 0;
  let quoteDotsBuilt = false;

  function fillQuote(index) {
    const quote = quotes[index];
    if (!quote || !quoteBody || !quoteZh || !quoteSrc) return;
    if (quoteJp) {
      quoteJp.textContent = quote.jp || '';
      quoteJp.hidden = !quote.jp;
      quoteJp.lang = 'ja';
    }
    quoteBody.classList.toggle('is-zh-only', !quote.jp);
    quoteZh.textContent = quote.zh;
    quoteSrc.textContent = '— ' + quote.src;
    if (quoteIndexEl) quoteIndexEl.textContent = pad2(index + 1);
    if (quoteDots) {
      Array.from(quoteDots.children).forEach((dot, i) => {
        const on = i === index;
        dot.classList.toggle('is-active', on);
        if (on) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }
  }

  function showQuote(index, animate = true) {
    if (!quotes.length) return;
    quoteIndex = (index + quotes.length) % quotes.length;
    const apply = () => {
      fillQuote(quoteIndex);
      if (quoteBody) quoteBody.classList.remove('is-swapping');
    };
    window.clearTimeout(quoteTimer);
    if (animate && quoteBody && !reduceMotion.matches) {
      quoteBody.classList.add('is-swapping');
      quoteTimer = window.setTimeout(apply, 190);
    } else {
      apply();
    }
  }

  if (quoteBody && quoteDots) {
    quotes.forEach((quote, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'quote-dot';
      dot.setAttribute('aria-label', '第 ' + (index + 1) + ' 句：' + quote.src);
      dot.addEventListener('click', () => showQuote(index));
      quoteDots.appendChild(dot);
    });
    quoteDotsBuilt = true;
    if (quoteTotalEl) quoteTotalEl.textContent = pad2(quotes.length);
    fillQuote(0);

    if (quotePrev) quotePrev.addEventListener('click', () => showQuote(quoteIndex - 1));
    if (quoteNext) quoteNext.addEventListener('click', () => showQuote(quoteIndex + 1));

    const terminal = $('.quote-terminal');
    if (terminal) {
      terminal.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          showQuote(quoteIndex - 1);
          if (quotePrev) quotePrev.focus();
        } else if (event.key === 'ArrowRight') {
          showQuote(quoteIndex + 1);
          if (quoteNext) quoteNext.focus();
        }
      });
    }
  }

  /* ----------------------------------------------------------------------
     6. MomoTalk — a small, offline, in-character chat
     ---------------------------------------------------------------------- */
  const chatLog = $('#chatLog');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const chatSend = $('.chat-send');
  let chatBusy = false;
  let lastRule = -1;
  let fallbackIndex = 0;

  const chatRules = [
    {
      keys: ['可爱', 'cute', 'かわい', 'kawaii'],
      replies: [
        '……不要说我可爱。换个词。……我是说，除了可爱之外，也可以说点别的。',
        '……唔。你、你再说一遍？……不，没什么。不许看我。',
        '这种话，对别人说去。……对我说，我也不会高兴的。……大概。',
      ],
    },
    {
      keys: ['游戏', 'game', 'ゲーム', '一起玩'],
      replies: [
        '……我不玩游戏。只是看她们玩而已。为什么你会知道。',
        '游戏？……我只是偶尔路过的时候，看一眼屏幕。真的。',
        '……不许笑。我只是觉得，看别人玩也，还不赖。',
      ],
    },
    {
      keys: ['辛苦', '累', '休息', '加班', '疲れ', '熬夜'],
      replies: [
        '累了就去睡。……现在，把手机放下。夏莱的桌子我下次去收拾。别自己硬撑。',
        '辛苦了。……不是说了让你早点休息吗。真是的。',
        '……你总是这样。有事就叫我。别一个人扛着。',
      ],
    },
    {
      keys: ['爱丽丝', 'アリス', 'aris'],
      replies: [
        '爱丽丝是我的家人。我的姓氏「天童」，就是她给的。……怎么，羡慕吗。',
        '她很好。……虽然有时候太天真，让人放心不下。所以，我才要看着她。',
        '……问这个做什么。她是我最重要的人。这一点，不需要向谁解释。',
      ],
    },
    {
      keys: ['消失', '离开', '别走', '不见', '还会回来'],
      replies: [
        '不会消失。……我已经决定，要按自己的意思活下去了。所以，别露出那种表情。我会一直在这里。',
        '……我不会消失的。这一次，不是别人替我决定的。是我自己，要留在这里。',
        '……担心我吗？……哼。没事的。我会一直在这里。',
      ],
    },
    {
      keys: ['喜欢', '爱你', 'love', '结婚', '约会', '告白'],
      replies: [
        '……你、你突然说什么啊！我又没让你回答这个！……（移开视线）……不讨厌。',
        '……哈？你、你再说一遍？……我、我听见了啦。……笨蛋。',
        '这种话，不要随便说。……不过，如果是真的，我不讨厌。',
      ],
    },
    {
      keys: ['光よ', '光啊', 'light'],
      replies: ['光よ——————！！！！……怎么样，被吓到了吗。……只是偶尔想喊一下。'],
    },
    {
      keys: ['key', '钥匙', '鍵', '键'],
      replies: [
        '那是以前的名字。现在我叫天童凯伊。……记好了。',
        '「钥匙」的职责已经结束了。现在站在你面前的，是天童凯伊。',
      ],
    },
    {
      keys: ['晚安', '睡觉', '早点睡', 'おやすみ'],
      replies: ['晚安。……明天要按时起床。我会检查的。', '晚安。……做了奇怪的梦的话，别一个人憋着。'],
    },
    {
      keys: ['早安', '早上好', 'おはよう'],
      replies: ['早。……今天也别把房间弄乱。', '早上好。……睡够了就好。'],
    },
    {
      keys: ['谢谢', '感谢', 'ありがと'],
      replies: ['不用谢。……这种话，听着怪怪的。', '……不客气。帮你是我自己愿意的。'],
    },
    {
      keys: ['厉害', '天才', '好强', '聪明', '优秀'],
      replies: ['……这还用你说。……不过，谢谢。', '哼。……还行吧。'],
    },
    {
      keys: ['桃井', 'momo', 'モモイ'],
      replies: ['桃井啊。……游戏开发部会弄乱房间的，大概就是她。……别告诉她是我说的。'],
    },
    {
      keys: ['饿', '晚饭', '吃饭', '点心', '甜点'],
      replies: ['饿了的话，我有带点心。……不是特意为你准备的。', '……先吃东西吧。空着肚子处理事情，效率会下降的。'],
    },
    {
      keys: ['笑', 'w', '哈哈'],
      replies: ['你笑了吧！？……算了。想笑就笑吧。……不过，仅限一下。'],
    },
    {
      keys: ['再见', '拜拜', '走了', '先走'],
      replies: ['……嗯。要走就走。……记得好好睡觉。', '……这样吗。那，下次见。'],
    },
    {
      keys: ['对不起', '抱歉', '不好意思'],
      replies: ['……道歉就免了。下次注意就好。', '……我没有生气。真的。……大概。'],
    },
    {
      keys: ['你是谁', '自我介绍', '介绍一下', '名字'],
      replies: ['我是天童凯伊。千年科学学园一年级，特异现象搜查部。……想看详细的话，上面都有写。'],
    },
    {
      keys: ['兴趣', '喜欢什么', '爱好', '喜好'],
      replies: ['……打扮、饰品，还有——不，没什么。游戏的事我不承认。', '……喜欢的东西，上面那一节写了。你自己去看。'],
    },
    {
      keys: ['你好', '嗨', 'hello', 'hi', '在吗', 'こんにちは'],
      replies: ['嗯。我在。……有什么事，说吧。', '……来了啊，老师。坐吧。'],
    },
    {
      keys: ['凯伊', 'ケイ', 'kei'],
      replies: ['……叫我的名字做什么。我在听。', '……在呢。怎么了。'],
    },
  ];

  const chatFallbacks = [
    '……嗯。然后呢。',
    '老师的话，我大概能听懂。……继续说。',
    '「无法理解的输入」——开玩笑的。你继续。',
    '你盯着屏幕发呆的样子，有点好笑。',
    '……我在听。',
    '这种话题，我不太会接。不过，你说吧。',
    '……嗯。我记下了。',
    '……说重点。不过，不用着急。',
  ];

  function pickReply(text) {
    const normalized = text.toLowerCase();
    let matched = -1;
    for (let i = 0; i < chatRules.length; i += 1) {
      if (chatRules[i].keys.some((key) => normalized.includes(key))) {
        matched = i;
        break;
      }
    }
    if (matched !== -1) {
      const replies = chatRules[matched].replies;
      if (matched === lastRule && replies.length > 1) {
        // Avoid repeating the same line twice in a row when a rule has variants.
        const idx = (Math.floor(Math.random() * (replies.length - 1)) + 1) % replies.length;
        lastRule = matched;
        return replies[idx];
      }
      lastRule = matched;
      return replies[Math.floor(Math.random() * replies.length)];
    }
    lastRule = -1;
    const reply = chatFallbacks[fallbackIndex % chatFallbacks.length];
    fallbackIndex += 1;
    return reply;
  }

  function appendMessage(kind, text) {
    if (!chatLog) return null;
    const el = document.createElement('div');
    el.className = 'msg ' + (kind === 'user' ? 'msg-user' : 'msg-bot');
    el.textContent = text;
    chatLog.appendChild(el);
    chatLog.scrollTop = chatLog.scrollHeight;
    return el;
  }

  function appendTyping() {
    if (!chatLog) return null;
    const el = document.createElement('div');
    el.className = 'msg msg-bot msg-typing';
    el.setAttribute('aria-label', '凯伊正在输入');
    for (let i = 0; i < 3; i += 1) el.appendChild(document.createElement('i'));
    chatLog.appendChild(el);
    chatLog.scrollTop = chatLog.scrollHeight;
    return el;
  }

  function sendChat(rawText) {
    if (chatBusy || !chatLog) return;
    const text = String(rawText || '').trim();
    if (!text) return;

    appendMessage('user', text);
    if (chatInput) chatInput.value = '';
    chatBusy = true;
    if (chatSend) chatSend.disabled = true;
    if (chatInput) chatInput.disabled = true;

    const typing = appendTyping();
    const delay = reduceMotion.matches ? 150 : 420 + Math.min(700, text.length * 22);

    window.setTimeout(() => {
      if (typing) typing.remove();
      appendMessage('bot', pickReply(text));
      chatBusy = false;
      if (chatSend) chatSend.disabled = false;
      if (chatInput) {
        chatInput.disabled = false;
        try {
          chatInput.focus({ preventScroll: true });
        } catch (_) {
          chatInput.focus();
        }
      }
      if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    }, delay);
  }

  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (event) => {
      event.preventDefault();
      sendChat(chatInput.value);
    });
    $$('.chat-chip').forEach((chip) => {
      chip.addEventListener('click', () => sendChat(chip.dataset.say || chip.textContent));
    });
  }

  /* ----------------------------------------------------------------------
     7. Small extras
     ---------------------------------------------------------------------- */
  // Log a small greeting for anyone who opens the console. …Don't spread it around.
  if (window.console && console.log) {
    console.log(
      '%c天童ケイ / TENDOU KEI%c\n「此刻，在这里的我。」\n……在控制台里找什么？这里没有隐藏的数据。',
      'color:#ff6c9f;font-weight:700;font-size:14px;',
      'color:#aaa;'
    );
  }
})();
