const logo = document.querySelector('#logo');
const heroMark = document.querySelector('.hero-mark');
const motion = document.querySelector('.motion');
const mobile = matchMedia('(max-width: 640px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function isPlaying() {
  return mobile.matches ? heroMark.dataset.animated === 'true' : !logo.paused;
}

function updateMotionButton() {
  motion.textContent = isPlaying() ? '暂停动画' : '播放动画';
}

function setMotion(playing) {
  heroMark.dataset.animated = String(mobile.matches && playing);
  if (mobile.matches || !playing) {
    logo.pause();
  } else {
    logo.play().catch(updateMotionButton);
  }
  updateMotionButton();
}

function respectMotionPreference() {
  setMotion(!reducedMotion.matches);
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
