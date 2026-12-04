const translations = {
  skip: 'Skip to apps',
  nav: 'Main navigation',
  researchNav: 'Research',
  appsNav: 'Apps',
  heroLine: 'I build software tools and work in computational drug discovery.',
  browse: 'Browse apps',
  explore: 'Explore research',
  researchTitle: 'Published research',
  fingerprintTitle: 'How does a computer read a molecule?',
  fingerprintIntro: 'Molecular fingerprints encode local structure for search, comparison, and machine learning. Chemical structures also support property estimates.',
  fingerprintSteps: 'Molecular representation diagram steps',
  moleculeStep: 'Structure',
  encodeStep: 'Fingerprint',
  predictStep: 'Prediction',
  moleculeDetail: 'Aspirin illustrates how a 2D structure shows an aromatic ring, a carboxylic acid, and an ester.',
  encodeDetail: 'A Morgan fingerprint maps local atomic environments from the entire molecule to feature bits.',
  predictDetail: 'For an example of a property estimate, cLogP describes how a compound partitions between octanol and water. The value shown is calculated with a fragment contribution model.',
  screenTitle: 'From 3D clues to candidate molecules',
  screenIntro: 'A pharmacophore captures the spatial features relevant to binding. Screening narrows the search before structural evaluation.',
  screenSteps: 'Structure-based screening diagram steps',
  featuresStep: 'Pharmacophore',
  screenStep: 'Virtual screening',
  dockStep: 'Assessment',
  featuresDetail: 'In the carbonic anhydrase II complex, interactions involving acetazolamide and a zinc ion illustrate the spatial clues available from a known structure.',
  screenDetail: 'A virtual screen narrows a library by matching 3D features. These example structures show differences in scaffolds and nitrogen- and oxygen-containing groups.',
  dockDetail: 'Zoom into the known binding pocket to see acetazolamide and nearby atoms. An experimental structure gives a reference for predicted binding poses.',
  'aspirin-structure': 'A 2D aspirin structure with an aromatic ring, a carboxylic acid, and an ester.',
  'aspirin-fingerprint': 'The aromatic ring is highlighted next to the Morgan fingerprint calculated from the entire aspirin molecule.',
  'aspirin-property': 'Aspirin structure beside a calculated cLogP estimate of 1.31.',
  'protein-pharmacophore': 'Human carbonic anhydrase II ribbon diagram showing acetazolamide and the zinc ion.',
  'candidate-screening': 'Three 2D small-molecule examples. Acetazolamide is highlighted in the middle.',
  'ligand-binding-pocket': 'A close-up of the crystal structure showing acetazolamide, zinc, and nearby protein atoms.',
  'design-scaffold': 'The aromatic scaffold is highlighted and extracted from the aspirin structure.',
  'design-candidates': 'Three small molecules with the same aromatic scaffold and different substituents.',
  'design-iteration': 'Two molecules with the same scaffold and arrows that represent evaluation and iteration.',
  publicationLink: 'View publications on ORCID',
  workflowTitle: 'Molecular generation and design algorithms',
  workflowIntro: 'I have developed algorithms for molecular generation and design, exploring how to propose candidates under structural and property constraints and refine them using property predictions, docking, and molecular dynamics.',
  workflowSteps: 'Molecular design algorithm steps',
  inputStep: 'Set constraints',
  computeStep: 'Generate candidates',
  resultStep: 'Evaluate and iterate',
  inputDetail: 'Choose a scaffold to retain, such as this aromatic ring, and define the properties candidates should meet.',
  computeDetail: 'Vary connections or substituents while retaining the scaffold to propose structurally distinct candidates.',
  resultDetail: 'Compare candidate properties and structures, identify what needs to improve, and feed revised constraints into the next design round.',
  catalog: 'Apps & downloads',
  wubiName: 'WA Wubi',
  wubiAbout: 'A Wubi Chinese input method for Mac and iPhone.',
  linvellAbout: 'A native Mac editor with Git, a terminal, and live previews.',
  chemAbout: 'Draw, recognize, and organize chemical structures.',
  scoreAbout: 'Turn audio into piano score drafts or write notes by hand.',
  ddAbout: 'Molecular modeling and simulation for computational drug discovery.',
  appleDevices: 'iPhone, iPad, Mac',
  server: 'Server',
  dmg: 'Download DMG',
  download: 'Download',
  deploy: 'Deploy package',
  official: 'Website',
  wubiSite: 'WA Wubi website',
  linvellSite: 'Linvell website',
  chemSite: 'WA Chem website',
  scoreSite: 'WA Score website',
  ddSite: 'WA DD website',
  top: 'Back to top',
};

const textNodes = [...document.querySelectorAll('[data-i18n]')].map(node => [node, node.textContent]);
const ariaNodes = [...document.querySelectorAll('[data-i18n-aria]')].map(node => [
  node, node.getAttribute('aria-label'),
]);
const imageAlts = [...document.querySelectorAll('[data-i18n-alt]')].map(image => [image, image.alt]);
const languageButtons = [...document.querySelectorAll('[data-language]')];
let language = 'zh';
let releases = {};

function showReleases() {
  const format = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'zh-CN', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
  for (const link of document.querySelectorAll('[data-release]')) {
    const entry = releases[link.dataset.release];
    if (!entry) continue;
    link.href = entry.url;
    link.querySelector('.version').textContent = `v${entry.version}`;
    const time = link.querySelector('time');
    const date = new Date(entry.publishedAt);
    if (entry.publishedAt && !Number.isNaN(date.getTime())) {
      time.dateTime = entry.publishedAt;
      time.textContent = format.format(date);
    }
    if (entry.storefront === 'us') {
      link.title = language === 'en' ? 'US App Store release' : '美国 App Store 发布版本';
    }
  }
}

function setLanguage(next) {
  language = next === 'en' ? 'en' : 'zh';
  document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
  document.title = language === 'en' ? 'huluxiaohuowa | Apps & research' : 'huluxiaohuowa | 个人应用与研究';
  for (const [node, chinese] of textNodes) {
    node.textContent = language === 'en' ? translations[node.dataset.i18n] : chinese;
  }
  for (const [node, chinese] of ariaNodes) {
    node.setAttribute('aria-label', language === 'en' ? translations[node.dataset.i18nAria] : chinese);
  }
  for (const [image, chinese] of imageAlts) {
    image.alt = language === 'en' ? translations[image.dataset.i18nAlt] : chinese;
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  showReleases();
}

try { setLanguage(localStorage.getItem('huowa-language')); }
catch { setLanguage('zh'); }
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language);
    try { localStorage.setItem('huowa-language', language); } catch { /* optional storage */ }
  });
}

fetch('./releases.json')
  .then(response => {
    if (!response.ok) throw new Error('Release catalog is unavailable');
    return response.json();
  })
  .then(data => {
    releases = data;
    showReleases();
  })
  .catch(() => { /* the release and App Store links in HTML stay usable */ });

for (const demo of document.querySelectorAll('[data-demo]')) {
  const buttons = [...demo.querySelectorAll('[data-step]')];
  const nodes = [...demo.querySelectorAll('[data-node]')];
  const details = [...demo.querySelectorAll('[data-detail]')];

  function selectStep(step) {
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === step)));
    nodes.forEach((node, index) => { node.hidden = index !== step; });
    details.forEach((detail, index) => { detail.hidden = index !== step; });
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => selectStep(index)));
  selectStep(0);
  demo.classList.add('ready');
}

const art = document.querySelector('.art');
const character = art.querySelector('.character');
const orbit = art.querySelector('.orbit');
const hero = document.querySelector('.hero');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine)');
const motionEnabled = () => !reducedMotion.matches;
const pointer = { x: 0, y: 0 };
const current = { x: 0, y: 0, depth: 0 };
let frame = 0;
let previousTime = 0;

function animateArt(time) {
  frame = 0;
  if (!motionEnabled()) return;
  const delta = previousTime ? Math.min(time - previousTime, 40) : 16;
  previousTime = time;
  const ease = 1 - Math.exp(-delta / 115);
  const depth = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / hero.offsetHeight));
  current.x += (pointer.x - current.x) * ease;
  current.y += (pointer.y - current.y) * ease;
  current.depth += (depth - current.depth) * ease;

  const x = current.x;
  const y = current.y;
  const scroll = current.depth;
  character.style.transform = `translate3d(${x * 52}px, ${y * 34 + scroll * 28}px, 0) rotate(${x * 10 - scroll * 3}deg)`;
  orbit.style.transform = `translate3d(${x * -31}px, ${y * -23 + scroll * -22}px, 0) rotate(${x * 6 + scroll * 5}deg)`;

  const remaining = Math.abs(pointer.x - x) + Math.abs(pointer.y - y) + Math.abs(depth - scroll);
  if (remaining > .002) frame = requestAnimationFrame(animateArt);
  else previousTime = 0;
}

function queueArt() {
  if (motionEnabled() && !frame) frame = requestAnimationFrame(animateArt);
}

function resetPointer() {
  pointer.x = 0;
  pointer.y = 0;
  queueArt();
}

art.addEventListener('pointermove', event => {
  if (!pointerMotion.matches || !motionEnabled()) return;
  const bounds = art.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) / bounds.width - .5;
  pointer.y = (event.clientY - bounds.top) / bounds.height - .5;
  queueArt();
});
art.addEventListener('pointerleave', resetPointer);
window.addEventListener('scroll', queueArt, { passive: true });
function resetArt() {
  cancelAnimationFrame(frame);
  frame = 0;
  previousTime = 0;
  character.style.removeProperty('transform');
  orbit.style.removeProperty('transform');
  Object.assign(current, { x: 0, y: 0, depth: 0 });
  resetPointer();
}

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (motionEnabled()) entry.target.classList.add('entered');
    reveal.unobserve(entry.target);
  }
}, { threshold: .18 });
for (const section of document.querySelectorAll('.app, .research-story, .workflow, [data-reveal]')) reveal.observe(section);

const canvas = document.querySelector('.page-flow');
const ink = canvas.getContext('2d');
const flowCurves = [
  [[-.08, .25], [.48, .06], [.23, .92], [1.09, .72]],
  [[-.11, .81], [.31, .76], [.68, .08], [1.08, .25]],
  [[.04, -.1], [-.02, .31], [.18, .57], [.08, 1.09]],
  [[.94, -.14], [1.03, .25], [.83, .56], [.93, 1.08]],
];
let flowPaths = [];
let flowLine = '';
let flowPoint = '';
let flowWidth = 0;
let flowHeight = 0;
let flowFrame = 0;
let flowUntil = 0;
let flowTime = 0;
let lastFlowPaint = 0;
let scrollProgress = 0;

function updateScrollProgress() {
  const available = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
}

function curvePoint([start, first, second, end], t) {
  const u = 1 - t;
  const position = axis => u ** 3 * start[axis] + 3 * u ** 2 * t * first[axis] + 3 * u * t ** 2 * second[axis] + t ** 3 * end[axis];
  return [position(0), position(1)];
}

function paintFlow() {
  if (!flowPaths.length) return;
  ink.clearRect(0, 0, flowWidth, flowHeight);
  ink.fillStyle = flowPoint;
  for (const [index, { path, points }] of flowPaths.entries()) {
    ink.strokeStyle = flowLine;
    ink.stroke(path);
    if (!motionEnabled()) continue;
    const position = (flowTime / (18000 + 4800 * index) + .23 * index + scrollProgress * .28) % 1;
    const t = index % 2 ? 1 - position : position;
    const tail = index % 2 ? Math.min(1, t + .024) : Math.max(0, t - .024);
    const [x, y] = curvePoint(points, t);
    ink.strokeStyle = flowPoint;
    ink.beginPath();
    ink.moveTo(...curvePoint(points, tail));
    ink.quadraticCurveTo(...curvePoint(points, (t + tail) / 2), x, y);
    ink.stroke();
    ink.beginPath();
    ink.arc(x, y, index % 2 ? 2.2 : 3.1, 0, Math.PI * 2);
    ink.fill();
  }
}

function sizeFlow() {
  const styles = getComputedStyle(canvas);
  const line = styles.getPropertyValue('--flow-line').trim();
  const point = styles.getPropertyValue('--flow-point').trim();
  const { width, height } = canvas.getBoundingClientRect();
  if (styles.position !== 'fixed' || !line || !point || width < 1 || height < 1) {
    canvas.style.visibility = 'hidden';
    flowPaths = [];
    stopFlow();
    return;
  }

  const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (flowPaths.length && width === flowWidth && height === flowHeight &&
      pixelWidth === canvas.width && pixelHeight === canvas.height &&
      line === flowLine && point === flowPoint) return;

  const starting = flowPaths.length === 0;
  flowLine = line;
  flowPoint = point;
  flowWidth = width;
  flowHeight = height;
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  ink.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  // Invalid canvas colors leave the previous color in place. Start from transparent.
  ink.fillStyle = 'transparent';
  ink.strokeStyle = 'transparent';
  ink.lineWidth = 1;
  const curves = flowWidth < 640 ? flowCurves.slice(2) : flowCurves;
  flowPaths = curves.map(curve => {
    const points = curve.map(([x, y]) => [flowWidth * x, flowHeight * y]);
    const [start, first, second, end] = points;
    const path = new Path2D();
    path.moveTo(...start);
    path.bezierCurveTo(...first, ...second, ...end);
    return { path, points };
  });
  updateScrollProgress();
  paintFlow();
  canvas.style.removeProperty('visibility');
  if (starting) wakeFlow(3950);
}

function advanceFlow(time) {
  if (time >= flowUntil) {
    flowFrame = 0;
    lastFlowPaint = 0;
    return;
  }
  if (time - lastFlowPaint >= 30) {
    const settle = Math.min(1, (flowUntil - time) / 480);
    if (lastFlowPaint) flowTime += Math.min(time - lastFlowPaint, 70) * settle;
    lastFlowPaint = time;
    paintFlow();
  }
  flowFrame = requestAnimationFrame(advanceFlow);
}

function wakeFlow(duration) {
  if (!flowPaths.length || !motionEnabled() || document.hidden) return;
  flowUntil = Math.max(flowUntil, performance.now() + duration);
  if (!flowFrame) flowFrame = requestAnimationFrame(advanceFlow);
}

function stopFlow() {
  cancelAnimationFrame(flowFrame);
  flowFrame = 0;
  flowUntil = 0;
  lastFlowPaint = 0;
}

if (ink && typeof Path2D !== 'undefined') {
  sizeFlow();
  if ('ResizeObserver' in window) new ResizeObserver(sizeFlow).observe(canvas);
  window.addEventListener('pageshow', sizeFlow);
  window.addEventListener('resize', sizeFlow);
  window.addEventListener('scroll', () => {
    updateScrollProgress();
    wakeFlow(1100);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFlow();
  });
  reducedMotion.addEventListener('change', () => {
    stopFlow();
    paintFlow();
  });
}
reducedMotion.addEventListener('change', resetArt);
