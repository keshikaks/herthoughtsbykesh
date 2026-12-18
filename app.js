const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const reader = $('dialog');
const paper = $('article');

const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && typeof Flip !== 'undefined';
const hasLenis = typeof Lenis !== 'undefined';
const animationsEnabled = hasGSAP && !prefersReduced;

if (animationsEnabled) {
  document.documentElement.classList.add('gsap-ready');
  gsap.registerPlugin(ScrollTrigger, Flip);
  if (typeof CustomEase !== 'undefined') {
    gsap.registerPlugin(CustomEase);
    CustomEase.create('paperSettle', 'M0,0 C0.18,0.88 0.32,1 1,1');
  }
}

let lenis = null;
let activeEssay = null;
let activeTriggerBtn = null;
let isAnimatingReader = false;
let skillsRevealed = false;
let skillsTimeline = null;
let skillsTurnTrigger = null;

function add(parent, tag, txt) {
  const el = document.createElement(tag);
  el.textContent = txt || '';
  parent.append(el);
  return el;
}

function renderEssayContent(item) {
  paper.replaceChildren();
  add(paper, 'small', item.displayDate + ' · ' + item.category + ' · ' + item.readingTimeMinutes + ' min');
  add(paper, 'h3', item.title).id = 'title';
  for (const block of item.blocks) {
    if (block.type === 'list') {
      const group = add(paper, block.ordered ? 'ol' : 'ul');
      block.items.forEach((line) => add(group, 'li', line));
    } else {
      add(paper, ({ heading: 'h4', quote: 'blockquote', paragraph: 'p', divider: 'hr' })[block.type], block.text);
    }
  }
  const link = add(paper, 'a', 'Read on Blogger ↗');
  link.href = item.bloggerUrl;
  link.target = '_blank';
  link.rel = 'noopener';
}

function findMatchingEssayButton(item) {
  if (!item) return activeTriggerBtn;
  const allBtns = $$('#list button, #featured button');
  return allBtns.find((btn) => btn.dataset.slug === item.slug) || activeTriggerBtn;
}

function setDialogFlipBox(rect) {
  reader.style.left = rect.left + 'px';
  reader.style.top = rect.top + 'px';
  reader.style.width = rect.width + 'px';
  reader.style.height = rect.height + 'px';
}

function openEssayReader(item, triggerBtn) {
  if (isAnimatingReader) return;
  activeEssay = item;
  activeTriggerBtn = triggerBtn || activeTriggerBtn;

  if (!animationsEnabled) {
    renderEssayContent(item);
    $('#next').onclick = () => openEssayReader(essays[(essays.indexOf(item) + 1) % essays.length], activeTriggerBtn);
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    return;
  }

  // Next essay page-turn when reader is already open
  if (reader.open) {
    isAnimatingReader = true;
    gsap.killTweensOf(paper);
    gsap.to(paper, {
      rotateY: -78,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      transformOrigin: 'left center',
      onComplete: () => {
        activeEssay = item;
        renderEssayContent(item);
        reader.scrollTop = 0;
        $('#next').onclick = () => openEssayReader(essays[(essays.indexOf(item) + 1) % essays.length], activeTriggerBtn);
        gsap.fromTo(
          paper,
          { rotateY: 52, opacity: 0, transformOrigin: 'left center' },
          {
            rotateY: 0,
            opacity: 1,
            duration: 0.44,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              isAnimatingReader = false;
            },
          }
        );
      },
    });
    return;
  }

  isAnimatingReader = true;
  if (lenis) lenis.stop();

  const sourceBtn = triggerBtn || findMatchingEssayButton(item);
  const startRect = sourceBtn ? sourceBtn.getBoundingClientRect() : null;

  renderEssayContent(item);
  $('#next').onclick = () => openEssayReader(essays[(essays.indexOf(item) + 1) % essays.length], activeTriggerBtn);

  reader.classList.remove('is-closing');
  reader.showModal();
  reader.scrollTop = 0;

  if (!startRect || startRect.width === 0 || startRect.height === 0) {
    gsap.fromTo(
      reader,
      { opacity: 0, y: 24, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          isAnimatingReader = false;
        },
      }
    );
    return;
  }

  // Record target centered rect of dialog, then Flip from button rect into journal view
  reader.classList.remove('is-flipping');
  const endRect = reader.getBoundingClientRect();

  if (sourceBtn) sourceBtn.dataset.flipId = 'essay-journal';
  reader.dataset.flipId = 'essay-journal';
  const flipState = Flip.getState(sourceBtn);

  reader.style.margin = '0';
  reader.style.right = 'auto';
  reader.style.bottom = 'auto';
  setDialogFlipBox(endRect);

  gsap.set(paper, { opacity: 0, y: 12 });

  Flip.from(flipState, {
    targets: reader,
    duration: 0.56,
    ease: 'power3.inOut',
    absolute: true,
    simple: true,
    onStart: () => {
      gsap.fromTo(
        reader,
        { rotateY: -10, transformPerspective: 1400, transformOrigin: 'left center' },
        { rotateY: 0, duration: 0.56, ease: 'power3.out' }
      );
    },
    onComplete: () => {
      if (sourceBtn) delete sourceBtn.dataset.flipId;
      delete reader.dataset.flipId;
      gsap.set(reader, { clearProps: 'left,top,width,height,margin,right,bottom,transform,position' });
      gsap.to(paper, {
        opacity: 1,
        y: 0,
        duration: 0.34,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          isAnimatingReader = false;
        },
      });
    },
  });
}

function closeEssayReader() {
  if (!reader.open || isAnimatingReader) return;

  if (!animationsEnabled) {
    reader.close();
    if (lenis) lenis.start();
    return;
  }

  isAnimatingReader = true;
  const targetBtn = findMatchingEssayButton(activeEssay);
  const currentRect = reader.getBoundingClientRect();
  const targetRect = targetBtn ? targetBtn.getBoundingClientRect() : null;
  const isTargetVisible =
    targetRect &&
    targetRect.width > 0 &&
    targetRect.height > 0 &&
    targetRect.bottom > 0 &&
    targetRect.top < window.innerHeight;

  reader.classList.add('is-closing');

  if (!isTargetVisible) {
    gsap.to(reader, {
      opacity: 0,
      y: 20,
      scale: 0.96,
      duration: 0.34,
      ease: 'power2.inOut',
      onComplete: () => {
        reader.close();
        reader.classList.remove('is-closing');
        gsap.set(reader, { clearProps: 'all' });
        isAnimatingReader = false;
        if (lenis) lenis.start();
      },
    });
    return;
  }

  reader.style.margin = '0';
  reader.style.right = 'auto';
  reader.style.bottom = 'auto';
  setDialogFlipBox(currentRect);

  gsap.to(paper, { opacity: 0, duration: 0.16, ease: 'power2.out' });
  gsap.to(reader, {
    left: targetRect.left,
    top: targetRect.top,
    width: targetRect.width,
    height: targetRect.height,
    opacity: 0,
    duration: 0.46,
    ease: 'power3.inOut',
    onComplete: () => {
      reader.close();
      reader.classList.remove('is-closing');
      gsap.set(reader, { clearProps: 'left,top,width,height,margin,right,bottom,transform,opacity,position' });
      gsap.set(paper, { clearProps: 'opacity' });
      isAnimatingReader = false;
      if (lenis) lenis.start();
    },
  });
}

$('#closeReader').onclick = closeEssayReader;
reader.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeEssayReader();
});
reader.addEventListener('click', (e) => {
  if (e.target === reader) closeEssayReader();
});

function row(target, item) {
  const btn = add($(target), 'button');
  btn.dataset.slug = item.slug;
  add(btn, 'small', item.issueNumber + ' / ' + item.category + ' · ' + item.readingTimeMinutes + ' min');
  btn.append(item.title);
  btn.onclick = () => openEssayReader(item, btn);
  return btn;
}

essays
  .filter((e) => e.featuredRank)
  .sort((a, b) => a.featuredRank - b.featuredRank)
  .slice(0, 3)
  .forEach((e) => row('#featured', e));

for (const c of new Set(essays.map((e) => e.category))) {
  add($('#category'), 'option', c);
}

let hasInitialFilterRun = false;
function filter() {
  const cat = $('#category').value;
  const q = $('#query').value.trim().toLowerCase();
  const found = essays.filter(
    (e) => (!cat || cat === e.category) && [e.title, e.description, ...e.keywords].join(' ').toLowerCase().includes(q)
  );
  $('#count').textContent = found.length ? found.length + ' of ' + essays.length + ' essays' : 'No essays found. Try another topic.';
  $('#list').replaceChildren();
  const created = found.map((e) => row('#list', e));

  if (animationsEnabled && hasInitialFilterRun && created.length) {
    gsap.fromTo(
      created,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.32, stagger: 0.02, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }
  if (animationsEnabled && hasInitialFilterRun) {
    ScrollTrigger.refresh();
  }
  hasInitialFilterRun = true;
}
$('#query').oninput = $('#category').onchange = filter;
filter();

// =========================================================================
// ID CARD PENDULUM PHYSICS (with damping & pointer dragging)
// =========================================================================
function setupPendulum() {
  const card = $('.holder');
  const badge = $('.badge');
  if (!card) return null;

  const REST_ANGLE = -2;
  let angle = REST_ANGLE;
  let velocity = 0;
  let dragging = false;
  let startX = 0;
  let startAngle = REST_ANGLE;
  let lastX = 0;
  let lastTime = 0;
  let rafId = null;
  let prevFrameTime = 0;

  function applyAngle(deg) {
    card.style.transform = `rotate(${deg.toFixed(3)}deg)`;
    if (badge) {
      const shadowShift = 0.4 - (deg - REST_ANGLE) * 0.028;
      badge.style.setProperty('--badge-sx', shadowShift.toFixed(3) + 'vw');
    }
  }

  function step(now) {
    if (dragging) {
      rafId = null;
      return;
    }
    if (!prevFrameTime) prevFrameTime = now;
    const dt = Math.min(0.032, (now - prevFrameTime) / 1000);
    prevFrameTime = now;

    // Damped harmonic pendulum equation
    const stiffness = 62;
    const damping = 4.2;
    const accel = -stiffness * (angle - REST_ANGLE) - damping * velocity;
    velocity += accel * dt;
    angle += velocity * dt;

    applyAngle(angle);

    if (Math.abs(angle - REST_ANGLE) < 0.04 && Math.abs(velocity) < 0.08) {
      angle = REST_ANGLE;
      velocity = 0;
      applyAngle(REST_ANGLE);
      rafId = null;
      prevFrameTime = 0;
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  function startSwing() {
    if (prefersReduced) {
      angle = REST_ANGLE;
      velocity = 0;
      applyAngle(REST_ANGLE);
      return;
    }
    if (!rafId) {
      prevFrameTime = 0;
      rafId = requestAnimationFrame(step);
    }
  }

  card.onpointerdown = (e) => {
    card.setPointerCapture(e.pointerId);
    dragging = true;
    card.classList.add('is-dragging');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    startX = e.clientX;
    startAngle = angle;
    lastX = e.clientX;
    lastTime = performance.now();
    velocity = 0;
  };

  card.onpointermove = (e) => {
    if (!dragging) return;
    const dx = startX - e.clientX;
    const nextAngle = Math.max(-36, Math.min(36, startAngle + dx / 3.1));

    const now = performance.now();
    const dt = Math.max(0.008, (now - lastTime) / 1000);
    const instantVel = (nextAngle - angle) / dt;
    velocity = velocity * 0.55 + Math.max(-180, Math.min(180, instantVel)) * 0.45;

    angle = nextAngle;
    lastX = e.clientX;
    lastTime = now;
    applyAngle(angle);
  };

  function release() {
    if (!dragging) return;
    dragging = false;
    card.classList.remove('is-dragging');
    startSwing();
  }

  card.onpointerup = release;
  card.onpointercancel = release;
  card.onlostpointercapture = release;

  return {
    impulse(initialAngle, initialVelocity) {
      if (prefersReduced) return;
      angle = initialAngle;
      velocity = initialVelocity;
      applyAngle(angle);
      startSwing();
    },
  };
}

const pendulum = setupPendulum();

// =========================================================================
// SCRAPBOOK GSAP + SCROLLTRIGGER + LENIS ENHANCEMENTS
// =========================================================================
if (animationsEnabled) {
  initScrapbookExperience();
}

function initScrapbookExperience() {
  // 1. Lenis Smooth Scrolling integrated with GSAP Ticker & ScrollTrigger
  if (hasLenis) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Split pixel & cursive words in h1 without altering visual styling
  const h1 = $('h1');
  if (h1) {
    const firstText = h1.firstChild;
    if (firstText && firstText.nodeType === Node.TEXT_NODE) {
      const span = document.createElement('span');
      span.className = 'px-word';
      span.textContent = firstText.textContent;
      h1.replaceChild(span, firstText);
    }
  }

  // Add subtle 3D folder depth layers
  const folder = $('.folder');
  const cover = $('.cover');
  if (folder && cover) {
    const innerShadow = document.createElement('div');
    innerShadow.className = 'folder-inner-shadow';
    folder.insertBefore(innerShadow, cover);

    const coverShade = document.createElement('div');
    coverShade.className = 'cover-shade';
    cover.appendChild(coverShade);

    const coverThickness = document.createElement('div');
    coverThickness.className = 'cover-thickness';
    cover.appendChild(coverThickness);
  }

  // Wrap #skills in .skills-stage so pinning never conflicts with diagonal slide transforms
  const skillsSec = $('#skills');
  let skillsStage = null;
  let skillsCover = null;
  let skillsCurl = null;
  let skillsShadow = null;
  const existingCurl = $('#skills .curl');

  if (skillsSec) {
    skillsStage = document.createElement('div');
    skillsStage.className = 'skills-stage';
    skillsSec.parentNode.insertBefore(skillsStage, skillsSec);
    skillsStage.appendChild(skillsSec);

    skillsShadow = document.createElement('div');
    skillsShadow.className = 'skills-page-shadow';
    skillsCurl = document.createElement('div');
    skillsCurl.className = 'skills-page-curl';
    skillsCover = document.createElement('div');
    skillsCover.className = 'skills-page-cover';
    skillsSec.append(skillsShadow, skillsCover, skillsCurl);
  }

  // Add layered stack-of-paper edge under #writing
  const writingSec = $('#writing');
  let stackMid = null;
  let stackTop = null;
  if (writingSec) {
    stackMid = document.createElement('div');
    stackMid.className = 'stack-sheet-mid';
    stackTop = document.createElement('div');
    stackTop.className = 'stack-sheet-top';
    writingSec.prepend(stackMid, stackTop);
    writingSec.style.overflow = 'visible';
  }

  // Prepare Skills extra lines for sequential post-icon reveal
  const extraSkillDiv = $('#skills .timeline div:last-child');
  if (extraSkillDiv) {
    const parts = extraSkillDiv.innerHTML.split(/<br\s*\/?>/i).map((s) => s.trim()).filter(Boolean);
    extraSkillDiv.replaceChildren();
    parts.forEach((line) => {
      const span = document.createElement('span');
      span.className = 'skill-extra-line';
      span.textContent = line;
      extraSkillDiv.appendChild(span);
    });
  }

  // 2. Initial Loading Animation (< 2.5s)
  runIntroAnimation();

  // 3-8. Scroll choreography with gsap.matchMedia()
  setupResponsiveScrollAnimations({ skillsStage, skillsCover, skillsCurl, skillsShadow, existingCurl, stackMid, stackTop });

  // 10. Contact Envelope 3D interaction & scroll entrance
  setupContactEnvelope();

  // 11. Microinteractions (nav lift, subtle magnetic buttons, cursor paper parallax)
  setupMicrointeractions();

  // Smooth anchor navigation (integrated with Lenis & ScrollTrigger pin offsets)
  setupAnchorNavigation();

  ScrollTrigger.refresh();
}

function runIntroAnimation() {
  const navLinks = $$('nav a');
  const folder = $('.folder');
  const note = $('.note');
  const star = $('.star');
  const pin = $('.note i');
  const seal = $('.note b');
  const pxWord = $('h1 .px-word');
  const h1Script = $('h1 em');
  const smallLabel = $('.cover small');

  const inkClosed = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
  const inkOpen = 'polygon(0 0, 112% 0, 102% 100%, 0 100%)';

  gsap.set(navLinks, { opacity: 0, y: -16 });
  gsap.set(folder, { opacity: 0, y: 72, rotation: -6.5, scale: 0.96 });
  gsap.set(note, {
    opacity: 0,
    y: 22,
    rotation: -13,
    '--tape-v-x': 0,
    '--tape-v-o': 0,
    '--tape-h-x': 0,
    '--tape-h-o': 0,
  });
  gsap.set(star, { opacity: 0, scale: 0.55, rotation: -38 });
  gsap.set(pin, { opacity: 0, y: -14, scale: 1.25 });
  gsap.set(seal, { opacity: 0, scale: 1.18 });
  gsap.set(pxWord, { opacity: 0, y: 12 });
  gsap.set(h1Script, { clipPath: inkClosed, opacity: 0.25 });
  gsap.set(smallLabel, { opacity: 0, y: 8 });

  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

  intro
    .to(folder, { opacity: 1, y: 0, rotation: -3, scale: 1, duration: 0.78, ease: 'paperSettle' }, 0)
    .to(note, { opacity: 1, y: 0, rotation: -8, duration: 0.48 }, 0.38)
    .to(note, { '--tape-v-x': 1, '--tape-v-o': 1, duration: 0.26, ease: 'power2.out' }, 0.6)
    .to(note, { '--tape-h-x': 1, '--tape-h-o': 1, duration: 0.26, ease: 'power2.out' }, 0.74)
    .to(star, { opacity: 1, scale: 1, rotation: -14, duration: 0.36 }, 0.84)
    .to(pin, { opacity: 1, y: 0, scale: 1, duration: 0.28 }, 0.96)
    .to(seal, { opacity: 1, scale: 1, duration: 0.28 }, 1.04)
    .to(pxWord, { opacity: 1, y: 0, duration: 0.32 }, 1.1)
    .to(h1Script, { clipPath: inkOpen, opacity: 1, duration: 0.62, ease: 'power2.inOut' }, 1.32)
    .to(smallLabel, { opacity: 1, y: 0, duration: 0.28 }, 1.6)
    .to(navLinks, { opacity: 1, y: 0, duration: 0.42, stagger: 0.07, clearProps: 'transform,opacity' }, 1.66);
}

function createHandwritingTween(el, duration = 0.65) {
  if (!el) return null;
  gsap.set(el, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.2 });
  return gsap.to(el, {
    clipPath: 'polygon(0 0, 112% 0, 102% 100%, 0 100%)',
    opacity: 1,
    duration,
    ease: 'power2.inOut',
  });
}

function buildSkillsTimeline() {
  if (skillsTimeline) return skillsTimeline;

  const h2Em = $('#skills h2 em');
  const dotItems = $$('#skills .timeline div:nth-child(-n+2)');
  const allItems = $$('#skills .timeline div');
  const icons = $$('#skills .timeline b');
  const itemTextGroups = [
    $$('#skills .timeline div:nth-child(1) strong, #skills .timeline div:nth-child(1) p'),
    $$('#skills .timeline div:nth-child(2) strong, #skills .timeline div:nth-child(2) p'),
    $$('#skills .timeline div:nth-child(3) strong, #skills .timeline div:nth-child(3) p'),
    $$('#skills .timeline div:nth-child(4) .skill-extra-line'),
  ];

  gsap.set(dotItems, { '--dot-x': 0 });
  gsap.set(allItems, { '--stem-y': 0 });
  gsap.set(icons, { opacity: 0, scale: 0.72, rotation: -10 });
  itemTextGroups.forEach((group) => gsap.set(group, { opacity: 0, y: 10 }));

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  const hw = createHandwritingTween(h2Em, 0.5);
  if (hw) tl.add(hw, 0);

  tl.to(dotItems, { '--dot-x': 1, duration: 0.5, stagger: 0.16, ease: 'power2.inOut' }, 0.15);

  allItems.forEach((item, idx) => {
    const base = 0.42 + idx * 0.16;
    tl.to(item, { '--stem-y': 1, duration: 0.26, ease: 'power2.out' }, base);
    if (icons[idx]) {
      tl.to(icons[idx], { opacity: 1, scale: 1, rotation: 0, duration: 0.34, clearProps: 'transform' }, base + 0.1);
      tl.to(itemTextGroups[idx], { opacity: 1, y: 0, duration: 0.32, stagger: 0.05, clearProps: 'transform' }, base + 0.24);
    } else {
      tl.to(itemTextGroups[idx], { opacity: 1, y: 0, duration: 0.36, stagger: 0.08, clearProps: 'transform' }, base + 0.16);
    }
  });

  skillsTimeline = tl;
  return tl;
}

function triggerSkillsReveal() {
  if (skillsRevealed) return;
  skillsRevealed = true;
  buildSkillsTimeline().play();
}

// Compute mathematically accurate diagonal page curl & reflected underside polygon
function createPageCurlUpdater(skillsSec, skillsCover, skillsCurl, skillsShadow, existingCurl) {
  return function updatePageCurl(rawProgress) {
    const p = Math.max(0, Math.min(1, rawProgress));
    const W = skillsSec.offsetWidth || 1;
    const H = skillsSec.offsetHeight || 1;

    if (p <= 0.002) {
      skillsCover.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
      skillsCover.style.opacity = '1';
      skillsCurl.style.opacity = '0';
      skillsShadow.style.opacity = '0';
      if (existingCurl) existingCurl.style.opacity = '0';
      return;
    }

    // Diagonal fold normal pointing bottom-right from top-left
    const nx = 0.76;
    const ny = 0.65;
    const dMax = nx * W + ny * H + 4;
    // Target remaining top-left triangle matches .curl (26vw x 30vw)
    const dMin = nx * (W * 0.24) + ny * (H * 0.28);
    const d = dMax + (dMin - dMax) * p;

    const corners = [
      { x: 0, y: 0 },
      { x: W, y: 0 },
      { x: W, y: H },
      { x: 0, y: H },
    ];

    function clipHalfPlane(pts, keepInside) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const da = nx * a.x + ny * a.y - d;
        const db = nx * b.x + ny * b.y - d;
        const aIn = keepInside ? da <= 0 : da >= 0;
        const bIn = keepInside ? db <= 0 : db >= 0;

        if (aIn && bIn) {
          out.push(b);
        } else if (aIn && !bIn) {
          const t = da / (da - db);
          out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
        } else if (!aIn && bIn) {
          const t = da / (da - db);
          out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
          out.push(b);
        }
      }
      return out;
    }

    const coverPoly = clipHalfPlane(corners, true);
    const cutPoly = clipHalfPlane(corners, false);

    const toPctPoly = (pts) =>
      'polygon(' +
      pts.map((pt) => `${((pt.x / W) * 100).toFixed(2)}% ${((pt.y / H) * 100).toFixed(2)}%`).join(', ') +
      ')';

    if (coverPoly.length >= 3) {
      skillsCover.style.clipPath = toPctPoly(coverPoly);
    }

    if (cutPoly.length >= 3) {
      // Reflect cut corner across fold line with gentle paper-lift bow
      const reflected = cutPoly.map((pt) => {
        const dist = nx * pt.x + ny * pt.y - d;
        return {
          x: pt.x - 2 * dist * nx * 0.92,
          y: pt.y - 2 * dist * ny * 0.92,
        };
      });
      skillsCurl.style.clipPath = toPctPoly(reflected);
    }

    // Smooth opacity & shadow curves + seamless handoff to permanent .curl corner
    const curlAlpha = p < 0.08 ? p / 0.08 : p > 0.8 ? Math.max(0, 1 - (p - 0.8) / 0.2) : 1;
    const coverAlpha = p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 1;
    const finalCurlAlpha = p > 0.78 ? Math.min(1, (p - 0.78) / 0.2) : 0;

    skillsCover.style.opacity = coverAlpha.toFixed(3);
    skillsCurl.style.opacity = curlAlpha.toFixed(3);
    if (existingCurl) {
      existingCurl.style.opacity = finalCurlAlpha.toFixed(3);
    }

    // Dynamic shadow moving diagonally with fold line
    const foldCenterX = Math.max(0, Math.min(100, (1 - p * 0.78) * 95));
    const foldCenterY = Math.max(0, Math.min(100, (1 - p * 0.74) * 95));
    skillsShadow.style.background = `radial-gradient(circle at ${foldCenterX.toFixed(1)}% ${foldCenterY.toFixed(1)}%, rgba(39,38,41,0.24) 0%, rgba(39,38,41,0.08) 28%, transparent 58%)`;
    skillsShadow.style.opacity = (Math.sin(p * Math.PI) * 0.95).toFixed(3);

    if (p >= 0.74) {
      triggerSkillsReveal();
    }
  };
}

function setupResponsiveScrollAnimations(els) {
  const { skillsStage, skillsCover, skillsCurl, skillsShadow, existingCurl, stackMid, stackTop } = els;
  const skillsSec = $('#skills');
  const writingSec = $('#writing');
  const updatePageCurl = skillsSec ? createPageCurlUpdater(skillsSec, skillsCover, skillsCurl, skillsShadow, existingCurl) : null;
  if (updatePageCurl) updatePageCurl(0);

  buildSkillsTimeline();

  const mm = gsap.matchMedia();

  // Shared About reveal (desktop, tablet, mobile)
  const aboutEm = $('#about h2 em');
  const bioSideItems = $$('#about .bio > div:first-child, #about .bio > div:last-child, #about .intro');
  const cardHolder = $('.holder');

  if (aboutEm) gsap.set(aboutEm, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.2 });
  gsap.set(bioSideItems, { opacity: 0, y: 22 });
  if (cardHolder) gsap.set(cardHolder, { opacity: 0, y: -85 });

  ScrollTrigger.create({
    trigger: '#about',
    start: 'top 72%',
    once: true,
    onEnter: () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const hw = createHandwritingTween(aboutEm, 0.6);
      if (hw) tl.add(hw, 0);
      if (cardHolder) {
        tl.to(
          cardHolder,
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'opacity,y',
            onStart: () => {
              if (pendulum) pendulum.impulse(8, -28);
            },
          },
          0.12
        );
      }
      tl.to(bioSideItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.11, clearProps: 'transform,opacity' }, 0.22);
    },
  });

  // Shared Writings section reveal (Polaroid drop + tape + sequential essays)
  const writingEm = $('#writing h2 em');
  const polaroid = $('#writing figure');
  const featuredButtons = $$('#featured button');

  if (writingEm) gsap.set(writingEm, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.2 });
  if (polaroid) {
    gsap.set(polaroid, {
      opacity: 0,
      y: -48,
      scale: 1.06,
      rotation: -11,
      '--fig-tape-x': 0,
      '--fig-tape-o': 0,
    });
  }
  gsap.set(featuredButtons, { opacity: 0, y: 16 });

  ScrollTrigger.create({
    trigger: '#writing',
    start: 'top 66%',
    once: true,
    onEnter: () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const hw = createHandwritingTween(writingEm, 0.55);
      if (hw) tl.add(hw, 0);
      if (polaroid) {
        tl.to(polaroid, { opacity: 1, y: 0, scale: 1, rotation: -5, duration: 0.68, ease: 'paperSettle' }, 0.12);
        tl.to(polaroid, { '--fig-tape-x': 1, '--fig-tape-o': 1, duration: 0.36, ease: 'power2.out' }, 0.58);
      }
      tl.to(featuredButtons, { opacity: 1, y: 0, duration: 0.45, stagger: 0.11, clearProps: 'transform,opacity' }, 0.38);
    },
  });

  // Shared Archive reveals
  const archiveEm = $('#archive h2 em');
  const archiveControls = $$('#archive .filters, #archive #count');
  const listButtons = $$('#list button');

  if (archiveEm) gsap.set(archiveEm, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.2 });
  gsap.set(archiveControls, { opacity: 0, y: 14 });
  gsap.set(listButtons, { opacity: 0, y: 16 });

  ScrollTrigger.create({
    trigger: '#archive',
    start: 'top 72%',
    once: true,
    onEnter: () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const hw = createHandwritingTween(archiveEm, 0.55);
      if (hw) tl.add(hw, 0);
      tl.to(archiveControls, { opacity: 1, y: 0, duration: 0.42, stagger: 0.08, clearProps: 'transform,opacity' }, 0.16);
    },
  });

  ScrollTrigger.batch('#list button', {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
  });

  // DESKTOP & TABLET (>= 701px): Full 3D folder opening, pinned diagonal page turn, layered paper slides
  mm.add('(min-width: 701px)', () => {
    const header = $('header');
    const nav = $('nav');
    const folder = $('.folder');
    const cover = $('.cover');
    const innerShadow = $('.folder-inner-shadow');
    const coverShade = $('.cover-shade');
    const coverThickness = $('.cover-thickness');

    if (header && cover && folder) {
      const folderTl = gsap.timeline({
        scrollTrigger: {
          trigger: header,
          start: 'top top',
          end: () => '+=' + Math.round(header.offsetHeight * 0.78),
          pin: true,
          pinSpacing: false,
          scrub: 0.55,
          onUpdate: (self) => {
            header.style.pointerEvents = self.progress > 0.7 ? 'none' : 'auto';
          },
          onLeaveBack: () => {
            header.style.pointerEvents = 'auto';
          },
        },
      });

      folderTl
        .to(nav, { y: -32, opacity: 0, duration: 0.35, ease: 'none' }, 0)
        .to(cover, { rotateX: -82, duration: 0.75, ease: 'none' }, 0)
        .to(coverShade, { opacity: 0.6, duration: 0.75, ease: 'none' }, 0)
        .to(innerShadow, { opacity: 0.75, duration: 0.65, ease: 'none' }, 0)
        .to(coverThickness, { opacity: 1, duration: 0.3, ease: 'none' }, 0.08)
        .to(folder, { y: -36, scale: 0.94, opacity: 0, duration: 0.45, ease: 'none' }, 0.55);
    }

    // About -> Skills Pinned Diagonal Page Turn (pinned on wrapper, not #skills directly)
    if (skillsStage && updatePageCurl) {
      skillsTurnTrigger = ScrollTrigger.create({
        trigger: skillsStage,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 0.8),
        pin: true,
        pinSpacing: true,
        scrub: true,
        onUpdate: (self) => updatePageCurl(self.progress),
      });
    }

    // Skills -> Writings Diagonal Paper Slide
    if (skillsSec && writingSec) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: writingSec,
            start: 'top 62%',
            end: 'top 12%',
            scrub: 0.6,
          },
        })
        .to(
          skillsSec,
          {
            x: '-4.5vw',
            y: '-3.5vw',
            rotation: -2.2,
            boxShadow: '0 22px 46px rgba(39,38,41,0.16)',
            transformOrigin: 'left bottom',
            ease: 'none',
          },
          0
        )
        .fromTo(writingSec, { y: -40 }, { y: 0, ease: 'none' }, 0);
    }

    // Writings -> Archive Layered Stack-of-Paper Transition
    const archiveSec = $('#archive');
    if (writingSec && archiveSec) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: archiveSec,
            start: 'top 95%',
            end: 'top 22%',
            scrub: 0.6,
          },
        })
        .to(writingSec, { y: -28, rotation: 1.1, transformOrigin: 'right bottom', ease: 'none' }, 0)
        .to(stackTop, { y: -12, rotation: 1.6, ease: 'none' }, 0)
        .to(stackMid, { y: -24, rotation: -1.5, ease: 'none' }, 0)
        .fromTo(archiveSec, { y: -36 }, { y: 0, ease: 'none' }, 0);
    }

    return () => {
      skillsTurnTrigger = null;
      if (header) header.style.pointerEvents = 'auto';
    };
  });

  // MOBILE (<= 700px): Simplified, lightweight 3D & diagonal transitions without heavy pinning
  mm.add('(max-width: 700px)', () => {
    const header = $('header');
    const cover = $('.cover');
    const folder = $('.folder');
    const coverShade = $('.cover-shade');

    if (header && cover && folder) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: header,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.45,
          },
        })
        .to(cover, { rotateX: -54, ease: 'none' }, 0)
        .to(coverShade, { opacity: 0.45, ease: 'none' }, 0)
        .to(folder, { y: -16, opacity: 0.12, ease: 'none' }, 0.3);
    }

    if (skillsSec && updatePageCurl) {
      ScrollTrigger.create({
        trigger: skillsSec,
        start: 'top 82%',
        end: 'top 18%',
        scrub: 0.35,
        onUpdate: (self) => updatePageCurl(self.progress),
      });
    }

    if (skillsSec && writingSec) {
      gsap.to(skillsSec, {
        x: '-3vw',
        rotation: -1.5,
        ease: 'none',
        scrollTrigger: {
          trigger: writingSec,
          start: 'top bottom',
          end: 'top 35%',
          scrub: 0.45,
        },
      });
    }

    const archiveSec = $('#archive');
    if (writingSec && archiveSec) {
      gsap.to(stackMid, {
        y: -14,
        rotation: -1.4,
        ease: 'none',
        scrollTrigger: {
          trigger: archiveSec,
          start: 'top bottom',
          end: 'top 40%',
          scrub: 0.45,
        },
      });
    }
  });
}

function setupContactEnvelope() {
  const contactEm = $('#contact h2 em');
  const details = $('#contact details');
  if (!details) return;

  const summary = details.querySelector('summary');
  const letter = details.querySelector('div');
  const socialLinks = $$('#contact details div a');

  // Enhance summary with 3D flap & pocket geometry
  if (summary && !summary.querySelector('.envelope-flap')) {
    const labelText = summary.textContent;
    summary.textContent = '';

    const pocket = document.createElement('span');
    pocket.className = 'envelope-pocket';
    pocket.setAttribute('aria-hidden', 'true');

    const flap = document.createElement('span');
    flap.className = 'envelope-flap';
    flap.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.className = 'envelope-label';
    label.textContent = labelText;

    summary.append(pocket, flap, label);
  }

  const flap = details.querySelector('.envelope-flap');

  if (contactEm) gsap.set(contactEm, { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.2 });
  gsap.set(details, { opacity: 0, y: 55, rotation: 1.5 });

  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top 76%',
    once: true,
    onEnter: () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const hw = createHandwritingTween(contactEm, 0.55);
      if (hw) tl.add(hw, 0);
      tl.to(details, { opacity: 1, y: 0, rotation: 0, duration: 0.68, clearProps: 'transform,opacity' }, 0.14);
    },
  });

  if (!summary || !flap || !letter) return;

  let envelopeBusy = false;

  summary.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || details.open || envelopeBusy) return;
    gsap.to(flap, { rotateX: 24, duration: 0.34, ease: 'power3.out' });
  });

  summary.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || details.open || envelopeBusy) return;
    gsap.to(flap, { rotateX: 0, duration: 0.34, ease: 'power3.out' });
  });

  summary.addEventListener('click', (e) => {
    e.preventDefault();
    if (envelopeBusy) return;
    envelopeBusy = true;

    if (!details.open) {
      details.open = true;
      gsap.set(letter, { opacity: 0, y: -24, scaleY: 0.86 });
      gsap.set(socialLinks, { opacity: 0, y: 10 });

      const tl = gsap.timeline({
        onComplete: () => {
          envelopeBusy = false;
          ScrollTrigger.refresh();
        },
      });
      tl.to(flap, { rotateX: 165, duration: 0.46, ease: 'power3.inOut' }, 0)
        .to(letter, { opacity: 1, y: 0, scaleY: 1, duration: 0.46, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.16)
        .to(socialLinks, { opacity: 1, y: 0, duration: 0.34, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.28);
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          details.open = false;
          gsap.set(letter, { clearProps: 'transform,opacity' });
          gsap.set(socialLinks, { clearProps: 'transform,opacity' });
          envelopeBusy = false;
          ScrollTrigger.refresh();
        },
      });
      tl.to(socialLinks, { opacity: 0, y: 6, duration: 0.2, stagger: 0.03, ease: 'power2.in' }, 0)
        .to(letter, { opacity: 0, y: -20, scaleY: 0.88, duration: 0.3, ease: 'power2.in' }, 0.06)
        .to(flap, { rotateX: 0, duration: 0.42, ease: 'power3.inOut' }, 0.16);
    }
  });
}

function setupMicrointeractions() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Navigation pills physical paper-label lift
  $$('nav a').forEach((pill, i) => {
    const restRot = 0;
    const hoverRot = i % 2 === 0 ? -0.9 : 0.9;
    pill.addEventListener('pointerenter', () => {
      gsap.to(pill, { y: -3, rotation: hoverRot, duration: 0.28, ease: 'power3.out' });
    });
    pill.addEventListener('pointerleave', () => {
      gsap.to(pill, { x: 0, y: 0, rotation: restRot, duration: 0.36, ease: 'power3.out' });
    });
  });

  // Subtle magnetic pull on compact clickable controls
  const magneticTargets = $$('nav a, #closeReader, #next, footer > a[href="#top"], #contact details div a');
  magneticTargets.forEach((el) => {
    const qx = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      qx(dx * 3.5);
      qy(dy * 2.5);
    });
    el.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  });

  // Minimal cursor-responsive parallax on decorative scrapbook elements
  const header = $('header');
  const note = $('.note');
  const star = $('.star');
  const pin = $('.note i');
  if (header && note && star && pin) {
    const nx = gsap.quickTo(note, 'x', { duration: 0.55, ease: 'power3.out' });
    const ny = gsap.quickTo(note, 'y', { duration: 0.55, ease: 'power3.out' });
    const sx = gsap.quickTo(star, 'x', { duration: 0.65, ease: 'power3.out' });
    const sy = gsap.quickTo(star, 'y', { duration: 0.65, ease: 'power3.out' });
    const px = gsap.quickTo(pin, 'x', { duration: 0.45, ease: 'power3.out' });
    const py = gsap.quickTo(pin, 'y', { duration: 0.45, ease: 'power3.out' });

    header.addEventListener('pointermove', (e) => {
      const r = header.getBoundingClientRect();
      const cx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const cy = (e.clientY - (r.top + r.height / 2)) / r.height;
      nx(cx * 8);
      ny(cy * 6);
      sx(cx * -6);
      sy(cy * -5);
      px(cx * 5);
      py(cy * 4);
    });

    header.addEventListener('pointerleave', () => {
      nx(0);
      ny(0);
      sx(0);
      sy(0);
      px(0);
      py(0);
    });
  }

  const writing = $('#writing');
  const polaroid = $('#writing figure');
  if (writing && polaroid) {
    const fx = gsap.quickTo(polaroid, 'x', { duration: 0.6, ease: 'power3.out' });
    const fy = gsap.quickTo(polaroid, 'y', { duration: 0.6, ease: 'power3.out' });
    writing.addEventListener('pointermove', (e) => {
      const r = writing.getBoundingClientRect();
      const cx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const cy = (e.clientY - (r.top + r.height / 2)) / r.height;
      fx(cx * 6);
      fy(cy * 5);
    });
    writing.addEventListener('pointerleave', () => {
      fx(0);
      fy(0);
    });
  }
}

function setupAnchorNavigation() {
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = $(href);
      if (!target && href !== '#top') return;

      e.preventDefault();
      if (href === '#top') {
        if (lenis) lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      let dest = target;
      if (href === '#skills' && skillsTurnTrigger) {
        dest = Math.max(skillsTurnTrigger.start, skillsTurnTrigger.end - 2);
      }

      if (lenis) {
        lenis.scrollTo(dest, { duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}
