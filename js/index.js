const heroRotator = document.getElementById('heroRotator');
if (heroRotator) {
  const rotatorSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const rotatorStates = ['work well', 'feel better'];
  const typeSpeed = 70;
  const deleteSpeed = 40;
  const holdTime = 800;

  async function runRotator() {
    let stateIndex = 0;
    for (;;) {
      const word = rotatorStates[stateIndex];
      for (let i = 1; i <= word.length; i++) {
        heroRotator.textContent = word.slice(0, i);
        await rotatorSleep(typeSpeed);
      }
      await rotatorSleep(holdTime);
      for (let i = word.length; i >= 0; i--) {
        heroRotator.textContent = word.slice(0, i);
        await rotatorSleep(deleteSpeed);
      }
      stateIndex = (stateIndex + 1) % rotatorStates.length;
    }
  }
  runRotator();
}

// Hero chat bubble over the character: pops out of the head, writes the greeting
// letter by letter, bobs in pixel steps, drifts toward the cursor and nods now and then.
const heroBubble = document.getElementById('heroBubble');
const heroStage = document.querySelector('.hero-stage');
if (heroBubble && heroStage) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caret = heroBubble.querySelector('.bubble-caret');
  const nodder = heroBubble.querySelector('.hero-bubble-nod');
  const nameLink = heroBubble.querySelector('.name-accent');
  const letters = [];

  heroBubble.querySelectorAll('[data-type]').forEach((node) => {
    const text = node.textContent;
    node.textContent = '';
    [...text].forEach((ch) => {
      const span = document.createElement('span');
      span.className = 'bch';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = ch;
      node.appendChild(span);
      letters.push(span);
    });
  });

  function nod() {
    if (reduceMotion) return;
    nodder.classList.remove('nod');
    void nodder.offsetWidth;
    nodder.classList.add('nod');
    setTimeout(() => nodder.classList.remove('nod'), 480);
  }

  if (reduceMotion) {
    letters.forEach((s) => s.classList.add('on'));
    caret.classList.add('done');
  } else {
    letters.forEach((s, i) => setTimeout(() => s.classList.add('on'), 900 + i * 75));
    setTimeout(() => {
      caret.classList.add('done');
      nod();
      setInterval(nod, 7000);
    }, 900 + letters.length * 75 + 1200);

    // The bubble leans toward the pointer, snapped to a 4px pixel grid
    const snap = (v) => Math.round(v / 4) * 4;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    document.getElementById('home').addEventListener('mousemove', (e) => {
      const r = heroStage.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      heroBubble.style.setProperty('--bx', snap(clamp(dx * 40, -12, 12)) + 'px');
      heroBubble.style.setProperty('--by', snap(clamp(dy * 24, -8, 0)) + 'px');
    });
    document.getElementById('home').addEventListener('mouseleave', () => {
      heroBubble.style.setProperty('--bx', '0px');
      heroBubble.style.setProperty('--by', '0px');
    });
    if (nameLink) nameLink.addEventListener('mouseenter', nod);
  }
}

// The tagline keeps a fixed footprint: reserve room for the longest word up front
const rotatorWrap = document.querySelector('.v2-rotator-wrap');
if (rotatorWrap && heroRotator) {
  function reserveRotatorWidth() {
    const probe = heroRotator.cloneNode();
    probe.removeAttribute('id');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
    rotatorWrap.appendChild(probe);
    const fontSize = parseFloat(getComputedStyle(probe).fontSize);
    let widest = 0;
    ['work well', 'feel better'].forEach((word) => {
      probe.textContent = word;
      widest = Math.max(widest, probe.getBoundingClientRect().width);
    });
    probe.remove();
    rotatorWrap.style.setProperty('--rw', (widest / fontSize + 1.1).toFixed(3));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveRotatorWidth);
  reserveRotatorWidth();
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 150);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('[data-observe]').forEach(el => observer.observe(el));

// Terminal window toggle - pops up centered, dismissed via icon, backdrop, or Escape.
// Each open plays the session like a real terminal: command types out character by
// character, Enter fires, output appears, then the next command begins.
const terminal = document.getElementById('v2Terminal');
const terminalToggle = document.getElementById('v2TerminalToggle');
const terminalBackdrop = document.getElementById('v2TerminalBackdrop');
const terminalBody = document.getElementById('v2TerminalBody');

if (terminal && terminalToggle && terminalBackdrop && terminalBody) {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const terminalSession = [
    {
      prompt: 'MacBook-Pro:~ alinaxie$ ',
      command: [{ text: 'cd ~/' }, { text: 'About_Me', cls: 'v2-term-highlight' }],
    },
    {
      prompt: 'MacBook-Pro:About_Me alinaxie$ ',
      command: [{ text: 'whoami', cls: 'v2-term-highlight' }],
      output: ['> alina_xie | explorer'],
      strongOutput: true,
      blankAfter: true,
    },
    {
      prompt: 'MacBook-Pro:About_Me alinaxie$ ',
      command: [{ text: 'cat ' }, { text: 'journey.txt', cls: 'v2-term-highlight' }],
      output: ['> [past]     artist', '> [current]  ui&ux student', '> [future]   product designer'],
      strongOutput: true,
      blankAfter: true,
    },
    {
      prompt: 'MacBook-Pro:About_Me alinaxie$ ',
      command: [{ text: 'ls ' }, { text: 'skills/', cls: 'v2-term-highlight' }],
      output: ['design_thinking/   illustration/   prototyping/   curiosity.∞;'],
      strongOutput: true,
      blankAfter: true,
    },
    {
      prompt: 'MacBook-Pro:About_Me alinaxie$ ',
      command: [{ text: 'echo $STATUS' }],
      output: ['> still exploring... '],
      caretAfterOutput: true,
    },
  ];

  let sessionToken = 0;

  function appendLine() {
    const line = document.createElement('div');
    line.className = 'v2-term-line';
    terminalBody.appendChild(line);
    return line;
  }

  function appendBlankLine() {
    appendLine().innerHTML = '&nbsp;';
  }

  async function typeSegments(lineEl, segments, token) {
    for (const segment of segments) {
      const span = segment.cls ? document.createElement('span') : null;
      if (span) { span.className = segment.cls; lineEl.appendChild(span); }
      const target = span || lineEl;
      for (const char of segment.text) {
        if (token !== sessionToken) return false;
        target.appendChild(document.createTextNode(char));
        await sleep(8 + Math.random() * 10);
      }
    }
    return true;
  }

  async function runTerminalSession(token) {
    terminalBody.innerHTML = '';
    appendLine().textContent = 'Last login: Wed Oct 17 18:13:08 on ttys000';
    await sleep(150);

    for (const step of terminalSession) {
      if (token !== sessionToken) return;

      const commandLine = appendLine();
      commandLine.classList.add('typing');
      commandLine.appendChild(document.createTextNode(step.prompt));
      const typed = await typeSegments(commandLine, step.command, token);
      if (!typed) return;

      await sleep(140);
      if (token !== sessionToken) return;
      commandLine.classList.remove('typing');

      if (step.output && step.output.length) {
        await sleep(70);
        for (let i = 0; i < step.output.length; i++) {
          if (token !== sessionToken) return;
          const text = step.output[i];
          const outLine = appendLine();
          const holder = step.strongOutput ? document.createElement('strong') : outLine;
          if (holder !== outLine) outLine.appendChild(holder);
          holder.textContent = text;
          if (step.caretAfterOutput && i === step.output.length - 1) {
            const caret = document.createElement('span');
            caret.className = 'v2-caret';
            caret.textContent = '█';
            holder.appendChild(caret);
          }
          await sleep(40);
        }
        await sleep(110);
      }

      if (step.blankAfter) appendBlankLine();
    }
  }

  function setTerminalOpen(isOpen) {
    terminal.classList.toggle('open', isOpen);
    terminalBackdrop.classList.toggle('open', isOpen);
    terminalToggle.setAttribute('aria-pressed', String(isOpen));
    sessionToken += 1;
    if (isOpen) runTerminalSession(sessionToken);
  }

  terminalToggle.addEventListener('click', () => {
    setTerminalOpen(!terminal.classList.contains('open'));
  });
  terminalBackdrop.addEventListener('click', () => setTerminalOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setTerminalOpen(false);
  });
}

// Hero background interaction - adapted from sky-stars-interactive.html
// Listeners live on the whole hero section (not just the sky layer) so the
// effect tracks the mouse everywhere, and stars render in front of the card.
const heroSection = document.getElementById('home');
const sky = document.getElementById('v2Sky');
if (heroSection && sky) {
  const skyColors = ['#111111', '#4a5568', '#2b58d5', '#8a8f98', '#1b3c9e', '#7c9cff'];
  const starChars = ['*', '+', '.', '✦', '✧'];
  const trailChars = ['*', '=', '-', '~', '.', '°', '✦'];

  let lastX = 0;
  let lastY = 0;
  const MIN_DISTANCE = 80;

  function createStar(x, y, char, isFade) {
    const star = document.createElement('div');
    star.className = 'v2-star-node';
    star.innerText = char;

    const size = Math.floor(Math.random() * 12) + 24;
    const color = skyColors[Math.floor(Math.random() * skyColors.length)];

    star.style.color = color;
    star.style.fontSize = `${size}px`;
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;

    sky.appendChild(star);

    if (isFade) {
      setTimeout(() => {
        star.style.opacity = '0';
        star.style.transform = 'translate(-50%, -120%) scale(0.7)';
      }, 100);
      setTimeout(() => star.remove(), 1900);
    } else {
      star.classList.add('v2-twinkle');
    }
  }

  heroSection.addEventListener('click', (e) => {
    const rect = heroSection.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const char = starChars[Math.floor(Math.random() * starChars.length)];
    createStar(x, y, char, false);
  });

  heroSection.addEventListener('mousedown', (e) => {
    lastX = e.clientX;
    lastY = e.clientY;
  });

  heroSection.addEventListener('mousemove', (e) => {
    if (e.buttons !== 1) return;

    const deltaX = e.clientX - lastX;
    const deltaY = e.clientY - lastY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (distance > MIN_DISTANCE) {
      const rect = heroSection.getBoundingClientRect();
      const jitterX = (Math.random() - 0.5) * 30;
      const jitterY = (Math.random() - 0.5) * 30;
      const x = e.clientX - rect.left + jitterX;
      const y = e.clientY - rect.top + jitterY;
      const char = trailChars[Math.floor(Math.random() * trailChars.length)];
      createStar(x, y, char, true);

      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
}

// "My Other Works" carousel: starts at the left edge with every video playing on a loop.
// The first slide stands out by default; pointing at another slide makes that one stand out.
// It still moves along by itself, and rests while the pointer is on it.
let syncCarouselVideos = () => {};
const moreWorkTrack = document.getElementById('moreWorkTrack');
const moreWorkDots = document.querySelectorAll('.more-work-dot');
if (moreWorkTrack && moreWorkDots.length) {
  const slides = [...moreWorkTrack.querySelectorAll('.more-work-slide')];
  const carousel = moreWorkTrack.closest('.more-work-carousel') || moreWorkTrack;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EDGE = 16; // left room inside the track, matches the CSS padding
  let inView = false;
  let hovered = -1;
  let hoverTimer;
  let lastPointerMove = 0;
  let holdUntil = 0;
  let autoTimer;

  const lightboxOpen = () => !!document.querySelector('.video-lightbox.open, .project-lightbox.open');

  // The slide whose left edge is closest to the left edge of the track
  function leadIndex() {
    const t = moreWorkTrack.getBoundingClientRect().left + EDGE;
    let best = 0;
    let bestDistance = Infinity;
    slides.forEach((slide, i) => {
      const d = Math.abs(slide.getBoundingClientRect().left - t);
      if (d < bestDistance) { bestDistance = d; best = i; }
    });
    return best;
  }

  function render() {
    const lead = leadIndex();
    const standOut = hovered >= 0 ? hovered : lead;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === standOut));
    moreWorkDots.forEach((dot, i) => dot.classList.toggle('active', i === lead));
  }

  // Every video plays on a loop while the carousel is on screen
  syncCarouselVideos = function () {
    slides.forEach((slide) => {
      const video = slide.querySelector('video.more-work-video');
      if (!video) return;
      video.loop = true;
      if (inView && !document.hidden && !lightboxOpen()) video.play().catch(() => {});
      else if (!video.paused) video.pause();
    });
  };

  // Scrolls the track itself, so the page never jumps
  function goTo(i) {
    const t = moreWorkTrack.getBoundingClientRect();
    const s = slides[i].getBoundingClientRect();
    moreWorkTrack.scrollTo({ left: moreWorkTrack.scrollLeft + (s.left - t.left) - EDGE, behavior: 'smooth' });
  }

  function schedule() {
    clearTimeout(autoTimer);
    if (reduceMotion) return;
    autoTimer = setTimeout(advance, 5000);
  }

  function advance() {
    if (!inView || hovered >= 0 || Date.now() - lastPointerMove < 2000 || document.hidden || lightboxOpen() || Date.now() < holdUntil) {
      schedule();
      return;
    }
    goTo((leadIndex() + 1) % slides.length);
    schedule();
  }

  let scrollTimeout;
  moreWorkTrack.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(render, 80);
  });

  moreWorkDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      holdUntil = Date.now() + 7000;
      goTo(i);
    });
  });

  slides.forEach((slide, i) => {
    slide.addEventListener('mouseenter', () => { clearTimeout(hoverTimer); hovered = i; render(); });
    slide.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
      // a short pause so crossing the gap between two slides does not flicker
      hoverTimer = setTimeout(() => { hovered = -1; render(); }, 160);
    });
  });

  // Hands-on use pauses the auto-advance for a few seconds
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((type) => {
    moreWorkTrack.addEventListener(type, () => { holdUntil = Date.now() + 7000; }, { passive: true });
  });
  moreWorkTrack.addEventListener('mousemove', () => { lastPointerMove = Date.now(); }, { passive: true });
  document.addEventListener('visibilitychange', syncCarouselVideos);

  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    syncCarouselVideos();
    schedule();
  }, { threshold: 0.4 }).observe(carousel);

  moreWorkTrack.scrollLeft = 0;
  render();
}

// Signature reveal: LEGO models snap together out of 3D bricks once the section
// scrolls into view, then the name is written with a burst of cubes.
const signatureStage = document.getElementById('signatureStage');
const signatureSky = document.getElementById('signatureSky');
const signatureEmail = document.getElementById('signatureEmail');
const voxelPlants = [...document.querySelectorAll('.voxel-plant')];
if (signatureStage && signatureSky && signatureEmail) {
  const signatureLetters = [...document.querySelectorAll('.signature-letter')];
  const sparkColors = ['#2b58d5', '#1b3c9e', '#7c9cff', '#c7d6ff'];
  const cubeFaces = '<i class="vface f"></i><i class="vface r"></i><i class="vface t"></i>';
  let signatureStarted = false;

  // LEGO models, drawn as pixel grids (. empty, B blue, D deep blue, L light blue, P pale blue).
  // Every filled cell becomes a brick; bricks with nothing on top get a round stud.
  const BRICK_COLORS = { B: 'var(--blue)', D: '#1b3c9e', L: '#7c9cff', P: '#c7d6ff' };
  const studs = '<i class="vstud k0"></i><i class="vstud k1"></i><i class="vstud k2"></i>';
  const LEGO_MODELS = {
    cat: { depth: 2, rows: [
      'B.......B',
      'BB.....BB',
      'BBBBBBBBB',
      'BBDBBBDBB',
      'BBBBLBBBB',
      '.BBBDBBB.',
      '..BBBBB..',
    ] },
    mug: { depth: 2, rows: [
      '.LLLLLL..',
      '.BBBBBBBB',
      '.BBBBBB.B',
      '.BBBBBB.B',
      '.BBBBBBBB',
      '.BBBBBB..',
      '.DDDDDD..',
    ] },
    monitor: { depth: 2, rows: [
      'BBBBBBBBB',
      'BLLLLLLLB',
      'BLPPLLLLB',
      'BLLLLLPLB',
      'BLLLLLLLB',
      'BBBBBBBBB',
      '....D....',
      '..DDDDD..',
    ] },
    mouse: { depth: 2, rows: [
      '...D...',
      '...D...',
      '.BBDBB.',
      'BBBDBBB',
      'BBBLBBB',
      'BBBBBBB',
      'BBBBBBB',
      'BBBBBBB',
      '.BBBBB.',
    ] },
  };

  voxelPlants.forEach((plant) => {
    const model = LEGO_MODELS[plant.dataset.model];
    if (!model) return;
    const { rows, depth } = model;
    const cols = Math.max(...rows.map((r) => r.length));
    plant.style.setProperty('--rows', rows.length);
    plant.style.setProperty('--cols', cols);
    plant.style.setProperty('--depth', depth);

    // z = 0 is the front layer; extra layers sit behind it
    const cells = new Map();
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (!BRICK_COLORS[ch]) return;
        for (let z = 0; z < depth; z++) cells.set(`${x},${y},${z}`, ch);
      });
    });
    const has = (x, y, z) => cells.has(`${x},${y},${z}`);

    const scene = document.createElement('div');
    scene.className = 'voxel-scene';
    cells.forEach((ch, key) => {
      const [x, y, z] = key.split(',').map(Number);
      const topFree = !has(x, y - 1, z);
      let faces = '';
      if (!has(x, y, z - 1)) faces += '<i class="vface f"></i>';
      if (!has(x + 1, y, z)) faces += '<i class="vface r"></i>';
      if (topFree) faces += '<i class="vface t"></i>' + studs;
      if (!faces) return;
      const brick = document.createElement('i');
      brick.className = 'vcube';
      const delay = (rows.length - 1 - y) * 85 + z * 30 + Math.round(Math.random() * 90);
      brick.style.cssText = `--x:${x};--y:${y};--z:${z};--c:${BRICK_COLORS[ch]};--d:${delay}`;
      brick.innerHTML = faces;
      scene.appendChild(brick);
    });
    const shadow = document.createElement('div');
    shadow.className = 'vshadow';
    scene.appendChild(shadow);
    plant.appendChild(scene);
  });

  function spawnSparkBurst(x, y) {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('div');
      spark.className = 'vspark';
      const angle = Math.random() * Math.PI * 2;
      const dist = 18 + Math.random() * 38;
      const size = 8 + Math.random() * 9;
      const color = sparkColors[Math.floor(Math.random() * sparkColors.length)];
      spark.style.left = `${x + Math.cos(angle) * dist}px`;
      spark.style.top = `${y + Math.sin(angle) * dist}px`;
      spark.style.setProperty('--s', `${size.toFixed(1)}px`);
      spark.innerHTML = `<div class="vspin" style="animation-duration:${(1.6 + Math.random() * 1.4).toFixed(2)}s"><div class="vcube-s" style="--c:${color}">${cubeFaces}</div></div>`;
      signatureSky.appendChild(spark);
      setTimeout(() => {
        spark.style.opacity = '0';
        spark.style.transform = 'translate(-50%, -140%) scale(0.6)';
      }, 700);
      setTimeout(() => spark.remove(), 2000);
    }
  }

  function playSignature() {
    if (signatureStarted) return;
    signatureStarted = true;

    // Grow the plants in a random order, one after another
    const shuffled = [...voxelPlants].sort(() => Math.random() - 0.5);
    shuffled.forEach((plant, i) => {
      setTimeout(() => plant.classList.add('grown'), i * 110);
    });

    signatureLetters.forEach((letter, i) => {
      setTimeout(() => {
        letter.classList.add('shown');
        const stageRect = signatureStage.getBoundingClientRect();
        const letterRect = letter.getBoundingClientRect();
        spawnSparkBurst(
          letterRect.left - stageRect.left + letterRect.width / 2,
          letterRect.top - stageRect.top + letterRect.height / 2
        );
      }, i * 220);
    });

    const gardenDuration = voxelPlants.length * 110;
    const nameDuration = signatureLetters.length * 220;
    setTimeout(() => {
      signatureEmail.classList.add('shown');
    }, Math.max(gardenDuration, nameDuration) + 300);
  }

  const signatureObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        playSignature();
        signatureObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });
  signatureObserver.observe(signatureStage);
}

// Playground project details (role, tools, description, goal, target audience).
// The copy lives on each .more-work-slide as data attributes, so it is edited in index.html.
function renderProjectDetails(container, slide) {
  if (!container) return;
  container.innerHTML = '';
  if (!slide) return;
  const d = slide.dataset;
  const rows = [['Role', d.role], ['Tools', d.tools], ['Goal', d.goal], ['Target audience', d.audience]].filter(([, v]) => v);
  if (d.title) {
    const title = document.createElement('h3');
    title.className = 'project-details-title';
    title.textContent = d.title;
    container.appendChild(title);
  }
  if (d.desc) {
    const desc = document.createElement('p');
    desc.className = 'project-details-desc';
    desc.textContent = d.desc;
    container.appendChild(desc);
  }
  if (rows.length) {
    const list = document.createElement('dl');
    list.className = 'project-details-list';
    rows.forEach(([label, value]) => {
      const item = document.createElement('div');
      const dt = document.createElement('dt');
      dt.className = 'meta-label';
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      item.append(dt, dd);
      list.appendChild(item);
    });
    container.appendChild(list);
  }
}

// Video preview lightbox - shared by the Motion and Back-End cards. Each
// preview plays by itself while its slide is centred; clicking it
// expands the same blue-bordered browser-chrome window into the center of
// the screen (minus the badge), with links out to the full case study or
// site. Closed with a single click on the backdrop (or Escape).
const videoLightbox = document.getElementById('videoLightbox');
const videoLightboxBackdrop = document.getElementById('videoLightboxBackdrop');
const videoLightboxCta = document.getElementById('videoLightboxCta');
const videoLightboxDetails = document.getElementById('videoLightboxDetails');
const videoPreviews = [
  { browserId: 'moreWorkBrowser', triggerId: 'moreWorkVideoTrigger', videoId: 'moreWorkVideo', links: [{ href: 'projects/motion-design.html', label: 'View Case Study →' }] },
  { browserId: 'backEndBrowser', triggerId: 'backEndVideoTrigger', videoId: 'backEndVideo', links: [{ href: 'https://alinaxdesign.com/aau/ixd608/pawland/', label: 'Visit Site ↗' }, { href: 'https://github.com/alinamato77/ixd608.git', label: 'View on GitHub ↗' }] },
  { browserId: 'timelineBrowser', triggerId: 'timelineVideoTrigger', videoId: 'timelineVideo', links: [] },
];

if (videoLightbox && videoLightboxBackdrop) {
  let activePreview = null;

  function closeVideoLightbox() {
    if (!activePreview) return;
    videoLightbox.classList.remove('open');
    videoLightboxBackdrop.classList.remove('open');
    activePreview.video.pause();
    activePreview.video.currentTime = 0;
    activePreview.video.controls = false;
    activePreview.video.muted = true;
    if (activePreview.previewSrc) activePreview.video.src = activePreview.previewSrc;
    activePreview.homeParent.insertBefore(activePreview.browser, activePreview.homeNextSibling);
    activePreview = null;
    syncCarouselVideos();
  }

  videoPreviews.forEach(({ browserId, triggerId, videoId, links }) => {
    const browser = document.getElementById(browserId);
    const trigger = document.getElementById(triggerId);
    const video = document.getElementById(videoId);
    if (!browser || !trigger || !video) return;

    const homeParent = browser.parentNode;
    const homeNextSibling = browser.nextSibling;
    const slide = browser.closest('.more-work-slide'); // read before the browser moves into the lightbox

    trigger.addEventListener('click', () => {
      videoLightbox.insertBefore(browser, videoLightboxCta);
      video.controls = true;
      video.muted = false;
      // The box plays a light silent copy; the pop-up plays the full video with sound
      const previewSrc = video.dataset.fullSrc ? video.getAttribute('src') : '';
      if (previewSrc) video.src = video.dataset.fullSrc;
      if (videoLightboxCta) {
        videoLightboxCta.innerHTML = '';
        (links || []).forEach(({ href, label }) => {
          const a = document.createElement('a');
          a.href = href;
          a.textContent = label;
          if (/^https?:\/\//.test(href)) {
            a.target = '_blank';
            a.rel = 'noopener';
          }
          videoLightboxCta.appendChild(a);
        });
      }
      renderProjectDetails(videoLightboxDetails, slide);
      videoLightbox.scrollTop = 0;
      videoLightbox.classList.add('open');
      videoLightboxBackdrop.classList.add('open');
      video.play().catch(() => {});
      activePreview = { browser, video, previewSrc, homeParent, homeNextSibling };
    });
  });

  videoLightboxBackdrop.addEventListener('click', closeVideoLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoLightbox.classList.contains('open')) closeVideoLightbox();
  });
}

// Project preview lightbox - Izakaya, Timeline, PawLand cards.
// Click a card to open it centered with image, description, and links;
// click the backdrop, the close button, or Escape to dismiss.
const projectLightbox = document.getElementById('projectLightbox');
const projectLightboxBackdrop = document.getElementById('projectLightboxBackdrop');
const projectLightboxClose = document.getElementById('projectLightboxClose');
const projectTriggers = document.querySelectorAll('.more-work-preview-trigger');
if (projectLightbox && projectLightboxBackdrop && projectLightboxClose && projectTriggers.length) {
  const lbImg = projectLightbox.querySelector('.project-lightbox-img');
  const lbVideos = document.getElementById('projectLightboxVideos');
  const lbTitle = projectLightbox.querySelector('.project-lightbox-title');
  const lbDetails = document.getElementById('projectLightboxDetails');
  const lbLinks = projectLightbox.querySelector('.project-lightbox-links');
  const lbSection = document.getElementById('projectLightboxSection');

  function openProjectLightbox(trigger) {
    const slide = trigger.closest('.more-work-slide');
    // The details block carries the title and description when the slide has them
    lbTitle.textContent = slide && slide.dataset.title ? '' : (trigger.dataset.title || '');
    lbTitle.hidden = !lbTitle.textContent;
    renderProjectDetails(lbDetails, slide);

    lbVideos.innerHTML = '';
    const videoDefs = [1, 2]
      .map((i) => ({ src: trigger.dataset['video' + i + 'Src'], poster: trigger.dataset['video' + i + 'Poster'], label: trigger.dataset['video' + i + 'Label'] }))
      .filter((v) => v.src);

    if (videoDefs.length) {
      lbImg.style.display = 'none';
      videoDefs.forEach(({ src, poster, label }) => {
        const item = document.createElement('div');
        item.className = 'project-lightbox-video-item';
        if (label) {
          const tag = document.createElement('span');
          tag.className = 'project-lightbox-video-label';
          tag.textContent = label;
          item.appendChild(tag);
        }
        const video = document.createElement('video');
        video.src = src;
        if (poster) video.poster = poster;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        item.appendChild(video);
        lbVideos.appendChild(item);
      });
    } else {
      lbImg.style.display = '';
      lbImg.src = trigger.dataset.img;
      lbImg.alt = trigger.dataset.title || '';
    }

    lbLinks.innerHTML = '';
    [1, 2].forEach((i) => {
      const href = trigger.dataset['link' + i + 'Href'];
      const label = trigger.dataset['link' + i + 'Label'];
      if (href && label) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = label;
        lbLinks.appendChild(a);
      }
    });

    lbSection.innerHTML = '';
    const protoLabel = trigger.dataset.protoLabel;
    const protoLinks = [1, 2]
      .map((i) => ({ href: trigger.dataset['proto' + i + 'Href'], label: trigger.dataset['proto' + i + 'Label'] }))
      .filter((p) => p.href && p.label);
    if (protoLabel && protoLinks.length) {
      const heading = document.createElement('p');
      heading.className = 'meta-label';
      heading.textContent = protoLabel;
      lbSection.appendChild(heading);
      const row = document.createElement('div');
      row.className = 'project-lightbox-links';
      protoLinks.forEach(({ href, label }) => {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = label;
        row.appendChild(a);
      });
      lbSection.appendChild(row);
    }

    projectLightbox.scrollTop = 0;
    projectLightbox.classList.add('open');
    projectLightboxBackdrop.classList.add('open');
  }

  function closeProjectLightbox() {
    projectLightbox.classList.remove('open');
    projectLightboxBackdrop.classList.remove('open');
    lbVideos.querySelectorAll('video').forEach((v) => v.pause());
  }

  projectTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openProjectLightbox(trigger));
  });
  projectLightboxBackdrop.addEventListener('click', closeProjectLightbox);
  projectLightboxClose.addEventListener('click', closeProjectLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectLightbox.classList.contains('open')) closeProjectLightbox();
  });
}

// Deep links from the navigation menu (index.html#pg-motion etc.): bring that
// Playground project into view and open its details.
(function () {
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!/^pg-/.test(id)) return;
    const slide = document.getElementById(id);
    if (!slide) return;
    const section = document.getElementById('playground');
    if (section) section.scrollIntoView({ behavior: 'auto', block: 'start' });
    const track = slide.closest('.more-work-track');
    if (track) track.scrollLeft += slide.getBoundingClientRect().left - track.getBoundingClientRect().left - 16;
    const trigger = slide.querySelector('.more-work-video-trigger, .more-work-preview-trigger');
    if (trigger) setTimeout(() => trigger.click(), 350);
  }
  window.addEventListener('hashchange', openFromHash);
  // Run as soon as the page is parsed (this script sits at the end of <body>);
  // waiting for 'load' would also wait for the heavy 3D hero.
  setTimeout(openFromHash, 0);
})();
