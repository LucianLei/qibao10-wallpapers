const logo = document.querySelector('#logo');
const heroMark = document.querySelector('.hero-mark');
const outline = document.querySelector('.mobile-outline');
const motion = document.querySelector('.motion');
const mobile = matchMedia('(max-width: 640px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const outlineFrames = 58;
const framesPerRow = 10;
const frameDuration = 1000 / 12;
const outlineDuration = outlineFrames * frameDuration + 1650;
const outlineSource = 'assets/logo-outline-sheet.webp';
let outlineImage;
let outlineAnimation;

function playOutline() {
  if (outlineAnimation) {
    heroMark.dataset.outlineReady = 'true';
    outlineAnimation.play();
    return;
  }

  if (outlineImage) return;

  outlineImage = new Image();
  outlineImage.addEventListener('load', () => {
    const rows = Math.ceil(outlineFrames / framesPerRow);
    const frames = Array.from({ length: outlineFrames }, (_, frame) => ({
      backgroundPosition: `${(frame % framesPerRow) * 100 / (framesPerRow - 1)}% ${Math.floor(frame / framesPerRow) * 100 / (rows - 1)}%`,
      offset: frame * frameDuration / outlineDuration,
      easing: 'steps(1, end)',
    }));
    frames.push({ backgroundPosition: frames.at(-1).backgroundPosition, offset: 1 });
    outline.style.backgroundImage = `url("${outlineSource}")`;
    outlineAnimation = outline.animate(frames, { duration: outlineDuration, iterations: Infinity });
    if (mobile.matches && isPlaying()) {
      heroMark.dataset.outlineReady = 'true';
    } else {
      outlineAnimation.pause();
    }
  });
  outlineImage.addEventListener('error', () => {
    outlineImage = null;
    heroMark.dataset.animated = 'false';
    updateMotionButton();
  });
  outlineImage.src = outlineSource;
}

function isPlaying() {
  return mobile.matches ? heroMark.dataset.animated === 'true' : !logo.paused;
}

function updateMotionButton() {
  motion.textContent = isPlaying() ? '暂停动画' : '播放动画';
}

function setMotion(playing) {
  heroMark.dataset.animated = String(mobile.matches && playing);
  if (mobile.matches) {
    logo.pause();
    if (playing) playOutline();
    else outlineAnimation?.pause();
  } else {
    outlineAnimation?.pause();
    if (playing) logo.play().catch(updateMotionButton);
    else logo.pause();
  }
  updateMotionButton();
}

function respectMotionPreference() {
  setMotion(!reducedMotion.matches);
  if (reducedMotion.matches) {
    heroMark.dataset.outlineReady = 'false';
    if (outlineAnimation) outlineAnimation.currentTime = 0;
  }
}

motion.hidden = false;
motion.addEventListener('click', () => setMotion(!isPlaying()));
logo.addEventListener('play', updateMotionButton);
logo.addEventListener('pause', updateMotionButton);
mobile.addEventListener('change', respectMotionPreference);
reducedMotion.addEventListener('change', respectMotionPreference);
respectMotionPreference();

const dialog = document.querySelector('#downloads');
const title = document.querySelector('#download-title');
const preview = document.querySelector('#download-preview');
const list = document.querySelector('#device-list');
const devices = [
  ['iphone', 'iPhone（常规）', 'iPhone'],
  ['iphone-pro', 'iPhone Pro / Pro Max', 'iPhone-Pro'],
  ['ipad', 'iPad', 'iPad'],
  ['mac', 'Mac', 'Mac'],
  ['duo', 'iPhone Duo（额外横版）', 'iPhone-Duo'],
];

for (const theme of document.querySelectorAll('.theme')) {
  theme.addEventListener('click', () => {
    const name = theme.querySelector('strong').textContent;
    const files = window.wallpapers[theme.dataset.theme];
    title.textContent = name;
    preview.src = files.preview.file;
    list.replaceChildren();

    for (const [device, label, filename] of devices) {
      const data = files[device];
      if (!data) continue;

      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = data.file;
      link.download = `七宝十周年-${name}-${filename}.${data.file.split('.').pop()}`;
      link.setAttribute('aria-label', `下载${name}的${label}壁纸`);

      const details = document.createElement('span');
      const deviceName = document.createElement('span');
      deviceName.className = 'device-name';
      deviceName.textContent = label;
      const dimensions = document.createElement('span');
      dimensions.className = 'device-info';
      dimensions.textContent = `${data.size.join(' × ')} · ${(data.bytes / 1048576).toFixed(1)} MB`;
      details.append(deviceName, dimensions);

      const action = document.createElement('span');
      action.className = 'action';
      action.textContent = '下载';
      link.append(details, action);
      item.append(link);
      list.append(item);
    }

    dialog.showModal();
  });
}
