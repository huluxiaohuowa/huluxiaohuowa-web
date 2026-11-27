const translations = {
  skip: 'Skip to apps',
  nav: 'Main navigation',
  appsNav: 'Apps',
  heroLine: 'A few apps I’ve built.',
  browse: 'Browse apps',
  profile: 'My CNB',
  catalog: 'Apps & downloads',
  wubiName: 'WA Wubi',
  wubiAbout: 'A Wubi Chinese input method for Mac and iPhone.',
  linvellAbout: 'A native Mac editor with Git, a terminal, and live previews.',
  chemAbout: 'Draw, recognize, and organize chemical structures.',
  scoreAbout: 'Turn audio into piano score drafts or write notes by hand.',
  ddAbout: 'Molecular modeling and simulation for computational drug discovery.',
  appleDevices: 'iPhone, iPad, Mac',
  mobileApple: 'iPhone, iPad',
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
  focusTitle: 'Technical focus',
  focusCopy: 'I work on AI platforms, computational drug discovery, and scientific software, with a focus on making models and workflows easier to use.',
  top: 'Back to top',
};

const textNodes = [...document.querySelectorAll('[data-i18n]')].map(node => [node, node.textContent]);
const ariaNodes = [...document.querySelectorAll('[data-i18n-aria]')].map(node => [
  node, node.getAttribute('aria-label'),
]);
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
  document.title = language === 'en' ? 'huluxiaohuowa | Apps & downloads' : 'huluxiaohuowa | 个人应用';
  for (const [node, chinese] of textNodes) {
    node.textContent = language === 'en' ? translations[node.dataset.i18n] : chinese;
  }
  for (const [node, chinese] of ariaNodes) {
    node.setAttribute('aria-label', language === 'en' ? translations[node.dataset.i18nAria] : chinese);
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

const art = document.querySelector('.art');
const character = art.querySelector('.character');
const orbit = art.querySelector('.orbit');
const hero = document.querySelector('.hero');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine)');
const pointer = { x: 0, y: 0 };
const current = { x: 0, y: 0, depth: 0 };
let frame = 0;
let previousTime = 0;

function animateArt(time) {
  frame = 0;
  if (reducedMotion.matches) return;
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
  character.style.transform = `translate3d(${x * 28}px, ${y * 20 + scroll * 36}px, 0) rotate(${x * 4 - scroll * 3}deg)`;
  orbit.style.transform = `translate3d(${x * -23}px, ${y * -17 + scroll * -28}px, 0) rotate(${-18 + x * 18 + scroll * 19}deg)`;

  const remaining = Math.abs(pointer.x - x) + Math.abs(pointer.y - y) + Math.abs(depth - scroll);
  if (remaining > .002) frame = requestAnimationFrame(animateArt);
  else previousTime = 0;
}

function queueArt() {
  if (!reducedMotion.matches && !frame) frame = requestAnimationFrame(animateArt);
}

function resetPointer() {
  pointer.x = 0;
  pointer.y = 0;
  queueArt();
}

art.addEventListener('pointermove', event => {
  if (!pointerMotion.matches || reducedMotion.matches) return;
  const bounds = art.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) / bounds.width - .5;
  pointer.y = (event.clientY - bounds.top) / bounds.height - .5;
  queueArt();
});
art.addEventListener('pointerleave', resetPointer);
window.addEventListener('scroll', queueArt, { passive: true });
reducedMotion.addEventListener('change', () => {
  cancelAnimationFrame(frame);
  frame = 0;
  previousTime = 0;
  character.style.removeProperty('transform');
  orbit.style.removeProperty('transform');
  Object.assign(current, { x: 0, y: 0, depth: 0 });
  resetPointer();
});

const catalogReveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!reducedMotion.matches) entry.target.classList.add('entered');
    catalogReveal.unobserve(entry.target);
  }
}, { threshold: .18 });
for (const app of document.querySelectorAll('.app')) catalogReveal.observe(app);
